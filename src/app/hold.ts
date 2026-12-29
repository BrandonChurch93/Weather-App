// A page opened at the Map holds its opening until the scene in view is whole (fault 128 B; the lead's order of
// Dec 6, 2026, 1:32 PM MT; kit/05-ARCHITECTURE.md, Load order: "behind the preloader, the scene of the screen and
// kind in view"). A part of the world that is read from a file (the Map's land) draws nothing until the file has
// come. The opening leaves the land out of its first frames (they are the icon's blue and the cloud, src/motion/
// opening.ts) and brings it in with the sky and the water, so the land is first asked for in the frame that begins
// to open the blue: with a slow file the blue opened on a sea.
//
// The page looks at every frame it draws while the opening runs. The first one that holds a part which asked for a
// file and cannot draw yet is not shown: the picture before it is drawn again in its place (the page's first frame
// has none before it: there the page is not shown), the page's clock stands still, and no frame is drawn until
// every such part can draw (src/ui/frame/land.ts, `partCanDraw`) or the longest hold has run out. Then the clock
// goes on from where it stood, so the opening loses no beat: the blue opens with its land. A page holds once. The
// visitor's tap or key ends the hold at once, as it ends the opening (kit/spec/MOTION.md 9.3).
//
// A page whose frames lack nothing is never held. A page told `gate=off` is never held: there every tick draws (a
// page whose time a check steps). This file holds no page: it is handed what a frame lacks and a clock's seconds.

import type { InjectedClock } from '../core/time';
import { advanceLiveMotion, liveMotionBars, liveSecondsOfBars } from '../motion';
import { LIVE_FRAME_CAP_SECONDS } from '../motion/settings';

/**
 * Motion time one frame on, live (kit/spec/MOTION.md 2.1, A page that was not being drawn): by the real time since
 * the frame before, and by no more than the cap (`advanceLiveMotion`, src/motion/clock.ts). Never back.
 */
export const liveAdvance = (seconds: number, sinceSeconds: number): number => liveSecondsOfBars(advanceLiveMotion(liveMotionBars(seconds), sinceSeconds));

/** The reader's pace is read from its last gaps between drawn frames, this many. START. */
export const PACE_FRAMES = 5;
/** A pace is said only from this many gaps on; before, a frame goes on by the kit's cap alone. START. */
export const PACE_FRAMES_LEAST = 3;
/** A frame may take the clock on by the reader's own pace and this much more. START. */
export const PACE_SLACK = 1.5;
/** However slow the reader, a frame takes the clock on by no more than this, seconds. START. */
export const PACE_MOST_SECONDS = 1;
/**
 * The most one frame may take motion time on, live, seconds (the lead's D829, Dec 12, 2026). The kit's cap (MOTION 2.1,
 * 0.1 s for any one frame) is there so that after a hidden tab, a sleep or one frame that ran long nothing jumps. On
 * a reader that draws fewer than ten frames a second EVERY frame is longer than the cap, so motion time ran slow by
 * that much: SEEN at 1.2 frames a second, a page move of 2.5 s took 25 frames, 20 s of the old page under a tab pill
 * that already said Map. So the cap follows the reader's own steady pace: the middle of its last `PACE_FRAMES` gaps
 * and `PACE_SLACK` of it, never under the kit's cap, never over `PACE_MOST_SECONDS`. One long frame, or one gap of a
 * hidden tab, does not move the middle of five, so it is capped as before; a reader that is slow frame after frame
 * runs by the wall clock.
 */
export function paceCap(gaps: readonly number[]): number {
  if (gaps.length < PACE_FRAMES_LEAST) return LIVE_FRAME_CAP_SECONDS;
  const sorted = [...gaps].sort((a, b) => a - b);
  const middle = sorted[Math.floor(sorted.length / 2)];
  return Math.min(PACE_MOST_SECONDS, Math.max(LIVE_FRAME_CAP_SECONDS, middle * PACE_SLACK));
}

/**
 * The picture's clock: the page's own motion time, over the one injected live clock. It can stand still (the hold),
 * and where it is given `advance` it goes on frame by frame, by the time since the frame before and by no more than
 * the cap (kit/spec/MOTION.md 2.1, A page that was not being drawn): after a hidden tab, a sleep or a frame that ran
 * long, motion goes on from where it stopped and nothing jumps. World time is never read from it.
 */
export interface HeldClock extends InjectedClock {
  /** A frame is about to be drawn: the clock goes on to it. Nothing while it stands, and nothing where no `advance` was given. */
  frame(): void;
  /**
   * Goes on by `seconds` more with no frame drawn, in pieces of the kit's cap: for a change of view that runs out of
   * sight (src/app/main.tsx, behind the simple picture), which nobody watches and nothing waits out. Nothing while it
   * stands, before its first frame, or where no `advance` was given.
   */
  pass(seconds: number): void;
  /** Stands at `atSeconds` (a time this clock has already said) until `release()`. */
  hold(atSeconds: number): void;
  /** Goes on from where it stood. Nothing where it runs. */
  release(): void;
  /** The seconds this clock runs behind the one under it: what its holds and its cap took. */
  behindSeconds(): number;
}

