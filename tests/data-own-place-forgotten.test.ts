// THE DEVICE'S OWN PLACE CAN BE TAKEN OFF THE DEVICE, AND STAYS OFF (src/data/load.ts, `ownGuard`).
// MEASURED Dec 18, 2026, 10:19 AM MT, before this: after the device was found outside the forecast's area the record
// beside the saved places went at once, and the kept POINT of the own place (the position to four decimals), its list
// of stations and its files in the store of replies stayed, with the keys an earlier build wrote for each position.
// Held here:
//   - `forget` takes the own place's record, every kept reply but those of the saved places, the own place's five
//     files and the files of the stations no other place's list names; the saved places, their kept replies, their
//     files and every key that is not a kept reply stay as they were;
//   - a round asked before `forget` that ends after it does not put the own place back, and without the guard it does;
//   - a position given anew is kept again;
//   - before any `forget` the guarded stores keep exactly what the bare stores keep.
// What this does not hold: when the app calls `forget` (the launch and the permission are not this file's), and what
// a page shows after it.
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { parseAddress } from '../src/app/address';
import { loadConfig } from '../src/core/config';
import { KEPT_OWN_POINT, KEPT_OWN_STATIONS, KEPT_PLACES, KEPT_REPLY, ownFilesOf, ownGuard, pointAddress, readKeptHere, readSavedPlaces, type DeviceReply, type Kept, type ReplyStore } from '../src/data/load';
import { createSource } from '../src/data/source';
import { RECORDED, fromDisk } from './dataSet';

const manifest = JSON.parse(readFileSync(join(RECORDED, 'manifest.json'), 'utf8')) as { files: { path: string; address: string }[]; places: { id: string; name: string; state: string; latitude: number; longitude: number }[] };
const fileOf = new Map(manifest.files.map((f) => [f.address, f.path]));
const read = (address: string): unknown | null => {
  const file = fileOf.get(address);
  return file ? (JSON.parse(readFileSync(join(RECORDED, file), 'utf8')) as unknown) : null;
};
const town = (id: string) => {
  const { name, state, latitude, longitude } = manifest.places.find((p) => p.id === id)!;
  return { id, name, state, latitude, longitude };
};
const pointOf = (id: string): string => pointAddress(town(id).latitude, town(id).longitude);
const listOf = (id: string): string => (read(pointOf(id)) as { properties: { observationStations: string } }).properties.observationStations;
const stationsOf = (id: string): string[] => (read(listOf(id)) as { features: { properties: { stationIdentifier: string } }[] }).features.map((f) => f.properties.stationIdentifier);
/** The device near Seattle, and some yards on in the same grid cell. Neither is the town's own address. */
const P1: [number, number] = [47.61, -122.33];
const P1_ON: [number, number] = [47.6101, -122.3301];
const at = (p: [number, number]): string => pointAddress(p[0], p[1]);
const NOW = Date.parse('2026-12-05T06:39:00Z');
const MINUTE = 60 * 1000;

