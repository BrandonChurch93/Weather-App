// The door by which the world's drawers read a map field (src/data/fieldDoor.ts): the shipped made day's where the
// instant shown is its own, else, on a Live page alone, the data repository's by the source's guarded calls. Held
// here: a made page never goes through the door, a Live page does when the shipped day has nothing for the instant,
// a shut door gives nothing, and the source opens it for a Live address and shuts it for a made one.
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { afterEach, describe, expect, it } from 'vitest';
import { parseAddress } from '../src/app/address';
import { loadConfig } from '../src/core/config';
import { fieldDoor, openFieldDoor, readLayerAtStep, readLayerShown, readRainAtStep, readStepShown, readTempAtStep, shownFor, tellMadeClock } from '../src/data/fieldDoor';
import { DATA_REPO } from '../src/data/load';
import { createSource } from '../src/data/source';

const FIELDS = join(__dirname, '..', 'data', 'showcase', 'day', 'fields');
const config = loadConfig();
const DAY_MS = Date.parse(config.showcase.moment);
const FAR_MS = Date.parse('2026-12-11T22:00:00Z');
const json = async (path: string): Promise<unknown> => (existsSync(join(FIELDS, path)) ? JSON.parse(readFileSync(join(FIELDS, path), 'utf8')) : null);
const bytes = async (path: string): Promise<Uint8Array | null> => (existsSync(join(FIELDS, path)) ? new Uint8Array(readFileSync(join(FIELDS, path))) : null);
const none = async (): Promise<null> => null;

