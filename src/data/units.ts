// The units module: every conversion, every rounding and every written form
// of a number, done once (kit/spec/DATA.md section 11; kit/spec/SCREENS.md
// section 6, rows 40 to 53). No screen, sentence rule or sculpture formats a
// number itself: what is written comes from here. The words and signs are
// those of the one copy table (src/ui/copy.ts); none is typed again here.
import { copy } from '../ui/copy';

const unit = copy.unit;

// ---- 11.1 conversions (full precision in, full precision out) ----

export const KMH_TO_MPH = 0.621371;
export const MS_TO_MPH = 2.236936;
export const KT_TO_MPH = 1.15078;
export const PA_PER_INHG = 3386.389;
export const HPA_TO_INHG = 0.02953;
export const M_PER_MILE = 1609.344;
export const KM_TO_FT = 3280.84;
export const MM_PER_INCH = 25.4;
const KELVIN_ZERO_C = 273.15;

export const cToF = (c: number): number => (c * 9) / 5 + 32;
export const kToF = (k: number): number => ((k - KELVIN_ZERO_C) * 9) / 5 + 32;
export const kmhToMph = (kmh: number): number => kmh * KMH_TO_MPH;
export const msToMph = (ms: number): number => ms * MS_TO_MPH;
export const ktToMph = (kt: number): number => kt * KT_TO_MPH;
export const paToInHg = (pa: number): number => pa / PA_PER_INHG;
export const hpaToInHg = (hpa: number): number => hpa * HPA_TO_INHG;
export const paToHpa = (pa: number): number => pa / 100;
export const mToMiles = (m: number): number => m / M_PER_MILE;
export const kmToFeet = (km: number): number => km * KM_TO_FT;
export const mmhToInh = (mmh: number): number => mmh / MM_PER_INCH;

/** A value as a source sends it: a number and the source's own unit code. */
export interface Quantity {
  value: number;
  unit: string;
}

const bare = (unit: string): string => unit.replace(/^(wmoUnit|nwsUnit|unit|uc):/, '');

/** Each field is read with its own unit code, never by assumption (11.3, trap 7). */
export function toFahrenheit(q: Quantity): number | null {
  switch (bare(q.unit)) {
    case 'degC':
      return cToF(q.value);
    case 'degF':
    case 'F':
      return q.value;
    case 'K':
      return kToF(q.value);
    default:
      return null;
  }
}
export function toMph(q: Quantity): number | null {
  switch (bare(q.unit)) {
    case 'km_h-1':
      return kmhToMph(q.value);
    case 'm_s-1':
      return msToMph(q.value);
    case 'kt':
    case 'kn':
      return ktToMph(q.value);
    case 'mph':
    case 'mi_h-1':
      return q.value;
    default:
      return null;
  }
}
export function toInHg(q: Quantity): number | null {
  switch (bare(q.unit)) {
    case 'Pa':
      return paToInHg(q.value);
    case 'hPa':
      return hpaToInHg(q.value);
    case 'inHg':
      return q.value;
    default:
      return null;
  }
}
export function toMiles(q: Quantity): number | null {
  switch (bare(q.unit)) {
    case 'm':
      return mToMiles(q.value);
    case 'km':
      return mToMiles(q.value * 1000);
    case 'mi':
      return q.value;
    default:
      return null;
  }
}
export function toPercent(q: Quantity): number | null {
  return bare(q.unit) === 'percent' ? q.value : null;
}
/**
 * A direction as sent is 0 to 360, both north. Anything else is no direction: absent, as a value outside its bounds
 * is (12.3), and never taken around the circle. Until Dec 18, 2026 it was: a station's 9999 for "no direction" was
 * shown as 279 degrees, from the west.
 */
export const DEGREES_SENT: readonly [number, number] = [0, 360];
export function toDegrees(q: Quantity): number | null {
  return bare(q.unit) === 'degree_(angle)' && q.value >= DEGREES_SENT[0] && q.value <= DEGREES_SENT[1] ? q.value : null;
}

// ---- 11.2 rounding (each rule once) ----

/** Nearest whole number; a half rounds up (64.5 gives 65, -4.5 gives -4). */
export function roundHalfUp(x: number): number {
  const r = Math.floor(x + 0.5);
  return r === 0 ? 0 : r;
}
const roundTo = (x: number, step: number): number => roundHalfUp(x / step) * step;
/** Two decimals, kept as a whole count of hundredths so no float tail is written. */
const hundredths = (x: number): number => roundHalfUp(x * 100);

