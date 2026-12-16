// The clock of a place: minutes east of UTC at an instant, from the zone the place list gives each place.
// Nothing here asks the machine for its own zone or for its zone tables: the rule of the clock change is
// written out below, so one instant gives one answer on every machine.
import index from './zoneIndex.json';
import { MS_PER_MINUTE } from './units';

/** The zone index as it is shipped: the zone names, each state's main zone, and the places that differ from their state. */
export interface ZoneIndex {
  /** Zone names, as the head of `data/places/places.json` lists them. */
  zones: readonly string[];
  /** For each state code, the index of the zone most of its places are in. */
  states: Readonly<Record<string, number>>;
  /** Place ids in a zone other than their state's main one, by zone index. */
  others: Readonly<Record<string, readonly string[]>>;
}

/** The part of `data/places/places.json` the index is made from. */
export interface ZonedPlaces {
  zones: readonly string[];
  columns: { name: readonly string[]; state: readonly string[]; zone: readonly number[] };
}

const idOf = (name: string, state: string): string =>
  `${name.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')}-${state.toLowerCase()}`;

/**
 * The zone index of a place list: what `zoneIndex.json` holds. A test makes it again from the shipped
 * place list and compares, so the two cannot drift apart.
 */
export function zoneIndexOf(places: ZonedPlaces): ZoneIndex {
  const { name, state, zone } = places.columns;
  const counts = new Map<string, Map<number, number>>();
  for (let i = 0; i < state.length; i++) {
    const of = counts.get(state[i]!) ?? new Map<number, number>();
    of.set(zone[i]!, (of.get(zone[i]!) ?? 0) + 1);
    counts.set(state[i]!, of);
  }
  const states: Record<string, number> = {};
  for (const code of [...counts.keys()].sort()) {
    // Most places first; the lower index on a tie.
    states[code] = [...counts.get(code)!.entries()].sort((a, b) => b[1] - a[1] || a[0] - b[0])[0]![0];
  }
  const others: Record<string, string[]> = {};
  for (let i = 0; i < state.length; i++) {
    if (zone[i] === states[state[i]!]) continue;
    (others[`${zone[i]}`] ??= []).push(idOf(name[i]!, state[i]!));
  }
  for (const list of Object.values(others)) list.sort();
  return { zones: [...places.zones], states, others };
}

/** The clock of a zone: minutes east of UTC in standard time, and whether the zone changes its clock in summer. */
export interface ZoneClock {
  standardMinutes: number;
  daylight: boolean;
}
/**
 * The clocks of the zones the place list names. A zone that is not here has no answer: the test reads
 * the list's own zone names and fails when one of them is missing.
 */
export const ZONE_CLOCKS: Readonly<Record<string, ZoneClock>> = {
  'America/Puerto_Rico': { standardMinutes: -240, daylight: false },
  'America/New_York': { standardMinutes: -300, daylight: true },
  'America/Chicago': { standardMinutes: -360, daylight: true },
  'America/Denver': { standardMinutes: -420, daylight: true },
  'America/Boise': { standardMinutes: -420, daylight: true },
  'America/Phoenix': { standardMinutes: -420, daylight: false },
  'America/Los_Angeles': { standardMinutes: -480, daylight: true },
  'America/Anchorage': { standardMinutes: -540, daylight: true },
  'America/Adak': { standardMinutes: -600, daylight: true },
  'Pacific/Honolulu': { standardMinutes: -600, daylight: false },
};
/** The clocks go forward on the second Sunday of March at 2 AM on the standard clock (the rule in force since 2007). */
export const DAYLIGHT_FROM = { month: 3, sunday: 2, hour: 2 } as const;
/** The clocks go back on the first Sunday of November at 2 AM on the summer clock. */
export const DAYLIGHT_TO = { month: 11, sunday: 1, hour: 2 } as const;
/** How far the clocks go forward. */
export const DAYLIGHT_MINUTES = 60;

const MS_PER_DAY = 24 * 60 * MS_PER_MINUTE;
const DAYS_PER_WEEK = 7;
/** The instant, as if the wall clock were UTC, of the nth Sunday of a month at an hour. */
function nthSunday(year: number, month: number, nth: number, hour: number): number {
  const first = Date.UTC(year, month - 1, 1, hour);
  const toSunday = (DAYS_PER_WEEK - new Date(first).getUTCDay()) % DAYS_PER_WEEK;
  return first + (toSunday + (nth - 1) * DAYS_PER_WEEK) * MS_PER_DAY;
}

/** Minutes east of UTC at an instant in a named zone, by the rules above; null for a zone with no clock here. */
export function zoneClockMinutes(zone: string, instantMs: number): number | null {
  const clock = Object.prototype.hasOwnProperty.call(ZONE_CLOCKS, zone) ? ZONE_CLOCKS[zone]! : null;
  if (clock === null || !Number.isFinite(instantMs)) return null;
  if (!clock.daylight) return clock.standardMinutes;
  const standardMs = clock.standardMinutes * MS_PER_MINUTE;
  const year = new Date(instantMs + standardMs).getUTCFullYear();
  const from = nthSunday(year, DAYLIGHT_FROM.month, DAYLIGHT_FROM.sunday, DAYLIGHT_FROM.hour) - standardMs;
  const to = nthSunday(year, DAYLIGHT_TO.month, DAYLIGHT_TO.sunday, DAYLIGHT_TO.hour) - standardMs - DAYLIGHT_MINUTES * MS_PER_MINUTE;
  return instantMs >= from && instantMs < to ? clock.standardMinutes + DAYLIGHT_MINUTES : clock.standardMinutes;
}

const shipped: ZoneIndex = index;
const otherZone = new Map<string, number>();
for (const [zone, ids] of Object.entries(shipped.others)) for (const id of ids) otherZone.set(id, Number(zone));

/** The zone name of a place id (`denver-co`); null for an id whose state the place list does not hold. */
export function zoneOfPlace(placeId: string): string | null {
  const other = otherZone.get(placeId);
  if (other !== undefined) return shipped.zones[other] ?? null;
  const state = placeId.slice(placeId.lastIndexOf('-') + 1).toUpperCase();
  const main = Object.prototype.hasOwnProperty.call(shipped.states, state) ? shipped.states[state] : undefined;
  return main === undefined ? null : shipped.zones[main] ?? null;
}

/**
 * The zone of a forecast point (POINT): the list's own for the place the point names, where the list holds that place
 * in a zone other than its state's main one; else the forecast office's word. MEASURED Dec 16, 2026, 12:54 AM MT, Live
 * at the device's own position: La Porte, Indiana read 2:54 AM at 1:54 AM its own time, Pine Ridge, South Dakota
 * 1:54 AM at 12:54 AM, Adak 10:54 PM at 9:54 PM, West Wendover, Nevada "Tuesday" 11:54 PM at 12:54 AM Wednesday.
 */
export function zoneOfPoint(point: { city?: string | null; state?: string | null; zone: string | null }): string | null {
  const other = point.city && point.state ? otherZone.get(idOf(point.city, point.state)) : undefined;
  return (other !== undefined ? shipped.zones[other] : undefined) ?? point.zone;
}

/**
 * Minutes east of UTC at a place at an instant: -360 for `denver-co` on the showcase evening, -420 in
 * December. Null for a place id the list cannot place (`here`: the source answers for that one).
 */
export function utcOffsetMinutes(placeId: string, instantMs: number): number | null {
  const zone = zoneOfPlace(placeId);
  return zone === null ? null : zoneClockMinutes(zone, instantMs);
}
