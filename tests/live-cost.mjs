// What a live page costs on this machine (D110, D114), measured, not judged: run by hand, never in `npm run test`.
//   node tests/live-cost.mjs [--build] [--runs N]
//   1. A fresh page's first frames with three's program checks on (`debug=shaders`) and off (the default).
//   2. Whether the interface is on the page in the same animation frame as the picture it belongs to.
//   3. How many world frames one change of the review menu draws, and whether any is drawn outside the page's tick.
//   4. How long a screenshot of the review page takes.
// The page's own clock is read here because a cost is what is measured; nothing drawn depends on it.

import { execFileSync } from 'node:child_process';
import { mkdirSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { withApp } from '../tools/lib/browser.mjs';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const OUT = join(ROOT, 'out', 'work', 'frame-checks');
mkdirSync(OUT, { recursive: true });
const args = process.argv.slice(2);
if (args.includes('--build')) execFileSync('node', ['tools/build.mjs'], { cwd: ROOT, stdio: 'inherit' });
const RUNS = args.includes('--runs') ? Number(args[args.indexOf('--runs') + 1]) : 2;
// `--brief`: only the frames in flight, the capture frames and the stepped move (5 to 7).
const BRIEF = args.includes('--brief');
const VIEWPORT = { width: 1440, height: 900 };
const PAGE = '/index.html?review=1&size=desktop&data=showcase';

/** Runs in the page before the app: every animation-frame callback is timed, with the world's frame count round it. */
const watch = () => {
  const log = (window.__callbacks = []);
  const real = window.requestAnimationFrame.bind(window);
  const read = () => {
    const info = window.drawn && typeof window.drawn.info === 'function' ? window.drawn.info() : null;
    const face = document.querySelector('[data-interface]');
    return {
      frames: info ? info.framesDrawn : 0,
      bars: info ? info.motionTime : null,
      share: info && info.move ? info.move.share : null,
      domBars: face && face.dataset.bars !== undefined ? Number(face.dataset.bars) : null,
      domShare: face && face.dataset.moveShare !== undefined ? Number(face.dataset.moveShare) : null,
      domRoute: face ? face.dataset.route : null,
    };
  };
  window.__read = read;
  // A fence after each world frame says when the card has finished drawing it: how long a frame's drawing takes,
  // and how many frames are still being drawn when the next tick starts. It changes no pixel.
  const fences = (window.__fences = []);
  const glOf = () => {
    const canvas = document.querySelector('canvas');
    return canvas ? canvas.getContext('webgl2') : null;
  };
  const poll = () => {
    const gl = glOf();
    if (!gl) return;
    for (const fence of fences) {
      if (fence.doneAt === null && gl.getSyncParameter(fence.sync, gl.SYNC_STATUS) === gl.SIGNALED) {
        fence.doneAt = performance.now();
        gl.deleteSync(fence.sync);
        fence.sync = null;
      }
    }
  };
  setInterval(poll, 25);
  window.requestAnimationFrame = (callback) =>
    real((stamp) => {
      poll();
      const inFlight = fences.filter((fence) => fence.doneAt === null).length;
      const before = read();
      const started = performance.now();
      try {
        callback(stamp);
      } finally {
        const after = read();
        let fence = null;
        if (after.frames > before.frames) {
          const gl = glOf();
          if (gl) {
            fence = fences.length;
            fences.push({ sync: gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0), doneAt: null });
            gl.flush();
          }
        }
        log.push({ stamp, started, ms: performance.now() - started, before: before.frames, inFlight, fence, ...after });
      }
    });
};

const round = (n) => Math.round(n);
const middle = (list) => [...list].sort((a, b) => a - b)[Math.floor(list.length / 2)];

