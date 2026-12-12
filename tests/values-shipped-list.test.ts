// THE SETS' OWN LIST (src/data/shippedList.ts) is written from the folders by scripts/values/shipped-pictures.mjs: the address
// on the app's own origin of every file of JSON of a shipped set, so that the program carries no name of a set's file and the
// list is a piece of the site that is data. Held here: the file is to the letter what the folders give; it names every file of
// JSON of the showcase day and of each kind's set and no other, each kept a file of its own; the page's reader reads a listed
// file through the list from the app's own origin and answers any other path with nothing, without a request; the page's
// options hand that reader to the source; and the source itself holds no default (with no reader given, no set is shipped).
// What the BUILT page gives is proved on the build: tests/values-built-list.mjs.
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { afterEach, describe, expect, it, vi } from 'vitest';
// @ts-expect-error a plain Node module, the script that writes the lists
import { SETS_LIST, listText } from '../scripts/values/shipped-pictures.mjs';
import { parseAddress } from '../src/app/address';
import type { AppConfig } from '../src/core/config';
import { browserOptions } from '../src/data/browser';
import { shippedReader } from '../src/data/shipped';
import list from '../src/data/shippedList';
import { readJson } from './helpers';

const ROOT = join(__dirname, '..');
const config = readJson<AppConfig>('config/showcase.json');
const sets = SETS_LIST as { file: string; has(path: string): string | null };
const text = readFileSync(join(ROOT, sets.file), 'utf8');

/** Every file under a folder of the repo, by its path from the root. */
function filesUnder(folder: string): string[] {
  return readdirSync(join(ROOT, folder), { withFileTypes: true }).flatMap((entry) => (entry.isDirectory() ? filesUnder(`${folder}/${entry.name}`) : [`${folder}/${entry.name}`]));
}

afterEach(() => vi.unstubAllGlobals());

describe('the sets\' own list', () => {
  it('is to the letter what the folders give', () => {
    expect(sets.file).toBe('src/data/shippedList.ts');
    expect(text).toBe((listText as (list: unknown) => string)(sets));
  });

  it('names every file of JSON of the showcase day and of each kind\'s set and no other, each a file of its own', () => {
    const there = [...filesUnder('data/showcase/day'), ...filesUnder('data/showcase/kinds')].filter((file) => file.endsWith('.json')).sort();
    expect(Object.keys(list).sort()).toEqual(there);
    expect(there.length).toBe(385);
    // Each kind's set and the day's own begin with a manifest.
    for (const kind of Object.keys(config.kinds)) expect(list[`data/showcase/kinds/${kind}/manifest.json`], kind).toBeTypeOf('string');
    expect(list['data/showcase/day/manifest.json']).toBeTypeOf('string');
    // No recorded day, no picture, nothing outside the two folders.
    expect(Object.keys(list).filter((file) => !/^data\/showcase\/(day|kinds\/[^/]+)\/.+\.json$/.test(file))).toEqual([]);
    // Every line is an import of a file that is there, kept a file however small, or its name.
    const imports = text.split('\n').filter((line) => line.startsWith('import '));
    expect(imports.length).toBe(there.length);
    for (const line of imports) {
      const brings = /^import p\d+ from '\.\.\/\.\.\/([^'?]+)\?url&no-inline';$/.exec(line);
      expect(brings, line).not.toBeNull();
      expect(existsSync(join(ROOT, brings![1]!)), line).toBe(true);
    }
  });

  it('the page\'s reader reads a listed file through the list, and answers any other path with nothing and no request', async () => {
    const asked: string[] = [];
    vi.stubGlobal('fetch', async (at: string) => { asked.push(at); return { ok: true, status: 200, json: async () => ({ read: at }) }; });
    const file = 'data/showcase/day/manifest.json';
    expect(await shippedReader(file)).toEqual({ read: list[file] });
    expect(asked).toEqual([list[file]]);
    expect(list[file]).toMatch(/manifest/);
    for (const other of ['', 'data/showcase/day/none.json', 'data/recorded/20260702/manifest.json', 'data/showcase/recorded-facts.json', 'data/places/places.json']) expect(await shippedReader(other), other).toBeNull();
    expect(asked.length).toBe(1);
  });

  it('a listed file the host does not answer is an error, never an empty set, and the next ask goes to the host again', async () => {
    // A file no other test here has read: the reader keeps an answer it was given.
    const file = `data/showcase/kinds/${Object.keys(config.kinds)[0]!}/manifest.json`;
    vi.stubGlobal('fetch', async () => ({ ok: false, status: 404, json: async () => null }));
    await expect(shippedReader(file)).rejects.toThrow(`${file}: 404`);
    const asked: string[] = [];
    vi.stubGlobal('fetch', async (at: string) => { asked.push(at); return { ok: true, status: 200, json: async () => ({ read: at }) }; });
    expect(await shippedReader(file)).toEqual({ read: list[file] });
    expect(asked).toEqual([list[file]]);
  });

  it('a file asked for again, at once or later, is one request and the one answer', async () => {
    const file = `data/showcase/kinds/${Object.keys(config.kinds)[1]!}/manifest.json`;
    const asked: string[] = [];
    vi.stubGlobal('fetch', async (at: string) => { asked.push(at); return { ok: true, status: 200, json: async () => ({ read: at }) }; });
    const [first, beside] = await Promise.all([shippedReader(file), shippedReader(file)]);
    const later = await shippedReader(file);
    expect(asked).toEqual([list[file]]);
    expect(first).toEqual({ read: list[file] });
    expect(beside).toBe(first);
    expect(later).toBe(first);
  });

  it('the page\'s options hand that reader to the source, and ask for the list as they are made', () => {
    const made = browserOptions({ fetch: async () => ({ ok: false, json: async () => null, arrayBuffer: async () => new ArrayBuffer(0) }), root: 'http://127.0.0.1:1/', clock: null, nextFrame: null });
    expect(made.shipped).toBe(shippedReader);
  });

  it('the source holds no default: given no reader, no set is shipped', async () => {
    // The source as it is written, not as tests/shipped.setup.ts hands it to every other test.
    const real = await vi.importActual<typeof import('../src/data/source')>('../src/data/source');
    const address = parseAddress('/?mode=capture', config);
    const bare = real.createSource(config, address);
    await bare.load(address);
    expect(bare.values(address, Date.parse(config.showcase.moment)).get('now.temp')).toBeUndefined();
    const given = real.createSource(config, address, { shipped: async (file) => (existsSync(join(ROOT, file)) ? JSON.parse(readFileSync(join(ROOT, file), 'utf8')) : null) });
    await given.load(address);
    expect(given.values(address, Date.parse(config.showcase.moment)).get('now.temp')).toBeDefined();
  });
});
