// NO PAGE READS TWO PLACES. The device's own place is one id wherever the device stands, and its replies are kept and
// held over by that id (src/data/load.ts, `withHeldReplies`, `deviceSeed`). Each wrong of this kind found on
// Dec 18, 2026 was a page that set values of two places side by side: Denver's name over Seattle's hours (4:08 AM MT),
// Seattle's name with Colorado for its state (6:57 AM), Seattle's weather under the sun of Denver's position
// (9:23 AM, and 9:45 AM in a round with a connection). Each has its own test in tests/data-held-of-its-address.test.ts.
// Held here, for every pair of the eight kinds of call the app makes for a place (36 pairs, a kind with itself being
// that kind alone): a visit near Seattle, a visit 20 minutes on at Denver in which the pair fails, and a visit after
// with no connection. Every value the page reads is set beside the same value of a visit only near Seattle and of a
// visit only at Denver, at the same minute. In no visit does one page hold a value only Seattle's and a value only
// Denver's. MEASURED Dec 18, 2026, 9:54 AM to 9:58 AM MT on e7beb9525, with the launch's POINT call answering and
// failing, and the third visit with no connection, at Denver and back near Seattle: 648 visits, none mixed.
// What this does not hold: which of the two places a page shows, and whether it says the place is the device's own.
// And what the rule above must not cost (the fault of Dec 12, 2026 that `withHeldReplies` was written for): a device
// some yards on, in the same grid cell, with any one kind of call failing, the three calls of the forecast failing
// together, or every call failing, reads every value the visit before gave it, and the same again with no connection
// after. MEASURED Dec 18, 2026, 10:03 AM MT on e7beb9525 for all 36 pairs, the launch's POINT answering and failing:
// 144 visits, no value gone, none changed but the place's own position (it stands where the visit before stood).
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { parseAddress } from '../src/app/address';
import { loadConfig } from '../src/core/config';
import { pointAddress, type DeviceReply, type Kept, type ReplyStore } from '../src/data/load';
import { createSource } from '../src/data/source';
import { RECORDED, fromDisk } from './dataSet';

const manifest = JSON.parse(readFileSync(join(RECORDED, 'manifest.json'), 'utf8')) as { files: { path: string; address: string }[]; places: { id: string; name: string; state: string; latitude: number; longitude: number }[] };
const fileOf = new Map(manifest.files.map((f) => [f.address, f.path]));
const read = (address: string): unknown | null => {
  const file = fileOf.get(address);
  return file ? (JSON.parse(readFileSync(join(RECORDED, file), 'utf8')) as unknown) : null;
};
const town = (id: string) => manifest.places.find((p) => p.id === id)!;
const SEATTLE_POINT = pointAddress(town('seattle-wa').latitude, town('seattle-wa').longitude);
const DENVER_POINT = pointAddress(town('denver-co').latitude, town('denver-co').longitude);
/** The device near Seattle, some yards on in the same grid cell, and at Denver. Neither town's own address. */
const P1: [number, number] = [47.61, -122.33];
const P1_ON: [number, number] = [47.6101, -122.3301];
const P2: [number, number] = [39.75, -104.99];
const at = (p: [number, number]): string => pointAddress(p[0], p[1]);
const NOW = Date.parse('2026-12-05T06:39:00Z');
const MINUTE = 60 * 1000;
/** Every value the page reads by name: the place, the readings, the sky, 8 days and 13 hours. */
const STATIC = 'air.cover air.rain air.snow air.visibility hum.comfort hum.dew hum.low_tonight hum.outlook hum.value hum.visibility moon.lit moon.next_full moon.outlook moon.phase now.condition now.feels now.icon now.kind now.note now.temp place.date place.elevation_m place.id place.is_current place.lat place.lon place.name place.state place.time pres.next6 pres.outlook pres.past3 pres.sea_level pres.trend pres.value sun.daylight sun.first_light sun.last_light sun.next sun.next_time sun.outlook sun.rise sun.set sun.until tonight.rain_ends tonight.summary wind.deg wind.dir wind.dir_fact wind.dir_words wind.gust wind.outlook wind.scale wind.speed'.split(' ');
const NAMES = [...STATIC];
for (let d = 0; d < 8; d += 1) for (const n of ['high', 'icon', 'low', 'name', 'pop']) NAMES.push(`day[${d}].${n}`);
for (let k = 0; k < 13; k += 1) for (const n of ['icon', 'label', 'pop', 'temp', 'hum', 'pres', 'wind']) NAMES.push(`hour[${k}].${n}`);
type Step = { p: [number, number]; point: string | null; how: 'all' | 'some' | 'none'; fails?: (file: string) => boolean; min: number };

