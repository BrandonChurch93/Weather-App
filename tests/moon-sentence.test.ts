// THE MOON PAGE'S SENTENCE, FROM THE MOON'S OWN EVENTS (the lead's D932, Dec 13, 2026; src/data/moonWords.ts;
// kit/spec/DATA.md 3.11 line 301; approved iPhone 08: "Sets before midnight. Stars after.").
// SEEN on Live pages of Honolulu, Dec 13, 2026, 12:15 AM MT: no sentence under the phase, on main and on the head of
// fault row 534 alike. The kit's one rule gave it only when the next moonset fell before midnight under a clear sky.
// Held here: the page always says what the moon does next (sets or rises this morning, this afternoon, before
// midnight, after midnight, or neither this night), and "Stars after." still follows a set under a clear sky only.
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { parseAddress } from '../src/app/address';
import { loadConfig } from '../src/core/config';
import { moonState, moonTimes, sunPosition } from '../src/data/astro';
import { MOON_WORDS, moonIsUp, moonSentence, type MoonNight } from '../src/data/moonWords';
import { createSource } from '../src/data/source';
import * as u from '../src/data/units';

const ROOT = join(__dirname, '..');
const config = loadConfig();
const json = async (file: string): Promise<unknown> => (existsSync(join(ROOT, file)) ? JSON.parse(readFileSync(join(ROOT, file), 'utf8')) : null);
const bytes = async (file: string): Promise<Uint8Array | null> => (existsSync(join(ROOT, file)) ? new Uint8Array(readFileSync(join(ROOT, file))) : null);
const HOUR = 3_600_000;

/** A night by the clock alone: hours counted from the local midnight that began the clock's day. */
const night = (hour: number, set: number | null, rise: number | null, more: Partial<MoonNight> = {}): MoonNight => ({
  hour: Math.floor(hour), noonMs: 12 * HOUR, eveningMs: 18 * HOUR, midnightMs: 24 * HOUR, nextNoonMs: 36 * HOUR,
  moonsetMs: set === null ? null : set * HOUR, moonriseMs: rise === null ? null : rise * HOUR, moonsetDark: true, moonriseDark: true, altitudeDeg: 10, ...more,
});
const words = (of: MoonNight): string => moonSentence(of).words;

/** The night of a real sky: the app's own astro at a place and an instant, the events looked for 36 hours on as the page does. */
function realNight(ms: number, place: { latDeg: number; lonDeg: number }, zone: string): MoonNight {
  const day = u.zoneParts(ms, zone), times = moonTimes(ms, place);
  const at = (offset: number, hour: number): number => u.instantOfLocal(day.year, day.month, day.day + offset, hour, 0, zone);
  const dark = (event: number | null): boolean => event !== null && sunPosition(event, place).altitudeDeg <= 0;
  return { hour: day.hour, noonMs: at(0, 12), eveningMs: at(0, 18), midnightMs: at(1, 0), nextNoonMs: at(1, 12), moonsetMs: times.moonsetMs, moonriseMs: times.moonriseMs, moonsetDark: dark(times.moonsetMs), moonriseDark: dark(times.moonriseMs), altitudeDeg: moonState(ms, place).altitudeDeg };
}

async function madeDay(time: string | null): Promise<string | undefined> {
  const at = parseAddress(time === null ? '/moon?mode=capture' : `/moon?mode=capture&time=${time}`, config);
  const source = createSource(config, at, { shipped: json, shippedBytes: bytes });
  await source.load(at);
  return source.values(at, Date.parse(config.showcase.moment)).get('moon.outlook')?.text;
}

