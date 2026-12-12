// The pure part of the live move's tool (tools/lib/live-move.mjs): a still's light, and the middle of a move against its ends.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { TILES, meanLuminance, readMove, readTiles, tileLuminance, tileName } from '../tools/lib/live-move.mjs';

const row = (step, moving, luminance, worldTime = null) => ({ step, moving, luminance, worldTime });

test('live-move: the mean luminance of a picture is of its pixels made linear, not of their bytes', () => {
  assert.equal(meanLuminance(new Uint8Array([0, 0, 0, 255])), 0);
  assert.ok(Math.abs(meanLuminance(new Uint8Array([255, 255, 255, 255])) - 1) < 1e-12);
  // Half black and half white is 0.5; the grey of byte 128 is 0.216.
  assert.ok(Math.abs(meanLuminance(new Uint8Array([0, 0, 0, 255, 255, 255, 255, 255])) - 0.5) < 1e-12);
  assert.equal(meanLuminance(new Uint8Array([128, 128, 128, 255])).toFixed(3), '0.216');
  assert.equal(meanLuminance(new Uint8Array([])), 0);
});

test('live-move: a cross of two pictures lies between its ends and is not outside', () => {
  const rows = [row(0, false, 0.016), row(1, true, 0.02), row(2, true, 0.03), row(3, true, 0.04), row(4, false, 0.041)];
  const read = readMove(rows, 0.02);
  assert.deepEqual(read.outside, []);
  assert.equal(read.steps, 3);
  assert.deepEqual([read.low, read.high], [0.016, 0.041]);
});

test('live-move: the day sky between two nights of Dec 8, 2026 is outside, and its furthest step is named', () => {
  // The frame's light at every second step of partly_cloudy_night to full_moon, as the tool read it at 7:59 AM MT.
  const light = [0.033, 0.041, 0.048, 0.033, 0.070, 0.034, 0.149, 0.157, 0.214, 0.217];
  const rows = [...light.map((l, i) => row(i, i > 0, l)), row(10, false, 0.057)];
  const read = readMove(rows, 0.02);
  assert.deepEqual(read.outside.map((one) => one.step), [6, 7, 8, 9]);
  assert.equal(read.worst.step, 9);
  assert.equal(read.worst.by.toFixed(3), '0.160');
  // The dawn of 0.070 is 0.013 over the lighter end: within 0.02, and outside at 0.01.
  assert.deepEqual(readMove(rows, 0.01).outside.map((one) => one.step), [4, 6, 7, 8, 9]);
});

test('live-move: a middle darker than both ends is outside too', () => {
  const read = readMove([row(0, false, 0.2), row(1, true, 0.05), row(2, false, 0.3)], 0.02);
  assert.equal(read.outside.length, 1);
  assert.equal(read.outside[0].by.toFixed(2), '-0.15');
});

test('live-move: the world\'s times of a move are counted and their span said in days, and not judged', () => {
  const at = (day, hour) => `2026-06-${String(day).padStart(2, '0')}T${String(hour).padStart(2, '0')}:00:00.000Z`;
  // A glide: a new world time at every step, from the evening of the 19th to the night of the 30th.
  const glide = readMove([row(0, false, 0.1, at(19, 4)), row(1, true, 0.1, at(20, 16)), row(2, true, 0.1, at(25, 4)), row(3, false, 0.1, at(30, 4))], 0.02);
  assert.equal(glide.worldTimes, 2);
  assert.equal(glide.worldDays, 11);
  assert.deepEqual(glide.outside, []);
  // A move that holds one world time through all its steps.
  const held = readMove([row(0, false, 0.1, at(19, 4)), row(1, true, 0.1, at(30, 4)), row(2, true, 0.1, at(30, 4)), row(3, false, 0.1, at(30, 4))], 0.02);
  assert.equal(held.worldTimes, 1);
  const untimed = readMove([row(0, false, 0.1), row(1, true, 0.1), row(2, false, 0.1)], 0.02);
  assert.deepEqual([untimed.worldTimes, untimed.worldDays], [null, null]);
});

