// The framing tool's finder of a hero's sides (tools/lib/framing-count.mjs, run by tools/framing.mjs in a page and here in
// Node on the picture's own file: no browser, no lock).
//
// THE FAULT (the lead's ruling of Dec 8, 2026, 11:25 AM MT, on the tools' own finding): each end of a loud stretch was put on
// the STEEPEST step of the picture within the blur's width. A glass ball has a wall: sky, the ball's own side, a few px of wall,
// then the wall's inner edge, which is the stronger step of the two. So the finder read the wall's inner edge as the ball's:
// on approved iPhone 08 the Moon's top at 375, where the ball's own top is 370.5 (sky to 370, the wall dark from 371 to 374,
// bright from 375), and it called that side firm.
//
// The four edges of approved iPhone 08's ball are the lead's, read on a 4x crop with ticks (86, 304, 370.5, 588.9; Dec 8, 2026,
// 10:47 AM MT), and the config's box and the kit's (kit/spec/MOTION.md: "ball 86 to 304 by 370 to 589").
import assert from 'node:assert/strict';
import { mkdtempSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { test } from 'node:test';
import { deflateSync } from 'node:zlib';
import { ROOT, readJson } from '../tools/lib/facts.mjs';
import { countPixels, setOf } from '../tools/lib/framing-count.mjs';
import { readPng, shrink } from '../tools/lib/png.mjs';

const config = readJson('config/showcase.json');
const set = setOf(config.framing.horizonPx);
const WORD = { desktop: 'Desktop', ipad: 'iPad', iphone: 'iPhone' };

/** The approved picture of a screen on a layout, at the reference frame's size in CSS px. */
function approved(n, layout) {
  const folder = join(ROOT, 'references', 'approved', 'screens', layout);
  const name = readdirSync(folder).find((file) => file.startsWith(`Weather App - ${WORD[layout]} ${String(n).padStart(2, '0')} `));
  return shrink(readPng(join(folder, name)), config.sizes[layout].pixelRatio);
}

/** A made picture: `light(x, y)` of 255 for every pixel, grey. */
function made(width, height, light) {
  const data = new Uint8ClampedArray(width * height * 4);
  for (let y = 0; y < height; y += 1) for (let x = 0; x < width; x += 1) {
    const i = (y * width + x) * 4; const v = light(x, y);
    data[i] = v; data[i + 1] = v; data[i + 2] = v; data[i + 3] = 255;
  }
  return { width, height, data };
}

/** A ball of glass on a smooth sky: its own side a small step up from the sky, a wall of `wall` px, and inside it a larger step down. */
const BALL = { cx: 150, cy: 150, r: 80, wall: 5 };
const ball = (x, y, extra = () => null) => {
  const d = Math.hypot(x + 0.5 - BALL.cx, y + 0.5 - BALL.cy);
  if (d <= BALL.r - BALL.wall) return 40 + ((x * 7 + y * 13) % 5); // the glass, a little alive
  if (d <= BALL.r) return 170; // the wall: its step from the sky under half its step to the glass, as on the approved Moon
  return extra(x, y) ?? 110 + Math.round(y / 30); // the sky, smooth along a row
};
const BALL_BOX = { x0: BALL.cx - BALL.r, x1: BALL.cx + BALL.r, y0: BALL.cy - BALL.r, y1: BALL.cy + BALL.r };
const sides = (counted) => Object.fromEntries(['x0', 'x1', 'y0', 'y1'].map((side) => [side, counted.box[side].at]));
const near = (found, want, px, what) => {
  for (const side of ['x0', 'x1', 'y0', 'y1']) assert.ok(found[side] !== null && Math.abs(found[side] - want[side]) <= px, `${what}: ${side} is counted ${found[side]}, the ball's own is ${want[side]} (within ${px} px); all four: ${JSON.stringify(found)}`);
};

test("approved iPhone 08: the Moon's box is the ball's own outline on all four sides (86, 304, 370.5, 588.9), not the wall's inner edge", () => {
  const picture = approved(8, 'iphone');
  assert.deepEqual([picture.width, picture.height], [393, 852]);
  const counted = countPixels({ ...picture, seed: null, box: config.camera.screens.moon.iphone.box, set });
  near(sides(counted), { x0: 86, x1: 304, y0: 370.5, y1: 588.9 }, 1, 'approved iPhone 08');
});

// The made ball's left and right only. Its wall is lit evenly, so its top and foot have no step along their own rows and are
// found by what the glass shows inside (the tool's own words of a flat top or foot): 75 and 225 for 70 and 230. That limit
// stands, and is not this test's.
const leftAndRight = (counted, what) => {
  for (const side of ['x0', 'x1']) {
    assert.ok(Math.abs(counted.box[side].at - BALL_BOX[side]) <= 1, `${what}: ${side} is counted ${counted.box[side].at}, the ball's own is ${BALL_BOX[side]} (within 1 px)`);
    assert.equal(counted.box[side].why, 'firm', `${what}: ${side} is ${counted.box[side].why}`);
  }
};

test("a made ball with a wall: its left and right are put on the ball's own edge, where the sky ends, though the wall's inner edge is the steeper step", () => {
  leftAndRight(countPixels({ ...made(300, 300, (x, y) => ball(x, y)), seed: null, box: BALL_BOX, set }), 'the made ball');
});

test('a few stars in the sky beside the ball set no side of it', () => {
  const stars = [[62, 150], [58, 121], [241, 170], [64, 180], [238, 131]];
  leftAndRight(countPixels({ ...made(300, 300, (x, y) => ball(x, y, (sx, sy) => (stars.some(([a, b]) => a === sx && b === sy) ? 240 : null))), seed: null, box: BALL_BOX, set }), 'the made ball among stars');
});

test('a soft edge with no step of its own is still put on its steepest place, as before', () => {
  // A hero with no wall and a soft side: the light climbs 8 of 255 a px over 12 px, 16 a px at its middle.
  const ramp = (d) => (d <= 0 ? 0 : d >= 12 ? 104 : d === 6 ? 56 : d < 6 ? d * 8 : 56 + (d - 6) * 8);
  const picture = made(300, 200, (x, y) => {
    const inside = Math.min(x - 88, 211 - x);
    if (y < 40 || y >= 160) return 100;
    return 100 + ramp(inside) + (inside >= 12 ? (x * 7 + y * 13) % 5 : 0);
  });
  const counted = countPixels({ ...picture, seed: null, box: { x0: 94, x1: 206, y0: 40, y1: 160 }, set });
  const found = sides(counted);
  assert.ok(Math.abs(found.x0 - 94) <= 1 && Math.abs(found.x1 - 206) <= 1, `the soft sides are counted ${found.x0} and ${found.x1}; their steepest places are 94 and 206`);
});

test('the PNG reader gives the pixels a file holds, whatever filter each row was written with; a picture is made smaller by the mean of its own pixels', () => {
  const width = 7; const height = 5;
  const pixels = Array.from({ length: height }, (_, y) => Array.from({ length: width * 3 }, (_, i) => (y * 37 + i * 53 + (i % 3) * 91) % 256));
  const paeth = (a, b, c) => { const p = a + b - c; const pa = Math.abs(p - a); const pb = Math.abs(p - b); const pc = Math.abs(p - c); return pa <= pb && pa <= pc ? a : pb <= pc ? b : c; };
  const rows = pixels.map((row, y) => {
    const up = y ? pixels[y - 1] : new Array(width * 3).fill(0);
    const filter = y % 5; // every one of the five, once
    return [filter, ...row.map((v, i) => {
      const left = i >= 3 ? row[i - 3] : 0; const corner = i >= 3 ? up[i - 3] : 0;
      return (v - [0, left, up[i], (left + up[i]) >> 1, paeth(left, up[i], corner)][filter]) & 255;
    })];
  });
  const crcTable = Array.from({ length: 256 }, (_, n) => { let c = n; for (let k = 0; k < 8; k += 1) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1; return c >>> 0; });
  const chunk = (type, body) => {
    const out = Buffer.alloc(body.length + 12);
    out.writeUInt32BE(body.length, 0); out.write(type, 4, 'ascii'); body.copy(out, 8);
    let crc = 0xffffffff; for (const byte of out.subarray(4, 8 + body.length)) crc = crcTable[(crc ^ byte) & 255] ^ (crc >>> 8);
    out.writeUInt32BE((crc ^ 0xffffffff) >>> 0, 8 + body.length);
    return out;
  };
  const head = Buffer.alloc(13); head.writeUInt32BE(width, 0); head.writeUInt32BE(height, 4); head[8] = 8; head[9] = 2;
  const packed = deflateSync(Buffer.from(rows.flat()));
  const file = join(mkdtempSync(join(tmpdir(), 'png-')), 'made.png');
  // The picture's data in two IDAT chunks, as a long file's is.
  writeFileSync(file, Buffer.concat([Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]), chunk('IHDR', head), chunk('IDAT', packed.subarray(0, 9)), chunk('IDAT', packed.subarray(9)), chunk('IEND', Buffer.alloc(0))]));
  const read = readPng(file);
  assert.deepEqual([read.width, read.height], [width, height]);
  for (let y = 0; y < height; y += 1) for (let x = 0; x < width; x += 1) {
    assert.deepEqual([...read.data.subarray((y * width + x) * 4, (y * width + x) * 4 + 4)], [...pixels[y].slice(x * 3, x * 3 + 3), 255], `pixel ${x}, ${y} (row written with filter ${y % 5})`);
  }
  const small = shrink({ width: 4, height: 2, data: Uint8ClampedArray.from([10, 0, 0, 255, 20, 0, 0, 255, 100, 8, 0, 255, 100, 8, 0, 255, 30, 0, 0, 255, 40, 0, 0, 255, 100, 8, 0, 255, 104, 8, 0, 255]) }, 2);
  assert.deepEqual([small.width, small.height, ...small.data], [2, 1, 25, 0, 0, 255, 101, 8, 0, 255]);
  assert.throws(() => shrink({ width: 5, height: 2, data: new Uint8ClampedArray(40) }, 2), /whole pixels/);
  assert.throws(() => readPng(join(ROOT, 'package.json')), /not a PNG/);
});