export const roundTemp = (f: number): number => roundHalfUp(f);
export const roundMph = (mph: number): number => roundHalfUp(mph);
export const roundDegrees = (deg: number): number => ((roundHalfUp(deg) % 360) + 360) % 360;
/** Humidity, chance of rain, cloud cover: under 0 or over 100 as sent is absent (12.3), never clamped. */
export function roundPercent(p: number): number | null {
  return p < 0 || p > 100 ? null : roundHalfUp(p);
}
export const MOON_FULL_FROM = 99.5;
export const MOON_NEW_UNDER = 0.5;
/** Lit share of the moon in percent: 100 only at 99.5 or more, 0 only under 0.5. */
export function roundMoonLit(percent: number): number {
  if (percent >= MOON_FULL_FROM) return 100;
  if (percent < MOON_NEW_UNDER) return 0;
  return Math.min(99, Math.max(1, roundHalfUp(percent)));
}
/** inHg to two decimals, as a number. */
export const roundInHg = (inHg: number): number => hundredths(inHg) / 100;
export const VISIBILITY_MOST_MILES = 10;
export const CLOUD_TOP_STEP_FT = 1000;
export const STORM_SPEED_STEP_MPH = 5;
export const roundCloudTopFt = (ft: number): number => roundTo(ft, CLOUD_TOP_STEP_FT);
export const roundStormMph = (mph: number): number => roundTo(mph, STORM_SPEED_STEP_MPH);
export const MS_PER_MINUTE = 60000;
/** A clock time to the nearest minute (11.2). */
export const nearestMinute = (ms: number): number => roundHalfUp(ms / MS_PER_MINUTE) * MS_PER_MINUTE;
/** The time now with its seconds cut off, as a clock shows it (3.7). */
export const cutToMinute = (ms: number): number => Math.floor(ms / MS_PER_MINUTE) * MS_PER_MINUTE;

// ---- rows 40 to 47: written numbers ----

export const DEGREE: string = unit.degree;
export const SEPARATOR: string = unit.separator;
export const CALM: string = copy.calm;
export const CALM_UNDER_MPH = 1;

/** Row 40: "64°", "-4°". Takes unrounded °F. */
export function writeTemp(f: number): string {
  const shown = roundTemp(f);
  return `${shown < 0 ? unit.minus : ''}${Math.abs(shown)}${DEGREE}`;
}
/** Whether a speed reads "Calm": its whole mph is under 1 (11.2: under 0.5 mph before rounding). */
export const isCalm = (mph: number): boolean => roundMph(mph) < CALM_UNDER_MPH;
/** Row 41: "9 mph"; "Calm". Takes unrounded mph. */
export const writeSpeed = (mph: number): string => (isCalm(mph) ? CALM : `${roundMph(mph)} ${unit.speed}`);
/** The bare number of a speed, for a chart column or a short form ("9", "Gusts 17"). */
export const writeSpeedNumber = (mph: number): string => `${roundMph(mph)}`;
/** Row 43: "71%"; null when the value as sent is under 0 or over 100. */
export function writePercent(p: number): string | null {
  const r = roundPercent(p);
  return r === null ? null : `${r}${unit.percent}`;
}
export const writeMoonLit = (percent: number): string => `${roundMoonLit(percent)}${unit.percent}`;
const fixed2 = (count: number): string => {
  const whole = Math.floor(Math.abs(count) / 100);
  const rest = Math.abs(count) % 100;
  return `${whole}.${rest < 10 ? '0' : ''}${rest}`;
};
/** Row 44: "29.92 in". Takes unrounded inHg. */
export const writePressure = (inHg: number): string => `${fixed2(hundredths(inHg))} ${unit.inches}`;
export const writePressureNumber = (inHg: number): string => fixed2(hundredths(inHg));
/** Row 44: a change always carries its sign; zero is "0.00 in". Takes the unrounded change. */
export function writePressureChange(inHg: number): string {
  const count = hundredths(inHg);
  return `${count > 0 ? unit.plus : count < 0 ? unit.minus : ''}${fixed2(count)} ${unit.inches}`;
}
/** The change between two pressures as shown (11.3, trap 6): the difference of the two rounded columns. */
export const shownPressureChange = (fromInHg: number, toInHg: number): number => (hundredths(toInHg) - hundredths(fromInHg)) / 100;
/** Row 45: "9 mi"; "Under 1 mi"; "10 mi" is the most shown. Takes unrounded miles. */
export function writeDistance(miles: number): string {
  if (miles < 1) return unit.underOneMile;
  return `${Math.min(VISIBILITY_MOST_MILES, roundHalfUp(miles))} ${unit.miles}`;
}
/** Row 46: "1.00 in". */
export const writeHail = (inches: number): string => `${fixed2(hundredths(inches))} ${unit.inches}`;
const withComma = (n: number): string => `${n}`.replace(/\B(?=(\d{3})+(?!\d))/g, ',');
/** Row 47: "50,000 ft". Takes unrounded feet. */
export const writeHeight = (ft: number): string => `${withComma(roundCloudTopFt(ft))} ${unit.feet}`;
/** Row 47: "40,000" on the lower rod marks. */
export const writeHeightNumber = (ft: number): string => withComma(roundCloudTopFt(ft));
/** Storm speed: knots in, mph to the nearest 5 out ("25 mph"). */
export const writeStormSpeed = (mph: number): string => `${roundStormMph(mph)} ${unit.speed}`;
/** Map rain rate for sentences: inches per hour to two decimals. */
export const writeRainRate = (inPerHour: number): string => fixed2(hundredths(inPerHour));

