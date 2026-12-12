// With no connection and the weather held, the data note says when the weather on screen was read. kit/spec/SCREENS.md 5,
// `offline`: "with stored data, every screen shows it under the limits of `stale`; the data note says why and gives the
// time of the oldest reading on screen in the Updated words", "No connection · Updated 6:12 PM". SEEN on a live page,
// Dec 12, 2026 (Desktop 1408x792, Now, every outside call cut after the weather came): the note read "No connection"
// and no time, because the time was only given for a reading over its age (`stale`).
// Held here: live and `offline`, the Updated words give the oldest reading shown, whatever its age; with the
// connection up and the readings fresh, no Updated words.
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
const MINUTE = 60_000;
const manifest = JSON.parse(readFileSync(join(RECORDED, 'manifest.json'), 'utf8')) as { files: { path: string; address: string }[]; places: { id: string; name: string; state: string; latitude: number; longitude: number }[] };
const byAddress = new Map(manifest.files.map((f) => [f.address, f.path]));
const denver = manifest.places.find((p) => p.id === 'denver-co')!;
const repo = (address: string) => fromDisk(join(__dirname, '..', address));
const list = () => fromDisk(join(__dirname, '..', 'data', 'places', 'places.json'));
const wait = async (): Promise<void> => undefined;
const turns = async (): Promise<void> => {
  for (let i = 0; i < 50; i += 1) await Promise.resolve();
};

async function open(route: string) {
  const address = at(route);
  const line = { up: true };
  const text = new Map<string, string>();
  const kept = { get: (key: string) => text.get(key) ?? null, set: (key: string, value: string) => void text.set(key, value) };
  const answer = async (asked: string): Promise<unknown | null> => {
    if (!line.up) return null;
    const file = byAddress.get(asked);
    return file ? JSON.parse(readFileSync(join(RECORDED, file), 'utf8')) : null;
  };
  const source = createSource(config, address, { outside: answer, wait, kept, firstPlace: denver, sameOrigin: repo, places: list, online: () => true });
  const read = async (ms: number) => {
    source.values(address, ms);
    await source.load(address, ms);
    await turns();
    return source.values(address, ms);
  };
  await read(RECORDED_AT);
  return { address, line, read, values: await read(RECORDED_AT) };
}

const NOTE = /^No connection · Updated \d{1,2}:\d{2} (AM|PM)$/;

describe('No connection, the weather held: the note says when it was read', () => {
  it('the connection up and the readings fresh: no Updated words, no note', async () => {
    const visit = await open('/');
    expect(visit.values.get('now.temp')?.text).toBe('36°');
    expect(visit.values.updated?.('reading')).toBeUndefined();
    expect(stateView(visit.address, visit.values).note).toBeNull();
  });

  it('Now, a reading page and This week: "No connection · Updated H:MM", the time a reading of the set, not the clock', async () => {
    for (const route of ['/', '/wind', '/week']) {
      const visit = await open(route);
      visit.line.up = false;
      const after = await visit.read(LATER);
      expect(after.state, route).toBe('offline');
      const said = after.updated?.('reading');
      expect(said, route).toBeDefined();
      // A reading is no newer than the set and, being fresh when it came, under 90 minutes before it.
      expect(said!.raw as number, route).toBeLessThanOrEqual(RECORDED_AT);
      expect(said!.raw as number, route).toBeGreaterThan(RECORDED_AT - 90 * MINUTE);
      const note = stateView(visit.address, after).note;
      expect(note, route).toMatch(NOTE);
      expect(note, route).toBe(`No connection · Updated ${said!.text}`);
    }
  });

  it('the time does not move while the connection is away', async () => {
    const visit = await open('/');
    visit.line.up = false;
    const first = (await visit.read(LATER)).updated?.('reading')?.text;
    const second = (await visit.read(LATER + LIVE_REFRESH_MS)).updated?.('reading')?.text;
    expect(first).toBeDefined();
    expect(second).toBe(first);
  });

  it('the connection back: the Updated words go with the note', async () => {
    const visit = await open('/');
    visit.line.up = false;
    expect(stateView(visit.address, await visit.read(LATER)).note).toMatch(NOTE);
    visit.line.up = true;
    const back = await visit.read(LATER + LIVE_REFRESH_MS);
    expect(back.state).not.toBe('offline');
    expect(back.updated?.('reading')).toBeUndefined();
  });

  it('`state=offline` in the address: the same words', async () => {
    const visit = await open('/?state=offline');
    expect(visit.values.state).toBe('offline');
    expect(stateView(visit.address, visit.values).note).toMatch(NOTE);
  });
});
