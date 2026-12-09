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
// AND THE WORLD'S PLACE IN THE WALK (the lead's ruling of Dec 8, 2026, 11:50 AM MT): one still taken with the walk in
// hand before it and after it holds the ground the frame's element says is its own, at SKY_MOST of the SKY_POINTS at
// the least (a word or a panel may stand on the others): not the canvas's empty buffer. And that ground is the frame
// drawn last: FRAME_MOST of its stops at the least stand within FRAME_NEAR of the same row of the canvas, read here
// just before the step the page's own way (src/app/ground.ts, `stopsOfFrame`: the canvas into 9 by 8, the middle value
// along each row, then of the three rows about it); a stop may pass instead by that value brought down to the limit
// of a block of type, as `groundOfStops` brings it, only where a run of open type stands within the stop's reach, and
// FRAME_UNDER_TYPE_MOST of a size's stops at the most; each such stop is printed with its run (the lead's ruling of
// Dec 8, 2026, 8:44 PM MT). And the page read that frame once from the step on, not each frame.
//   THE MEASURE BEFORE (to Dec 8, 2026, 8:18 PM MT; the lead's ruling of that hour) set each stop against the middle
//   of nine single pixels of its row in a still of the page. It did not read the frame as the page does, three ways
//   (MEASURED on the Map, iPad to iPhone, three runs, the same four stops of eight each time): the page takes the
//   middle of three rows, so a row the country crosses whole is not in the ground, and that reading asked each row's
//   own value; the page's copy is the browser's reduction of a whole place, and nine single pixels fall on state
//   lines and pills; and a still of the page holds the page's panels, the Map's time bar on iPad's lowest row, where
//   the canvas under it is another colour. Set against the canvas read the page's way the ground stood within 5 of
//   255 on 8 stops of 8, six steps of six. That reading is still PRINTED at every step, asserted nowhere, so a drift
//   between the two shows. The arithmetic itself is tested with no browser, on a made picture of known numbers
//   (tests/frame-ground-stops.test.ts), since this check writes it a second time.
// AND THE THINGS THAT STAND ON THE LAND (fault 290 (a); the lead's ruling of Dec 8, 2026, 8:18 PM MT): with the walk in
// hand no city pill of the Map is shown, for there is no land under it; with the new layout's first frame each is again.
// AND THE TYPE ON THAT GROUND (the lead's ruling of Dec 8, 2026, 1:11 PM MT; kit/spec/SCREENS.md 8), by the type
// judge's own way (tests/type-ground.mjs): with the walk in hand the page hands its runs of type, type is hidden and a
// second still is the ground; the ground of every run, the 95th percentile of the relative luminance inside its tight
// box (R45), is at most the limit of the run's ink (0.183 under white down to 0.099, src/ui/frame/ink.ts). Read at each
// step of the Map and at one step of a BRIGHT kind on a page of its own, where the frame drawn last is pale:
// Now, sunny at noon, Desktop to iPhone.
// LOGGED, not asserted (a machine that draws in software says nothing of a card's times, kit/03-METHOD.md line 308):
// the seconds from the step to the first frame of the new layout, the ticks of the display that passed with the walk
// in hand (the frames the world's place stood empty), the turns of the browser asked for meanwhile, the slices, and
// the programs the card was asked for, each by its fragment text's length and first uniforms.
// THE STRIP: six frames over each wait of three steps (out/work/layout-step/strip.jpg and one JPEG a frame).
//   node tests/layout-step.mjs               the four steps, then the second list
//   node tests/layout-step.mjs --steps 2     a short read: the first two steps alone, the second list not waited on
//   node tests/layout-step.mjs --steps 0 --bright     the bright kind's step alone
//   node tests/layout-step.mjs --steps 0 --ladder     the ladder's step alone
//   node tests/layout-step.mjs --steps 0 --days       the seven days' step alone
//   node tests/layout-step.mjs --steps 2 --plain      the first two steps with no still asked of the page: the seconds alone
import { mkdirSync, writeFileSync } from 'node:fs';
import { inflateSync } from 'node:zlib';
import { join } from 'node:path';
import { ROOT, readJson } from '../tools/lib/facts.mjs';
import { withApp } from '../tools/lib/browser.mjs';
import { walkFrames } from './layout-step-ticks.mjs';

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
/** Where the walk's still is read, shares of the frame: five across on three rows. */
const SKY_POINTS = [0.3, 0.5, 0.7].flatMap((v) => [0.1, 0.3, 0.5, 0.7, 0.9].map((u) => [u, v]));
/** How many of them hold the sky at the least, and how far a channel may stand from the sky's own, of 255. */
const SKY_MOST = 10;
const SKY_NEAR = 4;
/** How many of the ground's stops stand by the frame drawn last at the least, how far a channel may stand from that row's value, of 255 (the weather moves between the two and the frame has its grain), and at how many places a row is read, on how many rows (src/app/ground.ts, STEP_PLACES and STEP_ROWS). */
const FRAME_MOST = 6;
const FRAME_NEAR = 12;
const FRAME_PLACES = 9;
const FRAME_ROWS = 8;
/** How many of a size's stops may pass by the value brought down under type and not by the row's own, at the most (the lead's ruling of Dec 8, 2026, 8:44 PM MT). */
const FRAME_UNDER_TYPE_MOST = 2;
/** The parts of the Map that stand on the land (src/ui/frame/land.ts, `standsOnLand`): the city pills and the storm pointers, one group, and a pill that leaves, which carries no group. */
const ON_LAND = '[data-group="chips"], [data-part^="own:chip-leaving:"]';
/** The bright kind's page, and where its step goes. */
const BRIGHT = { query: 'level=high', route: 'now?kind=sunny&time=12:00', to: 'iphone', name: 'the bright kind (Now, sunny at noon), desktop to iphone', file: 'bright', arg: '--bright', labels: '[data-part^="hour:"], [data-part="own:now-mark"]', said: 'label of the ring\'s hours or its word NOW' };
/**
 * The pages whose labels name a thing the canvas draws, and where their steps go (the lead's rulings of Dec 8, 2026,
 * 2:55 PM and 3:34 PM MT): none of those labels is shown while the canvas draws nothing. Storm's ladder, its five
 * labels with their ticks; This Week's seven days; the ring's hours are read on the bright kind's page, above.
 */