// ---- row 42: direction ----

const SIXTEEN = copy.compass.short;
/** The eight points of row 42, clockwise from north: every second one of the sixteen the copy file holds. */
export const POINTS = [SIXTEEN[0], SIXTEEN[2], SIXTEEN[4], SIXTEEN[6], SIXTEEN[8], SIXTEEN[10], SIXTEEN[12], SIXTEEN[14]] as const;
export type Point = (typeof POINTS)[number];
const WORDS = copy.compass.word;
const POINT_WORDS: Record<Point, string> = { N: WORDS[0], NE: WORDS[2], E: WORDS[4], SE: WORDS[6], S: WORDS[8], SW: WORDS[10], W: WORDS[12], NW: WORDS[14] };
const SECTOR = 45;
/** The eight-point letter nearest the unrounded degrees; north is 337.5 to 22.5. */
export function pointOf(deg: number): Point {
  const turn = ((deg % 360) + 360) % 360;
  return POINTS[Math.floor((turn + SECTOR / 2) / SECTOR) % POINTS.length];
}
export const pointWord = (point: Point): string => POINT_WORDS[point];
/** "From the west". */
export const writeFromDirection = (deg: number): string => copy.windFrom.canonical(pointWord(pointOf(deg)));
/** "W 270°": the Wind fact. */
export const writeDirectionFact = (deg: number): string => `${pointOf(deg)} ${roundDegrees(deg)}${DEGREE}`;
export const writeDegrees = (deg: number): string => `${roundDegrees(deg)}${DEGREE}`;
/** Where a storm is going: the degrees it comes from, plus 180 (3.9). */
export const goingTo = (fromDeg: number): number => (fromDeg + 180) % 360;

// ---- words that are values (rows 62 to 65, 67), chosen from rounded numbers ----

