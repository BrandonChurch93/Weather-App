// node tests/motion-back.mjs
// Going back is the same move run the other way (kit/spec/MOTION.md, 9.4: "Going back | The same move run the other way.";
// the lead's ruling, Dec 5, 2026: going back at share s hands what the forward move hands at share 1 minus s). On the built
// app in capture, for Places to Now and Now to This week: the move going back and the move there are drawn on one and the
// same bar, the first at share s and the second at 1 - s, so every loop of the world stands at one phase in both; the
// objects handed are compared one by one and the two pictures by the renderer's pixels (`pixelHash`, and byte by byte).
// What may differ is named where it is checked. Run alone; about 2 minutes. `BACK_STILLS=<folder>` keeps a still of each
// instant going back.
import { formatFor, openCapture, withApp } from '../tools/lib/browser.mjs';
import { readJson } from '../tools/lib/facts.mjs';
import { steps } from './motion-steps.mjs';

/** The limit of this script in minutes; the time is printed by step (tests/motion-steps.mjs). */
const LIMIT_MINUTES = 6;
/** Screen to screen is 4 beats, 1 bar (kit/spec/MOTION.md, 9.3). */
const SCREEN_LENGTH_BARS = 1;
/** The bar both moves are drawn on: off zero, and off a bar line so the loops are mid-way. */
const DRAWN_AT_BARS = 33.37;
/** The shares of the move going back that are read. */
const SHARES = [0.25, 0.5, 0.75];
/** The place chosen on Places: one the showcase's list of places holds. */
const CHOSEN_PLACE = 'seattle-wa';
/** The decimal place two numbers that should be one are compared to: the two moves are each read from their own start, a last bit apart. */
const NINTH_PLACE = 9;
/** The two moves, by the way there. */
const MOVES = [
  { label: 'Places to Now', from: `/places?place=${CHOSEN_PLACE}&size=desktop`, to: `/now?place=${CHOSEN_PLACE}&size=desktop` },
  { label: 'Now to This week', from: '/now?size=desktop', to: '/week?size=desktop' },
];

const moveOf = (from, to, startedAtBars) => ({ from, to, startedAtBars, lengthBeats: null, beatsToNextCue: 4, what: 'address' });
/** What a frame hands, without what it says of the way it runs (an arrival's word and share): by name, in order of name. */
const handed = (objects) => JSON.stringify(
  [...objects].sort((a, b) => (a.id < b.id ? -1 : a.id > b.id ? 1 : 0)).map((one) => ({
    id: one.id, part: one.part, unit: one.unit, at: one.at, box: one.box, values: one.values,
    arrival: one.arrival ? { vapour: one.arrival.vapour, glass: one.arrival.glass, opacity: one.arrival.opacity } : null,
  })),
  (_key, one) => (typeof one === 'number' ? Number(one.toFixed(NINTH_PLACE)) : one),
);

