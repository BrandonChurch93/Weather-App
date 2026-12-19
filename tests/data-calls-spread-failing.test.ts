// A PLACE ONE OF WHOSE CALLS HAS FAILED GIVES UP ITS TURN. The calls of a round are spread (12.2: "the place in view
// first, then other places two at a time"; tests/data-calls-spread.test.ts). A failed call is tried again after 5 and
// after 30 seconds, and while a place did nothing but wait for those, the places after it waited too. MEASURED Dec 18,
// 2026, 4:54 and 4:58 PM MT, by stand-in on a clock of its own (no browser, no call), the 5 places of the recorded
// day, every call ending 0.3 seconds after it is made unless said:
//                                              all at once   spread, turn kept   spread, turn given up
//   every call answers            round whole      1.2 s           2.7 s               2.7 s
//   every call fails              round whole     35.9 s         107.7 s              36.5 s
//   no call answers in its 10 s   round whole     65.0 s         195.0 s              85.0 s
//   the three forecast calls fail round whole     36.2 s         108.6 s              37.4 s
//   the view's hours fail         others done      0.9 s          38.0 s               2.4 s
//   the view's hours never answer others done      0.9 s          67.1 s              12.1 s
// A first visit says nothing but that it is loading until its round is whole, and a later round shows what it read
// when it is whole. DECIDED BY DATA, not in the spec: at the first failed try of a call a place waits on, the place's
// turn ends; it goes on by itself, its later tries too, and the next place begins. Held here:
//   1. while every call answers nothing changes: the place in view alone, then two at a time;
//   2. a failing service is not waited on place after place (the figures of the last column);
//   3. of the places no call of which fails, never more than two are asked at one time;
//   4. the calls made are the same in number as with the turn kept.
// What this does not hold: what a browser does (none was run), and how often the weather service fails a call.
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { liveSet, path, type LivePlace } from '../src/data/load';
import { RECORDED } from './dataSet';

const NOW = Date.parse('2026-12-05T06:39:00Z');
const manifest = JSON.parse(readFileSync(join(RECORDED, 'manifest.json'), 'utf8')) as { files: { path: string; address: string }[]; places: LivePlace[] };
const fileOf = new Map(manifest.files.map((f) => [f.address, f.path]));
const places = manifest.places.map(({ id, name, state, latitude, longitude }) => ({ id, name, state, latitude, longitude }));
const placeOfStation = new Map<string, string>();
for (const p of places) {
  const list = JSON.parse(readFileSync(join(RECORDED, path.stations(p.id)), 'utf8')) as { features: { properties: { stationIdentifier: string } }[] };
  list.features.forEach((f) => (placeOfStation.has(f.properties.stationIdentifier) ? undefined : placeOfStation.set(f.properties.stationIdentifier, p.id)));
}
/** The place an address is asked for; null for the warnings. */
const placeOf = (address: string): string | null => {
  const station = /\/stations\/([^/]+)\/observations/.exec(address);
  if (station) return placeOfStation.get(station[1]!) ?? null;
  const file = fileOf.get(address);
  const named = file === undefined ? null : /^(?:points|stations|hourly|forecast|grid)\/(.+)\.json$/.exec(file);
  return named ? named[1]! : null;
};
/** A window (row 500): the one call of a place that is waited on beside the places after it. */
const isWindow = (address: string): boolean => /\/observations\?(?!limit=)/.test(address);

type Say = (address: string, file: string | undefined) => { ms: number; ok: boolean };
/**
 * A round of `liveSet` on a clock of its own: a call ends `ms` after it is made, with its recorded reply or failed,
 * as `say` gives; the waits of the tries (5 and 30 seconds) run on the same clock. No real time passes.
 */
const round = async (say: Say) => {
  let now = 0;
  let timers: { at: number; done: () => void }[] = [];
  const sleep = (ms: number): Promise<void> => new Promise((done) => timers.push({ at: now + ms, done }));
  const settle = async (): Promise<void> => {
    for (let i = 0; i < 300; i += 1) await Promise.resolve();
  };
  const events: { at: 'begin' | 'end'; ms: number; place: string | null; window: boolean }[] = [];
  const failing = new Set<string>();
  const read = async (address: string): Promise<unknown | null> => {
    const file = fileOf.get(address);
    const { ms, ok } = say(address, file);
    const place = placeOf(address);
    if (!ok && place !== null) failing.add(place);
    events.push({ at: 'begin', ms: now, place, window: isWindow(address) });
    await sleep(ms);
    events.push({ at: 'end', ms: now, place, window: isWindow(address) });
    return file && ok ? (JSON.parse(readFileSync(join(RECORDED, file), 'utf8')) as unknown) : null;
  };
  let over = false;
  void liveSet(places, read, sleep, { nowMs: NOW }).then(() => (over = true));
  for (let turns = 0; turns < 20000 && !over; turns += 1) {
    await settle();
    if (over || timers.length === 0) break;
    const at = Math.min(...timers.map((t) => t.at));
    now = at;
    const due = timers.filter((t) => t.at === at);
    timers = timers.filter((t) => t.at !== at);
    due.forEach((t) => t.done());
  }
  await settle();
  const own = (id: string) => events.filter((e) => e.place === id && !e.window);
  const others = places.slice(1).map((p) => own(p.id));
  const well = places
    .map((p) => p.id)
    .filter((id) => !failing.has(id))
    .map((id) => own(id))
    .filter((list) => list.length > 0)
    .map((list) => ({ from: list[0]!.ms, to: list[list.length - 1]!.ms }));
  const times = [...new Set(events.map((e) => e.ms))];
  return {
    over,
    wholeMs: now,
    calls: events.filter((e) => e.at === 'begin').length,
    viewLastEndMs: Math.max(...own('denver-co').filter((e) => e.at === 'end').map((e) => e.ms)),
    othersFirstBeginMs: others.map((list) => Math.min(...list.filter((e) => e.at === 'begin').map((e) => e.ms))),
    othersLastEndMs: others.map((list) => Math.max(...list.filter((e) => e.at === 'end').map((e) => e.ms))),
    /** The most places, of those no call of which fails, that are being asked at one time. */
    mostWellAtOnce: Math.max(0, ...times.map((t) => well.filter((w) => w.from <= t && t < w.to).length)),
    failing: [...failing],
  };
};
const hoursOf = (id: string): Say => (_, file) => ({ ms: 300, ok: file !== path.hourly(id) });