/**
 * `advance(seconds, sinceSeconds)`: the clock's time one frame on, `sinceSeconds` after the frame before. Left out, the
 * clock is the one under it less what its holds took, read as it is asked (a page whose time a check steps).
 */
export function createHeldClock(base: InjectedClock, advance?: (seconds: number, sinceSeconds: number) => number, capOf?: (gaps: readonly number[]) => number): HeldClock {
  // `capOf` (the live page's `paceCap`): the most one frame takes the clock on, from the gaps of the frames before
  // it. The time is walked on in pieces no longer than the kit's cap, so `advance` is asked nothing it would cut.
  const gaps: number[] = [];
  let behind = 0;
  let stands: number | null = null;
  // Where it goes on frame by frame: its time at the frame drawn last, and the base's time at that frame.
  let now: number | null = null;
  let last = 0;
  const runs = (): number => (advance ? now ?? base.seconds() : base.seconds() - behind);
  return {
    seconds: () => stands ?? runs(),
    frame() {
      if (!advance || stands !== null) return;
      const at = base.seconds();
      if (now === null) now = at;
      else if (!capOf) now = advance(now, at - last);
      else {
        const since = Math.max(at - last, 0);
        let left = Math.min(since, capOf(gaps));
        while (left > 1e-9) {
          const piece = Math.min(left, LIVE_FRAME_CAP_SECONDS);
          now = advance(now, piece);
          left -= piece;
        }
        gaps.push(Math.min(since, PACE_MOST_SECONDS));
        if (gaps.length > PACE_FRAMES) gaps.shift();
      }
      last = at;
    },
    pass(seconds) {
      if (!advance || stands !== null || now === null) return;
      let left = seconds;
      while (left > 1e-9) {
        const piece = Math.min(left, LIVE_FRAME_CAP_SECONDS);
        now = advance(now, piece);
        left -= piece;
      }
    },
    hold(atSeconds) { stands = atSeconds; },
    release() {
      if (stands === null) return;
      behind = base.seconds() - stands;
      now = stands;
      last = base.seconds();
      stands = null;
    },
    behindSeconds: () => base.seconds() - (stands ?? runs()),
  };
}

export interface OpeningHoldRead {
  /** True while the page waits and draws nothing. */
  held: boolean;
  /** The seconds the page waited, so far or in all; 0 where it never did. */
  heldSeconds: number;
  /** The ticks at which it was still waiting. */
  ticks: number;
  /** True where the longest hold ran out and the page went on without what it waited for. */
  ranOut: boolean;
  /**
   * How the hold ended: `land`, what it waited for could draw; `limit`, the longest hold ran out; `ended`, it was ended
   * at once (the visitor acted, or the picture before the frame lacked the part too). Null while it runs or never ran.
   */
  endedBy: 'land' | 'limit' | 'ended' | null;
  /** The parts it waits or waited for, by name. */
  lacking: readonly string[];
  /** The frames it looked at, the one it held at among them. */
  frames: number;
}

export interface OpeningHold {
  /** True while the page still looks at the frames it draws: it has not held yet, and the opening has not ended whole. */
  watching(): boolean;
  /** True while the page waits. */
  held(): boolean;
  /**
   * A look at a frame just drawn. `lacking`: the parts in it that asked for a file and cannot draw. `opening`: whether
   * the opening runs in it. True where the page holds from this frame; a frame that lacks nothing after the opening
   * ends the watch.
   */
  drew(lacking: readonly string[], opening: boolean): boolean;
  /** A look at a tick while held: `inHand` is whether every part waited for can draw. True while the page still waits. */
  waits(inHand: boolean): boolean;
  /** Ends a hold at once (the visitor acted, or the picture before could not be drawn again). Nothing where none runs. */
  end(): void;
  read(): OpeningHoldRead;
}

