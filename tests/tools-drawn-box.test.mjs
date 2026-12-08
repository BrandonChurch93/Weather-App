// node --test tests/tools-drawn-box.test.mjs
// The DRAWN hero's box (tools/drawn-box.mjs): our own still of a screen read by the same finder that reads its approved
// picture (tools/lib/framing-count.mjs), the four sides of the two side by side, one line a size. Asked by the lead
// (Dec 8, 2026, 11:46 AM MT) for the Moon's ball: `npm run framing` says the picture and the STAGED stand-in, not what was
// DRAWN. In Node on the files, no browser, no lock.
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { mkdtempSync, readdirSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { test } from 'node:test';
import { deflateSync } from 'node:zlib';
import { ROOT, readJson } from '../tools/lib/facts.mjs';
import { readPng } from '../tools/lib/png.mjs';

const lib = () => import(join(ROOT, 'tools', 'lib', 'drawn-box.mjs'));
const config = readJson('config/showcase.json');
const folder = mkdtempSync(join(tmpdir(), 'drawn-box-'));
const approved = (n, layout, word) => { const dir = join(ROOT, 'references', 'approved', 'screens', layout); return join(dir, readdirSync(dir).find((file) => file.startsWith(`Weather App - ${word} ${String(n).padStart(2, '0')} `))); };
const run = (...words) => spawnSync(process.execPath, [join(ROOT, 'tools', 'drawn-box.mjs'), ...words], { cwd: ROOT, encoding: 'utf8', timeout: 120000 });

/** A PNG file of a picture `{ width, height, data }` (RGBA in, colour out), written with nothing but Node. */
function writePng(file, { width, height, data }) {
  const table = Array.from({ length: 256 }, (_, n) => { let c = n; for (let k = 0; k < 8; k += 1) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1; return c >>> 0; });
  const chunk = (type, body) => {
    const out = Buffer.alloc(body.length + 12);
    out.writeUInt32BE(body.length, 0); out.write(type, 4, 'ascii'); body.copy(out, 8);
    let crc = 0xffffffff; for (const byte of out.subarray(4, 8 + body.length)) crc = table[(crc ^ byte) & 255] ^ (crc >>> 8);
    out.writeUInt32BE((crc ^ 0xffffffff) >>> 0, 8 + body.length);
    return out;
  };
  const head = Buffer.alloc(13); head.writeUInt32BE(width, 0); head.writeUInt32BE(height, 4); head[8] = 8; head[9] = 2;
  const rows = Buffer.alloc((width * 3 + 1) * height);
  for (let y = 0; y < height; y += 1) for (let x = 0; x < width; x += 1) for (let c = 0; c < 3; c += 1) rows[y * (width * 3 + 1) + 1 + x * 3 + c] = data[(y * width + x) * 4 + c];
  writeFileSync(file, Buffer.concat([Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]), chunk('IHDR', head), chunk('IDAT', deflateSync(rows, { level: 1 })), chunk('IEND', Buffer.alloc(0))]));
}

const box = (x0, x1, y0, y1, how = {}) => ({ box: { x0, x1, y0, y1 }, how: { x0: 'firm', x1: 'firm', y0: 'firm', y1: 'firm', ...how }, labelsLeftOut: 0 });

test('drawn against picture: each side drawn minus the picture\'s, and whether both hold it firm', async () => {
  const { against } = await lib();
  const got = against(box(602, 1101, 211, 697, { y0: 'weak: moves 7 px with the step' }), box(609, 1095, 191, 695));
  assert.deepEqual(got.minus, { x0: -7, x1: 6, y0: 20, y1: 2 });
  assert.deepEqual(got.firm, { x0: true, x1: true, y0: false, y1: true });
  assert.deepEqual(got.size, { drawn: { wide: 499, high: 486 }, picture: { wide: 486, high: 504 } });
  assert.equal(against(null, box(1, 2, 3, 4)), null);
  assert.equal(against(box(1, 2, 3, 4), null), null);
});

