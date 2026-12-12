import { describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { loadConfig } from '../src/core/config';
import { parseAddress } from '../src/app/address';
import { createSource } from '../src/data/source';
import { RECORDED } from './dataSet';

// 12.1: "The browser reports no connection" is `offline`. A call made then never leaves the device (the browser answers
// from its own cache or fails it): it is not counted against the ceiling on calls to a host (D55). And when the connection
// is back, "No connection" falls with the first call that answers, not when the whole round has answered. SEEN live,
// Dec 12, 2026, 12:53 PM MT: the connection back, six calls of the round failing at the weather service, their tries
// took 40 seconds, and for those 40 seconds the page said "No connection".

const config = loadConfig();
const address = parseAddress('/', config);
const RECORDED_AT = Date.parse('2026-12-05T06:39:00Z');
const manifest = JSON.parse(readFileSync(join(RECORDED, 'manifest.json'), 'utf8')) as { files: { path: string; address: string }[]; places: { id: string; name: string; state: string; latitude: number; longitude: number }[] };
const byAddress = new Map(manifest.files.map((f) => [f.address, f.path]));
const denver = manifest.places.filter((p) => p.id === 'denver-co');
const wait = async (): Promise<void> => undefined;
const turns = async (): Promise<void> => {
  for (let i = 0; i < 200; i += 1) await Promise.resolve();
};
const ALERTS = 'https://api.weather.gov/alerts/active?event=Severe%20Thunderstorm%20Warning,Tornado%20Warning';
/**
 * A Live page of one place whose reader counts its calls. `line.said` is the browser's word on its connection, and with
 * no connection a call fails. `line.alerts`: `held` keeps the warnings' call open until `release`, `fails` fails it.
 */
function page(most: number) {
  const line: { said: boolean; alerts: 'good' | 'held' | 'fails' } = { said: true, alerts: 'good' };
  const called: string[] = [];
  let open: (() => void) | null = null;
  const outside = async (asked: string): Promise<unknown | null> => {
    called.push(asked);
    if (!line.said) return null;
    if (asked === ALERTS && line.alerts === 'held') await new Promise<void>((done) => (open = done));
    if (asked === ALERTS && line.alerts !== 'good') return null;
    const file = byAddress.get(asked);
    return file ? JSON.parse(readFileSync(join(RECORDED, file), 'utf8')) : null;
  };
  const source = createSource(config, address, { outside, wait, livePlaces: denver, ceiling: () => most, online: () => line.said });
  const read = async (ms: number) => {
    source.values(address, ms);
    await source.load(address, ms);
    await turns();
    return source.values(address, ms);
  };
  /** A read that does not wait for the round it begins. */
  const glance = async (ms: number) => {
    source.values(address, ms);
    await turns();
    return source.values(address, ms);
  };
  const release = (): void => {
    line.alerts = 'fails';
    open?.();
  };
  return { line, called, source, read, glance, release };
}

const MINUTE = 60 * 1000;

describe('Live with the browser saying there is no connection', () => {
  it('a round begun then is `offline`, and its calls are not counted: the round after the connection is back passes whole', async () => {
    // A full round of one place is 14 calls, and the ceiling here is one round a minute.
    const p = page(14);
    p.line.said = false;
    const cut = await p.read(RECORDED_AT);
    // With its first reply failed a place asks 6 calls, each tried three times: not one is counted.
    const failed = p.called.length;
    expect(failed).toBeGreaterThanOrEqual(6);
    expect(cut.state).toBe('offline');
    p.line.said = true;
    const back = await p.read(RECORDED_AT + 40 * 1000);
    expect(p.called.length).toBe(failed + 14);
    expect(back.state).toBeNull();
    expect(back.down).toBeNull();
    expect(back.get('now.temp')?.text).toBe('36°');
    expect(p.source.log().some((said) => said.includes('ceiling'))).toBe(false);
  });

  it('with the connection there the calls are counted, as before: a ceiling under one round is met', async () => {
    const p = page(13);
    await p.read(RECORDED_AT);
    expect(p.called.length).toBe(13);
    expect(p.source.log().some((said) => said.includes('ceiling'))).toBe(true);
  });
});

describe('Live, the connection back', () => {
  it('"No connection" falls with the first call that answers, while a call of the round is still out', async () => {
    const p = page(1000);
    expect((await p.read(RECORDED_AT)).get('now.temp')?.text).toBe('36°');
    p.line.said = false;
    // The warnings fall due and fail; then the set falls due and fails whole.
    await p.glance(RECORDED_AT + MINUTE + 1000);
    const cut = await p.read(RECORDED_AT + 5 * MINUTE);
    expect(cut.state).toBe('offline');
    expect(cut.get('now.temp')?.text).toBe('36°');
    p.line.said = true;
    p.line.alerts = 'held';
    const back = await p.glance(RECORDED_AT + 5 * MINUTE + 20 * 1000);
    // The round is not whole: the warnings' call is out. The weather stands with no note at all.
    expect(back.state).toBeNull();
    expect(back.down).toBeNull();
    expect(back.get('now.temp')?.text).toBe('36°');
    // The warnings' call fails for good: the round is whole, and the page says what it now knows.
    p.release();
    const whole = await p.read(RECORDED_AT + 5 * MINUTE + 21 * 1000);
    expect(whole.state).toBe('source-down');
    expect(whole.down).toBe('warnings');
  });
});
