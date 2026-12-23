// Storm and Warning (kit/spec/DATA.md 3.9, 8.2, 8.3) and the Places summary
// (3.10, 3.11): the values a warning writes, from the parsed ALERTS reply.
// Pure: the instant is passed in. The next town, the cloud top and the wind
// at the storm's place need PLACES, STORMS and FIELDS and are not made here.
import { copy } from '../ui/copy';
import { isRainKind, isLoudKind } from './codes';
import type { Alerts, Warning } from './parse';
import { BLOCK_MAX_AGE_MIN, EARTH_RADIUS_MILES, namesNear, nextTown, stormPlace, type Places, type StormEntry } from './places';
import { stateName } from './states';
import * as u from './units';
import { FUTURE_MS, HURRICANE_WARNING, THUNDERSTORM_WARNING, TORNADO_WARNING, holdsPlace, isActive, type PlaceValues, type Written } from './values';

/** The cap of 8.2 (D28). */
export const MAX_STORMS = 8;
const THREAT_FIRST = ['CATASTROPHIC', 'DESTRUCTIVE'];
const THREAT_SECOND = ['CONSIDERABLE'];
/** `senderName` arrives as "NWS Peachtree City GA"; "NWS" is written out (3.9). */
export const NWS_WRITTEN_OUT = 'National Weather Service';
const PART_LABELS = ['HAZARD', 'SOURCE', 'IMPACT'] as const;
/**
 * kit/spec/DATA.md 12.3: "A value outside these bounds is treated as absent: ... gust 0 to 250 mph ... hail 0 to 8
 * inches; cloud top 0 to 70,000 ft." Until Dec 18, 2026 a storm's three were written as sent: "999 MPH" was shown
 * as 999 mph, and the Storm page's rod was drawn to whatever top the block gave.
 */
export const STORM_BOUNDS = { gustMph: [0, 250], hailIn: [0, 8], topFt: [0, 70000] } as const;
const within = (x: number | null, [low, high]: readonly [number, number]): number | null => (x !== null && x >= low && x <= high ? x : null);
/** The warning's highest gust, mph; null when absent, 0 or out of bounds. */
const gustOf = (w: Warning): number | null => within(u.parseGustText(w.maxWindGust), STORM_BOUNDS.gustMph);
/** The warning's largest hail, inches; null when absent, 0.00 or out of bounds. */
const hailOf = (w: Warning): number | null => within(u.parseHailText(w.maxHailSize), STORM_BOUNDS.hailIn);

const kindRank = (w: Warning): number => (w.event === TORNADO_WARNING ? 0 : 1);
const threatRank = (w: Warning): number => {
  const threat = (w.damageThreat ?? '').toUpperCase();
  return THREAT_FIRST.includes(threat) ? 0 : THREAT_SECOND.includes(threat) ? 1 : 2;
};

/**
 * The storms shown: active warnings in the order of 8.2, the first 8, a warning over a saved place moved to the front of its kind.
 * 12.3: "A warning with no polygon makes no storm".
 */
export function sortStorms(alerts: Alerts | null, instantMs: number, places: readonly { latitude: number; longitude: number }[] = []): Warning[] {
  const active = (alerts?.warnings ?? []).filter((w) => (w.event === TORNADO_WARNING || w.event === THUNDERSTORM_WARNING || w.event === HURRICANE_WARNING) && w.polygons.length > 0 && isActive(w, instantMs));
  const sorted = active
    .map((w, index) => ({ w, index }))
    .sort(
      (a, b) =>
        kindRank(a.w) - kindRank(b.w) ||
        threatRank(a.w) - threatRank(b.w) ||
        (gustOf(b.w) ?? 0) - (gustOf(a.w) ?? 0) ||
        (hailOf(b.w) ?? 0) - (hailOf(a.w) ?? 0) ||
        (b.w.sent ?? 0) - (a.w.sent ?? 0) ||
        a.index - b.index,
    )
    .map(({ w }) => w)
    .slice(0, MAX_STORMS);
  const overPlace = (w: Warning): number => (places.some((place) => holdsPlace(w, place)) ? 0 : 1);
  return sorted.map((w, index) => ({ w, index })).sort((a, b) => kindRank(a.w) - kindRank(b.w) || overPlace(a.w) - overPlace(b.w) || a.index - b.index).map(({ w }) => w);
}

