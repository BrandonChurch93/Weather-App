// The one port for the sun and the moon (kit/spec/DATA.md section 5). The sky
// module of src/data/astro/ is plugged in here and nowhere else; the value map
// reaches the sky by no other road. Every answer is a pure function of the
// instant and the place given: nothing behind this port reads a clock.

export interface SkyPlace {
  latitude: number;
  longitude: number;
  /** Metres above sea level, when known (5.2, D16). */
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
/** The sun's times by the rule of 3.7 (D43), unrounded. A value is null when the sky gives none. */
export interface SunTimesAt {
  sunIsUp: boolean;
  sunriseMs: number | null;
  sunsetMs: number | null;
  next: 'sunrise' | 'sunset' | null;
  daySunriseMs: number | null;
  daySunsetMs: number | null;
  firstLightMs: number | null;
  lastLightMs: number | null;
}
export interface MoonTimesAt {
  moonriseMs: number | null;
  moonsetMs: number | null;
  nextFullMoonMs: number | null;
}
export interface SkyPort {
  sun(ms: number, place: SkyPlace): SunAt;
  /** Day or night by the sun's centre (4.2, D10). */
  isDay(ms: number, place: SkyPlace): boolean;
  moon(ms: number, place: SkyPlace): MoonAt;
  sunTimes(ms: number, place: SkyPlace): SunTimesAt;
  moonTimes(ms: number, place: SkyPlace): MoonTimesAt;
  nextSunrise(ms: number, place: SkyPlace): number | null;
}

/** The functions of src/data/astro/ that the port stands on, as that module names them. */
export interface AstroModule {
  sunPosition(ms: number, place: AstroPlace): { altitudeDeg: number; azimuthDeg: number };
  isDay(ms: number, place: AstroPlace): boolean;
  moonState(ms: number, place: AstroPlace): { altitudeDeg: number; litFraction: number; phaseAngleDeg: number; name: string };
  sunTimes(ms: number, place: AstroPlace): SunTimesAt;
  moonTimes(ms: number, place: AstroPlace): MoonTimesAt;
  nextSunrise(ms: number, place: AstroPlace): number | null;
}
interface AstroPlace {
  latDeg: number;
  lonDeg: number;
  heightM?: number;
}
const FULL_PHASE_DEG = 180;
const PERCENT = 100;
/** The port, standing on the sky module. */
export function fromAstro(astro: AstroModule): SkyPort {
  const at = (place: SkyPlace): AstroPlace => ({ latDeg: place.latitude, lonDeg: place.longitude, ...(place.elevationM != null ? { heightM: place.elevationM } : {}) });
  return {
    sun: (ms, place) => astro.sunPosition(ms, at(place)),
    isDay: (ms, place) => astro.isDay(ms, at(place)),
    moon: (ms, place) => {
      const m = astro.moonState(ms, at(place));
      return { altitudeDeg: m.altitudeDeg, litPercent: m.litFraction * PERCENT, waxing: m.phaseAngleDeg < FULL_PHASE_DEG, phaseName: m.name };
    },
    sunTimes: (ms, place) => astro.sunTimes(ms, at(place)),
    moonTimes: (ms, place) => astro.moonTimes(ms, at(place)),
    nextSunrise: (ms, place) => astro.nextSunrise(ms, at(place)),
  };
}
