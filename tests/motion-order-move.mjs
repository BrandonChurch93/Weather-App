// node tests/motion-order-move.mjs [frame ...]
// A frame of a move is the same picture drawn first on a fresh page and after others (row 526; the lead's D452 item
// 2 and D455 of Dec 10 and 11, 2026). On the built app in capture, on the film's own runner (tools/lib/browser.mjs
// `openCapture`, as tools/film.mjs opens a page): the move Desktop to iPad on Now with rain, the frame 1408 by 852
// CSS px at scale 1, frame n at beat 8 + n / 30, the move begun at beat 8.2 (bars 2.05) and 6 beats long.
// For each frame of `FRAMES` (150, inside the move; 186, its last):
//   page A, fresh: that frame alone, the first thing the page draws in the move;
//   page B, fresh: frames 131 to 138, then that frame.
// The two must give one `pixelHash`. Where they do not, the line says how many pixels differ, the largest difference
// on one channel and the box, and both stills and their difference times `DIFFERENCE_TIMES` are kept as PNG under
// out/work/motion-order-move/, so a reader knows whether an eye can see it.
// tests/motion-order.mjs holds the same law on ONE page and for stills at rest; it has no move of size and no two
// fresh pages. Not part of `npm run test`. Run alone; about 85 s a frame (two fresh pages), so `node
// tests/motion-order-move.mjs 150` and `... 186` are two turns. Uses dist/, or the build WEATHER_DIST names.
// The limit is a step's (tools/lib/step-guard.mjs: a guard against a hang), never one over the whole run.
import { mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { deflateSync } from 'node:zlib';
import { DIST, openCapture, withApp } from '../tools/lib/browser.mjs';
import { folderMark } from '../tools/lib/build-mark.mjs';
import { ROOT } from '../tools/lib/facts.mjs';
import { readPng } from '../tools/lib/png.mjs';
import { stepGuard } from '../tools/lib/step-guard.mjs';

/** The frames asked, each on two fresh pages. */
const FRAMES = [150, 186];
/** The frames page B draws before the frame asked. */
const BEFORE = [131, 132, 133, 134, 135, 136, 137, 138];
/** The film's time line here: where frame 0 stands in beats, the frames a beat's second holds, the hold before the move and its length in beats. */
const START_BEATS = 8, FPS = 30, HOLD_BEATS = 0.2, LEG_BEATS = 6, BEATS_PER_BAR = 4;
const VIEW = { width: 1408, height: 852 };
const MOVE = { from: '/now?kind=rain&size=desktop', to: '/now?kind=rain&size=ipad', startedAtBars: (START_BEATS + HOLD_BEATS) / BEATS_PER_BAR };
/** One step's limit in seconds: a page's opening, or one draw. */
const OPEN_S = 180, DRAW_S = 90;
/** The difference picture is the difference on each channel times this. */
const DIFFERENCE_TIMES = 8;
const OUT = join(ROOT, 'out', 'work', 'motion-order-move');

const asked = process.argv.length > 2 ? process.argv.slice(2).map(Number) : FRAMES;
for (const n of asked) if (!FRAMES.includes(n)) { console.error(`motion-order-move: frame ${n} is not one of ${FRAMES.join(', ')}`); process.exit(2); }

const failures = [];
const check = (ok, line) => { console.log(`${ok ? 'ok  ' : 'FAIL'} ${line}`); if (!ok) failures.push(line); };
const guard = stepGuard({ seconds: DRAW_S, over: (line) => { console.log(line); console.log(`motion-order-move: NOT DONE; ${failures.length} failed so far`); process.exit(3); } });
const began = Date.now();

/** A PNG of RGBA bytes, top row first. */
function pngOf(width, height, data) {
  const crcTable = Array.from({ length: 256 }, (_, n) => { let c = n; for (let k = 0; k < 8; k += 1) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1; return c >>> 0; });
  const crc = (bytes) => { let c = 0xffffffff; for (const b of bytes) c = crcTable[(c ^ b) & 0xff] ^ (c >>> 8); return (c ^ 0xffffffff) >>> 0; };
  const chunk = (type, body) => { const out = Buffer.alloc(body.length + 12); out.writeUInt32BE(body.length, 0); out.write(type, 4, 'ascii'); body.copy(out, 8); out.writeUInt32BE(crc(out.subarray(4, body.length + 8)), body.length + 8); return out; };
  const head = Buffer.alloc(13); head.writeUInt32BE(width, 0); head.writeUInt32BE(height, 4); head[8] = 8; head[9] = 6;
  const rows = Buffer.alloc((width * 4 + 1) * height);
  for (let y = 0; y < height; y += 1) Buffer.from(data.buffer, data.byteOffset + y * width * 4, width * 4).copy(rows, y * (width * 4 + 1) + 1);
  return Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), chunk('IHDR', head), chunk('IDAT', deflateSync(rows)), chunk('IEND', Buffer.alloc(0))]);
}

