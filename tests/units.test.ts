// The units module against every example of kit/spec/DATA.md section 11 and
// kit/spec/SCREENS.md section 6, rows 40 to 53, character for character.
import { describe, expect, it } from 'vitest';
import * as u from '../src/data/units';

const DENVER = 'America/Denver';
const at = (iso: string) => Date.parse(iso);
const SHOWCASE = at('2026-06-19T01:42:00Z');

describe('units: written forms (11.2, rows 40 to 53)', () => {
  const pairs: [string, string | null, string | null][] = [
    ['temp 17.78 C', u.writeTemp(u.cToF(17.78)), '64°'],
    ['temp 64.5', u.writeTemp(64.5), '65°'],
    ['temp -4.5', u.writeTemp(-4.5), '-4°'],
    ['temp -4.4', u.writeTemp(-4.4), '-4°'],
    ['temp -0.4', u.writeTemp(-0.4), '0°'],
    ['temp kelvin', u.writeTemp(u.kToF(290.93)), '64°'],
    ['speed 9', u.writeSpeed(u.kmhToMph(14.5)), '9 mph'],
    ['speed 0', u.writeSpeed(0), 'Calm'],
    ['speed 0.49', u.writeSpeed(0.49), 'Calm'],
    ['speed 0.5', u.writeSpeed(0.5), '1 mph'],
    ['speed number', u.writeSpeedNumber(9.2), '9'],
    ['speed m/s', u.writeSpeed(u.msToMph(4)), '9 mph'],
    ['direction letter', u.pointOf(270), 'W'],
    ['direction NE', u.pointOf(45), 'NE'],
    ['north low edge', u.pointOf(337.5), 'N'],
    ['north high edge', u.pointOf(22.4), 'N'],
    ['north past edge', u.pointOf(22.5), 'NE'],
    ['north under edge', u.pointOf(337.4), 'NW'],
    ['direction fact', u.writeDirectionFact(270), 'W 270°'],
    ['direction words', u.writeFromDirection(270), 'From the west'],
    ['percent 71', u.writePercent(71.2), '71%'],
    ['percent 99.6', u.writePercent(99.6), '100%'],
    ['percent 101', u.writePercent(101), null],
    ['percent -1', u.writePercent(-1), null],
    ['percent 0', u.writePercent(0), '0%'],
    ['moon 99.4', u.writeMoonLit(99.4), '99%'],
    ['moon 99.6', u.writeMoonLit(99.6), '100%'],
    ['moon 99.49', u.writeMoonLit(99.49), '99%'],
    ['moon 0.4', u.writeMoonLit(0.4), '0%'],
    ['moon 0.5', u.writeMoonLit(0.5), '1%'],
    ['moon 21', u.writeMoonLit(21.3), '21%'],
    ['pressure', u.writePressure(u.paToInHg(101320)), '29.92 in'],
    ['pressure hPa', u.writePressure(u.hpaToInHg(1013.2)), '29.92 in'],
    ['pressure number', u.writePressureNumber(29.97), '29.97'],
    ['change +', u.writePressureChange(0.05), '+0.05 in'],
    ['change -', u.writePressureChange(-0.031), '-0.03 in'],
    ['change 0', u.writePressureChange(0.004), '0.00 in'],
    ['change -0', u.writePressureChange(-0.004), '0.00 in'],
    ['distance 9', u.writeDistance(u.mToMiles(14484)), '9 mi'],
    ['distance under 1', u.writeDistance(u.mToMiles(1609)), 'Under 1 mi'],
    ['distance 1', u.writeDistance(u.mToMiles(1609.344)), '1 mi'],
    ['distance most', u.writeDistance(u.mToMiles(40000)), '10 mi'],
    ['distance 0.6', u.writeDistance(0.6), 'Under 1 mi'],
    ['hail', u.writeHail(1), '1.00 in'],
    ['hail .75', u.writeHail(u.parseHailText('Up to .75')!), '0.75 in'],
    ['height', u.writeHeight(u.kmToFeet(15.24)), '50,000 ft'],
    ['height mark', u.writeHeightNumber(40000), '40,000'],
    ['height 900', u.writeHeight(900), '1,000 ft'],
    ['storm speed 18 kt', u.writeStormSpeed(u.ktToMph(18)), '20 mph'],
    ['storm speed 15 kt', u.writeStormSpeed(u.ktToMph(15)), '15 mph'],
    ['storm speed 22 kt', u.writeStormSpeed(u.ktToMph(22)), '25 mph'],
    ['clock', u.writeClock(SHOWCASE, DENVER), '7:42 PM'],
    ['clock bare', u.writeClockBare(SHOWCASE, DENVER), '7:42'],
    ['clock am', u.writeClock(at('2026-06-19T11:32:20Z'), DENVER), '5:32 AM'],
    ['clock seattle', u.writeClock(SHOWCASE, 'America/Los_Angeles'), '6:42 PM'],
    ['clock atlanta', u.writeClock(SHOWCASE, 'America/New_York'), '9:42 PM'],
    ['clock nampa', u.writeClock(SHOWCASE, 'America/Boise'), '7:42 PM'],
    ['hour', u.writeHour(at('2026-06-19T02:00:00Z'), DENVER), '8 PM'],
    ['midnight', u.writeHour(at('2026-06-19T06:00:00Z'), DENVER), '12 AM'],
    ['noon', u.writeHour(at('2026-06-18T18:00:00Z'), DENVER), '12 PM'],
    ['zoned long', u.writeZonedClock('2026-06-18T23:00:00-04:00', 'long', 'America/New_York'), '11:00 PM EDT'],
    ['zoned short', u.writeZonedClock('2026-06-18T23:00:00-04:00', 'short', 'America/New_York'), '11 PM EDT'],
    ['zoned short off the hour', u.writeZonedClock('2026-06-18T21:38:00-04:00', 'short', 'America/New_York'), '9:38 PM EDT'],
    ['zoned no zone name', u.writeZonedClock('2026-06-18T21:38:00-04:00'), '9:38 PM EDT'],
    ['zoned winter', u.writeZonedClock('2026-12-04T17:58:00-05:00'), '5:58 PM EST'],
    ['zoned central summer', u.writeZonedClock('2026-06-18T20:42:00-05:00'), '8:42 PM CDT'],
    ['until long', u.writeUntil(48), 'In 48 minutes'],
    ['until short', u.writeUntil(48, 'short'), 'In 48 min'],
    ['until one minute', u.writeUntil(1), 'In 1 minute'],
    ['until one minute, short', u.writeUntil(1, 'short'), 'In 1 min'],
    ['until two minutes', u.writeUntil(2), 'In 2 minutes'],
    ['until under a minute', u.writeUntil(0), 'In under a minute'],
    ['until under a minute, short', u.writeUntil(0.4, 'short'), 'In under a minute'],
    ['until, said', u.speakUntil(0), 'in under a minute'],
    ['until one minute, said', u.speakUntil(1), 'in 1 minute'],
    ['until 48 minutes, said', u.speakUntil(48), 'in 48 minutes'],
    ['until hours', u.writeUntil(125), 'In 2 h 5 min'],
    ['until hours 2', u.writeUntil(552), 'In 9 h 12 min'],
    ['length', u.writeLength(898), '14 h 58 min'],
    ['date', u.writeDate(SHOWCASE, DENVER), 'Thursday, June 18'],
    ['date time', u.writeDateTime(SHOWCASE, DENVER), 'Thursday, June 18 · 7:42 PM'],
    ['month day', u.writeMonthDay(at('2026-06-30T03:00:00Z'), DENVER), 'June 29'],
    ['weekday short', u.writeWeekdayShort(at('2026-06-19T18:00:00Z'), DENVER), 'FRI'],
    ['weekday', u.writeWeekday(at('2026-06-21T18:00:00Z'), DENVER), 'Sunday'],
    ['separator', u.SEPARATOR, ' · '],
  ];
  it('holds at least 40 pairs', () => expect(pairs.length).toBeGreaterThanOrEqual(40));
  it.each(pairs)('%s', (_name, got, want) => expect(got).toBe(want));
});

