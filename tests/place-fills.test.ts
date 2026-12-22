import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { parseAddress } from '../src/app/address';
import { loadConfig } from '../src/core/config';
import { createSource } from '../src/data/source';
import { RECORDED, fromDisk } from './dataSet';

// A place picked in Search on a Live page. SEEN Dec 12, 2026 (this test's first form, and a live page): the place stood as
// its name over an empty page that said "Forecast unavailable" until the last of its 14 calls had ended. Held here: its
// replies are shown as they land, nothing is called down while a call of it is out, and what fails for good is then said.

const config = loadConfig();
const at = (address: string) => parseAddress(address, config);
const RECORDED_AT = Date.parse('2026-12-05T06:39:00Z');
const manifest = JSON.parse(readFileSync(join(RECORDED, 'manifest.json'), 'utf8')) as { files: { path: string; address: string }[]; places: { id: string; name: string; state: string; latitude: number; longitude: number }[] };
const byAddress = new Map(manifest.files.map((f) => [f.address, f.path]));
const denver = manifest.places.find((p) => p.id === 'denver-co')!;
const seattlePlace = manifest.places.find((p) => p.id === 'seattle-wa')!;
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
const ALERTS = 'https://api.weather.gov/alerts/active?event=Severe%20Thunderstorm%20Warning,Tornado%20Warning';

/**
 * A Live page with Denver's weather standing. `gate.holds` keeps open each call whose file it names until `open`;
 * `gate.fails` fails them; `gate.said` is the browser's word on its connection (with none, every call fails);
 * `gate.wait` keeps the 2.0 s hold of the readings from ending until `open`.
 */
async function page(visitor = false) {
  const gate: { holds: ((file: string, asked: string) => boolean) | null; fails: ((file: string) => boolean) | null; said: boolean; wait: boolean } = { holds: null, fails: null, said: true, wait: false };
  const opens: (() => void)[] = [];
  const calls: string[] = [];
  const outside = async (asked: string): Promise<unknown | null> => {
    calls.push(asked);
    if (!gate.said) return null;
    // The place list gives Seattle a point a few hundred feet from the recorded day's: the same reply answers it.
    const file = byAddress.get(asked) ?? (asked.includes('/points/47.') ? 'points/seattle-wa.json' : undefined);
    if (file === undefined) return null;
    if (gate.holds?.(file, asked)) await new Promise<void>((done) => opens.push(done));
    if (gate.fails?.(file)) return null;
    return JSON.parse(readFileSync(join(RECORDED, file), 'utf8'));
  };
  const wait = (ms: number): Promise<void> => (gate.wait && ms === 2000 ? new Promise<void>((done) => opens.push(done)) : Promise.resolve());
  const initial = visitor ? at('/?place=denver-co') : home;
  const source = createSource(config, initial, { outside, wait, firstPlace: denver, sameOrigin: repo, places: list, visitor, ...(visitor ? { livePlaces: [denver] } : {}), online: () => gate.said });
  source.values(initial, RECORDED_AT);
  await source.load(initial, RECORDED_AT);
  await turns();
  expect(source.values(initial, RECORDED_AT).get('now.temp')?.text).toBe('36°');
  // The place list is read off the disk at the first ask for a place it must name: the page asks again each frame, as here.
  const glance = async (address: typeof home, ms: number) => {
    for (let frame = 0; frame < 3; frame += 1) {
      source.values(address, ms);
      await turns();
    }
    return source.values(address, ms);
  };
  const open = async (): Promise<void> => {
    gate.holds = null;
    gate.wait = false;
    for (let i = 0; i < 8; i += 1) {
      opens.splice(0).forEach((go) => go());
      await turns();
    }
  };
  return { gate, calls, source, glance, open };
}

