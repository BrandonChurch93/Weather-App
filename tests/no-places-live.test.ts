// Places on a first visit, live: nothing saved and no current place. kit/spec/SCREENS.md 5, `no-places`: "with
// location off: one empty glass dome ... 'No places yet.' then 'Search a city to add it here.'". Before this file no
// live set ever raised the state: a new visitor's Places was a headline over a row of empty domes, with no word of
// what to do. Held here: the live source raises `no-places` on Places alone, only with no place to show, and the
// frame then says the two lines in the headline's slot.
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { parseAddress } from '../src/app/address';
import { loadConfig } from '../src/core/config';
import { createSource } from '../src/data/source';
import { stateView } from '../src/ui/frame/states';
import type { Values } from '../src/ui/screens/contract';
import { RECORDED, fromDisk } from './dataSet';

const config = loadConfig();
const at = (address: string) => parseAddress(address, config);
const RECORDED_AT = Date.parse('2026-12-05T06:39:00Z');
const manifest = JSON.parse(readFileSync(join(RECORDED, 'manifest.json'), 'utf8')) as { files: { path: string; address: string }[]; places: { id: string; name: string; state: string; latitude: number; longitude: number }[] };
const byAddress = new Map(manifest.files.map((f) => [f.address, f.path]));
const denver = manifest.places.find((p) => p.id === 'denver-co')!;
const repo = (address: string) => fromDisk(join(__dirname, '..', address));
const answer = async (address: string): Promise<unknown | null> => {
  const file = byAddress.get(address);
  return file ? JSON.parse(readFileSync(join(RECORDED, file), 'utf8')) : null;
};
const wait = async (): Promise<void> => undefined;
/** A device's store with nothing kept: a first visit. */
const device = () => {
  const text = new Map<string, string>();
  return { get: (key: string) => text.get(key) ?? null, set: (key: string, value: string) => void text.set(key, value) };
};
/** A first open of a route, live: Denver is the place in view and is not a saved place. */
async function firstOpen(route: string) {
  const address = at(route);
  const source = createSource(config, address, { outside: answer, wait, kept: device(), firstPlace: denver, sameOrigin: repo });
  await source.load(address, RECORDED_AT);
  return { address, source, values: source.values(address, RECORDED_AT) };
}

describe('Places live with nothing saved: the `no-places` state and its words', () => {
  it('a first visit, on Places: `no-places`, and the frame says the two lines', async () => {
    const { address, values } = await firstOpen('/places');
    expect(values.ids('place')).toEqual([]);
    expect(values.get('now.temp')?.text).toBe('36°');
    expect(values.state).toBe('no-places');
    const view = stateView(address, values as unknown as Values);
    expect(view.name).toBe('no-places');
    expect(view.slot).toBe('headline');
    expect(view.words).toEqual(['No places yet.', 'Search a city to add it here.']);
  });

  // SEEN on a Live iPad page, Dec 12, 2026, 2:21 AM MT: the reading of the place in view (Denver, not saved and not shown on
  // Places) had passed its age, the state was `stale`, and Places read "Quiet everywhere." over one empty dome.
  it('a first visit, the reading of the place in view grown old: still `no-places`, with its two lines', async () => {
    const { address, source } = await firstOpen('/places');
    for (const minutes of [30, 90, 180]) {
      const values = source.values(address, RECORDED_AT + minutes * 60_000);
      expect(values.ids('place'), `${minutes} min`).toEqual([]);
      expect(values.state, `${minutes} min`).toBe('no-places');
      expect(stateView(address, values as unknown as Values).words, `${minutes} min`).toEqual(['No places yet.', 'Search a city to add it here.']);
    }
    // On Now the same reading is old and says so, as it did.
    const now = await firstOpen('/');
    expect(now.source.values(now.address, RECORDED_AT + 90 * 60_000).state).toBe('stale');
  });

  it('a first visit, on another screen: no such state', async () => {
    for (const route of ['/', '/map', '/week']) expect((await firstOpen(route)).values.state, route).not.toBe('no-places');
  });

  it('location on and nothing saved: the current place alone, and the one line under the headline', async () => {
    const address = at('/places');
    const pointOf = await answer('https://api.weather.gov/points/39.7392,-104.9903');
    const source = createSource(config, address, {
      outside: answer,
      wait,
      kept: device(),
      firstPlace: denver,
      sameOrigin: repo,
      position: async () => ({ latitude: 40.014986, longitude: -105.270546 }),
      answer: async () => ({ status: 200, body: pointOf }),
    });
    await source.load(address, RECORDED_AT);
    expect(await source.locate(RECORDED_AT)).toBe('here');
    await source.load(address, RECORDED_AT);
    for (let i = 0; i < 50; i += 1) await Promise.resolve();
    const values = source.values(address, RECORDED_AT);
    expect(values.ids('place')).toEqual(['here']);
    expect(values.locationOn).toBe(true);
    expect(values.state).toBe('no-places');
    const view = stateView(address, values as unknown as Values);
    expect(view.slot).toBe('line');
    expect(view.words).toEqual(['Search a city to add it here.']);
  });

  it('once a place is saved the state is gone and the place is shown', async () => {
    const { address, source } = await firstOpen('/places');
    expect(source.savedPlaces({ act: 'save', place: 'denver-co' })).toBe(true);
    const values = source.values(address, RECORDED_AT);
    expect(values.ids('place')).toEqual(['denver-co']);
    expect(values.state).not.toBe('no-places');
  });
});
