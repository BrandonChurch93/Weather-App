// THE SLICES BY A BUDGET OF TIME (src/world/land/budget.ts; the lead's ruling 3 of Dec 6, 2026, 4:10 PM MT): with a made
// clock, the budget gives the slices done, the floor holds, the share holds.
import { describe, expect, it } from 'vitest';
import { createManualClock } from '../src/core/liveClock';
import { sliceBudget } from '../src/world/land/budget';
import { WARM } from '../src/world/land/settings';

/** A frame `frameMs` after the last, `allowed` slices by count, each slice taking `sliceMs` of the made clock; `left` slices of work in all. */
function frame(clock: ReturnType<typeof createManualClock>, budget: ReturnType<typeof sliceBudget>, frameMs: number, allowed: number, sliceMs: number, left = 1000): ReturnType<ReturnType<typeof sliceBudget>['info']> {
  clock.set(clock.seconds() + frameMs / 1000);
  budget.begin();
  budget.allow(allowed);
  let todo = left;
  const from = clock.seconds();
  budget.spend(() => { clock.set(clock.seconds() + sliceMs / 1000); todo -= 1; return todo === 0; });
  // The clock is set back, so each frame's time here is the one named and no more.
  clock.set(from);
  return budget.info();
}

describe('the land\'s slices by a budget of time', () => {
  it('the settings are the ruling\'s: a tenth of the last frame\'s time, never under 4 ms', () => {
    expect(WARM.budgetShare).toBe(0.1);
    expect(WARM.budgetFloorMs).toBe(4);
    expect(WARM.shownSlices).toBe(2);
    expect(WARM.aheadSlices).toBe(1);
  });

  it('with no clock the count alone rules, as before the budget', () => {
    const budget = sliceBudget(null);
    let done = 0;
    budget.begin(); budget.allow(2); budget.spend(() => { done += 1; return false; });
    expect(done).toBe(2);
    budget.allow(1); budget.spend(() => { done += 1; return false; });
    expect(done).toBe(3);
    budget.spend(() => { done += 1; return false; });
    expect(done).toBe(3);
    budget.begin(); budget.spend(() => { done += 1; return false; });
    expect(done).toBe(3);   // nothing allowed, nothing done
    expect(budget.info().clock).toBe(false);
  });

  it('the floor holds: a fast frame has 4 ms and does no more slices than the count', () => {
    const clock = createManualClock(), budget = sliceBudget(clock);
    // The first frame has no frame before it: the floor.
    expect(frame(clock, budget, 0, 2, 1)).toMatchObject({ frameMs: 0, budgetMs: 4, slices: 2 });
    // 60 frames a second, slices of 1 ms: the two of the count and no third, though 2 ms of the 4 are left.
    expect(frame(clock, budget, 16.7, 2, 1).slices).toBe(2);
    expect(frame(clock, budget, 16.7, 2, 1).budgetMs).toBe(4);
    // Slices of 3 ms: the second is begun at 3 ms, under the 4.
    expect(frame(clock, budget, 16.7, 2, 3).slices).toBe(2);
    // Slices of 5 ms: one, and the second is not begun (5 ms spent of 4).
    expect(frame(clock, budget, 16.7, 2, 5).slices).toBe(1);
    // The work ahead alone: its one slice.
    expect(frame(clock, budget, 16.7, 1, 1).slices).toBe(1);
    // A frame of 40 ms is still at the floor (its tenth is 4 ms).
    expect(frame(clock, budget, 39, 2, 1)).toMatchObject({ budgetMs: 4, slices: 2 });
  });

  it('the share holds: a slow frame has its tenth, whatever the count', () => {
    const clock = createManualClock(), budget = sliceBudget(clock);
    frame(clock, budget, 0, 2, 1);
    // A frame of 100 ms: 10 ms. Slices of 3 ms: begun at 0, 3, 6 and 9 ms, not at 12.
    const slow = frame(clock, budget, 100, 2, 3);
    expect(slow.frameMs).toBeCloseTo(100, 6);
    expect(slow.budgetMs).toBeCloseTo(10, 6);
    expect(slow.slices).toBe(4);
    expect(slow.spentMs).toBeCloseTo(12, 6);
    // Slices of 30 ms on the same frame: one a frame, so the work always ends.
    expect(frame(clock, budget, 100, 2, 30).slices).toBe(1);
    // A frame of 60 ms: 6 ms; slices of 1.5 ms: begun at 0, 1.5, 3 and 4.5 ms, not at 6.
    expect(frame(clock, budget, 60, 2, 1.5).slices).toBe(4);
    // The budget follows the last frame alone: fast again, the floor and the count again.
    expect(frame(clock, budget, 16.7, 2, 1)).toMatchObject({ budgetMs: 4, slices: 2 });
  });

  it('a page that slept is not a slow frame: the frame\'s time is counted to the settings\' most', () => {
    const clock = createManualClock(), budget = sliceBudget(clock);
    frame(clock, budget, 0, 2, 1);
    const woke = frame(clock, budget, 10_000, 2, 7);
    expect(woke.frameMs).toBe(WARM.frameMostMs);
    expect(woke.budgetMs).toBeCloseTo(WARM.budgetShare * WARM.frameMostMs, 6);
    expect(woke.slices).toBe(Math.ceil((WARM.budgetShare * WARM.frameMostMs) / 7));
  });

  it('a machine whose every frame is long has its tenth of each: the second long frame is counted in full', () => {
    const clock = createManualClock(), budget = sliceBudget(clock);
    frame(clock, budget, 0, 2, 1);
    // The first long frame after a short one is a page that slept, for all the budget knows: the settings' most.
    expect(frame(clock, budget, 2840, 2, 7).frameMs).toBe(WARM.frameMostMs);
    // The next as long: its own time, and a tenth of it. Slices of 7 ms: begun until 284 ms are spent.
    const steady = frame(clock, budget, 2840, 2, 7);
    expect(steady.frameMs).toBeCloseTo(2840, 6);
    expect(steady.budgetMs).toBeCloseTo(284, 6);
    expect(steady.slices).toBe(Math.ceil(284 / 7));
    // A longer one after it is counted to the one before it, no further.
    expect(frame(clock, budget, 9000, 2, 7).frameMs).toBeCloseTo(2840, 6);
    // And a short one is its own time: the floor and the count again.
    expect(frame(clock, budget, 16.7, 2, 1)).toMatchObject({ budgetMs: 4, slices: 2 });
    // After the short one a long frame is a page that slept again.
    expect(frame(clock, budget, 9000, 2, 7).frameMs).toBe(WARM.frameMostMs);
  });

  it('frames under the settings\' most are counted as before: each its own time, whatever the frame before it', () => {
    const clock = createManualClock(), budget = sliceBudget(clock);
    frame(clock, budget, 0, 2, 1);
    // A long one after a short one, a short one after a long one, and the most itself: the frame's own time and its tenth.
    for (const ms of [16.7, 200, 60, 249, 16.7, 250, 100]) {
      const one = frame(clock, budget, ms, 2, 1);
      expect(one.frameMs, String(ms)).toBeCloseTo(ms, 6);
      expect(one.budgetMs, String(ms)).toBeCloseTo(Math.max(WARM.budgetFloorMs, WARM.budgetShare * ms), 6);
    }
  });

  it('stops where the work ends', () => {
    const clock = createManualClock(), budget = sliceBudget(clock);
    frame(clock, budget, 0, 2, 1);
    expect(frame(clock, budget, 200, 2, 1, 3).slices).toBe(3);
  });

  it('the work ahead after a frame that showed the land shares that frame\'s budget', () => {
    const clock = createManualClock(), budget = sliceBudget(clock);
    frame(clock, budget, 0, 2, 1);
    clock.set(clock.seconds() + 0.0167);
    budget.begin(); budget.allow(2);
    budget.spend(() => { clock.set(clock.seconds() + 0.001); return false; });
    expect(budget.info().slices).toBe(2);
    // At rest the work ahead is allowed its one more, the 4 ms not yet spent.
    budget.allow(1);
    budget.spend(() => { clock.set(clock.seconds() + 0.001); return false; });
    expect(budget.info().slices).toBe(3);
    // Where the frame's two took the 4 ms, the work ahead does nothing more.
    clock.set(clock.seconds() + 0.0167);
    budget.begin(); budget.allow(2);
    budget.spend(() => { clock.set(clock.seconds() + 0.0021); return false; });
    budget.allow(1);
    budget.spend(() => { clock.set(clock.seconds() + 0.0021); return false; });
    expect(budget.info().slices).toBe(2);
  });

  it('a frame that shows a body not made yet has half the last frame\'s time, and a clockless one is as before', () => {
    expect(WARM.shownShare).toBe(0.5);
    const clock = createManualClock(), budget = sliceBudget(clock);
    const pressed = (frameMs: number, sliceMs: number): ReturnType<typeof budget.info> => {
      clock.set(clock.seconds() + frameMs / 1000);
      budget.begin(); budget.allow(WARM.shownSlices); budget.press(WARM.shownShare);
      const from = clock.seconds();
      budget.spend(() => { clock.set(clock.seconds() + sliceMs / 1000); return false; });
      clock.set(from);
      return budget.info();
    };
    pressed(0, 1);
    // 60 frames a second, slices of 1 ms: 8.35 ms of the 16.7, so nine slices where the count gave two.
    const fast = pressed(16.7, 1);
    expect(fast.budgetMs).toBeCloseTo(8.35, 6);
    expect(fast.slices).toBe(9);
    // A frame of 2.4 s (a machine that draws in software): 250 ms are counted after a short frame, then the whole.
    pressed(2400, 130);
    const slow = pressed(2400, 130);
    expect(slow.budgetMs).toBeCloseTo(1200, 6);
    expect(slow.slices).toBe(10);
    // Pressed with less than it has: nothing changes.
    clock.set(clock.seconds() + 2.4); budget.begin(); budget.press(0.05);
    expect(budget.info().budgetMs).toBeCloseTo(240, 6);
    // No clock: the count rules, pressed or not.
    const plain = sliceBudget(null); let done = 0;
    plain.begin(); plain.allow(2); plain.press(WARM.shownShare); plain.spend(() => { done += 1; return false; });
    expect(done).toBe(2);
  });

  it('on the Map the Storm\'s slab is filled first behind the page; elsewhere the slabs are last', async () => {
    const { warmPlans } = await import('../src/app/warm');
    const registered = ['pipeline', 'sky', 'map-slab', 'rain', 'storm-slab', 'tower'];
    const onMap = warmPlans(registered, ['pipeline', 'sky', 'map-slab'], 'live').after.map((item) => item.part);
    expect(onMap).toEqual(['storm-slab', 'rain', 'tower']);
    const onNow = warmPlans(registered, ['pipeline', 'sky'], 'live').after.map((item) => item.part);
    expect(onNow).toEqual(['rain', 'tower', 'map-slab', 'storm-slab']);
  });
});
