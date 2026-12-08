// The warm-up, the page's half (src/app/warm.ts; kit/03-METHOD.md, part 16, lines 303 to 308; the lead's rulings of
// Dec 7, 2026, 3:22, 3:38 and 3:48 AM MT). One slice is one call of one part's door, in the order of a list written
// ahead; a door says "more", "wait" or "done"; one that throws is heard once, its part counted as met, and the list
// goes on. The lists: what the first frame draws whole and the rest empty before the first frame, the rest filled
// after it, slabs last, and only after a frame that left room. The page's side with the card is tests/warm-door.mjs.
import { describe, expect, it } from 'vitest';
import {
  createWarmPlan, frameLeftRoom, sliceDue, warmLines, warmList, warmPlans, WARM_LIVE_SLICE_SECONDS, WARM_MOST_CALLS_A_PART, WARM_MOST_CALLS_KNOWN, WARM_MOST_WAIT_SECONDS, WARM_PIPELINE, WARM_ROOM_SHARE, WARM_STARVED_FRAMES, WARM_STEP_TURN_SECONDS,
  type WarmAnswer, type WarmItem, type WarmStep,
} from '../src/app/warm';
import { warmOf } from '../src/app/address';
import { PRELOADER_LEFT_ALONE_SECONDS } from '../src/app/preloader';

/** A door as the world's: a part says each of its answers in turn (none listed: "done" at once), and a part of `throws` throws. `asked` keeps every call. */
function door(answers: Record<string, readonly WarmAnswer[]> = {}, throws: readonly string[] = []) {
  const asked: [string, WarmStep | undefined][] = [];
  const given: Record<string, number> = {};
  return {
    asked,
    call: (part: string, step?: WarmStep): WarmAnswer => {
      asked.push([part, step]);
      if (throws.includes(part)) throw new Error(`no buffer for ${part}`);
      const at = given[part] ?? 0;
      given[part] = at + 1;
      return answers[part]?.[at] ?? 'done';
    },
  };
}

/** A clock that goes on by the next of `steps` each time it is read. */
function clock(steps: readonly number[]) {
  let now = 0;
  let read = 0;
  return () => {
    now += steps[read % steps.length];
    read += 1;
    return now;
  };
}

const whole = (parts: readonly string[]): WarmItem[] => parts.map((part) => ({ part }));
const all = (warm: { slice(): unknown }): void => { while (warm.slice() !== null); };

