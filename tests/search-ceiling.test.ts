import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { parseAddress } from '../src/app/address';
import { loadConfig } from '../src/core/config';
import { CALLS_A_PLACE } from '../src/data/load';
import { ROW_CEILING, createSource } from '../src/data/source';
import { RECORDED, fromDisk } from './dataSet';

// The ceiling on calls (D55) beside Search. MEASURED on a live page at 667 by 375, Dec 12, 2026, 3:57 PM MT: a first
// visit, one search and two places picked made 90 calls in 41 s, every one answered 200; 90 is the ceiling for one
// place, so the weather service was left alone for 60 seconds and the place just picked stood under "Forecast
// unavailable", first with "No weather for this place right now. Trying again." and then over its whole weather.
// Held here: Search's rows are counted by themselves, and a place asked in the last minute counts as a place.

const config = loadConfig();
const at = (address: string) => parseAddress(address, config);
const RECORDED_AT = Date.parse('2026-12-05T06:39:00Z');
const manifest = JSON.parse(readFileSync(join(RECORDED, 'manifest.json'), 'utf8')) as { files: { path: string; address: string }[]; places: { id: string; name: string; state: string; latitude: number; longitude: number }[] };
const byAddress = new Map(manifest.files.map((f) => [f.address, f.path]));
const denver = manifest.places.find((p) => p.id === 'denver-co')!;
const repo = (address: string) => fromDisk(join(__dirname, '..', address));
const list = () => fromDisk(join(__dirname, '..', 'data', 'places', 'places.json'));
const turns = async (): Promise<void> => {
  for (let round = 0; round < 4; round += 1) {
    for (let i = 0; i < 200; i += 1) await Promise.resolve();
    await new Promise<void>((done) => setTimeout(done, 0));
  }
};
const home = at('/');
const seattle = at('/?place=seattle-wa');

/** A Live page with Denver's weather standing. Every call that reaches the weather service is in `calls`; a place the recorded day does not hold answers nothing. */
async function page(options: { ceiling?: (host: string, places: number) => number; rowCeiling?: (host: string) => number } = {}) {
  const calls: string[] = [];
  const outside = async (asked: string): Promise<unknown | null> => {
    calls.push(asked);
    // The place list gives a town a point a few hundred feet from the recorded day's: the same reply answers it.
    const point = /\/points\/(-?[\d.]+),(-?[\d.]+)$/.exec(asked);
    const near = point === null ? undefined : manifest.places.find((place) => Math.abs(place.latitude - Number(point[1])) < 0.2 && Math.abs(place.longitude - Number(point[2])) < 0.2);
    const file = byAddress.get(asked) ?? (near === undefined ? undefined : `points/${near.id}.json`);
    return file === undefined ? null : JSON.parse(readFileSync(join(RECORDED, file), 'utf8'));
  };
  const source = createSource(config, home, { outside, wait: () => Promise.resolve(), firstPlace: denver, sameOrigin: repo, places: list, ...options });
  source.values(home, RECORDED_AT);
  await source.load(home, RECORDED_AT);
  await turns();
  expect(source.values(home, RECORDED_AT).get('now.temp')?.text).toBe('36°');
  // The page asks again each frame, as here: the place list and the rows come over a few turns.
  const glance = async (address: typeof home, ms: number) => {
    for (let frame = 0; frame < 3; frame += 1) {
      source.values(address, ms);
      await turns();
    }
    return source.values(address, ms);
  };
  const stopped = () => source.log().some((said) => said.includes('ceiling'));
  return { calls, source, glance, stopped };
}