test('live-move: no move in the list, or no rest on one side of it, is no reading', () => {
  assert.equal(readMove([row(0, false, 0.1), row(1, false, 0.1)], 0.02), null);
  assert.equal(readMove([row(0, true, 0.1), row(1, false, 0.1)], 0.02), null);
  assert.equal(readMove([row(0, false, 0.1), row(1, true, 0.1)], 0.02), null);
});

// THE TILES (the lead's ruling of Dec 8, 2026, 11:25 AM MT). One number a step, the whole frame's light, passes a move in
// which a thing pops or swaps inside a frame whose mean stays between its ends. So each step is read in 8 by 8 tiles: each
// tile against its OWN two ends, and each tile's change from one step to the next against its share of the move.

/** A made still, `width` by `height`, grey: `light(x, y)` of 0 to 1, linear, written as the sRGB byte nearest it. */
function still(width, height, light) {
  const byte = (v) => Math.round(255 * (v <= 0.0031308 ? v * 12.92 : 1.055 * v ** (1 / 2.4) - 0.055));
  const rgba = new Uint8Array(width * height * 4);
  for (let y = 0; y < height; y += 1) for (let x = 0; x < width; x += 1) {
    const i = (y * width + x) * 4; const v = byte(light(x, y));
    rgba[i] = v; rgba[i + 1] = v; rgba[i + 2] = v; rgba[i + 3] = 255;
  }
  return rgba;
}
const W = 64; const H = 40; // tiles of 8 by 5 px
const tileOf = (x, y) => Math.floor(y / 5) * 8 + Math.floor(x / 8);
/** The rows of a made move: a rest, `shares.length` moving steps drawn by `draw(share, x, y)`, a rest. */
function madeMove(shares, draw) {
  const read = (step, moving, share, at) => {
    const rgba = still(W, H, (x, y) => draw(at, x, y));
    return { step, moving, share, luminance: meanLuminance(rgba), tiles: tileLuminance(rgba, W, H) };
  };
  return [read(-1, false, null, 0), read(0, false, null, 0), ...shares.map((share, i) => read(i + 1, true, share, share)), read(shares.length + 1, false, null, 1), read(shares.length + 2, false, null, 1)];
}
const SHARES = [0.1, 0.25, 0.4, 0.5, 0.6, 0.75, 0.9];
/** Two ends: a dim sky that grows lighter to the right, and a lighter one with a bright ball in tile 3 of row 2. */
const endA = (x, y) => 0.05 + 0.1 * (x / W);
const endB = (x, y) => (tileOf(x, y) === 19 ? 0.7 : 0.2 + 0.1 * (y / H));
const cross = (share, x, y) => endA(x, y) + share * (endB(x, y) - endA(x, y));

test('live-move tiles: a still is read in 8 by 8 tiles, every pixel in one tile, each tile the mean light of its own pixels', () => {
  assert.equal(TILES, 8);
  const tiles = tileLuminance(still(W, H, (x, y) => (tileOf(x, y) === 19 ? 1 : 0)), W, H);
  assert.equal(tiles.length, 64);
  assert.deepEqual(tiles.map((v) => Math.round(v * 1000) / 1000), Array.from({ length: 64 }, (_, i) => (i === 19 ? 1 : 0)));
  // A frame that eight does not divide (the iPhone's 393 px): the tiles' pixels still add up to the frame's.
  const w = 393; const h = 85;
  const rgba = still(w, h, (x, y) => ((x * 7 + y * 3) % 10) / 10);
  const uneven = tileLuminance(rgba, w, h);
  const count = (i) => { const col = i % 8; const row = Math.floor(i / 8); const span = (n, size) => Math.ceil(((n + 1) * size) / 8) - Math.ceil((n * size) / 8); return span(col, w) * span(row, h); };
  assert.ok(Math.abs(uneven.reduce((sum, v, i) => sum + v * count(i), 0) / (w * h) - meanLuminance(rgba)) < 1e-9);
  assert.equal(tileName(19), 'tile 4 across, 3 down');
  assert.equal(tileName(0), 'tile 1 across, 1 down');
});

