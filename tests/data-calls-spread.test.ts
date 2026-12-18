// THE CALLS OF A ROUND ARE SPREAD. kit/spec/DATA.md 12.2: "Calls are spread: the place in view first, then other
// places two at a time". Before this every place of a round was asked at once. MEASURED Dec 18, 2026, 2:12 PM MT, by
// stand-in (no browser): 5 places, 67 calls, 43 out at once; the five POINTs were calls 2 to 6, and the place in
// view's last call was call 10. Held here:
//   1. the place in view is asked alone: no call of another place begins before its last call has ended (its
//      window, row 500, is waited on beside the places after it);
//   2. of the other places never more than 2 are being asked at one time, and 2 are;
//   3. the place in view is the one the caller names (`first`), or the first of the list;
//   4. the same calls are made as when each place is asked in a round of its own: none more, none fewer;
//   5. the warnings are asked at the start; a place in view whose POINT fails holds back no other place.
// What this does not hold: what a browser does with the calls (no browser was run, no call was made), and the
// rows of Search, which are asked as before.
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { parseAddress } from '../src/app/address';
import { loadConfig } from '../src/core/config';
import { ALERTS_ADDRESS, PLACES_AT_ONCE, liveSet, path, type LivePlace } from '../src/data/load';
import { createSource } from '../src/data/source';
import { RECORDED } from './dataSet';

const NOW = Date.parse('2026-12-05T06:39:00Z');
const manifest = JSON.parse(readFileSync(join(RECORDED, 'manifest.json'), 'utf8')) as { files: { path: string; address: string }[]; places: LivePlace[] };
const fileOf = new Map(manifest.files.map((f) => [f.address, f.path]));
const places = manifest.places.map(({ id, name, state, latitude, longitude }) => ({ id, name, state, latitude, longitude }));
const ids = places.map((p) => p.id);
/** The place a station is of: the first four of each place's recorded list (the ladder). No station is of two of these places. */
const placeOfStation = new Map<string, string>();
for (const id of ids) {
  const list = JSON.parse(readFileSync(join(RECORDED, path.stations(id)), 'utf8')) as { features: { properties: { stationIdentifier: string } }[] };
  list.features.forEach((f) => (placeOfStation.has(f.properties.stationIdentifier) ? undefined : placeOfStation.set(f.properties.stationIdentifier, id)));
}
/** The place an address is asked for; null for the warnings. */
const placeOf = (address: string): string | null => {
  const station = /\/stations\/([^/]+)\/observations/.exec(address);
  if (station) return placeOfStation.get(station[1]!) ?? null;
  const file = fileOf.get(address);
  const named = file === undefined ? null : /^(?:points|stations|hourly|forecast|grid)\/(.+)\.json$/.exec(file);
  return named ? named[1]! : null;
};
/** A window (row 500): the one call of a place that is waited on beside the places after it. */
const isWindow = (address: string): boolean => /\/observations\?(?!limit=)/.test(address);
type Event = { at: 'begin' | 'end'; address: string; place: string | null };
/** A round of `liveSet` over a service that answers each call a few milliseconds on, with every call's begin and end in order. */
const round = async (asked: readonly LivePlace[], options: { first?: string; fails?: (address: string) => boolean } = {}) => {
  const events: Event[] = [];
  const read = async (address: string): Promise<unknown | null> => {
    events.push({ at: 'begin', address, place: placeOf(address) });
    await new Promise((done) => setTimeout(done, 3));
    events.push({ at: 'end', address, place: placeOf(address) });
    const file = fileOf.get(address);
    return file && !options.fails?.(address) ? (JSON.parse(readFileSync(join(RECORDED, file), 'utf8')) as unknown) : null;
  };
  const set = await liveSet(asked, read, async () => undefined, { nowMs: NOW, ...(options.first === undefined ? {} : { first: options.first }) });
  return { events, set };
};
/** Where a place's calls begin and where its last call but the window ends, as places in the list of events. */
const span = (events: readonly Event[], id: string): { begin: number; end: number } => {
  const own = events.map((e, i) => ({ e, i })).filter(({ e }) => e.place === id && !isWindow(e.address));
  return { begin: own[0]?.i ?? -1, end: own[own.length - 1]?.i ?? -1 };
};
/** The most places of `among` that are being asked at one time. */
const mostAtOnce = (events: readonly Event[], among: readonly string[]): number => {
  const spans = among.map((id) => span(events, id));
  return Math.max(...events.map((_, i) => spans.filter((s) => s.begin <= i && i <= s.end).length));
};