describe('no page reads two places', () => {
  const config = loadConfig();
  const address = parseAddress('/?mode=live&place=here', config);
  const repo = (file: string) => fromDisk(join(__dirname, '..', file));
  const wait = async (): Promise<void> => undefined;
  const nampa = town('nampa-id');
  const run = async (steps: Step[]) => {
    const text = new Map<string, string>();
    const kept: Kept = { get: (key) => text.get(key) ?? null, set: (key, value) => void text.set(key, value), keys: () => [...text.keys()], remove: (key) => void text.delete(key) };
    const held: Record<string, DeviceReply> = {};
    const replies: ReplyStore = { all: async () => ({ ...held }), put: async (r) => void Object.assign(held, r), drop: async (f) => f.forEach((file) => delete held[file]) };
    const out: Record<string, string | null>[] = [];
    for (const step of steps) {
      const service = async (asked: string): Promise<unknown | null> => {
        const to = asked === at(P1) || asked === at(P1_ON) ? SEATTLE_POINT : asked === at(P2) ? DENVER_POINT : asked;
        if (step.how === 'none' || (step.how === 'some' && step.fails!(fileOf.get(to) ?? ''))) return null;
        return read(to);
      };
      const answer = async (): Promise<{ status: number; body: unknown | null }> => {
        if (step.point === null) throw new Error('no connection');
        return { status: 200, body: read(step.point) };
      };
      const now = NOW + step.min * MINUTE;
      const source = createSource(config, address, { outside: service, wait, kept, replies, firstPlace: nampa, sameOrigin: repo, position: async () => ({ latitude: step.p[0], longitude: step.p[1] }), answer });
      await source.load(address, now);
      const located = await source.locate(now);
      await source.load(address, now);
      for (let i = 0; i < 80; i += 1) await Promise.resolve();
      source.values(address, now);
      await source.load(address, now);
      await new Promise((done) => setTimeout(done, 20));
      const v = source.values(address, now);
      out.push({ located, state: v.state, ...Object.fromEntries(NAMES.map((name) => [name, v.get(name)?.text ?? null])) });
    }
    return out;
  };
  const KINDS: Record<string, RegExp> = { points: /^points\//, stations: /^stations\//, obslist: /^obslist\//, obs: /^obs\//, hourly: /^hourly\//, forecast: /^forecast\//, grid: /^grid\//, alerts: /^alerts/ };
  const kinds = Object.keys(KINDS);
  /** The names whose value is the one visit's and not the other's. */
  const onlyOf = (v: Record<string, string | null>, one: Record<string, string | null>, other: Record<string, string | null>): string[] => NAMES.filter((n) => (v[n] ?? null) !== null && v[n] === one[n] && v[n] !== other[n]);

  it('with any two kinds of call failing at Denver after a visit near Seattle, and with no connection after: no page holds a value only of the one beside a value only of the other', async () => {
    const [s0, s20, s25] = [await run([{ p: P1, point: SEATTLE_POINT, how: 'all', min: 0 }]), await run([{ p: P1, point: SEATTLE_POINT, how: 'all', min: 20 }]), await run([{ p: P1, point: SEATTLE_POINT, how: 'all', min: 25 }])].map((v) => v[0]!);
    const [d0, d20, d25] = [await run([{ p: P2, point: DENVER_POINT, how: 'all', min: 0 }]), await run([{ p: P2, point: DENVER_POINT, how: 'all', min: 20 }]), await run([{ p: P2, point: DENVER_POINT, how: 'all', min: 25 }])].map((v) => v[0]!);
    const beside = [[s0!, d0!], [s20!, d20!], [s25!, d25!]] as const;
    // The two visits differ in most of what a page reads, or the test below would hold nothing.
    for (const [s, d] of beside) {
      expect(onlyOf(s, s, d).length).toBeGreaterThan(100);
      expect(onlyOf(d, d, s).length).toBeGreaterThan(100);
      expect([s['place.name'], d['place.name']]).toEqual(['Seattle', 'Denver']);
    }
    const mixed: string[] = [];
    let visits = 0;
    for (let i = 0; i < kinds.length; i += 1) for (let j = i; j < kinds.length; j += 1) {
      const fails = (file: string): boolean => KINDS[kinds[i]!]!.test(file) || KINDS[kinds[j]!]!.test(file);
      const got = await run([{ p: P1, point: SEATTLE_POINT, how: 'all', min: 0 }, { p: P2, point: DENVER_POINT, how: 'some', fails, min: 20 }, { p: P2, point: null, how: 'none', min: 25 }]);
      got.forEach((v, k) => {
        visits += 1;
        const [s, d] = beside[k]!;
        const [ofSeattle, ofDenver] = [onlyOf(v, s, d), onlyOf(v, d, s)];
        if (ofSeattle.length > 0 && ofDenver.length > 0) mixed.push(`${kinds[i]}+${kinds[j]} visit ${k + 1}: Seattle's ${ofSeattle.slice(0, 6).join(' ')}; Denver's ${ofDenver.slice(0, 6).join(' ')}`);
      });
      // The first visit is Seattle's whole.
      expect(onlyOf(got[0]!, s0!, d0!).length).toBeGreaterThan(100);
    }
    expect(visits).toBe(108);
    expect(mixed).toEqual([]);
  }, 60000);

  it('some yards on with a kind of call failing, the forecast failing whole, or every call failing, and with no connection after: every value of the visit before is read, and none of another', async () => {
    const whole = [(await run([{ p: P1_ON, point: SEATTLE_POINT, how: 'all', min: 20 }]))[0]!, (await run([{ p: P1_ON, point: SEATTLE_POINT, how: 'all', min: 25 }]))[0]!];
    const POSITION = ['place.lat', 'place.lon'];
    expect(NAMES.filter((n) => (whole[0]![n] ?? null) !== null).length).toBeGreaterThan(120);
    const wrong: string[] = [];
    for (const [name, fails] of [...kinds.map((kind) => [kind, KINDS[kind]!] as const), ['the forecast', /^(hourly|forecast|grid)\//] as const, ['every call', /./] as const]) {
      const got = await run([{ p: P1, point: SEATTLE_POINT, how: 'all', min: 0 }, { p: P1_ON, point: SEATTLE_POINT, how: 'some', fails: (file) => fails.test(file), min: 20 }, { p: P1_ON, point: null, how: 'none', min: 25 }]);
      [got[1]!, got[2]!].forEach((v, k) => {
        const gone = NAMES.filter((n) => (whole[k]![n] ?? null) !== null && (v[n] ?? null) === null);
        const other = NAMES.filter((n) => !POSITION.includes(n) && (v[n] ?? null) !== null && v[n] !== whole[k]![n]);
        if (gone.length > 0 || other.length > 0) wrong.push(`${name} visit ${k + 2}: gone ${gone.slice(0, 8).join(' ')}; other ${other.slice(0, 8).join(' ')}`);
      });
    }
    expect(wrong).toEqual([]);
  }, 30000);
});
