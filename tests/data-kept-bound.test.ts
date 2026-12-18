// WHAT THE DEVICE KEEPS OF THE WEATHER SERVICE'S REPLIES IS BOUNDED (src/data/load.ts, `tidyKept`). Before it the
// device kept the POINT and the list of stations of every town opened or listed in Search and never took one away:
// a reply older than 7 days was never read again and never removed; the store filled; and a full store refused the
// saved places with no word, so a place added was gone at the next open. Held here:
//   1. a reply too old to be read, stamped after now, or not the text the app writes is taken away, and no key but
//      the replies' is touched (the saved places, the places opened lately, anything else on the site's store);
//   2. the replies never fill more than `KEPT_REPLIES_MOST` characters: the oldest go first;
//   3. on a store with a browser's limit, after 200 towns listed in Search the saved places are still written and read;
//   4. a store that cannot be listed (no `keys`, no `remove`) is left as it was and nothing breaks.
//   5. with no connection a round takes nothing away, and a store that throws when listed or cleared breaks no round.
// No call leaves the machine: the replies are the recorded ones of Seattle.
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { beforeAll, describe, expect, it } from 'vitest';
import { KEPT_PLACES, KEPT_REPLIES_MOST, KEPT_REPLY, POINT_KEPT_MS, SAVED_PLACES_MOST, liveSet, readSavedPlaces, tidyKept, writeSavedPlaces, type Kept, type RawSet } from '../src/data/load';
import { RECORDED, diskSet } from './dataSet';

const SEATTLE_POINT = 'https://api.weather.gov/points/47.6062,-122.3321';
const NOW = Date.parse('2026-12-05T06:39:00Z');
const DAY = 24 * 3600 * 1000;
/** What a browser gives a site's store: 5 MiB (STATED by MDN), here counted at two bytes a character, the tighter of the two ways. */
const BROWSER_BYTES = 5 * 1024 * 1024;
let byAddress: Map<string, string>;
const parsed = new Map<string, unknown>();

beforeAll(async () => {
  const recorded: RawSet = await diskSet(RECORDED);
  byAddress = new Map((recorded.manifest as { files: { path: string; address: string }[] }).files.map((f) => [f.address, f.path]));
});
const recordedReply = (address: string): unknown | null => {
  const file = byAddress.get(address);
  if (!file) return null;
  if (!parsed.has(file)) parsed.set(file, JSON.parse(readFileSync(join(RECORDED, file), 'utf8')));
  return parsed.get(file)!;
};
/** The weather service for any town: Seattle's replies, with a list of stations of the town's own address, as each real town has. */
const ask = async (address: string): Promise<unknown | null> => {
  if (address.includes('/points/')) {
    const point = recordedReply(SEATTLE_POINT) as { properties: Record<string, unknown> };
    return { ...point, properties: { ...point.properties, observationStations: `https://api.weather.gov/gridpoints/SEW/${address.split('/points/')[1]!.replace(/[^0-9]/g, '')},68/stations` } };
  }
  if (/\/gridpoints\/SEW\/\d+,68\/stations$/.test(address)) return recordedReply('https://api.weather.gov/gridpoints/SEW/125,68/stations');
  return recordedReply(address);
};
/** A device's store with a browser's limit, wrapped as src/app/main.tsx wraps it: a refused write is swallowed. `tidy` false: the store as it was handed in before, with no way to list or remove. */
const device = (tidy = true) => {
  const text = new Map<string, string>();
  const chars = () => [...text].reduce((sum, [key, value]) => sum + key.length + value.length, 0);
  const refused: string[] = [];
  const kept: Kept = {
    get: (key) => text.get(key) ?? null,
    set: (key, value) => {
      const after = chars() - (text.has(key) ? key.length + text.get(key)!.length : 0) + key.length + value.length;
      if (after * 2 > BROWSER_BYTES) return void refused.push(key);
      text.set(key, value);
    },
    ...(tidy ? { keys: () => [...text.keys()], remove: (key: string) => void text.delete(key) } : {}),
  };
  const replyChars = () => [...text].filter(([key]) => key.startsWith(KEPT_REPLY)).reduce((sum, [key, value]) => sum + key.length + value.length, 0);
  return { kept, text, refused, replyChars };
};
const town = (i: number) => ({ id: `town-${i}-wa`, name: `Town ${i}`, state: 'WA', latitude: 47 + i / 1000, longitude: -122.5 });
const reply = (atMs: number, chars = 0) => JSON.stringify({ atMs, reply: { filler: 'x'.repeat(chars) } });

