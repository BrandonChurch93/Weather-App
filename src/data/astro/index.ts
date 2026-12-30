// The sun, the moon and the sky inputs (kit/spec/DATA.md, section 5).
// Every value is a pure function of an instant (UTC, in milliseconds since the
// Unix epoch) and a place. Nothing here reads a clock, draws a random number
// or makes an outside call. Every value keeps its full precision: rounding to
// the minute or the percent, and the written words, are the units module's.
//
// Built on Astronomy Engine (MIT licence), the one source for these values (5.1).

import {
  Body,
  Equator,
  Horizon,
  Illumination,
  MakeTime,
  MoonPhase,
  Observer,
  SearchAltitude,
  SearchMoonPhase,
  SearchRiseSet,
  SiderealTime,
  type AstroTime,
} from 'astronomy-engine';
import {
  BOW_INNER_RADIUS_DEG,
  BOW_OUTER_RADIUS_DEG,
  DAY_SUN_ALTITUDE_DEG,
  DEFAULT_HEIGHT_M,
  EVENT_SEARCH_DAYS,
  FULL_MOON_PHASE_DEG,
  FULL_MOON_SEARCH_DAYS,
  J2000_MS,
  LIGHT_EDGE_ALTITUDE_DEG,
  MOON_SEARCH_DAYS,
  MS_PER_DAY,
  PHASE_NAME_STARTS,
  SETTLE_GRID_MS,
  SETTLE_LEAD_MS,
  SETTLE_REACH_DAYS,
  SETTLE_SAME_EVENT_MS,
} from './settings';

export {
  BOW_INNER_RADIUS_DEG,
  BOW_OUTER_RADIUS_DEG,
  DAY_SUN_ALTITUDE_DEG,
  EVENT_SEARCH_DAYS,
  LIGHT_EDGE_ALTITUDE_DEG,
} from './settings';

/** An instant: milliseconds since the Unix epoch, UTC. The same number as `WorldInstantMs` in src/core/time.ts. */
export type InstantMs = number;

/** A place on the ground. North and east are positive. `heightM` is the ground's own height in metres; absent, it is 0 (5.2, D16). */
export interface Place {
  latDeg: number;
  lonDeg: number;
  heightM?: number;
}

/** Where a body stands in the sky of a place. Azimuth runs from north through east: 90 is east, 270 is west. */
export interface SkyPosition {
  /** Degrees over the level horizon, with the normal bending of light by air (5.2). Under the horizon it is negative. */
  altitudeDeg: number;
  /** Degrees from north through east, 0 up to 360. */
  azimuthDeg: number;
  /** Degrees over the level horizon with no bending of light: the height of the body's centre that 4.2 and the light edges use. */
  altitudeTrueDeg: number;
}

export type MoonPhaseName = (typeof PHASE_NAME_STARTS)[number]['name'];

/** The moon's phase at an instant. It is the same for every place. */
export interface MoonPhaseState {
  /** 0 at new moon, 90 at first quarter, 180 at full, 270 at last quarter; 0 up to 360. */
  phaseAngleDeg: number;
  /** The lit share of the disc as a share of one, 0 to 1, as seen from the Earth's centre. */
  litFraction: number;
  /** The name of 5.5, sentence case. */
  name: MoonPhaseName;
}

/** The moon in the sky of a place: where it stands and how it is lit. */
export interface MoonState extends SkyPosition, MoonPhaseState {
  /**
   * The side of the disc that is lit, in degrees counted counter-clockwise from
   * straight up as the moon is seen in the sky, 0 up to 360 (5.6). It points
   * along the sky toward the sun.
   */
  brightSideDeg: number;
}

