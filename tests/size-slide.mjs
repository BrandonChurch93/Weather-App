// The interface in the move between two sizes on a live page (fault 305; kit/spec/MOTION.md, "Size to size": "Live:
// follows the window's edge every frame, with a 2-beat re-flow when a size boundary ... is crossed"; kit/spec/SCREENS.md
// R05: a part of one name "travels to its new place"; the lead's order of Dec 9, 2026, 12:21 AM MT, way 1).
// THE FAULT, MEASURED Dec 8, 2026, 11:33 PM MT on the built app: a Desktop page at rest on Now is stepped to iPhone's
// size. The camera goes from the Desktop's rest values, laid on the new frame, to iPhone's over the move's two beats
// (focal 292 to 890 px), and the type and its glass stood at iPhone's rest places from the move's first frame.
// READ on the built app, a live page (`level=high`, sunny at noon), Desktop at rest, then the window at iPhone's size,
// the ticks of the display let through one frame at a time after the walk of the doors:
//   - AT THE MOVE'S START the parts both layouts have stand where the layout left puts them on the new frame, at that
//     layout's scale: the tab pill in the frame's top quarter (iPhone's stands at the foot), its width the rest
//     width times the Desktop's scale on this frame within 1 px.
//   - THE WALK'S POSE IS THE START'S: between the step and the move's first frame nothing of the interface moves.
//   - THE TRAVEL IS THE MOVE'S WORD: what is left of the tab pill's way is 1 less the move's own `place` (`swell`),
//     within TRAVEL_WITHIN of the whole way, at every stop inside the move; and it never grows.
//   - GLASS AND TYPE ARE ONE: at every stop the canvas's panel of the tab pill, and the search button's, is the page's
//     part within GLASS_WITHIN px on every side.
//   - A PART THE LAYOUT LEFT HAD NOT comes in the second half, where it will stand: not seen before the half, whole at rest.
//   - A PART THE NEW LAYOUT HAS NOT goes in the first half, where it stood: seen at the start, gone from the half on.
//   - AT REST after the move every part and every panel stands where the last stop has it, within REST_WITHIN px.
// LOGGED, not asserted: the page's own work of each tick inside the move, ms (the tick's callback timed on the page).
// Not part of `npm run test`. Run alone:  node tests/size-slide.mjs      (uses dist/, or the build WEATHER_DIST names)
// Stills and the readout go to out/work/size-slide/.
import { mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { ROOT, readJson } from '../tools/lib/facts.mjs';
import { withApp } from '../tools/lib/browser.mjs';

const OUT = process.env.SIZE_SLIDE_OUT ?? join(ROOT, 'out', 'work', 'size-slide');
mkdirSync(OUT, { recursive: true });
const config = readJson('config/showcase.json');
const ADDRESS = 'index.html?level=high#/now?kind=sunny&time=12:00';
/** The frames after the walk that are read. The move is over by the 32nd (two beats at the cap of a tenth of a second a frame). */
const STOPS = [1, 2, 4, 8, 12, 16, 20, 24, 28, 32, 36];
const WAIT_MS = 600000;
/** How far the tab pill's way left may stand from the move's word, of the whole way. */
const TRAVEL_WITHIN = 0.02;
/** How far a panel of the canvas may stand from its part of the page, px. */
const GLASS_WITHIN = 1;
/** How far a part may stand from its rest place once the move is over, px. */
const REST_WITHIN = 0.5;
/** The parts both layouts have, which travel. */
const TRAVEL = ['tab-pill', 'search-field', 'place', 'hero', 'reading:wind'];
/** Parts iPhone's Now has and the Desktop's has not, and the other way round. */
const COMES = ['own:readings', 'own:ring', 'hour:8'];
const GOES = ['own:trace', 'hour:3'];

const failures = [];
const check = (ok, text) => {
  if (!ok) failures.push(text);
  console.log(`${ok ? 'ok  ' : 'FAIL'} ${text}`);
};

/** Ticks of the display are kept, once a walk is over, when the page has drawn `__until` frames: `__go(n)` lets n more be drawn. Each tick's own work is timed. */
const park = () => {
  const own = window.requestAnimationFrame.bind(window);
  const kept = [];
  window.__park = false;
  window.__until = Infinity;
  window.__work = [];
  const frames = () => (window.drawn && window.drawn.info ? window.drawn.info().framesDrawn : 0);
  const ended = () => Boolean(window.drawn && window.drawn.warm && window.drawn.warm().ended);
  window.requestAnimationFrame = (step) => own((at) => {
    if (window.__park && ended() && frames() >= window.__until) { kept.push(step); return; }
    const before = frames(), began = performance.now();
    step(at);
    if (frames() > before) window.__work.push({ frame: frames(), ms: performance.now() - began });
  });
  window.__go = (n) => { window.__until = frames() + n; for (const step of kept.splice(0)) own(step); };
};

const read = () => {
  const info = window.drawn.info();
  const face = window.drawn.readout('face');
  const round = (n) => Math.round(n * 10) / 10;
  // The part in view is read; one the layout left had alone stands in the layer of what leaves, and is read where none in view has its name.
  const parts = {};
  const all = [...document.querySelectorAll('[data-part]')];
  const leaves = (element) => element.closest('[data-slide-leaves]') !== null;
  for (const element of [...all.filter((one) => !leaves(one)), ...all.filter(leaves)]) {
    const name = element.getAttribute('data-part');
    if (leaves(element) && parts[name]) continue;
    const box = element.getBoundingClientRect();
    let opacity = 1;
    for (let one = element; one && one !== document.body; one = one.parentElement) opacity *= Number(getComputedStyle(one).opacity);
    parts[name] = { x: round(box.left), y: round(box.top), w: round(box.width), h: round(box.height), opacity: Math.round(opacity * 1000) / 1000 };
  }
  const panels = {};
  for (const one of face && face.panels ? face.panels : []) panels[one.id] = { x: round(one.rect.x), y: round(one.rect.y), w: round(one.rect.width), h: round(one.rect.height), phase: one.phase };
  // The canvas's icons, kept in the readout for the report (no check reads them): where each stands and how much of it is seen.
  const icons = {};
  for (const one of face && face.icons ? face.icons : []) icons[one.id] = { x: round(one.rect.x), y: round(one.rect.y), w: round(one.rect.width), h: round(one.rect.height), phase: one.phase };
  const move = info.move ?? null;
  return {
    frames: info.framesDrawn, layout: info.format ? info.format.layout : null, move: move ? { name: move.name, share: move.share } : null,
    opening: (info.opening ?? null) !== null, ended: window.drawn.warm().ended, gone: document.getElementById('pre') === null,
    canvas: (() => { const c = document.querySelector('canvas'); return c ? [c.width, c.height] : null; })(),
    parts, panels, icons,
  };
};

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
const swell = (x) => x * x * (3 - 2 * x);
const record = { stops: [], work: [] };

await withApp(async ({ browser, origin }) => {
  const { desktop, iphone } = config.sizes;
  const page = await (await browser.newContext({ viewport: { width: desktop.width, height: desktop.height }, deviceScaleFactor: 1 })).newPage();
  await page.addInitScript(park);
  page.on('console', (message) => { if (message.type() === 'error') console.log(`console: ${message.text()}`); });
  page.on('pageerror', (error) => { failures.push(`the page threw: ${error}`); console.log(`page: ${error}`); });
  const from = Date.now();
  const wait = async (done, what) => {
    for (;;) {
      const now = await page.evaluate(read);
      if (await done(now)) return now;
      if (Date.now() - from > WAIT_MS) throw new Error(`size-slide: waited ${WAIT_MS / 1000} s for ${what}; frames ${now.frames}`);
      await sleep(100);
    }
  };
  const keep = async (file, note) => {
    const now = await page.evaluate(read);
    writeFileSync(join(OUT, `${file}.png`), await page.screenshot({ type: 'png' }));
    record.stops.push({ file, note, ...now });
    console.log(`kept ${file}: frames ${now.frames}, layout ${now.layout}, move ${JSON.stringify(now.move)}`);
    return now;
  };
  await page.goto(`${origin}/${ADDRESS}`, { waitUntil: 'load' });
  await page.waitForFunction(() => Boolean(window.drawn && window.drawn.ready && window.drawn.warm && window.drawn.info), null, { timeout: WAIT_MS });
  // At rest: the cover gone, the opening ended by a key (Shift, as tests/layout-step.mjs does), no move, two frames more.
  let rested = null, keyed = false;
  await wait(async (now) => {
    if (!(now.gone && now.ended && now.frames >= 1)) return false;
    if (!keyed) { await page.keyboard.press('Shift'); keyed = true; }
    const again = await page.evaluate(read);
    if (rested === null && !again.opening && again.move === null) rested = again.frames;
    return rested !== null && again.frames >= rested + 2;
  }, 'two frames at rest');
  const before = await keep('before', 'Desktop at rest, before the step');
  const widthWas = await page.evaluate(() => { window.__park = true; window.__until = 0; return document.querySelector('canvas').width; });
  await page.setViewportSize({ width: iphone.width, height: iphone.height });
  await wait((now) => now.ended && now.canvas !== null && now.canvas[0] !== widthWas, 'the walk\'s end');
  const walk = await keep('walk', 'the walk over, no frame drawn since');
  const stops = [];
  let at = walk.frames;
  for (const stop of STOPS) {
    const want = walk.frames + stop;
    await page.evaluate((more) => window.__go(more), want - at);
    await wait((now) => now.frames >= want, `frame ${stop} after the walk`);
    const now = await keep(`f${String(stop).padStart(2, '0')}`, `frame ${stop} after the walk`);
    stops.push({ stop, ...now });
    at = now.frames;
  }
  record.work = (await page.evaluate(() => window.__work)).filter((one) => one.frame > walk.frames && one.frame <= walk.frames + STOPS[STOPS.length - 1]);
  await page.context().close();

  const first = stops[0], rest = stops[stops.length - 1];
  const inMove = stops.filter((one) => one.move !== null && one.move.name === 'size-to-size');
  check(first.move !== null && first.move.name === 'size-to-size' && first.move.share === 0, `the first frame after the walk is the size move's first (${JSON.stringify(first.move)})`);
  check(rest.move === null && rest.layout === 'iphone', `the last stop is at rest on iPhone (${JSON.stringify(rest.move)}, ${rest.layout})`);
  const far = (a, b) => (a && b ? Math.max(Math.abs(a.x - b.x), Math.abs(a.y - b.y), Math.abs(a.w - b.w), Math.abs(a.h - b.h)) : Infinity);

  // At the move's start: where the layout left puts them, at its scale.
  const scale = Math.min(iphone.width / desktop.width, iphone.height / desktop.height);
  const pill = (one) => one.parts['tab-pill'];
  check(pill(first) && pill(first).y < iphone.height / 4, `at the move's start the tab pill stands in the frame's top quarter, where the Desktop has it (top ${pill(first)?.y}; at rest ${pill(rest)?.y})`);
  check(pill(first) && Math.abs(pill(first).w - pill(rest).w * scale) <= 1, `at the move's start the tab pill is at the Desktop's scale on this frame (width ${pill(first)?.w}; ${(pill(rest).w * scale).toFixed(1)} is ${scale.toFixed(4)} of its rest width ${pill(rest).w})`);
  for (const name of TRAVEL) check(far(first.parts[name], rest.parts[name]) > 5, `at the move's start "${name}" is not at its rest place (${JSON.stringify(first.parts[name])}; at rest ${JSON.stringify(rest.parts[name])})`);
  // The walk's pose is the start's.
  for (const name of TRAVEL) check(far(walk.parts[name], first.parts[name]) <= REST_WITHIN, `"${name}" stands through the walk where the move's first frame has it (${JSON.stringify(walk.parts[name])} and ${JSON.stringify(first.parts[name])})`);
  // The travel is the move's word.
  const whole = pill(first).y - pill(rest).y;
  let leftBefore = Infinity;
  for (const one of inMove) {
    const left = (pill(one).y - pill(rest).y) / whole, word = 1 - swell(one.move.share);
    check(Math.abs(left - word) <= TRAVEL_WITHIN, `frame ${one.stop} (share ${one.move.share.toFixed(3)}): ${left.toFixed(3)} of the tab pill's way is left; the move's word leaves ${word.toFixed(3)}`);
    check(left <= leftBefore + 1e-6, `frame ${one.stop}: the tab pill's way left does not grow (${left.toFixed(3)} after ${leftBefore === Infinity ? 'none' : leftBefore.toFixed(3)})`);
    leftBefore = left;
  }
  // Glass and type are one.
  for (const one of stops) {
    for (const [panel, part] of [['tab-pill', 'tab-pill'], ['search-button', 'search-field']]) {
      const by = far(one.panels[panel], one.parts[part]);
      check(by <= GLASS_WITHIN, `frame ${one.stop}: the canvas's panel "${panel}" is the page's part "${part}" within ${GLASS_WITHIN} px (${by === Infinity ? 'one of the two is not there' : `${by.toFixed(1)} px`}; ${JSON.stringify(one.panels[panel])} and ${JSON.stringify(one.parts[part])})`);
    }
  }
  // What comes and what goes, by halves.
  const seen = (one, name) => (one.parts[name] ? one.parts[name].opacity : 0);
  for (const name of COMES) {
    check(inMove.filter((one) => one.move.share < 0.5).every((one) => seen(one, name) === 0), `"${name}", which the Desktop has not, is not seen before the move's half (${inMove.filter((one) => one.move.share < 0.5).map((one) => seen(one, name)).join(', ')})`);
    check(seen(rest, name) === 1, `"${name}" is whole at rest (${seen(rest, name)})`);
  }
  for (const name of GOES) {
    check(seen(first, name) === 1 && far(first.parts[name], walk.parts[name]) <= REST_WITHIN, `"${name}", which iPhone has not, is seen whole at the move's start, where it stood through the walk (${seen(first, name)}; ${JSON.stringify(first.parts[name])})`);
    check(inMove.filter((one) => one.move.share >= 0.5).every((one) => seen(one, name) === 0) && seen(rest, name) === 0, `"${name}" is gone from the move's half on (${inMove.filter((one) => one.move.share >= 0.5).map((one) => seen(one, name)).join(', ')}; at rest ${seen(rest, name)})`);
  }
  // At rest after the move.
  const ended = stops.filter((one) => one.move === null);
  check(ended.length >= 2, `two stops stand after the move's end (${ended.map((one) => one.stop).join(', ')})`);
  for (const one of ended.slice(0, -1)) {
    const worst = Math.max(...Object.keys(rest.parts).map((name) => far(one.parts[name], rest.parts[name])), ...Object.keys(rest.panels).map((id) => far(one.panels[id], rest.panels[id])));
    check(worst <= REST_WITHIN, `frame ${one.stop}, the move over: every part and panel stands where frame ${rest.stop} has it within ${REST_WITHIN} px (the most ${worst})`);
  }
  check(before.layout === 'desktop', `the page stood on the Desktop before the step (${before.layout})`);
});

const ms = record.work.map((one) => one.ms).sort((a, b) => a - b);
if (ms.length > 0) console.log(`the page's own work of a tick, frames 1 to ${STOPS[STOPS.length - 1]} after the walk (${ms.length} ticks that drew): middle ${ms[Math.floor(ms.length / 2)].toFixed(1)} ms, mean ${(ms.reduce((a, b) => a + b, 0) / ms.length).toFixed(1)} ms, most ${ms[ms.length - 1].toFixed(1)} ms`);
writeFileSync(join(OUT, 'size-slide.json'), JSON.stringify(record));
console.log(failures.length === 0 ? 'size-slide: all of it holds' : `size-slide: ${failures.length} FAILED`);
process.exit(failures.length === 0 ? 0 : 1);