describe('the replies the device keeps', () => {
  it('lose the ones too old to be read, stamped after now or not the app\'s own text, and no other key is touched', () => {
    const { kept, text } = device();
    text.set(KEPT_REPLY + 'fresh', reply(NOW - 6 * DAY));
    text.set(KEPT_REPLY + 'newest', reply(NOW));
    text.set(KEPT_REPLY + 'week-old', reply(NOW - POINT_KEPT_MS));
    text.set(KEPT_REPLY + 'month-old', reply(NOW - 30 * DAY));
    text.set(KEPT_REPLY + 'ahead', reply(NOW + 1));
    text.set(KEPT_REPLY + 'not-json', 'weather');
    text.set(KEPT_REPLY + 'no-time', JSON.stringify({ reply: {} }));
    text.set(KEPT_PLACES, JSON.stringify({ version: 1, places: [] }));
    text.set('opened', '["denver-co"]');
    text.set('reply', 'a key that only looks alike');
    text.set('another page of the site', reply(NOW - 30 * DAY));
    expect(tidyKept(kept, NOW)).toBe(5);
    expect([...text.keys()].sort()).toEqual([KEPT_PLACES, 'another page of the site', 'opened', 'reply', KEPT_REPLY + 'fresh', KEPT_REPLY + 'newest'].sort());
    // A second pass finds nothing to take.
    expect(tidyKept(kept, NOW)).toBe(0);
  });

  it('reads the time of a reply written at a part of a millisecond', () => {
    const { kept, text } = device();
    text.set(KEPT_REPLY + 'a', reply(NOW - 0.5));
    expect(tidyKept(kept, NOW)).toBe(0);
    expect(text.has(KEPT_REPLY + 'a')).toBe(true);
  });

  it('never fill more than their share: the oldest go first, and room is left for the one coming', () => {
    const { kept, text, replyChars } = device();
    const each = 100_000;
    for (let i = 0; i < 14; i += 1) text.set(`${KEPT_REPLY}${String(i).padStart(2, '0')}`, reply(NOW - (14 - i) * 60_000, each));
    expect(replyChars()).toBeGreaterThan(KEPT_REPLIES_MOST);
    const taken = tidyKept(kept, NOW);
    expect(replyChars()).toBeLessThanOrEqual(KEPT_REPLIES_MOST);
    expect(taken).toBe(5);
    // The oldest five went; the newest nine stand.
    expect([...text.keys()].sort()).toEqual(Array.from({ length: 9 }, (_, i) => `${KEPT_REPLY}${String(i + 5).padStart(2, '0')}`));
    // Room for a reply of 250,000 characters: two more of the oldest go (nine of 100,000 and it are over; seven and it are under).
    expect(tidyKept(kept, NOW, 250_000)).toBe(2);
    expect(replyChars() + 250_000).toBeLessThanOrEqual(KEPT_REPLIES_MOST);
  });

  it('take the replies of towns only listed in Search before a place\'s own, though the place\'s are older', () => {
    const { kept, text } = device();
    const each = 300_000;
    const row = (atMs: number) => JSON.stringify({ atMs, row: true, reply: { filler: 'x'.repeat(each) } });
    text.set(`${KEPT_REPLY}saved-old`, reply(NOW - 6 * DAY, each));
    text.set(`${KEPT_REPLY}row-older`, row(NOW - 2 * DAY));
    text.set(`${KEPT_REPLY}row-newer`, row(NOW - 1 * DAY));
    text.set(`${KEPT_REPLY}saved-new`, reply(NOW - 1000, each));
    // Four of 300,000 are over: one goes, and it is the older row, not the place's reply of six days ago.
    expect(tidyKept(kept, NOW)).toBe(1);
    expect([...text.keys()].sort()).toEqual([`${KEPT_REPLY}row-newer`, `${KEPT_REPLY}saved-new`, `${KEPT_REPLY}saved-old`]);
    // Room for one more of 300,000: the last row goes; the two places' replies stand.
    expect(tidyKept(kept, NOW, each)).toBe(1);
    expect([...text.keys()].sort()).toEqual([`${KEPT_REPLY}saved-new`, `${KEPT_REPLY}saved-old`]);
    // With no row left the oldest place's reply is the next to go.
    expect(tidyKept(kept, NOW, 2 * each + 50_000)).toBe(1);
    expect([...text.keys()]).toEqual([`${KEPT_REPLY}saved-new`]);
  });

  it('a town listed in Search and then opened is kept as a place from the round that reads it, and is not asked again', async () => {
    const { kept, text } = device();
    const asked: string[] = [];
    const noted = async (address: string) => (asked.push(address), ask(address));
    await liveSet([town(7)], noted, async () => undefined, { readingsAlone: true, kept, nowMs: NOW });
    expect([...text.values()].every((value) => value.startsWith(`{"atMs":${NOW},"row":true,`))).toBe(true);
    const before = asked.filter((a) => /\/points\/|\/stations$/.test(a)).length;
    expect(before).toBe(2);
    await liveSet([town(7)], noted, async () => undefined, { kept, nowMs: NOW + 60_000 });
    // The round read the two kept replies (no POINT, no list asked again), and they are a place's now, with the time they were fetched.
    expect(asked.filter((a) => /\/points\/|\/stations$/.test(a)).length).toBe(before);
    expect([...text.values()].every((value) => value.startsWith(`{"atMs":${NOW},"reply":`))).toBe(true);
    expect(text.size).toBe(2);
  });

  it('holds the 12 saved places and the device\'s own, each at the largest pair measured, with none taken', () => {
    const { kept, text } = device();
    // MEASURED on the five recorded places: the largest POINT and list together, as kept, 58,914 characters (Seattle).
    for (let i = 0; i < SAVED_PLACES_MOST + 1; i += 1) text.set(`${KEPT_REPLY}place-${i}`, reply(NOW - i, 58_914));
    expect(tidyKept(kept, NOW)).toBe(0);
    expect(text.size).toBe(SAVED_PLACES_MOST + 1);
  });

  it('after 200 towns listed in Search the saved places are still written and read back; before, the store filled and refused them', async () => {
    const saved = Array.from({ length: SAVED_PLACES_MOST }, (_, i) => town(1000 + i));
    const tidied = device();
    // The 12 saved places have had their round: their replies are kept as places' replies.
    await liveSet(saved, ask, async () => undefined, { kept: tidied.kept, nowMs: NOW - 3 * DAY });
    const savedKeys = [...tidied.text.keys()];
    expect(savedKeys.length).toBe(2 * SAVED_PLACES_MOST);
    let most = 0;
    for (let i = 0; i < 200; i += 1) {
      await liveSet([town(i)], ask, async () => undefined, { readingsAlone: true, kept: tidied.kept, nowMs: NOW + i * 1000 });
      most = Math.max(most, tidied.replyChars());
    }
    expect(most).toBeLessThanOrEqual(KEPT_REPLIES_MOST);
    expect(tidied.refused).toEqual([]);
    // The newest town's two replies are kept; the first town's are gone.
    expect([...tidied.text.keys()].some((key) => key.includes('/points/47.199,'))).toBe(true);
    expect([...tidied.text.keys()].some((key) => key.includes('/points/47,'))).toBe(false);
    // Listing 200 towns cost no saved place its kept reply: the next round asks no POINT and no list of stations.
    for (const key of savedKeys) expect(tidied.text.has(key), key).toBe(true);
    const again: string[] = [];
    await liveSet(saved, async (address) => (again.push(address), ask(address)), async () => undefined, { kept: tidied.kept, nowMs: NOW + 300_000 });
    expect(again.filter((a) => /\/points\/|\/stations$/.test(a))).toEqual([]);
    writeSavedPlaces(tidied.kept, saved);
    expect(readSavedPlaces(tidied.kept).map((p) => p.id)).toEqual(saved.map((p) => p.id));

    // The store as the page handed it in before (no `keys`, no `remove`): it fills, and the saved places are refused.
    const plain = device(false);
    for (let i = 0; i < 200; i += 1) await liveSet([town(i)], ask, async () => undefined, { readingsAlone: true, kept: plain.kept, nowMs: NOW + i * 1000 });
    expect(plain.refused.length).toBeGreaterThan(0);
    expect(plain.replyChars() * 2).toBeGreaterThan(BROWSER_BYTES - 200_000);
    // What this patch does not cure for such a store, said plainly: the last room goes to the replies.
    expect(tidyKept(plain.kept, NOW)).toBe(0);

    // The next visit, with this patch: the page hands in the same full store, written by the app as it was (no reply
    // carries a row's mark). The first round makes room, and the saved places are written and read back.
    for (const [key, value] of plain.text) if (key.startsWith(KEPT_REPLY)) plain.text.set(key, value.replace('"row":true,', ''));
    expect([...plain.text.values()].some((value) => value.includes('"row":true'))).toBe(false);
    const full = plain.replyChars();
    expect(full).toBeGreaterThan(KEPT_REPLIES_MOST);
    const upgraded: Kept = { ...plain.kept, keys: () => [...plain.text.keys()], remove: (key) => void plain.text.delete(key) };
    plain.refused.length = 0;
    await liveSet([saved[0]!], ask, async () => undefined, { kept: upgraded, nowMs: NOW + 400_000 });
    expect(plain.replyChars()).toBeLessThanOrEqual(KEPT_REPLIES_MOST);
    writeSavedPlaces(upgraded, saved);
    expect(plain.refused).toEqual([]);
    expect(readSavedPlaces(upgraded).map((p) => p.id)).toEqual(saved.map((p) => p.id));
  }, 120_000);

  it('a round takes away the replies of a town seen more than 7 days ago, though the round does not ask that town', async () => {
    const { kept, text } = device();
    await liveSet([town(1)], ask, async () => undefined, { readingsAlone: true, kept, nowMs: NOW });
    const first = [...text.keys()];
    expect(first.length).toBe(2);
    await liveSet([town(2)], ask, async () => undefined, { kept, nowMs: NOW + POINT_KEPT_MS - 1 });
    for (const key of first) expect(text.has(key)).toBe(true);
    await liveSet([town(2)], ask, async () => undefined, { kept, nowMs: NOW + POINT_KEPT_MS });
    for (const key of first) expect(text.has(key)).toBe(false);
    expect([...text.keys()].length).toBe(2);
  });

  it('with no connection a round takes away nothing it kept, and the next round with one asks no POINT and no list again', async () => {
    const { kept, text } = device();
    await liveSet([town(3)], ask, async () => undefined, { kept, nowMs: NOW });
    const before = new Map(text);
    expect(before.size).toBe(2);
    const offline: string[] = [];
    const cut = await liveSet([town(3)], async (address) => (offline.push(address), null), async () => undefined, { kept, nowMs: NOW + 600_000 });
    // The POINT and the list were read off the device, not asked; what was asked (the forecasts, the readings) got no answer.
    expect(offline.filter((a) => /\/points\/|\/stations$/.test(a))).toEqual([]);
    expect(offline.length).toBeGreaterThan(0);
    expect(cut.files['points/town-3-wa.json']).toEqual(JSON.parse([...before].find(([key]) => key.includes('/points/'))![1]).reply);
    expect(new Map(text)).toEqual(before);
    const back: string[] = [];
    await liveSet([town(3)], async (address) => (back.push(address), ask(address)), async () => undefined, { kept, nowMs: NOW + 900_000 });
    expect(back.filter((a) => /\/points\/|\/stations$/.test(a))).toEqual([]);
    expect(new Map(text)).toEqual(before);
  });

  it('a store that throws when listed or cleared breaks no round: the replies are still written and read', async () => {
    for (const broken of ['keys', 'remove'] as const) {
      const { kept, text } = device();
      text.set(`${KEPT_REPLY}old`, reply(NOW - 8 * DAY));
      const failing: Kept = {
        ...kept,
        ...(broken === 'keys'
          ? { keys: () => { throw new Error('the store cannot be listed'); } }
          : { remove: () => { throw new Error('the store cannot be cleared'); } }),
      };
      await liveSet([town(4)], ask, async () => undefined, { kept: failing, nowMs: NOW });
      expect([...text.keys()].filter((key) => key !== `${KEPT_REPLY}old`).length, broken).toBe(2);
      const again: string[] = [];
      await liveSet([town(4)], async (address) => (again.push(address), ask(address)), async () => undefined, { kept: failing, nowMs: NOW + 60_000 });
      expect(again.filter((a) => /\/points\/|\/stations$/.test(a)), broken).toEqual([]);
      expect(tidyKept(failing, NOW), broken).toBe(0);
    }
  });

  it('the page hands in a store that can be listed and cleared (READ from the source, not run)', () => {
    const page = readFileSync(join(__dirname, '..', 'src', 'app', 'main.tsx'), 'utf8');
    const store = page.slice(page.indexOf('const kept = {'), page.indexOf('const kept = {') + 1200);
    expect(store).toContain('Object.keys(window.localStorage)');
    expect(store).toContain('window.localStorage.removeItem(key)');
  });
});
