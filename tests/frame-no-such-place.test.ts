// An address that names no place, live. SEEN on a live page, Dec 12, 2026, 5:53 and 5:57 AM MT (Desktop 1408x792): `#/?place=zz-nowhere`
// stood at "Reading the sky." for as long as it was watched (74 s), `#/wind?place=zz-nowhere` drew WIND's title over
// N E S W round nothing, `#/week?place=zz-nowhere` its title alone. The live source asked for no place at all: the id is
// neither saved nor in the place list, so nothing was called and nothing ever came. kit/spec/SCREENS.md, Addresses,
// `place` absent: "the current place; with location off, the place last in view; on a first open, Denver, Colorado".
// Held here: once the place list has come and holds no such id, the address is read as one with no place.
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { parseAddress } from '../src/app/address';
import { loadConfig } from '../src/core/config';
import { createSource } from '../src/data/source';
import { RECORDED, fromDisk } from './dataSet';

const config = loadConfig();
const at = (address: string) => parseAddress(address, config);
const RECORDED_AT = Date.parse('2026-12-05T06:39:00Z');
const manifest = JSON.parse(readFileSync(join(RECORDED, 'manifest.json'), 'utf8')) as { files: { path: string; address: string }[]; places: { id: string; name: string; state: string; latitude: number; longitude: number }[] };
const byAddress = new Map(manifest.files.map((f) => [f.address, f.path]));
const denver = manifest.places.find((p) => p.id === 'denver-co')!;
const repo = (address: string) => fromDisk(join(__dirname, '..', address));
const list = () => fromDisk(join(__dirname, '..', 'data', 'places', 'places.json'));
const wait = async (): Promise<void> => undefined;
const device = () => {
  const text = new Map<string, string>();
  return { get: (key: string) => text.get(key) ?? null, set: (key: string, value: string) => void text.set(key, value) };
};
const turns = async (): Promise<void> => {
  for (let i = 0; i < 50; i += 1) await Promise.resolve();
};

/** A first visit at a route, live, with the calls made counted. The page's own order: it reads, the list comes, it reads again. */
async function open(route: string, places: () => Promise<unknown | null> = list) {
  const address = at(route);
  const calls: string[] = [];
  const answer = async (asked: string): Promise<unknown | null> => {
    calls.push(asked);
    const file = byAddress.get(asked);
    return file ? JSON.parse(readFileSync(join(RECORDED, file), 'utf8')) : null;
  };
  const source = createSource(config, address, { outside: answer, wait, kept: device(), firstPlace: denver, sameOrigin: repo, places });
  const first = source.values(address, RECORDED_AT);
  await source.load(address, RECORDED_AT);
  await turns();
  source.values(address, RECORDED_AT);
  await source.load(address, RECORDED_AT);
  await turns();
  return { address, source, first, calls, values: source.values(address, RECORDED_AT) };
}

describe('An address that names no place, live', () => {
  it('Now: the first place is read in its stead, and the page leaves "Reading the sky."', async () => {
    const { first, values, calls } = await open('/?place=zz-nowhere');
    expect(first.state).toBe('loading');
    expect(calls.length).toBeGreaterThan(0);
    expect(values.state).not.toBe('loading');
    expect(values.instantMs).not.toBeNull();
    expect(values.get('place.name')?.text).toBe('Denver');
    expect(values.get('now.temp')?.text).toBe('36°');
  });

  it('a reading screen and This week: the same place, with their values', async () => {
    const wind = await open('/wind?place=zz-nowhere');
    expect(wind.values.get('place.name')?.text).toBe('Denver');
    expect(wind.values.get('now.temp')?.text).toBe('36°');
    const week = await open('/week?place=zz-nowhere');
    expect(week.values.count('day')).toBeGreaterThan(0);
  });

  it('the same as the address with no place at all', async () => {
    const none = await open('/');
    const nowhere = await open('/?place=zz-nowhere');
    for (const name of ['place.name', 'now.temp', 'now.condition'] as const) expect(nowhere.values.get(name)?.text, name).toBe(none.values.get(name)?.text);
    expect(nowhere.values.state).toBe(none.values.state);
  });

  it('"Add" on that page saves the place shown, once', async () => {
    const { source, address } = await open('/?place=zz-nowhere');
    expect(source.values(address, RECORDED_AT).ids('place')).toEqual([]);
    expect(source.savedPlaces({ act: 'save', place: 'zz-nowhere' })).toBe(true);
    expect(source.values(address, RECORDED_AT).ids('place')).toEqual(['denver-co']);
    expect(source.values(address, RECORDED_AT).get('place.name')?.text).toBe('Denver');
    expect(source.savedPlaces({ act: 'save', place: 'zz-nowhere' })).toBe(false);
    expect(source.values(address, RECORDED_AT).ids('place')).toEqual(['denver-co']);
  });

  // SEEN on a live page, Dec 12, 2026, 6:19 AM MT: `#/?place=here` on a device that gives no position stood at "Reading the sky.".
  it('the device\'s own place where the device gives none: the first place', async () => {
    const { values, source } = await open('/?place=here');
    expect(values.instantMs).not.toBeNull();
    expect(values.get('place.name')?.text).toBe('Denver');
    expect(values.get('now.temp')?.text).toBe('36°');
    expect(values.ids('place')).toEqual([]);
    // Its clock stays as the source's contract says (null: the app then keeps the first place's own clock, D112).
    expect(source.utcOffsetMinutes('here', RECORDED_AT)).toBeNull();
    expect(source.savedPlaces({ act: 'save', place: 'here' })).toBe(true);
    expect(source.values(at('/?place=here'), RECORDED_AT).ids('place')).toEqual(['denver-co']);
  });

  it('with a saved place: that place is shown, not the first place', async () => {
    const { source } = await open('/?place=seattle-wa');
    expect(source.savedPlaces({ act: 'save', place: 'seattle-wa' })).toBe(true);
    for (const route of ['/?place=zz-nowhere', '/?place=here']) {
      const address = at(route);
      source.values(address, RECORDED_AT);
      await source.load(address, RECORDED_AT);
      await turns();
      const values = source.values(address, RECORDED_AT);
      expect(values.get('place.name')?.text, route).toBe('Seattle');
    }
  });

  it('while the place list has not come the id is not judged: nothing is called for it', async () => {
    const { values, calls } = await open('/?place=zz-nowhere', () => new Promise<unknown>(() => undefined));
    expect(calls).toEqual([]);
    expect(values.instantMs).toBeNull();
  });

  it('a place the list holds is never read as the first place', async () => {
    const { values } = await open('/?place=boise-id');
    expect(values.get('place.name')?.text).not.toBe('Denver');
    expect(values.get('now.temp')?.text).not.toBe('36°');
  });
});
