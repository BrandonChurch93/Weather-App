// node --test tests/tools-week-wall.test.mjs
// The ruler of the week row's icons (tools/week-wall.mjs, tools/lib/week-wall.mjs), asked by the lead (Dec 8, 2026, 1:11 PM MT):
// the seven icons over the plates of Now, the picture's cell and ours read THE SAME WAY, three numbers a cell: the wall's
// width on the left, on the right, and the body's middle colour. In Node on the files, no browser, no lock.
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { mkdtempSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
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
  assert.match(text, /^TODAY: PICTURE wall left 9 px \(215 196 187\), right 2 px \(190 175 173\), middle 141 124 130 \(#8d7c82\); body 169 px wide, rows 1140 to 1150 \| OURS NOT READ: no body stands out of the sea in the cell$/);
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

// THE GUARD, ruled by the lead on Dec 8, 2026, 2:18 PM MT: a side that is not a reading prints NOT READ, never a number,
// by a table of the cell's name and the size (NOT_READ in the library), never by a new rule of brightness.
// The two fixtures: iPhone FRI, a sun. The picture's shell is two bright lines with a dark one between (250..259 on the left,
// 299..310 on the right, by hand at rows 2034 to 2046): the ruler alone says 3 | 9. Ours (tests/fixtures/week-wall-iphone-fri-ours.png,
// the cell cut from the still of tree db66466d, code 05da1701a928) is read on rows that cross the rays: 5 | 10.
const iphoneNow = () => {
  const dir = join(ROOT, 'references', 'approved', 'screens', 'iphone');
  return readPng(join(dir, readdirSync(dir).find((file) => file.startsWith('Weather App - iPhone 01 '))));
};

test('the guard, iPhone FRI of the picture: the ruler alone reads 3 | 9, which no hand reads; the guarded cell holds no number and its line says NOT READ', async () => {
  const { wallOf, cellOf, guardOf, guarded, lineOf } = await lib();
  const alone = wallOf(iphoneNow(), cellOf('iphone', 1, 3), 3);
  assert.deepEqual([alone.left, alone.right], [3, 9], 'what the ruler alone says today: the fixture of the red test');
  const read = guarded(alone, guardOf('iphone', 'FRI', 'picture'));
  assert.equal(read.found, false);
  assert.deepEqual([read.left, read.right, read.middle, read.body], [null, null, null, null]);
  assert.match(read.why, /sun/);
  const line = lineOf('FRI', read, read);
  assert.match(line, /^FRI: PICTURE NOT READ: .*sun.* \| OURS NOT READ: /);
  assert.doesNotMatch(line, /\d+ px/, 'never a number');
});

test('the guard, iPhone FRI of ours: the ruler alone reads 5 | 10 on rows that cross the rays; guarded, NOT READ', async () => {
  const { wallOf, guardOf, guarded, lineOf } = await lib();
  const cut = readPng(join(ROOT, 'tests', 'fixtures', 'week-wall-iphone-fri-ours.png'));
  const alone = wallOf(cut, { x0: 0, x1: cut.width, y0: 0, y1: cut.height }, 3);
  assert.deepEqual([alone.left, alone.right], [5, 10], 'what the ruler alone says today');
  const read = guarded(alone, guardOf('iphone', 'FRI', 'ours'));
  assert.deepEqual([read.found, read.left, read.right], [false, null, null]);
  assert.doesNotMatch(lineOf('FRI', read, read), /\d+ px/);
});

test('the guard\'s table: by the cell\'s name and the size; one side guarded leaves the other and the middle standing', async () => {
  const { guardOf, guarded, lineOf, DAYS } = await lib();
  const sides = (layout, day, whose) => { const g = guardOf(layout, day, whose); return [Boolean(g.left), Boolean(g.right)]; };
  // The clouds with no sun are read on every size, both pictures.
  for (const layout of ['desktop', 'ipad', 'iphone']) for (const day of ['TODAY', 'TUE']) for (const whose of ['picture', 'ours']) assert.deepEqual(sides(layout, day, whose), [false, false], `${layout} ${day} ${whose}`);
  // The storm: no size, neither picture.
  for (const layout of ['desktop', 'ipad', 'iphone']) for (const whose of ['picture', 'ours']) assert.deepEqual(sides(layout, 'MON', whose), [true, true], `${layout} MON ${whose}`);
  // A sun behind a cloud: the sun's side (the right) on every size, both pictures; the cloud's free side stands,
  // but for ours on iPad, where the body's end was read inside the cloud.
  for (const layout of ['desktop', 'ipad', 'iphone']) for (const day of ['SAT', 'WED']) {
    assert.deepEqual(sides(layout, day, 'picture'), [false, true], `${layout} ${day} picture`);
    assert.deepEqual(sides(layout, day, 'ours'), [layout === 'ipad', true], `${layout} ${day} ours`);
  }
  // The suns: on no size, neither picture (named to the lead on Dec 8, 2026, 2:43 PM MT). The rows the ruler reads are
  // the widest, not the ball's middle: the picture's Desktop FRI was read 20 to 46 px under its centre (rows 1201 to
  // 1227 for a centre at 1181) and ours through its centre, so "19 | 20 for 3 | 4" was a ring crossed aslant, where a
  // hand reads from the centre a rim line of about 4.5 px for about 3.
  for (const layout of ['desktop', 'ipad', 'iphone']) for (const day of ['FRI', 'SUN']) for (const whose of ['picture', 'ours']) {
    assert.deepEqual(sides(layout, day, whose), [true, true], `${layout} ${day} ${whose}`);
    assert.match(guardOf(layout, day, whose).left, /a sun: .*centre/, `${layout} ${day} ${whose}`);
  }
  assert.throws(() => guardOf('desktop', 'THU', 'ours'), /no day THU/);
  assert.throws(() => guardOf('watch', 'FRI', 'ours'), /no layout watch/);
  assert.equal(DAYS.length, 7);
  // One side guarded.
  const one = { found: true, why: null, left: 6, right: 21, middle: [141, 124, 130], body: { x0: 991, x1: 1166 }, rows: [1216, 1242], walls: { left: { px: 6, colour: [215, 196, 187], least: 5, most: 7 }, right: { px: 21, colour: [190, 175, 173], least: 3, most: 25 } } };
  const read = guarded(one, guardOf('desktop', 'SAT', 'picture'));
  assert.deepEqual([read.found, read.left, read.right], [true, 6, null]);
  assert.deepEqual(read.middle, [141, 124, 130]);
  assert.equal(read.walls.right.px, null);
  assert.equal(read.walls.right.colour, null);
  assert.match(read.notRead.right, /sun's side/);
  assert.equal(read.notRead.left, null);
  assert.deepEqual(read.body, { x0: 991, x1: null }, 'the body\'s end on the guarded side is no number either');
  assert.match(lineOf('SAT', read, read), /^SAT: PICTURE wall left 6 px \(215 196 187\), right NOT READ \(.*sun's side.*\), middle 141 124 130 \(#8d7c82\); body NOT READ across, rows 1216 to 1242 \| /);
  // No guard: the read is the ruler's own, and a cell the ruler did not find keeps its own word.
  assert.deepEqual(guarded(one, guardOf('desktop', 'TODAY', 'ours')).right, 21);
  const lost = { found: false, why: 'no body stands out of the sea in the cell', left: null, right: null, middle: null, body: null, rows: null, walls: null };
  assert.equal(guarded(lost, guardOf('desktop', 'TODAY', 'ours')).why, 'no body stands out of the sea in the cell');
});

test('the seven cells of a layout, guarded, and their one line: the means are taken over the sides read on both and say over how many', async () => {
  const { cellsOf, totalOf } = await lib();
  const picture = iphoneNow();
  const cells = cellsOf('iphone', picture, picture, 3);
  assert.deepEqual(cells.map((one) => one.day), ['TODAY', 'FRI', 'SAT', 'SUN', 'MON', 'TUE', 'WED']);
  const said = Object.fromEntries(cells.map((one) => [one.day, [one.picture.left, one.picture.right]]));
  assert.deepEqual(said, { TODAY: [5, 6], FRI: [null, null], SAT: [3, null], SUN: [null, null], MON: [null, null], TUE: [4, 6], WED: [4, null] });
  for (const one of cells) assert.deepEqual([one.ours.left, one.ours.right], [one.picture.left, one.picture.right], 'the same picture read twice');
  assert.equal(totalOf('iphone', cells), 'iphone: the wall\'s mean width over the sides read on both, LEFT over 4 cells: PICTURE 4 px, OURS 4 px | RIGHT over 2 cells: PICTURE 6 px, OURS 6 px; NOT READ by the guard or the ruler: 8 of 14 sides of the picture, 8 of 14 of ours');
});

// THE FRAME, ruled by the lead on Dec 8, 2026, 2:31 PM MT: the row's drops are a loop (frame 0 shows one drop under
// TODAY's cloud, frame 600 three), so every sheet names its frame in each cell's label, and so does each line.
// TWO FRAMES, ordered by the lead on Dec 8, 2026, 2:55 PM MT: the camera breathes (kit MOTION 12.10: 2 mm aside, 1 mm in
// height, once a loop of 480 frames), so at frame 600 everything stands the breath's full side, about 6 px of the picture
// on Desktop: what is read ACROSS is read on a still where the side is 0 (frame 240), what is read in HEIGHT on one where
// the height's part is 0 (frame 600), and every line says both frames.
test('the frame of a still is read in its record; a record that names none says UNKNOWN, never 0; every line says the frame for across and the frame for height', async () => {
  const { frameOf, frameWords, framesWords, lineOf } = await lib();
  assert.equal(frameOf({ frame: 600 }), 600);
  assert.equal(frameOf({ frame: 0 }), 0);
  for (const none of [null, undefined, {}, { frame: '600' }, { frame: -1 }, { frame: 1.5 }]) assert.equal(frameOf(none), null, JSON.stringify(none));
  assert.equal(frameWords(600), 'frame 600');
  assert.equal(frameWords(0), 'frame 0');
  assert.equal(frameWords(null), 'frame UNKNOWN');
  assert.equal(framesWords({ across: 240, height: 600 }), 'across frame 240, height frame 600');
  assert.equal(framesWords({ across: null, height: 600 }), 'across frame UNKNOWN, height frame 600');
  const lost = { found: false, why: 'no body stands out of the sea in the cell', left: null, right: null, middle: null, body: null, rows: null, walls: null };
  assert.equal(lineOf('MON', lost, lost, { across: 240, height: 600 }), 'MON: PICTURE NOT READ: no body stands out of the sea in the cell | OURS, across frame 240, height frame 600, NOT READ: no body stands out of the sea in the cell');
  assert.match(lineOf('MON', lost, lost, { across: null, height: null }), / \| OURS, across frame UNKNOWN, height frame UNKNOWN, NOT READ: /);
  assert.match(lineOf('MON', lost, lost), / \| OURS NOT READ: /, 'no frames given: the line as it was');
});

test('the camera\'s breath at a still, by the bars in its record: frame 600 stands its full side and no height, frames 0 and 240 no side and its full height', async () => {
  const { breathOf, notFor } = await lib();
  const near = (a, b) => assert.ok(Math.abs(a - b) < 1e-9, `${a} for ${b}`);
  // A still's record: 240 frames a bar, so frame 600 is 2.5 bars, a quarter of the loop of 2 bars.
  near(breathOf({ frame: 600, motionTime: 2.5 }).side, 1); near(breathOf({ frame: 600, motionTime: 2.5 }).height, 0);
  near(breathOf({ frame: 0, motionTime: 0 }).side, 0); near(breathOf({ frame: 0, motionTime: 0 }).height, 1);
  near(breathOf({ frame: 240, motionTime: 1 }).side, 0); near(breathOf({ frame: 240, motionTime: 1 }).height, -1);
  near(breathOf({ frame: 360, motionTime: 1.5 }).side, -1); near(breathOf({ frame: 360, motionTime: 1.5 }).height, 0);
  for (const none of [null, {}, { frame: 600 }, { motionTime: '2.5' }, { motionTime: -1 }]) assert.equal(breathOf(none), null, JSON.stringify(none));
  // A still serves ACROSS where the side is 0, HEIGHT where the height's part is 0; else the ruler says why, with the frame.
  assert.equal(notFor('across', { frame: 240, motionTime: 1 }), null);
  assert.equal(notFor('across', { frame: 0, motionTime: 0 }), null);
  assert.equal(notFor('height', { frame: 600, motionTime: 2.5 }), null);
  assert.equal(notFor('height', { frame: 360, motionTime: 1.5 }), null);
  assert.match(notFor('across', { frame: 600, motionTime: 2.5 }), /^frame 600 is no frame for ACROSS: the camera's breath stands 1\.00 of its side there/);
  assert.match(notFor('height', { frame: 240, motionTime: 1 }), /^frame 240 is no frame for HEIGHT: the camera's breath stands -1\.00 of its height there/);
  assert.match(notFor('across', { frame: 60, motionTime: 0.25 }), /stands 0\.71 of its side/);
  assert.match(notFor('across', { frame: 300, motionTime: 1.25 }), /stands -0\.71 of its side/);
  assert.match(notFor('across', {}), /^frame UNKNOWN: its record holds no bars, so whether the camera's breath is at rest ACROSS is UNKNOWN/);
  assert.throws(() => notFor('aslant', {}), /across or height/);
});

test('two stills, one read: the walls, the body\'s ends and the middle are the ACROSS still\'s, the rows are the HEIGHT still\'s', async () => {
  const { wallOf, twoOf, lineOf } = await lib();
  const lower = (x, y) => body(9, 2)(x, y - 4);   // the same body 4 px lower: the height still's
  const across = wallOf(made(300, 180, body(9, 2)), CELL, 1);
  const height = wallOf(made(300, 180, lower), CELL, 1);
  const two = twoOf(across, height);
  assert.deepEqual([two.left, two.right], [across.left, across.right]);
  assert.deepEqual(two.body, across.body);
  assert.deepEqual(two.rows, height.rows, 'the rows said are the height still\'s');
  assert.deepEqual(two.rowsAcross, across.rows, 'the rows the walls were read on are kept for the ticks');
  assert.equal(two.rows[0] - across.rows[0], 4);
  // The height still's cell not read: the rows are not a number, the across numbers stand.
  const lost = wallOf(made(300, 180, () => SEA), CELL, 1);
  const half = twoOf(across, lost);
  assert.equal(half.rows, null);
  assert.equal(half.left, 9);
  assert.match(lineOf('TODAY', across, half, { across: 240, height: 600 }), /OURS, across frame 240, height frame 600, wall left 9 px .* body 120 px wide, rows NOT READ \(no body stands out of the sea in the cell\)$/);
  // The across still's cell not read: nothing of it is a number.
  assert.equal(twoOf(lost, height).found, false);
});

test('the tool takes two stills and refuses a still at a frame where the camera\'s breath is not at rest for what it is read for', () => {
  const dir = mkdtempSync(join(tmpdir(), 'week-wall-'));
  const still = (name, frame) => { writeFileSync(join(dir, `${name}.png`), 'not read before the frames are'); writeFileSync(join(dir, `${name}.json`), JSON.stringify({ frame, motionTime: frame / 240, codeHash: 'c0de' })); return join(dir, `${name}.png`); };
  const run = (...args) => spawnSync(process.execPath, [join(ROOT, 'tools', 'week-wall.mjs'), ...args], { encoding: 'utf8' });
  const one = run('desktop', still('a', 240));
  assert.equal(one.status, 2);
  assert.match(one.stderr, /usage: npm run week-wall -- <layout> <across-still\.png> <height-still\.png>/);
  const aside = run('desktop', still('b', 600), still('c', 600));
  assert.equal(aside.status, 2);
  assert.match(aside.stderr, /frame 600 is no frame for ACROSS/);
  const high = run('desktop', still('d', 240), still('e', 240));
  assert.equal(high.status, 2);
  assert.match(high.stderr, /frame 240 is no frame for HEIGHT/);
  rmSync(dir, { recursive: true });
});