describe('the warm-up: one list', () => {
  it('meets one part a slice in the order of the list written ahead, and the bar is parts met over parts listed', () => {
    const list = ['sky', 'sea', 'land', 'glass'];
    const world = door();
    const warm = createWarmPlan(whole(list), world.call, () => 0);
    expect(warm.read()).toMatchObject({ done: 0, ended: false, longest: null, leftAtEnd: 4 });
    const bar: number[] = [];
    for (let slice = 0; slice < list.length; slice += 1) {
      expect(warm.slice()).toEqual({ part: list[slice], step: null, said: 'done', seconds: 0, heard: null });
      expect(world.asked.length).toBe(slice + 1);
      bar.push(warm.read().done / warm.read().listed.length);
    }
    expect(bar).toEqual([0.25, 0.5, 0.75, 1]);
    expect(world.asked).toEqual(list.map((part) => [part, undefined]));
    expect(warm.read()).toMatchObject({ listed: list, done: 4, ended: true, leftAtEnd: 0, heard: [], gaveUp: [] });
  });

  it('does nothing once the list is over', () => {
    const world = door();
    const warm = createWarmPlan(whole(['a', 'b']), world.call, () => 0);
    warm.slice();
    warm.slice();
    expect(warm.slice()).toBeNull();
    expect(warm.slice()).toBeNull();
    expect(world.asked.length).toBe(2);
    expect(warm.read().done).toBe(2);
  });

  it('hands the door the step of its line: none for a part whole, "empty", "fill"', () => {
    const world = door();
    const warm = createWarmPlan([{ part: 'a' }, { part: 'b', step: 'empty' }, { part: 'b', step: 'fill' }], world.call, () => 0);
    all(warm);
    expect(world.asked).toEqual([['a', undefined], ['b', 'empty'], ['b', 'fill']]);
    expect(warm.read().slices.map((slice) => slice.step)).toEqual([null, 'empty', 'fill']);
  });

  it('a door that throws is heard once, its part is counted as met, and the list goes on', () => {
    const world = door({}, ['b']);
    const warm = createWarmPlan(whole(['a', 'b', 'c']), world.call, () => 0);
    warm.slice();
    expect(() => warm.slice()).not.toThrow();
    expect(warm.read().slices[1]).toEqual({ part: 'b', step: null, said: 'done', seconds: 0, heard: 'b: no buffer for b' });
    warm.slice();
    const read = warm.read();
    expect(world.asked.map(([part]) => part)).toEqual(['a', 'b', 'c']);
    expect(read.heard).toEqual(['b: no buffer for b']);
    expect(read).toMatchObject({ done: 3, ended: true, leftAtEnd: 0 });
    // Named apart (the lead's ruling of Dec 7, 2026, 1:22 PM MT): the bar went on, the part is not warm.
    expect(read.threw).toEqual(['b']);
    expect(createWarmPlan(whole(['a', 'c']), door().call, () => 0).read().threw).toEqual([]);
  });

  it('times each slice by the clock it is handed, and names the longest with its part', () => {
    // Read twice a slice: before and after the door. The slices take 0.004, 0.031 and 0.002 s.
    const warm = createWarmPlan(whole(['a', 'b', 'c']), door().call, clock([1, 0.004, 1, 0.031, 1, 0.002]));
    all(warm);
    const read = warm.read();
    expect(read.slices.map((slice) => Number(slice.seconds.toFixed(3)))).toEqual([0.004, 0.031, 0.002]);
    expect(read.longest?.part).toBe('b');
    expect(read.longest?.seconds).toBeCloseTo(0.031, 6);
    expect(read.seconds).toBeCloseTo(0.037, 6);
  });

  it('names the part whose slice is running, and none between two slices', () => {
    const seen: (string | null)[] = [];
    const warm = createWarmPlan(whole(['a', 'b']), (part) => { seen.push(warm.read().meeting); if (part === 'b') throw new Error('x'); return 'done'; }, () => 0);
    expect(warm.read().meeting).toBeNull();
    warm.slice();
    expect(warm.read().meeting).toBeNull();
    warm.slice();
    expect(warm.read().meeting).toBeNull();
    expect(seen).toEqual(['a', 'b']);
  });

  it('an empty list is over at once and never calls the door', () => {
    const world = door();
    const warm = createWarmPlan([], world.call, () => 0);
    expect(warm.read()).toMatchObject({ done: 0, ended: true, longest: null, leftAtEnd: 0 });
    expect(warm.slice()).toBeNull();
    expect(world.asked.length).toBe(0);
  });

  it('a part whose door says "more" or "wait" is met again by the next slice, one call a slice, and the bar never goes back', () => {
    const world = door({ b: ['more', 'wait', 'wait', 'more', 'done'] });
    const warm = createWarmPlan(whole(['a', 'b', 'c']), world.call, () => 0);
    const bar: number[] = [];
    const said: WarmAnswer[] = [];
    for (let slice = warm.slice(); slice !== null; slice = warm.slice()) {
      said.push(slice.said);
      bar.push(warm.read().done);
      // One call a slice: no slice ever holds two calls of a door (the lead's ruling of Dec 7, 2026, 3:48 AM MT).
      expect(world.asked.length).toBe(said.length);
    }
    expect(said).toEqual(['done', 'more', 'wait', 'wait', 'more', 'done', 'done']);
    expect(warm.read().slices.map((slice) => slice.part)).toEqual(['a', 'b', 'b', 'b', 'b', 'b', 'c']);
    expect(bar).toEqual([1, 1, 1, 1, 1, 2, 3]);
    expect(warm.read()).toMatchObject({ done: 3, ended: true, leftAtEnd: 0, heard: [], gaveUp: [] });
  });

  it('an answer that is none of the three is read as "done"', () => {
    const warm = createWarmPlan(whole(['a', 'b']), (() => undefined) as unknown as () => WarmAnswer, () => 0);
    all(warm);
    expect(warm.read()).toMatchObject({ done: 2, ended: true, leftAtEnd: 0 });
  });

  it('a door that never says "done" is given up after the limit, heard once, and the list goes on without it', () => {
    const forEver: WarmAnswer[] = Array.from({ length: WARM_MOST_CALLS_A_PART + 5 }, () => 'more');
    const world = door({ b: forEver });
    const warm = createWarmPlan(whole(['a', 'b', 'c']), world.call, () => 0);
    all(warm);
    const read = warm.read();
    expect(read).toMatchObject({ ended: true, done: 2, leftAtEnd: 1, gaveUp: ['b'] });
    expect(world.asked.length).toBe(2 + WARM_MOST_CALLS_A_PART);
    expect(world.asked[world.asked.length - 1][0]).toBe('c');
    expect(read.heard).toEqual([`b: its door was given ${WARM_MOST_CALLS_A_PART} calls and never said "done"; the list went on without it`]);
    expect(warm.slice()).toBeNull();
  });

  it('a door that says "wait" is given up by the cover\'s own limit of seconds and not by a count of calls, and is named', () => {
    // The lead's ruling of Dec 7, 2026, 1:37 PM MT. A door that waits did no work: its calls are ticks of the display.
    expect(WARM_MOST_WAIT_SECONDS).toBe(PRELOADER_LEFT_ALONE_SECONDS);
    let now = 0;
    const waits: WarmAnswer[] = Array.from({ length: 3 * WARM_MOST_CALLS_A_PART }, () => 'wait');
    // Twice the limit of calls inside the limit of seconds, then "done": met, not given up.
    const quick = door({ b: waits.slice(0, 2 * WARM_MOST_CALLS_A_PART) });
    const met = createWarmPlan(whole(['a', 'b', 'c']), (part, step) => { now += WARM_MOST_WAIT_SECONDS / (4 * WARM_MOST_CALLS_A_PART); return quick.call(part, step); }, () => now);
    all(met);
    expect(met.read()).toMatchObject({ ended: true, done: 3, leftAtEnd: 0, gaveUp: [], heard: [] });
    expect(quick.asked.length).toBe(3 + 2 * WARM_MOST_CALLS_A_PART);
    // A tick of a 60 a second display a call: given up once the limit of seconds has passed since its first "wait".
    now = 0;
    const slow = door({ b: waits });
    const warm = createWarmPlan(whole(['a', 'b', 'c']), (part, step) => { now += 1 / 60; return slow.call(part, step); }, () => now);
    all(warm);
    const read = warm.read();
    const calls = read.slices.filter((slice) => slice.part === 'b').length;
    expect(read).toMatchObject({ ended: true, done: 2, leftAtEnd: 1, gaveUp: ['b'], threw: [] });
    expect(calls).toBeGreaterThanOrEqual(WARM_MOST_WAIT_SECONDS * 60);
    expect(calls).toBeLessThanOrEqual(WARM_MOST_WAIT_SECONDS * 60 + 2);
    expect(read.heard).toEqual([`b: its door was given ${calls} calls and never said "done"; the list went on without it`]);
    expect(slow.asked[slow.asked.length - 1][0]).toBe('c');
    // "wait" calls are not counted against the limit of calls: 1,599 "more" among any number of "wait" is no giving up.
    now = 0;
    const mixed = door({ b: [...waits.slice(0, WARM_MOST_CALLS_A_PART), ...Array.from({ length: WARM_MOST_CALLS_A_PART - 1 }, (): WarmAnswer => 'more')] });
    const both = createWarmPlan(whole(['b']), mixed.call, () => now);
    all(both);
    expect(both.read()).toMatchObject({ ended: true, done: 1, gaveUp: [] });
    // Where the clock handed stands still (a capture) a waiting door is asked on: the capture's own wait ends red.
    const still = createWarmPlan(whole(['b']), door({ b: waits }).call, () => 0);
    for (let call = 0; call < 2 * WARM_MOST_CALLS_A_PART; call += 1) still.slice();
    expect(still.read()).toMatchObject({ ended: false, gaveUp: [] });
  });

  it('the limit is four times the most calls a door is known to need, and such a door is met whole', () => {
    expect(WARM_MOST_CALLS_A_PART).toBe(1600);
    expect(WARM_MOST_CALLS_A_PART).toBeGreaterThanOrEqual(4 * WARM_MOST_CALLS_KNOWN);
    // The land's door: "more" on every call but its last.
    const world = door({ slab: [...Array.from({ length: WARM_MOST_CALLS_KNOWN - 1 }, (): WarmAnswer => 'more'), 'done'] });
    const warm = createWarmPlan(whole(['a', 'slab', 'c']), world.call, () => 0);
    all(warm);
    expect(warm.read()).toMatchObject({ done: 3, ended: true, leftAtEnd: 0, heard: [], gaveUp: [] });
    expect(warm.read().slices.filter((slice) => slice.part === 'slab').length).toBe(WARM_MOST_CALLS_KNOWN);
  });

  it('the list of the world\'s parts is its registered parts where the pipeline draws, and empty elsewhere', () => {
    expect(warmList({ view: 'stage', drawer: 'pipeline', registered: ['sky', 'sea'] })).toEqual(['sky', 'sea']);
    expect(warmList({ view: 'stage', drawer: 'standins', registered: ['sky', 'sea'] })).toEqual([]);
    expect(warmList({ view: 'interface', built: false })).toEqual([]);
    expect(warmList(null)).toEqual([]);
  });

  it('the lines of the probe page: parts met over parts listed, the longest slice with its part, each door heard', () => {
    const warm = createWarmPlan(whole(['a', 'b']), door({}, ['a']).call, clock([1, 0.0123, 1, 0.002]));
    all(warm);
    expect(warmLines(warm.read())).toEqual(['warm-up: 2 of 2 parts in 2 slices, 14 ms', 'the longest slice: 12.3 ms (a)', 'warm-up heard: a: no buffer for a']);
    expect(warmLines(createWarmPlan([], door().call, () => 0).read())).toEqual(['warm-up: 0 of 0 parts in 0 slices, 0 ms', 'the longest slice: none']);
  });
});

