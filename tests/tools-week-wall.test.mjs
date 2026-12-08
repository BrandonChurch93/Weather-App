// node --test tests/tools-week-wall.test.mjs
// The ruler of the week row's icons (tools/week-wall.mjs, tools/lib/week-wall.mjs), asked by the lead (Dec 8, 2026, 1:11 PM MT):
// the seven icons over the plates of Now, the picture's cell and ours read THE SAME WAY, three numbers a cell: the wall's
// width on the left, on the right, and the body's middle colour. In Node on the files, no browser, no lock.
import assert from 'node:assert/strict';
import { readdirSync } from 'node:fs';
import { join } from 'node:path';
import { test } from 'node:test';
import { ROOT } from '../tools/lib/facts.mjs';
import { readPng } from '../tools/lib/png.mjs';

const lib = () => import(join(ROOT, 'tools', 'lib', 'week-wall.mjs'));

/** A made picture: `colour(x, y)` gives [r, g, b]. */
function made(width, height, colour) {
  const data = new Uint8ClampedArray(width * height * 4);
  for (let y = 0; y < height; y += 1) for (let x = 0; x < width; x += 1) {
    const i = (y * width + x) * 4; const [r, g, b] = colour(x, y);
    data[i] = r; data[i + 1] = g; data[i + 2] = b; data[i + 3] = 255;
  }
  return { width, height, data };
}

const SEA = [95, 70, 82]; const BODY = [140, 125, 130]; const CREAM = [230, 214, 200]; const RAY = [240, 200, 150];
// A body of glass 120 px wide and 60 high in a cell 300 by 180: a wall of `left` px on its left and `right` on its right,
// and, where `rays`, two thin spikes of 60 px standing out of its sides at its middle row (a sun's).
const body = (left, right, rays = false) => (x, y) => {
  const inBody = x >= 90 && x < 210 && y >= 50 && y < 110;
  if (inBody) return x < 90 + left || x >= 210 - right ? CREAM : BODY;
  if (rays && Math.abs(y - 80) <= 3 - Math.floor(Math.min(Math.abs(x - 90), Math.abs(x - 209)) / 20) && (x >= 30 && x < 90 || x >= 210 && x < 270)) return RAY;
  return [SEA[0] + (y % 3), SEA[1], SEA[2] + (x % 2)];
};
const CELL = { x0: 0, x1: 300, y0: 0, y1: 180 };

test('a made body: the wall is counted on each side from the body\'s own outline to its inner face, the last hard step, and the middle colour is the body\'s', async () => {
  const { wallOf } = await lib();
  const read = wallOf(made(300, 180, body(9, 2)), CELL, 1);
  assert.equal(read.found, true, read.why);
  assert.deepEqual([read.left, read.right], [9, 2]);
  assert.deepEqual(read.middle, BODY);
  assert.deepEqual([read.body.x0, read.body.x1], [90, 210]);
});

test('a body with no wall reads 0 and 0; a wall on one side only is not shared with the other', async () => {
  const { wallOf } = await lib();
  const none = wallOf(made(300, 180, body(0, 0)), CELL, 1);
  assert.deepEqual([none.found, none.left, none.right], [true, 0, 0]);
  const one = wallOf(made(300, 180, body(17, 0)), CELL, 1);
  assert.deepEqual([one.left, one.right], [17, 0]);
});

test('the thin rays of a sun at the body\'s middle row are not its sides: the row is read where the body is thick', async () => {
  const { wallOf } = await lib();
  const read = wallOf(made(300, 180, body(9, 2, true)), CELL, 1);
  assert.deepEqual([read.body.x0, read.body.x1], [90, 210]);
  assert.deepEqual([read.left, read.right], [9, 2]);
});

test('a cell with nothing in it says so and gives no number', async () => {
  const { wallOf } = await lib();
  const read = wallOf(made(300, 180, () => SEA), CELL, 1);
  assert.equal(read.found, false);
  assert.equal(read.left, null);
  assert.match(read.why, /no body/);
});

test('the seven cells of a layout are the kit\'s: Desktop first centre 212, 163.9 apart, over the row 643; in the picture\'s own px', async () => {
  const { cellOf, DAYS } = await lib();
  assert.deepEqual(DAYS, ['TODAY', 'FRI', 'SAT', 'SUN', 'MON', 'TUE', 'WED']);
  const first = cellOf('desktop', 0, 2); const last = cellOf('desktop', 6, 2);
  assert.equal(Math.round((first.x0 + first.x1) / 2), 424);
  assert.equal(Math.round((last.x0 + last.x1) / 2), Math.round((212 + 6 * 163.9) * 2));
  assert.ok(first.y1 < 643 * 2 && first.y0 < first.y1, 'the cell ends over the plates\' row');
  assert.equal(cellOf('iphone', 0, 3).x0, Math.round((40 - 53.6 / 2) * 3));
});

