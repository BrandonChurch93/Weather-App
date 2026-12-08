// A page opened at the Map holds its opening until the scene in view is whole (src/app/hold.ts; fault 128 B, the lead's order of Dec 6, 2026, 1:32 PM MT).
import { describe, expect, it } from 'vitest';
import { createHeldClock, createOpeningHold, holdsAtFrame, liveAdvance, type HoldTick } from '../src/app/hold';
import { LIVE_FRAME_CAP_SECONDS } from '../src/motion/settings';
import { HOLD_MOST_BEATS } from '../src/app/settings';

/**
 * A page's ticks as src/app/main.tsx runs them, at the wall's seconds `ticks`. The opening is the page's own time:
 * it is blue until `turnAt` (no land in the frame), brings the land in from then, and ends at `endsAt`. The land's
 * file comes at the wall's second `fileAt`. `shown`: the page's time of each picture left on the screen, and whether
 * it held the land's place without the land.
 */
function page(options: { limit: number; turnAt: number; endsAt: number; fileAt: number; ticks: readonly number[]; off?: boolean; tapAt?: number; capped?: boolean }) {
  let wall = 0;
  const clock = createHeldClock({ seconds: () => wall }, options.capped ? liveAdvance : undefined);
  const hold = createOpeningHold(options.limit, () => wall, options.off ?? false);
  const shown: { at: number; wall: number; bare: boolean }[] = [];
  let unseen = false;
  let shownAt: number | null = null;
  let tapped = false;
  const frameAt = (at: number) => ({ at, land: at > options.turnAt, opening: at < options.endsAt });
  const lacking = (frame: { land: boolean }) => (frame.land && wall < options.fileAt ? ['map-slab'] : []);
  for (const now of ticks(options.ticks)) {
    wall = now;
    if (options.tapAt !== undefined && !tapped && wall >= options.tapAt) {
      tapped = true;
      if (hold.held()) { hold.end(); clock.release(); unseen = false; }
    }
    if (hold.held()) {
      if (hold.waits(wall >= options.fileAt)) continue;
      clock.release();
      unseen = false;
    }
    clock.frame();
    const at = clock.seconds();
    let frame = frameAt(at);
    if (hold.watching() && hold.drew(lacking(frame), frame.opening)) {
      if (shownAt === null) { clock.hold(at); unseen = true; }
      else {
        clock.hold(shownAt);
        frame = frameAt(clock.seconds());
        if (lacking(frame).length > 0) { hold.end(); clock.release(); }
      }
      if (hold.held()) continue;
    }
    shownAt = at;
    if (!unseen) shown.push({ at, wall, bare: lacking(frame).length > 0 });
  }
  return { shown, read: hold.read(), behind: clock.behindSeconds() };
}
function* ticks(all: readonly number[]) { yield* all; }
const every = (seconds: number, count: number) => Array.from({ length: count }, (_, i) => Math.round(i * seconds * 1e6) / 1e6);

describe('the clock that can stand still', () => {
  it('runs with the clock under it, stands where it is held, and goes on from there', () => {
    let wall = 0;
    const clock = createHeldClock({ seconds: () => wall });
    wall = 2;
    expect(clock.seconds()).toBe(2);
    clock.hold(1.5);
    wall = 5;
    expect(clock.seconds()).toBe(1.5);
    expect(clock.behindSeconds()).toBe(3.5);
    clock.release();
    expect(clock.seconds()).toBe(1.5);
    wall = 6;
    expect(clock.seconds()).toBe(2.5);
    expect(clock.behindSeconds()).toBe(3.5);
    clock.release();
    expect(clock.seconds()).toBe(2.5);
  });
});