/** The sun's times for the instant shown, by the rule of 3.7 (D43). A value is null when the sky gives none. */
export interface SunTimes {
  /** True from sunrise to sunset. */
  sunIsUp: boolean;
  /** From sunrise to sunset: the sunrise of the day that is running. From sunset to sunrise: the next sunrise. */
  sunriseMs: InstantMs | null;
  /** From sunrise to sunset: the sunset to come. From sunset to sunrise: the sunset just past. */
  sunsetMs: InstantMs | null;
  /** The next of the two after the instant: what the Sun page leads with (R21). Null when neither comes in the next 24 hours. */
  next: 'sunrise' | 'sunset' | null;
  /**
   * The length of the day in milliseconds, full precision. From sunrise to
   * sunset: this day's sunset minus its sunrise. From sunset to sunrise: of
   * the day that begins at the next sunrise, whose two ends are `daySunriseMs`
   * and `daySunsetMs`. The length shown is worked by the units module from
   * those two ends as shown (5.2).
   */
  daylightMs: number | null;
  /** The two ends of the day whose length `daylightMs` is. */
  daySunriseMs: InstantMs | null;
  daySunsetMs: InstantMs | null;
  /** The morning instant before `sunriseMs` when the sun's centre is 6.0 degrees under the horizon, no refraction. Null when the sun does not go that low. */
  firstLightMs: InstantMs | null;
  /** The evening instant after `sunsetMs` when the sun's centre is 6.0 degrees under the horizon, no refraction. Null when the sun does not go that low. */
  lastLightMs: InstantMs | null;
}

/** The moon's next rise, next set and next full moon after an instant. */
export interface MoonTimes {
  /** The next moonrise after the instant; null when none comes in the next 24 hours (3.7). */
  moonriseMs: InstantMs | null;
  /** The next moonset after the instant; null when none comes in the next 24 hours (3.7). */
  moonsetMs: InstantMs | null;
  /** The next full moon after the instant. */
  nextFullMoonMs: InstantMs;
}

/** One step of a body's way across the sky. */
export interface TrackPoint extends SkyPosition {
  ms: InstantMs;
}

/** The point on the Earth where the sun stands straight overhead. */
export interface SubsolarPoint {
  latDeg: number;
  lonDeg: number;
}

/** The true bow of the real sky (4.5), from the sun's place in it. */
export interface TrueBow {
  /** The centre: opposite the sun, as far under the horizon as the sun is over it. */
  centreAzimuthDeg: number;
  centreAltitudeDeg: number;
  /** The top of the outer edge, at the centre's azimuth. Under 0 the bow does not clear the horizon. */
  topAltitudeDeg: number;
  /** The two feet of the outer edge on the horizon, left and right of the centre; null when the bow does not reach the horizon. */
  feetAzimuthDeg: [number, number] | null;
  outerRadiusDeg: number;
  innerRadiusDeg: number;
}

const RAD = Math.PI / 180;
const DEG = 180 / Math.PI;

function wrap360(deg: number): number {
  return ((deg % 360) + 360) % 360;
}

/** The library's time from an instant, with no `Date` in between. */
function timeAt(ms: InstantMs): AstroTime {
  if (!Number.isFinite(ms)) throw new Error(`Not an instant: ${ms}`);
  return MakeTime((ms - J2000_MS) / MS_PER_DAY);
}

function msOf(time: AstroTime | null): InstantMs | null {
  return time ? time.ut * MS_PER_DAY + J2000_MS : null;
}

function observerAt(place: Place): Observer {
  if (!Number.isFinite(place.latDeg) || place.latDeg < -90 || place.latDeg > 90) throw new Error(`Not a latitude: ${place.latDeg}`);
  if (!Number.isFinite(place.lonDeg)) throw new Error(`Not a longitude: ${place.lonDeg}`);
  const height = place.heightM;
  return new Observer(place.latDeg, place.lonDeg, typeof height === 'number' && Number.isFinite(height) ? height : DEFAULT_HEIGHT_M);
}

/** Right ascension (hours) and declination (degrees) of the date, as seen from the place. */
function equatorOfDate(body: Body, time: AstroTime, observer: Observer): { raHours: number; decDeg: number } {
  const eq = Equator(body, time, observer, true, true);
  return { raHours: eq.ra, decDeg: eq.dec };
}

function positionOf(body: Body, time: AstroTime, observer: Observer): SkyPosition {
  const { raHours, decDeg } = equatorOfDate(body, time, observer);
  const bent = Horizon(time, observer, raHours, decDeg, 'normal');
  const straight = Horizon(time, observer, raHours, decDeg);
  return { altitudeDeg: bent.altitude, azimuthDeg: wrap360(bent.azimuth), altitudeTrueDeg: straight.altitude };
}