/** One fresh page: `frames` drawn in order; the last one's hash, and its still at `file`. */
async function page(browser, origin, name, frames, file) {
  guard.step(`${name}: the page's opening`, OPEN_S);
  const app = await openCapture(browser, origin, { name: 'walk', query: 'size=desktop', viewport: VIEW, scale: 1 }, 'kind=rain', 'now');
  let hash = null;
  for (const n of frames) {
    guard.step(`${name}: frame ${n}`);
    const bars = (START_BEATS + n / FPS) / BEATS_PER_BAR;
    hash = await app.page.evaluate(async ([move, t]) => { window.drawn.setCues?.([]); await window.drawn.setMove(move, null, t); return window.drawn.pixelHash(); }, [MOVE, bars]);
  }
  guard.step(`${name}: the still and the page's end`, OPEN_S);
  await app.page.screenshot({ path: file, type: 'png' });
  const errors = [...app.errors];
  await app.close();
  return { hash, errors };
}

mkdirSync(OUT, { recursive: true });
const mark = folderMark(DIST);
console.log(`motion-order-move: ${DIST}; index.html ${mark ? mark.index.sha256.slice(0, 16) : 'NOT READ'}; scripts ${mark ? mark.scripts.map((one) => `${one.path} ${String(one.sha256).slice(0, 12)}`).join(', ') : 'NOT READ'}; tree ${mark?.tree ? `${String(mark.tree.head).slice(0, 8)}, code ${String(mark.tree.codeHash).slice(0, 12)}` : 'not said by the folder'}`);

await withApp(async ({ browser, origin }) => {
  for (const n of asked) {
    const share = ((START_BEATS + n / FPS) - (START_BEATS + HOLD_BEATS)) / LEG_BEATS;
    const label = `frame ${n} of Desktop to iPad on Now with rain (share ${share.toFixed(3)} of the move)`;
    const files = { first: join(OUT, `frame-${n}-first.png`), after: join(OUT, `frame-${n}-after-${BEFORE[0]}-to-${BEFORE[BEFORE.length - 1]}.png`) };
    const first = await page(browser, origin, `frame ${n} first`, [n], files.first);
    const after = await page(browser, origin, `frame ${n} after ${BEFORE.length}`, [...BEFORE, n], files.after);
    check(first.errors.length === 0 && after.errors.length === 0, `${label}: no page error on either page${first.errors.length + after.errors.length ? ` (${[...first.errors, ...after.errors].slice(0, 2).join(' | ')})` : ''}`);
    let where = '';
    if (first.hash !== after.hash) {
      // How many pixels, by how much at most, and the box, in px of the page from the top left.
      const a = readPng(files.first), b = readPng(files.after);
      const apart = { pixels: 0, most: 0, x0: a.width, y0: a.height, x1: -1, y1: -1 };
      const difference = new Uint8Array(a.width * a.height * 4);
      if (a.width === b.width && a.height === b.height) {
        for (let p = 0; p < a.width * a.height; p += 1) {
          let most = 0;
          for (let ch = 0; ch < 4; ch += 1) { const d = Math.abs(a.data[p * 4 + ch] - b.data[p * 4 + ch]); most = Math.max(most, d); difference[p * 4 + ch] = ch < 3 ? Math.min(255, d * DIFFERENCE_TIMES) : 255; }
          if (most > 0) { apart.pixels += 1; apart.most = Math.max(apart.most, most); const x = p % a.width, y = (p - x) / a.width; apart.x0 = Math.min(apart.x0, x); apart.x1 = Math.max(apart.x1, x); apart.y0 = Math.min(apart.y0, y); apart.y1 = Math.max(apart.y1, y); }
        }
        writeFileSync(join(OUT, `frame-${n}-difference-times-${DIFFERENCE_TIMES}.png`), pngOf(a.width, a.height, difference));
        where = `; ${apart.pixels} of ${a.width * a.height} pixels of the stills differ, by ${apart.most} of 255 at most on one channel, in the box x ${apart.x0} to ${apart.x1}, y ${apart.y0} to ${apart.y1}; the stills and their difference are in ${OUT}`;
      } else where = `; the two stills are not of one size (${a.width} by ${a.height}, ${b.width} by ${b.height})`;
    }
    check(first.hash !== null && first.hash === after.hash, `${label}: one picture drawn first on a fresh page (${first.hash}) and after frames ${BEFORE[0]} to ${BEFORE[BEFORE.length - 1]} on another (${after.hash})${where}`);
  }
});
guard.end();

console.log(`motion-order-move: ${asked.length} of ${FRAMES.length} frames, ${failures.length} failed, in ${((Date.now() - began) / 1000).toFixed(1)} s; ${guard.line()}`);
if (failures.length > 0) { console.log(`motion-order-move: ${failures.length} FAILED`); process.exit(1); }
console.log('motion-order-move: PASSED');
