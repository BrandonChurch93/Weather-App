// THE MOON IN A KIND'S PLACE BY NIGHT (the lead's ruling D687, Dec 12, 2026, 6:46 PM MT): at night the sun's ball does
// not stand in Haze's or Smoke's sky; the Moon ball stands at the sun ball's seat when the place's moon is over the
// horizon at that hour, with the place's own phase, and the kind's air stands alone when the moon is down. This file is
// the stage's rule alone: WHEN the ball stands and how much of it. The ball itself is the family's row `moon-ball`
// (src/world/family, the Moon screen's ball); the air in front of it is the kind's own veil.

import { moonState, sunPosition } from '../data/astro';
import type { SceneInput } from './contract';
import { MOON_LIT_WHOLE } from './instruments.settings';

/**
 * `wholeDeg`, `goneDeg`: the sun's height (degrees, with the air's bending) from which and at which the Moon comes: none
 * while the sun is up, whole by the end of civil twilight, eased between and level at both ends. The same two heights as
 * the family's `KIND_SUN_NIGHT` (the sun's fire goes as the Moon comes; tests/kind-moon.test.ts holds them equal).
 * `upDeg`: the moon's own height over which it is up. `widthShare`: the ball's width, a share of the kind's orb box
 * (D687: about 0.5 of the sculpture's width, which is the orb box's own, so the whole of it).
 */
export const KIND_MOON = { wholeDeg: 0, goneDeg: -6, upDeg: 0, widthShare: 1 } as const;

export interface KindMoon {
  /** How much of the Moon stands, over 0 up to 1. */
  show: number;
  /** The lit share, 0 dark to 1 full; null where nothing tells it. */
  lit: number | null;
  /** True for a moon that grows; null where nothing tells it. */
  waxing: boolean | null;
}

/** How much of the Moon stands at a sun height: 0 from `wholeDeg` up, 1 from `goneDeg` down. */
export function kindMoonShow(sunDeg: number): number {
  const t = Math.min(1, Math.max(0, (KIND_MOON.wholeDeg - sunDeg) / (KIND_MOON.wholeDeg - KIND_MOON.goneDeg)));
  return t * t * (3 - 2 * t);
}

/**
 * The Moon that stands in a kind's place at the frame's instant and place, or null: by day, and by night with the moon
 * down. The phase is the place's own value (`moon.lit`, a percent, and `moon.phase`, whose raw is the growing), as the
 * Moon screen reads it; with no value on hand, the sky's own (src/data/astro: the lit share alone, the growing untold).
 */
export function kindMoon(input: Pick<SceneInput, 'worldMs' | 'place' | 'values'>): KindMoon | null {
  const show = kindMoonShow(sunPosition(input.worldMs, input.place).altitudeDeg);
  if (!(show > 0)) return null;
  const moon = moonState(input.worldMs, input.place);
  if (!(moon.altitudeDeg > KIND_MOON.upDeg)) return null;
  const lit = input.values?.get('moon.lit')?.raw, waxing = input.values?.get('moon.phase')?.raw;
  return { show, lit: typeof lit === 'number' ? lit / MOON_LIT_WHOLE : moon.litFraction, waxing: typeof waxing === 'boolean' ? waxing : null };
}