test('the line: the two boxes, a weak side marked, the sizes, drawn minus picture, the config\'s box and the still\'s mark', async () => {
  const { line } = await lib();
  const moon = { n: 8, label: 'Moon' };
  assert.equal(
    line({ screen: moon, layout: 'desktop', drawn: box(602, 1101, 211, 697, { y0: 'weak: moves 7 px with the step' }), picture: box(609, 1095, 191, 695), held: { box: { x0: 608, x1: 1095, y0: 190, y1: 696 } }, tolerancePx: 9.74, mark: 'code 0123456789ab, commit 89abcdef' }),
    'desktop 08 Moon: DRAWN x0 602, x1 1101, y0 211 (weak), y1 697; 499 wide, 486 high | PICTURE x0 609, x1 1095, y0 191, y1 695; 486 wide, 504 high | DRAWN MINUS PICTURE x0 -7, x1 +6, y0 +20 (weak on one), y1 +2 | config 608..1095 x 190..696, tolerance 9.7 | the still: code 0123456789ab, commit 89abcdef',
  );
  assert.equal(
    line({ screen: moon, layout: 'iphone', drawn: null, picture: box(86, 305, 371, 589), held: { box: { x0: 86, x1: 304, y0: 370, y1: 589 } }, tolerancePx: 8, mark: 'no record beside it: its mark is UNKNOWN' }),
    'iphone 08 Moon: DRAWN no hero found at the config\'s box | PICTURE x0 86, x1 305, y0 371, y1 589; 219 wide, 218 high | DRAWN MINUS PICTURE not measured | config 86..304 x 370..589, tolerance 8 | the still: no record beside it: its mark is UNKNOWN',
  );
});

test('the tool on a real file: the approved picture read as its own still is 0 on four sides, and its line is the last', () => {
  const done = run('moon', 'iphone', approved(8, 'iphone', 'iPhone'));
  assert.equal(done.status, 0, done.stderr + done.stdout);
  const last = done.stdout.trim().split('\n').at(-1);
  assert.match(last, /^iphone 08 Moon: DRAWN x0 86(?: \(weak\))?, x1 305, y0 371, y1 589(?: \(weak\))?; 219 wide, 218 high \| PICTURE /);
  assert.match(last, /\| DRAWN MINUS PICTURE x0 0(?: \(weak on one\))?, x1 0, y0 0, y1 0(?: \(weak on one\))? \| config 86\.\.304 x 370\.\.589, tolerance 8 \| the still: no record beside it: its mark is UNKNOWN$/);
});

test('a still moved 2 px right and 1 px down (in the frame\'s px) reads +2 and +1 on its firm sides', () => {
  const file = approved(8, 'iphone', 'iPhone');
  const whole = readPng(file);
  const k = config.sizes.iphone.pixelRatio;
  const moved = new Uint8ClampedArray(whole.data.length);
  for (let y = 0; y < whole.height; y += 1) for (let x = 0; x < whole.width; x += 1) {
    const fromX = Math.max(0, x - 2 * k); const fromY = Math.max(0, y - k);
    for (let c = 0; c < 4; c += 1) moved[(y * whole.width + x) * 4 + c] = whole.data[(fromY * whole.width + fromX) * 4 + c];
  }
  const still = join(folder, 'moved.png');
  writePng(still, { width: whole.width, height: whole.height, data: moved });
  // A record beside the still gives its mark.
  writeFileSync(join(folder, 'moved.json'), JSON.stringify({ codeHash: 'ab'.repeat(32), build: { codeHash: 'ab'.repeat(32), commit: '0123456789abcdef', whole: true } }));
  const done = run('8', 'iphone', still);
  assert.equal(done.status, 0, done.stderr + done.stdout);
  const last = done.stdout.trim().split('\n').at(-1);
  assert.match(last, /\| DRAWN MINUS PICTURE x0 \+2(?: \(weak on one\))?, x1 \+2, y0 \+1, y1 \+1(?: \(weak on one\))? \|/, last);
  assert.match(last, /\| the still: code abababababab, commit 01234567$/, last);
});

test('a bad call ends 2 and says why: no such screen, a still that is not the frame\'s size, a layout with no box', () => {
  const none = run('nowhere', 'iphone', approved(8, 'iphone', 'iPhone'));
  assert.equal(none.status, 2);
  assert.match(none.stderr, /nothing matches nowhere iphone/);
  const size = run('moon', 'iphone', approved(8, 'desktop', 'Desktop'));
  assert.equal(size.status, 2);
  assert.match(size.stderr, /is not the iphone frame \(393 by 852\) a whole number of times/);
  const few = run('moon', 'iphone');
  assert.equal(few.status, 2);
  assert.match(few.stderr, /^usage: npm run drawn-box -- <screen> <layout> <still\.png>/);
});
