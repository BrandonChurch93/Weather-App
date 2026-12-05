// Shared arithmetic of the showcase sets: the conversions of DATA.md 11.1, the mid-step
// values of 10.2, and the time forms the sources send. Used by the scripts that write the
// sets and by the command that checks them (tools/showcase.mjs).
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

export const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..', '..');
export const SHOWCASE = join(ROOT, 'data', 'showcase');
export const readJson = (path) => JSON.parse(readFileSync(path, 'utf8'));

// DATA.md 11.1, the table of conversions.
export const KMH_TO_MPH = 0.621371;
export const PA_PER_INHG = 3386.389;
export const HPA_TO_INHG = 0.02953;
export const METRES_PER_MILE = 1609.344;
export const KM_TO_FEET = 3280.84;
export const MM_PER_INCH = 25.4;
export const KNOTS_TO_MPH = 1.15078;
export const cToF = (c) => (c * 9) / 5 + 32;
export const fToC = (f) => ((f - 32) * 5) / 9;
export const kmhToMph = (kmh) => kmh * KMH_TO_MPH;
export const mphToKmh = (mph) => mph / KMH_TO_MPH;
export const paToInHg = (pa) => pa / PA_PER_INHG;
export const metresToMiles = (m) => m / METRES_PER_MILE;

// DATA.md 11.2: a half rounds up (64.5 gives 65, -4.5 gives -4).
export const roundHalfUp = (x) => Math.floor(x + 0.5);
export const round2 = (x) => Math.round(x * 100) / 100;

// The stored value whose shown value sits in the middle of its rounding step (10.2).
export const storedC = (shownF) => round2(fToC(shownF));
export const storedKmh = (shownMph) => round2(mphToKmh(shownMph));
export const storedMetres = (shownMiles) => Math.round(shownMiles * METRES_PER_MILE);

// How far a shown value may sit from the middle of its step, as a share of the step.
// Half a step is the edge; this keeps every stored value at least a fifth of a step inside.
export const MID_STEP_REACH = 0.3;
export const offMiddle = (shown, step = 1) => Math.abs(shown / step - Math.round(shown / step));

// Magnus form for the dew point from temperature and humidity (authoring only).
const MAGNUS_A = 17.625;
const MAGNUS_B = 243.04;
export function dewPointC(tempC, humidity) {
  const g = Math.log(humidity / 100) + (MAGNUS_A * tempC) / (MAGNUS_B + tempC);
  return (MAGNUS_B * g) / (MAGNUS_A - g);
}
export function humidityOf(tempC, dewC) {
  const e = (t) => Math.exp((MAGNUS_A * t) / (MAGNUS_B + t));
  return (100 * e(dewC)) / e(tempC);
}

const pad = (n, w = 2) => String(Math.abs(Math.trunc(n))).padStart(w, '0');
// Minutes east of UTC for a zone at an instant.
export function offsetMinutes(zone, date) {
  const parts = new Intl.DateTimeFormat('en-US', { timeZone: zone, hourCycle: 'h23', year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', second: '2-digit' }).formatToParts(date);
  const g = (t) => Number(parts.find((p) => p.type === t).value);
  return Math.round((Date.UTC(g('year'), g('month') - 1, g('day'), g('hour'), g('minute'), g('second')) - date.getTime()) / 60000);
}
// "2026-06-19T00:53:00+00:00", the form of OBS and GRID times.
export const utcIso = (date) => date.toISOString().replace('.000Z', '+00:00');
// "2026-06-19T01:42:00Z", the form of the manifest and the data repo.
export const zIso = (date) => date.toISOString().replace('.000Z', 'Z');
// "2026-06-18T19:00:00-06:00", the form of HOURLY, FORECAST and ALERTS times.
export function localIso(date, offMin) {
  const l = new Date(date.getTime() + offMin * 60000);
  const sign = offMin < 0 ? '-' : '+';
  return `${l.getUTCFullYear()}-${pad(l.getUTCMonth() + 1)}-${pad(l.getUTCDate())}T${pad(l.getUTCHours())}:${pad(l.getUTCMinutes())}:${pad(l.getUTCSeconds())}${sign}${pad(offMin / 60)}:${pad(offMin % 60)}`;
}
export const HOUR_MS = 3600000;
export const MINUTE_MS = 60000;
export const hourBefore = (date) => new Date(Math.floor(date.getTime() / HOUR_MS) * HOUR_MS);

// The start and end of a GRID validTime, "2026-06-19T01:00:00+00:00/PT1H".
export function span(validTime) {
  const [start, length] = validTime.split('/');
  const m = /^P(?:(\d+)D)?(?:T(?:(\d+)H)?(?:(\d+)M)?)?$/.exec(length);
  if (!m) throw new Error(`cannot read the length ${length}`);
  const from = new Date(start).getTime();
  return { from, to: from + (Number(m[1] ?? 0) * 24 + Number(m[2] ?? 0)) * HOUR_MS + Number(m[3] ?? 0) * MINUTE_MS };
}
export function lengthOf(hours) {
  const d = Math.floor(hours / 24);
  const h = hours % 24;
  return `P${d ? `${d}D` : ''}${h || !d ? `T${h}H` : ''}`;
}
// The GRID entry whose time span holds an instant.
export function entryAt(layer, ms) {
  return layer.values.find((v) => {
    const s = span(v.validTime);
    return s.from <= ms && ms < s.to;
  });
}
// The code inside an NWS icon address, "rain_showers_hi" of ".../day/rain_showers_hi,40?size=medium".
// For "now" the first part wins a tie; for an hour the second (DATA.md 4.1).
export function iconCode(address, forNow = true) {
  if (!address) return null;
  const parts = new URL(address).pathname.split('/').slice(4).map((p) => {
    const [code, percent] = p.split(',');
    return { code, percent: percent === undefined ? null : Number(percent) };
  });
  if (parts.length === 1) return parts[0];
  const [a, b] = parts;
  if (a.percent !== null && b.percent !== null && a.percent !== b.percent) return a.percent > b.percent ? a : b;
  return forNow ? a : b;
}
export const COMPASS16 = ['N', 'NNE', 'NE', 'ENE', 'E', 'ESE', 'SE', 'SSE', 'S', 'SSW', 'SW', 'WSW', 'W', 'WNW', 'NW', 'NNW'];
export const compass16 = (deg) => COMPASS16[Math.round((((deg % 360) + 360) % 360) / 22.5) % 16];
export const COMPASS8 = ['N', 'NE', 'E', 'SE', 'S', 'SW', 'W', 'NW'];
export const compass8 = (deg) => COMPASS8[Math.round((((deg % 360) + 360) % 360) / 45) % 8];
// Is a point inside a ring of [longitude, latitude] pairs.
export function inside(ring, lon, lat) {
  let hit = false;
  for (let i = 0, j = ring.length - 1; i < ring.length; j = i, i += 1) {
    const [xi, yi] = ring[i];
    const [xj, yj] = ring[j];
    if (yi > lat !== yj > lat && lon < ((xj - xi) * (lat - yi)) / (yj - yi) + xi) hit = !hit;
  }
  return hit;
}