describe('Live: a place picked in Search', () => {
  it('shows what has landed while one of its calls is out, with nothing called down', async () => {
    const p = await page();
    p.gate.holds = (file) => file === 'hourly/seattle-wa.json';
    const part = await p.glance(seattle, RECORDED_AT + 1000);
    expect(part.get('place.name')?.text).toBe('Seattle');
    expect(part.get('now.temp')?.text).toBe('48°');
    expect(part.count('day')).toBe(7);
    expect(part.count('hour')).toBe(0);
    expect(part.state).toBeNull();
    expect(part.down).toBeNull();
    await p.open();
    const whole = p.source.values(seattle, RECORDED_AT + 2000);
    expect(whole.count('hour')).toBeGreaterThan(0);
    expect(whole.state).toBeNull();
    expect(whole.down).toBeNull();
  });

  it('says it is reading, not that the forecast is down, before the first reply', async () => {
    const p = await page();
    p.gate.holds = (file) => file === 'points/seattle-wa.json';
    const bare = await p.glance(seattle, RECORDED_AT + 1000);
    expect(bare.get('place.name')?.text).toBe('Seattle');
    expect(bare.get('now.temp')).toBeUndefined();
    expect(bare.state).toBe('loading');
    expect(bare.down).toBeNull();
    await p.open();
    expect(p.source.values(seattle, RECORDED_AT + 2000).get('now.temp')?.text).toBe('48°');
  });

  it('keeps a visitor’s observation visible without claiming the pending forecasts failed', async () => {
    const p = await page(true);
    p.source.selectPlace(seattlePlace);
    p.gate.holds = (file) => file === 'hourly/seattle-wa.json' || file === 'forecast/seattle-wa.json';
    const part = await p.glance(seattle, RECORDED_AT + 1000);
    expect(part.get('now.temp')?.text).toBe('48°');
    expect(part.down).toBeNull();
    await p.open();
    const ended = p.source.values(seattle, RECORDED_AT + 2000);
    expect(ended.down).toBeNull();
  });

  it.each(['hourly', 'forecast'])('keeps the visitor reading while only %s is pending', async (product) => {
    const p = await page(true);
    p.source.selectPlace(seattlePlace);
    p.gate.holds = (file) => file === `${product}/seattle-wa.json`;
    const part = await p.glance(seattle, RECORDED_AT + 1000);
    expect(part.get('now.temp')?.text).toBe('48°');
    expect(part.down).toBeNull();
    await p.open();
    const ended = p.source.values(seattle, RECORDED_AT + 2000);
    expect(ended.get('now.temp')?.text).toBe('48°');
    expect(ended.down).toBeNull();
  });

  it('reports a real visitor outage when both pending forecast calls fail', async () => {
    const p = await page(true);
    p.source.selectPlace(seattlePlace);
    p.gate.holds = (file) => file === 'hourly/seattle-wa.json' || file === 'forecast/seattle-wa.json';
    p.gate.fails = file => file === 'hourly/seattle-wa.json' || file === 'forecast/seattle-wa.json';
    const part = await p.glance(seattle, RECORDED_AT + 1000);
    expect(part.get('now.temp')?.text).toBe('48°');
    expect(part.down).toBeNull();
    await p.open();
    const ended = p.source.values(seattle, RECORDED_AT + 2000);
    expect(ended.down).toBe('forecast');
  });

  it('a call of it that fails for good is said when its calls have ended, and not before', async () => {
    const p = await page();
    p.gate.fails = (file) => file === 'hourly/seattle-wa.json';
    p.gate.holds = (file) => file === 'grid/seattle-wa.json';
    const part = await p.glance(seattle, RECORDED_AT + 1000);
    expect(part.get('now.temp')?.text).toBe('48°');
    expect(part.down).toBeNull();
    await p.open();
    const ended = p.source.values(seattle, RECORDED_AT + 2000);
    expect(ended.get('now.temp')?.text).toBe('48°');
    expect(ended.state).toBe('source-down');
    expect(ended.down).toBe('forecast');
  });

  it('its readings wait up to 2.0 s for a station still out, then show what the others say', async () => {
    const p = await page();
    p.gate.wait = true;
    let held: string | null = null;
    p.gate.holds = (file, asked) => {
      if (!file.startsWith('obs/') || p.calls.length <= 14) return false;
      held ??= asked;
      return asked === held;
    };
    const waiting = await p.glance(seattle, RECORDED_AT + 1000);
    expect(held).not.toBeNull();
    expect(waiting.get('now.temp')).toBeUndefined();
    expect(waiting.count('day')).toBe(7);
    expect(waiting.state).toBe('loading');
    expect(waiting.down).toBeNull();
    await p.open();
    const whole = p.source.values(seattle, RECORDED_AT + 3000);
    expect(whole.get('now.temp')?.text).toBe('48°');
    expect(whole.state).toBeNull();
  });
});

describe('Live: a place picked while there was no connection', () => {
  it('fills in as its replies land once the connection is back, while a call of the round is still out', async () => {
    const p = await page();
    p.gate.said = false;
    const cut = await p.glance(seattle, RECORDED_AT + 1000);
    expect(cut.state).toBe('offline');
    expect(cut.get('now.temp')).toBeUndefined();
    p.gate.said = true;
    p.gate.holds = (_file, asked) => asked === ALERTS;
    const back = await p.glance(seattle, RECORDED_AT + 40 * 1000);
    expect(back.get('now.temp')?.text).toBe('48°');
    expect(back.count('day')).toBe(7);
    expect(back.state).toBeNull();
    expect(back.down).toBeNull();
    await p.open();
    const whole = p.source.values(seattle, RECORDED_AT + 41 * 1000);
    expect(whole.get('now.temp')?.text).toBe('48°');
    expect(whole.state).toBeNull();
  });
});