export interface Motion {
  /** Degrees the storm comes from. */
  fromDeg: number;
  knots: number;
  latitude: number | null;
  longitude: number | null;
}
/** "2026-12-04T22:58:00-00:00...storm...241DEG...18KT...32.39,-84.89" (8.3). */
export function parseMotion(text: string | null | undefined): Motion | null {
  const deg = text?.match(/(\d+(?:\.\d+)?)\s*DEG/);
  const kt = text?.match(/(\d+(?:\.\d+)?)\s*KT/);
  if (!text || !deg || !kt) return null;
  const pairs = [...text.matchAll(/(-?\d+(?:\.\d+)?),(-?\d+(?:\.\d+)?)/g)];
  const last = pairs[pairs.length - 1];
  return { fromDeg: Number(deg[1]), knots: Number(kt[1]), latitude: last ? Number(last[1]) : null, longitude: last ? Number(last[2]) : null };
}
/**
 * What the weather service says its motion line holds (STATED, NWSI 10-1701, the tracking line): a "direction the
 * event is moving from, in degrees from 000 to 360" and a "speed of movement of the event, in knots from 0 to 99";
 * "If the speed is less than 0.5 knots, it will be rounded down to zero", and a nearly stationary cell is sent as
 * "254DEG_0KT". Until Dec 18, 2026 the line was read whatever it held: "0DEG...0KT" was a storm going south.
 */
export const MOTION_SENT = { fromDeg: [0, 360], knots: [0, 99], latitude: [-90, 90], longitude: [-180, 180] } as const;
/**
 * 8.6: "no fact ever shows a zero or a dash in place of a value." A storm's speed is written to the nearest 5 mph,
 * so under 2.5 mph (0, 1 and 2 knots) it would be written "0 mph": such a storm has no MOVING fact.
 */
const writtenAsNone = (mph: number): boolean => u.writeStormSpeed(mph) === u.writeStormSpeed(0);
/**
 * The motion of the warning's own line: `still` when its speed would be written as 0 mph (0, 1 and 2 knots), and
 * no direction is written for it; null with no line, or one outside what the service sends.
 */
const lineMotion = (w: Warning): { fromDeg: number; knots: number } | 'still' | null => {
  const motion = parseMotion(w.motion);
  if (motion === null || within(motion.fromDeg, MOTION_SENT.fromDeg) === null || within(motion.knots, MOTION_SENT.knots) === null) return null;
  return writtenAsNone(u.ktToMph(motion.knots)) ? 'still' : motion;
};

const rejoin = (text: string): string => text.replace(/\s*\n\s*/g, ' ').replace(/\s+/g, ' ').trim();
const escapeForPattern = (name: string): string => name.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
/**
 * Sentence case for a text sent in capitals, with nothing reworded (8.3):
 * clock times read "9:38 PM EDT", and the names given keep their capitals.
 * A text that is not in capitals is kept as sent.
 */
export function sentenceCase(text: string, names: readonly string[] = []): string {
  let out = rejoin(text).replace(/\b(\d{1,2})(\d{2}) (AM|PM)\b/gi, '$1:$2 $3');
  if (/[a-z]/.test(out)) return out;
  out = out.toLowerCase().replace(/(^|[.?]\s+)([a-z])/g, (_, lead: string, letter: string) => lead + letter.toUpperCase());
  out = out.replace(/\b(\d{1,2}(?::\d{2})?) (am|pm)( [a-z]{2,4}t)?\b/g, (_, clock: string, half: string, zone?: string) => `${clock} ${half.toUpperCase()}${zone ? zone.toUpperCase() : ''}`);
  for (const name of names) if (name) out = out.replace(new RegExp(`\\b${escapeForPattern(name)}\\b`, 'gi'), name);
  return out;
}
const titleCase = (name: string): string => name.toLowerCase().replace(/(^|[\s-])([a-z])/g, (_, lead: string, letter: string) => lead + letter.toUpperCase());
/**
 * The place names a warning's own words give, for a text sent in capitals: the towns of "LOCATIONS IMPACTED
 * INCLUDE ..." and the place the storm "WAS LOCATED OVER" (or near, or so many miles from). They keep a capital
 * with no place list at hand; the place list, where it is given, has the last word on each name's form.
 */
