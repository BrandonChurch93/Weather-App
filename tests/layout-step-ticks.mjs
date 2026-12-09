// The ticks of the display about a step of layout, judged with no browser (tests/layout-step.mjs calls this; its own
// rows are tests/layout-step-ticks.test.mjs).
//
// WHY THE COUNT IS TAKEN AT THE SIZE'S ARRIVAL. A page at rest draws a frame whenever its gate lets it. The check on
// the built app once took "the frames at the step" from a read of the page made two calls of the browser before the
// size was set; a frame the page at rest drew in that gap was then counted against the walk, though every tick of the
// walk counted the same frames (the whole run of Dec 8, 2026, 9:08 PM MT, iPhone to iPad: 144 at the early read, 145 on
// the second tick after it, 145 on all 64 ticks of the walk). The claim is of the walk: from the instant the size
// reaches the page, no frame. So the count is the one noted at that instant, in the page, before the app's own
// listener runs. What the page drew at rest before it is told beside the check and asserted nowhere.

/**
 * @param {{ walking: boolean, frames: number }[]} ticks  every tick of the display from the test's early read on
 * @param {number} early  the frames drawn at the test's early read
 * @param {{ frames: number, ticks: number }[]} sized  each arrival of a size since that read: the frames drawn then and
 *   how many of `ticks` had been counted before it
 * @returns {{ walked: object[], lead: object[], atStep: number | null, atRest: number | null, held: boolean }}
 *   `walked` the ticks with the walk in hand, `lead` those before its first, `atStep` the frames at the arrival the walk
 *   began in (the last one no later than the walk's first tick; with no tick of a walk, the first), `atRest` the frames
 *   drawn between the early read and that arrival, `held` whether an arrival was seen and every tick of the walk
 *   counts exactly its frames
 */
export function walkFrames(ticks, early, sized) {
  const walked = ticks.filter((tick) => tick.walking);
  const first = walked.length === 0 ? null : ticks.indexOf(walked[0]);
  const lead = first === null ? [] : ticks.slice(0, first);
  const before = first === null ? sized.slice(0, 1) : sized.filter((one) => one.ticks <= first);
  const atStep = before.length === 0 ? null : before[before.length - 1].frames;
  return { walked, lead, atStep, atRest: atStep === null ? null : atStep - early, held: atStep !== null && walked.every((tick) => tick.frames === atStep) };
}

/** The rule before, kept for the row that shows what it took for a frame of the walk: every tick of the walk counts the early read's frames. */
export const heldByEarlyRead = (ticks, early) => ticks.filter((tick) => tick.walking).every((tick) => tick.frames === early);
