// THE WIND ARROW'S SWING (settings: ARROW_SWING in ../instruments.settings.ts; kit/spec/MOTION.md 6.1). A line of the small things'
// builder, Dec 12, 2026. Pure: the Wind scene turns the arrow's two boxes about the ring's hub by this many degrees more than the heading.

import { BEATS_PER_BAR } from '../../core/settings';
import { ARROW_SWING } from '../instruments.settings';

/** How wide the arrow swings either way, degrees: the kit's 2 and half a degree for each mph the gusts are over the wind, never over `mostDeg`; with no speeds told, the 2 alone. */
export function arrowSwingWideDeg(windMph: unknown, gustMph: unknown): number {
  const over = typeof windMph === 'number' && typeof gustMph === 'number' && Number.isFinite(windMph) && Number.isFinite(gustMph) ? Math.max(0, gustMph - windMph) : 0;
  return Math.min(ARROW_SWING.mostDeg, ARROW_SWING.baseDeg + ARROW_SWING.perMphDeg * over);
}

/** The arrow's turn off its heading at `motionBars`, degrees (east of the heading positive): a whole swing every `beats` beats, so a whole count a loop and a mean of nothing; 0 with reduced motion. */
export function arrowSwingDeg(windMph: unknown, gustMph: unknown, motionBars: number, reduced = false): number {
  if (reduced) return 0;
  return arrowSwingWideDeg(windMph, gustMph) * Math.sin((2 * Math.PI * motionBars * BEATS_PER_BAR) / ARROW_SWING.beats);
}
