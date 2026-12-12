// The level a live page draws at (kit/03-METHOD.md, part 16 and The live picture; fault 147, the lead's order of
// Dec 6, 2026, 7:10 PM MT). `high`, `medium` and `low` change only numbers. A short probe of `tiers.probeFrames`
// frames on a small test scene, before the page's first frame, picks the level a page starts at; after that the
// level steps down after 2 s under its floor and up again after 10 s well over it, not counting the first 2 s
// after drawing starts again (in the product: never up again to a level it stepped down from, `LEVEL_ONCE`). Capture never comes here: its level is forced and its stills are a function of
// the frame number alone.
// This file holds no page, no card and no clock: it is handed seconds and says a level.
import type { Level } from '../core/config';

/**
 * A live page steps its level by the rule below (`level-steps` in parts/PARTS.json; METHOD part 16). A FIRST FORM
 * (Dec 11, 2026; the stand-in of Dec 6, 2026, 7:22 PM MT ended with it): a step still makes the pipeline anew and
 * builds the tower's and the rod's meshes in its frame (fault 149, open), against METHOD part 16 ("a change of level
 * makes nothing new"), so the frame of a step is a long one. For that reason the product steps with `LEVEL_ONCE`: a
 * level it stepped down from is not stepped up to again while the page stands, so a card that holds one level and not
 * the next takes one long frame and not one every dozen seconds.
 */
export const LEVEL_STEPS = true;
/** The product's rule does not step up again to a level it stepped down from (see `LEVEL_STEPS`). A builder's word (`level=from-high`) runs the plain rule. */
export const LEVEL_ONCE = true;

/** The three levels, heaviest first. */
export const LEVELS: readonly Level[] = ['high', 'medium', 'low'];

/** Under its floor this long, a level steps down (METHOD part 16), seconds. */
export const LEVEL_DOWN_SECONDS = 2;
/** Well over this long, a level steps up again (METHOD part 16), seconds. */
export const LEVEL_UP_SECONDS = 10;
/** The first seconds after drawing starts again are not counted (METHOD part 16). */
export const LEVEL_QUIET_SECONDS = 2;
/**
 * "Well over": the rate a level steps up at, as a share of the floor of the level it would step up to. A starting
 * number of the frame's builder (METHOD gives the words and no number): 1.1, so `medium` steps up at 55 frames a
 * second and `low` at 44, both under the 60 a common display can show.
 */
export const LEVEL_WELL_OVER = 1.1;
/** The rate is read over the frames of this many seconds before now: one slow frame among fast ones is not a slow card. */
export const LEVEL_RATE_SECONDS = 1;

/**
 * "Far under": a rate under this share of the LOWEST floor. A card that slow at a heavier level is not helped by
 * one step: it steps straight to the lowest level, in one step and one long frame, and not level by level with the
 * rule's wait at each (read Dec 11, 2026: a page that drew 3 frames a second took the wait twice). A starting
 * number of the frame's builder: 0.5, so under 15 frames a second with the floors of the config.
 */
export const LEVEL_FAR_UNDER = 0.5;

/** A word of the address that forces a level: no probe is run and the level never steps (src/app/address.ts, `levelOf`). */
export type LevelWord = Level;

/** What the probe found, for the page's readout. */
export interface LevelProbe {
  /** The frames the probe drew: `tiers.probeFrames`, or fewer where it ran out of time. */
  frames: number;
  seconds: number;
  /** Frames a second over the whole probe. */
  rate: number;
  /** True where the probe ended at its longest time before it drew every frame: the rate is under the lowest floor. */
  cut: boolean;
}

/**
 * The longest the probe may run, seconds: the time its frames take at the lowest floor. A card that has not drawn
 * them by then draws under that floor whatever the rest would take, so the probe ends there and the level is the
 * lowest. (On a card with no graphics chip a frame of the test scene can take a second; 90 of them is no probe.)
 */
export function probeMostSeconds(frames: number, floors: Record<Level, number>): number {
  return frames / floors.low;
}

/** The level a probe picks: the heaviest whose floor its rate holds, the lowest where it holds none. */
export function pickLevel(probe: { rate: number }, floors: Record<Level, number>): Level {
  for (const level of LEVELS) if (probe.rate >= floors[level]) return level;
  return 'low';
}

/** The next heavier level, or null at the heaviest. */
export function heavier(level: Level): Level | null {
  const at = LEVELS.indexOf(level);
  return at > 0 ? LEVELS[at - 1] : null;
}

/** The next lighter level, or null at the lightest. */
export function lighter(level: Level): Level | null {
  const at = LEVELS.indexOf(level);
  return at < LEVELS.length - 1 ? LEVELS[at + 1] : null;
}

