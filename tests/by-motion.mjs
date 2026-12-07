// A WAIT ON A REAL-TIME PAGE, BOUND TO THE PAGE'S OWN MOTION AND NOT TO THE WALL (fault 139; the lead's order of
// Dec 6, 2026, 5:32 PM MT: "each bound to the move's end by frames and not to 60 s of the wall, with the cap on").
//
// Live, a page's motion goes on by no more than the cap a frame (MOTION 2.1, A page that was not being drawn;
// `LIVE_FRAME_CAP_SECONDS` of src/motion/settings.ts; src/app/hold.ts, `liveAdvance`). On a card whose frame takes
// seconds a move of 4 beats is then twenty frames and more, a minute of the wall, where it was one frame or two; a wait
// of so many seconds of the wall for a move's end says nothing of the move. `byMotion` waits for what a check is to
// find and gives up when the page's motion time has gone on by more beats than the move may take: under the cap that
// is a count of frames (five frames a beat at the least at 120 beats a minute), and on a quick card it is the same
// beats. The wall is read for one thing only: a page that draws no frame at all for `STALL_MS` has stopped.
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { ROOT } from '../tools/lib/facts.mjs';

const numberOf = (file, name) => {
  const found = new RegExp(`export const ${name} = ([0-9.]+);`).exec(readFileSync(join(ROOT, file), 'utf8'));
  if (!found) throw new Error(`by-motion: ${name} was not found in ${file}`);
  return Number(found[1]);
};
/** The cap on one live frame's motion, s, and the beats of a bar: read from the source, so the check and the page stand on one number. */
export const CAP_SECONDS = numberOf('src/motion/settings.ts', 'LIVE_FRAME_CAP_SECONDS');
export const BEATS_PER_BAR = numberOf('src/core/settings.ts', 'BEATS_PER_BAR');
/** A page that has drawn no frame for this long, ms of the wall, has stopped: the one reading of the wall here. */
export const STALL_MS = 180000;
/**
 * The most beats of motion a wait for one move's end is given: four moves of a screen's length (`SCREEN_BEATS`, 4),
 * so a move that follows another (the hand's way back to now, then the screen's) and the beat a live move may be
 * lengthened by are inside it. Under the cap: 80 frames at the least.
 */
export const MOVE_MOST_BEATS = 16;

/** What the page says of its clock and its frames. */
const clockOf = (page) => page.evaluate(() => {
  const info = window.drawn.info();
  return { bars: info.motionTime, frames: info.framesDrawn };
});

/**
 * Waits until `found(arg)` holds in the page. Gives up when the page's motion time has gone on by more than `beats`
 * since the wait began (it looks once more first, so what the last frame brought is not missed), or when the page
 * has drawn no frame for `stallMs`. Never throws for a wait that ran out.
 * Returns `{ ok, beats, frames, stalled }`: the beats of motion and the frames drawn while it waited.
 */
export async function byMotion(page, found, arg, beats = MOVE_MOST_BEATS, { stallMs = STALL_MS, everyMs = 50, now = Date.now, sleep = (ms) => new Promise((done) => setTimeout(done, ms)) } = {}) {
  const first = await clockOf(page);
  let last = first;
  let frameAt = now();
  const told = (ok, stalled) => ({ ok, beats: (last.bars - first.bars) * BEATS_PER_BAR, frames: last.frames - first.frames, stalled });
  for (;;) {
    if (await page.evaluate(found, arg)) {
      last = await clockOf(page);
      return told(true, false);
    }
    const read = await clockOf(page);
    if (read.frames !== last.frames) frameAt = now();
    last = read;
    if ((last.bars - first.bars) * BEATS_PER_BAR > beats) return told(Boolean(await page.evaluate(found, arg)), false);
    if (now() - frameAt > stallMs) return told(false, true);
    await sleep(everyMs);
  }
}

/** The words of a wait that ran out, for a check's failure line. */
export const ranOut = (wait, beats = MOVE_MOST_BEATS) => (wait.stalled
  ? `the page drew no frame for ${STALL_MS / 1000} s (${wait.frames} frames and ${wait.beats.toFixed(1)} beats of motion into the wait)`
  : `not within ${beats} beats of the page's motion (${wait.frames} frames drawn, ${wait.beats.toFixed(1)} beats gone)`);

/** The page stands: no opening and no move. */
export const AT_REST = () => { const info = window.drawn.info(); return (info.opening ?? null) === null && (info.move ?? null) === null; };
