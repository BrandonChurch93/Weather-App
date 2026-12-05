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
  window.requestAnimationFrame = (callback) =>
    real((stamp) => {
      const before = read();
      const started = performance.now();
      try {
        callback(stamp);
      } finally {
        log.push({ stamp, started, ms: performance.now() - started, before: before.frames, ...read() });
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
  for (let run = 0; run < RUNS; run += 1) {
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
  for (const checks of ['on', 'off']) {
    const of = record.runs.filter((one) => one.checks === checks);
    console.log(`checks ${checks}: first frame's script ${middle(of.map((one) => one.firstFrameScriptMs))} ms, second ${middle(of.map((one) => one.secondFrameScriptMs))} ms, third starts at ${middle(of.map((one) => one.thirdFrameStartsAtMs))} ms; to the Map: script ${of.map((one) => one.toMapScriptMs.join('/')).join(', ')} ms (middle of ${of.length})`);
  }

  // 2 to 4, on one page as the frame check opens it.
  const { page, context, problems } = await open('');
  await drawn(page, 2, 0);

  // 4. The screenshot the frame check takes first.
  {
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
  {
    const frames = await drawn(page, 4);
    const late = frames.filter((one) => one.domBars !== one.bars).length;
    record.interface = { frames: frames.length, late, sample: frames.map((one) => ({ picture: one.bars, page: one.domBars })) };
    console.log(`interface: ${frames.length - late} of ${frames.length} drawn frames have the page on the picture's own time as the frame ends (${JSON.stringify(record.interface.sample)})`);
  }

  // 3. One change of the review menu: world frames drawn, and any drawn outside a tick.
  {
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
  await context.close();
  writeFileSync(join(OUT, 'live-cost.json'), `${JSON.stringify(record, null, 2)}\n`);
});