describe('motion time live: by the time between two frames, and by no more than the cap (fault 139; MOTION 2.1)', () => {
  const CAP = LIVE_FRAME_CAP_SECONDS;
  it('a frame 3 s late moves motion by the cap, and a frame in time by its own time', () => {
    let wall = 10;
    const clock = createHeldClock({ seconds: () => wall }, liveAdvance);
    clock.frame();
    expect(clock.seconds()).toBe(10);
    wall = 13;
    clock.frame();
    expect(clock.seconds()).toBeCloseTo(10 + CAP, 9);
    wall = 13.016;
    clock.frame();
    expect(clock.seconds()).toBeCloseTo(10 + CAP + 0.016, 9);
    // What the cap took is what the clock runs behind the wall.
    expect(clock.behindSeconds()).toBeCloseTo(3 - CAP, 9);
  });
  it('stands between two frames: every read of one frame is the same time', () => {
    let wall = 0;
    const clock = createHeldClock({ seconds: () => wall }, liveAdvance);
    clock.frame();
    wall = 0.05;
    clock.frame();
    const at = clock.seconds();
    wall = 2;
    expect(clock.seconds()).toBe(at);
  });
  it('fails if one live frame moves motion by more than the cap, whatever the wall did between', () => {
    let wall = 0;
    const clock = createHeldClock({ seconds: () => wall }, liveAdvance);
    clock.frame();
    let before = clock.seconds();
    for (const gap of [0.004, 0.016, 0.09, 0.1, 0.11, 0.5, 2, 6, 600, 86400]) {
      wall += gap;
      clock.frame();
      const step = clock.seconds() - before;
      expect(step).toBeGreaterThanOrEqual(0);
      expect(step).toBeLessThanOrEqual(CAP + 1e-9);
      expect(step).toBeCloseTo(Math.min(gap, CAP), 9);
      before = clock.seconds();
    }
  });
  it('never goes back when the wall does', () => {
    let wall = 5;
    const clock = createHeldClock({ seconds: () => wall }, liveAdvance);
    clock.frame();
    wall = 4;
    clock.frame();
    expect(clock.seconds()).toBe(5);
  });
  it('goes back only by the hold\'s one step to the picture before, stands there, and goes on from where it stood', () => {
    let wall = 0;
    const clock = createHeldClock({ seconds: () => wall }, liveAdvance);
    clock.frame();
    wall = 0.05;
    clock.frame();
    const before = clock.seconds();
    wall = 4;
    clock.frame();
    expect(clock.seconds()).toBeCloseTo(before + CAP, 9);
    clock.hold(before);
    wall = 9;
    clock.frame();
    expect(clock.seconds()).toBe(before);
    clock.release();
    expect(clock.seconds()).toBe(before);
    // The first frame after the hold: by the time since the hold ended, capped. The seconds held are not made up.
    wall = 9.03;
    clock.frame();
    expect(clock.seconds()).toBeCloseTo(before + 0.03, 9);
    wall = 20;
    clock.frame();
    expect(clock.seconds()).toBeCloseTo(before + 0.03 + CAP, 9);
  });
  it('is the clock under it, read as it is asked, where no advance is given (a page whose time a check steps)', () => {
    let wall = 0;
    const clock = createHeldClock({ seconds: () => wall });
    for (const at of [0, 0.25, 1.5, 3, 600]) {
      wall = at;
      clock.frame();
      expect(clock.seconds()).toBe(at);
      expect(clock.behindSeconds()).toBe(0);
    }
  });
  it('holds the opening as before under the cap: the frame that lacks the land is not shown, and no frame moves by more than the cap', () => {
    // A slow card: a frame every 2 s of the wall. The land comes in after 1 s of the page's own time; its file comes at the wall's 40 s.
    const run = page({ limit: 4, turnAt: 1, endsAt: 8, fileAt: 40, ticks: every(2, 60), capped: true });
    const times = run.shown.map((one) => one.at);
    for (let i = 1; i < times.length; i += 1) expect(times[i]! - times[i - 1]!).toBeLessThanOrEqual(CAP + 1e-9);
    expect(run.read).toMatchObject({ ranOut: true, lacking: ['map-slab'] });
    // No picture without the land before the hold ran out.
    const bare = run.shown.filter((one) => one.bare);
    expect(bare.length).toBeGreaterThan(0);
    expect(Math.min(...bare.map((one) => one.wall))).toBeGreaterThanOrEqual(run.shown.find((one) => one.at >= 1 - 1e-9)!.wall + 4);
  });
});