/** Where the sun stands in the sky of a place at an instant. */
export function sunPosition(ms: InstantMs, place: Place): SkyPosition {
  return positionOf(Body.Sun, timeAt(ms), observerAt(place));
}

/** Where the moon stands in the sky of a place at an instant. */
export function moonPosition(ms: InstantMs, place: Place): SkyPosition {
  return positionOf(Body.Moon, timeAt(ms), observerAt(place));
}

/** Day or night (4.2, D10): day when the sun's centre stands higher than -0.833 degrees at the place. */
export function isDay(ms: InstantMs, place: Place): boolean {
  return sunPosition(ms, place).altitudeTrueDeg > DAY_SUN_ALTITUDE_DEG;
}

/** The name of a phase angle (5.5). */
export function moonPhaseName(phaseAngleDeg: number): MoonPhaseName {
  const angle = wrap360(phaseAngleDeg);
  let name: MoonPhaseName = PHASE_NAME_STARTS[0].name;
  for (const row of PHASE_NAME_STARTS) {
    if (angle >= row.fromDeg) name = row.name;
  }
  return name;
}

/** The moon's phase at an instant: its phase angle, its lit share and its name. */
export function moonPhase(ms: InstantMs): MoonPhaseState {
  const time = timeAt(ms);
  const phaseAngleDeg = wrap360(MoonPhase(time));
  return { phaseAngleDeg, litFraction: Illumination(Body.Moon, time).phase_fraction, name: moonPhaseName(phaseAngleDeg) };
}

/**
 * The side of the moon's disc that is lit, counted counter-clockwise from
 * straight up as seen in the sky (5.6): the position angle of the bright limb
 * minus the parallactic angle.
 */
export function moonBrightSideDeg(ms: InstantMs, place: Place): number {
  const time = timeAt(ms);
  const observer = observerAt(place);
  const sun = equatorOfDate(Body.Sun, time, observer);
  const moon = equatorOfDate(Body.Moon, time, observer);
  const sunRa = sun.raHours * 15 * RAD;
  const sunDec = sun.decDeg * RAD;
  const moonRa = moon.raHours * 15 * RAD;
  const moonDec = moon.decDeg * RAD;
  // The bright limb: from the sky's north through east, toward the sun.
  const limb = Math.atan2(
    Math.cos(sunDec) * Math.sin(sunRa - moonRa),
    Math.sin(sunDec) * Math.cos(moonDec) - Math.cos(sunDec) * Math.sin(moonDec) * Math.cos(sunRa - moonRa),
  );
  // The tilt of the sky at the moon: from the sky's north through east, toward straight up.
  const lat = observer.latitude * RAD;
  const hourAngle = (SiderealTime(time) * 15 + observer.longitude) * RAD - moonRa;
  const tilt = Math.atan2(Math.sin(hourAngle), Math.tan(lat) * Math.cos(moonDec) - Math.sin(moonDec) * Math.cos(hourAngle));
  return wrap360((limb - tilt) * DEG);
}

/** The moon in the sky of a place at an instant: its place, its phase and its bright side. */
export function moonState(ms: InstantMs, place: Place): MoonState {
  return { ...moonPosition(ms, place), ...moonPhase(ms), brightSideDeg: moonBrightSideDeg(ms, place) };
}

/**
 * One answer for one event, whatever instant the search began at: the event
 * found is looked for once more from the whole hour that lies a set lead
 * before it (settings.ts, SETTLE_LEAD_MS), and that second answer is the one
 * given.
 */
function settled(found: InstantMs | null, searchFrom: (fromMs: InstantMs, limitDays: number) => InstantMs | null): InstantMs | null {
  if (found === null) return null;
  const from = Math.floor((found - SETTLE_LEAD_MS) / SETTLE_GRID_MS) * SETTLE_GRID_MS;
  const again = searchFrom(from, SETTLE_REACH_DAYS);
  return again !== null && Math.abs(again - found) < SETTLE_SAME_EVENT_MS ? again : found;
}

