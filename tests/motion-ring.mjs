// node tests/motion-ring.mjs [label]
// O13 (kit/PROGRESS.md; D153): the world's hour ring stands where the interface's own ring stands, on every window.
// The runtime hands the layout's ring to the stage on every frame staged (`RuntimeOptions.ring` into the seam's
// `format.ring`, src/capture/drawn.ts), and the stage lays the world's ring on it (src/scenes/camera.ts).
// Proved on the built app in capture, a fresh page a window:
//   1. the type's ring is read from the page itself: the middle of the ring's control and the radius of its band;
//   2. the ring handed to the stage is that ring;
//   3. the world's ring is read from the frame: the twelve hour marks as staged, put on the frame by the world's own
//      projection (`readout('ring')`), make a circle; its middle and its radius are the type's within 1 px.
// Run with the label `before` on a build with no handing, the misses are printed and kept, not judged; a run
// labelled `after` prints them beside its own.
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { formatFor, openCapture, withApp } from '../tools/lib/browser.mjs';
import { readJson } from '../tools/lib/facts.mjs';
import { steps } from './motion-steps.mjs';

/** The limit of this script in minutes; the time is printed by step (tests/motion-steps.mjs). */
const LIMIT_MINUTES = 8;
/** O13: the world's ring and the type's ring agree within this many CSS px, middle and radius. */
const WITHIN_PX = 1;
/** The ring handed is the page's own ring: the same arithmetic, read back from the page's laid out boxes, within this. */
const SAME_PX = 0.05;
/** The hour marks stand on one circle: none is further than this from it, CSS px. */
const ROUND_PX = 0.01;
/** The frame the ring is read on. */
const FRAME = 0;
/** The windows: the two reference frames with a ring, the iPhone's width with no inset, a smaller phone; Desktop has no ring. */
const WINDOWS = [
  { name: 'ipad', says: 'iPad 1194 x 834, the reference frame', ring: true, still: false },
  { name: 'iphone', says: 'iPhone 393 x 852, the reference frame (insets 54 and 22)', ring: true, still: false },
  { name: '393x852', says: '393 x 852 with no inset', ring: true, still: true },
  { name: '375x667', says: '375 x 667', ring: true, still: true },
  { name: 'desktop', says: 'Desktop 1408 x 792, a layout with no ring', ring: false, still: false },
];
const { failures, check, lap } = steps(LIMIT_MINUTES);
const label = process.argv[2] ?? 'run';
const judged = label !== 'before';
const work = 'out/work/motion';
mkdirSync(work, { recursive: true });
const config = readJson('config/showcase.json');
const px = (n) => (n === null || n === undefined ? 'none' : n.toFixed(2));
const circle = (ring) => (ring ? `middle ${px(ring.x)}, ${px(ring.y)}, radius ${px(ring.radiusPx)}` : 'none');
/** The circle through marks that stand evenly round it: its middle is their mean, its radius their mean distance. */
const circleOf = (marks) => {
  if (marks.length === 0 || marks.some((one) => one.xPx === null)) return null;
  const x = marks.reduce((sum, one) => sum + one.xPx, 0) / marks.length;
  const y = marks.reduce((sum, one) => sum + one.yPx, 0) / marks.length;
  const far = marks.map((one) => Math.hypot(one.xPx - x, one.yPx - y));
  const radiusPx = far.reduce((sum, one) => sum + one, 0) / far.length;
  return { x, y, radiusPx, offRound: Math.max(...far.map((one) => Math.abs(one - radiusPx))) };
};
const miss = (a, b) => (a && b ? { middle: Math.hypot(a.x - b.x, a.y - b.y), radius: Math.abs(a.radiusPx - b.radiusPx) } : null);
const record = { label, windows: {} };

