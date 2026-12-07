// The warm-up behind the preloader, the page's half (kit/03-METHOD.md, part 16, lines 303 and 308; the lead's order
// of Dec 6, 2026, 9:03 PM MT). The world's door meets ONE part a call (src/world/index.ts, `World.warmBuffers`,
// reached through the runtime's `warmBuffers()`); this file holds the list written ahead and goes down it one part a
// slice, so the page can give the browser a turn between two slices and a bar can stand at parts met over parts
// listed. A part's door may say "more" and is then met again by the next slice (the lead's word of Dec 6, 2026,
// 9:38 PM MT). A door that throws is heard once, written down, its part counted as met, and the next slice goes
// on: one part's fault never holds the page. It reads no clock of its own: it is handed the injected one's seconds.

/**
 * The most calls in a row one part's door is given before the warm-up ends without it: a door that says "more" for
 * ever never holds the page. At least four times the most calls any one part needs (the lead's word of Dec 6, 2026,
 * 9:58 PM MT): the most is the land's 392, the Map's door on iPhone at one slice of its work a call
 * (src/world/land/settings.ts, WARM `doorSlices`; STATED by the land), and four times it is 1,568 (the lead's ruling
 * of Dec 7, 2026, 3:22 AM MT). MEASURED before, Dec 7, 2026: at 240 the warm-up gave up at `storm-slab` (303 calls)
 * on all three sizes, 19 parts left.
 */
export const WARM_MOST_CALLS_A_PART = 1600;
/** The most calls one part's door is known to need (the land's, as above): the limit is four times it at the least. */
export const WARM_MOST_CALLS_KNOWN = 392;

/** One slice: the part met, how many parts the world said were left after it, how long it took, and what was heard from a door that threw. */
export interface WarmSlice {
  part: string;
  left: number;
  seconds: number;
  heard: string | null;
}

export interface WarmRead {
  /** The list written ahead: the parts to meet, in the order they are met. */
  listed: readonly string[];
  /** Parts met whole. The bar is `done` over `listed.length`: it never goes back, and it is full when the warm-up is over. */
  done: number;
  /** Whether the warm-up is over: the world has no part left. Over at once where the list is empty. */
  ended: boolean;
  /** Every slice, in order. A part whose door says "more" is met again in the next slice, so a part may have several. */
  slices: readonly WarmSlice[];
  /** The longest slice and the part that took it; null before the first. */
  longest: { part: string; seconds: number } | null;
  /** All the slices' time together. */
  seconds: number;
  /** What was heard, one line each: a door that threw (`part: message`), a door that never stopped saying "more", a number the list cannot follow. */
  heard: readonly string[];
  /** How many parts of the list were not met whole when the warm-up ended: 0 where it ended with every part met. */
  leftAtEnd: number;
  /** The part whose door said "more" `WARM_MOST_CALLS_A_PART` times in a row, and the calls it was given; null where none did. */
  gaveUp: { part: string; calls: number } | null;
  /**
   * The world answered fewer parts left than one call can meet (0 where no pipeline stands yet is one such answer:
   * NOT "done"): the number it gave. The warm-up ended there with the parts not met still counted as left. Null where it never did.
   */
  unmet: number | null;
  /** The part whose slice is running now; null between two slices. What the card is asked to make meanwhile is that part's. */
  meeting: string | null;
}

export interface Warm {
  /** One slice: one call of the door. Gives whether a slice is still to do. Does nothing once ended. */
  step(): boolean;
  read(): WarmRead;
}

/**
 * `listed`: the list written ahead (the world's `builtParts()`; empty where no part has a built drawer or the view
 * has no world). `door`: one call is one slice of the world's work and gives how many parts are left (the
 * runtime's `warmBuffers`): the part met is the first of the list the world has not finished, so a part that says
 * "more" (the number does not fall) is met again by the next call.
 */
export function createWarm(listed: readonly string[], door: () => number, seconds: () => number): Warm {
  const list = [...listed];
  const slices: WarmSlice[] = [];
  const heard: string[] = [];
  let longest: { part: string; seconds: number } | null = null;
  let total = 0;
  let meeting: string | null = null;
  /** Parts the world has not finished, as it said last; the whole list before the first call. */
  let left = list.length;
  /** Calls in a row that left the number as it was. */
  let again = 0;
  let over = list.length === 0;
  let gaveUp: { part: string; calls: number } | null = null;
  let unmet: number | null = null;
  return {
    step() {
      if (over) return false;
      const part = list[Math.min(list.length - 1, Math.max(0, list.length - left))];
      const from = seconds();
      let now: number;
      let said: string | null = null;
      meeting = part;
      try {
        now = door();
      } catch (error) {
        // The world counts a part as met before its door is called: the list goes on from the next.
        now = left - 1;
        said = `${part}: ${error instanceof Error ? error.message : String(error)}`;
        heard.push(said);
      }
      meeting = null;
      // The world's number, held to what the list can show: never under none, never over the list.
      now = Math.min(list.length, Math.max(0, Math.floor(now)));
      const took = Math.max(0, seconds() - from);
      slices.push({ part, left: now, seconds: took, heard: said });
      total += took;
      if (longest === null || took > longest.seconds) longest = { part, seconds: took };
      if (now < left - 1) {
        // One call meets one part at most. A number that falls further is not a part met: the world had nothing to
        // meet them with (it answers 0 where no pipeline stands). Nothing is counted as met by it.
        unmet = now;
        heard.push(`${part}: the world answered ${now} left with ${left} parts not met; none of them is counted as met`);
        over = true;
        return false;
      }
      again = now >= left ? again + 1 : 0;
      left = Math.min(left, now);
      if (left === 0) over = true;
      else if (again >= WARM_MOST_CALLS_A_PART) {
        gaveUp = { part, calls: again };
        heard.push(`${part}: its door said "more" ${again} times; the warm-up ended with ${left} parts left`);
        over = true;
      }
      return !over;
    },
    read: () => ({
      listed: list,
      done: list.length - left,
      ended: over,
      slices: [...slices],
      longest,
      seconds: total,
      heard: [...heard],
      leftAtEnd: left,
      gaveUp,
      unmet,
      meeting,
    }),
  };
}

/** The list written ahead, from the world's own readout (`info().world`): the registered parts where the pipeline draws, none elsewhere. */
export function warmList(world: unknown): string[] {
  const read = world as { drawer?: unknown; registered?: unknown } | null;
  if (read === null || typeof read !== 'object' || read.drawer !== 'pipeline' || !Array.isArray(read.registered)) return [];
  return read.registered.filter((name): name is string => typeof name === 'string');
}

/** The probe page's line and the debug line of a page: parts met over parts listed, the longest slice with its part, and each door heard. */
export function warmLines(read: WarmRead): string[] {
  const longest = read.longest === null ? 'none' : `${(read.longest.seconds * 1000).toFixed(1)} ms (${read.longest.part})`;
  return [
    `warm-up: ${read.done} of ${read.listed.length} parts in ${read.slices.length} slices, ${(read.seconds * 1000).toFixed(0)} ms`,
    `the longest slice: ${longest}`,
    ...read.heard.map((line) => `warm-up heard: ${line}`),
  ];
}