function riseOrSet(body: Body, observer: Observer, direction: 1 | -1, fromMs: InstantMs, limitDays: number): InstantMs | null {
  const search = (from: InstantMs, limit: number) => msOf(SearchRiseSet(body, observer, direction, timeAt(from), limit));
  return settled(search(fromMs, limitDays), search);
}

function lightEdge(observer: Observer, direction: 1 | -1, fromMs: InstantMs, limitDays: number): InstantMs | null {
  const search = (from: InstantMs, limit: number) => msOf(SearchAltitude(Body.Sun, observer, direction, timeAt(from), limit, LIGHT_EDGE_ALTITUDE_DEG));
  return settled(search(fromMs, limitDays), search);
}

/** The next sunrise after an instant; null when none comes within `limitDays` (24 hours unless said). */
export function nextSunrise(ms: InstantMs, place: Place, limitDays: number = EVENT_SEARCH_DAYS): InstantMs | null {
  return riseOrSet(Body.Sun, observerAt(place), 1, ms, limitDays);
}

/** The next sunset after an instant; null when none comes within `limitDays` (24 hours unless said). */
export function nextSunset(ms: InstantMs, place: Place, limitDays: number = EVENT_SEARCH_DAYS): InstantMs | null {
  return riseOrSet(Body.Sun, observerAt(place), -1, ms, limitDays);
}

/** The sunrise just past; null when none lies within `limitDays` before the instant. */
export function previousSunrise(ms: InstantMs, place: Place, limitDays: number = EVENT_SEARCH_DAYS): InstantMs | null {
  return riseOrSet(Body.Sun, observerAt(place), 1, ms, -limitDays);
}

/** The sunset just past; null when none lies within `limitDays` before the instant. */
export function previousSunset(ms: InstantMs, place: Place, limitDays: number = EVENT_SEARCH_DAYS): InstantMs | null {
  return riseOrSet(Body.Sun, observerAt(place), -1, ms, -limitDays);
}

/** The next moonrise after an instant; null when none comes within `limitDays` (24 hours unless said). */
export function nextMoonrise(ms: InstantMs, place: Place, limitDays: number = EVENT_SEARCH_DAYS): InstantMs | null {
  return riseOrSet(Body.Moon, observerAt(place), 1, ms, limitDays);
}

/** The next moonset after an instant; null when none comes within `limitDays` (24 hours unless said). */
export function nextMoonset(ms: InstantMs, place: Place, limitDays: number = EVENT_SEARCH_DAYS): InstantMs | null {
  return riseOrSet(Body.Moon, observerAt(place), -1, ms, limitDays);
}

/** The next full moon after an instant. */
export function nextFullMoon(ms: InstantMs): InstantMs {
  const search = (from: InstantMs, limit: number) => msOf(SearchMoonPhase(FULL_MOON_PHASE_DEG, timeAt(from), limit));
  const found = settled(search(ms, FULL_MOON_SEARCH_DAYS), search);
  if (found === null) throw new Error(`No full moon within ${FULL_MOON_SEARCH_DAYS} days of ${ms}`);
  return found;
}

/** The moon's next rise and next set in the next 36 hours, and the next full moon, after an instant (3.7). */
export function moonTimes(ms: InstantMs, place: Place): MoonTimes {
  return { moonriseMs: nextMoonrise(ms, place, MOON_SEARCH_DAYS), moonsetMs: nextMoonset(ms, place, MOON_SEARCH_DAYS), nextFullMoonMs: nextFullMoon(ms) };
}

/**
 * The sun's times for the instant shown (3.7, D43; 5.2). From sunrise to
 * sunset every value is the running day's. From sunset to sunrise the sunrise
 * is the next one, the sunset is the one just past, the day's length is that
 * of the day the next sunrise begins, and first light is the one before that
 * sunrise.
 */