test('live-move tiles: a true cross of two pictures leaves no tile outside its ends and none that pops', () => {
  const rows = madeMove(SHARES, cross);
  const read = readTiles(rows, { over: 0.02, pop: 0.05 });
  assert.equal(read.tiles, 8);
  assert.equal(read.outside.count, 0);
  assert.equal(read.pops.count, 0);
  assert.deepEqual([read.outside.steps, read.pops.steps], [[], []]);
  // Still, its largest change is said: the ball's tile on the last step to the rest, as large as its share of the move and no larger.
  assert.ok(read.pops.worst.by < 0.01, `the largest change over its share is ${read.pops.worst.by}`);
});

test('live-move tiles: a thing that flashes in one tile while another dims passes the whole frame and is named by step and tile', () => {
  // At step 4 a flash of 0.6 in tile 10 and the sky of eight other tiles dimmed by as much in all: the frame's mean does not move.
  const dimmed = new Set([40, 41, 42, 43, 44, 45, 46, 47]);
  const rows = madeMove(SHARES, (share, x, y) => cross(share, x, y) + (share === 0.5 ? (tileOf(x, y) === 10 ? 0.6 : dimmed.has(tileOf(x, y)) ? -0.075 : 0) : 0));
  assert.deepEqual(readMove(rows, 0.02).outside, [], 'the whole frame passes it');
  const read = readTiles(rows, { over: 0.02, pop: 0.05 });
  assert.equal(read.outside.worst.step, 4);
  assert.equal(read.outside.worst.tile, 10);
  assert.equal(read.outside.worst.by.toFixed(2), '0.53'); // 0.6 over its cross of 0.15, whose lighter end is 0.22
  assert.ok(read.outside.steps.includes(4));
  assert.equal(read.pops.worst.step, 4);
  assert.equal(read.pops.worst.from, 3);
  assert.equal(read.pops.worst.tile, 10);
  assert.ok(read.pops.count >= 2, 'the flash on, and off again');
  assert.deepEqual(read.pops.steps, [4, 5]);
});

test("live-move tiles: a hero swapped at the half stays between its ends and is named as a pop, with its change and its share's due", () => {
  // The ball's tile holds the first end until the half and the second after it; the rest of the frame crosses.
  const rows = madeMove(SHARES, (share, x, y) => (tileOf(x, y) === 19 ? (share < 0.5 ? endA(x, y) : endB(x, y)) : cross(share, x, y)));
  const read = readTiles(rows, { over: 0.02, pop: 0.05 });
  assert.equal(read.outside.count, 0, 'never outside its two ends');
  assert.equal(read.pops.count, 1);
  const { step, from, tile, change, due, by } = read.pops.worst;
  assert.deepEqual([step, from, tile], [4, 3, 19]);
  assert.equal(change.toFixed(2), '0.61'); // 0.7 for a sky of 0.09
  assert.equal(due.toFixed(2), '0.06'); // a tenth of the move
  assert.equal(by.toFixed(2), '0.55');
});

test('live-move tiles: what the tiles do at rest is said beside the move, and a list with no move or no tiles is no reading', () => {
  const rows = madeMove(SHARES, cross);
  rows[0].tiles = rows[0].tiles.map((v, i) => (i === 5 ? v + 0.03 : v)); // a cloud drifts at rest before the move
  const read = readTiles(rows, { over: 0.02, pop: 0.05 });
  assert.equal(read.restMost.before.toFixed(2), '0.03');
  assert.equal(read.restMost.after, 0);
  assert.equal(readTiles([rows[0], rows[1]], { over: 0.02, pop: 0.05 }), null);
  assert.equal(readTiles(rows.map(({ tiles, ...row }) => row), { over: 0.02, pop: 0.05 }), null);
});