await withApp(async ({ browser, origin }) => {
  for (const one of WINDOWS) {
    const app = await openCapture(browser, origin, formatFor(config, one.name), '', 'now');
    const got = await app.page.evaluate(async (n) => {
      await window.drawn.frame(n);
      const info = window.drawn.info();
      const frame = (document.querySelector('[data-frame="app"]') ?? document.querySelector('[data-interface]')).getBoundingClientRect();
      const middle = document.querySelector('[data-ring]');
      const band = document.querySelector('[data-ring-band]');
      // The type's ring as the page laid it out: the control's middle, and the band's radius by the page's own scale.
      let type = null;
      if (middle && band) {
        const at = middle.getBoundingClientRect();
        const box = band.getBoundingClientRect();
        const r = Number(band.getAttribute('r'));
        const svg = band.ownerSVGElement.getBoundingClientRect();
        const scale = svg.width / Number(band.ownerSVGElement.getAttribute('width'));
        type = { x: at.left - frame.left, y: at.top - frame.top, radiusPx: r * scale, bandBox: { left: box.left - frame.left, top: box.top - frame.top, width: box.width, height: box.height } };
      }
      let ring = null;
      let fault = null;
      try { ring = window.drawn.readout('ring', info.motionTime); } catch (error) { fault = String(error); }
      return { layout: info.layout ?? info.format?.layout ?? null, width: window.innerWidth, height: window.innerHeight, type, ring, fault };
    }, FRAME);
    const hours = (marks) => (marks ?? []).filter((mark) => mark.id.startsWith('now.ring.hour.'));
    const staged = got.ring ? circleOf(hours(got.ring.staged)) : null;
    const drawn = got.ring && got.ring.drawn ? circleOf(hours(got.ring.drawn)) : null;
    const handed = got.ring ? got.ring.handed : null;
    const where = `${one.says} (layout ${got.ring?.layout ?? got.layout}, window ${got.width} x ${got.height})`;
    lap(`${where}: the type's ring ${circle(got.type)}; handed to the stage ${circle(handed)}; the world's ring as staged ${circle(staged)} from ${hours(got.ring?.staged).length} hour marks${staged ? ` (none further than ${staged.offRound.toFixed(4)} px from the circle)` : ''}; as drawn on frame ${FRAME} ${circle(drawn)}`);
    const missStaged = miss(staged, got.type);
    const missDrawn = miss(drawn, got.type);
    if (missStaged) lap(`${one.name}: the world's ring against the type's: middle ${px(missStaged.middle)} px apart, radius ${px(missStaged.radius)} px apart as staged${missDrawn ? `; as drawn, with the camera's own life on it, ${px(missDrawn.middle)} and ${px(missDrawn.radius)}` : ''}`);
    record.windows[one.name] = { says: one.says, layout: got.ring?.layout ?? got.layout, type: got.type, handed, staged, drawn, missStaged, missDrawn, fault: got.fault, pageErrors: app.errors };
    if (got.fault) lap(`${one.name}: this build has no readout named ring (${got.fault})`);
    if (!one.ring) {
      // A layout with no ring is not counted as an agreement: it is said by name.
      check(got.type === null && handed === null && hours(got.ring?.staged).length === 0, `${one.name}: a layout with no ring: the page has none, none is handed, the stage places no hour mark (not counted as an agreement)`);
    } else {
      check(got.type !== null, `${one.name}: the page has the ring's control and its band`);
      check(staged !== null && hours(got.ring.staged).length === 12 && staged.offRound <= ROUND_PX, `${one.name}: the stage places twelve hour marks and they stand on one circle on the frame`);
      if (judged) {
        check(handed !== null && got.type !== null && Math.abs(handed.x - got.type.x) <= SAME_PX && Math.abs(handed.y - got.type.y) <= SAME_PX && Math.abs(handed.radiusPx - got.type.radiusPx) <= SAME_PX, `${one.name}: the ring handed to the stage is the page's own ring (within ${SAME_PX} px)`);
        check(missStaged !== null && missStaged.middle <= WITHIN_PX && missStaged.radius <= WITHIN_PX, `${one.name}: the world's ring and the type's ring agree within ${WITHIN_PX} px, middle and radius (${missStaged ? `${px(missStaged.middle)} and ${px(missStaged.radius)}` : 'not read'})`);
      }
    }
    if (one.still) {
      // The picture, with the type's ring drawn over it as a hairline for the eye (the test's own mark, in no build).
      if (got.type) await app.page.evaluate((ring) => {
        const mark = document.createElement('div');
        mark.style.cssText = `position:fixed;left:${ring.x - ring.radiusPx}px;top:${ring.y - ring.radiusPx}px;width:${2 * ring.radiusPx}px;height:${2 * ring.radiusPx}px;border-radius:50%;box-sizing:border-box;border:1px solid rgb(255 0 255);pointer-events:none;z-index:99999`;
        document.body.append(mark);
      }, got.type);
      await app.page.screenshot({ path: join(work, `ring-${label}-${one.name}.png`), type: 'png' });
    }
    check(app.errors.length === 0, `${one.name}: no page error (${app.errors.join('; ')})`);
    await app.close();
  }
});

writeFileSync(join(work, `ring-${label}.json`), JSON.stringify(record, null, 2));
const before = join(work, 'ring-before.json');
if (label !== 'before' && existsSync(before)) {
  const was = JSON.parse(readFileSync(before, 'utf8'));
  console.log('     beside the run labelled before (the world\'s ring against the type\'s, as staged, px):');
  for (const one of WINDOWS) {
    const [a, b] = [was.windows[one.name]?.missStaged, record.windows[one.name]?.missStaged];
    if (a || b) console.log(`     ${one.name}: middle ${px(a?.middle ?? null)} before, ${px(b?.middle ?? null)} after; radius ${px(a?.radius ?? null)} before, ${px(b?.radius ?? null)} after`);
  }
}
console.log(`motion-ring (${label}): ${failures.length === 0 ? 'ok' : `${failures.length} FAIL`}`);
process.exit(failures.length === 0 ? 0 : 1);