describe('the warm-up: the lists written ahead', () => {
  const registered = ['sky', 'storm-slab', 'sea', 'map-slab', 'glass', 'moon'];
  const first = [WARM_PIPELINE, 'sky', 'glass'];

  it('a visitor\'s page: what the first frame draws whole, the pipeline first, then every other part empty; after it those filled, slabs last', () => {
    const plans = warmPlans(registered, first, 'live');
    expect(plans.cover).toEqual([
      { part: 'pipeline' }, { part: 'sky' }, { part: 'glass' },
      { part: 'storm-slab', step: 'empty' }, { part: 'sea', step: 'empty' }, { part: 'map-slab', step: 'empty' }, { part: 'moon', step: 'empty' },
    ]);
    expect(plans.after).toEqual([
      { part: 'sea', step: 'fill' }, { part: 'moon', step: 'fill' }, { part: 'storm-slab', step: 'fill' }, { part: 'map-slab', step: 'fill' },
    ]);
    // The bar's list holds each part once, and every part of the world is in it.
    const names = plans.cover.map((item) => item.part);
    expect(new Set(names).size).toBe(names.length);
    expect([...names].sort()).toEqual([WARM_PIPELINE, ...registered].sort());
  });

  it('a capture: what its address draws, whole, and nothing else before or after', () => {
    expect(warmPlans(registered, first, 'first')).toEqual({ cover: [{ part: 'pipeline' }, { part: 'sky' }, { part: 'glass' }], after: [] });
  });

  it('the address\'s word: every part whole before the first frame, what the frame draws first, nothing after', () => {
    const plans = warmPlans(registered, first, 'whole');
    expect(plans.cover).toEqual(['pipeline', 'sky', 'glass', 'storm-slab', 'sea', 'map-slab', 'moon'].map((part) => ({ part })));
    expect(plans.after).toEqual([]);
  });

  it('the word is `warm=whole`, before the `#` or after the route inside it, and nothing else', () => {
    expect(warmOf('http://host/app/?warm=whole#/wind')).toBe('whole');
    expect(warmOf('http://host/app/#/map?warm=whole')).toBe('whole');
    expect(warmOf('http://host/app/?warm=first#/')).toBe(null);
    expect(warmOf('http://host/app/?warm#/')).toBe(null);
    expect(warmOf('http://host/app/#/')).toBe(null);
  });

  it('a view with no world lists nothing', () => {
    for (const kind of ['live', 'first', 'whole'] as const) expect(warmPlans(registered, [], kind)).toEqual({ cover: [], after: [] });
  });

  it('a frame that draws every part leaves nothing to fill', () => {
    expect(warmPlans(['a', 'b'], [WARM_PIPELINE, 'a', 'b'], 'live')).toEqual({ cover: [{ part: 'pipeline' }, { part: 'a' }, { part: 'b' }], after: [] });
  });
});