export function sunTimes(ms: InstantMs, place: Place): SunTimes {
  const observer = observerAt(place);
  const riseBefore = riseOrSet(Body.Sun, observer, 1, ms, -EVENT_SEARCH_DAYS);
  const setBefore = riseOrSet(Body.Sun, observer, -1, ms, -EVENT_SEARCH_DAYS);
  const riseAfter = riseOrSet(Body.Sun, observer, 1, ms, EVENT_SEARCH_DAYS);
  const setAfter = riseOrSet(Body.Sun, observer, -1, ms, EVENT_SEARCH_DAYS);

  // Up or down by the last of the two events; with neither in reach (a polar day or night), by the sun's own height.
  let sunIsUp: boolean;
  if (riseBefore !== null && setBefore !== null) sunIsUp = riseBefore > setBefore;
  else if (riseBefore !== null) sunIsUp = true;
  else if (setBefore !== null) sunIsUp = false;
  else sunIsUp = isDay(ms, place);

  const sunriseMs = sunIsUp ? riseBefore : riseAfter;
  const sunsetMs = sunIsUp ? setAfter : setBefore;
  const daySunriseMs = sunriseMs;
  const daySunsetMs = sunIsUp ? setAfter : riseAfter === null ? null : riseOrSet(Body.Sun, observer, -1, riseAfter, EVENT_SEARCH_DAYS);
  const daylightMs = daySunriseMs !== null && daySunsetMs !== null ? daySunsetMs - daySunriseMs : null;

  let next: SunTimes['next'] = null;
  if (riseAfter !== null && setAfter !== null) next = riseAfter < setAfter ? 'sunrise' : 'sunset';
  else if (riseAfter !== null) next = 'sunrise';
  else if (setAfter !== null) next = 'sunset';

  // First light: the last crossing of the light edge before the sunrise shown, and after the sunset before it.
  let firstLightMs: InstantMs | null = null;
  if (sunriseMs !== null) {
    const edge = lightEdge(observer, 1, sunriseMs, -EVENT_SEARCH_DAYS);
    const setBeforeIt = riseOrSet(Body.Sun, observer, -1, sunriseMs, -EVENT_SEARCH_DAYS);
    if (edge !== null && (setBeforeIt === null || edge > setBeforeIt)) firstLightMs = edge;
  }
  // Last light: the first crossing of the light edge after the sunset shown, and before the sunrise after it.
  let lastLightMs: InstantMs | null = null;
  if (sunsetMs !== null) {
    const edge = lightEdge(observer, -1, sunsetMs, EVENT_SEARCH_DAYS);
    const riseAfterIt = riseOrSet(Body.Sun, observer, 1, sunsetMs, EVENT_SEARCH_DAYS);
    if (edge !== null && (riseAfterIt === null || edge < riseAfterIt)) lastLightMs = edge;
  }

  return { sunIsUp, sunriseMs, sunsetMs, next, daylightMs, daySunriseMs, daySunsetMs, firstLightMs, lastLightMs };
}

function track(body: Body, fromMs: InstantMs, toMs: InstantMs, steps: number, place: Place): TrackPoint[] {
  if (!Number.isInteger(steps) || steps < 1) throw new Error(`A track has a whole number of steps from 1: ${steps}`);
  const observer = observerAt(place);
  const points: TrackPoint[] = [];
  for (let i = 0; i <= steps; i += 1) {
    const ms = fromMs + ((toMs - fromMs) * i) / steps;
    points.push({ ms, ...positionOf(body, timeAt(ms), observer) });
  }
  return points;
}

/** The sun's way across the sky from one instant to another, in `steps` equal steps (both ends given): the Sun page's arch (5.6). */
export function sunTrack(fromMs: InstantMs, toMs: InstantMs, steps: number, place: Place): TrackPoint[] {
  return track(Body.Sun, fromMs, toMs, steps, place);
}

/** The moon's way across the sky from one instant to another, in `steps` equal steps (both ends given): the Moon page's arc (5.6). */
export function moonTrack(fromMs: InstantMs, toMs: InstantMs, steps: number, place: Place): TrackPoint[] {
  return track(Body.Moon, fromMs, toMs, steps, place);
}

/** The point on the Earth under the sun at an instant. With `sunAltitudeFromSubsolar` it gives the map's line between day and night (5.6). */
export function subsolarPoint(ms: InstantMs): SubsolarPoint {
  const time = timeAt(ms);
  const centre = new Observer(0, 0, 0);
  const eq = Equator(Body.Sun, time, centre, true, true);
  const lonDeg = wrap360(eq.ra * 15 - SiderealTime(time) * 15 + 180) - 180;
  return { latDeg: eq.dec, lonDeg };
}

