// `byMotion` of tests/by-motion.mjs, on a page made here: the wait ends on what it is to find, runs out by the
// page's motion and not by the wall, and a page that draws no frame is told as stopped.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { BEATS_PER_BAR, byMotion, CAP_SECONDS, MOVE_MOST_BEATS, ranOut } from './by-motion.mjs';

const BAR_SECONDS = 2; // 120 beats a minute
/** A page whose every look at the clock draws `framesALook` frames of the cap's motion each; `found` holds from frame `at` on. */
function pageOf({ at, framesALook = 1 }) {
  const state = { frames: 0, looks: 0 };
  return {
    state,
    evaluate: async (fn) => {
      if (/framesDrawn/.test(String(fn))) {
        state.frames += framesALook;
        return { bars: (state.frames * CAP_SECONDS) / BAR_SECONDS, frames: state.frames };
      }
      state.looks += 1;
      return state.frames >= at;
    },
  };
}
/** A wall that goes on by `ms` between two looks at the page. */
const wallOf = (ms) => { let t = 0; return { now: () => t, sleep: async () => { t += ms; } }; };

test('the cap and the beats of a bar are the source\'s own numbers', () => {
  assert.equal(CAP_SECONDS, 0.1);
  assert.equal(BEATS_PER_BAR, 4);
});

test('the wait ends on what it is to find, and says the frames and beats it took', async () => {
  const page = pageOf({ at: 20 });
  const wait = await byMotion(page, () => true, null, MOVE_MOST_BEATS, wallOf(2500));
  assert.equal(wait.ok, true);
  assert.equal(wait.stalled, false);
  // Found at frame 20; the first reading of the clock drew frame 1 and one more is drawn by the reading at the end.
  assert.equal(wait.frames, 20);
  assert.ok(Math.abs(wait.beats - 20 * CAP_SECONDS * (BEATS_PER_BAR / BAR_SECONDS)) < 1e-9);
});

test('a wall that runs for hours does not end a wait whose page still draws', async () => {
  const page = pageOf({ at: 60 });
  const wait = await byMotion(page, () => true, null, MOVE_MOST_BEATS, wallOf(600000));
  assert.equal(wait.ok, true);
});

test('the wait runs out by the page\'s motion: more beats than it is given, and never before', async () => {
  const page = pageOf({ at: 1e9 });
  const wait = await byMotion(page, () => true, null, 4, wallOf(1));
  assert.equal(wait.ok, false);
  assert.equal(wait.stalled, false);
  assert.ok(wait.beats > 4 && wait.beats <= 4 + CAP_SECONDS * (BEATS_PER_BAR / BAR_SECONDS) + 1e-9, `${wait.beats} beats`);
  // 4 beats are 2 s, twenty frames of the cap: the wait ends on the frame that went past them.
  assert.equal(wait.frames, 21);
  assert.match(ranOut(wait, 4), /not within 4 beats of the page's motion \(21 frames drawn, 4\.2 beats gone\)/);
});

test('what the last frame brought is not missed: the wait looks once more before it gives up', async () => {
  // Three frames a look: the look after the clock has passed its 4 beats finds what came with those frames.
  const page = pageOf({ at: 21, framesALook: 3 });
  const wait = await byMotion(page, () => true, null, 4, wallOf(1));
  assert.equal(wait.ok, true);
});

test('a page that draws no frame is told as stopped, by the wall', async () => {
  const page = { evaluate: async (fn) => (/framesDrawn/.test(String(fn)) ? { bars: 3, frames: 7 } : false) };
  const wait = await byMotion(page, () => true, null, MOVE_MOST_BEATS, { ...wallOf(1000), stallMs: 5000 });
  assert.deepEqual(wait, { ok: false, beats: 0, frames: 0, stalled: true });
  assert.match(ranOut(wait), /the page drew no frame for 180 s/);
});
