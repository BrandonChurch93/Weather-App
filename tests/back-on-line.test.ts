import { describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { loadConfig } from '../src/core/config';
import { parseAddress } from '../src/app/address';
import { createSource } from '../src/data/source';
import { courteous, RETRY_WAITS_MS } from '../src/data/load';
import { RECORDED } from './dataSet';

// 12.1: when the connection is back the set is asked for again at once. MEASURED on a live page, Dec 12, 2026, 4:46 PM
// MT: a round had begun with no connection, its calls had failed and stood in the 30 second wait before their last try
// (2.4); the browser said the connection was back at +0.03 s, the weather service was first asked at about +31 s, and
// until then the page said "No connection". A wait between two tries now ends when the connection returns.

const config = loadConfig();
const address = parseAddress('/', config);
const RECORDED_AT = Date.parse('2026-12-05T06:39:00Z');
const manifest = JSON.parse(readFileSync(join(RECORDED, 'manifest.json'), 'utf8')) as { files: { path: string; address: string }[]; places: { id: string; name: string; state: string; latitude: number; longitude: number }[] };
const byAddress = new Map(manifest.files.map((f) => [f.address, f.path]));
const denver = manifest.places.filter((p) => p.id === 'denver-co');
const turns = async (): Promise<void> => {
  for (let i = 0; i < 300; i += 1) await Promise.resolve();
};
const MINUTE = 60 * 1000;

/** A Live page of one place. The waits between two tries of a call never end by themselves here: only the connection's return ends them. */
function page(most: number | null = 1000) {
  const line = { said: true };
  const called: string[] = [];
  /** The calls made with the connection there: the ones the ceiling counts. */
  const counted: string[] = [];
  const waits: number[] = [];
  const outside = async (asked: string): Promise<unknown | null> => {
    called.push(asked);
    if (!line.said) return null;
    counted.push(asked);
    const file = byAddress.get(asked);
    return file ? JSON.parse(readFileSync(join(RECORDED, file), 'utf8')) : null;
  };
  const wait = (ms: number): Promise<void> => (RETRY_WAITS_MS.includes(ms) ? (waits.push(ms), new Promise<void>(() => undefined)) : Promise.resolve());
  const source = createSource(config, address, { outside, wait, livePlaces: denver, ...(most === null ? {} : { ceiling: () => most }), online: () => line.said });
  const glance = async (ms: number) => {
    source.values(address, ms);
    await turns();
    return source.values(address, ms);
  };
  return { line, called, counted, waits, source, glance };
}

describe('Live, the connection back while calls wait for their next try', () => {
  it('the calls that failed are tried again at once, and "No connection" falls with their answers', async () => {
    const p = page();
    p.source.values(address, RECORDED_AT);
    await p.source.load(address, RECORDED_AT);
    await turns();
    expect(p.source.values(address, RECORDED_AT).get('now.temp')?.text).toBe('36°');
    const first = p.called.length;

    // The connection goes; the set falls due and every call of its round fails and waits for its second try.
    p.line.said = false;
    const cut = await p.glance(RECORDED_AT + 5 * MINUTE + 1000);
    expect(cut.state).toBe('offline');
    expect(cut.get('now.temp')?.text).toBe('36°');
    const failed = p.called.length - first;
    expect(failed).toBeGreaterThan(0);
    expect(p.waits.length).toBeGreaterThan(0);
    // Still no connection two seconds on: nothing more is asked, the waits stand.
    await p.glance(RECORDED_AT + 5 * MINUTE + 3000);
    expect(p.called.length - first).toBe(failed);

    // The connection is back three seconds into the wait: no wait ends by itself in this test, and yet the calls go out.
    p.line.said = true;
    const back = await p.glance(RECORDED_AT + 5 * MINUTE + 4000);
    expect(p.called.length - first).toBeGreaterThan(failed);
    expect(back.state).toBeNull();
    expect(back.down).toBeNull();
    expect(back.get('now.temp')?.text).toBe('36°');
  });

  it('a connection that goes and comes: one return in 60 seconds is answered at once, the rest start no round, and the ceiling is not met', async () => {
    // The app's own ceiling: 90 calls to the weather service in 60 seconds for one place.
    const p = page(null);
    p.source.values(address, RECORDED_AT);
    await p.source.load(address, RECORDED_AT);
    await turns();
    const round = p.counted.length;
    expect(round).toBe(14);
    const hourly = (list: readonly string[]): number => list.filter((asked) => asked.endsWith('/forecast/hourly')).length;
    expect(hourly(p.counted)).toBe(1);

    // Five minutes on the connection goes and comes ten times, a second apart.
    let ms = RECORDED_AT + 5 * MINUTE;
    for (let flap = 0; flap < 10; flap += 1) {
      p.line.said = false;
      await p.glance((ms += 500));
      p.line.said = true;
      const seen = await p.glance((ms += 500));
      expect(seen.get('now.temp')?.text).toBe('36°');
    }
    // The first return woke the round that was waiting, and one round was begun after it: two rounds at the most, not ten.
    expect(hourly(p.counted) - 1).toBeGreaterThanOrEqual(1);
    expect(hourly(p.counted) - 1).toBeLessThanOrEqual(2);
    expect(p.counted.length - round).toBeLessThanOrEqual(2 * round + 2);
    expect(p.source.log().some((said) => said.includes('ceiling'))).toBe(false);
    const after = await p.glance((ms += 500));
    expect(after.state).toBeNull();
    expect(after.get('now.temp')?.text).toBe('36°');
  });

  it('with the connection there all along a failed call still waits its 5 seconds: nothing is tried early', async () => {
    let asked = 0;
    let end: (() => void) | null = null;
    const ask = courteous(async () => ((asked += 1), asked < 2 ? null : { ok: true }), () => new Promise<void>((go) => (end = go)), undefined, () => new Promise<void>(() => undefined));
    const reply = ask('https://api.weather.gov/points/39.7392,-104.9903');
    await turns();
    expect(asked).toBe(1);
    end!();
    expect(await reply).toEqual({ ok: true });
    expect(asked).toBe(2);
  });

  it('the wait of one call ends with the return and its next try is made then', async () => {
    let asked = 0;
    let back: () => void = () => undefined;
    const returned = new Promise<void>((go) => (back = go));
    const ask = courteous(async () => ((asked += 1), asked < 2 ? null : { ok: true }), () => new Promise<void>(() => undefined), undefined, () => returned);
    const reply = ask('https://api.weather.gov/points/39.7392,-104.9903');
    await turns();
    expect(asked).toBe(1);
    back();
    expect(await reply).toEqual({ ok: true });
    expect(asked).toBe(2);
  });
});
