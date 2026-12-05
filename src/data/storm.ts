// Storm and Warning (kit/spec/DATA.md 3.9, 8.2, 8.3) and the Places summary
// (3.10, 3.11): the values a warning writes, from the parsed ALERTS reply.
// Pure: the instant is passed in. The next town, the cloud top and the wind
// at the storm's place need PLACES, STORMS and FIELDS and are not made here.
import { copy } from '../ui/copy';
import { isRainKind, isLoudKind } from './codes';
import type { Alerts, Warning } from './parse';
import * as u from './units';
import { THUNDERSTORM_WARNING, TORNADO_WARNING, holdsPlace, isActive, type PlaceValues, type Written } from './values';

/** The cap of 8.2 (D28). */
export const MAX_STORMS = 8;
const THREAT_FIRST = ['CATASTROPHIC', 'DESTRUCTIVE'];
const THREAT_SECOND = ['CONSIDERABLE'];
/** `senderName` arrives as "NWS Peachtree City GA"; "NWS" is written out (3.9). */
export const NWS_WRITTEN_OUT = 'National Weather Service';
const PART_LABELS = ['HAZARD', 'SOURCE', 'IMPACT'] as const;

const kindRank = (w: Warning): number => (w.event === TORNADO_WARNING ? 0 : 1);
const threatRank = (w: Warning): number => {
  const threat = (w.damageThreat ?? '').toUpperCase();
  return THREAT_FIRST.includes(threat) ? 0 : THREAT_SECOND.includes(threat) ? 1 : 2;
};

/** The storms shown: active warnings in the order of 8.2, the first 8, a warning over a saved place moved to the front of its kind. */
export function sortStorms(alerts: Alerts | null, instantMs: number, places: readonly { latitude: number; longitude: number }[] = []): Warning[] {
  const active = (alerts?.warnings ?? []).filter((w) => (w.event === TORNADO_WARNING || w.event === THUNDERSTORM_WARNING) && isActive(w, instantMs));
  const sorted = active
    .map((w, index) => ({ w, index }))
    .sort(
      (a, b) =>
        kindRank(a.w) - kindRank(b.w) ||
        threatRank(a.w) - threatRank(b.w) ||
        (u.parseGustText(b.w.maxWindGust) ?? 0) - (u.parseGustText(a.w.maxWindGust) ?? 0) ||
        (u.parseHailText(b.w.maxHailSize) ?? 0) - (u.parseHailText(a.w.maxHailSize) ?? 0) ||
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
  }
  const motion = parseMotion(w.motion);
  if (motion) {
    const going = u.goingTo(motion.fromDeg);
    const point = u.pointOf(going);
    const mph = u.ktToMph(motion.knots);
    put('storm.dir', point, going, u.pointWord(point));
    put('storm.speed', u.writeStormSpeed(mph), mph, u.speakStormSpeed(mph));
  }
  const gust = u.parseGustText(w.maxWindGust);
  if (gust !== null) put('storm.gust', u.writeSpeed(gust), gust, u.speakSpeed(gust), u.writeSpeedNumber(gust));
  const hail = u.parseHailText(w.maxHailSize);
  if (hail !== null) {
    put('storm.hail', u.writeHail(hail), hail, u.speakHail(hail));
    put('storm.hail_name', u.hailName(hail), hail);
  }
  const keep = [...countiesOf(w.areaDesc), ...names];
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
    const text = `Storms over ${name(stormy)}.`;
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