/** The least whole mph of each step of row 63, in the order of `copy.windScale`. */
const BEAUFORT_FROM = [0, 1, 4, 8, 13, 19, 25, 32, 39, 47, 55, 64, 73];
/** Row 63, by the speed as shown. */
export function windScale(mph: number): string {
  const shown = roundMph(mph);
  let step = 0;
  for (let i = 0; i < BEAUFORT_FROM.length; i += 1) if (shown >= BEAUFORT_FROM[i]) step = i;
  return copy.windScale[step];
}
const COMFORT: [number, string][] = [
  [70, copy.comfort.oppressive],
  [65, copy.comfort.muggy],
  [55, copy.comfort.humid],
  [30, copy.comfort.comfortable],
];
/** Row 64, by the dew point as shown. */
export function comfortWord(dewF: number): string {
  const shown = roundTemp(dewF);
  return COMFORT.find(([from]) => shown >= from)?.[1] ?? copy.comfort.dry;
}
const SKY: [number, string][] = [
  [88, copy.sky.overcast],
  [63, copy.sky.mostlyCloudy],
  [38, copy.sky.partlyCloudy],
  [13, copy.sky.mostlyClear],
  [0, copy.sky.clear],
];
/** Row 62, by the cloud cover as shown; null when the cover is absent. */
export function skyWord(cloudPercent: number): string | null {
  const shown = roundPercent(cloudPercent);
  return shown === null ? null : SKY.find(([from]) => shown >= from)![1];
}
/** The sky cover code of 4.6 for the same bands. */
export function skyCode(cloudPercent: number): 'skc' | 'few' | 'sct' | 'bkn' | 'ovc' | null {
  const shown = roundPercent(cloudPercent);
  if (shown === null) return null;
  return shown >= 88 ? 'ovc' : shown >= 63 ? 'bkn' : shown >= 38 ? 'sct' : shown >= 13 ? 'few' : 'skc';
}
export const TREND_STEP_INHG = 0.02;
/** Row 65 (R20, D7): the change is rounded to two decimals before the word is chosen. */
export function trendWord(changeInHg: number): string {
  const count = hundredths(changeInHg);
  const step = hundredths(TREND_STEP_INHG);
  return count >= step ? copy.trend.rising : count <= -step ? copy.trend.falling : copy.trend.steady;
}
const HAIL_NAMES: [number, string][] = [
  [4.5, copy.hailName.grapefruit],
  [4.0, copy.hailName.softball],
  [3.0, copy.hailName.teaCup],
  [2.75, copy.hailName.baseball],
  [2.5, copy.hailName.tennisBall],
  [2.0, copy.hailName.henEgg],
  [1.75, copy.hailName.golfBall],
  [1.5, copy.hailName.pingPongBall],
  [1.25, copy.hailName.halfDollar],
  [1.0, copy.hailName.quarter],
  [0.88, copy.hailName.nickel],
  [0.75, copy.hailName.penny],
  [0.5, copy.hailName.marble],
];
/** Row 67: the largest name at or under the size ("Quarter size"). */
export function hailName(inches: number): string {
  const shown = hundredths(inches) / 100;
  return HAIL_NAMES.find(([from]) => shown >= from)?.[1] ?? copy.hailName.pea;
}

// ---- text that carries a number (11.3, traps 8 and 9) ----

/** "9 mph" or "5 to 10 mph": the last number is the speed. */
export function parseSpeedText(text: string | null | undefined): number | null {
  const all = text?.match(/\d+(\.\d+)?/g);
  return all ? Number(all[all.length - 1]) : null;
}
/** "1.00", "Up to .75", "0.00": the number; null when absent or 0 (the fact hides). */
export function parseHailText(text: string | null | undefined): number | null {
  const found = text?.match(/\d*\.?\d+/);
  const size = found ? Number(found[0]) : 0;
  return size > 0 ? size : null;
}
/** "70 MPH": the number; null when absent or 0. */
export function parseGustText(text: string | null | undefined): number | null {
  const found = text?.match(/\d+(\.\d+)?/);
  const gust = found ? Number(found[0]) : 0;
  return gust > 0 ? gust : null;
}

// ---- rows 48 to 52: clock times, dates, lengths of time ----
// Every form below is a pure function of an instant and an IANA zone name.

interface Parts {
  year: number;
  month: number;
  day: number;
  hour: number;
  minute: number;
  second: number;
  weekday: string;
  monthName: string;
  zoneLetters: string;
}
const formatters = new Map<string, Intl.DateTimeFormat>();
function formatter(zone: string): Intl.DateTimeFormat {
  let f = formatters.get(zone);
  if (!f) {
    f = new Intl.DateTimeFormat('en-US', { timeZone: zone, hourCycle: 'h23', year: 'numeric', month: 'long', day: 'numeric', weekday: 'long', hour: 'numeric', minute: 'numeric', second: 'numeric', timeZoneName: 'short' });
    formatters.set(zone, f);
  }
  return f;
}
/** The zone names this machine could not read, so each is tried once. Never more than `UNREAD_MOST`: the names come from outside. */
const unread = new Set<string>();
const UNREAD_MOST = 64;
/**
 * Whether this machine's zone tables hold a zone name, so a clock can be written in it. Every clock here is
 * written through `formatter`, which throws on a name the tables do not hold ("Invalid time zone specified").
 */