describe("Live: Search's rows and the ceiling on calls", () => {
  it('the rows are counted by themselves: typing takes no call from the place picked next', async () => {
    const first = (await page()).calls.length;
    // The ceiling: the first visit, the place picked and its warnings, and no more.
    const p = await page({ ceiling: () => first + CALLS_A_PLACE + 3 });
    let ms = RECORDED_AT + 1000;
    for (const typed of ['se', 'sea', 'po', 'bo', 'at']) await p.glance(at(`/?q=${typed}#/search`), (ms += 1000));
    const rows = p.calls.length - first;
    // More than the room the ceiling leaves: counted with the page's, these calls met it (SEEN in this test's first form).
    expect(rows).toBeGreaterThan(CALLS_A_PLACE + 3);
    const picked = await p.glance(seattle, (ms += 1000));
    expect(picked.get('place.name')?.text).toBe('Seattle');
    expect(picked.get('now.temp')?.text).toBe('48°');
    expect(picked.count('hour')).toBeGreaterThan(0);
    expect(picked.count('day')).toBe(7);
    expect(picked.state).toBeNull();
    expect(picked.down).toBeNull();
    expect(p.stopped()).toBe(false);
  });

  it('past their own ceiling the rows are left alone, and the place picked next is still asked whole', async () => {
    const before = await page();
    const first = before.calls.length;
    await before.glance(at('/?q=se#/search'), RECORDED_AT + 2000);
    const free = before.calls.length - first;
    const p = await page({ rowCeiling: () => 4 });
    const search = await p.glance(at('/?q=se#/search'), RECORDED_AT + 2000);
    // Four calls of the rows went out and no more; the same text asked more than that with no ceiling in its way.
    expect(free).toBeGreaterThan(4);
    expect(p.calls.length - first).toBe(4);
    // The page says nothing of it: its rows stand, and the source is not down.
    expect(search.count('result')).toBeGreaterThan(0);
    expect(search.state).toBeNull();
    expect(search.down).toBeNull();
    expect(p.stopped()).toBe(false);
    const picked = await p.glance(seattle, RECORDED_AT + 3000);
    expect(picked.get('now.temp')?.text).toBe('48°');
    expect(picked.count('hour')).toBeGreaterThan(0);
    expect(picked.state).toBeNull();
    expect(picked.down).toBeNull();
  });

  it("the rows' ceiling is what Search can lawfully ask in a minute, times two: 216 calls", () => {
    expect(ROW_CEILING).toBe(216);
  });
});

describe('Live: places picked one after another and the ceiling on calls', () => {
  it('a place asked in the last minute counts as a place: five places in a minute do not meet the ceiling', async () => {
    const first = (await page()).calls.length;
    // Room for one visit of each place the minute asks for, and no more. For one place alone this is met by the second.
    const p = await page({ ceiling: (_host, places) => (first + 1) * places });
    let ms = RECORDED_AT + 1000;
    for (const [id, name] of [['seattle-wa', 'Seattle'], ['atlanta-ga', 'Atlanta'], ['new-york-ny', 'New York'], ['nampa-id', 'Nampa']] as const) {
      const picked = await p.glance(at(`/?place=${id}`), (ms += 1000));
      expect(picked.get('place.name')?.text).toBe(name);
      expect(picked.get('now.temp')).toBeDefined();
      expect(picked.count('hour')).toBeGreaterThan(0);
      expect(picked.count('day')).toBe(7);
      expect(picked.state).toBeNull();
      expect(picked.down).toBeNull();
    }
    // More calls than one place's ceiling, all inside one minute, and the weather service was never left alone.
    expect(p.calls.length).toBeGreaterThan(4 * CALLS_A_PLACE);
    expect(p.stopped()).toBe(false);
  });

  it('one place asked over and over still meets the ceiling: the count is of places, not of asks', async () => {
    const first = (await page()).calls.length;
    const p = await page({ ceiling: (_host, places) => (first + 1) * places });
    let ms = RECORDED_AT + 1000;
    // Seattle, then Denver again, then Seattle again: two places, whatever the number of picks.
    for (const address of [seattle, home, seattle, home, seattle, home, seattle]) await p.glance(address, (ms += 1000));
    expect(p.calls.length).toBeLessThanOrEqual((first + 1) * 2);
  });

  it('a minute on, the places left are counted no more: the ceiling is one place\'s again', async () => {
    const p = await page({});
    let ms = RECORDED_AT + 1000;
    for (const id of ['reno-nv', 'boise-id']) await p.glance(at(`/?place=${id}`), (ms += 1000));
    const picked = await p.glance(seattle, (ms += 1000));
    expect(picked.state).toBeNull();
    // Two minutes on Seattle alone is asked, round after round: nothing is refused, and nothing of the places left is asked.
    const before = p.calls.length;
    const later = await p.glance(seattle, ms + 20 * 60 * 1000);
    expect(later.get('now.temp')).toBeDefined();
    expect(p.calls.slice(before).some((asked) => asked.includes('/points/39.5') || asked.includes('/points/43.'))).toBe(false);
    expect(p.stopped()).toBe(false);
  });
});
