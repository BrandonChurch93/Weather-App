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

// THE WARM KINDS' SEA AFTER DARK (the lead, Dec 12, 2026: "at 10 PM Dust's sea is navy under a brown-black sky").
// With the sun under the line a warm kind's deep colour has fallen back to the sea's own (above), and the night's
// exposure shows that as navy; the sky of Dust at night is brown-black. MEASURED on Desktop Now under dust, frame
// 120, main 80977ca5: 10 PM sky 25, 11, 3 of 255 over a near sea of 16, 19, 30; 9:10 PM 14, 5, 2 over 11, 12, 19.
// A FIRST FORM: after dark the sea's own deep colour is taken by the kind's night colour, times, by channel; none
// of it with the sun at fromDeg and over (no frame of the day or the dusk moves, to the bit), all of it at byDeg
// and under, a smooth step between. A kind with no row is not moved at any hour. Smoke has no row yet: nobody has
// looked at its night.
export const WARM_NIGHT = { fromDeg: 0, byDeg: -6, times: { dust: [1.5, 0.45, 0.1] } as Readonly<Record<string, readonly [number, number, number]>> } as const;

const NIGHT_OWN: readonly [number, number, number] = [1, 1, 1];

/** The share of a warm kind's night colour that stands with the sun at this height: 0 at fromDeg and over, 1 at byDeg and under. */
export function warmNightShare(sunAltitudeDeg: number): number {
  if (!Number.isFinite(sunAltitudeDeg) || sunAltitudeDeg >= WARM_NIGHT.fromDeg) return 0;
  const t = Math.min(1, (WARM_NIGHT.fromDeg - sunAltitudeDeg) / (WARM_NIGHT.fromDeg - WARM_NIGHT.byDeg));
  return t * t * (3 - 2 * t);
}

/** A kind's night colour of the sea, times, by channel: 1, 1, 1 for every kind with no row. */
export function seaNightTimes(kind: string | null): readonly [number, number, number] {
  return (kind != null && Object.prototype.hasOwnProperty.call(WARM_NIGHT.times, kind) ? WARM_NIGHT.times[kind] : undefined) ?? NIGHT_OWN;
}

/** The sea's numbers of a frame (the deep colour's three first) taken by the night colour by its share: the same numbers, to the bit, with no share; times the night colour itself with the whole share. */
export function seaOwnAtNight(times: number[], night: readonly number[], share: number): number[] {
  return share > 0 ? times.map((t, i) => (i < 3 ? t * (share >= 1 ? night[i] ?? 1 : 1 + ((night[i] ?? 1) - 1) * share) : t)) : times;
}
