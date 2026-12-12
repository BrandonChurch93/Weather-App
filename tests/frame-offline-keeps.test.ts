// The connection goes after the weather came. SEEN on a live page, Dec 12, 2026, 8:04 to 8:11 AM MT (Desktop 1408x792, Now):
// the weather stood, every outside call was cut, and at the next round, five minutes on, the page lost every value:
// "Forecast unavailable" and the sunset alone. kit/spec/SCREENS.md 5, `offline`: "with stored data, every screen shows it
// under the limits of `stale`; the data note says why". The round was not read as one with no connection, because the
// two replies the device keeps for a place (its point and its stations) are in the set without a call being made.
// Held here: a round in which every call fails is `offline` whatever the device kept, and what was held stays.
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { parseAddress } from '../src/app/address';
import { loadConfig } from '../src/core/config';
import { createSource, LIVE_REFRESH_MS } from '../src/data/source';
import { stateView } from '../src/ui/frame/states';
import { RECORDED, fromDisk } from './dataSet';

const config = loadConfig();
const at = (address: string) => parseAddress(address, config);
const RECORDED_AT = Date.parse('2026-12-05T06:39:00Z');
const LATER = RECORDED_AT + LIVE_REFRESH_MS;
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

/** A visit at a route, live, on a device's store. `line.up` false: no outside call answers. */
async function open(route: string, kept = device(), line = { up: true }) {
  const address = at(route);
  const calls: string[] = [];
  const answer = async (asked: string): Promise<unknown | null> => {
    calls.push(asked);
    if (!line.up) return null;
    const file = byAddress.get(asked);
    return file ? JSON.parse(readFileSync(join(RECORDED, file), 'utf8')) : null;
  };
  const source = createSource(config, address, { outside: answer, wait, kept, firstPlace: denver, sameOrigin: repo, places: list });
  const read = async (ms: number) => {
    source.values(address, ms);
    await source.load(address, ms);
    await turns();
    return source.values(address, ms);
  };
  await read(RECORDED_AT);
  return { address, source, calls, line, kept, read, values: await read(RECORDED_AT) };
}

describe('The connection goes after the weather came, live', () => {
  it('the next round fails whole: the weather stays, and the state is `offline`', async () => {
    const visit = await open('/');
    expect(visit.values.get('now.temp')?.text).toBe('36°');
    expect(visit.values.state).not.toBe('offline');
    visit.line.up = false;
    const made = visit.calls.length;
    const after = await visit.read(LATER);
    expect(visit.calls.length).toBeGreaterThan(made);
    expect(after.state).toBe('offline');
    expect(after.get('now.temp')?.text).toBe('36°');
    expect(after.get('now.condition')?.text).toBe(visit.values.get('now.condition')?.text);
    expect(after.count('hour')).toBe(visit.values.count('hour'));
    // The frame: the data note says why, and no state words take the hero's place.
    const view = stateView(visit.address, after);
    expect(view.words).toEqual([]);
    expect(view.bare).toBe(false);
    expect(view.note?.startsWith('No connection')).toBe(true);
  });

  it('a reading page and This week keep their values too', async () => {
    for (const route of ['/wind', '/week']) {
      const visit = await open(route);
      const days = visit.values.count('day');
      visit.line.up = false;
      const after = await visit.read(LATER);
      expect(after.state, route).toBe('offline');
      expect(after.get('now.temp')?.text, route).toBe('36°');
      expect(after.count('day'), route).toBe(days);
    }
  });

  it('the connection comes back: the round after answers, and `offline` is gone', async () => {
    const visit = await open('/');
    visit.line.up = false;
    expect((await visit.read(LATER)).state).toBe('offline');
    visit.line.up = true;
    const back = await visit.read(LATER + LIVE_REFRESH_MS);
    expect(back.state).not.toBe('offline');
    expect(back.get('now.temp')?.text).toBe('36°');
  });

  it('a later visit on the same device with no connection is `offline`, not a source that fails', async () => {
    const first = await open('/');
    const again = await open('/', first.kept, { up: false });
    expect(again.values.state).toBe('offline');
    expect(again.values.get('now.temp')).toBeUndefined();
    expect(stateView(again.address, again.values).words).toEqual(['No connection.', 'The weather returns when you are back online.']);
  });

  it('a first visit with no connection: `offline`, as before', async () => {
    const visit = await open('/', device(), { up: false });
    expect(visit.values.state).toBe('offline');
  });
});
