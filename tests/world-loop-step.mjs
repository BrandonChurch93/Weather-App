// THE LOOP'S SEAM ON THE SUNNY BALL, DRAWN (fault row 584; the lead's orders D1165 item 3 and D1187 item 2 (iii) of
// Dec 13, 2026). kit/03-METHOD.md's `loop-closes` compares a frame with the frame two bars later; the seam a visitor
// sees is the STEP from the loop's last frame to its first. This draws the built app in capture, Now with the kind
// `sunny`, at pixel ratio 1, on the frames round the seam, and counts inside the ball the pixels that differ by more
// than 24 of 255 in any channel from one frame to the next. It fails where the seam's step is more than TIMES the
// larger of its two neighbours' steps (2 on Desktop and iPad, 3 on iPhone), or where a neighbour's step is over its limit.
// Under reduced motion the swirl runs over two loops (kit/spec/MOTION.md 2.4), so both seams are counted: 479 to 480
// and 959 to 960.
// Run alone, in the heavy lock, on a built dist (about 40 s a size with no graphics card):
//   node tests/world-loop-step.mjs [--size desktop|ipad|iphone] [--reduced] [--query kind=sunny]
// Stills go to out/work/world-loop-step/. The numbers the text runs by are held without a browser in
// tests/glass-swirl-flow.test.ts.
//
// --closes: THE LOOP CLOSES ON THE RAW VIEW (kit/03-METHOD.md `loop-closes`; kit/spec/MOTION.md M5; the lead's D1489 of
// Dec 13, 2026). The world alone, before the finishing grain (`diag=raw`), must draw the same picture again: with no
// event running a frame and the frame two bars later (240 and 720), with events running a frame and the frame one
// schedule later (1200 and 3120, eight bars on). It fails on one pixel that differs at all. The shown page cannot be
// read this way: its finishing grain moves about three px in four by up to 3 of 255 from loop to loop.
//   node tests/world-loop-step.mjs --closes [--size desktop|ipad|iphone] [--query kind=hurricane]
import { mkdirSync } from 'node:fs';
import { join } from 'node:path';
import { formatFor, openCapture, withApp } from '../tools/lib/browser.mjs';
import { readJson } from '../tools/lib/facts.mjs';
import { readPng } from '../tools/lib/png.mjs';

const args = process.argv.slice(2);
const arg = (name, otherwise) => (args.includes(`--${name}`) ? args[args.indexOf(`--${name}`) + 1] : otherwise);
const closes = args.includes('--closes');
const size = arg('size', 'desktop'), reduced = args.includes('--reduced'), query = arg('query', closes ? 'kind=hurricane' : 'kind=sunny');
if (closes) {
  // [the frame, the frame it must equal]. Frames are counted from bar 0, 240 a bar. Hurricane's showcase schedule starts
  // nothing before beat 15 (frames 240 and 720 are beats 4 and 12); frame 1200 is beat 20, inside a gust that began on 18.
  // MEASURED Dec 14, 2026, Desktop: main 037f69a62 0 px and 22,113 px (the gust's spray, seeded by a bar that did not go
  // round with the schedule); VAPOUR's lab cada204c0 0 px and 0 px.
  const PAIRS = [[240, 720], [1200, 3120]];
  const out = join(process.cwd(), 'out', 'work', 'world-loop-step');
  mkdirSync(out, { recursive: true });
  const raw = new Map();
  let pageErrors = 0;
  await withApp(async ({ browser, origin }) => {
    const app = await openCapture(browser, origin, { ...formatFor(readJson('config/showcase.json'), size), scale: 1 }, `${query}&diag=raw`, '');
    for (const frame of PAIRS.flat()) {
      await app.page.evaluate((n) => window.drawn.frame(n), frame);
      const file = join(out, `closes-${size}-f${frame}.png`);
      await app.page.screenshot({ path: file, type: 'png' });
      raw.set(frame, readPng(file));
    }
    pageErrors = app.errors.length;
    for (const one of app.errors.slice(0, 3)) console.log(`page error: ${String(one).slice(0, 300)}`);
    await app.close();
  });
  let good = pageErrors === 0;
  for (const [from, to] of PAIRS) {
    const a = raw.get(from), b = raw.get(to);
    let differ = 0, over = 0, largest = 0, left = a.width, right = -1, top = a.height, bottom = -1;
    for (let at = 0, n = 0; at < a.data.length; at += 4, n += 1) {
      const most = Math.max(Math.abs(a.data[at] - b.data[at]), Math.abs(a.data[at + 1] - b.data[at + 1]), Math.abs(a.data[at + 2] - b.data[at + 2]));
      if (most === 0) continue;
      differ += 1;
      if (most > 24) over += 1;
      largest = Math.max(largest, most);
      const x = n % a.width, y = (n - x) / a.width;
      left = Math.min(left, x); right = Math.max(right, x); top = Math.min(top, y); bottom = Math.max(bottom, y);
    }
    good &&= differ === 0;
    console.log(`${size} ${query} raw, frame ${from} beside frame ${to}: ${differ} of ${a.width * a.height} px differ at all (${over} by more than 24 of 255 in a channel, largest ${largest})${differ ? `, inside x ${left} to ${right}, y ${top} to ${bottom}` : ''}`);
  }
  console.log(`page errors ${pageErrors}`);
  console.log(good ? 'world-loop-step: the loop closes on the raw view' : 'world-loop-step: FAILED, the loop does not close');
  process.exit(good ? 0 : 1);
}
// The ball on Now at rest, in CSS px of the layout (the fire's body, not the clear shell round it): MEASURED on stills.
const BALL = { desktop: { x: 672, y: 258, r: 58 }, ipad: { x: 595, y: 339, r: 38 }, iphone: { x: 197, y: 439, r: 25 } };
// MEASURED Dec 13, 2026 (the head on main 5bde33d2; main 4b7d0fe1 beside it), px over 24 at 478-479 / 479-480 / 480-481:
//   Desktop 63 / 71 / 75 (main 38 / 4,617 / 56); iPad 29 / 31 / 25 (main 11 / 1,868 / 13); iPhone 17 / 26 / 10 (main 8 / 786 / 12).
//   Reduced motion, 478 to 481 and 958 to 961: Desktop 47 / 53 / 36 and 40 / 50 / 34; iPad 24 / 31 / 39 and 20 / 19 / 30; iPhone 9 / 15 / 10 and 12 / 13 / 9.
// TIMES: the seam against its larger neighbour (the lead's 3; Desktop and iPad are held at 2; iPhone's counts are a dozen px, so it keeps 3). NEIGHBOUR_MOST: about twice the largest neighbour measured.
const OVER = 24, TIMES = { desktop: 2, ipad: 2, iphone: 3 }[size], NEIGHBOUR_MOST = { desktop: 150, ipad: 80, iphone: 40 }[size];
if (!BALL[size]) throw new Error(`world-loop-step: no ball measured for ${size}`);
const seams = reduced ? [480, 960] : [480];
const frames = [...new Set(seams.flatMap((seam) => [seam - 2, seam - 1, seam, seam + 1]))];
const OUT = join(process.cwd(), 'out', 'work', 'world-loop-step');
mkdirSync(OUT, { recursive: true });

