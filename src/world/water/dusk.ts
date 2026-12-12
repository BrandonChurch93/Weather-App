// THE WARM KINDS' OWN COLOUR AT DUSK (KINDS's still of Dec 11, 2026, 9:31 PM MT: Now under dust at 8:40 PM, "under a
// navy dusk sky Dust's sea stands in broad tan-gold patches, as if still lit by the day's dust"). Dust's tan and
// Smoke's brown are the sun's light in that air. Their fall after dark (./storm.ts, stormBodyShare) follows the
// exposure alone, which on the screen leaves half the day's level with the sun 2.5 degrees under the line and the
// sky gone to its dusk blue. MEASURED on Desktop Now under dust, frame 120, the frame's foot (hours.py): 2:00 PM
// 111, 82, 47 of 255; 8:10 PM (sun 2.4 degrees up) 91, 69, 51 under a sky of 2, 17, 50; 8:40 PM (2.5 under) 50, 37,
// 32 under 2, 6, 33. A FIRST FORM: these kinds' own colour and their storm body's light stand whole with the sun at
// fromDeg and over (no frame above it moves, to the bit) and are gone with it at byDeg, a smooth step between.
// Every other kind is not moved at any hour.
export const WARM_DUSK = { kinds: ['dust', 'smoke'] as readonly string[], fromDeg: 9, byDeg: 0 } as const;

/** The share of a warm kind's own colour that stands with the sun at this height: 1 at fromDeg and over, 0 at byDeg and under. */
export function warmDuskShare(sunAltitudeDeg: number): number {
  if (!Number.isFinite(sunAltitudeDeg) || sunAltitudeDeg >= WARM_DUSK.fromDeg) return 1;
  const t = Math.max(0, (sunAltitudeDeg - WARM_DUSK.byDeg) / (WARM_DUSK.fromDeg - WARM_DUSK.byDeg));
  return t * t * (3 - 2 * t);
}

/** Whether a kind's sea carries the sun's warm light in its own colour (see WARM_DUSK). */
export function isWarmKind(kind: string | null): boolean {
  return kind != null && WARM_DUSK.kinds.includes(kind);
}
