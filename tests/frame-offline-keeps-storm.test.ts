// A storm on screen when the connection goes, live. SEEN on a live page, Dec 12, 2026, 1:30 PM MT (Desktop 1408x792 and
// iPhone 393x852, a severe thunderstorm warning over Kaplan, Louisiana): 50 s after the connection went Storm lost every
// word (title, place, "Until", MOVING, TOP GUST, the height marks, "Map") and the Warning sheet a visitor was reading left
// the screen. The warnings are asked alone each 60 s; that call failed, and its failure was written over the reply held, as
// if the warnings' source alone were down (`source-down`: no storm anywhere, a Storm address draws the Map).
// kit/spec/SCREENS.md 5, `offline`: "with stored data, every screen shows it under the limits of `stale`". Held here.
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { parseAddress } from '../src/app/address';
import { loadConfig } from '../src/core/config';
import { createSource } from '../src/data/source';
import { RECORDED } from './dataSet';

const config = loadConfig();
const at = (address: string) => parseAddress(address, config);
const INSTANT = Date.parse(config.showcase.moment);
const manifest = JSON.parse(readFileSync(join(RECORDED, 'manifest.json'), 'utf8')) as { files: { path: string; address: string }[]; places: { id: string; name: string; state: string; latitude: number; longitude: number }[] };
const byAddress = new Map(manifest.files.map((f) => [f.address, f.path]));
const denver = manifest.places.filter((p) => p.id === 'denver-co');
const answer = (address: string): unknown | null => {
  const file = byAddress.get(address);
  return file ? JSON.parse(readFileSync(join(RECORDED, file), 'utf8')) : null;
};
// The warnings of the showcase day, read as a plain reply: Live refuses a file marked as written by hand (10.1).
const { authored: _mark, ...day } = JSON.parse(readFileSync(join(RECORDED, '..', '..', 'showcase', 'day', 'alerts.json'), 'utf8')) as { authored: unknown; features: unknown[] };
const wait = async (): Promise<void> => undefined;
const address = at('/');
const settle = async () => {
  for (let i = 0; i < 50; i += 1) await Promise.resolve();
};

/** A visit with a storm on screen. `line.up` false: no outside call answers; `line.said` false: the browser says it has no connection. */
async function withStorm(line: { up: boolean; said?: boolean; warningsUp?: boolean }) {
  const outside = async (a: string) => (!line.up ? null : a.includes('/alerts/') ? (line.warningsUp === false ? null : day) : answer(a));
  const source = createSource(config, address, { outside, wait, livePlaces: denver, ...(line.said === undefined ? {} : { online: () => line.said !== false }) });
  await source.load(address, INSTANT);
  const id = source.values(address, INSTANT).ids('storm')[0]!;
  const storm = { ...address, route: 'storm' as const, storm: id };
  const warning = { ...address, route: 'warning' as const, storm: id };
  const first = source.values(storm, INSTANT);
  return { source, storm, warning, first, until: first.get('storm.until')?.text, event: source.values(warning, INSTANT).get('warning.text')?.text };
}

describe('A storm on screen when the connection goes, live', () => {
  it('the browser says so: the warnings asked alone fail, and the storm and its warning stay', async () => {
    const line = { up: true, said: true };
    const { source, storm, warning, first, until, event } = await withStorm(line);
    expect(until).toMatch(/^Until /);
    expect(event).toBeTruthy();
    line.up = false;
    line.said = false;
    source.values(storm, INSTANT + 61 * 1000);
    await settle();
    const after = source.values(storm, INSTANT + 61 * 1000);
    expect(after.state).toBe('offline');
    expect(after.count('storm')).toBe(first.count('storm'));
    expect(after.get('storm.until')?.text).toBe(until);
    expect(source.values(warning, INSTANT + 61 * 1000).get('warning.text')?.text).toBe(event);
    // And a second minute on.
    source.values(warning, INSTANT + 122 * 1000);
    await settle();
    const later = source.values(warning, INSTANT + 122 * 1000);
    expect(later.count('storm')).toBe(first.count('storm'));
    expect(later.get('warning.text')?.text).toBe(event);
  });

  it('the browser says nothing and a whole round has failed: the warnings asked alone after it leave the storm where it is', async () => {
    const line: { up: boolean } = { up: true };
    const { source, storm, first, until } = await withStorm(line);
    line.up = false;
    // The round of the fifth minute fails whole: `offline`.
    source.values(storm, INSTANT + 301 * 1000);
    await source.load(storm, INSTANT + 301 * 1000);
    await settle();
    expect(source.values(storm, INSTANT + 301 * 1000).state).toBe('offline');
    source.values(storm, INSTANT + 363 * 1000);
    await settle();
    const after = source.values(storm, INSTANT + 363 * 1000);
    expect(after.state).toBe('offline');
    expect(after.count('storm')).toBe(first.count('storm'));
    expect(after.get('storm.until')?.text).toBe(until);
  });

  it('the connection is there and the warnings alone stop answering: unknown, as it was (`source-down`, no storm)', async () => {
    const line: { up: boolean; said: boolean; warningsUp: boolean } = { up: true, said: true, warningsUp: true };
    const { source } = await withStorm(line);
    line.warningsUp = false;
    source.values(address, INSTANT + 61 * 1000);
    await settle();
    const after = source.values(address, INSTANT + 61 * 1000);
    expect(after.state).toBe('source-down');
    expect(after.down).toBe('warnings');
    expect(after.count('storm')).toBe(0);
  });
});