describe.skipIf(!existsSync(join(FIELDS, 'index.json')))('the door of the map fields', () => {
  afterEach(() => { openFieldDoor(null); tellMadeClock(null); });

  it('under a clock (an address with a time) the made day keeps its weather: every read is made at the set\'s own hour', async () => {
    // 2:00 AM Denver on the showcase date: 17 hours 42 minutes before the set's own 7:42 PM.
    const clockMs = DAY_MS - (17 * 60 + 42) * 60000;
    expect(await readLayerShown('cloud', clockMs, json, bytes)).toBeNull();
    expect(await readLayerAtStep('cloud', clockMs, 6, json, bytes)).toBeNull();
    const own = { now: await readLayerShown('cloud', DAY_MS, json, bytes), six: await readLayerAtStep('cloud', DAY_MS, 6, json, bytes), temp: await readTempAtStep(DAY_MS, 3, json, bytes), rain: await readRainAtStep(DAY_MS, 0, json, bytes) };
    const same = (a: ArrayLike<number> | undefined, b: ArrayLike<number> | undefined): boolean => a !== undefined && b !== undefined && a.length === b.length && Buffer.from(a as Uint8Array).equals(Buffer.from(b as Uint8Array));
    const hour = (ms: number, step: number): number => (Math.round(ms / 3600000) + step) * 3600000;
    const wind = await readStepShown('wind', hour(DAY_MS, 3), json, bytes);
    expect(own.now).not.toBeNull();
    expect(own.six).not.toBeNull();
    expect(wind).not.toBeNull();
    tellMadeClock({ setMs: DAY_MS, clockMs });
    expect(shownFor(DAY_MS)).toBe(clockMs);
    const now = await readLayerShown('cloud', clockMs, json, bytes), six = await readLayerAtStep('cloud', clockMs, 6, json, bytes);
    expect(now?.validMs).toBe(own.now!.validMs);
    expect(same(now?.picture.data, own.now!.picture.data)).toBe(true);
    expect(six?.validMs).toBe(own.six!.validMs);
    expect(same((await readTempAtStep(clockMs, 3, json, bytes))?.picture.data, own.temp?.picture.data)).toBe(true);
    expect((await readRainAtStep(clockMs, 0, json, bytes))?.from).toBe(own.rain?.from);
    expect(same((await readStepShown('wind', hour(clockMs, 3), json, bytes))?.data, wind!.data)).toBe(true);
    // The clock let go: the hour asked is the hour read again.
    tellMadeClock(null);
    expect(await readLayerShown('cloud', clockMs, json, bytes)).toBeNull();
  });

  it('a made page: the shipped day answers and the door is never tried', async () => {
    const asked: string[] = [];
    openFieldDoor({ json: async (path) => { asked.push(path); return null; }, bytes: async (path) => { asked.push(path); return null; } });
    const read = await readLayerShown('cloud', DAY_MS, json, bytes);
    expect(read?.meta.layers.cloud).toBeDefined();
    expect(asked).toEqual([]);
  });

  it('a shut door: an instant the shipped day does not hold gives nothing, for a layer and for a step', async () => {
    expect(fieldDoor()).toBeNull();
    expect(await readLayerShown('cloud', FAR_MS, json, bytes)).toBeNull();
    expect(await readStepShown('wind', FAR_MS, json, bytes)).toBeNull();
  });

  it('an open door: where the shipped day has nothing the field comes through the door', async () => {
    const asked: string[] = [];
    openFieldDoor({ json: (path) => { asked.push(path); return json(path); }, bytes: (path) => { asked.push(path); return bytes(path); } });
    // The shipped side holds nothing here, as on a Live page whose instant is not the made day's; the door serves the made day's files.
    const cloud = await readLayerShown('cloud', DAY_MS, none, none);
    expect(cloud?.picture.width).toBeGreaterThan(0);
    expect(cloud?.meta.layers.cloud).toBeDefined();
    expect(asked[0]).toBe('index.json');
    const hour = Math.round(DAY_MS / 3600000) * 3600000;
    const wind = await readStepShown('wind', hour, none, none);
    expect(wind?.width).toBeGreaterThan(0);
  });

  it('a door that fails or answers nothing gives nothing and throws nothing', async () => {
    openFieldDoor({ json: async () => { throw new Error('late'); }, bytes: none });
    expect(await readLayerShown('temp', FAR_MS, json, bytes)).toBeNull();
    expect(await readStepShown('wind', FAR_MS, json, bytes)).toBeNull();
  });

  it('the source opens the door for a Live address, by its own guarded calls to the data repository, and shuts it for a made one', async () => {
    const called: string[] = [];
    createSource(config, parseAddress('/map?layer=cloud', config), { outside: async (address) => { called.push(address); return null; }, outsideBytes: async (address) => { called.push(address); return null; } });
    const door = fieldDoor();
    expect(door).not.toBeNull();
    expect(await door!.json('index.json')).toBeNull();
    expect(called).toContain(`${DATA_REPO}index.json`);
    createSource(config, parseAddress('/map?mode=capture&layer=cloud', config), { outside: async () => null, outsideBytes: async () => null });
    expect(fieldDoor()).toBeNull();
  });

  // D583, item 6 (Dec 11, 2026): a recorded day's Map drew no cloud bank. Its instant is not the shipped made day's,
  // so the drawers' first read gives nothing; the source now opens the door on the day's own kept fields, of this site.
  it('a recorded day: the source opens the door on the day\'s own kept fields, and the cloud field of its instant comes through it', async () => {
    const ROOT = join(__dirname, '..'), id = '20261206T0001Z', DAY_TWO = Date.parse('2026-12-06T00:01:00Z');
    if (!existsSync(join(ROOT, 'data', 'recorded', id, 'fields', 'index.json'))) return;
    const asked: string[] = [];
    const sameOrigin = async (file: string): Promise<unknown> => { asked.push(file); return existsSync(join(ROOT, file)) ? JSON.parse(readFileSync(join(ROOT, file), 'utf8')) : null; };
    const sameOriginBytes = async (file: string): Promise<Uint8Array | null> => { asked.push(file); return existsSync(join(ROOT, file)) ? new Uint8Array(readFileSync(join(ROOT, file))) : null; };
    const address = parseAddress(`/map?recorded=${id}&layer=cloud`, config);
    const source = createSource(config, address, { sameOrigin, sameOriginBytes });
    expect(fieldDoor()).toBeNull();
    await source.load(address);
    expect(fieldDoor()).not.toBeNull();
    // The shipped made day holds nothing for this instant: the bank's own read (`readLayerAtStep`) goes through the door.
    expect(await readLayerShown('cloud', DAY_TWO, json, bytes)).not.toBeNull();
    const cloud = await readLayerAtStep('cloud', DAY_TWO, 0, json, bytes);
    expect(cloud?.picture.width).toBeGreaterThan(0);
    expect(cloud?.meta.layers.cloud).toBeDefined();
    const later = await readLayerAtStep('cloud', DAY_TWO, 3, json, bytes);
    expect(later?.family).toBe('forecast');
    // Every file asked for is of this site, under the day's own folder; a file the manifest does not list is not asked for.
    for (const file of asked) expect(file.startsWith(`data/recorded/${id}/`)).toBe(true);
    expect(await fieldDoor()!.json('not-kept.json')).toBeNull();
    expect(asked).not.toContain(`data/recorded/${id}/fields/not-kept.json`);
    // The address leaves the recorded day: the page's own door stands again (shut here: this page was not made Live).
    await source.load(parseAddress('/map?mode=capture&layer=cloud', config));
    expect(fieldDoor()).toBeNull();
    await source.load(address);
    expect(fieldDoor()).not.toBeNull();
  });
});
