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
// 2:36 AM MT, not the kit's word.
// WHERE THE SLIDE FITS (the layout left would be drawn between SCALE_FLOOR and its inverse of the rest scale):
//   - EVERY PART both layouts have TRAVELS: whole from the first frame, never coming in; the case's `travels` are
//     away from their rest places at the first frame.
//   - FROM iPHONE the tab pill and the four readings STAND whole at rest from the first frame (the case's `stands`):
//     the pill is at the foot there, the readings a column there and a grid elsewhere; the rest travels.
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
//     is the page's part within GLASS_WITHIN px on every side, and as much of it is seen.
// A CHANGE BACK INSIDE THE SLIDE goes on from where the parts stand: the move begins again, and no part seen moves
// more at that change than the size's own step moves one, nor more than 40 px into the frame after it.
// UNDER REDUCED MOTION nothing travels and nothing comes in by the slide: the move is the fade (MOTION.md 1498).
// WHERE A RING ARRIVES OR LEAVES (the case's `ring`: `drag` arrives, `pad-desktop` leaves; LAB, the lead's rulings of
// Dec 11, 2026, 12:47 and 12:50 AM MT: kit/FAULTS.md row 353 and kit/PROGRESS.md D401 (a), (d) stand there over MOTION
// 9.3's 2-beat re-flow and R05's "second half"; every other case keeps the bounds above). Row 353: "(1) ROOM:
// everything else takes the new layout's spacing first; no part of the ring, no hour label and no hour sculpture is
// seen; the step ends when every block and body is within 1 px of its rest. ... (3) THE HOURS TAKE THEIR SEATS: only
// once the ring is whole the hour sculptures arrive round it one after another from NOW ... Leaving is the mirror: the
// hours leave round the ring, the ring un-draws, then the layout takes its spacing and the list's rows open in order."
//   THE RING'S PARTS are own:ring, own:now-mark and the hours on it; THE ROWS are the list's hours, own:hours and
//   own:trace; THE OTHERS every other part both layouts have. A piece of the layout LEFT is the part the build names
//   `was:<name>` while it is drawn (src/ui/frame/slide.ts); where a build keeps one name, it is the left's while it
//   stands nearer the walk's pose than its rest.
//   - THE ROOM IS READ FROM THE TRAVEL ITSELF (the build has no readout of its steps, and their lengths are the
//     stage's to name, D401 c; the lead's ruling of Dec 11, 2026, 1:18 AM MT): its END is the first stop from which
//     EVERY travelling part is within ROOM_WITHIN px (row 353's "within 1 px") of its rest; its START is the move's
//     first instant where the ring arrives and, where it leaves, the last stop at which every part is within
//     ROOM_WITHIN px of the walk's pose. The test holds the curve and the order, not the length.
//   - THE OTHERS TRAVEL BY SWELL, EACH ON ITS OWN CLOCK INSIDE THE ROOM (D401 b keeps the build's clocks by part:
//     parts may start one after another): a part's clock is read from its own travel, between the stops, as the
//     swell that is a quarter gone and three quarters gone where the part is; what is left of its way is 1 less
//     swell(its clock's share), within TRAVEL_WITHIN, at every stop, never growing; outside the room each stands
//     within ROOM_WITHIN px of its rest (arriving) or of the walk's pose (leaving).
//   - THE OTHER AXIS TOO (the lead's ruling of Dec 11, 2026, 2:33 AM MT; in every case, with a ring or none): a part
//     whose way along its shorter axis is OTHER_FROM px or more is judged on that axis too, by the same swell and
//     tolerances, its own line (where a ring arrives or leaves: on the part's ONE clock, the axis's own beside it);
//     and no travelling part stands further than BEYOND_WITHIN px beyond the box between its start and its rest at
//     any stop, along x or along y.
//   - AT THE FIRST FRAME: arriving, no hour of the ring is seen and every row of the list left is; leaving, every
//     hour of the ring is seen whole on its seat and no row is.
//   - THE WALK'S POSE IS THE START'S for every part SEEN in either stop, a piece of the layout left among them.
//   - NO TYPE IS DRAWN SMALL: no part seen is under SCALE_FLOOR of the narrower of its two rest widths (the layout
//     left's before the step, the layout arrived at's), or over the wider's inverse (SCREENS.md line 52: the floor
//     is a layout's at rest; a part that waits in the layout left is at that layout's rest size).
//   - ARRIVING: none of the ring's parts is seen in the room; no hour and no now-mark before the ring is whole; the
//     hours are first seen one after another from NOW and are whole at the move's end; the rows are last seen one
//     after another in the reverse of their opening order, none after the room's last stop or while any of the
//     ring's parts is seen (a build whose rows are unseen from the walk on fails: a cut at the flip).
//   - LEAVING: no hour is seen after the ring is no longer whole; none of the ring's parts is seen in the room,
//     after its first stop (the last in the walk's pose); no row is seen while any of the ring's parts is seen, and the rows are first seen in order.
//   The ring's GLASS (the tube's arc, the canvas's) is not read here: it waits for a readout of the arc's share
//   drawn (D401 c) and is `capture-ring`'s and the eye's until then.
// SHORT IS NOT RUN unless asked for by name: fault 310, the tree's own at rest (the runtime has no Short and reads
// "desktop" at 1408 x 600 and at 852 x 393; measured Dec 9, 2026, 2:24 AM MT), not ruled yet. `named` says how each fails.
// LOGGED, not asserted: what each part does at the move's first frame, and the longest way.
// Not part of `npm run test`. Run alone:  node tests/size-slide.mjs [case ...]   (uses dist/, or the build WEATHER_DIST names)
// Stills and the readout go to out/work/size-slide/<case>/, or under the folder SIZE_SLIDE_OUT names.
import { mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { ROOT } from '../tools/lib/facts.mjs';
import { openCapture, withApp } from '../tools/lib/browser.mjs';

const OUT = process.env.SIZE_SLIDE_OUT ?? join(ROOT, 'out', 'work', 'size-slide');
const ADDRESS = 'index.html?level=high#/now?kind=sunny&time=12:00';
const CASES = {
  'drag': { from: { width: 1408, height: 792 }, to: { width: 1260, height: 792 }, was: 'desktop', is: 'ipad', ring: 'arrives', travels: ['search-field', 'place', 'hero', 'reading:wind', 'day:0'] },
  'jump': { from: { width: 1440, height: 900 }, to: { width: 393, height: 852 }, was: 'desktop', is: 'iphone' },
  'pad-phone': { from: { width: 1194, height: 834 }, to: { width: 393, height: 852 }, was: 'ipad', is: 'iphone' },
  'pad-phone-drag': { from: { width: 960, height: 834 }, to: { width: 890, height: 834 }, was: 'ipad', is: 'iphone' },
  'pad-desktop': { from: { width: 1260, height: 792 }, to: { width: 1408, height: 792 }, was: 'ipad', is: 'desktop', ring: 'leaves', travels: ['search-field', 'place', 'hero', 'reading:wind', 'day:0'] },
  'inside-same': { from: { width: 1408, height: 792 }, to: { width: 1260, height: 792 }, was: 'desktop', is: 'ipad', then: { at: 8, to: { width: 1230, height: 792 }, is: 'ipad' } },
  'reduced-drag': { from: { width: 1408, height: 792 }, to: { width: 1260, height: 792 }, was: 'desktop', is: 'ipad', reduced: true },
  'reduced-jump': { from: { width: 1440, height: 900 }, to: { width: 393, height: 852 }, was: 'desktop', is: 'iphone', reduced: true },
  'phone-pad': { from: { width: 890, height: 834 }, to: { width: 960, height: 834 }, was: 'iphone', is: 'ipad', travels: ['search-field', 'place', 'hero', 'hour:2', 'day:0'], stands: ['tab-pill', 'reading:wind', 'reading:humidity', 'reading:pressure', 'reading:sun'] },
  'inside-back': { from: { width: 1408, height: 792 }, to: { width: 1260, height: 792 }, was: 'desktop', is: 'ipad', then: { at: 8, to: { width: 1408, height: 792 }, is: 'desktop' } },
  'desk-short': { from: { width: 1408, height: 792 }, to: { width: 1408, height: 600 }, was: 'desktop', is: 'short', named: 'fault 310, the tree\'s own, at rest: the runtime has no Short and reads "desktop" at 1408 x 600, so the glass and the picture are the Desktop\'s under the Short\'s type' },
  'short-desk': { from: { width: 1408, height: 600 }, to: { width: 1408, height: 792 }, was: 'short', is: 'desktop', named: 'fault 310, from the other side' },
  'turn': { from: { width: 393, height: 852 }, to: { width: 852, height: 393 }, was: 'iphone', is: 'short', named: 'fault 310, an iPhone turned: the runtime reads "desktop" at 852 x 393' },
};
/** Every case that is not named as failing, or the cases asked for. */
/** LAB (the ring's entrance on capture's road): the case that is drawn by `setMove`, not by a window (see the end of this file). */
const CAPTURE_RING = 'capture-ring';
/** LAB: `SIZE_SLIDE_RING=off` reads the ring's two cases by the plain bounds, for a build that has no ring (tree 37, the dry tip). */
const RING_OFF = process.env.SIZE_SLIDE_RING === 'off';
/** The other axis is judged from this way on (px); how far beyond the box between its start and its rest a part may stand (px). */
const OTHER_FROM = 2, BEYOND_WITHIN = 1;
const asked = process.argv.length > 2 ? process.argv.slice(2) : [...Object.keys(CASES).filter((name) => !CASES[name].named), CAPTURE_RING];
const STILLS = [1, 4, 8, 9, 12, 16, 20, 24, 32];
const WAIT_MS = 600000;
const TRAVEL_WITHIN = 0.02, GLASS_WITHIN = 1, SEEN_WITHIN = 0.01, REST_WITHIN = 0.5, SCALE_FLOOR = 0.78;
/** The parts that stand whole from the first frame where the slide would begin under the floor (src/ui/frame/slide.ts). */
const STAND = ['place', 'hero', 'tab-pill', 'search-field'];
/** The share of the move before which nothing that comes in is seen (src/ui/frame/slide.ts). */
const COMES_AT = 0.75;
/** Where a ring arrives or leaves (the case's `ring`): the ring's own parts, the hour list's own parts, and how near its rest a part stands when the room is made (kit/FAULTS.md row 353, "within 1 px of its rest"). */
const RING_PART = /^(own:(ring|now-mark)|hour:\d+)$/, HOUR_PART = /^hour:\d+$/, LIST_OWN = ['own:hours', 'own:trace'], ROOM_WITHIN = 1;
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
    parts[element.getAttribute('data-part')] = { x: round(box.left), y: round(box.top), w: round(box.width), h: round(box.height), opacity: Math.round(opacity * 1000) / 1000 };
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
/** The most any part seen in both reads moves between them, px, and which. */
const step = (a, b) => {
  let most = 0, which = '';
  for (const part of Object.keys(b.parts)) {
    if (!a.parts[part] || seen(a, part) < 0.05 || seen(b, part) < 0.05) continue;
    const by = Math.max(Math.abs(a.parts[part].x - b.parts[part].x), Math.abs(a.parts[part].y - b.parts[part].y));
    if (by > most) { most = by; which = part; }
  }
  return { most, which };
};

for (const name of asked) {
  if (name === CAPTURE_RING) continue;
  const the = RING_OFF && CASES[name].ring ? { ...CASES[name], ring: undefined } : CASES[name];
  if (RING_OFF && CASES[name].ring) console.log(`${name}: SIZE_SLIDE_RING=off, read by the plain bounds (a build with no ring)`);
  if (!the) throw new Error(`no case "${name}"`);
  if (the.named) console.log(`${name}: named as failing: ${the.named}`);
  const out = join(OUT, name);
  mkdirSync(out, { recursive: true });
  const record = { case: name, stops: [] };
  const say = (ok, text) => check(ok, `${name}: ${text}`);
  // LAB (tests only; the lead's order of Dec 10, 2026, 7:35 AM MT, point 3): the window read is the move's own length. LEAST is the
  // window as it was (36 stops; 52 with a second change), and a move over inside it is read exactly as before. Where the move still
  // runs at the window's end the stops go on, one at a time, until REST_STOPS of them stand after the move's end, CAP at the most.
  const LEAST = the.then ? 52 : 36, REST_STOPS = 4, CAP = 120;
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
      let last = LEAST;
      for (let stop = 1; stop <= last; stop += 1) {
        const want = walk.frames + stop;
        await page.evaluate(() => window.__go(1));
        await wait((now) => now.frames >= want, `frame ${stop} after the walk`);
        const file = `f${String(stop).padStart(2, '0')}`;
        const now = await keep(file, STILLS.includes(stop));
        stops.push({ stop, ...now });
        if (stop === last) {
          // The stops at rest that end the window, counted after the second change where the case has one.
          let resting = 0;
          while (resting < stops.length && stops[stops.length - 1 - resting].move === null && !(the.then && stops[stops.length - 1 - resting].stop <= the.then.at)) resting += 1;
          if (resting < REST_STOPS && last < CAP) {
            if (last === LEAST) console.log(`${name}: at stop ${LEAST} the move is not over (${JSON.stringify(now.move)}); ${Math.round((Date.now() - from) / 1000)} s in, the stops go on`);
            last += 1;
          }
          else {
            if (!STILLS.includes(stop)) writeFileSync(join(out, `${file}.png`), await page.screenshot({ type: 'png' }));
            if (last > LEAST) console.log(`${name}: the move ran past the window of ${LEAST} stops; read to stop ${last}, ${resting} at rest at its end${last >= CAP && resting < REST_STOPS ? ` (the cap of ${CAP})` : ''}`);
          }
        }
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
      let worst = { most: 0, which: '', stop: 0 };
      for (let i = 0; i < stops.length; i += 1) {
        const by = step(i === 0 ? walk : stops[i - 1], stops[i]);
        if (the.then && stops[i].stop === the.then.at + 1) { const s2 = step(again, stops[i]); by.most = s2.most; by.which = s2.which; }
        if (by.most > worst.most) worst = { ...by, stop: stops[i].stop };
      }
      say(worst.most <= 40, `no part seen steps more than 40 px between two frames (the lead's ruling; the kit's line 66 is of the recorded sweep) (the most ${worst.most.toFixed(1)} px, "${worst.which}", into frame ${worst.stop})`);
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
      const both = Object.keys(rest.parts).filter((part) => before.parts[part] && first.parts[part] && !(the.ring && RING_PART.test(part)));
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
        say(coming.length === 0, `the slide fits: no part both layouts have comes in (${coming.join(', ')})`);
        for (const part of the.travels ?? []) say(travelling.includes(part), `"${part}" travels: whole and away from its rest place at the first frame`);
        for (const part of the.stands ?? []) say(standing.includes(part) && seen(walk, part) >= seen(rest, part) - 0.001, `"${part}" stands whole at rest through the walk and the move`);
      }
      else {
        say(travelling.length === 0, `under the floor nothing travels (${travelling.join(', ')})`);
        const wrong = standing.filter((part) => !STAND.includes(part) && rest.parts[part].w + rest.parts[part].h > 0);
        say(wrong.length === 0, `under the floor only the names that stand do so whole from the first frame (${wrong.join(', ')})`);
        for (const part of STAND) if (rest.parts[part] && before.parts[part]) say(standing.includes(part) && seen(walk, part) >= seen(rest, part) - 0.001, `"${part}" stands whole through the walk and the move (${seen(walk, part)} in the walk)`);
      }
      const moved = the.ring
        ? [...new Set([...Object.keys(walk.parts), ...Object.keys(first.parts)])].filter((part) => (seen(walk, part) > 0 || seen(first, part) > 0) && (far(walk.parts[part], first.parts[part]) > REST_WITHIN || seen(walk, part) !== seen(first, part)))
        : both.filter((part) => far(walk.parts[part], first.parts[part]) > REST_WITHIN || seen(walk, part) !== seen(first, part));
      say(moved.length === 0, the.ring ? `through the walk every part seen stands as the move's first frame has it, a piece of the layout left among them (${moved.join(', ')})` : `through the walk every part stands as the move's first frame has it (${moved.join(', ')})`);
      let longest = 0;
      for (const part of the.ring ? [] : travelling) {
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
        // The other axis too, where the part goes 2 px or more along it (the lead's ruling of Dec 11, 2026, 2:33 AM MT, a).
        const other = axis === 'x' ? 'y' : 'x', across = first.parts[part][other] - rest.parts[part][other];
        if (Math.abs(across) >= OTHER_FROM) {
          let offAcross = 0;
          for (const one of inMove) offAcross = Math.max(offAcross, Math.abs((one.parts[part][other] - rest.parts[part][other]) / across - (1 - swell(one.move.share))));
          say(offAcross <= Math.max(TRAVEL_WITHIN, 0.6 / Math.abs(across)), `"${part}" goes its way along its other axis too by the move's word (${across.toFixed(1)} px along ${other}; the most off ${offAcross.toFixed(3)} of it)`);
        }
        longest = Math.max(longest, Math.hypot(first.parts[part].x - rest.parts[part].x, first.parts[part].y - rest.parts[part].y));
      }
      console.log(`${name}: the longest way ${longest.toFixed(0)} px; the frame's short side ${Math.min(the.to.width, the.to.height)} px`);
      // No part stands beyond the box between its start and its rest (the lead's ruling of Dec 11, 2026, 2:33 AM MT, b):
      // every stop read, along x and along y, where the ring arrives or leaves and where there is none.
      const beyond = [];
      for (const part of travelling) {
        let most = 0, where = null;
        for (const one of stops) for (const side of ['x', 'y']) {
          if (!one.parts[part]) continue;
          const [low, high] = [Math.min(first.parts[part][side], rest.parts[part][side]), Math.max(first.parts[part][side], rest.parts[part][side])];
          const by = Math.max(low - one.parts[part][side], one.parts[part][side] - high, 0);
          if (by > most) { most = by; where = `${part} ${by.toFixed(1)} px along ${side} at frame ${one.stop}`; }
        }
        if (most > BEYOND_WITHIN) beyond.push({ most, where });
      }
      beyond.sort((a, b) => b.most - a.most);
      say(beyond.length === 0, `no travelling part stands further than ${BEYOND_WITHIN} px beyond the box between its start and its rest at any stop (${beyond.slice(0, 6).map((one) => one.where).join('; ')})`);
      const small = [];
      if (the.ring) {
        // The narrower and the wider of a part's two rest widths: the layout left's before the step, the layout arrived at's.
        const widths = (part) => (before.parts[part] && before.parts[part].w > 0 ? [Math.min(before.parts[part].w, rest.parts[part].w), Math.max(before.parts[part].w, rest.parts[part].w)] : [rest.parts[part].w, rest.parts[part].w]);
        for (const one of stops) for (const part of Object.keys(rest.parts)) if (one.parts[part] && rest.parts[part].w > 0 && seen(one, part) > 0 && (one.parts[part].w < widths(part)[0] * SCALE_FLOOR - 0.5 || one.parts[part].w > widths(part)[1] / SCALE_FLOOR + 0.5)) small.push(`${part} at frame ${one.stop}: ${one.parts[part].w} of ${widths(part).join(' and ')}`);
        say(small.length === 0, `no part seen is drawn under ${SCALE_FLOOR} of the narrower of its two rest widths or over the wider's inverse (${small.slice(0, 4).join('; ')})`);
      } else {
        for (const one of stops) for (const part of Object.keys(rest.parts)) if (one.parts[part] && rest.parts[part].w > 0 && (one.parts[part].w < rest.parts[part].w * SCALE_FLOOR - 0.5 || one.parts[part].w > rest.parts[part].w / SCALE_FLOOR + 0.5)) small.push(`${part} at frame ${one.stop}: ${one.parts[part].w} of ${rest.parts[part].w}`);
        say(small.length === 0, `no part is drawn under ${SCALE_FLOOR} or over its inverse of its rest width (${small.slice(0, 4).join('; ')})`);
      }
      const early = inMove.filter((one) => one.move.share < COMES_AT);
      for (const part of the.ring ? [] : [...fresh, ...coming]) say(early.every((one) => seen(one, part) === 0) && seen(walk, part) === 0, `"${part}" is not seen before ${COMES_AT} of the move`);
      if (the.ring) {
        // LAB: where a ring arrives or leaves (the header's part of that name; kit/FAULTS.md row 353, kit/PROGRESS.md D401).
        const arrives = the.ring === 'arrives';
        const hourNo = (part) => Number(part.slice(5));
        const hoursOf = (read) => Object.keys(read.parts).filter((part) => HOUR_PART.test(part)).sort((a, b) => hourNo(a) - hourNo(b));
        // Every stop in order, the walk first (stop 0), each with the move's share: under 0 before the move, 1 after it.
        const lastIn = inMove.length ? inMove[inMove.length - 1].stop : 0;
        const seq = [{ n: 0, share: -1, one: walk }, ...stops.map((one) => ({ n: one.stop, share: one.move !== null && one.move.name === 'size-to-size' ? one.move.share : one.stop > lastIn ? 1 : -1, one }))];
        // How much of a part's piece of the layout LEFT, and of the layout ARRIVED AT, is seen at a stop.
        const named = seq.some(({ one }) => Object.keys(one.parts).some((part) => part.startsWith('was:')));
        const nearLeft = (one, part) => far(one.parts[part], walk.parts[part]) < far(one.parts[part], rest.parts[part]);
        const leftSeen = (one, part) => (named ? Math.max(seen(one, `was:${part}`), rest.parts[part] ? 0 : seen(one, part)) : !rest.parts[part] || nearLeft(one, part) ? seen(one, part) : 0);
        const hereSeen = (one, part) => (!rest.parts[part] ? 0 : named ? seen(one, part) : before.parts[part] && nearLeft(one, part) ? 0 : seen(one, part));
        const ringSide = arrives ? rest : before, rowSide = arrives ? before : rest;
        const ringSeen = arrives ? hereSeen : leftSeen, rowSeen = arrives ? leftSeen : hereSeen;
        const ringHours = hoursOf(ringSide), rowHours = hoursOf(rowSide);
        const ringParts = ['own:ring', 'own:now-mark', ...ringHours].filter((part) => ringSide.parts[part]);
        const rowParts = [...rowHours, ...LIST_OWN].filter((part) => rowSide.parts[part]);
        console.log(`${name}: the ring ${the.ring}; a piece of the layout left is read ${named ? 'by the build\'s name `was:`' : 'by where it stands (no `was:` part in any stop)'}; the ring's parts ${ringParts.join(', ')}; the rows ${rowParts.join(', ')}`);
        const firstSeen = (how, part) => (seq.find(({ one }) => how(one, part) > 0) ?? { n: Infinity }).n;
        const lastSeen = (how, part) => ([...seq].reverse().find(({ one }) => how(one, part) > 0) ?? { n: -Infinity }).n;
        const inOrder = (numbers, down) => numbers.every((n, i) => i === 0 || (down ? n <= numbers[i - 1] : n >= numbers[i - 1]));

        // THE ROOM, read from the travel itself (the lead's ruling of Dec 11, 2026, 1:18 AM MT): its end is the first
        // stop from which every travelling part is within ROOM_WITHIN px of its rest; its start is the move's first
        // instant where the ring arrives, the last stop at which every part is in the walk's pose where it leaves.
        const ways = travelling.map((part) => {
          const axis = Math.abs(first.parts[part].x - rest.parts[part].x) >= Math.abs(first.parts[part].y - rest.parts[part].y) ? 'x' : 'y';
          return { part, axis, whole: first.parts[part][axis] - rest.parts[part][axis] };
        });
        const leftOf = (one, way) => (one.parts[way.part][way.axis] - rest.parts[way.part][way.axis]) / way.whole;
        const timed = seq.filter((at) => at.share >= 0);
        const allNear = (at, side) => ways.every((way) => far(at.one.parts[way.part], side.parts[way.part]) <= ROOM_WITHIN);
        let endAt = null;
        for (let i = timed.length - 1; i >= 0 && allNear(timed[i], rest); i -= 1) endAt = timed[i];
        const startAt = arrives ? null : [...timed].reverse().find((at) => allNear(at, walk)) ?? null;
        const room = ways.length === 0 || endAt === null ? null : { from: startAt === null ? 0 : startAt.share, to: endAt.share };
        say(room !== null && room.to - room.from > 0, `the room is read from the travel itself: ${ways.length === 0 ? 'no part travels' : endAt === null ? `not every travelling part is within ${ROOM_WITHIN} px of its rest at the last stop read` : `every travelling part is within ${ROOM_WITHIN} px of its rest from frame ${endAt.n} on${arrives ? '' : startAt === null ? ', and at no stop of the move is every one in the walk\'s pose' : `, and every one is in the walk's pose to frame ${startAt.n}`}, so the room runs from ${room.from.toFixed(3)} to ${room.to.toFixed(3)} of the move`}`);
        if (room !== null && room.to - room.from > 0) {
          // A part's own clock (D401 b: the build's clocks by part), read from its own travel between the stops: the
          // swell that is a quarter gone and three quarters gone where the part is.
          const unswell = (gone) => { let [low, high] = [0, 1]; for (let i = 0; i < 40; i += 1) { const mid = (low + high) / 2; if (swell(mid) < gone) low = mid; else high = mid; } return (low + high) / 2; };
          const goneAt = (way, gone) => {
            for (let i = 0; i + 1 < timed.length; i += 1) {
              const [a, b] = [1 - leftOf(timed[i].one, way), 1 - leftOf(timed[i + 1].one, way)];
              if (a <= gone && b > gone) return timed[i].share + ((gone - a) / (b - a)) * (timed[i + 1].share - timed[i].share);
            }
            return null;
          };
          const clockOf = (way) => {
            const [quarter, three] = [goneAt(way, 0.25), goneAt(way, 0.75)];
            if (quarter === null || three === null || !(three > quarter)) return null;
            const span = (three - quarter) / (unswell(0.75) - unswell(0.25)), from = quarter - unswell(0.25) * span;
            return { from, to: from + span };
          };
          let longest = 0;
          for (const way of ways) {
            const short = Math.abs(way.whole) < 2, clock = short ? null : clockOf(way);
            const shareIn = (share) => (clock === null ? 0 : Math.min(1, Math.max(0, (share - clock.from) / (clock.to - clock.from))));
            let leftBefore = Infinity, off = 0, grew = false, out = 0;
            for (const at of timed) {
              const left = short || clock === null ? 1 - swell(shareIn(at.share)) : leftOf(at.one, way);
              off = Math.max(off, Math.abs(left - (1 - swell(shareIn(at.share)))));
              if (left > leftBefore + 0.5 / Math.max(1, Math.abs(way.whole))) grew = true;
              leftBefore = left;
              // Outside the room: at rest after it; in the walk's pose before it where the ring leaves.
              if (at.share > room.to + 1e-9) out = Math.max(out, far(at.one.parts[way.part], rest.parts[way.part]));
              if (!arrives && at.share < room.from - 1e-9) out = Math.max(out, far(at.one.parts[way.part], walk.parts[way.part]));
            }
            say((short || clock !== null) && off <= Math.max(TRAVEL_WITHIN, 0.6 / Math.max(1, Math.abs(way.whole))) && !grew && out <= ROOM_WITHIN, `"${way.part}" goes its way by swell on its own clock inside the room (${way.whole.toFixed(1)} px along ${way.axis}; ${short ? 'under 2 px, no clock read' : clock === null ? 'it is never a quarter and three quarters gone between two stops' : `its clock runs from ${clock.from.toFixed(3)} to ${clock.to.toFixed(3)} of the move`}; the most off ${off.toFixed(3)} of it; outside the room the most ${out.toFixed(1)} px from ${arrives ? 'its rest' : 'the walk\'s pose or its rest'})`);
            // The other axis too, where the part goes 2 px or more along it: on the part's ONE clock (the lead's rulings of
            // Dec 11, 2026, 1:46 AM MT, a part travels on one clock, and 2:33 AM MT, a); the axis's own clock is said beside it.
            const other = way.axis === 'x' ? 'y' : 'x', across = first.parts[way.part][other] - rest.parts[way.part][other];
            if (Math.abs(across) >= OTHER_FROM) {
              const acrossWay = { part: way.part, axis: other, whole: across }, alone = clockOf(acrossWay);
              let offAcross = 0;
              for (const at of timed) offAcross = Math.max(offAcross, Math.abs(leftOf(at.one, acrossWay) - (1 - swell(shareIn(at.share)))));
              say(clock !== null && offAcross <= Math.max(TRAVEL_WITHIN, 0.6 / Math.abs(across)), `"${way.part}" goes its way along its other axis too by swell on the part's one clock (${across.toFixed(1)} px along ${other}; the most off ${offAcross.toFixed(3)} of it; read alone, this axis's clock ${alone === null ? 'cannot be read' : `runs from ${alone.from.toFixed(3)} to ${alone.to.toFixed(3)} of the move`})`);
            }
            longest = Math.max(longest, Math.hypot(first.parts[way.part].x - rest.parts[way.part].x, first.parts[way.part].y - rest.parts[way.part].y));
          }
          console.log(`${name}: where the ring ${the.ring} the longest way of the others is ${longest.toFixed(0)} px`);
          const list = (found) => found.slice(0, 6).join('; ');
          if (arrives) {
            // At the first frame: no hour of the ring; every row of the list left.
            const unseenRows = rowHours.filter((part) => !(rowSeen(first, part) > 0));
            const seenSeats = ringHours.filter((part) => ringSeen(first, part) > 0);
            say(unseenRows.length === 0 && seenSeats.length === 0, `at the move's first frame no hour of the ring is seen and every row of the list left is (rows not seen: ${unseenRows.join(', ')}; hours of the ring seen: ${seenSeats.join(', ')})`);
            // (i) None of the ring's parts in the room.
            const inRoom = seq.filter((at) => at.share < room.to - 1e-9);
            const early = [];
            for (const at of inRoom) for (const part of ringParts) if (ringSeen(at.one, part) > 0) early.push(`${part} at frame ${at.n}`);
            say(early.length === 0, `none of the ring's parts is seen in the room (${list(early)})`);
            // (ii) No hour and no now-mark before the ring is whole.
            const whole = ringSide.parts['own:ring'] && seen(rest, 'own:ring') > 0 ? firstSeen((one, part) => (ringSeen(one, part) >= seen(rest, part) - 0.001 ? 1 : 0), 'own:ring') : Infinity;
            const before1 = ringParts.filter((part) => part !== 'own:ring' && firstSeen(ringSeen, part) < whole).map((part) => `${part} at frame ${firstSeen(ringSeen, part)}`);
            say(whole !== Infinity && before1.length === 0, `no hour and no now-mark is seen before the ring is whole (whole at frame ${whole}; ${list(before1)})`);
            // (iii) The hours one after another from NOW (the hours are numbered from NOW), every one whole at the move's end.
            const firsts = ringHours.map((part) => firstSeen(ringSeen, part));
            const after = seq.find((at) => at.n > lastIn) ?? null;
            const notWhole = after === null ? ringHours : ringHours.filter((part) => !(ringSeen(after.one, part) >= seen(rest, part) - 0.001 && seen(rest, part) > 0));
            say(inOrder(firsts, false) && firsts.every((n) => n !== Infinity) && notWhole.length === 0, `the hours are first seen one after another from NOW and every one is whole at the move's end (first seen at frames ${firsts.join(' ')}; not whole at the end: ${notWhole.join(', ')})`);
            // The rows close in order as the move's first part (the lead's ruling of Dec 11, 2026, 12:50 AM MT, item 4).
            const lasts = rowHours.map((part) => lastSeen(rowSeen, part));
            const late = [];
            for (const at of seq) for (const part of rowParts) if (rowSeen(at.one, part) > 0 && (at.share > room.to + 1e-9 || ringParts.some((ring) => ringSeen(at.one, ring) > 0))) late.push(`${part} at frame ${at.n}`);
            say(inOrder(lasts, true) && late.length === 0, `the rows are last seen one after another in the reverse of their opening order, none after the room's last stop or while any of the ring's parts is seen (last seen at frames ${lasts.join(' ')}; ${list(late)})`);
          } else {
            // At the first frame: every hour of the ring whole on its seat; no row.
            const notSeated = ringHours.filter((part) => !(ringSeen(first, part) >= seen(before, part) - 0.001 && seen(before, part) > 0));
            const seenRows = rowParts.filter((part) => rowSeen(first, part) > 0);
            say(notSeated.length === 0 && seenRows.length === 0, `at the move's first frame every hour of the ring is seen whole on its seat and no row of the list is (hours not whole: ${notSeated.join(', ')}; rows seen: ${seenRows.join(', ')})`);
            // (i) No hour after the ring is no longer whole.
            const whole = ringSide.parts['own:ring'] && seen(before, 'own:ring') > 0 ? lastSeen((one, part) => (ringSeen(one, part) >= seen(before, part) - 0.001 ? 1 : 0), 'own:ring') : -Infinity;
            const after1 = ringHours.filter((part) => lastSeen(ringSeen, part) > whole).map((part) => `${part} at frame ${lastSeen(ringSeen, part)}`);
            say(whole !== -Infinity && after1.length === 0, `no hour is seen after the ring is no longer whole (whole to frame ${whole}; ${list(after1)})`);
            // (ii) None of the ring's parts in the room: after its first stop, which is the last in the walk's pose
            // (the ring may end its un-drawing between that stop and the next).
            const late = [];
            for (const at of seq.filter((one) => one.share >= 0 && (startAt === null || one.share > room.from + 1e-9))) for (const part of ringParts) if (ringSeen(at.one, part) > 0) late.push(`${part} at frame ${at.n}`);
            say(late.length === 0, `none of the ring's parts is seen in the room, after its first stop (${list(late)})`);
            // (iii) No row while any of the ring's parts is seen; the rows first seen in order.
            const firsts = rowHours.map((part) => firstSeen(rowSeen, part));
            const with1 = [];
            for (const at of seq) for (const part of rowParts) if (rowSeen(at.one, part) > 0 && ringParts.some((ring) => ringSeen(at.one, ring) > 0)) with1.push(`${part} at frame ${at.n}`);
            say(inOrder(firsts, false) && firsts.every((n) => n !== Infinity) && with1.length === 0, `no row of the list is seen while any of the ring's parts is seen, and the rows are first seen in order (first seen at frames ${firsts.join(' ')}; ${list(with1)})`);
          }
        }
      }
      for (const one of stops) {
        for (const [panel, part] of [['tab-pill', 'tab-pill'], ['search-field', 'search-field'], ['search-button', 'search-field']]) {
          if (!rest.panels[panel] || !rest.parts[part]) continue;
          const by = far(one.panels[panel], one.parts[part]);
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
// LAB `capture-ring` (the lead's ruling of Dec 9, 2026, 1:17 PM MT): the same slide on CAPTURE's road, the film's. Desktop to
// iPad on Now by `window.drawn.setMove`, 13 instants of the move's 6 beats (every half beat of it and both ends),
// drawn first to last on one page and last to first on another:
//   - AN INSTANT IS ITS OWN: the pixels and every part's box, drawn scale and opacity are the same in both orders.
//   - THE SLIDE RUNS THERE: inside the move the room is made or it is not, never null; not before the room's share of the
//     move (`RING_STEPS.room`, src/scenes/now/settings.ts) and made from it on. THE ROOM IS READ FROM THE DRAWN BOXES
//     (`roomOf` below; the build carries no readout for it): `rows` the parts seen that the address arrived at does not
//     have, and the hours seen nearer their row in the address left than their seat in the one arrived at; `px` the farthest any other part seen stands from its box in the
//     address arrived at alone, with its drawn scale's share of 100 px; made where `px` is 1 or less and `rows` is 0;
//     null where the page holds no part that only the address arrived at has (no slide runs there).
//   - NO HOUR OF THE RING IS SEEN BEFORE THE RING IS WHOLE (`RING_STEPS.whole`), and every one is by the move's end.
//   - THE ENDS ARE THE TWO ADDRESSES: before the move's first instant and at its last the parts stand as the address drawn alone has them.
if (asked.includes(CAPTURE_RING)) {
  const name = CAPTURE_RING, say = (ok, text) => check(ok, `${name}: ${text}`);
  const ROOM = 2 / 6, WHOLE = 4 / 6, BEATS = 6, STARTED = 3, N = 12, QUERY = 'kind=sunny&time=12:00';
  const move = { from: `/now?${QUERY}&size=desktop`, to: `/now?${QUERY}&size=ipad`, startedAtBars: STARTED };
  const format = { name: 'desktop', query: 'size=desktop', viewport: { width: REF.desktop[0], height: REF.desktop[1] }, scale: 1 };
  const boxes = () => {
    const parts = {};
    for (const element of document.querySelectorAll('[data-part]')) {
      const box = element.getBoundingClientRect();
      let opacity = 1;
      for (let one = element; one && one !== document.body; one = one.parentElement) opacity *= Number(getComputedStyle(one).opacity);
      parts[element.getAttribute('data-part')] = { x: box.left, y: box.top, w: box.width, h: box.height, opacity, k: new DOMMatrix(getComputedStyle(element).transform).a };
    }
    return parts;
  };
  const instant = async (page, i) => {
    const at = await page.evaluate(async ([m, t]) => { await window.drawn.setMove(m, null, t); return { hash: await window.drawn.pixelHash() }; }, [move, STARTED + (i / N) * (BEATS / 4)]);
    return { i, share: i / N, ...at, parts: await page.evaluate(boxes) };
  };
  const roomOf = (one, ends) => {
    const names = Object.keys(one.parts), seen = (part) => one.parts[part].opacity > 0, HOUR = /^hour:\d+$/, RING = /^own:(now-mark|ring)$/;
    if (!Object.keys(ends.to).some((part) => !(part in ends.from) && part in one.parts)) return { made: null, px: null, part: null, rows: null };
    const rows = names.filter((part) => seen(part) && (!(part in ends.to) || (HOUR.test(part) && far(one.parts[part], ends.from[part]) < far(one.parts[part], ends.to[part])))).length;
    let px = 0, part = null;
    for (const name of names) {
      if (!seen(name) || HOUR.test(name) || RING.test(name) || !(name in ends.to)) continue;
      const off = far(one.parts[name], ends.to[name]) + 100 * Math.abs(one.parts[name].k - ends.to[name].k);
      if (off > px) { px = off; part = name; }
    }
    return { made: px <= 1 && rows === 0, px, part, rows };
  };
  const alone = async (page, address) => { await page.evaluate(async ([a, t]) => { await window.drawn.setAddress(a, null, t); }, [address, STARTED]); return page.evaluate(boxes); };
  try {
    await withApp(async ({ browser, origin }) => {
      const order = Array.from({ length: N + 1 }, (_, i) => i);
      const first = await openCapture(browser, origin, format, 'level=high', `now?${QUERY}`);
      const there = [];
      for (const i of order) there.push(await instant(first.page, i));
      const ends = { from: await alone(first.page, move.from), to: await alone(first.page, move.to) };
      await first.close();
      const second = await openCapture(browser, origin, format, 'level=high', `now?${QUERY}`);
      const back = [];
      for (const i of [...order].reverse()) back.unshift(await instant(second.page, i));
      await second.close();
      for (const one of [...there, ...back]) one.room = roomOf(one, ends);
      console.log(`${name}: the room by the drawn boxes, instant: rows, px (part): ${there.map((one) => `${one.i}: ${one.room.rows}, ${one.room.px === null ? 'null' : one.room.px.toFixed(1)} (${one.room.part})`).join('; ')} (LOGGED)`);
      for (const i of order) {
        const a = there[i], b = back[i];
        say(a.hash === b.hash, `instant ${i} of ${N} draws the same pixels first to last and last to first (${a.hash.slice(0, 12)})`);
        say(JSON.stringify(a.room) === JSON.stringify(b.room) && JSON.stringify(a.parts) === JSON.stringify(b.parts), `instant ${i}: the same room and the same boxes and drawn scales in both orders`);
      }
      const inside = there.filter((one) => one.share > 0);
      say(inside.length >= N - 2 && inside.every((one) => one.room.made !== null), `inside the move the slide runs: room.made is never null (${inside.length} instants)`);
      say(inside.filter((one) => one.share < ROOM - 1e-9).every((one) => one.room.made === false), 'the room is not made before its share of the move');
      say(inside.filter((one) => one.share >= ROOM + 0.01).every((one) => one.room.made === true), 'the room is made from its share of the move on');
      const hours = (one) => Object.keys(one.parts).filter((part) => /^hour:\d+$/.test(part) && one.parts[part].opacity > 0);
      const stack = (one) => Object.keys(one.parts).filter((part) => /^(hour:\d+|own:now-mark)$/.test(part) && one.parts[part].opacity > 0);
      const early = inside.filter((one) => one.share > 0.1 && one.share <= WHOLE);
      say(early.length > 0 && early.every((one) => stack(one).length === 0), `no hour of the ring is seen before the ring is whole (${early.map((one) => stack(one).length).join(' ')})`);
      const last = there[N];
      say(Object.keys(ends.to).every((part) => far(last.parts[part], ends.to[part]) <= REST_WITHIN && Math.abs((last.parts[part]?.opacity ?? 0) - ends.to[part].opacity) <= SEEN_WITHIN), 'the move over, every part stands as the address arrived at has it alone');
      say(hours(last).length >= 12, `every hour of the ring is seen at the end (${hours(last).length})`);
      const zero = there[0];
      const off = Object.keys(ends.from).filter((part) => ends.from[part].opacity > 0 && !/^own:trace$/.test(part)).map((part) => far(zero.parts[part] ?? zero.parts[`was:${part}`], ends.from[part])).reduce((a, b) => Math.max(a, b), 0);
      console.log(`${name}: at the move's first instant the parts of the address left stand within ${off.toFixed(1)} px of it alone (LOGGED, not asserted: the list's line is the rows' own pieces there)`);
    });
  } catch (error) {
    failures.push(`${name}: the run threw: ${error}`);
    console.log(`FAIL ${name}: the run threw: ${String(error).slice(0, 300)}`);
  }
}
console.log(failures.length === 0 ? 'size-slide: all of it holds' : `size-slide: ${failures.length} FAILED`);
process.exit(failures.length === 0 ? 0 : 1);