export function zoneReads(zone: string): boolean {
  if (unread.has(zone)) return false;
  try {
    formatter(zone);
    return true;
  } catch {
    if (unread.size >= UNREAD_MOST) unread.clear();
    unread.add(zone);
    return false;
  }
}
/** The months as the zone formatter names them: the same words the copy file holds, in the same order. */
const MONTHS: readonly string[] = copy.month;
/** The wall-clock parts of an instant in a zone. */
export function zoneParts(ms: number, zone: string): Parts {
  // READ ONCE A SECOND AND A ZONE (MEASURED Dec 28, 2026, on a page whose draws were left out: a live frame asks this of
  // the same instant in the same zone many times, each a `formatToParts`, 124 to 135 ms of the page's thread in the 4 s of
  // a change of view). The parts are the whole second's (the formatter names nothing finer), so every instant of one
  // second in one zone has the same parts; each caller is handed its own copy.
  const second = Math.floor(Math.trunc(ms) / 1000), key = `${zone}|${second}`, kept = PARTS.get(key);
  if (kept) return { ...kept };
  const got: Record<string, string> = {};
  for (const part of formatter(zone).formatToParts(new Date(ms))) got[part.type] = part.value;
  const parts: Parts = {
    year: Number(got.year),
    month: MONTHS.indexOf(got.month) + 1,
    day: Number(got.day),
    hour: Number(got.hour) % 24,
    minute: Number(got.minute),
    second: Number(got.second),
    weekday: got.weekday,
    monthName: got.month,
    zoneLetters: got.timeZoneName,
  };
  if (Number.isFinite(second)) { if (PARTS.size >= PARTS_MOST) PARTS.clear(); PARTS.set(key, parts); }
  return { ...parts };
}
const PARTS = new Map<string, Parts>(), PARTS_MOST = 256;
/** Minutes east of UTC at an instant in a zone. */
export function zoneOffsetMinutes(ms: number, zone: string): number {
  const p = zoneParts(ms, zone);
  const asUtc = Date.UTC(p.year, p.month - 1, p.day, p.hour, p.minute, p.second);
  return Math.round((asUtc - Math.floor(ms / 1000) * 1000) / MS_PER_MINUTE);
}
/** The instant of a wall-clock time in a zone (the earlier one when a clock change repeats it). */
export function instantOfLocal(year: number, month: number, day: number, hour: number, minute: number, zone: string): number {
  const guess = Date.UTC(year, month - 1, day, hour, minute);
  const first = guess - zoneOffsetMinutes(guess, zone) * MS_PER_MINUTE;
  const second = guess - zoneOffsetMinutes(first, zone) * MS_PER_MINUTE;
  return Math.min(first, second) === second || zoneOffsetMinutes(second, zone) === zoneOffsetMinutes(first, zone) ? second : first;
}
const hour12 = (hour: number): number => (hour % 12 === 0 ? 12 : hour % 12);
const half = (hour: number): string => (hour < 12 ? unit.am : unit.pm);
const two = (n: number): string => (n < 10 ? `0${n}` : `${n}`);

/** Row 48: "7:42 PM". The seconds are cut off; round an event with nearestMinute first. */
export function writeClock(ms: number, zone: string): string {
  const p = zoneParts(ms, zone);
  return `${hour12(p.hour)}:${two(p.minute)} ${half(p.hour)}`;
}
/** The status bar form of row 48: "7:42". */
export function writeClockBare(ms: number, zone: string): string {
  const p = zoneParts(ms, zone);
  return `${hour12(p.hour)}:${two(p.minute)}`;
}
/** Row 49: "8 PM", "12 AM". */
export function writeHour(ms: number, zone: string): string {
  const p = zoneParts(ms, zone);
  return `${hour12(p.hour)} ${half(p.hour)}`;
}
/** Row 52: "Thursday, June 18". */
export function writeDate(ms: number, zone: string): string {
  const p = zoneParts(ms, zone);
  return `${p.weekday}, ${p.monthName} ${p.day}`;
}
/** Row 52: "June 29". */
export function writeMonthDay(ms: number, zone: string): string {
  const p = zoneParts(ms, zone);
  return `${p.monthName} ${p.day}`;
}
/** Row 7: "Thursday, June 18 · 7:42 PM". */
export const writeDateTime = (ms: number, zone: string): string => copy.dateLine.canonical(writeDate(ms, zone), writeClock(ms, zone));
/** Row 10: "FRI"; sentences spell the day out ("Friday"). */
export const writeWeekday = (ms: number, zone: string): string => zoneParts(ms, zone).weekday;
const WEEKDAYS: readonly string[] = copy.weekdayLong;
export const writeWeekdayShort = (ms: number, zone: string): string => copy.weekday[WEEKDAYS.indexOf(zoneParts(ms, zone).weekday)];
export const TODAY: string = copy.todayLabel;
/** The local date as one sortable number, YYYYMMDD. */
export function localDateKey(ms: number, zone: string): number {
  const p = zoneParts(ms, zone);
  return p.year * 10000 + p.month * 100 + p.day;
}