describe('the warm-up: a slice behind the live page', () => {
  it('a frame left room where its own work took at most half the tick and no tick was held back for the card', () => {
    expect(WARM_ROOM_SHARE).toBe(0.5);
    const tick = 1 / 60;
    expect(frameLeftRoom(0.004, tick, 0)).toBe(true);
    expect(frameLeftRoom(WARM_ROOM_SHARE * tick, tick, 0)).toBe(true);
    expect(frameLeftRoom(WARM_ROOM_SHARE * tick + 1e-6, tick, 0)).toBe(false);
    expect(frameLeftRoom(0.012, tick, 0)).toBe(false);
    // The card had not finished the frame before: one tick held back is no room, however light the page's own work.
    expect(frameLeftRoom(0.001, tick, 1)).toBe(false);
    expect(frameLeftRoom(0.001, 5 * tick, 4)).toBe(false);
    // The first tick has none before it: nothing is known, so no room.
    expect(frameLeftRoom(0, 0, 0)).toBe(false);
  });

  it('the second list ends on every machine: a page at rest is given a slice after four frames that left no room, a page in a move never without room', () => {
    expect(WARM_STARVED_FRAMES).toBe(4);
    // Room: a slice, at rest or in a move.
    expect(sliceDue(true, true, 0)).toBe(true);
    expect(sliceDue(true, false, 0)).toBe(true);
    // No room, at rest: not before the fourth frame without it.
    expect([0, 1, 2, 3, 4, 5].map((starved) => sliceDue(false, true, starved))).toEqual([false, false, false, false, true, true]);
    // No room, in a move or in the opening: never.
    expect([0, 4, 400].some((starved) => sliceDue(false, false, starved))).toBe(false);
    // A list of 60 calls on a page whose frames never leave room ends in 60 slices and 300 frames at rest.
    let starved = 0, slices = 0, frames = 0;
    while (slices < 60) { frames += 1; if (sliceDue(false, true, starved)) { slices += 1; starved = 0; } else starved += 1; }
    expect(frames).toBe(60 * (WARM_STARVED_FRAMES + 1));
  });

  it('a slice should cost a quarter of a 60 Hz tick at the most: with the page\'s half, a quarter is spare', () => {
    expect(WARM_LIVE_SLICE_SECONDS).toBe(0.004);
    const tick = 1 / 60;
    expect(WARM_LIVE_SLICE_SECONDS).toBeLessThanOrEqual(tick / 4);
    expect(WARM_ROOM_SHARE * tick + 2 * WARM_LIVE_SLICE_SECONDS).toBeLessThanOrEqual(tick);
  });

  it('a walk at a step of layout takes slices in one turn for the share of a 60 Hz tick a frame\'s own work may take', () => {
    const tick = 1 / 60;
    expect(WARM_STEP_TURN_SECONDS).toBeCloseTo(WARM_ROOM_SHARE * tick, 12);
    expect(frameLeftRoom(WARM_STEP_TURN_SECONDS, tick, 0)).toBe(true);
  });
});