/** One step the rule took. */
export interface LevelStep {
  from: Level;
  to: Level;
  atSeconds: number;
  /** The rate that held for the rule's time, frames a second, at the frame of the step. */
  rate: number;
}

export interface LevelRead {
  level: Level;
  /** How the page came by the level it started at: the probe, a word of the address, or neither (capture, the film, the probe page). */
  by: 'probe' | 'word' | 'forced';
  probe: LevelProbe | null;
  /** Frames a second over the last `LEVEL_RATE_SECONDS`; null while nothing is counted. */
  rate: number | null;
  /** Seconds the rate has stood under the level's floor, and well over the next heavier level's; 0 while it does not. */
  underSeconds: number;
  overSeconds: number;
  steps: LevelStep[];
}

export interface LevelRule {
  /**
   * After a frame was drawn, at the clock's seconds: the level to draw the next frame at, when this frame ends a
   * step; else null.
   */
  drew(nowSeconds: number): Level | null;
  /** Drawing starts again (the page's first frame, a tab shown again, the opening's hold let go): the next seconds are not counted. */
  starts(nowSeconds: number): void;
  read(): LevelRead;
}

/**
 * The rule that steps a level. `steps` false (a level forced by a word of the address) keeps the level for good
 * and still reads the rate. `once` true: a level stepped down from is not stepped up to again.
 */
export function createLevelRule(start: Level, floors: Record<Level, number>, by: LevelRead['by'], probe: LevelProbe | null, steps = true, once = false): LevelRule {
  let level = start;
  /** The levels stepped down from (`once`). */
  const left = new Set<Level>();
  /** The frames of the last `LEVEL_RATE_SECONDS`, the clock's seconds at each, oldest first. */
  let drawn: number[] = [];
  /** Nothing is counted before this. */
  let quietUntil: number | null = null;
  let underSince: number | null = null;
  let overSince: number | null = null;
  let rate: number | null = null;
  let last: number | null = null;
  const taken: LevelStep[] = [];
  const begin = (now: number) => {
    quietUntil = now + LEVEL_QUIET_SECONDS;
    drawn = [];
    underSince = null;
    overSince = null;
    rate = null;
  };
  return {
    starts(now) { begin(now); },
    drew(now) {
      last = now;
      // The page's first frame is a start of drawing.
      if (quietUntil === null) begin(now);
      if (now < quietUntil!) return null;
      drawn.push(now);
      while (drawn.length > 0 && drawn[0] <= now - LEVEL_RATE_SECONDS) drawn.shift();
      // The rate is read once the count spans its time: until then a frame or two say nothing.
      if (now - quietUntil! < LEVEL_RATE_SECONDS) return null;
      rate = drawn.length / LEVEL_RATE_SECONDS;
      const up = heavier(level), down = lighter(level);
      if (down !== null && rate < floors[level]) underSince ??= now; else underSince = null;
      if (up !== null && rate >= floors[up] * LEVEL_WELL_OVER) overSince ??= now; else overSince = null;
      if (!steps) return null;
      // Far under the lowest floor the step down goes straight to the lowest level (`LEVEL_FAR_UNDER`).
      const lowest = LEVELS[LEVELS.length - 1];
      const fall = down !== null && rate < floors[lowest] * LEVEL_FAR_UNDER ? lowest : down;
      const to = underSince !== null && now - underSince >= LEVEL_DOWN_SECONDS ? fall : overSince !== null && now - overSince >= LEVEL_UP_SECONDS && !(once && up !== null && left.has(up)) ? up : null;
      if (to === null) return null;
      if (to === fall) left.add(level);
      taken.push({ from: level, to, atSeconds: now, rate });
      level = to;
      // The frame after a step is a start of drawing: what the step itself cost is not counted against the new level.
      begin(now);
      return to;
    },
    read: () => ({
      level, by, probe, rate,
      underSeconds: underSince !== null && last !== null ? last - underSince : 0,
      overSeconds: overSince !== null && last !== null ? last - overSince : 0,
      steps: taken.map((step) => ({ ...step })),
    }),
  };
}

/** The probe's count, frame by frame: handed the clock's seconds after each frame of the test scene, it says when the probe has ended. */
export function createProbeCount(frames: number, floors: Record<Level, number>, startSeconds: number): { drew(nowSeconds: number): LevelProbe | null } {
  const most = probeMostSeconds(frames, floors);
  let count = 0;
  return {
    drew(now) {
      count += 1;
      const seconds = now - startSeconds;
      if (count < frames && seconds < most) return null;
      const cut = count < frames;
      return { frames: count, seconds, rate: seconds > 0 ? count / seconds : Number.POSITIVE_INFINITY, cut };
    },
  };
}
