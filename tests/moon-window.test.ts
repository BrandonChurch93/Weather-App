// MOONSET AND MOONRISE STAY THROUGH THE GAP AFTER EACH (fault row 534; src/data/values.ts; kit/spec/DATA.md 3.7).
// SEEN on a Live page of Anchorage, Dec 12, 2026, 10:44 PM MT: MOONRISE alone, no MOONSET. The moon had set at 7:18 PM
// there and sets next at 8:50 PM the day after, more than 24 hours on, so the fact was hidden for about an hour and a
// half; each day's event comes about 50 minutes later than the last, so this follows every moonset and every moonrise.
// Held here: the two are looked for 36 hours on, and one that does not fall on the day of the page's own clock says its
// day before the time (the lead's D1294, item 9, Dec 13, 2026: live Denver at 12:59 PM read "MOONSET 8:54 PM, MOONRISE
// 10:59 AM", and the rise was the next morning's with nothing to say so). Before that the day was worn only 24 hours on.
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { parseAddress } from '../src/app/address';
import { loadConfig } from '../src/core/config';
import { EVENT_SEARCH_DAYS, moonTimes, nextMoonset } from '../src/data/astro';
import { createSource } from '../src/data/source';

const ROOT = join(__dirname, '..');
const config = loadConfig();
const json = async (file: string): Promise<unknown> => (existsSync(join(ROOT, file)) ? JSON.parse(readFileSync(join(ROOT, file), 'utf8')) : null);
const bytes = async (file: string): Promise<Uint8Array | null> => (existsSync(join(ROOT, file)) ? new Uint8Array(readFileSync(join(ROOT, file))) : null);
const HOUR_MS = 3_600_000;
const DENVER = { latDeg: 39.7392, lonDeg: -104.9903 };
const UTQIAGVIK = { latDeg: 71.2906, lonDeg: -156.7886 };

/** The made day in Denver (Thursday, June 18, 2026) at a time of its clock, or at its own moment: [moonset, moonrise] as written and as spoken. */
async function moonAt(time: string | null): Promise<(string | undefined)[][]> {
  const at = parseAddress(time === null ? '/?mode=capture' : `/?mode=capture&time=${time}`, config);
  const source = createSource(config, at, { shipped: json, shippedBytes: bytes });
  await source.load(at);
  const values = source.values(at, Date.parse(config.showcase.moment));
  return ['moon.set', 'moon.rise'].map((name) => [values.get(name)?.text, values.get(name)?.spoken]);
}

describe.skipIf(!existsSync(join(ROOT, 'data/showcase/day/manifest.json')))('the moon\'s times stay through the gap after each', () => {
  it('the made moment, Thursday 7:42 PM: the set is tonight\'s and bare, the rise is Friday morning\'s and says so', async () => {
    expect(await moonAt(null)).toEqual([['11:46 PM', '11:46 PM'], ['Fri 10:45 AM', 'Friday 10:45 AM']]);
  });
  it('after the moonset of 11:46 PM the next one, on Saturday, is shown with its day', async () => {
    expect((await moonAt('23:40'))[0]).toEqual(['11:46 PM', '11:46 PM']);
    expect((await moonAt('23:50'))[0]).toEqual(['Sat 12:12 AM', 'Saturday 12:12 AM']);
  });
  it('after the moonrise of 9:32 AM the next one says its day for as long as it is the next day\'s', async () => {
    expect((await moonAt('09:30'))[1]).toEqual(['9:32 AM', '9:32 AM']);
    expect((await moonAt('09:35'))[1]).toEqual(['Fri 10:45 AM', 'Friday 10:45 AM']);
    expect((await moonAt('10:50'))[1]).toEqual(['Fri 10:45 AM', 'Friday 10:45 AM']);
    // Past midnight the same rise is the day's own, and bare.
    expect((await moonAt('00:30'))[1]).toEqual(['9:32 AM', '9:32 AM']);
  });
  it('the moon is looked for 36 hours on and no further; the sun still 24', () => {
    const justSet = Date.parse('2026-06-19T06:00:00Z');
    const next = moonTimes(justSet, DENVER).moonsetMs;
    expect(nextMoonset(justSet, DENVER)).toBeNull();
    expect(next).not.toBeNull();
    expect((next! - justSet) / HOUR_MS).toBeGreaterThan(24);
    expect((next! - justSet) / HOUR_MS).toBeLessThan(36);
    // Utqiagvik in December: the moon stays under the horizon for days, so no rise is in reach and the fact is hidden.
    expect(moonTimes(Date.parse('2026-12-04T18:00:00Z'), UTQIAGVIK).moonriseMs).toBeNull();
    expect(EVENT_SEARCH_DAYS).toBe(1);
  });
});