// THE POP LINE STANDS OVER THE PAGE'S OWN REST (decision D534, Dec 11, 2026). Smoke at rest moves a tile by 0.058 a
// step; in its move single tiles changed by up to 0.086 over their due and the run ended red on the page's own drift.
// The line is `pop` over the largest change of a tile between two steps at rest BEFORE the move, on the same page.
test("live-move tiles: the pop line is --pop over the page's own rest before the move; a tile that changes less than that over its due is no pop", () => {
  const drift = (rows, by) => { rows[0].tiles = rows[0].tiles.map((v, i) => (i === 5 ? v + by : v)); return rows; };
  const bump = (by) => (share, x, y) => cross(share, x, y) + (share === 0.5 && tileOf(x, y) === 40 ? by : 0);
  // At rest the page moves a tile by 0.058; in the move one tile stands 0.086 over its due for a step.
  const smoke = readTiles(drift(madeMove(SHARES, bump(0.086)), 0.058), { over: 1, pop: 0.05 });
  assert.equal(smoke.restMost.before.toFixed(3), '0.058');
  assert.equal(smoke.popLine.toFixed(3), '0.108');
  assert.equal(smoke.pops.count, 0, 'the page\'s own drift is no pop');
  assert.ok(smoke.pops.worst.by > 0.05 && smoke.pops.worst.by < 0.108, `the largest is still named: ${smoke.pops.worst.by}`);
  // The same tile on a page that stands still at rest: the line is --pop alone and it pops (at the step it comes on;
  // the step it goes off is over its due by less where the cross moves the tile the same way).
  const still0 = readTiles(madeMove(SHARES, bump(0.086)), { over: 1, pop: 0.05 });
  assert.equal(still0.popLine, 0.05);
  assert.ok(still0.pops.count >= 1 && still0.pops.steps.includes(4), `steps ${still0.pops.steps}`);
  // And a change well over the rest pops on the drifting page too.
  const hard = readTiles(drift(madeMove(SHARES, bump(0.2)), 0.058), { over: 1, pop: 0.05 });
  assert.ok(hard.pops.count >= 1 && hard.pops.steps.includes(4), `steps ${hard.pops.steps}`);
  // What moves at rest AFTER the move does not loosen the line.
  const after = madeMove(SHARES, bump(0.086)); after[after.length - 1].tiles = after[after.length - 1].tiles.map((v, i) => (i === 5 ? v + 0.058 : v));
  assert.equal(readTiles(after, { over: 1, pop: 0.05 }).popLine, 0.05);
});

// A CUT (the tools' own reading of the first two real moves, Dec 8, 2026: rainbow to sunny changed 56 of its 64 tiles in one
// step at the half, and partly cloudy night to full moon did so at six steps, a strobe of day and night). The count of pops
// alone does not say it: 56 pops may be one step's or seven steps' of eight. So the pops are also said step by step, and a
// step at which half the tiles or more pop at once is named a cut.
test('live-move tiles: a picture cut whole at the half is named a cut, by its step, its share and how many tiles pop at once; one tile swapped is no cut', () => {
  const whole = readTiles(madeMove(SHARES, (share, x, y) => (share < 0.5 ? endA(x, y) : endB(x, y))), { over: 0.02, pop: 0.05 });
  assert.equal(whole.pops.cuts.length, 1);
  const { step, from, share, tiles } = whole.pops.cuts[0];
  assert.deepEqual([step, from, share], [4, 3, 0.5]);
  assert.ok(tiles >= 60 && tiles <= 64, `${tiles} of 64 tiles pop at the cut`);
  assert.deepEqual(whole.pops.byStep, [{ step: 4, from: 3, share: 0.5, tiles }]);
  const one = readTiles(madeMove(SHARES, (share, x, y) => (tileOf(x, y) === 19 ? (share < 0.5 ? endA(x, y) : endB(x, y)) : cross(share, x, y))), { over: 0.02, pop: 0.05 });
  assert.deepEqual(one.pops.cuts, []);
  assert.deepEqual(one.pops.byStep, [{ step: 4, from: 3, share: 0.5, tiles: 1 }]);
  assert.deepEqual(readTiles(madeMove(SHARES, cross), { over: 0.02, pop: 0.05 }).pops, { ...readTiles(madeMove(SHARES, cross), { over: 0.02, pop: 0.05 }).pops, byStep: [], cuts: [] });
});

test('live-move tiles: a picture that flickers between its two ends is a cut at every step it changes', () => {
  // The first end, the second, the first, the second, the first, the second, and it stays: five changes on the way.
  const flicker = readTiles(madeMove(SHARES, (share, x, y) => (share >= 0.9 || [0.25, 0.5, 0.75].includes(share) ? endB(x, y) : endA(x, y))), { over: 0.02, pop: 0.05 });
  assert.deepEqual(flicker.pops.cuts.map((cut) => cut.step), [2, 3, 4, 5, 6]);
  assert.equal(flicker.outside.count, 0, 'never outside its two ends: only the cuts say it');
});