describe('the hold of the opening', () => {
  it('never holds a page whose frames lack nothing, and stops looking once the opening has ended whole', () => {
    const run = page({ limit: 4, turnAt: 1, endsAt: 8, fileAt: 0, ticks: every(0.5, 20) });
    expect(run.shown.length).toBe(20);
    expect(run.shown.some((one) => one.bare)).toBe(false);
    expect(run.read).toMatchObject({ held: false, heldSeconds: 0, ticks: 0, ranOut: false, lacking: [] });
    expect(run.behind).toBe(0);
    // Frames looked at: every one of the opening, and the first after it.
    expect(run.read.frames).toBe(17);
  });

  it('holds at the frame that brings the land in without its file: that frame is not shown, and the opening loses no beat', () => {
    const run = page({ limit: 4, turnAt: 1, endsAt: 8, fileAt: 3.2, ticks: every(0.25, 60) });
    expect(run.shown.some((one) => one.bare)).toBe(false);
    // The last picture before the hold is the blue's last (page time 1). The tick that ends the hold draws at the time the
    // clock stood at, that same picture, and the opening goes on from it in its own steps.
    const pageTimes = run.shown.map((one) => one.at);
    expect(pageTimes.slice(0, 8)).toEqual([0, 0.25, 0.5, 0.75, 1, 1, 1.25, 1.5]);
    // The wall went from 1 to 3.25 between those two pictures: the page held 2 s (from the look at wall 1.25 to the one at 3.25).
    expect(run.shown[4]!.wall).toBe(1);
    expect(run.shown[5]!.wall).toBe(3.25);
    expect(run.read).toMatchObject({ held: false, ranOut: false, lacking: ['map-slab'] });
    expect(run.read.heldSeconds).toBeCloseTo(2, 6);
    expect(run.behind).toBeCloseTo(2.25, 6);
  });

  it('goes on without the land when the longest hold has run out, and holds no second time', () => {
    const run = page({ limit: 4, turnAt: 1, endsAt: 8, fileAt: 30, ticks: every(0.25, 80) });
    expect(run.read.ranOut).toBe(true);
    expect(run.read.heldSeconds).toBeCloseTo(4, 6);
    const bare = run.shown.filter((one) => one.bare);
    expect(bare.length).toBeGreaterThan(0);
    // No bare picture before the hold ran out (wall 1.25 + 4): the tick that ends it draws the blue once more, the next brings the land's place in.
    expect(Math.min(...bare.map((one) => one.wall))).toBeCloseTo(5.5, 6);
    // From there every tick is shown: the page waits once.
    expect(run.shown.filter((one) => one.wall >= 5.25).length).toBe(every(0.25, 80).filter((at) => at >= 5.25).length);
  });

  it('does not show the page where its very first frame lacks the land, and shows it when the file has come', () => {
    const run = page({ limit: 4, turnAt: -1, endsAt: 0, fileAt: 0.9, ticks: every(0.25, 12) });
    expect(run.shown.some((one) => one.bare)).toBe(false);
    expect(run.shown[0]).toMatchObject({ at: 0, wall: 1 });
    expect(run.read.heldSeconds).toBeCloseTo(1, 6);
  });

  it('ends the hold at the visitor\'s tap', () => {
    const run = page({ limit: 4, turnAt: 1, endsAt: 8, fileAt: 30, ticks: every(0.25, 40), tapAt: 2 });
    expect(run.read).toMatchObject({ held: false, ranOut: false });
    expect(run.read.heldSeconds).toBeCloseTo(0.75, 6);
    expect(run.shown.find((one) => one.wall === 2)).toMatchObject({ at: 1, bare: false });
    expect(run.shown.find((one) => one.bare)!.wall).toBe(2.25);
  });

  it('holds nothing where it is off, or with no length', () => {
    for (const run of [page({ limit: 4, turnAt: 1, endsAt: 8, fileAt: 30, ticks: every(0.25, 20), off: true }), page({ limit: 0, turnAt: 1, endsAt: 8, fileAt: 30, ticks: every(0.25, 20) })]) {
      expect(run.shown.length).toBe(20);
      expect(run.read).toMatchObject({ held: false, heldSeconds: 0, frames: 0 });
    }
  });

  it('the longest hold is 4 beats', () => {
    expect(HOLD_MOST_BEATS).toBe(4);
  });
});

/**
 * A slow page, by the tick's own lines (`holdsAtFrame` of src/app/hold.ts, the function src/app/main.tsx calls) over
 * the runtime as src/capture/drawn.ts has it: the live opening counts from the tick of the second frame, is 8 beats of
 * 1 s, shows the blue alone until beat 2 and the screen with its land from then, and A READ PAST ITS END SWITCHES IT
 * OFF FOR GOOD: every frame drawn after is the screen alone, at any time of the clock. The land's file comes at the
 * wall's second `fileAt`. The ticks stop at the one the page holds from.
 */
