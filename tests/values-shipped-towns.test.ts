// THE SHIPPED SETS' TOWNS (src/data/shippedTowns.ts, written by scripts/values/shipped-towns.mjs): the places of the baked
// place list a shipped set can ask for, a small piece of the site, so that the page of a shipped set does not fetch the whole
// list (32,074 places). Held here:
//   1. the file is to the letter what the rule gives from the list and the folders, and the rule's reach is no shorter than
//      any reader's (a storm's place, its next town, the names of its words);
//   2. every shipped set's values with the towns are the values with the whole list, and so are the cities the Map reads
//      its fields under, with every place of the set saved or with none;
//   3. the source reads a shipped set by the towns and never asks for the whole list on Now, Storm or the Map; Search asks
//      for the whole list once, however much is typed, and Places asks for it once; a list handed in is the list for all.
// What the BUILT page asks for is proved on the build: tests/values-built-towns.mjs.
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { beforeEach, describe, expect, it, vi } from 'vitest';
// @ts-expect-error a plain Node module, the script that writes the file
import { PLACES_FILE, TOWNS_FILE, fromRepo, setFolders, townsOf, townsText } from '../scripts/values/shipped-towns.mjs';
import { parseAddress } from '../src/app/address';
import { loadConfig } from '../src/core/config';
import * as load from '../src/data/load';
import * as words from '../src/data/mapWords';
import * as parse from '../src/data/parse';
import * as list from '../src/data/places';
import TOWNS from '../src/data/shippedTowns';
import { createSource } from '../src/data/source';
import * as storm from '../src/data/storm';
import * as values from '../src/data/values';

/** How often each piece was asked for: the whole list and the towns. */
const asked = vi.hoisted(() => ({ list: 0, towns: 0 }));
vi.mock('../src/data/shipped', async (importOriginal) => {
  const real = await importOriginal<typeof import('../src/data/shipped')>();
  return { ...real, shippedPlaces: () => ((asked.list += 1), real.shippedPlaces()), shippedTowns: () => ((asked.towns += 1), real.shippedTowns()) };
});

const ROOT = join(__dirname, '..');
const config = loadConfig();
const INSTANT = Date.parse(config.showcase.moment);
const whole = list.parsePlaces(JSON.parse(readFileSync(join(ROOT, PLACES_FILE as string), 'utf8')));
const folders = (setFolders as () => string[])();
const readJson = fromRepo as (address: string) => Promise<unknown | null>;
const at = (address: string) => parseAddress(address, config);
/** Lets the pieces asked for land: the import of a piece, its parse and the telling. */
const settle = async () => {
  for (let turn = 0; turn < 20; turn += 1) await new Promise<void>((resolve) => setTimeout(resolve, 0));
};

beforeEach(() => {
  asked.list = 0;
  asked.towns = 0;
});

describe('the shipped sets\' towns: the file and the rule', () => {
  it('the file is to the letter what the rule gives from the list and the folders', async () => {
    const kept = (await (townsOf as (data: object, places: list.Places) => Promise<number[]>)({ load, list, parse, storm, words, values }, whole));
    expect(readFileSync(join(ROOT, TOWNS_FILE as string), 'utf8')).toBe((townsText as (places: list.Places, at: number[]) => string)(whole, kept));
    expect(TOWNS.count).toBe(kept.length);
    expect(TOWNS.count).toBeLessThan(whole.count / 20);
    // In the list's own order, so the first of equals stays the first.
    expect(kept).toEqual([...kept].sort((a, b) => a - b));
    expect(TOWNS.name).toEqual(kept.map((i) => whole.name[i]));
    for (const column of [TOWNS.name, TOWNS.state, TOWNS.latitude, TOWNS.longitude, TOWNS.population]) expect(column.length).toBe(TOWNS.count);
  });
  it('the rule reaches as far as each reader of a storm: its place, its next town and the names of its words', () => {
    expect(list.NAMES_WITHIN_MILES).toBeGreaterThanOrEqual(list.STORM_PLACE_MILES);
    expect(list.NAMES_WITHIN_MILES).toBeGreaterThanOrEqual(list.NEXT_TOWN_MILES[1]);
  });
  it('the shipped sets hold a storm, so the proof below is of something', async () => {
    let storms = 0;
    for (const folder of folders) storms += load.setValues(await load.readSet(folder, readJson), 'showcase', { gazetteer: whole }).storms.length;
    expect(folders.length).toBeGreaterThan(20);
    expect(storms).toBeGreaterThan(1);
  });
});

describe('the shipped sets\' towns: every shipped set reads the same with them as with the whole list', () => {
  it.each(folders)('%s: its values, its storms\' cities and the headline cities', async (folder) => {
    const raw = await load.readSet(folder, readJson);
    expect(load.setValues(raw, 'showcase', { gazetteer: TOWNS })).toEqual(load.setValues(raw, 'showcase', { gazetteer: whole }));
    const manifest = load.parseManifest(raw.manifest, raw.files);
    expect(manifest.instantMs).not.toBeNull();
    expect(load.stormCitiesOf(raw, TOWNS, manifest.instantMs!)).toEqual(load.stormCitiesOf(raw, whole, manifest.instantMs!));
    // The places a visit may save: all of the set's, as the set gives them, and none.
    for (const saved of [manifest.places, manifest.places.filter((place) => place.saved !== false), []]) expect(words.headlineCities(saved, TOWNS)).toEqual(words.headlineCities(saved, whole));
  });
});