const stores = () => {
  const text = new Map<string, string>();
  const kept: Kept = { get: (key) => text.get(key) ?? null, set: (key, value) => void text.set(key, value), keys: () => [...text.keys()], remove: (key) => void text.delete(key) };
  const held: Record<string, DeviceReply> = {};
  const replies: ReplyStore = { all: async () => ({ ...held }), put: async (r) => void Object.assign(held, r), drop: async (f) => f.forEach((file) => delete held[file]) };
  return { text, kept, held, replies };
};
const savedText = (ids: string[]): string => JSON.stringify({ version: 1, places: ids.map(town) });
/** The keys of a small store whose key or text says the device's position near Seattle, the town it is in, or its stations' cell. */
const saysSeattle = (text: Map<string, string>): string[] => [...text.entries()].filter(([key, value]) => /-122\.3|points\/47\.6|"Seattle"|SEW\//.test(`${key}${value}`)).map(([key]) => key);
const replyKeys = (text: Map<string, string>): string[] => [...text.keys()].filter((key) => key.startsWith(KEPT_REPLY)).sort();
/** Everything a store says of where the device was near Seattle: the position, and the files of Seattle's stations. */
const seattleOnly = (): string[] => stationsOf('seattle-wa').filter((id) => !stationsOf('denver-co').includes(id));
const ownFilesIn = (held: Record<string, DeviceReply>): string[] =>
  Object.keys(held)
    .filter((file) => /\/here\.json$/.test(file) || seattleOnly().some((id) => file === `obs/${id}.json` || file === `obslist/${id}.json`))
    .sort();

describe("the device's own place is taken off the device and stays off", () => {
  const config = loadConfig();
  const address = parseAddress('/?mode=live&place=here', config);
  const repo = (file: string) => fromDisk(join(__dirname, '..', file));
  const wait = async (): Promise<void> => undefined;
  /** The value source over two stores, the device where `where` says; `gate` holds every call to the weather service until it is let go. */
  const sourceOver = (kept: Kept | null, replies: ReplyStore | null, where: { p: [number, number] }, gate: { held: Promise<void> | null } = { held: null }) =>
    createSource(config, address, {
      outside: async (asked: string): Promise<unknown | null> => {
        if (gate.held !== null) await gate.held;
        return read(asked === at(P1) || asked === at(P1_ON) ? pointOf('seattle-wa') : asked);
      },
      wait,
      kept,
      replies,
      firstPlace: town('nampa-id'),
      sameOrigin: repo,
      position: async () => ({ latitude: where.p[0], longitude: where.p[1] }),
      answer: async () => ({ status: 200, body: read(pointOf('seattle-wa')) }),
    });
  const settle = async (): Promise<void> => {
    for (let i = 0; i < 80; i += 1) await Promise.resolve();
    await new Promise((done) => setTimeout(done, 20));
  };
  /** One whole visit: the position is given, and the round is read. */
  const visit = async (source: ReturnType<typeof sourceOver>, now: number): Promise<string> => {
    await source.load(address, now);
    const located = await source.locate(now);
    await source.load(address, now);
    await settle();
    source.values(address, now);
    await source.load(address, now);
    await settle();
    return located;
  };

  it('names the own files of a store: its five, and the stations no other list names', () => {
    const entry = (reply: unknown): DeviceReply => ({ atMs: NOW, reply });
    const list = (...ids: string[]) => ({ features: ids.map((id) => ({ properties: { stationIdentifier: id } })) });
    const held: Record<string, DeviceReply> = {
      'points/here.json': entry({}),
      'stations/here.json': entry(list('KAAA', 'KBBB')),
      'hourly/here.json': entry({}),
      'forecast/here.json': entry({}),
      'grid/here.json': entry({}),
      'obs/KAAA.json': entry({}),
      'obslist/KAAA.json': entry({}),
      'obs/KBBB.json': entry({}),
      'obslist/KBBB.json': entry({}),
      'points/town-a.json': entry({}),
      'stations/town-a.json': entry(list('KBBB', 'KCCC')),
      'hourly/town-a.json': entry({}),
      'obs/KCCC.json': entry({}),
      // A station of no list at all: nothing reads it, and it may be of an earlier position.
      'obs/KZZZ.json': entry({}),
      // A list that does not read names no station.
      'stations/town-b.json': entry({ features: 'none' }),
    };
    expect(ownFilesOf(held).sort()).toEqual(['forecast/here.json', 'grid/here.json', 'hourly/here.json', 'obs/KAAA.json', 'obs/KZZZ.json', 'obslist/KAAA.json', 'points/here.json', 'stations/here.json']);
    // With no own place and every station named: nothing.
    expect(ownFilesOf({ 'stations/town-a.json': entry(list('KBBB')), 'obs/KBBB.json': entry({}), 'points/town-a.json': entry({}) })).toEqual([]);
  });

  it('takes the record, the kept replies that are not a saved place\'s, and nothing else', async () => {
    const { text, kept, held, replies } = stores();
    const reply = (address: string, more: Record<string, unknown> = {}): string => JSON.stringify({ atMs: NOW, ...more, reply: read(address) });
    const here = { id: 'here', name: 'Seattle', state: 'WA', latitude: P1[0], longitude: P1[1], zone: 'America/Los_Angeles' };
    text.set(KEPT_PLACES, JSON.stringify({ version: 1, places: [town('denver-co'), town('new-york-ny')], here }));
    // The own place's two, the keys of an earlier build for a position and for its cell, a town only listed in Search.
    text.set(KEPT_OWN_POINT, reply(pointOf('seattle-wa'), { at: at(P1) }));
    text.set(KEPT_OWN_STATIONS, reply(listOf('seattle-wa'), { at: listOf('seattle-wa') }));
    text.set(KEPT_REPLY + at(P1_ON), reply(pointOf('seattle-wa')));
    text.set(KEPT_REPLY + listOf('seattle-wa'), reply(listOf('seattle-wa')));
    text.set(KEPT_REPLY + pointOf('atlanta-ga'), reply(pointOf('atlanta-ga'), { row: true }));
    // A saved place's two; the second saved place has a POINT kept and no list.
    text.set(KEPT_REPLY + pointOf('denver-co'), reply(pointOf('denver-co')));
    text.set(KEPT_REPLY + listOf('denver-co'), reply(listOf('denver-co')));
    text.set(KEPT_REPLY + pointOf('new-york-ny'), reply(pointOf('new-york-ny')));
    // Keys that are not kept replies.
    for (const [key, value] of [['inview', 'here'], ['opened', '[1]'], ['visited', '1'], ['ground', 'g']] as const) text.set(key, value);
    const before = new Map(text);
    const guard = ownGuard(kept, replies);
    expect(guard.shut()).toBe(false);
    expect(await guard.forget()).toEqual({ record: true, replies: 5, files: 0 });
    expect(guard.shut()).toBe(true);
    expect(readKeptHere(kept)).toBeNull();
    expect(readSavedPlaces(kept)).toEqual([town('denver-co'), town('new-york-ny')]);
    expect(JSON.parse(text.get(KEPT_PLACES)!)).toEqual({ version: 1, places: [town('denver-co'), town('new-york-ny')] });
    expect(replyKeys(text)).toEqual([KEPT_REPLY + pointOf('denver-co'), KEPT_REPLY + listOf('denver-co'), KEPT_REPLY + pointOf('new-york-ny')].sort());
    for (const key of [...replyKeys(text), 'inview', 'opened', 'visited', 'ground']) expect(text.get(key)).toBe(before.get(key));
    // No text left says the position.
    expect(saysSeattle(text)).toEqual([]);
    expect(held).toEqual({});
    // A second time: nothing is left to take, and the saved places are not written again.
    const again = new Map(text);
    expect(await guard.forget()).toEqual({ record: false, replies: 0, files: 0 });
    expect(text).toEqual(again);
  });

  it('reads the saved places in the form an earlier build wrote, and leaves a store it cannot tidy or read as it is', async () => {
    // A bare list with the own place in it.
    const bare = stores();
    bare.text.set(KEPT_PLACES, JSON.stringify([town('denver-co'), { id: 'here', name: 'Seattle', state: 'WA', latitude: P1[0], longitude: P1[1] }]));
    expect((await ownGuard(bare.kept, null).forget()).record).toBe(true);
    expect(JSON.parse(bare.text.get(KEPT_PLACES)!)).toEqual([town('denver-co')]);
    // A text that is not the saved places is not written over.
    const odd = stores();
    odd.text.set(KEPT_PLACES, 'not a list');
    expect(await ownGuard(odd.kept, null).forget()).toEqual({ record: false, replies: 0, files: 0 });
    expect(odd.text.get(KEPT_PLACES)).toBe('not a list');
    // No `keys` and no `remove`: the record goes, the kept replies stay.
    const text = new Map<string, string>([[KEPT_PLACES, JSON.stringify({ version: 1, places: [], here: { id: 'here', name: 'Seattle', state: 'WA', latitude: P1[0], longitude: P1[1] } })], [KEPT_OWN_POINT, 'x']]);
    const small: Kept = { get: (key) => text.get(key) ?? null, set: (key, value) => void text.set(key, value) };
    expect(await ownGuard(small, null).forget()).toEqual({ record: true, replies: 0, files: 0 });
    expect(text.get(KEPT_OWN_POINT)).toBe('x');
    // Stores that fail: no throw, and the guard is shut all the same.
    const failing: Kept = { get: () => { throw new Error('refused'); }, set: () => { throw new Error('refused'); }, keys: () => { throw new Error('refused'); }, remove: () => { throw new Error('refused'); } };
    const down: ReplyStore = { all: async () => { throw new Error('down'); }, put: async () => { throw new Error('down'); }, drop: async () => { throw new Error('down'); } };
    const guard = ownGuard(failing, down);
    expect(await guard.forget()).toEqual({ record: false, replies: 0, files: 0 });
    expect(guard.shut()).toBe(true);
    // No store at all.
    const none = ownGuard(null, undefined);
    expect([none.kept, none.replies]).toEqual([null, null]);
    expect(await none.forget()).toEqual({ record: false, replies: 0, files: 0 });
  });

  it('after a visit near Seattle with Denver saved: nothing of Seattle stays in either store, and Denver stays whole', async () => {
    const { text, kept, held, replies } = stores();
    text.set(KEPT_PLACES, savedText(['denver-co']));
    text.set('inview', 'here');
    const guard = ownGuard(kept, replies);
    expect(await visit(sourceOver(guard.kept, guard.replies, { p: P1 }), NOW)).toBe('here');
    // What the visit left: the own place beside the saved one, its two kept replies, its files and its stations' files.
    expect(readKeptHere(kept)).toMatchObject({ name: 'Seattle', latitude: P1[0], longitude: P1[1] });
    expect(replyKeys(text)).toEqual([KEPT_OWN_POINT, KEPT_OWN_STATIONS, KEPT_REPLY + pointOf('denver-co'), KEPT_REPLY + listOf('denver-co')].sort());
    expect(Object.keys(held).filter((file) => /\/here\.json$/.test(file)).sort()).toEqual(['forecast/here.json', 'grid/here.json', 'hourly/here.json', 'points/here.json', 'stations/here.json']);
    expect(ownFilesIn(held).length).toBeGreaterThan(5);
    const denverFiles = Object.keys(held).filter((file) => !ownFilesIn(held).includes(file)).sort();
    expect(denverFiles).toEqual(expect.arrayContaining(['points/denver-co.json', 'stations/denver-co.json', 'hourly/denver-co.json', 'forecast/denver-co.json']));
    const [textBefore, heldBefore] = [new Map(text), { ...held }];

    const took = await guard.forget();
    expect(took.record).toBe(true);
    expect(took.replies).toBe(2);
    expect(took.files).toBe(Object.keys(heldBefore).length - denverFiles.length);
    expect(readKeptHere(kept)).toBeNull();
    expect(readSavedPlaces(kept)).toEqual([town('denver-co')]);
    expect(replyKeys(text)).toEqual([KEPT_REPLY + pointOf('denver-co'), KEPT_REPLY + listOf('denver-co')].sort());
    for (const key of [...replyKeys(text), 'inview']) expect(text.get(key)).toBe(textBefore.get(key));
    expect(saysSeattle(text)).toEqual([]);
    expect(ownFilesIn(held)).toEqual([]);
    expect(Object.keys(held).sort()).toEqual(denverFiles);
    for (const file of denverFiles) expect(held[file]).toBe(heldBefore[file]);
  });

  /** A visit near Seattle; then, 200 minutes on and some yards on, a round is asked, `forget` is called while every call of it is held, and the round ends. */
  const lateRound = async (guarded: boolean) => {
    const { text, kept, held, replies } = stores();
    text.set(KEPT_PLACES, savedText(['denver-co']));
    const guard = ownGuard(kept, replies);
    const where = { p: P1 };
    const gate: { held: Promise<void> | null } = { held: null };
    const source = guarded ? sourceOver(guard.kept, guard.replies, where, gate) : sourceOver(kept, replies, where, gate);
    await visit(source, NOW);
    const later = NOW + 200 * MINUTE;
    where.p = P1_ON;
    expect(await source.locate(later)).toBe('here');
    let letGo = (): void => undefined;
    gate.held = new Promise<void>((done) => { letGo = done; });
    const round = source.load(address, later);
    await settle();
    const took = await guard.forget();
    const [keysAfterForget, filesAfterForget] = [replyKeys(text), ownFilesIn(held)];
    letGo();
    gate.held = null;
    await round;
    await settle();
    source.values(address, later);
    await source.load(address, later);
    await settle();
    return { text, kept, held, guard, source, where, took, keysAfterForget, filesAfterForget, later };
  };

  it('a round asked before and ended after does not put the own place back; without the guard it does', async () => {
    const bare = await lateRound(false);
    // Taken, and then written again by the round that was on its way.
    expect(bare.took.record).toBe(true);
    expect(bare.keysAfterForget).toEqual([KEPT_REPLY + pointOf('denver-co'), KEPT_REPLY + listOf('denver-co')].sort());
    expect(bare.filesAfterForget).toEqual([]);
    expect(replyKeys(bare.text)).toEqual(expect.arrayContaining([KEPT_OWN_POINT, KEPT_OWN_STATIONS]));
    expect(bare.text.get(KEPT_OWN_POINT)).toContain('47.6101');
    expect(ownFilesIn(bare.held)).toEqual(expect.arrayContaining(['points/here.json', 'stations/here.json', 'hourly/here.json']));

    const kept = await lateRound(true);
    expect(kept.took.record).toBe(true);
    expect(kept.keysAfterForget).toEqual([KEPT_REPLY + pointOf('denver-co'), KEPT_REPLY + listOf('denver-co')].sort());
    expect(replyKeys(kept.text)).toEqual([KEPT_REPLY + pointOf('denver-co'), KEPT_REPLY + listOf('denver-co')].sort());
    expect(ownFilesIn(kept.held)).toEqual([]);
    expect(readKeptHere(kept.kept)).toBeNull();
    expect(saysSeattle(kept.text)).toEqual([]);
    expect(kept.guard.shut()).toBe(true);
    // The saved place's files were written by that same round.
    expect(kept.held['hourly/denver-co.json']?.atMs).toBe(kept.later);
    expect(readSavedPlaces(kept.kept)).toEqual([town('denver-co')]);
  });

  it('a position given anew is kept again', async () => {
    const { text, kept, held, guard, source, later } = await lateRound(true);
    const anew = later + 10 * MINUTE;
    expect(await source.locate(anew)).toBe('here');
    expect(guard.shut()).toBe(false);
    expect(readKeptHere(kept)).toMatchObject({ name: 'Seattle', latitude: P1_ON[0], longitude: P1_ON[1] });
    await source.load(address, anew);
    await settle();
    source.values(address, anew);
    await source.load(address, anew);
    await settle();
    expect(replyKeys(text)).toEqual(expect.arrayContaining([KEPT_OWN_POINT, KEPT_OWN_STATIONS]));
    expect(text.get(KEPT_OWN_POINT)).toContain('47.6101');
    // LEFT, and bounded here: the round that ended after `forget` marked the own place's files as written (the marks
    // are the value source's, `deviceWrites`), so the store of replies gets them again when a mark changes: at the
    // next 3-hour mark at the latest, or sooner when the source's own time inside a file changes.
    expect(Object.keys(held).filter((file) => /\/here\.json$/.test(file))).toEqual([]);
    const nextMark = NOW + 330 * MINUTE;
    await source.load(address, nextMark);
    await settle();
    source.values(address, nextMark);
    await source.load(address, nextMark);
    await settle();
    expect(Object.keys(held).filter((file) => /\/here\.json$/.test(file)).sort()).toEqual(['forecast/here.json', 'grid/here.json', 'hourly/here.json', 'points/here.json', 'stations/here.json']);
    expect(held['points/here.json']?.atMs).toBe(nextMark);
    expect(held['points/here.json']?.of).toBe(at(P1_ON));
  });

  it('before any forget the guarded stores keep exactly what the bare stores keep', async () => {
    const [bare, guarded] = [stores(), stores()];
    for (const one of [bare, guarded]) one.text.set(KEPT_PLACES, savedText(['denver-co']));
    const guard = ownGuard(guarded.kept, guarded.replies);
    await visit(sourceOver(bare.kept, bare.replies, { p: P1 }), NOW);
    await visit(sourceOver(guard.kept, guard.replies, { p: P1 }), NOW);
    expect(guard.shut()).toBe(false);
    expect([...guarded.text.entries()].sort()).toEqual([...bare.text.entries()].sort());
    expect(Object.keys(guarded.held).sort()).toEqual(Object.keys(bare.held).sort());
    expect(guarded.held).toEqual(bare.held);
    expect(Object.keys(bare.held).length).toBeGreaterThan(20);
  });
});
