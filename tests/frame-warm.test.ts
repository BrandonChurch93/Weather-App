// The warm-up behind the preloader, the page's half (src/app/warm.ts; kit/03-METHOD.md, part 16, lines 303 and 308;
// the lead's order of Dec 6, 2026, 9:03 PM MT). One slice meets one part, in the order of the list written ahead;
// a door that throws is heard once, its part counted as met, and the list goes on. The page's side with the card is
// tests/warm-door.mjs.
import { describe, expect, it } from 'vitest';
import { createWarm, warmLines, warmList, WARM_MOST_CALLS_A_PART, WARM_MOST_CALLS_KNOWN } from '../src/app/warm';

/** A door as the world's: each call meets the next of `parts` and gives how many are left; a part of `throws` throws after it is counted. */
function door(parts: readonly string[], throws: readonly string[] = []) {
  const met: string[] = [];
  return {
    met,
    call: (): number => {
      if (met.length >= parts.length) return 0;
      const part = parts[met.length];
      met.push(part);
      if (throws.includes(part)) throw new Error(`no buffer for ${part}`);
      return parts.length - met.length;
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

describe('the warm-up behind the preloader', () => {
  it('meets one part a slice in the order of the list written ahead, and the bar is slices done over slices to do', () => {
    const list = ['sky', 'sea', 'land', 'glass'];
    const world = door(list);
    const warm = createWarm(list, world.call, () => 0);
    expect(warm.read()).toMatchObject({ done: 0, ended: false, longest: null, leftAtEnd: 4 });
    const bar: number[] = [];
    const more: boolean[] = [];
    for (let slice = 0; slice < list.length; slice += 1) {
      more.push(warm.step());
      expect(world.met.length).toBe(slice + 1);
      bar.push(warm.read().done / warm.read().listed.length);
    }
    expect(more).toEqual([true, true, true, false]);
    expect(bar).toEqual([0.25, 0.5, 0.75, 1]);
    const read = warm.read();
    expect(read.slices.map((slice) => slice.part)).toEqual(list);
    expect(read.slices.map((slice) => slice.left)).toEqual([3, 2, 1, 0]);
    expect(read).toMatchObject({ done: 4, ended: true, leftAtEnd: 0, heard: [] });
  });

  it('does nothing once the list is done', () => {
    const world = door(['a', 'b']);
    const warm = createWarm(['a', 'b'], world.call, () => 0);
    warm.step();
    warm.step();
    expect(warm.step()).toBe(false);
    expect(warm.step()).toBe(false);
    expect(world.met).toEqual(['a', 'b']);
    expect(warm.read().done).toBe(2);
  });

  it('a door that throws is heard once, its part is counted as met, and the list goes on', () => {
    const list = ['a', 'b', 'c'];
    const world = door(list, ['b']);
    const warm = createWarm(list, world.call, () => 0);
    expect(warm.step()).toBe(true);
    expect(() => warm.step()).not.toThrow();
    expect(warm.read().slices[1]).toEqual({ part: 'b', left: 1, seconds: 0, heard: 'b: no buffer for b' });
    expect(warm.step()).toBe(false);
    const read = warm.read();
    expect(world.met).toEqual(list);
    expect(read.heard).toEqual(['b: no buffer for b']);
    expect(read).toMatchObject({ done: 3, ended: true, leftAtEnd: 0 });
    expect(read.slices[2]).toEqual({ part: 'c', left: 0, seconds: 0, heard: null });
  });

  it('times each slice by the clock it is handed, and names the longest with its part', () => {
    const list = ['a', 'b', 'c'];
    // Read twice a slice: before and after the door. The slices take 0.004, 0.031 and 0.002 s.
    const warm = createWarm(list, door(list).call, clock([1, 0.004, 1, 0.031, 1, 0.002]));
    while (warm.step());
    const read = warm.read();
    expect(read.slices.map((slice) => Number(slice.seconds.toFixed(3)))).toEqual([0.004, 0.031, 0.002]);
    expect(read.longest?.part).toBe('b');
    expect(read.longest?.seconds).toBeCloseTo(0.031, 6);
    expect(read.seconds).toBeCloseTo(0.037, 6);
  });

  it('names the part whose slice is running, and none between two slices', () => {
    const list = ['a', 'b'];
    const seen: (string | null)[] = [];
    const world = door(list, ['b']);
    const warm = createWarm(list, () => { seen.push(warm.read().meeting); return world.call(); }, () => 0);
    expect(warm.read().meeting).toBeNull();
    warm.step();
    expect(warm.read().meeting).toBeNull();
    warm.step();
    expect(warm.read().meeting).toBeNull();
    expect(seen).toEqual(['a', 'b']);
  });

  it('an empty list is over at once and never calls the door', () => {
    let calls = 0;
    const warm = createWarm([], () => { calls += 1; return 0; }, () => 0);
    expect(warm.read()).toMatchObject({ done: 0, ended: true, longest: null });
    expect(warm.step()).toBe(false);
    expect(calls).toBe(0);
  });

  it('a part whose door says "more" is met again by the next slice, and the bar never goes back', () => {
    // The world's number does not fall while `b` has more to make: three calls for `b`.
    const said = [2, 2, 2, 1, 0];
    let calls = 0;
    const warm = createWarm(['a', 'b', 'c'], () => said[calls++], () => 0);
    const bar: number[] = [];
    while (warm.step()) bar.push(warm.read().done);
    const read = warm.read();
    expect(read.slices.map((slice) => slice.part)).toEqual(['a', 'b', 'b', 'b', 'c']);
    expect(read.slices.map((slice) => slice.left)).toEqual(said);
    expect(bar).toEqual([1, 1, 1, 2]);
    expect(read).toMatchObject({ done: 3, ended: true, leftAtEnd: 0, heard: [], gaveUp: null, unmet: null });
    expect(calls).toBe(5);
  });

  it('a door that says "more" for ever ends the warm-up, heard once, and never holds the page', () => {
    let calls = 0;
    const warm = createWarm(['a', 'b'], () => { calls += 1; return 1; }, () => 0);
    while (warm.step());
    const read = warm.read();
    expect(read.ended).toBe(true);
    expect(read.leftAtEnd).toBe(1);
    expect(read.done).toBe(1);
    expect(calls).toBe(1 + WARM_MOST_CALLS_A_PART);
    expect(read.gaveUp).toEqual({ part: 'b', calls: WARM_MOST_CALLS_A_PART });
    expect(read.heard).toEqual([`b: its door said "more" ${WARM_MOST_CALLS_A_PART} times; the warm-up ended with 1 parts left`]);
    expect(warm.step()).toBe(false);
    expect(calls).toBe(1 + WARM_MOST_CALLS_A_PART);
  });

  it('the limit is four times the most calls a door is known to need, and such a door is met whole', () => {
    expect(WARM_MOST_CALLS_A_PART).toBe(1600);
    expect(WARM_MOST_CALLS_A_PART).toBeGreaterThanOrEqual(4 * WARM_MOST_CALLS_KNOWN);
    // The land's door: "more" on every call but its last.
    let calls = 0;
    const warm = createWarm(['a', 'slab', 'c'], () => { calls += 1; return calls <= 1 ? 2 : calls <= WARM_MOST_CALLS_KNOWN ? 2 : calls === WARM_MOST_CALLS_KNOWN + 1 ? 1 : 0; }, () => 0);
    while (warm.step());
    expect(warm.read()).toMatchObject({ done: 3, ended: true, leftAtEnd: 0, heard: [], gaveUp: null, unmet: null });
    expect(warm.read().slices.filter((slice) => slice.part === 'slab').length).toBe(WARM_MOST_CALLS_KNOWN);
  });

  it('a world that answers none left where parts were never met is not read as done', () => {
    // No pipeline stands yet: the world's call answers 0 at once (the lead's word of Dec 6, 2026, 9:58 PM MT).
    let calls = 0;
    const warm = createWarm(['a', 'b', 'c'], () => { calls += 1; return 0; }, () => 0);
    expect(warm.step()).toBe(false);
    const read = warm.read();
    expect(read).toMatchObject({ done: 0, ended: true, leftAtEnd: 3, unmet: 0, gaveUp: null });
    expect(read.heard).toEqual(['a: the world answered 0 left with 3 parts not met; none of them is counted as met']);
    expect(warm.step()).toBe(false);
    expect(calls).toBe(1);
    // The last part of a list is met by a call that answers 0: that is done.
    const one = createWarm(['a'], () => 0, () => 0);
    one.step();
    expect(one.read()).toMatchObject({ done: 1, ended: true, leftAtEnd: 0, unmet: null });
    // Part way: two met, then the world answers none with two still listed.
    const said = [3, 2, 0];
    let at = 0;
    const part = createWarm(['a', 'b', 'c', 'd'], () => said[at++], () => 0);
    while (part.step());
    expect(part.read()).toMatchObject({ done: 2, ended: true, leftAtEnd: 2, unmet: 0 });
  });

  it('holds the world\'s number to what the list can show', () => {
    // A number over the list is read as the list's whole: "more" from the first part.
    let calls = 0;
    const warm = createWarm(['a', 'b'], () => { calls += 1; return calls < 3 ? 9 : calls === 3 ? 1 : 0; }, () => 0);
    while (warm.step());
    expect(warm.read().slices.map((slice) => [slice.part, slice.left])).toEqual([['a', 2], ['a', 2], ['a', 1], ['b', 0]]);
    expect(warm.read()).toMatchObject({ done: 2, ended: true, leftAtEnd: 0, unmet: null });
  });

  it('the list is the world\'s registered parts where the pipeline draws, and empty elsewhere', () => {
    expect(warmList({ view: 'stage', drawer: 'pipeline', registered: ['sky', 'sea'] })).toEqual(['sky', 'sea']);
    expect(warmList({ view: 'stage', drawer: 'standins', registered: ['sky', 'sea'] })).toEqual([]);
    expect(warmList({ view: 'interface', built: false })).toEqual([]);
    expect(warmList(null)).toEqual([]);
  });

  it('the lines of the probe page: parts met over parts listed, the longest slice with its part, each door heard', () => {
    const list = ['a', 'b'];
    const warm = createWarm(list, door(list, ['a']).call, clock([1, 0.0123, 1, 0.002]));
    while (warm.step());
    expect(warmLines(warm.read())).toEqual(['warm-up: 2 of 2 parts in 2 slices, 14 ms', 'the longest slice: 12.3 ms (a)', 'warm-up heard: a: no buffer for a']);
    expect(warmLines(createWarm([], () => 0, () => 0).read())).toEqual(['warm-up: 0 of 0 parts in 0 slices, 0 ms', 'the longest slice: none']);
  });
});