function slowPage(wallTicks: readonly number[], fileAt: number) {
  let wall = 0;
  const clock = createHeldClock({ seconds: () => wall }, liveAdvance);
  const hold = createOpeningHold(HOLD_MOST_BEATS, () => wall);
  const BEATS = 8, BLUE_OPENS = 2;
  let frames = 0, countsFrom: number | null = null, off = false, hidden = false, letGo = 0;
  let drawn = { beats: null as number | null, land: false };
  const draw = (): void => {
    frames += 1;
    if (frames === 2) countsFrom = clock.seconds();
    const beats = off ? null : countsFrom === null ? 0 : clock.seconds() - countsFrom;
    if (beats !== null && beats >= BEATS) off = true;
    drawn = off ? { beats: null, land: true } : { beats, land: beats! > BLUE_OPENS };
  };
  const tick: HoldTick = {
    clock, hold, draw,
    lacking: () => (drawn.land && wall < fileAt ? ['map-slab'] : []),
    openingRuns: () => drawn.beats !== null,
    unseen: (now) => { hidden = now; },
    letGo: () => { letGo += 1; clock.release(); hidden = false; },
  };
  const shown: { wall: number; beats: number | null; bare: boolean }[] = [];
  let shownAt: number | null = null;
  for (const now of wallTicks) {
    wall = now;
    clock.frame();
    const at = clock.seconds();
    draw();
    if (holdsAtFrame(tick, at, shownAt)) break;
    shownAt = at;
    if (!hidden) shown.push({ wall, beats: drawn.beats, bare: tick.lacking().length > 0 });
  }
  return { shown, read: hold.read(), standing: drawn, off, letGo, hidden };
}

describe('the hold on a page whose frames come seconds apart (the lead\'s order of Dec 7, 2026, 8:01 AM MT)', () => {
  // MEASURED by the lead on f11b8066: a page that showed a frame every 5 to 7.6 s, its third tick 12.0 to 12.5 s after
  // the second. The opening ended inside that frame, the picture before was drawn again as the bare Map, and the hold
  // was ended by the tick itself: the blue opened on a sea.
  const late = [0, 0, ...Array.from({ length: 40 }, (_, i) => 12.5 * (i + 1))];

  it('a third tick 12.5 s after the second does not end the opening inside its frame: nothing bare is shown', () => {
    const run = slowPage(late.slice(0, 3), Infinity);
    expect(run.off).toBe(false);
    expect(run.standing.beats).not.toBeNull();
    expect(run.shown.filter((one) => one.bare)).toEqual([]);
    expect(run.letGo).toBe(0);
  });

  it('the page holds at the frame that opens the blue without the land: that frame is not shown, the picture standing is the blue alone', () => {
    const run = slowPage(late, Infinity);
    expect(run.read.held).toBe(true);
    expect(run.read.lacking).toEqual(['map-slab']);
    expect(run.off).toBe(false);
    expect(run.standing.land).toBe(false);
    expect(run.standing.beats).toBeLessThanOrEqual(2);
    expect(run.shown.filter((one) => one.bare)).toEqual([]);
    expect(run.shown.every((one) => one.beats !== null && one.beats <= 2)).toBe(true);
    expect(run.letGo).toBe(0);
  });
});

describe('how the hold ended, in a word (`endedBy`; the lead\'s order of Dec 7, 2026, 8:01 AM MT)', () => {
  it('says land where what it waited for could draw, limit where the longest hold ran out, ended at the visitor\'s tap, and nothing where it never held', () => {
    expect(page({ limit: 4, turnAt: 1, endsAt: 8, fileAt: 3.2, ticks: every(0.25, 60) }).read.endedBy).toBe('land');
    expect(page({ limit: 4, turnAt: 1, endsAt: 8, fileAt: 30, ticks: every(0.25, 80) }).read.endedBy).toBe('limit');
    expect(page({ limit: 4, turnAt: 1, endsAt: 8, fileAt: 30, ticks: every(0.25, 40), tapAt: 2 }).read.endedBy).toBe('ended');
    expect(page({ limit: 4, turnAt: 1, endsAt: 8, fileAt: 0, ticks: every(0.25, 20) }).read.endedBy).toBeNull();
  });

  it('says nothing while the page still holds, and ended where the tick ends it because the picture before lacks the part too', () => {
    expect(slowPage([0, 0, ...Array.from({ length: 40 }, (_, i) => 12.5 * (i + 1))], Infinity).read).toMatchObject({ held: true, endedBy: null });
    // The tick's own end (`holdsAtFrame`): the frame lacks the part, and so does the picture before it when it is drawn again.
    let wall = 0;
    const clock = createHeldClock({ seconds: () => wall });
    const hold = createOpeningHold(HOLD_MOST_BEATS, () => wall);
    const tick: HoldTick = { clock, hold, draw: () => undefined, lacking: () => ['map-slab'], openingRuns: () => true, unseen: () => undefined, letGo: () => clock.release() };
    wall = 1;
    expect(holdsAtFrame(tick, 1, 0)).toBe(false);
    expect(hold.read()).toMatchObject({ held: false, ranOut: false, endedBy: 'ended', lacking: ['map-slab'] });
  });
});
