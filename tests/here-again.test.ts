// A second visit: the device keeps its own place from the visit before, and the browser says "granted" a moment after the
// page has started (src/app/location.ts reads the permission by a promise, so the first read of the source sees no yes).
// SEEN on a head page, Dec 13, 2026, 6:08 PM MT, position forced at Detroit: the first visit showed Detroit; the page
// opened again showed nothing under `place=here` and called nothing for it. The source listed the place again at the
// device's yes and asked nothing for it until the set next fell due, 5 minutes on.
import { describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { loadConfig } from '../src/core/config';
import { parseAddress } from '../src/app/address';
import { createSource, LIVE_REFRESH_MS } from '../src/data/source';
import { KEPT_PLACES } from '../src/data/load';
import { RECORDED } from './dataSet';

const config = loadConfig();
const AT_MS = Date.parse('2026-12-05T06:39:00Z');
const manifest = JSON.parse(readFileSync(join(RECORDED, 'manifest.json'), 'utf8')) as { files: { path: string; address: string }[] };
const byAddress = new Map(manifest.files.map((f) => [f.address, f.path]));
const read = (address: string): unknown | null => {
  const file = byAddress.get(address);
  return file ? (JSON.parse(readFileSync(join(RECORDED, file), 'utf8')) as unknown) : null;
};
// The device's own place stands at Detroit; the weather service's answer for it is the recorded one for Denver's point
// (so the name the page shows is that reply's, and is not judged here).
const HERE_AT = { latitude: 42.3314, longitude: -83.0458 };
const HERE_POINT = `https://api.weather.gov/points/${HERE_AT.latitude},${HERE_AT.longitude}`;
const DENVER_POINT = 'https://api.weather.gov/points/39.7392,-104.9903';
const turn = async (): Promise<void> => {
  for (let i = 0; i < 60; i += 1) await Promise.resolve();
  await new Promise<void>((done) => setImmediate(done));
  for (let i = 0; i < 60; i += 1) await Promise.resolve();
};

function visit(slow: boolean, remember = true) {
  const text = new Map<string, string>();
  if (remember) text.set(KEPT_PLACES, JSON.stringify({ version: 1, places: [], here: { id: 'here', name: 'Detroit', state: 'MI', ...HERE_AT, zone: 'America/Detroit' } }));
  const kept = { get: (k: string) => text.get(k) ?? null, set: (k: string, v: string) => void text.set(k, v) };
  const asked: string[] = [];
  let open: () => void = () => undefined;
  const gate = slow ? new Promise<void>((go) => (open = go)) : Promise.resolve();
  const outside = async (address: string): Promise<unknown | null> => {
    asked.push(address);
    await gate;
    return read(address === HERE_POINT ? DENVER_POINT : address);
  };
  const device = { given: false };
  const address = parseAddress('/?mode=live&place=here', config);
  const source = createSource(config, address, {
    outside,
    wait: async () => undefined,
    kept,
    locationOn: () => device.given,
    position: async () => HERE_AT,
    firstPlace: { id: 'denver-co', name: 'Denver', state: 'CO', latitude: 39.7392, longitude: -104.9903 },
  });
  return { source, address, asked, device, open };
}

describe('a second visit: the device keeps its own place, and its yes comes after the page has started', () => {
  it('permission alone cannot supply a location before a position arrives', async () => {
    const { source, address, asked, device } = visit(false, false);
    device.given = true;
    expect(source.values(address, AT_MS).locationOn).toBe(false);
    await source.load(address, AT_MS);
    await turn();
    expect(source.values(address, AT_MS).locationOn).toBe(false);
    expect(asked).not.toContain(HERE_POINT);
  });

  it('the yes comes when the first round has landed: the place is asked at once and its values come', async () => {
    const { source, address, asked, device } = visit(false);
    source.values(address, AT_MS);
    await source.load(address, AT_MS);
    await turn();
    expect(asked.some((a) => a === DENVER_POINT), 'the first place was asked').toBe(true);
    expect(asked.some((a) => a === HERE_POINT), 'the device has not said yes: its place is not asked').toBe(false);
    device.given = true;
    for (let i = 1; i <= 4; i += 1) {
      source.values(address, AT_MS + i * 1000);
      await turn();
    }
    const after = source.values(address, AT_MS + 5000);
    expect(AT_MS + 5000 - AT_MS).toBeLessThan(LIVE_REFRESH_MS);
    expect(asked.some((a) => a === HERE_POINT), 'the kept place is asked at the yes, not at the next round').toBe(true);
    expect(after.ids('place')).toEqual(['here']);
    expect(after.state, 'the place has its answer').not.toBe('source-down');
    expect(after.get('now.temp')?.text).toMatch(/^-?\d+°$/);
  });

  it('the yes comes while the first round is out: the place is asked when that round ends', async () => {
    const { source, address, asked, device, open } = visit(true);
    source.values(address, AT_MS);
    await turn();
    device.given = true;
    source.values(address, AT_MS + 200);
    open();
    for (let i = 1; i <= 6; i += 1) {
      await turn();
      source.values(address, AT_MS + i * 1000);
    }
    await turn();
    const after = source.values(address, AT_MS + 7000);
    expect(asked.some((a) => a === HERE_POINT), 'the kept place is asked once the round has ended').toBe(true);
    expect(after.state, 'the place has its answer').not.toBe('source-down');
    expect(after.get('now.temp')?.text).toMatch(/^-?\d+°$/);
  });

  it('a device that says no keeps its place unasked', async () => {
    const { source, address, asked } = visit(false);
    source.values(address, AT_MS);
    await source.load(address, AT_MS);
    for (let i = 1; i <= 4; i += 1) {
      source.values(address, AT_MS + i * 1000);
      await turn();
    }
    expect(asked.some((a) => a === HERE_POINT)).toBe(false);
  });
});