const LADDER = { query: 'data=showcase&level=high', route: 'storm', to: 'iphone', name: 'the ladder (Storm), desktop to iphone', file: 'ladder', arg: '--ladder', labels: '[data-part^="own:rod-"]', said: 'label of the ladder' };
const DAYS = { query: 'data=showcase&level=high', route: 'week', to: 'iphone', name: 'the seven days (This Week), desktop to iphone', file: 'days', arg: '--days', labels: '[data-part^="day:"]', said: 'day of the seven' };
/** The parts a selector names on the page, each shown or not. */
const labelsShown = (selector) => [...document.querySelectorAll(selector)].map((part) => getComputedStyle(part).visibility === 'visible');
/** Where in a run's box its ground is judged: its bright end (R45). */
const TYPE_PERCENTILE = 0.95;
/** A plain run (the lead's word of Dec 8, 2026, 1:22 PM MT, (e)): no still is asked of the page from the step to the new layout's first frame, so the seconds logged are the page's own; the checks that read a still are not made. */
const PLAIN = process.argv.includes('--plain');
const ONLY = process.argv.includes('--steps') ? Number(process.argv[process.argv.indexOf('--steps') + 1]) : STEPS.length;
const failures = [];

/** A still's pixels: a PNG of 8 bits a channel, RGB or RGBA, not interlaced (what the browser's screenshot is). As tests/preloader-page.mjs reads its own. */
function pixelsOf(png) {
  let at = 8, width = 0, height = 0, channels = 0;
  const parts = [];
  while (at < png.length) {
    const length = png.readUInt32BE(at), type = png.toString('latin1', at + 4, at + 8), data = png.subarray(at + 8, at + 8 + length);
    if (type === 'IHDR') {
      width = data.readUInt32BE(0); height = data.readUInt32BE(4); channels = data[9] === 6 ? 4 : data[9] === 2 ? 3 : 0;
      if (data[8] !== 8 || channels === 0 || data[12] !== 0) throw new Error('a still of a kind this check does not read');
    }
    if (type === 'IDAT') parts.push(data);
    at += 12 + length;
  }
  const raw = inflateSync(Buffer.concat(parts)), row = width * channels, out = Buffer.alloc(row * height);
  for (let y = 0; y < height; y++) {
    const filter = raw[y * (row + 1)], from = y * (row + 1) + 1, to = y * row;
    for (let i = 0; i < row; i++) {
      const left = i >= channels ? out[to + i - channels] : 0, up = y > 0 ? out[to + i - row] : 0, corner = i >= channels && y > 0 ? out[to + i - row - channels] : 0;
      const near = Math.abs(up - corner) <= Math.abs(left - corner) && Math.abs(up - corner) <= Math.abs(left + up - 2 * corner) ? left : Math.abs(left - corner) <= Math.abs(left + up - 2 * corner) ? up : corner;
      out[to + i] = (raw[from + i] + [0, left, up, (left + up) >> 1, near][filter]) & 255;
    }
  }
  return { width, height, at: (x, y) => [0, 1, 2].map((c) => out[(y * width + x) * channels + c]) };
}

