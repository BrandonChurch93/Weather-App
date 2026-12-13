import { describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { loadConfig } from '../src/core/config';
import { parseAddress } from '../src/app/address';
import { createSource } from '../src/data/source';
import { path, withHeldReplies, withLatestSeen } from '../src/data/load';
import { RECORDED } from './dataSet';

// 12.2: "The newest good reply for each address is kept ... It is shown only under the limits of 12.1."
// A later round of Live in which the weather service fails while another call answers is not `offline`, and it
// put its empty replies in the place of the set on screen. The round before now stands in for the calls that failed.

const config = loadConfig();
const at = (address: string) => parseAddress(address, config);
const RECORDED_AT = Date.parse('2026-12-05T06:39:00Z');
const MINUTE = 60 * 1000;
const HOUR = 60 * MINUTE;
const manifest = JSON.parse(readFileSync(join(RECORDED, 'manifest.json'), 'utf8')) as { files: { path: string; address: string }[]; places: { id: string; name: string; state: string; latitude: number; longitude: number }[] };
const byAddress = new Map(manifest.files.map((f) => [f.address, f.path]));
const denver = manifest.places.filter((p) => p.id === 'denver-co');
const reader = (fails: (address: string) => boolean) => async (address: string): Promise<unknown | null> => {
  const file = byAddress.get(address);
  return file && !fails(address) ? JSON.parse(readFileSync(join(RECORDED, file), 'utf8')) : null;
};
const wait = async (): Promise<void> => undefined;
const address = at('/');
const alerts = (a: string) => a.includes('/alerts/');

describe('a later round of Live whose calls fail keeps the replies of the round before', () => {
  it('the weather service fails for the place while the warnings answer: the reading, the hours and the week stay', async () => {
    let failing = false;
    const source = createSource(config, address, { outside: reader((a) => failing && !alerts(a)), wait, livePlaces: denver });
    await source.load(address, RECORDED_AT);
    const before = source.values(address, RECORDED_AT);
    expect(before.get('now.temp')?.text).toBe('36°');
    const high = before.get('day[1].high')?.text;
    const hour = before.get('hour[1].temp')?.text;
    expect(high).toBeDefined();
    expect(hour).toBeDefined();
    failing = true;
    const later = RECORDED_AT + 6 * MINUTE;
    await source.load(address, later);
    const v = source.values(address, later);
    expect(v.state).not.toBe('offline');
    expect(v.state).not.toBe('source-down');
    expect(v.get('now.temp')?.text).toBe('36°');
    expect(v.get('day[1].high')?.text).toBe(high);
    expect(v.get('hour[1].temp')?.text).toBe(hour);
    expect(source.log().join('\n')).toContain('the replies of the round before stand in (12.2)');
  });
  it('the forecast alone fails in a later round: no "Forecast unavailable" while the one held is young', async () => {
    let failing = false;
    const source = createSource(config, address, { outside: reader((a) => failing && a.includes('/gridpoints/') && !a.endsWith('/stations')), wait, livePlaces: denver });
    await source.load(address, RECORDED_AT);
    failing = true;
    const later = RECORDED_AT + 6 * MINUTE;
    await source.load(address, later);
    const v = source.values(address, later);
    expect(v.state).toBeNull();
    expect(v.get('day[1].high')).toBeDefined();
  });
  it('a first round has nothing to stand in: the forecast failing is `source-down` as before', async () => {
    const source = createSource(config, address, { outside: reader((a) => a.includes('/gridpoints/') && !a.endsWith('/stations')), wait, livePlaces: denver });
    await source.load(address, RECORDED_AT);
    const v = source.values(address, RECORDED_AT);
    expect(v.state).toBe('source-down');
    expect(v.down).toBe('forecast');
  });
  it('never the warnings: ALERTS failing in a later round is `source-down` about warnings', async () => {
    let failing = false;
    const source = createSource(config, address, { outside: reader((a) => failing && alerts(a)), wait, livePlaces: denver });
    await source.load(address, RECORDED_AT);
    expect(source.values(address, RECORDED_AT).state).toBeNull();
    failing = true;
    const later = RECORDED_AT + 6 * MINUTE;
    await source.load(address, later);
    const v = source.values(address, later);
    expect(v.state).toBe('source-down');
    expect(v.down).toBe('warnings');
    expect(v.get('now.temp')?.text).toBe('36°');
  });
  it('the limits of 12.1 still hold: a held reading turns `stale` with its time, and is gone at 12 hours', async () => {
    let failing = false;
    const source = createSource(config, address, { outside: reader((a) => failing && !alerts(a)), wait, livePlaces: denver });
    await source.load(address, RECORDED_AT);
    failing = true;
    const stale = RECORDED_AT + 3 * HOUR;
    await source.load(address, stale);
    const v = source.values(address, stale);
    expect(v.state).toBe('stale');
    expect(v.updated?.('reading')?.text).toMatch(/^\d{1,2}:\d{2} [AP]M$/);
    expect(v.get('now.temp')?.text).toBe('36°');
    const gone = RECORDED_AT + 13 * HOUR;
    await source.load(address, gone);
    const old = source.values(address, gone);
    expect(old.get('now.temp')?.text).not.toBe('36°');
  });
});

describe('withHeldReplies', () => {
  const held = { manifest: {}, files: { [path.obs('KBJC')]: { a: 1 }, [path.obsList('KBJC')]: { b: 1 }, [path.hourly('denver-co')]: { c: 1 }, [path.forecast('denver-co')]: { d: 1 }, [path.grid('denver-co')]: { e: 1 }, [path.alerts]: { f: 1 }, [path.storms]: { g: 1 }, [path.aurora]: { h: 1 }, [path.point('denver-co')]: { i: 1 }, [path.stations('denver-co')]: { j: 1 } } };
  const place = [path.forecast('denver-co'), path.grid('denver-co'), path.hourly('denver-co'), path.obs('KBJC'), path.obsList('KBJC'), path.point('denver-co'), path.stations('denver-co')].sort();
  it('takes a place\'s files for the calls that failed, and names them; never the warnings or the data repo\'s', () => {
    const fresh = { manifest: {}, files: Object.fromEntries(Object.keys(held.files).map((file) => [file, null])) as Record<string, unknown> };
    expect(withHeldReplies(fresh, held).sort()).toEqual(place);
    expect(fresh.files[path.obs('KBJC')]).toEqual({ a: 1 });
    expect(fresh.files[path.alerts]).toBeNull();
    expect(fresh.files[path.storms]).toBeNull();
    expect(fresh.files[path.aurora]).toBeNull();
  });
  it('takes the files a round never asked for because the place\'s POINT failed first', () => {
    const fresh = { manifest: {}, files: { [path.point('denver-co')]: null, [path.alerts]: { f: 2 } } as Record<string, unknown> };
    expect(withHeldReplies(fresh, held).sort()).toEqual(place);
    expect(fresh.files[path.alerts]).toEqual({ f: 2 });
  });
  it('leaves a reply that landed, and a round with nothing before', () => {
    const fresh = { manifest: {}, files: { [path.obs('KBJC')]: { a: 2 }, [path.hourly('denver-co')]: null } as Record<string, unknown> };
    expect(withHeldReplies(fresh, held)).toContain(path.hourly('denver-co'));
    expect(fresh.files[path.obs('KBJC')]).toEqual({ a: 2 });
    const alone = { manifest: {}, files: { [path.hourly('denver-co')]: null } as Record<string, unknown> };
    expect(withHeldReplies(alone, null)).toEqual([]);
    expect(withHeldReplies(alone, { manifest: {}, files: { [path.hourly('denver-co')]: null } })).toEqual([]);
    expect(alone.files[path.hourly('denver-co')]).toBeNull();
  });
});

describe('withLatestSeen (row 564)', () => {
  const NOW = Date.parse('2026-12-13T12:55:00Z');
  const record = (minutesOld: number, temp: number | null) => ({ properties: { timestamp: new Date(NOW - minutesOld * 60000).toISOString(), temperature: { value: temp } } });
  const set = (files: Record<string, unknown>) => ({ manifest: {}, files });
  const seenOf = (raw: { files: Record<string, unknown> }) => (raw.files[path.obsSeen('PHNL')] as { features: unknown[] } | undefined)?.features;
  it('keeps the latest record of the round before beside a new one, and nothing when the record is the same or there was no round before', () => {
    const fresh = set({ [path.obs('PHNL')]: record(1, null) });
    expect(withLatestSeen(fresh, set({ [path.obs('PHNL')]: record(61, 22) }), NOW)).toBe(1);
    expect(seenOf(fresh)).toEqual([record(61, 22)]);
    const same = set({ [path.obs('PHNL')]: record(61, 22) });
    expect(withLatestSeen(same, set({ [path.obs('PHNL')]: record(61, 22) }), NOW)).toBe(0);
    expect(seenOf(same)).toBeUndefined();
    const alone = set({ [path.obs('PHNL')]: record(1, null) });
    expect(withLatestSeen(alone, null, NOW)).toBe(0);
    expect(seenOf(alone)).toBeUndefined();
  });
  it('carries the records on from round to round, each once, and lets one go when it is 90 minutes old', () => {
    const second = set({ [path.obs('PHNL')]: record(1, null) });
    withLatestSeen(second, set({ [path.obs('PHNL')]: record(61, 22) }), NOW);
    const third = set({ [path.obs('PHNL')]: record(1, null) });
    expect(withLatestSeen(third, second, NOW)).toBe(1);
    expect(seenOf(third)).toEqual([record(61, 22)]);
    const later = NOW + 29 * 60000;
    const fourth = set({ [path.obs('PHNL')]: record(-28, null) });
    expect(withLatestSeen(fourth, third, later)).toBe(1);
    expect(seenOf(fourth)).toEqual([record(1, null)]);
  });
  it('touches no other file, and a failed latest held over from the round before is not kept twice', () => {
    const before = set({ [path.obs('PHNL')]: record(61, 22), [path.obsList('PHNL')]: { features: [record(61, 22)] }, [path.hourly('honolulu-hi')]: { c: 1 } });
    const fresh = set({ [path.obs('PHNL')]: null, [path.obsList('PHNL')]: null, [path.hourly('honolulu-hi')]: { c: 2 } });
    withHeldReplies(fresh, before);
    expect(withLatestSeen(fresh, before, NOW)).toBe(0);
    expect(Object.keys(fresh.files).sort()).toEqual(Object.keys(before.files).sort());
  });
});