// Zone letters (11.3, trap 12): only a storm's times carry them. With the
// place's zone name they are the zone's own letters at that instant; with the
// offset alone they come from this table of United States offsets.
const LETTERS_BY_OFFSET: Record<string, [standard: string, daylight: string]> = {
  '-240': ['AST', 'EDT'],
  '-300': ['EST', 'CDT'],
  '-360': ['CST', 'MDT'],
  '-420': ['MST', 'PDT'],
  '-480': ['PST', 'AKDT'],
  '-540': ['AKST', 'HDT'],
  '-600': ['HST', 'HST'],
  '600': ['ChST', 'ChST'],
};
const DAYLIGHT_PROBE_ZONE = 'America/New_York';
const NEW_YORK_DAYLIGHT_OFFSET = -240;
/** The offset in minutes written at the end of an ISO time ("-04:00"); null when it has none. */
export function isoOffsetMinutes(iso: string): number | null {
  const found = iso.match(/([+-])(\d{2}):?(\d{2})$/);
  if (found) return (found[1] === '-' ? -1 : 1) * (Number(found[2]) * 60 + Number(found[3]));
  return /Z$/.test(iso) ? 0 : null;
}
export function zoneLetters(ms: number, offsetMinutes: number, zone?: string | null): string {
  if (zone && zoneOffsetMinutes(ms, zone) === offsetMinutes) {
    const letters = zoneParts(ms, zone).zoneLetters;
    if (/^[A-Za-z]+$/.test(letters)) return letters;
  }
  const pair = LETTERS_BY_OFFSET[`${offsetMinutes}`];
  if (!pair) return offsetMinutes === 0 ? 'UTC' : '';
  const daylight = zoneOffsetMinutes(ms, DAYLIGHT_PROBE_ZONE) === NEW_YORK_DAYLIGHT_OFFSET;
  return pair[daylight ? 1 : 0];
}
/** Row 50: "11:00 PM EDT"; short "11 PM EDT" only on the hour. `iso` is the storm's own time with its offset. */
export function writeZonedClock(iso: string, form: 'long' | 'short' = 'long', zone?: string | null): string | null {
  const ms = Date.parse(iso);
  const offset = isoOffsetMinutes(iso);
  if (Number.isNaN(ms) || offset === null) return null;
  const local = new Date(cutToMinute(ms) + offset * MS_PER_MINUTE);
  const hour = local.getUTCHours();
  const minute = local.getUTCMinutes();
  const letters = zoneLetters(ms, offset, zone);
  const clock = form === 'short' && minute === 0 ? `${hour12(hour)} ${half(hour)}` : `${hour12(hour)}:${two(minute)} ${half(hour)}`;
  return letters ? `${clock} ${letters}` : clock;
}