const { failures, check } = steps(LIMIT_MINUTES);
const config = readJson('config/showcase.json');
await withApp(async ({ browser, origin }) => {
  const app = await openCapture(browser, origin, formatFor(config, 'desktop'));
  for (const { label, from, to } of MOVES) {
    for (const share of SHARES) {
      // Both on one bar: the move back began `share` of its length ago, the move there `1 - share` of it.
      const back = moveOf(to, from, DRAWN_AT_BARS - share * SCREEN_LENGTH_BARS);
      const there = moveOf(from, to, DRAWN_AT_BARS - (1 - share) * SCREEN_LENGTH_BARS);
      const read = await app.page.evaluate(async ([a, b, t]) => {
        const gl = document.querySelector('canvas').getContext('webgl2');
        const [W, H] = [gl.drawingBufferWidth, gl.drawingBufferHeight];
        const bytes = () => { const out = new Uint8Array(W * H * 4); gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.readPixels(0, 0, W, H, gl.RGBA, gl.UNSIGNED_BYTE, out); return out; };
        const one = async (move) => {
          await window.drawn.setMove(move, null, t);
          return { hash: await window.drawn.pixelHash(), bytes: bytes(), objects: window.drawn.readout('objects', 0), frame: window.drawn.readout('frame', 0), move: window.drawn.info().move?.name ?? null };
        };
        const forward = await one(b);
        const backward = await one(a);
        // Where the two pictures differ: how many pixels, by how much at most, and the box they lie in, in CSS px from the top left.
        const ratio = W / document.querySelector('canvas').clientWidth;
        const apart = { pixels: 0, most: 0, x0: Infinity, y0: Infinity, x1: -Infinity, y1: -Infinity };
        for (let p = 0; p < W * H; p += 1) {
          let off = 0;
          for (let c = 0; c < 4; c += 1) off = Math.max(off, Math.abs(forward.bytes[p * 4 + c] - backward.bytes[p * 4 + c]));
          if (off === 0) continue;
          const [x, y] = [(p % W) / ratio, (H - 1 - Math.floor(p / W)) / ratio];
          apart.pixels += 1;
          apart.most = Math.max(apart.most, off);
          apart.x0 = Math.min(apart.x0, x); apart.x1 = Math.max(apart.x1, x); apart.y0 = Math.min(apart.y0, y); apart.y1 = Math.max(apart.y1, y);
        }
        const strip = ({ bytes: _bytes, ...rest }) => rest;
        return { forward: strip(forward), backward: strip(backward), apart, pixelsInAll: W * H };
      }, [back, there, DRAWN_AT_BARS]);
      const name = `${label}, going back at share ${share} against the way there at ${1 - share}`;
      const own = (objects) => objects.filter((one) => !one.id.startsWith('world.')).length;
      const { apart } = read;
      console.log(`     ${name}: ${read.backward.objects.length} objects handed (${own(read.backward.objects)} not the world's) against ${read.forward.objects.length} (${own(read.forward.objects)}); pixels ${read.backward.hash.slice(0, 16)} against ${read.forward.hash.slice(0, 16)}; ${apart.pixels} of ${read.pixelsInAll} pixels differ${apart.pixels ? `, by ${apart.most} of 255 at most, in the box x ${apart.x0.toFixed(0)} to ${apart.x1.toFixed(0)}, y ${apart.y0.toFixed(0)} to ${apart.y1.toFixed(0)} CSS px` : ''}`);
      check(read.backward.move === read.forward.move && read.backward.move !== null, `${name}: both are one move of the table (${read.backward.move})`);
      check(handed(read.backward.objects) === handed(read.forward.objects), `${name}: the objects handed are the same, each by its name, part, place, box, values, glass, vapour and opacity`);
      const way = new Map(read.forward.objects.map((one) => [one.id, one.arrival?.way ?? null]));
      check(read.backward.objects.every((one) => (one.arrival?.way ?? null) === (way.get(one.id) === 'form' ? 'unform' : way.get(one.id) === 'unform' ? 'form' : way.get(one.id))), `${name}: what forms on the way there unforms on the way back, and the other way round`);
      check(JSON.stringify(read.backward.frame?.camera) === JSON.stringify(read.forward.frame?.camera), `${name}: the camera is the same`);
      check(read.backward.hash === read.forward.hash, `${name}: the two pictures are one by the renderer's pixels`);
      if (process.env.BACK_STILLS) {
        await app.page.evaluate(async ([a, t]) => { await window.drawn.setMove(a, null, t); }, [back, DRAWN_AT_BARS]);
        await app.page.screenshot({ path: `${process.env.BACK_STILLS}/${label.replaceAll(' ', '-').toLowerCase()}-back-${String(Math.round(share * 100)).padStart(3, '0')}.png` });
      }
    }
  }
  check(app.errors.length === 0, `no page errors (${app.errors.length})`);
});
console.log(failures.length === 0 ? 'motion back: pass' : `motion back: ${failures.length} FAIL`);
process.exit(failures.length === 0 ? 0 : 1);