const stills = new Map();
let errors = 0;
await withApp(async ({ browser, origin }) => {
  const base = formatFor(readJson('config/showcase.json'), size);
  const app = await openCapture(browser, origin, { ...base, scale: 1 }, query, '');
  if (reduced) await app.page.evaluate(() => window.drawn.setReducedMotion(true));
  for (const frame of frames) {
    await app.page.evaluate((n) => window.drawn.frame(n), frame);
    const file = join(OUT, `${size}${reduced ? '-reduced' : ''}-f${frame}.png`);
    await app.page.screenshot({ path: file, type: 'png' });
    stills.set(frame, readPng(file));
  }
  errors = app.errors.length;
  for (const one of app.errors.slice(0, 3)) console.log(`page error: ${String(one).slice(0, 300)}`);
  await app.close();
});

const { x: cx, y: cy, r } = BALL[size];
const step = (from, to) => {
  const a = stills.get(from), b = stills.get(to);
  let n = 0;
  for (let y = Math.max(0, cy - r); y <= Math.min(a.height - 1, cy + r); y += 1) for (let x = Math.max(0, cx - r); x <= Math.min(a.width - 1, cx + r); x += 1) {
    if ((x - cx) * (x - cx) + (y - cy) * (y - cy) >= r * r) continue;
    const at = 4 * (y * a.width + x);
    if (Math.max(Math.abs(a.data[at] - b.data[at]), Math.abs(a.data[at + 1] - b.data[at + 1]), Math.abs(a.data[at + 2] - b.data[at + 2])) > OVER) n += 1;
  }
  return n;
};
let ok = errors === 0;
for (const seam of seams) {
  const before = step(seam - 2, seam - 1), at = step(seam - 1, seam), after = step(seam, seam + 1), most = TIMES * Math.max(before, after);
  const good = at <= most && before <= NEIGHBOUR_MOST && after <= NEIGHBOUR_MOST;
  ok &&= good;
  console.log(`${size}${reduced ? ' reduced' : ''} ${query}, px over ${OVER} in the ball: ${seam - 2}-${seam - 1} ${before}, ${seam - 1}-${seam} ${at}, ${seam}-${seam + 1} ${after}; the seam may be ${most} at most, a neighbour ${NEIGHBOUR_MOST}: ${good ? 'holds' : 'FAILS'}`);
}
console.log(`page errors ${errors}`);
console.log(ok ? 'world-loop-step: the seam steps as its neighbours do' : 'world-loop-step: FAILED');
process.exitCode = ok ? 0 : 1;