test('approved Desktop 01, TODAY: the cloud is found, its two walls are what a hand reads on its rows, its middle a warm grey', async () => {
  const { wallOf, cellOf } = await lib();
  const dir = join(ROOT, 'references', 'approved', 'screens', 'desktop');
  const picture = readPng(join(dir, readdirSync(dir).find((file) => file.startsWith('Weather App - Desktop 01 '))));
  const read = wallOf(picture, cellOf('desktop', 0, 2), 2);
  assert.equal(read.found, true, read.why);
  const wide = read.body.x1 - read.body.x0;
  assert.ok(wide > 150 && wide < 200, `the cloud is ${wide} px wide in the picture's own px (about 180 by eye)`);
  // By hand at row 1171 of the picture: on the left the sea to 330, cream 331 to 337 and paler to 341 (7 to 11 px); on the
  // right the wall 503 to 512 (10 px), the sea from 513.
  assert.ok(read.left >= 6 && read.left <= 12, `left ${read.left}`);
  assert.ok(read.right >= 8 && read.right <= 12, `right ${read.right}`);
  assert.ok(Math.abs(read.body.x0 - 331) <= 2 && Math.abs(read.body.x1 - 513) <= 2, `the body is read ${read.body.x0} to ${read.body.x1}`);
  for (let c = 0; c < 3; c += 1) assert.ok(Math.abs(read.middle[c] - [150, 130, 133][c]) <= 20, `the middle is ${read.middle}`);
});

test('the line of a cell says the three numbers of the picture and of ours, and a cell not found says why', async () => {
  const { lineOf } = await lib();
  const one = { found: true, left: 9, right: 2, middle: [141, 124, 130], body: { x0: 335, x1: 504 }, rows: [1140, 1150], walls: { left: { px: 9, colour: [215, 196, 187] }, right: { px: 2, colour: [190, 175, 173] } } };
  const text = lineOf('TODAY', one, { found: false, left: null, right: null, middle: null, why: 'no body stands out of the sea in the cell' });
  assert.match(text, /^TODAY: PICTURE wall left 9 px \(215 196 187\), right 2 px \(190 175 173\), middle 141 124 130 \(#8d7c82\); body 169 px wide, rows 1140 to 1150 \| OURS not read: no body stands out of the sea in the cell$/);
});

// THE MEND of Dec 8, 2026, 1:29 PM MT. Our own cloud was misread on its right: inside its rim the body's shade is as dark
// as the sea (52 48 68 against 51 47 66 on Desktop TODAY, row 1178), so the body ended before the rim and the rim, 9 px
// of grey-blue between two hard edges, was never reached.
test('a body whose shade inside its rim is the sea\'s own colour is read to its rim: the wall is found on that side too', async () => {
  const { wallOf } = await lib();
  const shaded = (x, y) => {
    const inBody = x >= 90 && x < 210 && y >= 50 && y < 110;
    if (!inBody) return [SEA[0] + (y % 3), SEA[1], SEA[2] + (x % 2)];
    if (x < 96 || x >= 201) return CREAM;
    return x >= 181 ? SEA : BODY;
  };
  const read = wallOf(made(300, 180, shaded), CELL, 1);
  assert.equal(read.found, true, read.why);
  assert.deepEqual([read.body.x0, read.body.x1], [90, 210]);
  assert.deepEqual([read.left, read.right], [6, 9]);
});

test('what crosses the cell\'s edge is no icon: a band from the cell\'s left edge, wider than the body, is not read; the body under it is', async () => {
  const { wallOf } = await lib();
  const banded = (x, y) => (y >= 4 && y < 42 && x >= 10 && x < 150 ? RAY : body(9, 2)(x, y));
  const read = wallOf(made(300, 180, banded), CELL, 1);
  assert.equal(read.found, true, read.why);
  assert.deepEqual([read.body.x0, read.body.x1], [90, 210]);
  assert.deepEqual([read.left, read.right], [9, 2]);
});

test('the rows read are the middle of the body\'s belly, not its first widest row: a wall that differs along the outline is read at the same place on both pictures', async () => {
  const { wallOf } = await lib();
  const read = wallOf(made(300, 180, body(9, 2)), CELL, 1);
  assert.equal(Math.round((read.rows[0] + read.rows[1]) / 2), 80, `rows ${read.rows}`);
  assert.ok(read.rows[1] - read.rows[0] >= 20, `rows ${read.rows}: a band of 4% of the cell's width each way`);
});