/** `limitSeconds`: the longest hold, in `seconds`' own time; 0 or `off` true: the page is never held. */
export function createOpeningHold(limitSeconds: number, seconds: () => number, off = false): OpeningHold {
  let began: number | null = null;
  let ended: number | null = null;
  let ticks = 0;
  let frames = 0;
  let ranOut = false;
  let endedBy: OpeningHoldRead['endedBy'] = null;
  let lacks: readonly string[] = [];
  let done = off || !(limitSeconds > 0);
  const held = () => began !== null && ended === null;
  const end = (by: OpeningHoldRead['endedBy'] = 'ended') => {
    if (!held()) return;
    ended = seconds();
    endedBy = by;
    done = true;
  };
  return {
    watching: () => !done && began === null,
    held,
    drew(lacking, opening) {
      if (done || began !== null) return false;
      frames += 1;
      if (lacking.length > 0) {
        began = seconds();
        lacks = [...lacking];
        return true;
      }
      if (!opening) done = true;
      return false;
    },
    waits(inHand) {
      if (!held()) return false;
      if (inHand || seconds() - began! >= limitSeconds) {
        ranOut = !inHand;
        end(inHand ? 'land' : 'limit');
        return false;
      }
      ticks += 1;
      return true;
    },
    end: () => end(),
    read: () => ({ held: held(), heldSeconds: began === null ? 0 : (ended ?? seconds()) - began, ticks, ranOut, endedBy, lacking: lacks, frames }),
  };
}

/** What the page's tick hands the look at a frame it has just drawn (src/app/main.tsx). */
export interface HoldTick {
  clock: HeldClock;
  hold: OpeningHold;
  /** Draws a frame at the clock's time. */
  draw(): void;
  /** The parts in the frame drawn last that asked for a file and cannot draw yet. */
  lacking(): readonly string[];
  /** Whether the opening runs in the frame drawn last. */
  openingRuns(): boolean;
  /** Hides the page, or shows it. */
  unseen(hidden: boolean): void;
  /** The hold is over: the clock goes on and the page is shown. */
  letGo(): void;
}

/**
 * The tick's look at the frame it has just drawn at the clock's `at`; `shownAt` is the clock's time of the frame
 * shown last, null before the first. While the opening is watched, a frame that holds a part which cannot draw yet
 * is not shown: the picture before it is drawn again in its place and the clock stands there (the page's first frame
 * has none before it: there the page is not shown). Where the picture before lacks the part too there is no hold.
 * True where the page holds from this frame: the tick shows nothing and draws no more until the hold is over.
 */
export function holdsAtFrame(tick: HoldTick, at: number, shownAt: number | null): boolean {
  if (!tick.hold.watching() || !tick.hold.drew(tick.lacking(), tick.openingRuns())) return false;
  if (shownAt === null) {
    // The page's first frame: there is no picture before it, so the page is not shown.
    tick.clock.hold(at);
    tick.unseen(true);
  } else {
    tick.clock.hold(shownAt);
    tick.draw();
    // The picture before lacks it too: no hold.
    if (tick.lacking().length > 0) { tick.hold.end(); tick.letGo(); }
  }
  return tick.hold.held();
}

/** How many of motion time's caps two frames running must each take, shown to shown, for the page to end its own opening. A first number. */
export const OPENING_SLOW_CAPS = 5;
/** How many such frames running. One alone (a tab come back to, one long frame) is not a slow card. */
export const OPENING_SLOW_RUN = 2;

/**
 * A card that cannot play the opening (the lead's D530, Dec 11, 2026; lab/frame/slow-opening.md). Motion time takes
 * no more than `capSeconds` from any one frame (kit/spec/MOTION.md line 111), so where a frame costs more than that
 * the opening's beats are counted in frames. `shown(wall)` is told the wall's seconds at each frame shown while the
 * opening runs and answers true once: when `OPENING_SLOW_RUN` frames running were each shown more than
 * `OPENING_SLOW_CAPS` caps after the one before. The page then ends its opening as a visitor's tap does (MOTION 9.3).
 */
export function createSlowOpening(capSeconds: number): { shown(wallSeconds: number): boolean; cut(): boolean; slow(): boolean } {
  let before: number | null = null, run = 0, cut = false;
  return {
    shown(wallSeconds) {
      if (cut) return false;
      run = before !== null && wallSeconds - before > OPENING_SLOW_CAPS * capSeconds ? run + 1 : 0;
      before = wallSeconds;
      if (run < OPENING_SLOW_RUN) return false;
      cut = true;
      return true;
    },
    cut: () => cut,
    /** Whether the frame shown last came slowly after the one before it, or the rule has fired: the cover's word to stay (src/app/main.tsx). */
    slow: () => cut || run > 0,
  };
}

/**
 * Whether the cover leaves onto the frame just shown (the lead's order of Dec 11, 2026, 4:54 PM MT: the cover stays,
 * with the page's type and a bar that can be read, until the world's first frame is drawn; kit/01-SUBJECT.md line 119).
 * `drewOpening`: the frame drew the opening's own picture, not the world whole. `slow`: `createSlowOpening`'s word
 * after that frame. A frame of the world: yes. A frame of the opening: never the first one (nothing has said yet how
 * long a frame takes), and after it only where the card draws at speed, so the opening plays in its own time. A slow
 * card's opening frames never lose the cover: the rule ends that opening, and the next frame is the world's.
 */
export function coverLeaves(first: boolean, drewOpening: boolean, slow: boolean): boolean {
  if (!drewOpening) return true;
  return !first && !slow;
}
