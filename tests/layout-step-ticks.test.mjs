// The judging of a step's ticks (tests/layout-step-ticks.mjs), on traces written out by hand; no browser.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { heldByEarlyRead, walkFrames } from './layout-step-ticks.mjs';

const rest = (frames, count = 1) => Array.from({ length: count }, () => ({ walking: false, frames }));
const walk = (frames, count) => Array.from({ length: count }, () => ({ walking: true, frames }));

// The whole run of Dec 8, 2026, 9:08 PM MT, iPhone to iPad, as its own line printed it: 144 at the early read; the three
// ticks before the walk's first counted 144, 145, 145; the 64 ticks of the walk 145. The size arrived after those three.
const RUN = { ticks: [...rest(144), ...rest(145, 2), ...walk(145, 64), ...rest(146, 3)], early: 144, sized: [{ frames: 145, ticks: 3 }] };

test('a frame the page at rest drew before the size arrived is not a frame of the walk', () => {
  const read = walkFrames(RUN.ticks, RUN.early, RUN.sized);
  assert.equal(read.held, true);
  assert.equal(read.atStep, 145);
  assert.equal(read.atRest, 1);
  assert.equal(read.walked.length, 64);
  assert.deepEqual(read.lead.map((tick) => tick.frames), [144, 145, 145]);
});

test('the rule before took that frame for one of the walk', () => {
  assert.equal(heldByEarlyRead(RUN.ticks, RUN.early), false);
});

test('a step with no tick between the read and the walk reads as it did', () => {
  const read = walkFrames([...walk(86, 61), ...rest(87, 2)], 86, [{ frames: 86, ticks: 0 }]);
  assert.deepEqual([read.held, read.atStep, read.atRest, read.lead.length], [true, 86, 0, 0]);
  assert.equal(heldByEarlyRead([...walk(86, 61), ...rest(87, 2)], 86), true);
});

test('one frame drawn on any tick of the walk is red', () => {
  for (const at of [0, 1, 31, 63]) {
    const ticks = [...rest(144), ...rest(145, 2), ...walk(145, 64)].map((tick, i) => (i >= 3 + at ? { ...tick, frames: 146 } : tick));
    assert.equal(walkFrames(ticks, 144, [{ frames: 145, ticks: 3 }]).held, false, `a frame at tick ${at} of the walk`);
  }
});

test('a frame drawn after the size arrived and before the walk\'s first tick is red', () => {
  // The size arrives with 144 drawn, before any tick; a frame is drawn; the walk's ticks all count 145.
  const read = walkFrames([...walk(145, 64)], 144, [{ frames: 144, ticks: 0 }]);
  assert.deepEqual([read.held, read.atStep, read.atRest], [false, 144, 0]);
});

test('a step whose size was never seen to arrive is red', () => {
  const read = walkFrames([...walk(144, 64)], 144, []);
  assert.deepEqual([read.held, read.atStep, read.atRest], [false, null, null]);
});

test('of two arrivals, the one the walk began in counts: the last no later than the walk\'s first tick', () => {
  // A first size that steps no layout (the page draws on at rest), then the one that does; a third inside the walk.
  const ticks = [...rest(144), ...rest(145, 2), ...walk(145, 10)];
  const sized = [{ frames: 144, ticks: 0 }, { frames: 145, ticks: 3 }, { frames: 145, ticks: 8 }];
  assert.deepEqual([walkFrames(ticks, 144, sized).held, walkFrames(ticks, 144, sized).atStep], [true, 145]);
  // The same with a frame drawn inside the walk, after the third: red by the second's count.
  const drawn = ticks.map((tick, i) => (i >= 10 ? { ...tick, frames: 146 } : tick));
  assert.equal(walkFrames(drawn, 144, [...sized.slice(0, 2), { frames: 146, ticks: 11 }]).held, false);
});