describe('the calls of a round are spread', () => {
  it('the recorded day holds five places, and no station of the ladder is of two of them', () => {
    expect(ids).toEqual(['denver-co', 'nampa-id', 'seattle-wa', 'atlanta-ga', 'new-york-ny']);
    expect(PLACES_AT_ONCE).toBe(2);
  });

  it('the place in view is asked alone, then the others two at a time, in the order of the list', async () => {
    const { events, set } = await round(places);
    const view = span(events, 'denver-co');
    const others = ids.slice(1);
    for (const id of others) expect(span(events, id).begin, id).toBeGreaterThan(view.end);
    expect(mostAtOnce(events, others)).toBe(2);
    // The order their POINTs are asked in is the list's.
    const points = events.filter((e) => e.at === 'begin' && fileOf.get(e.address)?.startsWith('points/')).map((e) => e.place);
    expect(points).toEqual(ids);
    // Every place has its replies.
    for (const id of ids) for (const file of [path.point(id), path.stations(id), path.hourly(id), path.forecast(id), path.grid(id)]) expect(set.files[file], file).toBeTruthy();
  });

  it('the place in view is the one the caller names; a name of no place asked is the first of the list', async () => {
    const named = await round(places, { first: 'seattle-wa' });
    const view = span(named.events, 'seattle-wa');
    for (const id of ids.filter((id) => id !== 'seattle-wa')) expect(span(named.events, id).begin, id).toBeGreaterThan(view.end);
    expect(named.events.filter((e) => e.at === 'begin' && fileOf.get(e.address)?.startsWith('points/')).map((e) => e.place)).toEqual(['seattle-wa', 'denver-co', 'nampa-id', 'atlanta-ga', 'new-york-ny']);
    expect(mostAtOnce(named.events, ids.filter((id) => id !== 'seattle-wa'))).toBe(2);
    const unknown = await round(places, { first: 'nowhere' });
    expect(span(unknown.events, 'nampa-id').begin).toBeGreaterThan(span(unknown.events, 'denver-co').end);
  });

  it('the same calls are made as when each place is asked in a round of its own', async () => {
    const whole = await round(places);
    const alone: string[] = [];
    for (const place of places) alone.push(...(await round([place])).events.filter((e) => e.at === 'begin' && e.address !== ALERTS_ADDRESS).map((e) => e.address));
    const together = whole.events.filter((e) => e.at === 'begin' && e.address !== ALERTS_ADDRESS).map((e) => e.address);
    expect([...together].sort()).toEqual([...alone].sort());
    expect(whole.events.filter((e) => e.at === 'begin' && e.address === ALERTS_ADDRESS).length).toBe(1);
    expect(whole.events.filter((e) => e.at === 'begin').length).toBe(whole.events.filter((e) => e.at === 'end').length);
  });

  it('the warnings are asked at the start, beside the place in view', async () => {
    const { events } = await round(places);
    expect(events[0]).toEqual({ at: 'begin', address: ALERTS_ADDRESS, place: null });
    expect(events[1]?.place).toBe('denver-co');
    expect(events[1]?.at).toBe('begin');
  });

  it('one place, and two: as many as there are', async () => {
    const one = await round(places.slice(0, 1));
    expect(one.set.files[path.hourly('denver-co')]).toBeTruthy();
    const two = await round(places.slice(0, 2));
    expect(span(two.events, 'nampa-id').begin).toBeGreaterThan(span(two.events, 'denver-co').end);
    expect(two.set.files[path.hourly('nampa-id')]).toBeTruthy();
    const none = await round([]);
    expect(none.events.map((e) => e.address)).toEqual([ALERTS_ADDRESS, ALERTS_ADDRESS]);
  });

  it('an address two places share is asked once in the round, as when they were asked at one time', async () => {
    // A town at the very position of the place in view: every address of its calls is the first place's too.
    const twin: LivePlace = { ...places[0]!, id: 'twin-co', name: 'Twin' };
    const { events, set } = await round([places[0]!, twin, places[1]!]);
    const begins = events.filter((e) => e.at === 'begin').map((e) => e.address);
    expect(new Set(begins).size).toBe(begins.length);
    const alone = (await round([places[0]!, places[1]!])).events.filter((e) => e.at === 'begin').map((e) => e.address);
    expect([...begins].sort()).toEqual([...alone].sort());
    for (const file of [path.point('twin-co'), path.stations('twin-co'), path.hourly('twin-co'), path.forecast('twin-co'), path.grid('twin-co')]) expect(set.files[file], file).toEqual(set.files[file.replace('twin-co', 'denver-co')]);
  });

  it('a place in view whose POINT fails holds back no other place', async () => {
    const { events, set } = await round(places, { fails: (address) => fileOf.get(address) === path.point('denver-co') });
    expect(set.files[path.point('denver-co')]).toBeNull();
    for (const id of ids.slice(1)) expect(set.files[path.hourly(id)], id).toBeTruthy();
    expect(mostAtOnce(events, ids.slice(1))).toBe(2);
  });
});

describe('a round of the page asks the place in view first', () => {
  const config = loadConfig();
  const visit = async (asks: string) => {
    const address = parseAddress(asks, config);
    const events: Event[] = [];
    const read = async (a: string): Promise<unknown | null> => {
      events.push({ at: 'begin', address: a, place: placeOf(a) });
      await new Promise((done) => setTimeout(done, 3));
      events.push({ at: 'end', address: a, place: placeOf(a) });
      const file = fileOf.get(a);
      return file ? (JSON.parse(readFileSync(join(RECORDED, file), 'utf8')) as unknown) : null;
    };
    const source = createSource(config, address, { outside: read, wait: async () => undefined, livePlaces: places });
    await source.load(address, NOW);
    return { events, values: source.values(address, NOW) };
  };

  it('the fourth place of the list in view: its calls end before any other place is asked, and the others go two at a time', async () => {
    const { events, values } = await visit('/?place=atlanta-ga');
    expect(values.get('place.name')?.text).toBe('Atlanta');
    const view = span(events, 'atlanta-ga');
    expect(view.begin).toBeGreaterThanOrEqual(0);
    const others = ids.filter((id) => id !== 'atlanta-ga');
    for (const id of others) expect(span(events, id).begin, id).toBeGreaterThan(view.end);
    expect(mostAtOnce(events, others)).toBe(2);
  });

  it('the first place of the list in view: as the list stands', async () => {
    const { events } = await visit('/?place=denver-co');
    const view = span(events, 'denver-co');
    for (const id of ids.slice(1)) expect(span(events, id).begin, id).toBeGreaterThan(view.end);
  });
});