describe('the source: a shipped set asks for the towns, and Search and Places for the whole list', () => {
  it('Now, Storm and the Map of the showcase day: the towns once, the whole list never, and the storm has its place and its next town', async () => {
    const source = createSource(config, at('/?mode=capture'));
    for (const address of [at('/?mode=capture'), at('/storm?mode=capture&place=atlanta-ga'), at('/map?mode=capture&layer=wind')]) {
      await source.load(address);
      source.values(address, INSTANT);
      await settle();
    }
    const v = source.values(at('/storm?mode=capture&place=atlanta-ga'), INSTANT);
    expect(v.get('storm.place')?.text).toBe('Atlanta');
    expect(v.get('storm.toward')?.text).toBe('Toward Athens');
    expect(v.get('warning.text')?.text).toBe('At 9:38 PM EDT, a severe thunderstorm was located over Decatur, moving northeast at 25 mph.');
    expect(asked).toEqual({ list: 0, towns: 1 });
  });
  it('a kind\'s set with a storm reads the towns too, and one with none asks for no place', async () => {
    const tornado = at('/storm?mode=capture&kind=tornado');
    const source = createSource(config, tornado);
    await source.load(tornado);
    expect(source.values(tornado, INSTANT).get('storm.place')?.text).toBeTruthy();
    expect(asked).toEqual({ list: 0, towns: 1 });
  });
  it('Search: the first text typed asks for the whole list once, and more typing asks for it no more', async () => {
    const typing = (typed: string) => at(`/search?mode=capture&q=${encodeURIComponent(typed)}`);
    const now = at('/?mode=capture');
    const source = createSource(config, now);
    await source.load(now);
    source.values(now, INSTANT);
    await settle();
    expect(asked.list).toBe(0);
    await source.load(typing('Sea'));
    source.values(typing('Sea'), INSTANT);
    await settle();
    expect(asked.list).toBe(1);
    const rows = (typed: string) => {
      const v = source.values(typing(typed), INSTANT);
      return Array.from({ length: v.count('result') }, (_, i) => `${v.get(`result[${i}].name`)?.text} ${String(v.get(`result[${i}].state`)?.raw)}`);
    };
    // The list lands (1.8 MB read from the repo's folder), and the rows are of the whole list: a town no shipped set asks for is among them.
    await vi.waitFor(() => expect(rows('Sea').length).toBeGreaterThan(0), { timeout: 20000, interval: 20 });
    expect(rows('Sea')).toEqual(['Seattle WA', 'SeaTac WA', 'Seaside CA', 'Seal Beach CA', 'Searcy AR', 'Seagoville TX']);
    expect(rows('Baton')).toEqual(['Baton Rouge LA']);
    expect(TOWNS.name).not.toContain('Baton Rouge');
    await settle();
    expect(asked).toEqual({ list: 1, towns: 1 });
  });
  it('Search and Places ask for the whole list as they open, before a letter is typed', async () => {
    for (const route of ['/search?mode=capture', '/places?mode=capture']) {
      asked.list = 0;
      const source = createSource(config, at(route));
      await source.load(at(route));
      source.values(at(route), INSTANT);
      source.values(at(route), INSTANT);
      await settle();
      expect(asked.list, route).toBe(1);
    }
  });
  it('a picture two readers of a shipped set ask for (the wind\'s: the storm\'s wind and the map\'s words) is asked of the host once', async () => {
    const pictures: string[] = [];
    const shippedBytes = async (address: string): Promise<Uint8Array | null> => {
      pictures.push(address);
      return existsSync(join(ROOT, address)) ? new Uint8Array(readFileSync(join(ROOT, address))) : null;
    };
    const now = at('/?mode=capture');
    const source = createSource(config, now, { shippedBytes });
    await source.load(now);
    expect(source.values(now, INSTANT).get('storm.wind' as never) ?? source.values(at('/storm?mode=capture&place=atlanta-ga'), INSTANT).get('storm.wind' as never)).toBeDefined();
    expect(pictures.filter((address) => /\/wind[^/]*\.png$/.test(address)).length).toBeGreaterThan(0);
    expect(pictures.filter((address, n) => pictures.indexOf(address) !== n)).toEqual([]);
  });
  it('a list handed in is the list for a shipped set too: the towns are not asked for', async () => {
    let given = 0;
    const address = at('/storm?mode=capture&place=atlanta-ga');
    const source = createSource(config, address, { places: async () => ((given += 1), null) });
    await source.load(address);
    const v = source.values(address, INSTANT);
    expect(v.get('storm.toward')).toBeUndefined();
    expect(v.get('storm.place')?.text).toBe('DeKalb');
    expect(given).toBe(1);
    expect(asked).toEqual({ list: 0, towns: 0 });
  });
});