describe('a place one of whose calls has failed gives up its turn', () => {
  it('while every call answers nothing changes: the place in view alone, then two at a time', async () => {
    const r = await round(() => ({ ms: 300, ok: true }));
    expect(r.over).toBe(true);
    expect(r.failing).toEqual([]);
    expect(r.viewLastEndMs).toBe(900);
    expect(r.othersFirstBeginMs).toEqual([900, 900, 1800, 1800]);
    expect(r.wholeMs).toBe(2700);
    expect(r.mostWellAtOnce).toBe(2);
    expect(r.calls).toBe(67);
  });

  it('every call fails: each place begins as the one before it fails, and the round is whole in 36.5 seconds, not 107.7', async () => {
    const r = await round(() => ({ ms: 300, ok: false }));
    expect(r.over).toBe(true);
    expect(r.othersFirstBeginMs).toEqual([300, 300, 600, 600]);
    expect(r.wholeMs).toBe(36500);
    // The tries are the same: each place's POINT three times, and the warnings three times.
    expect(r.calls).toBe(18);
  });

  it('no call answers inside its 10 seconds: the round is whole in 85 seconds, not 195', async () => {
    const r = await round(() => ({ ms: 10000, ok: false }));
    expect(r.othersFirstBeginMs).toEqual([10000, 10000, 20000, 20000]);
    expect(r.wholeMs).toBe(85000);
    expect(r.calls).toBe(18);
  });

  it('the three forecast calls of every place fail: the round is whole in 37.4 seconds, not 108.6', async () => {
    const r = await round((_, file) => ({ ms: 300, ok: !/^(hourly|forecast|grid)\//.test(file ?? '') }));
    expect(r.othersFirstBeginMs).toEqual([600, 600, 1200, 1200]);
    expect(r.wholeMs).toBe(37400);
    expect(r.calls).toBe(97);
  });

  it('the hours of the place in view fail: the others are asked at once after, two at a time, and are done in 2.4 seconds, not 38', async () => {
    const r = await round(hoursOf('denver-co'));
    expect(r.failing).toEqual(['denver-co']);
    // The place in view goes on by itself to the last of its tries.
    expect(r.viewLastEndMs).toBe(36200);
    expect(r.othersFirstBeginMs).toEqual([600, 600, 1500, 1500]);
    expect(Math.max(...r.othersLastEndMs)).toBe(2400);
    expect(r.mostWellAtOnce).toBe(2);
    expect(r.wholeMs).toBe(36200);
    expect(r.calls).toBe(69);
  });

  it('the hours of the place in view never answer: the others begin when its first 10 seconds are over, not after 65', async () => {
    const r = await round((_, file) => (file === path.hourly('denver-co') ? { ms: 10000, ok: false } : { ms: 300, ok: true }));
    expect(r.othersFirstBeginMs).toEqual([10300, 10300, 11200, 11200]);
    expect(Math.max(...r.othersLastEndMs)).toBe(12100);
    expect(r.wholeMs).toBe(65300);
  });

  it('a place after the place in view fails: the next begins, and of the places that answer never more than two are asked at one time', async () => {
    const r = await round(hoursOf('nampa-id'));
    expect(r.failing).toEqual(['nampa-id']);
    expect(r.viewLastEndMs).toBe(900);
    // Nampa and Seattle begin together; Nampa's hours fail at 1.5 seconds and Atlanta begins then; New York when Seattle is done.
    expect(r.othersFirstBeginMs).toEqual([900, 900, 1500, 1800]);
    expect(r.mostWellAtOnce).toBe(2);
    expect(r.wholeMs).toBe(37100);
    expect(r.calls).toBe(69);
  });

  it('a station of the place in view fails: the others begin when it has, as they would have with it well', async () => {
    const r = await round((address) => ({ ms: 300, ok: !(placeOf(address) === 'denver-co' && /observations\/latest/.test(address)) }));
    expect(r.othersFirstBeginMs).toEqual([900, 900, 1800, 1800]);
    expect(Math.max(...r.othersLastEndMs)).toBe(2700);
    expect(r.wholeMs).toBe(36500);
    expect(r.calls).toBe(75);
  });
});
