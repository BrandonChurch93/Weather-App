// STAND-IN. The test world's one entry (lead's ruling D15, Dec 5, 2026). The
// scene is the heavy test scene of Phase 0, steps 17 and 18 (the passes of `../pipeline.ts`): one
// glass cloud with vapour inside it, its rain with rings and crowns, the sea,
// a dusk sky and the bow. The whole scene is one stand-in, listed in
// parts/PARTS.json as `test-world`; what inside it is not the kit's method is
// named in `../shared/standins.ts` (STAND_INS, NOT_BUILT) and given by `info()`.
// It is replaced by the stage and the world's parts in Phase 2 and Phase 3.

import type { WebGLRenderer } from 'three';
import { minutesOfLocalDay, parseInstant } from '../../core/time';
import { utcOffsetMinutes } from '../../data/zones';
import { createPipeline, type PipelineConfig } from '../pipeline';

/** The place in whose day the test world's moment is read (the showcase's own place). */
const TEST_WORLD_PLACE = 'denver-co';

/** The flag every stand-in carries in code. */
export const STAND_IN = true;
export const PART_NAME = 'test-world';

export interface TestWorldOptions {
  renderer: WebGLRenderer;
  config: unknown;
  seed: number;
  /** CSS px. */
  width: number;
  height: number;
  pixelRatio: number;
  /** Capture draws at the full pixel ratio and step count; a live page keeps the caps of `tiers.budgets`. */
  capture?: boolean;
  level?: 'high' | 'medium' | 'low';
}

export interface TestWorld {
  /** `worldTimeMinutes` is minutes of the place's own day, 0 to 1440. */
  render(motionTimeBars: number, worldTimeMinutes: number): void;
  dispose(): void;
  info(): object;
}

interface KindsConfig { kinds: { rainbow: { testTime: string } } }

/** Minutes in a day. */
const DAY_MINUTES = 1440;

export function createTestWorld(options: TestWorldOptions): TestWorld {
  const heavy = createPipeline({ ...options, config: options.config as PipelineConfig });
  // The heavy scene counts world time in minutes from the Unix epoch and stands
  // at the moment of `kinds.rainbow.testTime`. The app gives minutes of the
  // place's day (the stand-in `place-clock`), so the sun is moved by the
  // difference from the moment's own minute of the day, taken the short way
  // round the day. No state is kept between frames.
  const momentMs = parseInstant((options.config as KindsConfig).kinds.rainbow.testTime);
  const momentMinutes = momentMs / 60000;
  // The place's own clock at the moment, from the zones' table (D102, D112): no offset is written here.
  const offsetMinutes = utcOffsetMinutes(TEST_WORLD_PLACE, momentMs);
  if (offsetMinutes === null) throw new Error(`test world: no zone for the place ${TEST_WORLD_PLACE}`);
  const momentOfDay = minutesOfLocalDay(momentMs, offsetMinutes);
  return {
    render(motionTimeBars, worldTimeMinutes) {
      let moved = worldTimeMinutes - momentOfDay;
      if (moved > DAY_MINUTES / 2) moved -= DAY_MINUTES;
      if (moved < -DAY_MINUTES / 2) moved += DAY_MINUTES;
      heavy.render(motionTimeBars, momentMinutes + moved);
    },
    dispose: () => heavy.dispose(),
    info: () => ({ part: PART_NAME, standIn: STAND_IN, ...heavy.info() }),
  };
}
