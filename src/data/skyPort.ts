// The one port for the sun and the moon (kit/spec/DATA.md section 5). The sky
// module of src/data/astro/ is plugged in here; the value map never reaches
// for it by another road. Every answer is a pure function of the instant and
// the position given: nothing behind this port reads a clock.

export interface SkyPlace {
  latitude: number;
  longitude: number;
  /** Metres above sea level, when known. */
  elevationM?: number | null;
}
export interface SunAt {
  altitudeDeg: number;
  azimuthDeg: number;
}
export interface MoonAt {
  altitudeDeg: number;
  /** Lit share in percent, unrounded. */
  litPercent: number;
  /** True while the lit share is growing. */
  waxing: boolean;
  /** The phase name of 5.5, sentence case. */
  phaseName: string;
}
export type SkyEvent = 'sunrise' | 'sunset' | 'dawn' | 'dusk' | 'moonrise' | 'moonset' | 'fullMoon';
export interface SkyPort {
  sun(ms: number, place: SkyPlace): SunAt;
  moon(ms: number, place: SkyPlace): MoonAt;
  /** The first such event after the instant, in milliseconds, unrounded; null when there is none in the search window. */
  next(event: SkyEvent, ms: number, place: SkyPlace): number | null;
  /** The last such event at or before the instant; null when there is none in the search window. */
  previous(event: SkyEvent, ms: number, place: SkyPlace): number | null;
}

/** The sun's centre at this height or above is day (4.2, D10). */
export const DAY_FROM_ALTITUDE_DEG = -0.833;