/**
 * The height of the sun's centre over the horizon of a point, in degrees, no
 * refraction, from the point under the sun. Cheap enough for every cell of a
 * map: the line between day and night is where it reads -0.833 (5.6).
 */
export function sunAltitudeFromSubsolar(sub: SubsolarPoint, latDeg: number, lonDeg: number): number {
  const lat = latDeg * RAD;
  const dec = sub.latDeg * RAD;
  const sine = Math.sin(lat) * Math.sin(dec) + Math.cos(lat) * Math.cos(dec) * Math.cos((lonDeg - sub.lonDeg) * RAD);
  return Math.asin(Math.min(1, Math.max(-1, sine))) * DEG;
}

/**
 * THE SAME HEIGHT FOR MANY PLACES UNDER ONE SUN, for a caller that asks again and again of the same places (the land's
 * light, src/world/land/night.ts: 60,160 places a second on a live Map). What `sunAltitudeFromSubsolar` works out of a
 * place's latitude alone is kept (`latitudeTerms`, once for the places) and what it works out of the sun's alone is
 * worked out once a call: the sum is the same numbers in the same order, so each height is the same to the last bit
 * (tests/sun-heights.test.ts holds the two together).
 */
export function latitudeTerms(latDeg: ArrayLike<number>): { sin: Float64Array; cos: Float64Array } {
  const sin = new Float64Array(latDeg.length), cos = new Float64Array(latDeg.length);
  for (let i = 0; i < latDeg.length; i++) { const lat = latDeg[i]! * RAD; sin[i] = Math.sin(lat); cos[i] = Math.cos(lat); }
  return { sin, cos };
}
/** The sun's height in degrees over each place (`terms` of its latitude, `lonDeg` its longitude), into `out`. */
export function sunAltitudesFromSubsolar(sub: SubsolarPoint, terms: { sin: Float64Array; cos: Float64Array }, lonDeg: ArrayLike<number>, out: Float64Array): void {
  const dec = sub.latDeg * RAD, sinDec = Math.sin(dec), cosDec = Math.cos(dec), { sin, cos } = terms;
  for (let i = 0; i < out.length; i++) {
    const sine = sin[i]! * sinDec + cos[i]! * cosDec * Math.cos((lonDeg[i]! - sub.lonDeg) * RAD);
    out[i] = Math.asin(Math.min(1, Math.max(-1, sine))) * DEG;
  }
}

/** A unit vector toward a point of the sky: [east, north, up]. */
export function skyDirection(altitudeDeg: number, azimuthDeg: number): [number, number, number] {
  const alt = altitudeDeg * RAD;
  const az = azimuthDeg * RAD;
  return [Math.cos(alt) * Math.sin(az), Math.cos(alt) * Math.cos(az), Math.sin(alt)];
}

/** The true bow of the real sky from the sun's altitude and azimuth (4.5): where it stands, not whether there is one. */
export function trueBow(sunAltitudeDeg: number, sunAzimuthDeg: number): TrueBow {
  const centreAzimuthDeg = wrap360(sunAzimuthDeg + 180);
  const ratio = Math.cos(BOW_OUTER_RADIUS_DEG * RAD) / Math.cos(sunAltitudeDeg * RAD);
  const topAltitudeDeg = BOW_OUTER_RADIUS_DEG - sunAltitudeDeg;
  let feetAzimuthDeg: [number, number] | null = null;
  if (topAltitudeDeg > 0 && Math.abs(ratio) <= 1) {
    const half = Math.acos(ratio) * DEG;
    feetAzimuthDeg = [wrap360(centreAzimuthDeg - half), wrap360(centreAzimuthDeg + half)];
  }
  return {
    centreAzimuthDeg,
    centreAltitudeDeg: -sunAltitudeDeg,
    topAltitudeDeg,
    feetAzimuthDeg,
    outerRadiusDeg: BOW_OUTER_RADIUS_DEG,
    innerRadiusDeg: BOW_INNER_RADIUS_DEG,
  };
}