describe('the Moon page says what the moon does next', () => {
  it('a moon that is up: sets before midnight, after midnight, this morning, this afternoon', () => {
    expect(words(night(19.7, 23.77, 34.75))).toBe('Sets before midnight.');
    expect(moonSentence(night(19.7, 23.77, 34.75)).setMs).toBe(23.77 * HOUR);
    expect(words(night(21, 26.5, 40))).toBe('Sets after midnight.');
    expect(words(night(1, 3, 15))).toBe('Sets this morning.');
    expect(words(night(9, 11, 23))).toBe('Sets this morning.');
    expect(words(night(13, 15, 27))).toBe('Sets this afternoon.');
    expect(words(night(13, 18.5, 30))).toBe('Sets before midnight.');
  });
  it('a moon that sets after the sun is up, or not this night, is up all night', () => {
    expect(words(night(21, 31, 44, { moonsetDark: false }))).toBe('Up all night.');
    expect(moonSentence(night(21, 31, 44, { moonsetDark: false })).setMs).toBeNull();
    // 1 AM, the night in progress: a set of the afternoon is not this night's.
    expect(words(night(1, 14, 26))).toBe('Up all night.');
    expect(words(night(20, 38, 50))).toBe('Up all night.');
  });
  it('a moon that is down speaks of its rise the same way', () => {
    expect(moonIsUp(night(20, 30, 22))).toBe(false);
    expect(words(night(20, 30, 22))).toBe('Rises before midnight.');
    expect(moonSentence(night(20, 30, 22)).setMs).toBeNull();
    expect(words(night(20, 38, 26))).toBe('Rises after midnight.');
    expect(words(night(2, 15, 5))).toBe('Rises this morning.');
    expect(words(night(10, 26, 14))).toBe('Rises this afternoon.');
    expect(words(night(23.8, 48.2, 34.75, { moonriseDark: false }))).toBe('Down all night.');
  });
  it('no set in the window, no rise in the window: by where the moon stands', () => {
    expect(words(night(20, null, null, { altitudeDeg: 12 }))).toBe('Up all night.');
    expect(words(night(20, null, null, { altitudeDeg: -12 }))).toBe('Down all night.');
    expect(words(night(20, null, 30))).toBe('Rises after midnight.');
    expect(words(night(20, 30, null))).toBe('Sets after midnight.');
  });
  it('polar: Utqiagvik\'s moon under the horizon for days, and circling above it for days', () => {
    const UTQIAGVIK = { latDeg: 71.2906, lonDeg: -156.7886 };
    // The Naval Observatory STATES for it (read Dec 13, 2026): Dec 4 rise 6:48 AM, set 12:45 PM; Dec 5 to 10 "continuously
    // below the horizon"; Dec 22 to 25 "continuously above the horizon". 9 AM there is 18:00 UTC.
    const last = realNight(Date.parse('2026-12-04T18:00:00Z'), UTQIAGVIK, 'America/Anchorage');
    expect(last.moonriseMs).toBeNull();
    expect(u.writeClock(u.nearestMinute(last.moonsetMs!), 'America/Anchorage')).toBe('12:45 PM');
    expect(words(last)).toBe('Sets this afternoon.');
    const under = realNight(Date.parse('2026-12-06T18:00:00Z'), UTQIAGVIK, 'America/Anchorage');
    expect([under.moonsetMs, under.moonriseMs]).toEqual([null, null]);
    expect(words(under)).toBe('Down all night.');
    const above = realNight(Date.parse('2026-12-23T18:00:00Z'), UTQIAGVIK, 'America/Anchorage');
    expect([above.moonsetMs, above.moonriseMs]).toEqual([null, null]);
    expect(words(above)).toBe('Up all night.');
  });
  it('the words hold no dash and no exclamation point, and each sentence ends on its stop', () => {
    for (const said of [...Object.values(MOON_WORDS.set), ...Object.values(MOON_WORDS.rise), MOON_WORDS.stars]) expect(said).toMatch(/^[A-Z][a-z ]+\.$/);
  });
});

describe.skipIf(!existsSync(join(ROOT, 'data/showcase/day/manifest.json')))('the made day in Denver, by its clock', () => {
  it('the made moment reads as the approved picture does', async () => {
    expect(await madeDay(null)).toBe('Sets before midnight. Stars after.');
  });
  it('after the set of 11:46 PM the moon is down until 10:45 AM, in daylight: down all night', async () => {
    expect(await madeDay('23:50')).toBe('Down all night.');
  });
  it('at noon the moon is up and sets before midnight; the afternoon between is not a clear night, so no stars are promised', async () => {
    expect(await madeDay('12:00')).toBe('Sets before midnight.');
  });
});