await withApp(async ({ browser, origin }) => {
  const open = async (query) => {
    const context = await browser.newContext({ viewport: VIEWPORT, deviceScaleFactor: 1 });
    const page = await context.newPage();
    const problems = [];
    page.on('console', (message) => message.type() === 'error' && problems.push(message.text()));
    page.on('pageerror', (error) => problems.push(String(error)));
    await page.addInitScript(watch);
    await page.goto(`${origin}${PAGE}${query}#/`, { waitUntil: 'load' });
    await page.waitForFunction(() => Boolean(window.drawn && window.drawn.ready), null, { timeout: 120000 });
    await page.evaluate(() => window.drawn.ready);
    return { page, context, problems };
  };
  /** Waits until the page has drawn `count` more world frames, and gives the callbacks that drew them. */
  const drawn = async (page, count, from = null) => {
    const start = from ?? (await page.evaluate(() => window.__callbacks.length));
    await page.waitForFunction(([at, n]) => window.__callbacks.slice(at).filter((one) => one.frames > one.before).length >= n, [start, count], { timeout: 600000, polling: 250 });
    return (await page.evaluate((at) => window.__callbacks.slice(at), start)).filter((one) => one.frames > one.before);
  };

  const record = { viewport: VIEWPORT, page: PAGE, runs: [] };

  // 1. The first frames of a fresh page, checks on and off in turn; then the first frames of the move to the Map.
  for (let run = 0; run < (BRIEF ? 0 : RUNS); run += 1) {
    for (const checks of ['on', 'off']) {
      const { page, context, problems } = await open(checks === 'on' ? '&debug=shaders' : '');
      const first = await drawn(page, 3, 0);
      const tier = await page.evaluate(() => window.drawn.info().tier);
      const at = await page.evaluate(() => window.__callbacks.length);
      await page.evaluate(() => {
        history.pushState(null, '', '#/map');
        window.dispatchEvent(new PopStateEvent('popstate'));
      });
      const toMap = await drawn(page, 3, at);
      record.runs.push({
        checks, tier, problems: problems.length,
        firstFrameScriptMs: round(first[0].ms), firstFrameEndsAtMs: round(first[0].started + first[0].ms),
        secondFrameScriptMs: round(first[1].ms), secondFrameStartsAtMs: round(first[1].started),
        thirdFrameScriptMs: round(first[2].ms), thirdFrameStartsAtMs: round(first[2].started),
        toMapScriptMs: toMap.map((one) => round(one.ms)), toMapStartsMs: toMap.map((one) => round(one.started - toMap[0].started)),
      });
      console.log(JSON.stringify(record.runs[record.runs.length - 1]));
      await context.close();
    }
  }
  for (const checks of BRIEF ? [] : ['on', 'off']) {
    const of = record.runs.filter((one) => one.checks === checks);
    console.log(`checks ${checks}: first frame's script ${middle(of.map((one) => one.firstFrameScriptMs))} ms, second ${middle(of.map((one) => one.secondFrameScriptMs))} ms, third starts at ${middle(of.map((one) => one.thirdFrameStartsAtMs))} ms; to the Map: script ${of.map((one) => one.toMapScriptMs.join('/')).join(', ')} ms (middle of ${of.length})`);
  }

  // 2 to 4, on one page as the frame check opens it.
  const { page, context, problems } = await open('');
  await drawn(page, 2, 0);

  // 4. The screenshot the frame check takes first.
  if (!BRIEF) {
    const box = await page.evaluate(() => {
      const r = document.querySelector('[data-frame="app"]').getBoundingClientRect();
      return { x: r.left, y: r.top, width: r.width, height: r.height };
    });
    const started = Date.now();
    let took = 'ok';
    try {
      await page.screenshot({ path: join(OUT, 'live-cost-review.png'), type: 'png', clip: box, timeout: 120000 });
    } catch (error) {
      took = String(error).split('\n')[0];
    }
    record.screenshot = { ms: Date.now() - started, result: took };
    console.log(`screenshot of the review page: ${record.screenshot.ms} ms, ${took}`);
  }

  // 2. The interface and the picture: at the end of each callback that drew, does the page hold that frame's time?
  if (!BRIEF) {
    const frames = await drawn(page, 4);
    const late = frames.filter((one) => one.domBars !== one.bars).length;
    record.interface = { frames: frames.length, late, sample: frames.map((one) => ({ picture: one.bars, page: one.domBars })) };
    console.log(`interface: ${frames.length - late} of ${frames.length} drawn frames have the page on the picture's own time as the frame ends (${JSON.stringify(record.interface.sample)})`);
  }

  // 3. One change of the review menu: world frames drawn, and any drawn outside a tick.
  if (!BRIEF) {
    record.review = [];
    const change = async (name, act) => {
      const at = await page.evaluate(() => ({ callbacks: window.__callbacks.length, frames: window.__read().frames }));
      const started = Date.now();
      await act();
      const acted = await page.evaluate(() => window.__read().frames);
      const next = await drawn(page, 2, at.callbacks);
      const after = await page.evaluate((from) => ({ frames: window.__read().frames, callbacks: window.__callbacks.slice(from) }), at.callbacks);
      const inTicks = after.callbacks.reduce((sum, one) => sum + (one.frames - one.before), 0);
      const most = Math.max(...after.callbacks.map((one) => one.frames - one.before));
      const one = { change: name, drawnBeforeATick: acted - at.frames, drawnInTicks: inTicks, drawnInAll: after.frames - at.frames, mostInOneTick: most, firstTwoScriptMs: next.map((tick) => round(tick.ms)), ms: Date.now() - started };
      record.review.push(one);
      console.log(JSON.stringify(one));
    };
    await change('kind=thunderstorm', () => page.selectOption('[data-review-setting="kind"]', 'thunderstorm'));
    await change('time=720', () => page.selectOption('[data-review-setting="time"]', '720'));
    await change('screen=wind', () => page.selectOption('[data-review-setting="screen"]', 'wind'));
    await change('size=ipad', () => page.selectOption('[data-review-setting="size"]', 'ipad'));
  }
  record.problems = problems;
  for (const problem of problems) console.log(`page: ${problem}`);

  // 5. Frames in flight, on the same page at rest: when each frame's drawing ended, and how many were unfinished at a tick's start.
  {
    const at = await page.evaluate(() => window.__callbacks.length);
    const six = await drawn(page, 6, at);
    // Later frames go on being drawn: only these six are waited for.
    await page.waitForFunction((last) => window.__fences.slice(0, last + 1).every((fence) => fence.doneAt !== null), Math.max(...six.map((one) => one.fence ?? 0)), { timeout: 600000, polling: 250 });
    const frames = (await page.evaluate((from) => window.__callbacks.slice(from).map((one) => ({ ...one, doneAt: one.fence === null ? null : window.__fences[one.fence].doneAt })), at)).filter((one) => one.frames > one.before);
    const info = await page.evaluate(() => ({ tier: window.drawn.info().tier, opening: window.drawn.info().opening !== null }));
    record.flight = {
      ...info,
      frames: frames.map((one, i) => ({ startsMs: round(one.started - frames[0].started), scriptMs: round(one.ms), drawnAfterMs: round(one.doneAt - one.started), unfinishedAtStart: one.inFlight, sinceLastMs: i === 0 ? null : round(one.started - frames[i - 1].started) })),
    };
    for (const one of record.flight.frames) console.log(`live frame: ${JSON.stringify(one)}`);
    console.log(`live at rest (${info.tier}${info.opening ? ', opening' : ''}): a tick every ${middle(record.flight.frames.slice(1).map((one) => one.sinceLastMs))} ms, drawn ${middle(record.flight.frames.map((one) => one.drawnAfterMs))} ms after its tick starts, script ${middle(record.flight.frames.map((one) => one.scriptMs))} ms, most frames unfinished at a tick's start ${Math.max(...record.flight.frames.map((one) => one.unfinishedAtStart))}`);
  }
  await context.close();

  // 6. The same address and size in capture: a frame asked and waited to its last pixel.
  {
    const context = await browser.newContext({ viewport: VIEWPORT, deviceScaleFactor: 1 });
    const page = await context.newPage();
    await page.goto(`${origin}/index.html?mode=capture&size=desktop#/`, { waitUntil: 'load' });
    await page.waitForFunction(() => Boolean(window.drawn && window.drawn.ready), null, { timeout: 120000 });
    await page.evaluate(() => window.drawn.ready);
    record.capture = [];
    for (const n of [600, 601, 602, 603]) {
      const one = await page.evaluate(async (frame) => {
        const started = performance.now();
        await window.drawn.frame(frame);
        const asked = performance.now() - started;
        const gl = document.querySelector('canvas').getContext('webgl2');
        gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array(4));
        return { frame, askedMs: Math.round(asked), drawnMs: Math.round(performance.now() - started), tier: window.drawn.info().tier };
      }, n);
      record.capture.push(one);
      console.log(`capture frame: ${JSON.stringify(one)}`);
    }
    await context.close();
  }

  // 7. The interface and the picture through a move, on the page's own stepped clock (so the card's speed is no part of it):
  // as each tick ends, does the page hold the move and the share that tick drew?
  {
    const context = await browser.newContext({ viewport: VIEWPORT, deviceScaleFactor: 1 });
    const page = await context.newPage();
    const start = new Date('2026-12-04T19:00:00Z');
    await page.clock.install({ time: start });
    await page.clock.pauseAt(new Date(start.getTime() + 1000));
    await page.addInitScript(watch);
    await page.goto(`${origin}/index.html#/`, { waitUntil: 'load' });
    await page.waitForFunction(() => Boolean(window.drawn && window.drawn.ready), null, { timeout: 120000 });
    await page.evaluate(() => window.drawn.ready);
    const beatMs = (await page.evaluate(() => window.drawn.info().barSeconds)) * 250;
    await page.clock.fastForward(beatMs * 10);
    const at = await page.evaluate(() => window.__callbacks.length);
    await page.evaluate(() => {
      history.pushState(null, '', '#/map');
      window.dispatchEvent(new PopStateEvent('popstate'));
    });
    for (let i = 0; i < 24; i += 1) {
      await page.clock.fastForward(beatMs / 2);
      if (i > 2 && (await page.evaluate(() => window.drawn.info().move === null))) break;
    }
    const ticks = (await page.evaluate((from) => window.__callbacks.slice(from), at)).filter((one) => one.frames > one.before);
    const moving = ticks.filter((one) => one.share !== null);
    const late = moving.filter((one) => one.domShare !== one.share);
    record.move = { ticks: ticks.length, moving: moving.length, late: late.length, sample: moving.map((one) => ({ picture: one.share, page: one.domShare, route: one.domRoute })) };
    console.log(`a move to the Map, stepped: ${moving.length - late.length} of ${moving.length} frames of the move have the page on the picture's own share as the tick ends (${JSON.stringify(record.move.sample)})`);
    await context.close();
  }
  writeFileSync(join(OUT, 'live-cost.json'), `${JSON.stringify(record, null, 2)}\n`);
});