describe('units: sums and words', () => {
  it('sunset minus now equals the minutes shown (test 23)', () => {
    const sunset = u.nearestMinute(at('2026-06-19T02:30:29Z'));
    expect(u.writeClock(sunset, DENVER)).toBe('8:30 PM');
    expect(u.minutesBetween(SHOWCASE + 31000, sunset)).toBe(48);
  });
  it('sunset minus sunrise equals the length of day (test 22)', () => {
    const rise = u.nearestMinute(at('2026-06-18T11:32:10Z'));
    const set = u.nearestMinute(at('2026-06-19T02:30:29Z'));
    expect(u.writeLength(u.minutesBetween(rise, set))).toBe('14 h 58 min');
  });
  it('pressure: the shown change is the difference of the shown columns (trap 6)', () => {
    expect(u.writePressureChange(u.shownPressureChange(29.924, 29.966))).toBe('+0.05 in');
    expect(u.writePressureChange(u.shownPressureChange(29.92, 29.97))).toBe('+0.05 in');
  });
  it('the wind scale of row 63', () => {
    const steps: [number, string][] = [[0, 'Calm'], [0.4, 'Calm'], [1, 'Light air'], [3, 'Light air'], [4, 'Light breeze'], [7, 'Light breeze'], [8, 'Gentle breeze'], [9, 'Gentle breeze'], [12, 'Gentle breeze'], [13, 'Moderate breeze'], [18, 'Moderate breeze'], [19, 'Fresh breeze'], [24, 'Fresh breeze'], [25, 'Strong breeze'], [31, 'Strong breeze'], [32, 'Near gale'], [38, 'Near gale'], [39, 'Gale'], [46, 'Gale'], [47, 'Severe gale'], [54, 'Severe gale'], [55, 'Storm'], [63, 'Storm'], [64, 'Violent storm'], [72, 'Violent storm'], [73, 'Hurricane force'], [120, 'Hurricane force']];
    for (const [mph, word] of steps) expect(u.windScale(mph), `${mph}`).toBe(word);
  });
  it('the comfort word of row 64', () => {
    const steps: [number, string][] = [[29, 'Dry'], [30, 'Comfortable'], [54, 'Comfortable'], [55, 'Humid'], [64, 'Humid'], [65, 'Muggy'], [69, 'Muggy'], [70, 'Oppressive']];
    for (const [dew, word] of steps) expect(u.comfortWord(dew), `${dew}`).toBe(word);
  });
  it('the sky word of row 62', () => {
    const steps: [number, string][] = [[0, 'Clear'], [12, 'Clear'], [13, 'Mostly clear'], [37, 'Mostly clear'], [38, 'Partly cloudy'], [62, 'Partly cloudy'], [63, 'Mostly cloudy'], [70, 'Mostly cloudy'], [87, 'Mostly cloudy'], [88, 'Overcast'], [100, 'Overcast']];
    for (const [cloud, word] of steps) expect(u.skyWord(cloud), `${cloud}`).toBe(word);
    expect(u.skyWord(101)).toBe(null);
  });
  it('the trend word of R20, chosen after rounding (D7)', () => {
    expect(u.trendWord(0.01)).toBe('Steady');
    expect(u.trendWord(0.016)).toBe('Rising');
    expect(u.trendWord(0.02)).toBe('Rising');
    expect(u.trendWord(-0.02)).toBe('Falling');
    expect(u.trendWord(-0.014)).toBe('Steady');
  });
  it('hail size names (8.3)', () => {
    expect(u.hailName(1)).toBe('Quarter size');
    expect(u.hailName(0.75)).toBe('Penny size');
    expect(u.hailName(0.4)).toBe('Pea size');
    expect(u.hailName(1.8)).toBe('Golf ball size');
    expect(u.hailName(5)).toBe('Grapefruit size');
  });
  it('text that carries a number (traps 8 and 9)', () => {
    expect(u.parseSpeedText('5 to 10 mph')).toBe(10);
    expect(u.parseSpeedText('9 mph')).toBe(9);
    expect(u.parseSpeedText(null)).toBe(null);
    expect(u.parseHailText('Up to .75')).toBe(0.75);
    expect(u.parseHailText('0.00')).toBe(null);
    expect(u.parseHailText('1.00')).toBe(1);
    expect(u.parseGustText('70 MPH')).toBe(70);
    expect(u.parseGustText('0 MPH')).toBe(null);
  });
  it('each field is read with its own unit code (trap 7)', () => {
    expect(u.toFahrenheit({ value: 17.78, unit: 'wmoUnit:degC' })).toBeCloseTo(64.004, 3);
    expect(u.toFahrenheit({ value: 64, unit: 'wmoUnit:degF' })).toBe(64);
    expect(u.toFahrenheit({ value: 64, unit: 'wmoUnit:m' })).toBe(null);
    expect(u.toMph({ value: 10, unit: 'wmoUnit:km_h-1' })).toBeCloseTo(6.21371, 5);
    expect(u.toInHg({ value: 101325, unit: 'wmoUnit:Pa' })).toBeCloseTo(29.9213, 4);
    expect(u.toMiles({ value: 16093.44, unit: 'wmoUnit:m' })).toBeCloseTo(10, 6);
  });
  it('a day with a clock change lists 1 AM twice (trap 11)', () => {
    const start = at('2026-11-01T06:00:00Z'); // 12 AM MDT, Nov 1, 2026
    const labels = [0, 1, 2, 3].map((k) => u.writeHour(start + k * 3600000, DENVER));
    expect(labels).toEqual(['12 AM', '1 AM', '1 AM', '2 AM']);
  });
  it('a wall-clock time finds its instant in the zone', () => {
    expect(u.instantOfLocal(2026, 6, 18, 19, 42, DENVER)).toBe(SHOWCASE);
    expect(u.localDateKey(SHOWCASE, DENVER)).toBe(20260618);
    expect(u.zoneOffsetMinutes(SHOWCASE, DENVER)).toBe(-360);
  });
  it('where a storm is going (8.3)', () => {
    for (const from of [241, 244]) expect(u.pointOf(u.goingTo(from))).toBe('NE');
    expect(u.pointWord(u.pointOf(u.goingTo(241)))).toBe('northeast');
  });
});