/** The stops of a ground the page laid: each `rgb(r, g, b) P%` of a `linear-gradient` down the frame (src/app/ground.ts, `groundOfFrame`). */
function stopsOf(sky) {
  return /^linear-gradient\(/.test(sky) ? [...sky.matchAll(/rgb\((\d+), (\d+), (\d+)\) ([\d.]+)%/g)].map((found) => ({ rgb: [Number(found[1]), Number(found[2]), Number(found[3])], share: Number(found[4]) / 100 })) : [];
}

/** The ground's own colour at a share of the frame's height: the line between the two stops about it, the nearest stop's colour past either end. */
function skyAt(sky, share) {
  const stops = stopsOf(sky);
  if (stops.length < 2) return null;
  const next = stops.findIndex((stop) => stop.share >= share);
  if (next === 0) return stops[0].rgb;
  if (next < 0) return stops[stops.length - 1].rgb;
  const a = stops[next - 1], b = stops[next], t = (share - a.share) / (b.share - a.share);
  return [0, 1, 2].map((c) => a.rgb[c] + (b.rgb[c] - a.rgb[c]) * t);
}

/** Each run of type with the ground it stands on: the still of the page with type hidden, read inside the run's tight box as tests/type-ground.mjs reads it. */
function groundsOf(runs, still, origin) {
  const linear = (byte) => { const c = byte / 255; return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4; };
  return runs.map((run) => {
    const x0 = Math.max(0, Math.round(origin[0] + run.rect.x)), y0 = Math.max(0, Math.round(origin[1] + run.rect.y));
    const x1 = Math.min(still.width, Math.max(x0 + 1, Math.round(origin[0] + run.rect.x + run.rect.width))), y1 = Math.min(still.height, Math.max(y0 + 1, Math.round(origin[1] + run.rect.y + run.rect.height)));
    if (x1 <= x0 || y1 <= y0) return null;
    const light = new Float64Array((x1 - x0) * (y1 - y0));
    for (let y = y0; y < y1; y += 1) for (let x = x0; x < x1; x += 1) { const [r, g, b] = still.at(x, y); light[(y - y0) * (x1 - x0) + x - x0] = 0.2126 * linear(r) + 0.7152 * linear(g) + 0.0722 * linear(b); }
    light.sort();
    return { ...run, light: light[Math.min(light.length - 1, Math.floor(TYPE_PERCENTILE * (light.length - 1) + 0.5))] };
  }).filter((run) => run !== null);
}

/** With a walk in hand: a still, the ground the frame's element says is its own, and the page's runs of type. */
async function walkStill(page, labels = null) {
  const png = await page.screenshot({ type: 'png' });
  const said = await page.evaluate(() => {
    const frame = document.querySelector('[data-frame]');
    const box = frame ? frame.getBoundingClientRect() : null;
    return { sky: frame ? getComputedStyle(frame).backgroundImage : null, origin: box ? [box.left, box.top] : [0, 0], high: box ? box.height : 0, runs: window.drawn.typeRuns() };
  });
  return { png, ...said, labels: labels === null ? [] : await page.evaluate(labelsShown, labels) };
}
/** The same page with its type hidden: the ground the runs stand on. */
async function groundStill(page) {
  await page.evaluate(() => window.drawn.typeHidden(true));
  const ground = await page.screenshot({ type: 'png' });
  await page.evaluate(() => window.drawn.typeHidden(false));
  return ground;
}
/**
 * The bright row's page alone: the display's ticks can be parked. While `window.__park` is set, a tick that comes with
 * no walk in hand is kept and not run, so the page draws no frame and the walk's ground stands for as long as the
 * stills take; a tick inside a walk runs, as a door that says "wait" is asked again after one. `window.__unpark()` hands
 * the kept ticks back to the display.
 */
const park = () => {
  const own = window.requestAnimationFrame.bind(window);
  const kept = [];
  window.__park = false;
  window.requestAnimationFrame = (step) => own((at) => {
    if (window.__park && window.drawn && window.drawn.warm && window.drawn.warm().ended) kept.push(step); else step(at);
  });
  window.__unpark = () => { window.__park = false; for (const step of kept.splice(0)) own(step); };
};
const record = { steps: [] };
const check = (ok, text) => {
  if (!ok) failures.push(text);
  console.log(`${ok ? 'ok  ' : 'FAIL'} ${text}`);
};
/** The type's ground in a walk's two stills (`walkStill`), judged run by run. */
const checkType = (where, inWalk) => {
  const runs = inWalk === null || inWalk.ground === null ? [] : groundsOf(inWalk.runs, pixelsOf(inWalk.ground), inWalk.origin);
  const over = runs.filter((run) => run.light > run.limit);
  const open = runs.filter((run) => run.ground === 'scene');
  const nearest = open.reduce((most, run) => (most === null || run.light / run.limit > most.light / most.limit ? run : most), null);
  const told = (run) => `"${run.text}" (${run.part ?? 'no part'}, on ${run.ground === 'scene' ? 'the open ground' : `the panel ${run.panel}`}) on ${run.light.toFixed(3)}, its ink's limit ${run.limit}`;
  check(runs.length > 0 && over.length === 0, `${where}: every run of type stands within its ink's limit in the walk (${runs.length === 0 ? 'no run was read with the walk in hand' : `${runs.length} runs judged, ${open.length} of them on the open ground${nearest ? `, the nearest to its limit ${told(nearest)}` : ''}; over: ${over.length === 0 ? 'none' : `${over.length}: ${over.slice(0, 6).map(told).join(' | ')}`}`})`);
  return { runs: runs.length, open: open.length, over: over.map((run) => ({ text: run.text, part: run.part, on: run.ground, light: run.light, limit: run.limit })) };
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
  // The page's reads of its own frame (src/app/ground.ts, `groundOfFrame`): each drawing into a small canvas of 9 by 8
  // and each reading back from one, with its time.
  window.__reads = [];
  for (const name of ['drawImage', 'getImageData']) {
    const own = CanvasRenderingContext2D.prototype[name];
    CanvasRenderingContext2D.prototype[name] = function timed(...args) {
      const from = performance.now();
      try { return own.apply(this, args); } finally {
        if (this.canvas.width === 9 && this.canvas.height === 8) window.__reads.push({ name, ms: performance.now() - from });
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
  // Every arrival of a size, noted before the app's own listener runs (this script is the page's first, and it listens
  // on the way down): the frames drawn at that instant and the ticks counted before it. A step's count of frames is
  // this one (tests/layout-step-ticks.mjs says why), not a read made some calls of the browser before the size is set.
  window.__sized = [];
  window.addEventListener('resize', () => window.__sized.push({ frames: framesNow(), ticks: window.__ticks.length }), true);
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
    sized: window.__sized.map((one) => one.frames),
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
    // The frame as it stands before the step: what the walk's ground is set beside. Taken before the step's own reads begin, so nothing of this stands between them and the step.
    const stood = pixelsOf(await page.screenshot({ type: 'png' }));
    // What the page's read of its frame costs here: the same calls as `groundOfFrame` (src/app/ground.ts) makes at the step, once, on the frame at rest.
    // Twice, one after the other: the first may wait for a frame the card still has in hand.
    const readMs = await page.evaluate(() => [0, 1].map(() => {
      const from = performance.now(), small = document.createElement('canvas');
      small.width = 9; small.height = 8;
      const pen = small.getContext('2d');
      pen.drawImage(document.querySelector('canvas'), 0, 0, 9, 8);
      pen.getImageData(0, 0, 9, 8);
      return performance.now() - from;
    }));
    console.log(`     LOGGED ${where}: the read of the frame the page makes at a step (the canvas into 9 by 8 and back), made here twice before it: ${readMs.map((ms) => ms.toFixed(1)).join(' and ')} ms`);
    // The frame as the page reads it at a step (src/app/ground.ts, `stopsOfFrame`), read here just before the step: the
    // canvas down to the horizon's row into 9 by 8, the middle value along each row, then of the three rows about it.
    const copy = await page.evaluate(([places, rows]) => {
      const canvas = document.querySelector('canvas'), small = document.createElement('canvas');
      const row = window.drawn.info().world?.pipeline?.horizonRowShare?.middle;
      const foot = typeof row === 'number' && row > 0 && row < 1 ? row : 1;
      small.width = places; small.height = rows;
      const pen = small.getContext('2d');
      pen.drawImage(canvas, 0, 0, canvas.width, canvas.height * foot, 0, 0, places, rows);
      const data = pen.getImageData(0, 0, places, rows).data;
      const middle = (values) => values.sort((a, b) => a - b)[values.length >> 1];
      const own = Array.from({ length: rows }, (_, r) => [0, 1, 2].map((c) => middle(Array.from({ length: places }, (_, place) => data[4 * (r * places + place) + c]))));
      return own.map((one, r) => one.map((value, c) => middle([own[Math.max(0, r - 1)][c], value, own[Math.min(rows - 1, r + 1)][c]])));
    }, [FRAME_PLACES, FRAME_ROWS]);
    const before = await read();
    const names = await page.evaluate(() => { window.__gl = {}; window.__reads = []; return window.__programs.length; });
    const from = Date.now();
    await page.setViewportSize({ width: size.width, height: size.height });
    const answered = (Date.now() - from) / 1000;
    // Frames of the page over the wait: one after another, each as soon as the page gives it, until the new layout's first frame.
    const shots = [];
    let longestAnswer = answered;
    let now = await read();
    // One still with the walk in hand at the read before it and at the read after it, and the ground the frame's element says then.
    let inWalk = null;
    // The frames drawn when the size reached the page (the latest arrival since the read before the step); null until one is seen.
    const atStep = (one) => (one.sized.length > before.sized.length ? one.sized[one.sized.length - 1] : null);
    for (;;) {
      const t = Date.now();
      if (!PLAIN) shots.push({ at: (t - from) / 1000, jpeg: await page.screenshot({ type: 'jpeg', quality: 80 }) });
      now = await read();
      if (!PLAIN && inWalk === null && !now.cover.ended) {
        const had = await walkStill(page, ON_LAND);
        if (!(await read()).cover.ended) {
          // The second still, type hidden: the walk's while no frame has been drawn since the step (the ground stands until the new layout's first frame is shown).
          const ground = await groundStill(page);
          const then = await read();
          inWalk = { ...had, ground: then.frames === atStep(then) ? ground : null, at: (Date.now() - from) / 1000 };
        }
      }
      longestAnswer = Math.max(longestAnswer, (Date.now() - t) / 1000);
      if (now.cover.ended && atStep(now) !== null && now.frames > atStep(now)) break;
      if (Date.now() - from > WAIT_MS) throw new Error(`layout-step: ${where}: waited ${WAIT_MS / 1000} s for the walk's end and a frame`);
    }
    const seconds = (Date.now() - from) / 1000;
    if (!PLAIN) shots.push({ at: seconds, jpeg: await page.screenshot({ type: 'jpeg', quality: 80 }) });
    const ticks = await page.evaluate((start) => window.__ticks.slice(start), before.ticks);
    const sized = await page.evaluate(([start, tick]) => window.__sized.slice(start).map((one) => ({ frames: one.frames, ticks: one.ticks - tick })), [before.sized.length, before.ticks]);
    // The ticks judged with no browser (tests/layout-step-ticks.mjs): those of the walk, those before its first, and the frames drawn when the size arrived.
    const inStep = walkFrames(ticks, before.frames, sized);
    const walked = inStep.walked;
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
    if (!PLAIN) {
      const still = inWalk === null ? null : pixelsOf(inWalk.png);
      const seen = still === null ? [] : SKY_POINTS.map(([u, v]) => { const y = Math.floor(v * still.height); return { is: still.at(Math.floor(u * still.width), y), sky: skyAt(inWalk.sky ?? '', (y + 0.5) / still.height) }; });
      const held = seen.filter((one) => one.sky !== null && one.is.every((value, c) => Math.abs(value - one.sky[c]) <= SKY_NEAR)).length;
      const black = seen.filter((one) => one.is.every((value) => value === 0)).length;
      check(still !== null && held >= SKY_MOST, `${where}: the world's place holds its ground in the walk (${still === null ? 'no still was had with the walk in hand' : `${held} of ${SKY_POINTS.length} points hold it ${inWalk.at.toFixed(1)} s after the step, ${black} are black; the frame's ground: ${inWalk.sky}; the middle point reads rgb(${seen[7].is.join(', ')})`})`);
      // The page's own read of its frame, from the step on: once, and what it took.
      const reads = await page.evaluate(() => window.__reads);
      const drew = reads.filter((one) => one.name === 'drawImage'), back = reads.filter((one) => one.name === 'getImageData');
      check(drew.length === 1 && back.length === 1, `${where}: the page read its frame once from the step to the first frame of the new layout (${drew.length} drawn into the small canvas, ${back.length} read back; ms: ${reads.map((one) => `${one.name} ${one.ms.toFixed(1)}`).join(', ') || 'none'})`);
      // Each stop of the ground beside its row of the canvas as the page reads it (`copy`, above). A stop that a block of
      // type on the open ground stands by (within one stop's reach, as `groundOfStops` has it; the last stop answers for
      // every block under it) may be that value brought down to the block's limit, in its own colour.
      const linear = (byte) => (byte <= 10 ? byte / 3294.6 : ((byte / 255 + 0.055) / 1.055) ** 2.4);
      const lightOf = (rgb) => 0.2126 * linear(rgb[0]) + 0.7152 * linear(rgb[1]) + 0.0722 * linear(rgb[2]);
      const laid = stopsOf(inWalk?.sky ?? '');
      const reach = laid.length > 1 ? laid[1].share - laid[0].share : 0;
      const open = (inWalk?.runs ?? []).filter((run) => run.ground === 'scene');
      const stops = laid.map((stop, row) => {
        const read = copy[row] ?? null;
        // The open type within this stop's reach, and of it the run whose ink asks the darkest ground.
        const by = (other) => other !== null && stop.rgb.every((value, c) => Math.abs(value - other[c]) <= FRAME_NEAR);
        const under = open.filter((run) => run.rect.y + run.rect.height >= (stop.share - reach) * inWalk.high && (row === laid.length - 1 || run.rect.y <= (stop.share + reach) * inWalk.high)).reduce((least, run) => (least === null || run.limit < least.limit ? run : least), null);
        const fall = read === null || under === null ? 1 : under.limit / lightOf(read);
        const down = read === null || fall >= 1 ? null : read.map((byte) => Math.max(0, Math.floor(255 * (1.055 * (linear(byte) * fall) ** (1 / 2.4) - 0.055))));
        // The reading before: the middle of nine single pixels of the stop's row in the still of the page. Printed, asserted nowhere.
        const y = Math.min(stood.height - 1, Math.floor(stop.share * stood.height));
        const pixels = [0, 1, 2].map((c) => Array.from({ length: FRAME_PLACES }, (_, place) => stood.at(Math.floor(((place + 0.5) / FRAME_PLACES) * stood.width), y)[c]).sort((a, b) => a - b)[FRAME_PLACES >> 1]);
        // By its row's own value first; by the value brought down only where a run of open type stands within its reach.
        return { ...stop, read, down, under, pixels, own: by(read), underType: !by(read) && under !== null && by(down), nearPixels: by(pixels) };
      });
      // Of the stops that pass by the brought-down value, FRAME_UNDER_TYPE_MOST count at the most.
      const underType = stops.filter((stop) => stop.underType);
      const near = stops.filter((stop) => stop.own).length + Math.min(FRAME_UNDER_TYPE_MOST, underType.length);
      const at = (stop) => `${Math.round(100 * stop.share)}%`;
      check(stops.length >= FRAME_MOST && near >= FRAME_MOST, `${where}: the walk's ground is the frame drawn last (${stops.length === 0 ? 'the frame\'s element holds no ground of stops' : `${near} of ${stops.length} stops within ${FRAME_NEAR} of their row of the canvas read the page's way just before the step, ${underType.length} of them by that row brought down under type (${FRAME_UNDER_TYPE_MOST} count at the most); ${stops.map((stop) => `${at(stop)}: ${stop.rgb.join(' ')} by ${stop.read === null ? 'no row' : stop.read.join(' ')}${stop.down === null ? '' : `, under type ${stop.down.join(' ')}`}`).join(' | ')}`})`);
      console.log(`     LOGGED ${where}: the stops that passed by their row brought down under type and not by the row's own: ${underType.map((stop) => `${at(stop)}: ${stop.rgb.join(' ')} by ${stop.down.join(' ')} (the row's own ${stop.read.join(' ')}), under "${stop.under.text}" (${stop.under.part ?? 'no part'}, its ink's limit ${stop.under.limit})`).join(' | ') || 'none'}`);
      console.log(`     LOGGED ${where}: the reading before, asserted nowhere (the middle of ${FRAME_PLACES} single pixels of each stop's row in a still of the page before the step): ${stops.filter((stop) => stop.nearPixels).length} of ${stops.length} within ${FRAME_NEAR}; ${stops.map((stop) => `${at(stop)}: ${stop.rgb.join(' ')} by ${stop.pixels.join(' ')}`).join(' | ')}`);
      // The things that stand on the land: none shown with the walk in hand, each again with the new layout's first frame.
      const pills = inWalk === null ? [] : inWalk.labels;
      const again = await page.evaluate(labelsShown, ON_LAND);
      check(pills.length > 0 && pills.every((shown) => !shown) && again.length > 0 && again.every((shown) => shown), `${where}: no city pill of the Map is shown while the walk is in hand, and each is again with the new layout's first frame (${inWalk === null ? 'no still was had with the walk in hand' : `${pills.filter((shown) => shown).length} of ${pills.length} shown in the walk`}; ${again.filter((shown) => shown).length} of ${again.length} after it)`);
      if (inWalk !== null) writeFileSync(join(OUT, `${layout}-to-${step.to}-in-walk.png`), inWalk.png);
      if (inWalk !== null && inWalk.ground !== null) writeFileSync(join(OUT, `${layout}-to-${step.to}-in-walk-ground.png`), inWalk.ground);
    }
    const type = PLAIN ? null : checkType(where, inWalk);
    // Which side a miss is on: the frames counted at each tick with the walk in hand, and at the ticks between this check's own read and the walk's first.
    const counted = (some) => [...new Set(some.map((tick) => tick.frames))].map((frames) => `${frames} on ${some.filter((tick) => tick.frames === frames).length} ticks`).join(', ') || 'no tick';
    check(inStep.held, `${where}: no frame was drawn while the walk was in hand (${walked.length} ticks of the display with it in hand; frames ${inStep.atStep ?? 'not read: no size was seen to arrive'} when the size reached the page; the ticks in the walk counted ${counted(walked)}; the ticks before its first counted ${counted(inStep.lead)})`);
    console.log(`     LOGGED ${where}: the page at rest drew ${inStep.atRest ?? '?'} frames between this test's read before the step (${before.frames}) and the size's arrival, asserted nowhere; ${sized.length} arrivals of a size in the step`);
    console.log(`     LOGGED ${where}: ${seconds.toFixed(1)} s from the step to the first frame of the new layout; the page took the size after ${answered.toFixed(1)} s and its longest answer was ${longestAnswer.toFixed(1)} s; ${walked.length} ticks of the display passed with the world's place empty; ${now.turns - before.turns} turns of the browser asked for (the interface's own among them); ${now.cover.slices} slices in ${now.cover.seconds.toFixed(1)} s, the longest ${now.cover.longest ? `${now.cover.longest.seconds.toFixed(1)} s (${now.cover.longest.part})` : 'none'}`);
    console.log(`     LOGGED ${where}: of the walk's ${now.cover.seconds.toFixed(1)} s, ${now.cover.wholeSeconds.toFixed(1)} s were 'pipeline' and the ${now.cover.wholeParts - 1} parts the frame at rest draws, whole, and ${now.cover.emptySeconds.toFixed(1)} s the ${now.cover.emptyParts} other parts, empty`);
    const loose = made.filter((one) => one.by === null);
    const byPart = new Map();
    for (const one of made) if (one.by !== null) byPart.set(one.by, [...(byPart.get(one.by) ?? []), one.name]);
    check(loose.length === 0, `${where}: the first frame of the new layout asked the card for no program (${made.length - loose.length} asked for inside the walk's slices; outside any slice: ${loose.map((one) => one.name).join(' | ') || 'none'})`);
    // The frames drawn since the step, each tick's work timed in the page; the card's calls of the step by name.
    await new Promise((resolve) => setTimeout(resolve, 3000));
    const held = await page.evaluate((frames) => window.__held.filter((one) => one.frames > frames), inStep.atStep ?? before.frames);
    const cardCalls = await page.evaluate(() => Object.entries(window.__gl).map(([name, one]) => ({ name, ...one })).sort((a, b) => b.seconds - a.seconds).slice(0, 6));
    const told = (one) => `${one.seconds.toFixed(2)} s (${one.programs} programs, ${one.textures} textures, ${one.buffers} buffers, ${one.targets} targets made)`;
    console.log(`     LOGGED ${where}: THE FIRST DRAWN FRAME of the new layout held the page ${held[0] ? told(held[0]) : '?'}; the ${Math.max(0, held.length - 1)} frames after it in 3 s: the longest ${held.length > 1 ? told(held.slice(1).reduce((most, one) => (one.seconds > most.seconds ? one : most))) : 'none'}; the longest time between two ticks of the display from the walk's end on: ${frameHeld.toFixed(2)} s, and in it ${gapIn ? `${gapIn.frames} frames were drawn and these slices ended: ${gapIn.slices.join(', ') || 'none'}` : 'nothing was read'}`);
    console.log(`     LOGGED ${where}: the card's calls from the step on, the six that took longest together: ${cardCalls.map((one) => `${one.name} ${one.calls} calls ${one.seconds.toFixed(2)} s, the longest ${one.longest.toFixed(2)} s in ${one.by ?? 'no slice'}`).join('; ')}`);
    console.log(`     LOGGED ${where}: ${made.length} programs asked for${made.length > 0 ? `, by the part whose slice asked: ${[...byPart].map(([part, names]) => `${part}: ${names.join(' | ')}`).join('; ')}` : ''}`);
    // The second list written at the step: begun again behind the page, a 'fill' a slice.
    const filling = await until((one) => one.after.slices >= 1 || one.after.ended, `${where}: the second list's first slice`);
    check(filling.after.listed > 0 && filling.after.gaveUp.length === 0 && filling.after.threw.length === 0 && filling.after.steps.every((word) => word === 'fill'), `${where}: the second list was written again and fills (${filling.after.done} of ${filling.after.listed} filled, ${filling.after.slices} slices; thrown: ${filling.after.threw.join(', ') || 'none'}; given up: ${filling.after.gaveUp.join(', ') || 'none'})`);
    record.steps.push({ where, row: step.row, seconds, answered, longestAnswer, emptyTicks: walked.length, type, turns: now.turns - before.turns, slices: now.cover.slices, sliceSeconds: now.cover.seconds, longest: now.cover.longest, frameHeld, gapIn, held: held.slice(0, 8), cardCalls, programs: made, shots: shots.map((shot) => shot.at) });
    if (step.row !== null && !PLAIN) {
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
  // The bright kind, the ladder and the seven days, each on a page of its own: one step, read for the type's ground and for the labels of what the canvas draws.
  for (const alone of [BRIGHT, LADDER, DAYS]) {
    if (!(ONLY === STEPS.length || process.argv.includes(alone.arg))) continue;
    const bright = await (await browser.newContext({ viewport: { width: first.width, height: first.height }, deviceScaleFactor: 1 })).newPage();
    await bright.addInitScript(park);
    await bright.addInitScript(watch);
    bright.on('console', (message) => { if (message.type() === 'error') problems.push(`console: ${message.text()}`); });
    bright.on('pageerror', (error) => problems.push(`page: ${error}`));
    const from = Date.now();
    const wait = async (done, what) => {
      for (;;) {
        const now = await bright.evaluate(readPage);
        if (await done(now)) return now;
        if (Date.now() - from > 2 * WAIT_MS) throw new Error(`layout-step: ${alone.name}: waited ${(2 * WAIT_MS) / 1000} s for ${typeof what === 'function' ? what() : what}; the page's last answer: ${now.frames} frames, the cover ${now.gone ? 'gone' : 'up'}`);
        await new Promise((resolve) => setTimeout(resolve, 100));
      }
    };
    await bright.goto(`${origin}/index.html?${alone.query}#/${alone.route}`, { waitUntil: 'load' });
    await bright.waitForFunction(() => Boolean(window.drawn && window.drawn.ready && window.drawn.warm && window.drawn.info), null, { timeout: WAIT_MS });
    // The step is made on the page at rest: in its opening the frame is the opening's own blue and most of its type has
    // not arrived. The opening counts by the page's frames, and this page draws few of them a minute here, so the
    // visitor's own way ends it: a key (MOTION 9.3; tests/opening-tap.mjs holds what the key does). The key is Shift:
    // any key ends the opening (src/app/pointer.ts, `key`) and the page does nothing else with this one. Escape is
    // the Back pill's key too (src/app/store.ts, `escape`): on Storm it left for the Map, and the first frame read
    // was the Map's (MEASURED Dec 8, 2026, 5:37 PM MT). The address is read before the key and held to below.
    const addressNow = () => bright.evaluate(() => window.drawn.info().address);
    let rested = null, keyed = false, read = null, home = null;
    const before = await wait(async (now) => {
      if (!(now.gone && now.cover.ended && now.frames >= 1)) return false;
      if (!keyed) { home = await addressNow(); await bright.keyboard.press('Shift'); keyed = true; }
      read = await bright.evaluate(() => { const info = window.drawn.info(); return { opening: (info.opening ?? null) !== null, move: info.move ?? null }; });
      if (rested === null && !read.opening && read.move === null) rested = now.frames;
      return rested !== null && now.frames >= rested + 2;
    }, () => `two frames at rest, the opening over (the last read: ${JSON.stringify(read)}, at rest from frame ${rested})`);
    // This walk can be over before the page answers a second time, and two stills take longer than the new layout's
    // first frame: the display's ticks are parked from the step on (`park`, above), the walk goes to its end, and the
    // stills are had of the page as the walk left it, no frame drawn since the step and its ground standing. The step
    // is known taken by the canvas's own width, which the page sets in the turn it begins the walk in.
    const widthWas = await bright.evaluate(() => { window.__park = true; return document.querySelector('canvas').width; });
    const stepped = Date.now();
    await bright.setViewportSize(config.sizes[alone.to]);
    const walked = await wait(async (now) => now.cover.ended && (await bright.evaluate(() => document.querySelector('canvas').width)) !== widthWas, 'the walk\'s end');
    const had = { ...(await walkStill(bright, alone.labels)), ground: await groundStill(bright), at: (Date.now() - stepped) / 1000 };
    const still = await bright.evaluate(readPage);
    const inWalk = still.frames === walked.frames ? had : null;
    await bright.evaluate(() => window.__unpark());
    const after = await wait((now) => now.frames > still.frames, 'the new layout\'s first frame');
    console.log(`     LOGGED ${alone.name}: the walk took ${walked.cover.seconds.toFixed(1)} s in ${walked.cover.slices} slices and was read ended with ${walked.frames} frames drawn (${before.frames} at the page's first read); after the stills ${still.frames}; the new layout's first frame was read ${((Date.now() - stepped) / 1000).toFixed(1)} s after the step`);
    check(after.layout === alone.to, `${alone.name}: the page took the layout (${after.layout})`);
    {
      const stands = await addressNow();
      check(home !== null && stands === home, `${alone.name}: the page stands on the address it had before the step (${stands}, before ${home})`);
    }
    record[alone.file] = checkType(alone.name, inWalk);
    {
      // The labels of a thing the canvas draws: none shown in the walk, every one again with the new layout's first frame.
      const shown = inWalk === null ? [] : inWalk.labels;
      check(shown.length > 0 && shown.every((one) => !one), `${alone.name}: no ${alone.said} is shown while the sky stands in the world's place (${inWalk === null ? 'no still was had in the walk' : `${shown.filter(Boolean).length} of ${shown.length} shown`})`);
      const again = await bright.evaluate(labelsShown, alone.labels);
      check(again.length > 0 && again.every(Boolean), `${alone.name}: every ${alone.said} stands again with the new layout's first frame (${again.filter(Boolean).length} of ${again.length} shown)`);
    }
    if (inWalk !== null) {
      console.log(`     LOGGED ${alone.name}: the stills were had ${inWalk.at.toFixed(1)} s after the step; the frame's ground: ${inWalk.sky}`);
      writeFileSync(join(OUT, `${alone.file}-in-walk.png`), inWalk.png);
      writeFileSync(join(OUT, `${alone.file}-in-walk-ground.png`), inWalk.ground);
    }
    // One still more, for the eye and no check: the page after the new layout's first frame, to stand beside the still in the walk.
    writeFileSync(join(OUT, `${alone.file}-after.png`), await bright.screenshot({ type: 'png' }));
    await bright.context().close();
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
