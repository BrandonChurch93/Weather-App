// THE WIND SCREEN'S `gust` (settings: WIND_GUST in ../instruments.settings.ts; kit/spec/MOTION.md 6.1, Loop and events: "`gust`: 2 per schedule when gusts
// are at least 1.5 times the wind, else none; 2 beats; the streams gain exactly one extra pass and the swing doubles"; Reduced motion: "No `gust`").
// A first form by the small things' builder, Dec 12, 2026. Pure: the Wind scene reads how far a gust has run from the motion time alone and hands
// the arrow its wider swing and the figure the push of its streams' light.

import { BEATS_PER_BAR } from '../../core/settings';
import { WIND_GUST } from '../instruments.settings';

const smooth = (t: number): number => { const c = Math.min(1, Math.max(0, t)); return c * c * (3 - 2 * c); };

/** True when the wind gusts enough for the event: both speeds told and the gusts at least `ratio` times the wind (and over it). */
export function windGusts(windMph: unknown, gustMph: unknown): boolean {
  return typeof windMph === 'number' && typeof gustMph === 'number' && Number.isFinite(windMph) && Number.isFinite(gustMph) && gustMph > windMph && gustMph >= WIND_GUST.ratio * windMph;
}

/** How far a `gust` has run at `motionBars`, 0 to 1 (0 its start), or null where none runs: `perSchedule` of them evenly apart in every `scheduleBars` bars, the first at beat `atBeat`, each `beats` long. */
export function windGustShare(windMph: unknown, gustMph: unknown, motionBars: number, reduced = false): number | null {
  if (reduced || !windGusts(windMph, gustMph)) return null;
  const G = WIND_GUST, every = (G.scheduleBars * BEATS_PER_BAR) / G.perSchedule, beat = motionBars * BEATS_PER_BAR - G.atBeat, since = beat - Math.floor(beat / every) * every;
  return since < G.beats ? since / G.beats : null;
}

/** What the arrow's swing is multiplied by while a gust runs: 1 at its two ends, `swing` (the kit's doubling) through its middle, rising and easing over the share `ends` of it. No gust: 1. */
export function gustSwing(share: number | null): number {
  return share === null ? 1 : 1 + (WIND_GUST.swing - 1) * smooth(share / WIND_GUST.ends) * smooth((1 - share) / WIND_GUST.ends);
}

/** How far the streams' light is pushed on by a gust, in passes: from 0 at its start to exactly 1 at its end, slow to start and slow to stop. No gust: 0 (a whole pass on is the same picture). */
export function gustPush(share: number | null): number {
  return share === null ? 0 : smooth(share);
}
