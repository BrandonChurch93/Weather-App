// The interface in the move between two sizes on a live page (fault 305; kit/spec/MOTION.md, "Size to size": "Live:
// follows the window's edge every frame, with a 2-beat re-flow when a size boundary ... is crossed"; kit/spec/SCREENS.md
// line 65, R05: a part of one name "keeps one identity ... and travels to its new place", one that is new "fades in
// during the second half", "Under reduced motion the change is a fade"; line 52, the floor a layout is drawn at; line
// 66, no block of type jumps more than 40 px between two frames; the lead's ruling of Dec 9, 2026, 2:22 AM MT).
// THE FAULT, MEASURED Dec 8, 2026, 11:33 PM MT on the built app: a Desktop page at rest on Now is stepped to another
// layout's size. The camera goes from the Desktop's rest values, laid on the new frame, to the new layout's over the
// move's two beats, and the type and its glass stood at the new layout's rest places from the move's first frame.
// READ on the built app, a live page (`level=high`, sunny at noon), at rest on the first size, then the window at the
// second, the ticks of the display let through one frame at a time after the walk of the doors, every frame read.
// THE CASES RUN:
//   `drag`: a window dragged narrower across the Desktop's boundary to iPad (1408 x 792 to 1260 x 792; R04).
//   `jump`: Desktop to iPhone (1440 x 900 to 393 x 852), where the slide would begin at 0.28 of the rest scale.
//   `pad-phone`, `pad-phone-drag`: iPad to iPhone by a jump and by a drag (both under the floor).
//   `pad-desktop`: a window dragged wider across the iPad's boundary to Desktop.
//   `phone-pad`: a window dragged wider across the iPhone's boundary to iPad (890 x 834 to 960 x 834).
//   `inside-same`: the size changed again, inside the slide, within the layout arrived at.
//   `inside-back`: the size changed again, inside the slide, back across the boundary to the layout left.
//   `reduced-drag`, `reduced-jump`: the first two under reduced motion.
// IN EVERY CASE: no part seen steps more than 40 px between two frames, and the move over, every part stands where
// the last stop has it within REST_WITHIN px. The 40 px is SCREENS.md line 66's, which is the test of the recorded
// sweep alone (393 x 852 to 1408 x 792 over 8 beats); holding these cases to it is the lead's ruling of Dec 9, 2026,
// 2:36 AM MT, not the kit's word. ONE PART IS EXEMPT BY NAME: the tab pill where the layout left is iPhone and the
// slide fits (its ruled travel from the foot, about 740 px in 2 beats, is over 40 px a frame of this test, which is
// 4.9 film frames); tests/size-sweep.mjs holds it to line 66 itself, at 60 frames a second.
// WHERE THE SLIDE FITS (the layout left would be drawn between SCALE_FLOOR and its inverse of the rest scale):
//   - EVERY PART both layouts have TRAVELS: whole from the first frame; the case's `travels` are away from their
//     rest places at the first frame. From iPhone the tab pill travels too (fault 311, the lead's ruling of Dec 9,
//     2026, 3:31 AM MT: R05 stands as written).
//   - A PART WHOSE FORM IN THE LAYOUT LEFT IS THE ONE THAT TRAVELS (the case's `olds`: an hour from iPad to Desktop, a
//     label by the ring there and a row of the list here; the four readings from iPhone, rows of a column there and
//     cells of a grid here) is on the page under `was:` and its name: seen from the first frame, nearer its new
//     place at every frame, gone by COMES_AT; the form of the layout arrived at comes in at rest from COMES_AT.
//     NEVER TWO OF ONE NAME AT ONCE (the lead's ruling of Dec 9, 2026, 4:00 AM MT). No other part comes in.
//   - THE TRAVEL IS THE MOVE'S WORD: what is left of a travelling part's way is 1 less the move's own `place`
//     (`swell`), within TRAVEL_WITHIN of the whole way, at every frame inside the move; and it never grows.
// WHERE IT DOES NOT (under the floor; the kit is silent, the lead's ruling):
//   - NOTHING TRAVELS; the names of STAND stand whole at their rest places through the walk and the move, and no
//     other part does; the rest comes in.
// IN BOTH:
//   - EVERY PART both layouts have travels whole, comes in at rest or stands whole at rest: never away from rest and
//     faded.
//   - THE WALK'S POSE IS THE START'S: between the step and the move's first frame nothing of the interface moves.
//   - NO TYPE IS DRAWN SMALL: no part is narrower than SCALE_FLOOR of its rest width, or wider than its inverse.
//   - WHAT COMES IN is not seen before COMES_AT of the move (inside R05's second half; by then the picture under it
//     has under a sixth of its way left, so a label does not stand on another part's thing), where it will stand.
//   - GLASS AND TYPE ARE ONE: at every frame the canvas's panel of the tab pill, and of the search field or button,
//     is the page's part within GLASS_WITHIN px on every side, and as much of it is seen. The search control opens
//     from the width it left by its right edge: the part is measured as wide as it is drawn (its box less its cut).
// A CHANGE BACK INSIDE THE SLIDE goes on from where the parts stand: the move begins again, and no part seen moves
// more at that change than the size's own step moves one, nor more than 40 px into the frame after it.
// UNDER REDUCED MOTION nothing travels and nothing comes in by the slide: the move is the fade (MOTION.md 1498).
// SHORT IS NOT RUN unless asked for by name: fault 310, the tree's own at rest (the runtime has no Short and reads
// "desktop" at 1408 x 600 and at 852 x 393; measured Dec 9, 2026, 2:24 AM MT), not ruled yet. `named` says how each fails.
// LOGGED, not asserted: what each part does at the move's first frame, and the longest way.
// Not part of `npm run test`. Run alone:  node tests/size-slide.mjs [case ...]   (uses dist/, or the build WEATHER_DIST names)
// Stills and the readout go to out/work/size-slide/<case>/, or under the folder SIZE_SLIDE_OUT names.
import { mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { ROOT } from '../tools/lib/facts.mjs';
import { withApp } from '../tools/lib/browser.mjs';

const OUT = process.env.SIZE_SLIDE_OUT ?? join(ROOT, 'out', 'work', 'size-slide');
const ADDRESS = 'index.html?level=high#/now?kind=sunny&time=12:00';
const CASES = {
  'drag': { from: { width: 1408, height: 792 }, to: { width: 1260, height: 792 }, was: 'desktop', is: 'ipad', travels: ['search-field', 'place', 'hero', 'reading:wind', 'hour:2', 'day:0'] },
  'jump': { from: { width: 1440, height: 900 }, to: { width: 393, height: 852 }, was: 'desktop', is: 'iphone' },
  'pad-phone': { from: { width: 1194, height: 834 }, to: { width: 393, height: 852 }, was: 'ipad', is: 'iphone' },
  'pad-phone-drag': { from: { width: 960, height: 834 }, to: { width: 890, height: 834 }, was: 'ipad', is: 'iphone' },
  'pad-desktop': { from: { width: 1260, height: 792 }, to: { width: 1408, height: 792 }, was: 'ipad', is: 'desktop', travels: ['search-field', 'place', 'hero', 'reading:wind', 'day:0'], olds: ['hour:2'] },
  'inside-same': { from: { width: 1408, height: 792 }, to: { width: 1260, height: 792 }, was: 'desktop', is: 'ipad', then: { at: 8, to: { width: 1230, height: 792 }, is: 'ipad' } },
  'reduced-drag': { from: { width: 1408, height: 792 }, to: { width: 1260, height: 792 }, was: 'desktop', is: 'ipad', reduced: true },
  'reduced-jump': { from: { width: 1440, height: 900 }, to: { width: 393, height: 852 }, was: 'desktop', is: 'iphone', reduced: true },
  'phone-pad': { from: { width: 890, height: 834 }, to: { width: 960, height: 834 }, was: 'iphone', is: 'ipad', travels: ['search-field', 'place', 'hero', 'hour:2', 'day:0', 'tab-pill'], olds: ['reading:wind', 'reading:humidity', 'reading:pressure', 'reading:sun'] },
  'inside-back': { from: { width: 1408, height: 792 }, to: { width: 1260, height: 792 }, was: 'desktop', is: 'ipad', then: { at: 8, to: { width: 1408, height: 792 }, is: 'desktop' } },
  'desk-short': { from: { width: 1408, height: 792 }, to: { width: 1408, height: 600 }, was: 'desktop', is: 'short', named: 'fault 310, the tree\'s own, at rest: the runtime has no Short and reads "desktop" at 1408 x 600, so the glass and the picture are the Desktop\'s under the Short\'s type' },
  'short-desk': { from: { width: 1408, height: 600 }, to: { width: 1408, height: 792 }, was: 'short', is: 'desktop', named: 'fault 310, from the other side' },
  'turn': { from: { width: 393, height: 852 }, to: { width: 852, height: 393 }, was: 'iphone', is: 'short', named: 'fault 310, an iPhone turned: the runtime reads "desktop" at 852 x 393' },
};
/** Every case that is not named as failing, or the cases asked for. */
const asked = process.argv.length > 2 ? process.argv.slice(2) : Object.keys(CASES).filter((name) => !CASES[name].named);
const STILLS = [1, 4, 8, 9, 12, 16, 20, 24, 32];
const WAIT_MS = 600000;
const TRAVEL_WITHIN = 0.02, GLASS_WITHIN = 1, SEEN_WITHIN = 0.01, REST_WITHIN = 0.5, SCALE_FLOOR = 0.78;
/** The parts that stand whole from the first frame where the slide would begin under the floor (src/ui/frame/slide.ts). */
const STAND = ['place', 'hero', 'tab-pill', 'search-field'];
/** The share of the move before which nothing that comes in is seen (src/ui/frame/slide.ts). */
const COMES_AT = 0.75;
const REF = { desktop: [1408, 792], ipad: [1194, 834], iphone: [393, 852] };
const scaleOf = (layout, W, H) => {
  if (layout === 'desktop' || layout === 'ipad') return Math.min(W / REF[layout][0], H / REF[layout][1]);
  if (layout === 'iphone') return Math.min(1.6, Math.max(1, Math.min(W / 393, H / 852)));
  return 1;
};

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
  const parts = {};
  for (const element of document.querySelectorAll('[data-part]')) {
    const box = element.getBoundingClientRect();
    let opacity = 1;
    for (let one = element; one && one !== document.body; one = one.parentElement) opacity *= Number(getComputedStyle(one).opacity);
    const inset = /^inset\(\S+ (-?[\d.]+)px/.exec(element.style.clipPath);
    const cut = inset && element.offsetWidth > 0 ? Number(inset[1]) * box.width / element.offsetWidth : 0;
    parts[element.getAttribute('data-part')] = { x: round(box.left), y: round(box.top), w: round(box.width), h: round(box.height), opacity: Math.round(opacity * 1000) / 1000, cut: round(cut) };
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
const far = (a, b) => (a && b ? Math.max(Math.abs(a.x - b.x), Math.abs(a.y - b.y), Math.abs(a.w - b.w), Math.abs(a.h - b.h)) : Infinity);
const seen = (one, part) => (one.parts[part] ? one.parts[part].opacity : 0);
/** The most any part seen in both reads moves between them, px, and which; `but`: a part left out by name. */
const step = (a, b, but = null) => {
  let most = 0, which = '';
  for (const part of Object.keys(b.parts)) {
    if (part === but || !a.parts[part] || seen(a, part) < 0.05 || seen(b, part) < 0.05) continue;
    const by = Math.max(Math.abs(a.parts[part].x - b.parts[part].x), Math.abs(a.parts[part].y - b.parts[part].y));
    if (by > most) { most = by; which = part; }
  }
  return { most, which };
};

for (const name of asked) {
  const the = CASES[name];
  if (!the) throw new Error(`no case "${name}"`);
  if (the.named) console.log(`${name}: named as failing: ${the.named}`);
  const out = join(OUT, name);
  mkdirSync(out, { recursive: true });
  const record = { case: name, stops: [] };
  const say = (ok, text) => check(ok, `${name}: ${text}`);
  const LAST = the.then ? 52 : 36;
  try {
    await withApp(async ({ browser, origin }) => {
      const page = await (await browser.newContext({ viewport: the.from, deviceScaleFactor: 1, ...(the.reduced ? { reducedMotion: 'reduce' } : {}) })).newPage();
      await page.addInitScript(park);
      page.on('console', (message) => { if (message.type() === 'error') console.log(`console: ${message.text()}`); });
      page.on('pageerror', (error) => { failures.push(`${name}: the page threw: ${error}`); console.log(`FAIL ${name}: the page threw: ${error}`); });
      const from = Date.now();
      const wait = async (done, what) => {
        for (;;) {
          const now = await page.evaluate(read);
          if (await done(now)) return now;
          if (Date.now() - from > WAIT_MS) throw new Error(`waited ${WAIT_MS / 1000} s for ${what}; frames ${now.frames}`);
          await sleep(100);
        }
      };
      const keep = async (file, still) => {
        const now = await page.evaluate(read);
        if (still) writeFileSync(join(out, `${file}.png`), await page.screenshot({ type: 'png' }));
        record.stops.push({ file, ...now });
        return now;
      };
      await page.goto(`${origin}/${ADDRESS}`, { waitUntil: 'load' });
      await page.waitForFunction(() => Boolean(window.drawn && window.drawn.ready && window.drawn.warm && window.drawn.info), null, { timeout: WAIT_MS });
      let rested = null, keyed = false;
      await wait(async (now) => {
        if (!(now.gone && now.ended && now.frames >= 1)) return false;
        if (!keyed) { await page.keyboard.press('Shift'); keyed = true; }
        const again = await page.evaluate(read);
        if (rested === null && !again.opening && again.move === null) rested = again.frames;
        return rested !== null && again.frames >= rested + 2;
      }, 'two frames at rest');
      const before = await keep('before', true);
      const sizeWas = await page.evaluate(() => { window.__park = true; window.__until = 0; const c = document.querySelector('canvas'); return `${c.width}x${c.height}`; });
      await page.setViewportSize(the.to);
      await wait((now) => now.ended && now.canvas !== null && now.canvas.join('x') !== sizeWas, 'the walk\'s end');
      const walk = await keep('walk', true);
      const stops = [];
      let again = null;
      for (let stop = 1; stop <= LAST; stop += 1) {
        const want = walk.frames + stop;
        await page.evaluate(() => window.__go(1));
        await wait((now) => now.frames >= want, `frame ${stop} after the walk`);
        const now = await keep(`f${String(stop).padStart(2, '0')}`, STILLS.includes(stop) || stop === LAST);
        stops.push({ stop, ...now });
        if (the.then && stop === the.then.at) {
          const size = now.canvas.join('x');
          await page.setViewportSize(the.then.to);
          await wait((one) => one.ended && one.canvas !== null && one.canvas.join('x') !== size, 'the second size');
          again = await keep('again', true);
          console.log(`${name}: after frame ${stop} the size is changed again to ${the.then.to.width} x ${the.then.to.height}: layout ${again.layout}, move ${JSON.stringify(again.move)}; the most a part seen moves at that change ${step(now, again).most.toFixed(1)} px (${step(now, again).which})`);
        }
      }
      await page.context().close();

      const first = stops[0], rest = stops[stops.length - 1];
      const is = the.then ? the.then.is : the.is;
      say(before.layout === the.was, `the page stood on ${the.was} before the step (${before.layout})`);
      say(rest.move === null && rest.layout === is, `the last stop is at rest on ${is} (${JSON.stringify(rest.move)}, ${rest.layout})`);
      const moves = [...new Set(stops.map((one) => (one.move ? one.move.name : 'none')))];
      const inMove = stops.filter((one) => one.move !== null && one.move.name === 'size-to-size');
      const lastIn = stops.filter((one) => one.move !== null).map((one) => one.stop).pop() ?? 0;
      console.log(`${name}: moves seen ${moves.join(', ')}; the first frame's ${JSON.stringify(first.move)}; the last frame in a move ${lastIn}`);
      if (!the.reduced) say(first.move !== null && first.move.name === 'size-to-size' && first.move.share === 0, `the first frame after the walk is the size move's first (${JSON.stringify(first.move)})`);
      const begins = scaleOf(the.was, the.to.width, the.to.height) / scaleOf(the.is, the.to.width, the.to.height);
      const fits = begins >= SCALE_FLOOR && begins <= 1 / SCALE_FLOOR;
      console.log(`${name}: the slide would begin at ${begins.toFixed(3)} of the rest scale: ${the.reduced ? 'reduced motion, no slide' : fits ? 'it travels' : 'under the floor, nothing travels'}`);
      // The largest step of any part seen between two frames (SCREENS.md line 66: 40 px a frame, of the film's sweep).
      // EXEMPT BY NAME, the tab pill where the layout left is iPhone: a frame of this test is 0.0813 s of the page's clock, 4.9 film frames, and the pill's ruled travel from the foot is about 740 px in 2 beats; tests/size-sweep.mjs holds it to SCREENS.md line 66 itself, 40 px a frame at 60 a second (the lead's ruling of Dec 9, 2026, 6:17 AM MT).
      const exempt = the.was === 'iphone' && fits ? 'tab-pill' : null;
      let worst = { most: 0, which: '', stop: 0 }, pill = 0;
      for (let i = 0; i < stops.length; i += 1) {
        const by = step(i === 0 ? walk : stops[i - 1], stops[i], exempt);
        if (the.then && stops[i].stop === the.then.at + 1) { const s2 = step(again, stops[i], exempt); by.most = s2.most; by.which = s2.which; }
        if (by.most > worst.most) worst = { ...by, stop: stops[i].stop };
        const a = (i === 0 ? walk : stops[i - 1]).parts[exempt], b = stops[i].parts[exempt];
        if (a && b) pill = Math.max(pill, Math.abs(a.x - b.x), Math.abs(a.y - b.y));
      }
      if (exempt) console.log(`${name}: "${exempt}" is not held to the 40 px here (tests/size-sweep.mjs holds it at 60 frames a second): its largest step between two frames of this test ${pill.toFixed(1)} px`);
      say(worst.most <= 40, `no part seen${exempt ? ` but "${exempt}"` : ''} steps more than 40 px between two frames (the lead's ruling; the kit's line 66 is of the recorded sweep) (the most ${worst.most.toFixed(1)} px, "${worst.which}", into frame ${worst.stop})`);
      const atStep = step(before, walk);
      console.log(`${name}: at the size's step itself (before to the walk) the most a part seen in both moves ${atStep.most.toFixed(1)} px ("${atStep.which}")`);
      if (the.then) {
        const turn = step(stops[the.then.at - 1], again);
        say(turn.most <= atStep.most + 1, `at the change inside the slide no part seen moves more than the size's own step moved one (${turn.most.toFixed(1)} px, "${turn.which}"; the step ${atStep.most.toFixed(1)} px)`);
        const ended = stops.filter((one) => one.move === null && one.stop > the.then.at);
        say(ended.length >= 2, `stops stand after the last move's end (the first ${ended.length ? ended[0].stop : 'none'})`);
        const off = ended.slice(0, -1).map((one) => Math.max(...Object.keys(rest.parts).map((part) => far(one.parts[part], rest.parts[part])))).reduce((a, b) => Math.max(a, b), 0);
        say(off <= REST_WITHIN, `the move over, every part stands where the last stop has it (the most ${off})`);
        const small = [];
        for (const one of stops) for (const part of Object.keys(rest.parts)) if (one.parts[part] && one.layout === rest.layout && rest.parts[part].w > 0 && seen(one, part) > 0.05 && (one.parts[part].w < rest.parts[part].w * SCALE_FLOOR - 0.5 || one.parts[part].w > rest.parts[part].w / SCALE_FLOOR + 0.5)) small.push(`${part} at frame ${one.stop}: ${one.parts[part].w} of ${rest.parts[part].w}`);
        say(small.length === 0, `no part seen is drawn under ${SCALE_FLOOR} or over its inverse of its rest width (${small.slice(0, 4).join('; ')})`);
        return;
      }
      const both = Object.keys(rest.parts).filter((part) => before.parts[part] && first.parts[part]);
      const fresh = Object.keys(rest.parts).filter((part) => !before.parts[part]);
      const gone = Object.keys(before.parts).filter((part) => !rest.parts[part]);
      const travelling = [], coming = [], standing = [], neither = [];
      for (const part of both) {
        const away = far(first.parts[part], rest.parts[part]);
        if (away > REST_WITHIN && seen(first, part) >= seen(rest, part) - 0.001) travelling.push(part);
        else if (away <= REST_WITHIN && seen(first, part) === 0 && seen(rest, part) > 0) coming.push(part);
        else if (away <= REST_WITHIN && seen(first, part) >= seen(rest, part) - 0.001) standing.push(part);
        else neither.push(`${part} (${away.toFixed(1)} px from rest, ${seen(first, part)} seen)`);
      }
      console.log(`${name}: at the first frame ${travelling.length} travel (${travelling.map((part) => `${part} ${Math.hypot(first.parts[part].x - rest.parts[part].x, first.parts[part].y - rest.parts[part].y).toFixed(0)}`).join(', ')}); ${coming.length} come in (${coming.join(', ')}); ${standing.length} stand whole at rest (${standing.join(', ')}); new ${fresh.length} (${fresh.join(', ')}); gone ${gone.length} (${gone.join(', ')})`);
      say(neither.length === 0, `every part both layouts have travels whole, comes in at rest or stands whole at rest (${neither.join('; ')})`);
      if (the.reduced) {
        say(travelling.length === 0 && coming.length === 0, `under reduced motion nothing travels and nothing comes in by the slide (${[...travelling, ...coming].join(', ')})`);
        const beats = stops.filter((one) => one.move !== null).length;
        console.log(`${name}: under reduced motion ${beats} frames stand in a move (${moves.join(', ')})`);
        return;
      }
      if (fits) {
        const olds = both.filter((part) => first.parts[`was:${part}`]);
        const alone = coming.filter((part) => !olds.includes(part));
        say(alone.length === 0, `the slide fits: no part both layouts have comes in but one that travels in the form it left (${alone.join(', ')})`);
        for (const part of the.travels ?? []) say(travelling.includes(part), `"${part}" travels: whole and away from its rest place at the first frame`);
        for (const part of the.olds ?? []) say(olds.includes(part) && coming.includes(part), `"${part}" travels in the form it left and comes in at rest in its own`);
        for (const part of olds) {
          const was = `was:${part}`;
            say(seen(first, was) >= seen(before, part) - 0.001 && seen(walk, was) >= seen(before, part) - 0.001, `"${was}" is seen through the walk and at the first frame as much as "${part}" was (${seen(walk, was)}, ${seen(first, was)}; ${seen(before, part)})`);
            const twice = [walk, ...stops].filter((one) => seen(one, was) > 0 && seen(one, part) > 0).map((one) => one.stop ?? 'walk');
            say(twice.length === 0, `"${part}" is never seen twice (frames ${twice.slice(0, 6).join(', ')})`);
            const late = stops.filter((one) => (one.move === null || one.move.share >= COMES_AT) && seen(one, was) > 0).map((one) => one.stop);
            say(late.length === 0, `"${was}" is gone by ${COMES_AT} of the move (frames ${late.slice(0, 6).join(', ')})`);
            const away = (one) => Math.hypot(one.parts[was].x - rest.parts[part].x, one.parts[was].y - rest.parts[part].y);
            const going = inMove.filter((one) => one.parts[was] && seen(one, was) > 0);
            const back = going.filter((one, i) => i > 0 && away(one) > away(going[i - 1]) + 0.5).map((one) => one.stop);
            say(going.length >= 2 && back.length === 0 && away(going[going.length - 1]) < away(going[0]), `"${was}" is nearer its new place at every frame (${going.length} frames seen; from ${going.length ? away(going[0]).toFixed(0) : '-'} px to ${going.length ? away(going[going.length - 1]).toFixed(0) : '-'} px; back at ${back.slice(0, 6).join(', ')})`);
        }
      }
      else {
        say(travelling.length === 0, `under the floor nothing travels (${travelling.join(', ')})`);
        const wrong = standing.filter((part) => !STAND.includes(part) && rest.parts[part].w + rest.parts[part].h > 0);
        say(wrong.length === 0, `under the floor only the names that stand do so whole from the first frame (${wrong.join(', ')})`);
        for (const part of STAND) if (rest.parts[part] && before.parts[part]) say(standing.includes(part) && seen(walk, part) >= seen(rest, part) - 0.001, `"${part}" stands whole through the walk and the move (${seen(walk, part)} in the walk)`);
      }
      const moved = both.filter((part) => far(walk.parts[part], first.parts[part]) > REST_WITHIN || seen(walk, part) !== seen(first, part));
      say(moved.length === 0, `through the walk every part stands as the move's first frame has it (${moved.join(', ')})`);
      let longest = 0;
      for (const part of travelling) {
        const axis = Math.abs(first.parts[part].x - rest.parts[part].x) >= Math.abs(first.parts[part].y - rest.parts[part].y) ? 'x' : 'y';
        const whole = first.parts[part][axis] - rest.parts[part][axis];
        let leftBefore = Infinity, off = 0, grew = false;
        for (const one of inMove) {
          const left = Math.abs(whole) < 2 ? 1 - swell(one.move.share) : (one.parts[part][axis] - rest.parts[part][axis]) / whole;
          off = Math.max(off, Math.abs(left - (1 - swell(one.move.share))));
          if (left > leftBefore + 0.5 / Math.max(1, Math.abs(whole))) grew = true;
          leftBefore = left;
        }
        say(off <= Math.max(TRAVEL_WITHIN, 0.6 / Math.max(1, Math.abs(whole))) && !grew, `"${part}" goes its way by the move's word (${whole.toFixed(1)} px along ${axis}; the most off ${off.toFixed(3)} of it)`);
        longest = Math.max(longest, Math.hypot(first.parts[part].x - rest.parts[part].x, first.parts[part].y - rest.parts[part].y));
      }
      console.log(`${name}: the longest way ${longest.toFixed(0)} px; the frame's short side ${Math.min(the.to.width, the.to.height)} px`);
      const small = [];
      for (const one of stops) for (const part of Object.keys(rest.parts)) if (one.parts[part] && rest.parts[part].w > 0 && (one.parts[part].w < rest.parts[part].w * SCALE_FLOOR - 0.5 || one.parts[part].w > rest.parts[part].w / SCALE_FLOOR + 0.5)) small.push(`${part} at frame ${one.stop}: ${one.parts[part].w} of ${rest.parts[part].w}`);
      say(small.length === 0, `no part is drawn under ${SCALE_FLOOR} or over its inverse of its rest width (${small.slice(0, 4).join('; ')})`);
      const early = inMove.filter((one) => one.move.share < COMES_AT);
      for (const part of [...fresh, ...coming]) say(early.every((one) => seen(one, part) === 0) && seen(walk, part) === 0, `"${part}" is not seen before ${COMES_AT} of the move`);
      for (const one of stops) {
        for (const [panel, part] of [['tab-pill', 'tab-pill'], ['search-field', 'search-field'], ['search-button', 'search-field']]) {
          if (!rest.panels[panel] || !rest.parts[part]) continue;
          const drawn = one.parts[part] ? { ...one.parts[part], w: one.parts[part].w - (one.parts[part].cut ?? 0) } : undefined;
          const by = far(one.panels[panel], drawn);
          const share = one.panels[panel] && one.parts[part] ? Math.abs(one.panels[panel].phase - one.parts[part].opacity) : Infinity;
          if (!(by <= GLASS_WITHIN && share <= SEEN_WITHIN)) say(false, `frame ${one.stop}: the canvas's panel "${panel}" is the page's part "${part}" within ${GLASS_WITHIN} px and as much seen (${by === Infinity ? 'one is missing' : by.toFixed(1)} px; ${JSON.stringify(one.panels[panel])} and ${JSON.stringify(one.parts[part])})`);
        }
      }
      const ended = stops.filter((one) => one.move === null);
      say(ended.length >= 2, `stops stand after the move's end (the first ${ended.length ? ended[0].stop : 'none'})`);
      const off = ended.slice(0, -1).map((one) => Math.max(...Object.keys(rest.parts).map((part) => far(one.parts[part], rest.parts[part])))).reduce((a, b) => Math.max(a, b), 0);
      say(off <= REST_WITHIN, `the move over, every part stands where the last stop has it (the most ${off})`);
    });
  } catch (error) {
    failures.push(`${name}: the run threw: ${error}`);
    console.log(`FAIL ${name}: the run threw: ${String(error).slice(0, 300)}`);
  }
  writeFileSync(join(out, 'size-slide.json'), JSON.stringify(record));
}
console.log(failures.length === 0 ? 'size-slide: all of it holds' : `size-slide: ${failures.length} FAILED`);
process.exit(failures.length === 0 ? 0 : 1);
