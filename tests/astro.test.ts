// The sun and moon module against every test value of kit/spec/DATA.md,
// section 5: the showcase moment (5.3), the two more checked instants and the
// kinds that moved (5.4), the instants of the kinds (10.10), day or night
// (4.2), the moon rule's inputs (4.7), the night rule of the Sun page (3.7,
// D43), the phase names (5.5) and what the sky takes (5.6).
// Tolerances are the section's own: 0.05 degree for angles, 2 seconds for
// instants, 0.2 points for the lit share, and the "app shows" text exactly.
import { describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import {
  DAY_SUN_ALTITUDE_DEG,
  isDay,
  moonBrightSideDeg,
  moonPhase,
  moonPhaseName,
  moonPosition,
  moonState,
  moonTimes,
  moonTrack,
  nextFullMoon,
  nextMoonrise,
  nextMoonset,
  nextSunrise,
  nextSunset,
  previousSunrise,
  previousSunset,
  skyDirection,
  subsolarPoint,
  sunAltitudeFromSubsolar,
  sunPosition,
  sunTimes,
  sunTrack,
  trueBow,
  type Place,
} from '../src/data/astro';
import { filesUnder, readJson, ROOT } from './helpers';

const ANGLE_DEG = 0.05;
const INSTANT_MS = 2000;
const LIT_POINTS = 0.2;

interface Config {
  showcase: { moment: string };
  kinds: Record<string, { testTime: string; headingDeg: number }>;
}
const config = readJson<Config>('config/showcase.json');

const DENVER: Place = { latDeg: 39.7392, lonDeg: -104.9903, heightM: 1609 };
const SEATTLE: Place = { latDeg: 47.6062, lonDeg: -122.3321, heightM: 50 };
// The kit names these three places with no coordinates in section 5. These are
// the test's own: the city's centre and its height in metres.
const ATLANTA: Place = { latDeg: 33.749, lonDeg: -84.388, heightM: 320 };
const NEW_YORK: Place = { latDeg: 40.7128, lonDeg: -74.006, heightM: 10 };
const NAMPA: Place = { latDeg: 43.5407, lonDeg: -116.5635, heightM: 767 };

const MDT = -360;
const MST = -420;
const PST = -480;
const EDT = -240;

const at = (iso: string) => Date.parse(iso);
const MOMENT = at(config.showcase.moment);
const kindAt = (kind: string) => at(config.kinds[kind].testTime);

// The written forms below are the test's own, by the rules of 5.2 and 11.2,
// so that the "app shows" column can be checked. The app's are the units module's.
const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
/** Minutes since the epoch, to the nearest minute: 30 seconds and over round up. */
const shownMinute = (ms: number) => Math.floor((ms + 30000) / 60000);
function clockOfMinute(minute: number, offsetMinutes: number): string {
  const local = new Date((minute + offsetMinutes) * 60000);
  const hour = local.getUTCHours();
  return `${hour % 12 === 0 ? 12 : hour % 12}:${String(local.getUTCMinutes()).padStart(2, '0')} ${hour < 12 ? 'AM' : 'PM'}`;
}
const clock = (ms: number, offsetMinutes: number) => clockOfMinute(shownMinute(ms), offsetMinutes);
/** Local time to the second, for the "library" column. */
function toSecond(ms: number, offsetMinutes: number): string {
  const local = new Date(Math.floor(ms / 1000) * 1000 + offsetMinutes * 60000);
  const hour = local.getUTCHours();
  const two = (n: number) => String(n).padStart(2, '0');
  return `${hour % 12 === 0 ? 12 : hour % 12}:${two(local.getUTCMinutes())}:${two(local.getUTCSeconds())} ${hour < 12 ? 'AM' : 'PM'}`;
}
function dateOf(ms: number, offsetMinutes: number): string {
  const local = new Date(ms + offsetMinutes * 60000);
  return `${MONTHS[local.getUTCMonth()]} ${local.getUTCDate()}`;
}
function lengthOf(minutes: number): string {
  return `${Math.floor(minutes / 60)} h ${minutes % 60} min`;
}
function percentOf(fraction: number): string {
  const percent = fraction * 100;
  if (percent >= 99.5) return '100%';
  if (percent < 0.5) return '0%';
  return `${Math.min(99, Math.max(1, Math.round(percent)))}%`;
}

function near(value: number | null, wanted: number, tolerance: number): void {
  expect(value).not.toBeNull();
  expect(Math.abs((value as number) - wanted)).toBeLessThanOrEqual(tolerance);
}
function nearAngle(value: number, wanted: number, tolerance = ANGLE_DEG): void {
  const gap = Math.abs((((value - wanted) % 360) + 540) % 360 - 180);
  expect(gap).toBeLessThanOrEqual(tolerance);
}
const nearInstant = (value: number | null, iso: string) => near(value, at(iso), INSTANT_MS);
const nearLit = (fraction: number, percent: number) => near(fraction * 100, percent, LIT_POINTS);

describe('astro: the showcase moment in Denver (5.3)', () => {
  const sun = sunPosition(MOMENT, DENVER);
  const moon = moonState(MOMENT, DENVER);
  const times = sunTimes(MOMENT, DENVER);
  const moonEvents = moonTimes(MOMENT, DENVER);

  it('the moment is June 18, 2026, 7:42 PM MDT', () => {
    expect(MOMENT).toBe(at('2026-06-19T01:42:00Z'));
  });
  it('sun altitude 7.54, azimuth 294.39; shown 7.5 and 294', () => {
    near(sun.altitudeDeg, 7.54, ANGLE_DEG);
    nearAngle(sun.azimuthDeg, 294.39);
    expect(sun.altitudeDeg.toFixed(1)).toBe('7.5');
    expect(String(Math.round(sun.azimuthDeg))).toBe('294');
  });
  it('sunrise 5:32:11 AM, shown 5:32 AM', () => {
    nearInstant(times.sunriseMs, '2026-06-18T11:32:11Z');
    expect(clock(times.sunriseMs!, MDT)).toBe('5:32 AM');
  });
  it('sunset 8:30:13 PM, shown 8:30 PM, and it is the next of the two', () => {
    nearInstant(times.sunsetMs, '2026-06-19T02:30:13Z');
    expect(clock(times.sunsetMs!, MDT)).toBe('8:30 PM');
    expect(times.sunIsUp).toBe(true);
    expect(times.next).toBe('sunset');
  });
  it('at 0 m the sunset is 8:30:43 PM: the height moves it half a minute', () => {
    nearInstant(nextSunset(MOMENT, { ...DENVER, heightM: 0 }), '2026-06-19T02:30:43Z');
    nearInstant(nextSunset(MOMENT, { latDeg: DENVER.latDeg, lonDeg: DENVER.lonDeg }), '2026-06-19T02:30:43Z');
  });
  it('time until sunset 48 min 13 s, shown In 48 minutes', () => {
    near(times.sunsetMs! - MOMENT, (48 * 60 + 13) * 1000, INSTANT_MS);
    expect(`In ${shownMinute(times.sunsetMs!) - Math.floor(MOMENT / 60000)} minutes`).toBe('In 48 minutes');
  });
  it('length of day 14 h 58 min 2 s, shown 14 h 58 min', () => {
    near(times.daylightMs, ((14 * 60 + 58) * 60 + 2) * 1000, 2 * INSTANT_MS);
    expect(lengthOf(shownMinute(times.daySunsetMs!) - shownMinute(times.daySunriseMs!))).toBe('14 h 58 min');
  });
  it('last light 9:03:26 PM, shown 9:03 PM', () => {
    nearInstant(times.lastLightMs, '2026-06-19T03:03:26Z');
    expect(clock(times.lastLightMs!, MDT)).toBe('9:03 PM');
  });
  it('moon altitude 44.5, azimuth 248.5', () => {
    near(moon.altitudeDeg, 44.55, ANGLE_DEG);
    nearAngle(moon.azimuthDeg, 248.485);
  });
  it('lit share 21.2 percent, shown 21%', () => {
    nearLit(moon.litFraction, 21.2);
    expect(percentOf(moon.litFraction)).toBe('21%');
  });
  it('phase angle 54.7, Waxing crescent', () => {
    near(moon.phaseAngleDeg, 54.7, ANGLE_DEG);
    expect(moon.name).toBe('Waxing crescent');
  });
  it('bright side 241 degrees, down and to the right, toward the sun', () => {
    nearAngle(moon.brightSideDeg, 241, 0.5);
  });
  it('next moonset June 18, 11:45:32 PM, shown 11:46 PM', () => {
    nearInstant(moonEvents.moonsetMs, '2026-06-19T05:45:32Z');
    expect(clock(moonEvents.moonsetMs!, MDT)).toBe('11:46 PM');
    expect(dateOf(moonEvents.moonsetMs!, MDT)).toBe('June 18');
  });
  it('next moonrise June 19, 10:45:02 AM, shown 10:45 AM', () => {
    nearInstant(moonEvents.moonriseMs, '2026-06-19T16:45:02Z');
    expect(clock(moonEvents.moonriseMs!, MDT)).toBe('10:45 AM');
    expect(dateOf(moonEvents.moonriseMs!, MDT)).toBe('June 19');
  });
  it('the moonrise of June 18 was 9:31:56 AM', () => {
    nearInstant(nextMoonrise(at('2026-06-18T06:00:00Z'), DENVER), '2026-06-18T15:31:56Z');
  });
  it('next full moon June 29, 2026, 5:57 PM MDT, shown June 29', () => {
    expect(clock(moonEvents.nextFullMoonMs, MDT)).toBe('5:57 PM');
    expect(dateOf(moonEvents.nextFullMoonMs, MDT)).toBe('June 29');
    expect(new Date(shownMinute(moonEvents.nextFullMoonMs) * 60000).toISOString()).toBe('2026-06-29T23:57:00.000Z');
  });
  it('the sun at the four other places, the same instant', () => {
    near(sunPosition(MOMENT, ATLANTA).altitudeDeg, -9.19, ANGLE_DEG);
    expect(isDay(MOMENT, ATLANTA)).toBe(false);
    nearInstant(previousSunset(MOMENT, ATLANTA), '2026-06-19T00:50:33Z');
    expect(toSecond(previousSunset(MOMENT, ATLANTA)!, EDT)).toBe('8:50:33 PM');
    near(sunPosition(MOMENT, NEW_YORK).altitudeDeg, -10.89, ANGLE_DEG);
    expect(isDay(MOMENT, NEW_YORK)).toBe(false);
    near(sunPosition(MOMENT, SEATTLE).altitudeDeg, 21.79, ANGLE_DEG);
    expect(isDay(MOMENT, SEATTLE)).toBe(true);
    near(sunPosition(MOMENT, NAMPA).altitudeDeg, 16.9, ANGLE_DEG);
    expect(isDay(MOMENT, NAMPA)).toBe(true);
    nearInstant(nextSunset(MOMENT, NAMPA), '2026-06-19T03:30:00Z');
  });
});

describe('astro: two more checked instants (5.4)', () => {
  const dec4 = at('2026-12-04T23:21:00Z');
  const dec21 = at('2026-12-21T20:00:00Z');

  it('Denver, Dec 4, 2026, 4:21 PM MST', () => {
    const sun = sunPosition(dec4, DENVER);
    near(sun.altitudeDeg, 1.88, ANGLE_DEG);
    nearAngle(sun.azimuthDeg, 238.86);
    const times = sunTimes(dec4, DENVER);
    nearInstant(times.sunriseMs, '2026-12-04T14:05:22Z');
    nearInstant(times.sunsetMs, '2026-12-04T23:34:55Z');
    expect(clock(times.sunriseMs!, MST)).toBe('7:05 AM');
    expect(clock(times.sunsetMs!, MST)).toBe('4:35 PM');
    const moon = moonState(dec4, DENVER);
    nearLit(moon.litFraction, 15.2);
    expect(moon.name).toBe('Waning crescent');
    near(moon.altitudeDeg, -29.1, ANGLE_DEG);
  });
  it('Seattle, Dec 21, 2026, 12:00 PM PST', () => {
    const sun = sunPosition(dec21, SEATTLE);
    near(sun.altitudeDeg, 18.98, ANGLE_DEG);
    nearAngle(sun.azimuthDeg, 178.17);
    const times = sunTimes(dec21, SEATTLE);
    nearInstant(times.sunriseMs, '2026-12-21T15:54:48Z');
    nearInstant(times.sunsetMs, '2026-12-22T00:20:19Z');
    expect(clock(times.sunriseMs!, PST)).toBe('7:55 AM');
    expect(clock(times.sunsetMs!, PST)).toBe('4:20 PM');
    nearLit(moonPhase(dec21).litFraction, 92.5);
    nearInstant(nextMoonrise(dec21, SEATTLE), '2026-12-21T21:50:41Z');
    expect(clock(nextMoonrise(dec21, SEATTLE)!, PST)).toBe('1:51 PM');
    const full = nextFullMoon(dec21);
    expect(dateOf(full, PST)).toBe('December 23');
    expect(clock(full, PST)).toBe('5:29 PM');
  });

  // Sun altitude, azimuth; moon altitude, azimuth, lit share in percent.
  const moved: [string, string, number, number, number, number, number][] = [
    ['thunderstorm, old', '2026-06-18T19:00:00Z', 73.68, 179.03, 36.82, 100.22, 18.6],
    ['thunderstorm, new', '2026-06-19T04:00:00Z', -13.46, 317.75, 18.86, 272.38, 22.1],
    ['snow and ice, old', '2026-01-15T20:00:00Z', 28.15, 193.38, 7.28, 222.41, 8.6],
    ['snow and ice, new', '2026-01-15T14:10:00Z', -1.78, 115.63, 13.92, 148.27, 9.9],
    ['hot, old', '2026-07-15T21:00:00Z', 59.61, 241.39, 67.14, 197.77, 3.2],
    ['hot, new', '2026-07-16T01:15:00Z', 11.91, 288.08, 26.4, 270.14, 3.9],
  ];
  it.each(moved)('the kinds that moved: %s', (_name, iso, sunAlt, sunAz, moonAlt, moonAz, lit) => {
    const sun = sunPosition(at(iso), DENVER);
    const moon = moonState(at(iso), DENVER);
    near(sun.altitudeDeg, sunAlt, ANGLE_DEG);
    nearAngle(sun.azimuthDeg, sunAz);
    near(moon.altitudeDeg, moonAlt, ANGLE_DEG);
    nearAngle(moon.azimuthDeg, moonAz);
    nearLit(moon.litFraction, lit);
  });
  it('sunrise on January 15, 2026 is 7:19:37 AM MST, shown 7:20 AM; 7:10 AM is night', () => {
    const snow = at('2026-01-15T14:10:00Z');
    const times = sunTimes(snow, DENVER);
    expect(times.sunIsUp).toBe(false);
    expect(times.next).toBe('sunrise');
    nearInstant(times.sunriseMs, '2026-01-15T14:19:37Z');
    expect(clock(times.sunriseMs!, MST)).toBe('7:20 AM');
    expect(isDay(snow, DENVER)).toBe(false);
  });
  it('sunset on July 15, 2026 is 8:26:24 PM MDT, shown 8:26 PM', () => {
    const times = sunTimes(at('2026-07-16T01:15:00Z'), DENVER);
    nearInstant(times.sunsetMs, '2026-07-16T02:26:24Z');
    expect(clock(times.sunsetMs!, MDT)).toBe('8:26 PM');
  });
  it('with no refraction: -2.41 on January 15 at 7:10 AM, 11.83 on July 15 at 7:15 PM', () => {
    near(sunPosition(at('2026-01-15T14:10:00Z'), DENVER).altitudeTrueDeg, -2.41, ANGLE_DEG);
    near(sunPosition(at('2026-07-16T01:15:00Z'), DENVER).altitudeTrueDeg, 11.83, ANGLE_DEG);
  });
});

describe('astro: the instants of the kinds (10.10)', () => {
  const afternoon = ['sunny', 'partly_cloudy', 'cloudy', 'rain', 'heavy_rain', 'showers', 'fog', 'haze', 'smoke', 'dust', 'windy'];
  it.each(afternoon)('%s: June 18, 2026, 1:00 PM MDT, the sun 73.7 degrees up at 179.03', (kind) => {
    expect(kindAt(kind)).toBe(at('2026-06-18T19:00:00Z'));
    const sun = sunPosition(kindAt(kind), DENVER);
    near(sun.altitudeDeg, 73.68, ANGLE_DEG);
    nearAngle(sun.azimuthDeg, 179.03);
    expect(sun.altitudeDeg.toFixed(1)).toBe('73.7');
    expect(isDay(kindAt(kind), DENVER)).toBe(true);
  });
  it('showers: no rainbow by the sun, which stands over 40 degrees', () => {
    expect(sunPosition(kindAt('showers'), DENVER).altitudeDeg).toBeGreaterThan(40);
  });
  it('thunderstorm: night, the sun 13.5 degrees under the horizon', () => {
    const sun = sunPosition(kindAt('thunderstorm'), DENVER);
    near(sun.altitudeDeg, -13.46, ANGLE_DEG);
    expect((-sun.altitudeDeg).toFixed(1)).toBe('13.5');
    expect(isDay(kindAt('thunderstorm'), DENVER)).toBe(false);
  });
  it('rainbow: the showcase moment itself', () => {
    expect(kindAt('rainbow')).toBe(MOMENT);
  });
  it('hot: day, the sun 11.9 degrees up, sunset reads 8:26 PM', () => {
    const sun = sunPosition(kindAt('hot'), DENVER);
    expect(sun.altitudeDeg.toFixed(1)).toBe('11.9');
    expect(isDay(kindAt('hot'), DENVER)).toBe(true);
    expect(clock(sunTimes(kindAt('hot'), DENVER).sunsetMs!, MDT)).toBe('8:26 PM');
  });
  it.each(['cold', 'blizzard'])('%s: January 15, 2026, 1:00 PM MST, the sun 28.15 up at 193.38', (kind) => {
    const sun = sunPosition(kindAt(kind), DENVER);
    near(sun.altitudeDeg, 28.15, ANGLE_DEG);
    nearAngle(sun.azimuthDeg, 193.38);
  });
  it.each(['snow', 'ice'])('%s: night, the sun 1.8 degrees under at azimuth 115.6, sunrise reads 7:20 AM', (kind) => {
    const sun = sunPosition(kindAt(kind), DENVER);
    expect((-sun.altitudeDeg).toFixed(1)).toBe('1.8');
    expect(sun.azimuthDeg.toFixed(1)).toBe('115.6');
    expect(sun.altitudeDeg).toBeLessThan(DAY_SUN_ALTITUDE_DEG);
    expect(sun.altitudeTrueDeg).toBeLessThan(DAY_SUN_ALTITUDE_DEG);
    expect(isDay(kindAt(kind), DENVER)).toBe(false);
    expect(clock(nextSunrise(kindAt(kind), DENVER)!, MST)).toBe('7:20 AM');
    const moon = moonState(kindAt(kind), DENVER);
    expect(moon.altitudeDeg.toFixed(1)).toBe('13.9');
    expect((moon.litFraction * 100).toFixed(1)).toBe('9.9');
  });
  it('tornado: June 18, 2026, 5:00 PM MDT is day', () => {
    expect(isDay(kindAt('tornado'), DENVER)).toBe(true);
  });
  it.each(['clear_night', 'partly_cloudy_night'])('%s: night, the moon 18.86 up at 272.38', (kind) => {
    expect(isDay(kindAt(kind), DENVER)).toBe(false);
    const moon = moonPosition(kindAt(kind), DENVER);
    near(moon.altitudeDeg, 18.86, ANGLE_DEG);
    nearAngle(moon.azimuthDeg, 272.38);
  });
  it('stars: the moon 13 degrees under the horizon', () => {
    expect(isDay(kindAt('stars'), DENVER)).toBe(false);
    expect(String(Math.round(-moonPosition(kindAt('stars'), DENVER).altitudeDeg))).toBe('13');
  });
  it('full_moon: 99.8 percent lit, 15.5 degrees up at 148.91', () => {
    const moon = moonState(kindAt('full_moon'), DENVER);
    expect((moon.litFraction * 100).toFixed(1)).toBe('99.8');
    near(moon.altitudeDeg, 15.5, ANGLE_DEG);
    nearAngle(moon.azimuthDeg, 148.91);
    expect(moon.name).toBe('Full moon');
    expect(percentOf(moon.litFraction)).toBe('100%');
  });
  it('northern_lights: the sun 55.8 degrees down, the moon down', () => {
    expect((-sunPosition(kindAt('northern_lights'), DENVER).altitudeDeg).toFixed(1)).toBe('55.8');
    expect(moonPosition(kindAt('northern_lights'), DENVER).altitudeDeg).toBeLessThan(0);
  });
  it('the azimuths behind the camera headings of the clear kinds', () => {
    const heading = (kind: string) => config.kinds[kind].headingDeg;
    nearAngle(sunPosition(kindAt('sunny'), DENVER).azimuthDeg + 180, heading('sunny'), 1);
    nearAngle(sunPosition(kindAt('hot'), DENVER).azimuthDeg + 180, heading('hot'), 1);
    nearAngle(sunPosition(kindAt('cold'), DENVER).azimuthDeg + 180, heading('cold'), 1);
    nearAngle(moonPosition(kindAt('clear_night'), DENVER).azimuthDeg + 180, heading('clear_night'), 1);
    nearAngle(moonPosition(kindAt('full_moon'), DENVER).azimuthDeg + 180, heading('full_moon'), 1);
    nearAngle(sunPosition(kindAt('rainbow'), DENVER).azimuthDeg + 38, heading('rainbow'), 1);
  });
});

describe('astro: day or night (4.2) and the moon rule\'s inputs (4.7)', () => {
  it('the showcase day: 8 PM day, 9 PM night, 5 AM night, 6 AM day', () => {
    expect(isDay(at('2026-06-19T02:00:00Z'), DENVER)).toBe(true);
    expect(isDay(at('2026-06-19T03:00:00Z'), DENVER)).toBe(false);
    expect(isDay(at('2026-06-18T11:00:00Z'), DENVER)).toBe(false);
    expect(isDay(at('2026-06-18T12:00:00Z'), DENVER)).toBe(true);
  });
  it('10 PM: the moon 18.9 degrees up, 22 percent lit', () => {
    const moon = moonState(at('2026-06-19T04:00:00Z'), DENVER);
    expect(moon.altitudeDeg.toFixed(1)).toBe('18.9');
    expect(percentOf(moon.litFraction)).toBe('22%');
  });
  it('12 AM: the moon has set, at 11:46 PM', () => {
    const midnight = at('2026-06-19T06:00:00Z');
    expect(moonPosition(midnight, DENVER).altitudeDeg).toBeLessThanOrEqual(0);
    expect(clock(nextMoonset(at('2026-06-19T04:00:00Z'), DENVER)!, MDT)).toBe('11:46 PM');
  });
  it('June 29, 2026, 11 PM: 99.8 percent lit, 15.5 degrees up', () => {
    const moon = moonState(at('2026-06-30T05:00:00Z'), DENVER);
    expect((moon.litFraction * 100).toFixed(1)).toBe('99.8');
    expect(moon.altitudeDeg.toFixed(1)).toBe('15.5');
  });
});

describe('astro: the Sun page from sunset to sunrise (3.7, D43)', () => {
  it('the showcase day at 10:00 PM MDT: 5:32 AM, SUNSET 8:30 PM, 14 h 58 min, FIRST LIGHT 4:59 AM', () => {
    const times = sunTimes(at('2026-06-19T04:00:00Z'), DENVER);
    expect(times.sunIsUp).toBe(false);
    expect(times.next).toBe('sunrise');
    nearInstant(times.sunriseMs, '2026-06-19T11:32:20Z');
    nearInstant(times.sunsetMs, '2026-06-19T02:30:13Z');
    nearInstant(times.daySunsetMs, '2026-06-20T02:30:29Z');
    nearInstant(times.firstLightMs, '2026-06-19T10:59:07Z');
    expect(times.daySunriseMs).toBe(times.sunriseMs);
    expect(clock(times.sunriseMs!, MDT)).toBe('5:32 AM');
    expect(clock(times.sunsetMs!, MDT)).toBe('8:30 PM');
    expect(lengthOf(shownMinute(times.daySunsetMs!) - shownMinute(times.daySunriseMs!))).toBe('14 h 58 min');
    expect(clock(times.firstLightMs!, MDT)).toBe('4:59 AM');
  });
  it('Denver, March 10, 2026, 10:00 PM MDT: the reading is 7:18 AM, the next sunrise', () => {
    const times = sunTimes(at('2026-03-11T04:00:00Z'), DENVER);
    nearInstant(times.sunriseMs, '2026-03-11T13:17:55Z');
    expect(clock(times.sunriseMs!, MDT)).toBe('7:18 AM');
  });
  it('by day on March 10, 2026 the sunrise is that day\'s own, 7:19:29 AM', () => {
    nearInstant(sunTimes(at('2026-03-10T19:00:00Z'), DENVER).sunriseMs, '2026-03-10T13:19:29Z');
  });
  it('before sunrise the sunset is the one just past and the sunrise the one to come', () => {
    const early = at('2026-06-18T09:00:00Z');
    const times = sunTimes(early, DENVER);
    expect(times.sunIsUp).toBe(false);
    expect(times.sunsetMs!).toBeLessThan(early);
    expect(times.sunriseMs!).toBeGreaterThan(early);
    expect(times.firstLightMs!).toBeLessThan(times.sunriseMs!);
    expect(times.sunsetMs).toBe(previousSunset(early, DENVER));
    nearInstant(times.sunriseMs, '2026-06-18T11:32:11Z');
    expect(previousSunrise(MOMENT, DENVER)).not.toBeNull();
    nearInstant(previousSunrise(MOMENT, DENVER), '2026-06-18T11:32:11Z');
  });
});

describe('astro: where the sky gives no event', () => {
  const UTQIAGVIK: Place = { latDeg: 71.2906, lonDeg: -156.7886, heightM: 3 };
  const FAIRBANKS: Place = { latDeg: 64.8378, lonDeg: -147.7164, heightM: 136 };
  it('a polar day has no sunrise and no sunset in the next 24 hours', () => {
    const times = sunTimes(at('2026-06-18T20:00:00Z'), UTQIAGVIK);
    expect(times).toMatchObject({ sunIsUp: true, sunriseMs: null, sunsetMs: null, next: null, daylightMs: null, firstLightMs: null, lastLightMs: null });
  });
  it('a polar night has none either, and the sun is down', () => {
    const times = sunTimes(at('2026-12-21T20:00:00Z'), UTQIAGVIK);
    expect(times).toMatchObject({ sunIsUp: false, sunriseMs: null, sunsetMs: null, next: null, daylightMs: null });
  });
  it('where the sun sets but never goes 6 degrees under, there is no first light and no last light', () => {
    const times = sunTimes(at('2026-06-21T09:30:00Z'), FAIRBANKS);
    expect(times.sunIsUp).toBe(false);
    expect(times.sunriseMs).not.toBeNull();
    expect(times.sunsetMs).not.toBeNull();
    expect(times.firstLightMs).toBeNull();
    expect(times.lastLightMs).toBeNull();
  });
  it('the moon that has just set gives no moonset in the next 24 hours', () => {
    expect(nextMoonset(at('2026-06-19T06:00:00Z'), DENVER)).toBeNull();
    expect(nextMoonset(at('2026-06-19T06:00:00Z'), DENVER, 2)).not.toBeNull();
  });
});

describe('astro: phase names (5.5)', () => {
  it.each([
    [0, 'New moon'], [5.99, 'New moon'], [6, 'Waxing crescent'], [83.99, 'Waxing crescent'],
    [84, 'First quarter'], [95.99, 'First quarter'], [96, 'Waxing gibbous'], [173.99, 'Waxing gibbous'],
    [174, 'Full moon'], [185.99, 'Full moon'], [186, 'Waning gibbous'], [263.99, 'Waning gibbous'],
    [264, 'Last quarter'], [275.99, 'Last quarter'], [276, 'Waning crescent'], [353.99, 'Waning crescent'],
    [354, 'New moon'], [354.01, 'New moon'], [359.99, 'New moon'], [360, 'New moon'], [-1, 'New moon'], [414.7, 'Waxing crescent'],
  ])('%s degrees is %s', (angle, name) => {
    expect(moonPhaseName(angle)).toBe(name);
  });
  it('the phase angle is 180 at the full moon and the disc is fully lit', () => {
    const full = nextFullMoon(MOMENT);
    near(moonPhase(full).phaseAngleDeg, 180, 0.001);
    expect(moonPhase(full).litFraction).toBeGreaterThan(0.995);
  });
});

describe('astro: what the sky and the sculptures take (5.6)', () => {
  it('the sun is drawn at azimuth 294 and 7.5 up, the moon at 248 and 44.5 up, the bow\'s centre at 114', () => {
    const sun = sunPosition(MOMENT, DENVER);
    const moon = moonPosition(MOMENT, DENVER);
    expect(Math.round(sun.azimuthDeg)).toBe(294);
    expect(sun.altitudeDeg.toFixed(1)).toBe('7.5');
    expect(Math.round(moon.azimuthDeg)).toBe(248);
    expect(moon.altitudeDeg.toFixed(1)).toBe('44.5');
    expect(Math.round(trueBow(sun.altitudeDeg, sun.azimuthDeg).centreAzimuthDeg)).toBe(114);
  });
  it('the true bow of 4.5: centre 114.39 and 7.54 under, top 34.46 up, feet at 72.9 and 155.8', () => {
    const bow = trueBow(7.54, 294.39);
    near(bow.centreAzimuthDeg, 114.39, 1e-9);
    near(bow.centreAltitudeDeg, -7.54, 1e-9);
    near(bow.topAltitudeDeg, 34.46, 1e-9);
    expect(bow.feetAzimuthDeg![0].toFixed(1)).toBe('72.9');
    expect(bow.feetAzimuthDeg![1].toFixed(1)).toBe('155.8');
    near(trueBow(40, 100).topAltitudeDeg, 2.0, 1e-9);
    expect(trueBow(50, 100).feetAzimuthDeg).toBeNull();
  });
  it('the bright side points along the sky toward the sun: a second way, from the two places in the sky', () => {
    // The bearing at the moon from straight up to the sun, on the sphere of the
    // sky of the place, with no refraction. It shares no step with the module's
    // way (position angle of the bright limb minus the parallactic angle).
    const instants = [MOMENT, at('2026-06-19T04:00:00Z'), at('2026-01-15T14:10:00Z'), at('2026-07-16T01:15:00Z'), at('2026-12-21T20:00:00Z'), at('2026-06-30T05:00:00Z')];
    for (const ms of instants) {
      for (const place of [DENVER, SEATTLE]) {
        const sun = sunPosition(ms, place);
        const moon = moonPosition(ms, place);
        const rad = Math.PI / 180;
        const turn = (sun.azimuthDeg - moon.azimuthDeg) * rad;
        const clockwise = Math.atan2(
          Math.cos(sun.altitudeTrueDeg * rad) * Math.sin(turn),
          Math.sin(sun.altitudeTrueDeg * rad) * Math.cos(moon.altitudeTrueDeg * rad) - Math.cos(sun.altitudeTrueDeg * rad) * Math.sin(moon.altitudeTrueDeg * rad) * Math.cos(turn),
        ) / rad;
        nearAngle(moonBrightSideDeg(ms, place), -clockwise, ANGLE_DEG);
      }
    }
  });
  it('the line between day and night: the sun\'s height from the point under it agrees with the place\'s own sky', () => {
    for (const ms of [MOMENT, at('2026-12-04T23:21:00Z'), at('2026-01-15T14:10:00Z')]) {
      const sub = subsolarPoint(ms);
      for (const place of [DENVER, SEATTLE, ATLANTA, NEW_YORK, NAMPA]) {
        near(sunAltitudeFromSubsolar(sub, place.latDeg, place.lonDeg), sunPosition(ms, place).altitudeTrueDeg, 0.01);
      }
      near(sunAltitudeFromSubsolar(sub, sub.latDeg, sub.lonDeg), 90, 1e-6);
    }
    const june = subsolarPoint(MOMENT);
    near(june.latDeg, 23.42, ANGLE_DEG);
    expect(june.lonDeg).toBeGreaterThan(-180);
    expect(june.lonDeg).toBeLessThanOrEqual(180);
  });
  it('a track holds the module\'s own positions at equal steps, both ends given', () => {
    const times = sunTimes(MOMENT, DENVER);
    const arch = sunTrack(times.sunriseMs!, times.sunsetMs!, 24, DENVER);
    expect(arch).toHaveLength(25);
    expect(arch[0].ms).toBe(times.sunriseMs);
    expect(arch[24].ms).toBe(times.sunsetMs);
    expect(arch[12]).toEqual({ ms: arch[12].ms, ...sunPosition(arch[12].ms, DENVER) });
    expect(Math.max(...arch.map((point) => point.altitudeDeg))).toBeGreaterThan(73);
    const arc = moonTrack(MOMENT, MOMENT + 3600000, 4, DENVER);
    expect(arc[4]).toEqual({ ms: MOMENT + 3600000, ...moonPosition(MOMENT + 3600000, DENVER) });
  });
  it('a direction in the sky is a unit vector: east, north, up', () => {
    const [east, north, up] = skyDirection(0, 90);
    near(east, 1, 1e-12);
    near(north, 0, 1e-12);
    near(up, 0, 1e-12);
    near(skyDirection(90, 0)[2], 1, 1e-12);
    const west = skyDirection(7.54, 294.39);
    expect(west[0]).toBeLessThan(0);
    expect(west[1]).toBeGreaterThan(0);
    near(Math.hypot(...west), 1, 1e-12);
  });
});

describe('astro: a pure function of the instant and the place (5.2)', () => {
  it('the same instant and place give the same values, whatever was asked before', () => {
    const first = JSON.stringify([sunPosition(MOMENT, DENVER), moonState(MOMENT, DENVER), sunTimes(MOMENT, DENVER), moonTimes(MOMENT, DENVER)]);
    sunTimes(at('2026-01-15T14:10:00Z'), SEATTLE);
    moonTimes(at('2026-12-21T20:00:00Z'), SEATTLE);
    const second = JSON.stringify([sunPosition(MOMENT, DENVER), moonState(MOMENT, DENVER), sunTimes(MOMENT, DENVER), moonTimes(MOMENT, DENVER)]);
    expect(second).toBe(first);
  });
  it('one event has one answer, to the millisecond, from whatever instant it is asked for', () => {
    const start = at('2026-06-18T06:00:00Z');
    const seen = { rise: new Set<number>(), set: new Set<number>(), first: new Set<number>(), last: new Set<number>(), moonset: new Set<number>(), moonrise: new Set<number>(), full: new Set<number>() };
    // Every 7 minutes of the showcase day in Denver, from midnight to 11:45 PM: while the day lasts, its events are the same events.
    for (let ms = start; ms < at('2026-06-19T05:45:00Z'); ms += 7 * 60000) {
      const times = sunTimes(ms, DENVER);
      const dayRise = times.sunIsUp ? times.sunriseMs! : ms < at('2026-06-18T12:00:00Z') ? times.sunriseMs! : previousSunrise(ms, DENVER)!;
      const daySet = ms < at('2026-06-18T12:00:00Z') ? nextSunset(ms, DENVER)! : times.sunsetMs!;
      seen.rise.add(dayRise);
      seen.set.add(daySet);
      if (ms > at('2026-06-18T12:00:00Z')) seen.last.add(times.lastLightMs!);
      if (ms < at('2026-06-19T02:00:00Z')) seen.first.add(times.firstLightMs!);
      seen.moonset.add(nextMoonset(ms, DENVER)!);
      if (ms > at('2026-06-18T17:00:00Z')) seen.moonrise.add(nextMoonrise(ms, DENVER)!);
      seen.full.add(nextFullMoon(ms));
    }
    for (const [name, values] of Object.entries(seen)) expect([name, values.size]).toEqual([name, 1]);
  });
  it('a place with no height is a place at 0 m', () => {
    const bare = { latDeg: DENVER.latDeg, lonDeg: DENVER.lonDeg };
    expect(sunTimes(MOMENT, bare)).toEqual(sunTimes(MOMENT, { ...bare, heightM: 0 }));
  });
  it('what is not an instant or a place is refused', () => {
    expect(() => sunPosition(Number.NaN, DENVER)).toThrow();
    expect(() => sunPosition(MOMENT, { latDeg: 91, lonDeg: 0 })).toThrow();
  });
  it('the folder reads no clock, draws no random number and makes no outside call', () => {
    const folder = join(ROOT, 'src', 'data', 'astro');
    for (const path of filesUnder(folder)) {
      const code = readFileSync(path, 'utf8').replace(/\/\*[\s\S]*?\*\//g, '').replace(/\/\/.*$/gm, '');
      expect(code).not.toMatch(/\bDate\b|Math\s*\.\s*random|performance\s*\.|\bfetch\s*\(|XMLHttpRequest|WebSocket|navigator\s*\.|\bimport\s*\(/);
    }
  });
});
