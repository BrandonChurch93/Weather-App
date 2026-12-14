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
import { mkdirSync } from 'node:fs';
import { join } from 'node:path';
import { formatFor, openCapture, withApp } from '../tools/lib/browser.mjs';
import { readJson } from '../tools/lib/facts.mjs';
import { readPng } from '../tools/lib/png.mjs';

const args = process.argv.slice(2);
const arg = (name, otherwise) => (args.includes(`--${name}`) ? args[args.indexOf(`--${name}`) + 1] : otherwise);
const size = arg('size', 'desktop'), reduced = args.includes('--reduced'), query = arg('query', 'kind=sunny');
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