export function namesInWords(description: string | null): string[] {
  if (description === null || /[a-z]/.test(description)) return [];
  // "ST. MARYS": the stop of a short form is not the end of a sentence.
  const text = rejoin(description).replace(/\b(ST|MT|FT)\./g, '$1\u0001');
  const names: string[] = [];
  const list = /(?:LOCATIONS IMPACTED INCLUDE|THIS WARNING INCLUDES)\s+([^.]+)\./.exec(text);
  if (list) names.push(...list[1]!.split(/,\s*|\s+AND\s+/));
  const located = /\bLOCATED\s+([^,.]+)[,.]/.exec(text);
  if (located) for (const part of located[1]!.split(/\s+TO\s+/)) names.push(part.replace(/^.*\b(?:OVER|NEAR|OF|FROM)\s+/, ''));
  return names.map((name) => name.replace(/\u0001/g, '.').trim()).filter((name) => /^[A-Z][A-Z .'-]+$/.test(name)).map(titleCase);
}
/** The county names of `areaDesc`: "DeKalb, GA; Fulton, GA". */
const countiesOf = (areaDesc: string | null): string[] => (areaDesc ?? '').split(';').map((part) => part.split(',')[0]!.trim()).filter((name) => name !== '');

/** The values one warning writes, by the names of 3.12. `names` are place names to keep capitalised (PLACES), beside the counties of the warning. */
export function stormValues(w: Warning, names: readonly string[] = []): Record<string, Written> {
  const values: Record<string, Written> = {};
  const put = (name: string, text: string | null, raw: string | number | boolean | null, spoken?: string | null, short?: string | null) => {
    if (text === null || text === '') return;
    values[name] = { text, spoken: spoken ?? text, raw, ...(short ? { short } : {}) };
  };
  const event = w.event === TORNADO_WARNING ? copy.warning.tornado : w.event === THUNDERSTORM_WARNING ? copy.warning.severeThunderstorm : w.event.toUpperCase();
  put('storm.event', event, w.event, w.event);
  if (w.endsIso !== null) {
    const long = u.writeZonedClock(w.endsIso, 'long');
    const short = u.writeZonedClock(w.endsIso, 'short');
    const spoken = u.speakZonedClock(w.endsIso);
    if (long !== null) put('storm.until', copy.until.canonical(long), w.ends, spoken ? copy.until.canonical(spoken) : null, short ? copy.until.short(short) : null);
    // The bare time, for the words of `storm-ended` ("Ended 11:00 PM EDT", row 50).
    if (long !== null) put('storm.untilTime', long, w.ends, spoken, short);
  }
  const motion = lineMotion(w);
  if (motion !== null && motion !== 'still') {
    const going = u.goingTo(motion.fromDeg);
    const point = u.pointOf(going);
    const mph = u.ktToMph(motion.knots);
    put('storm.dir', point, going, u.pointWord(point));
    put('storm.speed', u.writeStormSpeed(mph), mph, u.speakStormSpeed(mph));
  }
  const gust = gustOf(w);
  if (gust !== null) put('storm.gust', u.writeSpeed(gust), gust, u.speakSpeed(gust), u.writeSpeedNumber(gust));
  const hail = hailOf(w);
  if (hail !== null) {
    put('storm.hail', u.writeHail(hail), hail, u.speakHail(hail));
    put('storm.hail_name', u.hailName(hail), hail);
  }
  const keep = [...namesInWords(w.description), ...countiesOf(w.areaDesc), ...names];
  if (w.description !== null) {
    // A paragraph may open with the bullet mark the source sets before it.
    const paragraphs = w.description.split(/\n\s*\n/).map((p) => p.trim().replace(/^\*\s+/, '')).filter((p) => p !== '');
    const opening = paragraphs.find((p) => /^at /i.test(p)) ?? null;
    // No such paragraph: the whole description is shown as sent.
    put('warning.text', opening ? sentenceCase(opening.split(/\n(?=HAZARD)/)[0]!, keep) : w.description, w.description);
    for (const label of PART_LABELS) {
      const found = w.description.match(new RegExp(`${label}\\.\\.\\.([\\s\\S]*?)(?=\\n\\s*\\n|\\n\\s*(?:${PART_LABELS.join('|')})\\.\\.\\.|$)`));
      if (found && found[1]!.trim() !== '') put(`warning.${label.toLowerCase()}`, sentenceCase(found[1]!, keep), found[1]);
    }
    const path = paragraphs.find((p) => /^(locations impacted include|this warning includes)/i.test(p)) ?? null;
    if (path) put('warning.path', sentenceCase(path, keep), path);
  }
  if (w.instruction !== null) put('warning.action', rejoin(w.instruction), w.instruction);
  if (w.senderName !== null) put('warning.office', w.senderName.replace(/^NWS\b/, NWS_WRITTEN_OUT), w.senderName);
  if (w.sentIso !== null) put('warning.issued', u.writeZonedClock(w.sentIso, 'long'), w.sent, u.speakZonedClock(w.sentIso));
  return values;
}

/** The Places summary (3.11): the headline and the line across the saved places, in saved order. */
export function placesSummary(places: readonly PlaceValues[], alertsAnswered: boolean): Record<string, Written> {
  const values: Record<string, Written> = {};
  const name = (p: PlaceValues): string | null => p.values['place.name']?.text ?? null;
  const stormy = places.find((p) => p.warnings.length > 0 && name(p) !== null) ?? null;
  if (stormy) {
    // A hurricane is named for what it is, as on the Map: "Hurricane over Miami." A storm's id carries its kind (8.1: office, kind, number).
    const hurricane = stormy.warnings.some((id) => /^[a-z]+-hu-/.test(id));
    const text = `${hurricane ? HURRICANE_WARNING.replace(/ Warning$/, '') : copy.thunderstorms.short} over ${name(stormy)}.`;
    values['places.headline'] = { text, spoken: text, raw: stormy.id };
  }
  const rainy = places.find((p) => isRainKind(p.kind) && p.values['tonight.rain_ends'] && name(p) !== null) ?? null;
  const named = [stormy?.id, rainy?.id];
  const quietElsewhere = alertsAnswered && (stormy !== null || rainy !== null) && places.every((p) => named.includes(p.id) || !isLoudKind(p.kind));
  const parts = [rainy ? `Rain ends in ${name(rainy)} by ${rainy.values['tonight.rain_ends']!.text}.` : null, quietElsewhere ? copy.state.quietElsewhere : null].filter((part): part is string => part !== null);
  if (parts.length > 0) values['places.line'] = { text: parts.join(' '), spoken: parts.join(' '), raw: rainy?.id ?? null };
  if (!stormy && !rainy && alertsAnswered && places.every((p) => !isLoudKind(p.kind))) values['places.headline'] = { text: copy.state.quietEverywhere, spoken: copy.state.quietEverywhere, raw: null };
  return values;
}

// ---- With PLACES and STORMS ----

/** What a storm's values may also draw on. Each is null until its file exists. */
export interface StormContext {
  places: Places | null;
  storms: readonly StormEntry[] | null;
  instantMs: number;
}

/** Where the storm is: the last pair of its motion line, when it is a place on the globe; else the middle of its polygon's corners. */
export function stormPosition(w: Warning): { latitude: number; longitude: number } | null {
  const motion = parseMotion(w.motion);
  const latitude = within(motion?.latitude ?? null, MOTION_SENT.latitude);
  const longitude = within(motion?.longitude ?? null, MOTION_SENT.longitude);
  if (latitude !== null && longitude !== null) return { latitude, longitude };
  const ring = w.polygons[0];
  if (!ring || ring.length === 0) return null;
  const corners = ring.length > 1 ? ring.slice(0, -1) : ring;
  return { latitude: corners.reduce((sum, c) => sum + c[1], 0) / corners.length, longitude: corners.reduce((sum, c) => sum + c[0], 0) / corners.length };
}

/**
 * The values of a storm with the place list and the storm blocks: the names
 * kept in its words, its place (8.1), the next town (8.4), the cloud top
 * (3.9, 8.5) and the motion of the block where the warning gives none.
 */
export function stormValuesWith(w: Warning, context: StormContext): Record<string, Written> {
  const position = stormPosition(w);
  const names = context.places !== null && position !== null ? namesNear(context.places, position) : [];
  const values = stormValues(w, names);
  const entry = context.storms?.find((storm) => storm.id === w.stormId) ?? null;
  // 12.3: "A record whose time is in the future by more than 10 minutes is dropped."
  const fresh = entry !== null && entry.blockMs !== null && entry.blockMs <= context.instantMs + FUTURE_MS && context.instantMs - entry.blockMs <= BLOCK_MAX_AGE_MIN * 60000;

  // Direction and speed: the warning's own line first, then the block's motion (3.9). The block's motion is held
  // to what a storm's motion may be, as the line is (12.3): going to 0 to 360 degrees, at 0 to 99 knots.
  const blockMotion = fresh && entry.motion !== null && within(entry.motion.toDegrees, MOTION_SENT.fromDeg) !== null && within(entry.motion.mph, [0, u.ktToMph(MOTION_SENT.knots[1])]) !== null ? entry.motion : null;
  let going: number | null = (values['storm.dir']?.raw as number | undefined) ?? null;
  // A warning whose own line says 0, 1 or 2 knots gives the storm's motion itself: the block's does not stand in
  // for it. And a block's speed that would be written as 0 mph is no MOVING fact either (8.6).
  if (going === null && blockMotion !== null && lineMotion(w) !== 'still' && !writtenAsNone(blockMotion.mph)) {
    going = blockMotion.toDegrees;
    const point = u.pointOf(going);
    values['storm.dir'] = { text: point, spoken: u.pointWord(point), raw: going };
    values['storm.speed'] = { text: u.writeStormSpeed(blockMotion.mph), spoken: u.speakStormSpeed(blockMotion.mph), raw: blockMotion.mph };
  }
  if (fresh && typeof entry.echoTopKm === 'number' && Number.isFinite(entry.echoTopKm)) {
    const feet = within(u.kmToFeet(entry.echoTopKm), STORM_BOUNDS.topFt);
    // Check the unrounded reading first; a top displayed as 0 ft is not useful.
    if (feet !== null && u.roundCloudTopFt(feet) > 0) {
      values['storm.top'] = { text: u.writeHeight(feet), spoken: u.speakHeight(feet), raw: feet };
    }
  }
  if (context.places !== null) {
    const place = stormPlace(context.places, w, position);
    if (place !== null) {
      values['storm.place'] = { text: place.name, spoken: place.name, raw: place.name };
      const state = stateName(place.state);
      if (state !== null) values['storm.state'] = { text: state, spoken: state, raw: place.state };
    }
    if (position !== null && going !== null) {
      const town = nextTown(context.places, position, going);
      if (town !== null) values['storm.toward'] = { text: copy.toward(town.name), spoken: copy.toward(town.name), raw: town.name };
    }
  }
  // No place fits (or no list yet): the first county of the warning's own area.
  if (!values['storm.place']) {
    const first = (w.areaDesc ?? '').split(';')[0]?.split(',').map((part) => part.trim()) ?? [];
    if (first[0]) {
      values['storm.place'] = { text: first[0], spoken: first[0], raw: first[0] };
      const state = stateName(first[1] ?? null);
      if (state !== null) values['storm.state'] = { text: state, spoken: state, raw: first[1]! };
    }
  }
  return values;
}

/** 6.5: a block this old or older, and not past `BLOCK_MAX_AGE_MIN`, is shown with its own time in the Updated words. */
export const BLOCK_STALE_MIN = 20;
/** 12.2 (DATA line 1300): an ALERTS reply older than this is shown with its own time in the Updated words. */
export const ALERTS_STALE_MIN = 15;
/** Two digits of a number under 100. */
const two = (n: number): string => String(100 + n).slice(1);
/**
 * The time of a storm's block as the Updated words of a storm's end line write it (SCREENS R49, row 50):
 * "9:20 PM EDT", in the zone of the warning's own end (`endsIso`). Null when that end carries no offset.
 */
export function blockTimeWritten(blockMs: number, endsIso: string): Written | null {
  const offset = u.isoOffsetMinutes(endsIso);
  if (offset === null) return null;
  const away = Math.abs(offset);
  const iso = `${new Date(blockMs + offset * 60000).toISOString().slice(0, 19)}${offset < 0 ? '-' : '+'}${two(Math.floor(away / 60))}:${two(away % 60)}`;
  const text = u.writeZonedClock(iso, 'long');
  return text === null ? null : { text, spoken: u.speakZonedClock(iso) ?? text, raw: blockMs };
}

/**
 * WHERE A STORM IS AT AN HOUR SHOWN (kit/spec/MOTION.md 8.2, Storm cells: "A cell stands where its storm is at the time
 * shown and moves only when the time shown moves (the Atlanta storm, NE at 25 mph)"). A first form, Dec 11, 2026: the
 * storm's place of NOW, carried along the way it goes at its own speed for the hours between NOW and the hour shown.
 * A storm with no motion told stands where it is. Null once the hour shown is past the warning's end: the warning says
 * nothing of the storm after it, so no cell is drawn there. A warning with no end told is kept.
 */
export function stormPlaceAt(at: { latitude: number; longitude: number }, goingDeg: number | null, mph: number | null, endsMs: number | null, nowMs: number, shownMs: number): { latitude: number; longitude: number } | null {
  if (endsMs !== null && shownMs >= endsMs) return null;
  const hours = (shownMs - nowMs) / 3600000;
  if (goingDeg === null || mph === null || !(mph > 0) || !Number.isFinite(hours) || hours === 0) return at;
  const RAD = Math.PI / 180, turned = (mph * hours) / EARTH_RADIUS_MILES / RAD;
  return { latitude: at.latitude + turned * Math.cos(goingDeg * RAD), longitude: at.longitude + (turned * Math.sin(goingDeg * RAD)) / Math.max(0.2, Math.cos(at.latitude * RAD)) };
}
