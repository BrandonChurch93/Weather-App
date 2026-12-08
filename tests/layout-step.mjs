// A step of layout on a visitor's page (the lead's rulings of Dec 7, 2026, 2:15, 2:24 and 2:28 PM MT; fault 154's
// layout way, and the second list's case found by reading): past a layout's boundary the page writes its two lists
// again for the new layout and walks the first with no frame drawn, 'pipeline' first; the second follows behind the
// page. Read here on the built app, on one live page of the Map at the level named (no probe), four steps:
//   Desktop to iPad WHILE THE SECOND LIST RUNS, iPad to iPhone, iPhone back to iPad, iPad back to Desktop.
// ASSERTED at each step: the page takes the layout; the first call is 'pipeline', whole; the walk ends with every
// part met, none thrown, none given up, and the world says ready with nothing left; no frame is drawn while the walk
// is in hand; THE FIRST FRAME OF THE NEW LAYOUT ASKS THE CARD FOR NO PROGRAM (each is asked for inside a slice of the
// walk, by the part that draws with it); the second list is written again, every slice of it a 'fill', none thrown or given up; and after the
// last step it is waited on (SECOND_MS at the most): it fills on, and where it ends every part is filled.
// LOGGED, not asserted (a machine that draws in software says nothing of a card's times, kit/03-METHOD.md line 308):
// the seconds from the step to the first frame of the new layout, the ticks of the display that passed with the walk
// in hand (the frames the world's place stood empty), the turns of the browser asked for meanwhile, the slices, and
// the programs the card was asked for, each by its fragment text's length and first uniforms.
// THE STRIP: six frames over each wait of three steps (out/work/layout-step/strip.jpg and one JPEG a frame).
//   node tests/layout-step.mjs               the four steps, then the second list
//   node tests/layout-step.mjs --steps 2     a short read: the first two steps alone, the second list not waited on
import { mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { ROOT, readJson } from '../tools/lib/facts.mjs';
import { withApp } from '../tools/lib/browser.mjs';

const OUT = join(ROOT, 'out', 'work', 'layout-step');
mkdirSync(OUT, { recursive: true });
const config = readJson('config/showcase.json');
/** The most a page is waited on, ms of the machine's own time. */
const WAIT_MS = 300000;
/** The most the second list is waited on after the last step, ms: on a machine that draws in software it is a slice every few frames. */
const SECOND_MS = 600000;
const STEPS = [
  { to: 'ipad', row: 'Desktop to iPad, the second list running' },
  { to: 'iphone', row: 'iPad to iPhone' },
  { to: 'ipad', row: null },
  { to: 'desktop', row: 'iPad back to Desktop, a layout seen before' },
];
const ONLY = process.argv.includes('--steps') ? Number(process.argv[process.argv.indexOf('--steps') + 1]) : STEPS.length;
const failures = [];
const record = { steps: [] };
const check = (ok, text) => {
  if (!ok) failures.push(text);
  console.log(`${ok ? 'ok  ' : 'FAIL'} ${text}`);
};

/** In the page before any script of the app: the programs asked for, by name; the turns of the browser asked for. */
function watch() {
  const names = [];
  window.__programs = names;
  window.__turns = 0;
  const kinds = new WeakMap();
  const createShader = WebGL2RenderingContext.prototype.createShader;
  WebGL2RenderingContext.prototype.createShader = function typed(type) { const shader = createShader.call(this, type); if (shader) kinds.set(shader, type); return shader; };
  const shaderSource = WebGL2RenderingContext.prototype.shaderSource;
  const LIBRARY = ['viewMatrix', 'cameraPosition', 'isOrthographic', 'modelMatrix', 'modelViewMatrix', 'projectionMatrix', 'normalMatrix'];
  WebGL2RenderingContext.prototype.shaderSource = function named(shader, source) {
    if (kinds.get(shader) === 0x8b30) {
      const text = String(source);
      const uniforms = [...text.matchAll(/\buniform\s+(?:(?:highp|mediump|lowp)\s+)?\w+\s+(\w+)/g)].map((found) => found[1]).filter((one) => !LIBRARY.includes(one));
      // Where it was asked for: inside a slice of the first list (the part's name), of the second, or outside any (a frame's draw).
      const warm = window.drawn && window.drawn.warm ? window.drawn.warm() : null;
      const by = warm && warm.meeting !== null ? warm.meeting : warm && warm.after.meeting !== null ? `fill ${warm.after.meeting}` : null;
      names.push({ by, name: `${text.length} chars (${uniforms.slice(0, 5).join(' ') || 'no uniform'})` });
    }
    return shaderSource.call(this, shader, source);
  };
  // What the card is asked to make, counted; and its calls timed by name: how many, how long together, the longest and
  // the slice it stood in (null: outside any slice).
  const made = { programs: 0, textures: 0, buffers: 0, targets: 0 };
  for (const [name, key] of [['createProgram', 'programs'], ['createTexture', 'textures'], ['createBuffer', 'buffers'], ['createFramebuffer', 'targets']]) {
    const own = WebGL2RenderingContext.prototype[name];
    WebGL2RenderingContext.prototype[name] = function counted(...args) { made[key] += 1; return own.apply(this, args); };
  }
  window.__gl = {};
  const TIMED = ['compileShader', 'linkProgram', 'getShaderParameter', 'getProgramParameter', 'getProgramInfoLog', 'getShaderInfoLog', 'getUniformLocation', 'getActiveUniform', 'getActiveAttrib', 'getAttribLocation', 'useProgram', 'bufferData', 'bufferSubData', 'texImage2D', 'texSubImage2D', 'texStorage2D', 'texImage3D', 'texSubImage3D', 'texStorage3D', 'generateMipmap', 'readPixels', 'getError', 'finish', 'flush', 'clientWaitSync', 'getSyncParameter', 'checkFramebufferStatus', 'drawArrays', 'drawElements', 'drawArraysInstanced', 'drawElementsInstanced', 'clear', 'blitFramebuffer', 'getParameter', 'getExtension'];
  for (const name of TIMED) {
    const own = WebGL2RenderingContext.prototype[name];
    if (typeof own !== 'function') continue;
    WebGL2RenderingContext.prototype[name] = function timed(...args) {
      const from = performance.now();
      try { return own.apply(this, args); } finally {
        const took = (performance.now() - from) / 1000;
        const one = (window.__gl[name] ??= { calls: 0, seconds: 0, longest: 0, by: null });
        one.calls += 1;
        one.seconds += took;
        if (took > one.longest) {
          const warm = window.drawn && window.drawn.warm ? window.drawn.warm() : null;
          one.longest = took;
          one.by = warm && warm.meeting !== null ? warm.meeting : warm && warm.after.meeting !== null ? `fill ${warm.after.meeting}` : null;
        }
      }
    };
  }
  // Every tick's work that drew a frame: how long it held the page and what it asked the card to make.
  window.__held = [];
  const raf = window.requestAnimationFrame.bind(window);
  const framesNow = () => (window.drawn && window.drawn.info ? window.drawn.info().framesDrawn : null);
  window.requestAnimationFrame = (callback) => raf((time) => {
    const frames = framesNow();
    const before = { ...made };
    const from = performance.now();
    try { return callback(time); } finally {
      const now = framesNow();
      if (now !== frames) window.__held.push({ frames: now, seconds: (performance.now() - from) / 1000, programs: made.programs - before.programs, textures: made.textures - before.textures, buffers: made.buffers - before.buffers, targets: made.targets - before.targets });
    }
  });
  const post = MessagePort.prototype.postMessage;
  MessagePort.prototype.postMessage = function counted(...args) { window.__turns += 1; return post.apply(this, args); };
  // Every tick of the display: whether a walk of the first list is in hand, and the frames drawn so far.
  window.__ticks = [];
  const tick = () => {
    const warm = window.drawn && window.drawn.warm ? window.drawn.warm() : null;
    const info = window.drawn && window.drawn.info ? window.drawn.info() : null;
    if (warm && info) window.__ticks.push({ walking: warm.listed.length > 0 && !warm.ended, frames: info.framesDrawn, at: performance.now(), cover: warm.slices.length, second: warm.after ? warm.after.slices.length : 0 });
    requestAnimationFrame(tick);
  };
  requestAnimationFrame(tick);
}

const readPage = () => {
  const info = window.drawn.info();
  const warm = window.drawn.warm();
  const world = info.world ?? {};
  const brief = (read) => ({ listed: read.listed.length, first: read.listed[0] ?? null, done: read.done, ended: read.ended, slices: read.slices.length, seconds: read.seconds, longest: read.longest, threw: read.threw, gaveUp: read.gaveUp, leftAtEnd: read.leftAtEnd, firstSlice: read.slices[0] ?? null, wholeSeconds: read.slices.filter((slice) => slice.step === null).reduce((sum, slice) => sum + slice.seconds, 0), wholeParts: new Set(read.slices.filter((slice) => slice.step === null).map((slice) => slice.part)).size, emptySeconds: read.slices.filter((slice) => slice.step === 'empty').reduce((sum, slice) => sum + slice.seconds, 0), emptyParts: new Set(read.slices.filter((slice) => slice.step === 'empty').map((slice) => slice.part)).size, steps: [...new Set(read.slices.map((slice) => slice.step))] });
  return {
    layout: info.format.layout,
    frames: info.framesDrawn,
    cover: brief(warm),
    after: brief(warm.after),
    warmReady: world.warmReady ?? null,
    warmLeft: world.warmLeft ?? null,
    programs: window.__programs.length,
    turns: window.__turns,
    ticks: window.__ticks.length,
    gone: document.getElementById('pre') === null,
  };
};

await withApp(async ({ browser, origin }) => {
  const first = config.sizes.desktop;
  const context = await browser.newContext({ viewport: { width: first.width, height: first.height }, deviceScaleFactor: 1 });
  const page = await context.newPage();
  await page.addInitScript(watch);
  const problems = [];
  page.on('console', (message) => { if (message.type() === 'error') problems.push(`console: ${message.text()}`); });
  page.on('pageerror', (error) => problems.push(`page: ${error}`));
  const read = () => page.evaluate(readPage);
  const until = async (done, what) => {
    const from = Date.now();
    let last = await read();
    while (!done(last)) {
      if (Date.now() - from > WAIT_MS) throw new Error(`layout-step: waited ${WAIT_MS / 1000} s for ${what}`);
      await new Promise((resolve) => setTimeout(resolve, 100));
      last = await read();
    }
    return last;
  };
  const asked = Date.now();
  await page.goto(`${origin}/index.html?data=showcase&level=high#/map`, { waitUntil: 'load' });
  await page.waitForFunction(() => Boolean(window.drawn && window.drawn.ready && window.drawn.warm && window.drawn.info), null, { timeout: WAIT_MS });
  const shown = await until((now) => now.gone && now.cover.ended && now.frames >= 1, 'the first frame');
  console.log(`layout-step: the first page (Desktop, the Map, level high) drew its first frame ${((Date.now() - asked) / 1000).toFixed(1)} s after it was asked for; ${shown.cover.listed} parts listed, ${shown.programs} programs asked for`);
  const running = await until((now) => now.after.slices >= 1, 'the second list to begin');
  check(!running.after.ended, `the first step lands while the second list runs (${running.after.done} of ${running.after.listed} filled)`);

  const strips = [];
  let layout = 'desktop';
  for (const step of STEPS.slice(0, ONLY)) {
    const size = config.sizes[step.to];
    const where = `${layout} to ${step.to}`;
    const before = await read();
    const names = await page.evaluate(() => { window.__gl = {}; return window.__programs.length; });
    const from = Date.now();
    await page.setViewportSize({ width: size.width, height: size.height });
    const answered = (Date.now() - from) / 1000;
    // Frames of the page over the wait: one after another, each as soon as the page gives it, until the new layout's first frame.
    const shots = [];
    let longestAnswer = answered;
    let now = await read();
    for (;;) {
      const t = Date.now();
      shots.push({ at: (t - from) / 1000, jpeg: await page.screenshot({ type: 'jpeg', quality: 80 }) });
      now = await read();
      longestAnswer = Math.max(longestAnswer, (Date.now() - t) / 1000);
      if (now.cover.ended && now.frames > before.frames) break;
      if (Date.now() - from > WAIT_MS) throw new Error(`layout-step: ${where}: waited ${WAIT_MS / 1000} s for the walk's end and a frame`);
    }
    const seconds = (Date.now() - from) / 1000;
    shots.push({ at: seconds, jpeg: await page.screenshot({ type: 'jpeg', quality: 80 }) });
    const ticks = await page.evaluate((start) => window.__ticks.slice(start), before.ticks);
    const walked = ticks.filter((tick) => tick.walking);
    // The first frame of the new layout: the longest time between two ticks of the display from the walk's end on.
    const after = ticks.slice(Math.max(0, ticks.findLastIndex((tick) => tick.walking)));
    const frameHeld = after.reduce((most, tick, i) => (i === 0 ? most : Math.max(most, (tick.at - after[i - 1].at) / 1000)), 0);
    // What stood inside that longest time: the frames drawn in it and the slices of either list that ended in it.
    let gapAt = 0;
    for (let i = 1; i < after.length; i += 1) if (gapAt === 0 || after[i].at - after[i - 1].at > after[gapAt].at - after[gapAt - 1].at) gapAt = i;
    const gapIn = gapAt === 0 ? null : await page.evaluate(([a, b]) => {
      const warm = window.drawn.warm();
      const names = (list, from, to) => list.slice(to >= from ? from : 0, to).map((slice) => `${slice.part}${slice.step ? ` ${slice.step}` : ''} ${slice.said} ${slice.seconds.toFixed(2)} s`);
      return { frames: b.frames - a.frames, slices: [...names(warm.slices, a.cover, b.cover), ...names(warm.after ? warm.after.slices : [], a.second, b.second).map((name) => `second list: ${name}`)] };
    }, [after[gapAt - 1], after[gapAt]]);
    const made = await page.evaluate((start) => window.__programs.slice(start), names);
    check(now.layout === step.to, `${where}: the page took the layout (${now.layout})`);
    check(now.cover.first === 'pipeline' && now.cover.firstSlice !== null && now.cover.firstSlice.part === 'pipeline' && now.cover.firstSlice.step === null, `${where}: the first door called after the step is 'pipeline', whole (${now.cover.firstSlice ? `${now.cover.firstSlice.part}${now.cover.firstSlice.step ? ` ${now.cover.firstSlice.step}` : ''}` : 'no slice'})`);
    check(now.cover.ended && now.cover.done === now.cover.listed && now.cover.threw.length === 0 && now.cover.gaveUp.length === 0 && now.cover.leftAtEnd === 0, `${where}: the walk ended with every part met (${now.cover.done} of ${now.cover.listed}; thrown: ${now.cover.threw.join(', ') || 'none'}; given up: ${now.cover.gaveUp.join(', ') || 'none'})`);
    check(now.warmReady === true && now.warmLeft === 0, `${where}: the world says ready with nothing left (warmReady ${now.warmReady}, warmLeft ${now.warmLeft})`);
    check(walked.every((tick) => tick.frames === before.frames), `${where}: no frame was drawn while the walk was in hand (${walked.length} ticks of the display with it in hand; frames ${before.frames} at the step)`);
    console.log(`     LOGGED ${where}: ${seconds.toFixed(1)} s from the step to the first frame of the new layout; the page took the size after ${answered.toFixed(1)} s and its longest answer was ${longestAnswer.toFixed(1)} s; ${walked.length} ticks of the display passed with the world's place empty; ${now.turns - before.turns} turns of the browser asked for (the interface's own among them); ${now.cover.slices} slices in ${now.cover.seconds.toFixed(1)} s, the longest ${now.cover.longest ? `${now.cover.longest.seconds.toFixed(1)} s (${now.cover.longest.part})` : 'none'}`);
    console.log(`     LOGGED ${where}: of the walk's ${now.cover.seconds.toFixed(1)} s, ${now.cover.wholeSeconds.toFixed(1)} s were 'pipeline' and the ${now.cover.wholeParts - 1} parts the frame at rest draws, whole, and ${now.cover.emptySeconds.toFixed(1)} s the ${now.cover.emptyParts} other parts, empty`);
    const loose = made.filter((one) => one.by === null);
    const byPart = new Map();
    for (const one of made) if (one.by !== null) byPart.set(one.by, [...(byPart.get(one.by) ?? []), one.name]);
    check(loose.length === 0, `${where}: the first frame of the new layout asked the card for no program (${made.length - loose.length} asked for inside the walk's slices; outside any slice: ${loose.map((one) => one.name).join(' | ') || 'none'})`);
    // The frames drawn since the step, each tick's work timed in the page; the card's calls of the step by name.
    await new Promise((resolve) => setTimeout(resolve, 3000));
    const held = await page.evaluate((frames) => window.__held.filter((one) => one.frames > frames), before.frames);
    const cardCalls = await page.evaluate(() => Object.entries(window.__gl).map(([name, one]) => ({ name, ...one })).sort((a, b) => b.seconds - a.seconds).slice(0, 6));
    const told = (one) => `${one.seconds.toFixed(2)} s (${one.programs} programs, ${one.textures} textures, ${one.buffers} buffers, ${one.targets} targets made)`;
    console.log(`     LOGGED ${where}: THE FIRST DRAWN FRAME of the new layout held the page ${held[0] ? told(held[0]) : '?'}; the ${Math.max(0, held.length - 1)} frames after it in 3 s: the longest ${held.length > 1 ? told(held.slice(1).reduce((most, one) => (one.seconds > most.seconds ? one : most))) : 'none'}; the longest time between two ticks of the display from the walk's end on: ${frameHeld.toFixed(2)} s, and in it ${gapIn ? `${gapIn.frames} frames were drawn and these slices ended: ${gapIn.slices.join(', ') || 'none'}` : 'nothing was read'}`);
    console.log(`     LOGGED ${where}: the card's calls from the step on, the six that took longest together: ${cardCalls.map((one) => `${one.name} ${one.calls} calls ${one.seconds.toFixed(2)} s, the longest ${one.longest.toFixed(2)} s in ${one.by ?? 'no slice'}`).join('; ')}`);
    console.log(`     LOGGED ${where}: ${made.length} programs asked for${made.length > 0 ? `, by the part whose slice asked: ${[...byPart].map(([part, names]) => `${part}: ${names.join(' | ')}`).join('; ')}` : ''}`);
    // The second list written at the step: begun again behind the page, a 'fill' a slice.
    const filling = await until((one) => one.after.slices >= 1 || one.after.ended, `${where}: the second list's first slice`);
    check(filling.after.listed > 0 && filling.after.gaveUp.length === 0 && filling.after.threw.length === 0 && filling.after.steps.every((word) => word === 'fill'), `${where}: the second list was written again and fills (${filling.after.done} of ${filling.after.listed} filled, ${filling.after.slices} slices; thrown: ${filling.after.threw.join(', ') || 'none'}; given up: ${filling.after.gaveUp.join(', ') || 'none'})`);
    record.steps.push({ where, row: step.row, seconds, answered, longestAnswer, emptyTicks: walked.length, turns: now.turns - before.turns, slices: now.cover.slices, sliceSeconds: now.cover.seconds, longest: now.cover.longest, frameHeld, gapIn, held: held.slice(0, 8), cardCalls, programs: made, shots: shots.map((shot) => shot.at) });
    if (step.row !== null) {
      // Six of the frames: the first, the last, and four between at even places.
      const picked = shots.length <= 6 ? shots : [0, 1, 2, 3, 4, 5].map((i) => shots[Math.round((i * (shots.length - 1)) / 5)]);
      picked.forEach((shot, i) => writeFileSync(join(OUT, `${layout}-to-${step.to}-${i + 1}.jpg`), shot.jpeg));
      strips.push({ row: `${step.row}: ${seconds.toFixed(1)} s to the first frame, ${made.length} programs, ${walked.length} ticks with no picture`, shots: picked });
    }
    layout = step.to;
  }
  // After the last step: the second list fills on to its end, or for SECOND_MS.
  if (ONLY === STEPS.length) {
    const from = Date.now();
    let last = await read();
    const at = last.after.done;
    while (!last.after.ended && Date.now() - from < SECOND_MS) {
      await new Promise((resolve) => setTimeout(resolve, 500));
      last = await read();
    }
    check(last.after.gaveUp.length === 0 && last.after.threw.length === 0 && (last.after.ended ? last.after.done === last.after.listed : last.after.done > at), `after the last step the second list ${last.after.ended ? 'ended with every part filled' : `filled on for ${SECOND_MS / 1000} s and gave no part up`} (${last.after.done} of ${last.after.listed} filled in ${last.after.slices} slices; ${at} at the walk's end; thrown: ${last.after.threw.join(', ') || 'none'}; given up: ${last.after.gaveUp.join(', ') || 'none'})`);
    console.log(`     LOGGED: the second list ${last.after.ended ? 'ended' : 'had not ended'} ${((Date.now() - from) / 1000).toFixed(1)} s after the last step's first frame`);
    record.second = { ended: last.after.ended, done: last.after.done, listed: last.after.listed, slices: last.after.slices, seconds: (Date.now() - from) / 1000 };
  }
  check(problems.length === 0, `the page said nothing in its console and made no error (${problems.slice(0, 3).join(' | ') || 'none'})`);

  // The strip: one row a step, six frames each with its second.
  const sheet = await (await browser.newContext({ viewport: { width: 1200, height: 100 }, deviceScaleFactor: 1 })).newPage();
  const cell = (shot) => `<figure><img src="data:image/jpeg;base64,${shot.jpeg.toString('base64')}"><figcaption>${shot.at.toFixed(1)} s</figcaption></figure>`;
  await sheet.setContent(`<style>body{margin:0;padding:8px;background:#111;color:#eee;font:13px sans-serif;width:1184px}h2{font:600 14px sans-serif;margin:10px 0 4px}div{display:flex;gap:6px;align-items:flex-start}figure{margin:0;flex:1 1 0;min-width:0}img{width:100%;display:block}figcaption{padding:2px 0}</style>${strips.map((strip) => `<h2>${strip.row}</h2><div>${strip.shots.map(cell).join('')}</div>`).join('')}`, { waitUntil: 'load' });
  // The strip is a picture for the report and no check: the browser can refuse one shot of a long sheet, so it is asked three times.
  let strip = null;
  for (let turn = 0; turn < 3 && !strip; turn += 1) {
    strip = await sheet.screenshot({ type: 'jpeg', quality: 85, fullPage: true }).catch(() => null);
    if (!strip) await sheet.waitForTimeout(2000);
  }
  if (strip) writeFileSync(join(OUT, 'strip.jpg'), strip);
  else console.log('     LOGGED the strip was not written: the browser gave no shot of its sheet in three asks');
  await context.close();
});

writeFileSync(join(OUT, 'layout-step.json'), `${JSON.stringify({ ...record, failures }, null, 2)}\n`);
console.log(failures.length === 0 ? 'layout-step: every check held' : `layout-step: ${failures.length} FAILED\n${failures.map((line) => `  ${line}`).join('\n')}`);
process.exit(failures.length === 0 ? 0 : 1);