/** Whole minutes between two clock times as shown: each is cut to its minute first (11.2). */
export const minutesBetween = (fromMs: number, toMs: number): number => Math.round((cutToMinute(toMs) - cutToMinute(fromMs)) / MS_PER_MINUTE);
const MINUTES_PER_HOUR = 60;
/** Row 51: "14 h 58 min"; "48 min" under one hour. */
export function writeLength(minutes: number): string {
  const whole = Math.max(0, Math.round(minutes));
  if (whole < MINUTES_PER_HOUR) return `${whole} ${unit.min}`;
  return `${Math.floor(whole / MINUTES_PER_HOUR)} ${unit.hours} ${whole % MINUTES_PER_HOUR} ${unit.min}`;
}
/** Rows 16 and 17: "In 48 minutes"; short "In 48 min"; from one hour up "In 2 h 5 min" in both forms. */
export function writeUntil(minutes: number, form: 'long' | 'short' = 'long'): string {
  const whole = Math.max(0, Math.round(minutes));
  // The last minute before the sun rises or sets read "In 0 minutes" and "In 0 min" (SEEN Dec 12, 2026, the made day at
  // 5:32 AM and 8:30 PM; the lead's ruling D719: "In under a minute" whenever the whole minutes left are 0). The short
  // form says "Under a minute": the longer words ran 8 px past the Sunset reading's part on Desktop's Now (TYPE's measure).
  if (whole === 0) return form === 'short' ? copy.underAMinute : copy.inUnderAMinute;
  if (whole >= MINUTES_PER_HOUR || form === 'short') return copy.inTime(writeLength(whole));
  // One minute before, the long form read "In 1 minutes" (SEEN the same day at 5:31 AM and 8:29 PM; ruling D719).
  if (whole === 1) return copy.inOneMinute;
  return copy.inTime(`${whole} ${unit.minutes}`);
}

// ---- the names read aloud (SCREENS.md section 9): whole words, never the short forms ----

/** The whole words of the units as they are read aloud: the copy file's own. */
const SAID = copy.readAloud;
export const speakTemp = (f: number): string => `${roundTemp(f)} ${SAID.degrees}`;
export const speakSpeed = (mph: number): string => (isCalm(mph) ? CALM : `${roundMph(mph)} ${SAID.milesPerHour}`);
export const speakStormSpeed = (mph: number): string => `${roundStormMph(mph)} ${SAID.milesPerHour}`;
export function speakPercent(p: number): string | null {
  const r = roundPercent(p);
  return r === null ? null : `${r} ${SAID.percent}`;
}
export const speakMoonLit = (percent: number): string => `${roundMoonLit(percent)} ${SAID.percent}`;
export const speakPressure = (inHg: number): string => `${fixed2(hundredths(inHg))} ${SAID.inchesOfMercury}`;
export function speakPressureChange(inHg: number): string {
  const count = hundredths(inHg);
  return `${count > 0 ? 'up ' : count < 0 ? 'down ' : ''}${fixed2(count)} ${SAID.inchesOfMercury}`;
}
export function speakDistance(miles: number): string {
  if (miles < 1) return SAID.underOneMile;
  const shown = Math.min(VISIBILITY_MOST_MILES, roundHalfUp(miles));
  return `${shown} ${shown === 1 ? 'mile' : SAID.miles}`;
}
export const speakHail = (inches: number): string => `${fixed2(hundredths(inches))} inches`;
export const speakHeight = (ft: number): string => `${withComma(roundCloudTopFt(ft))} ${SAID.feet}`;
export const speakDegrees = (deg: number): string => `${roundDegrees(deg)} ${SAID.degrees}`;
const ZONE_WORDS: Record<string, string> = { E: copy.readAloud.zone.eastern, C: copy.readAloud.zone.central, M: copy.readAloud.zone.mountain, P: copy.readAloud.zone.pacific, AK: 'Alaska', H: 'Hawaii', A: 'Atlantic', Ch: 'Chamorro' };
/** "11 PM Eastern": the time with its zone, read aloud. */
export function speakZonedClock(iso: string, zone?: string | null): string | null {
  const written = writeZonedClock(iso, 'short', zone);
  if (written === null) return null;
  return written.replace(/ ([A-Za-z]+)$/, (_all, letters: string) => {
    const word = ZONE_WORDS[letters.replace(/[SD]?T$/, '')];
    return word ? ` ${word}` : ` ${letters}`;
  });
}
/** "in 48 minutes" said aloud; "in under a minute" where the whole minutes left are 0 (ruling D719). */
export function speakUntil(minutes: number): string {
  return Math.max(0, Math.round(minutes)) === 0 ? copy.inUnderAMinute.toLowerCase() : `in ${speakLength(minutes)}`;
}
export function speakLength(minutes: number): string {
  const whole = Math.max(0, Math.round(minutes));
  const hours = Math.floor(whole / MINUTES_PER_HOUR);
  const rest = whole % MINUTES_PER_HOUR;
  const m = `${rest} ${rest === 1 ? 'minute' : copy.unit.minutes}`;
  return hours === 0 ? m : `${hours} ${hours === 1 ? 'hour' : 'hours'} ${m}`;
}
