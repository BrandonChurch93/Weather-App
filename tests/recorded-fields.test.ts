import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { loadConfig } from '../src/core/config';
import { parseAddress } from '../src/app/address';
import { createSource } from '../src/data/source';
import { sameOriginBytesReader } from '../src/data/browser';

const config = loadConfig();
const ROOT = join(__dirname, '..');
const at = (address: string) => parseAddress(address, config);
const ID = '20261205T0639Z';
const DAY = `data/recorded/${ID}`;
const SHOWCASE_FIELDS = 'data/showcase/day/fields';
const INSTANT = Date.parse('2026-12-05T06:39:00Z');
const HOUR = 3600 * 1000;

const json = (path: string): unknown | null => (existsSync(join(ROOT, path)) ? JSON.parse(readFileSync(join(ROOT, path), 'utf8')) : null);
const bytesOf = (path: string): Uint8Array | null => (existsSync(join(ROOT, path)) ? new Uint8Array(readFileSync(join(ROOT, path))) : null);

describe('a recorded day and its map fields (DATA 10.12)', () => {
  it('the committed day holds no fields: it plays, and nothing under fields/ is asked for beyond the two files every set names', async () => {
    const asked: string[] = [];
    const pictures: string[] = [];
    const address = at(`/pressure?recorded=${ID}`);
    const source = createSource(config, address, {
      sameOrigin: async (path) => (asked.push(path), json(path)),
      sameOriginBytes: async (path) => (pictures.push(path), bytesOf(path)),
    });
    await source.load(address);
    const v = source.values(address, INSTANT);
    expect(v.recorded).toBe(ID);
    expect(v.get('now.temp')?.text).toMatch(/^-?\d+°$/);
    expect(v.get('hour[0].pres')?.text).toMatch(/^\d\d\.\d\d$/);
    // No field: the later columns of the hour pressure are absent, and the map has no words on temperature.
    expect([2, 3, 4, 5, 6, 7, 8].map((k) => v.get(`hour[${k}].pres`))).toEqual([undefined, undefined, undefined, undefined, undefined, undefined, undefined]);
    const map = at(`/map?layer=temperature&recorded=${ID}`);
    await source.load(map);
    expect(source.values(map, INSTANT).get('map.headline')).toBeUndefined();
    expect(pictures).toEqual([]);
    expect(asked.filter((path) => path.includes('/fields/')).sort()).toEqual([`${DAY}/fields/sky/aurora.json`, `${DAY}/fields/storms/index.json`]);
  });

  // A day as the recorder now writes it: the committed day's replies, and under fields/ the data repo's files at
  // the paths it publishes them. The field files here are the showcase day's with every time moved by whole hours
  // so that they are of the recorded instant, and without the mark of an authored file. Like the recorder, the
  // folder keeps the forecast steps to 6 hours after the instant while index.json still names all of them.
  const SHIFT = Date.parse('2026-12-05T06:42:00Z') - Date.parse(config.showcase.moment);
  const moved = (text: string): string => text.replace(/\d{4}-\d\d-\d\dT\d\d:\d\d:\d\d(?:\.\d+)?Z/g, (iso) => new Date(Date.parse(iso) + SHIFT).toISOString().replace('.000Z', 'Z'));
  const fieldJson = (path: string, authored = false): unknown | null => {
    const file = join(ROOT, SHOWCASE_FIELDS, path);
    if (!existsSync(file)) return null;
    const raw = JSON.parse(moved(readFileSync(file, 'utf8'))) as Record<string, unknown>;
    if (!authored) delete raw.authored;
    return raw;
  };
  const index = fieldJson('index.json') as { families: Record<string, { files: ({ path: string; valid: string } | { valid: string; files: string[] })[] }> };
  const keptFields = ['index.json', 'rain/meta.json'];
  for (const [family, of] of Object.entries(index.families)) {
    if (family === 'now' || family === 'forecast') keptFields.push((of as unknown as { meta: string }).meta);
    for (const entry of of.files) {
      if ('path' in entry) keptFields.push(entry.path);
      else if (Date.parse(entry.valid) <= INSTANT + 6 * HOUR) keptFields.push(...entry.files);
    }
  }
  const manifestWith = (fields: readonly string[]): unknown => {
    const manifest = json(`${DAY}/manifest.json`) as { files: { path: string }[] };
    return { ...manifest, files: [...manifest.files, ...fields.map((path) => ({ path: `fields/${path}` }))] };
  };
  const day = (authored = false) => {
    const asked: string[] = [];
    const pictures: string[] = [];
    const address = at(`/pressure?recorded=${ID}`);
    const source = createSource(config, address, {
      sameOrigin: async (path) => {
        asked.push(path);
        if (path === `${DAY}/manifest.json`) return manifestWith(keptFields);
        if (path.startsWith(`${DAY}/fields/`)) return keptFields.includes(path.slice(`${DAY}/fields/`.length)) ? fieldJson(path.slice(`${DAY}/fields/`.length), authored && path.endsWith('fields/index.json')) : null;
        return json(path);
      },
      sameOriginBytes: async (path) => {
        pictures.push(path);
        const inFields = path.slice(`${DAY}/fields/`.length);
        return keptFields.includes(inFields) ? bytesOf(join(SHOWCASE_FIELDS, inFields)) : null;
      },
    });
    return { source, address, asked, pictures };
  };

  it('a day that holds fields: the hour pressure reads its steps from the folder, and a step the index names but the folder does not keep is skipped', async () => {
    expect(keptFields.some((path) => path.endsWith('pres-f13.png'))).toBe(true);
    expect(keptFields.some((path) => path.endsWith('pres-f14.png'))).toBe(false);
    const { source, address, pictures } = day();
    await source.load(address);
    const v = source.values(address, INSTANT);
    expect(v.recorded).toBe(ID);
    const now = Number(v.get('hour[0].pres')?.text);
    // S(1) to S(5) are kept; S(6) and S(7) are named by index.json and not kept (6.5).
    const later = [2, 3, 4, 5, 6].map((k) => v.get(`hour[${k}].pres`)?.text);
    expect(later.every((text) => typeof text === 'string' && /^\d\d\.\d\d$/.test(text))).toBe(true);
    // The showcase field rises by 0.01 in an hour: the same steps, on the recorded reading.
    expect(later.map((text) => Math.round((Number(text) - now) * 100))).toEqual([0, 1, 2, 3, 4]);
    expect([7, 8].map((k) => v.get(`hour[${k}].pres`))).toEqual([undefined, undefined]);
    // Every picture asked for is one the manifest lists: a path the folder does not keep is never fetched.
    expect(pictures.length).toBeGreaterThan(0);
    expect(pictures.filter((path) => !keptFields.includes(path.slice(`${DAY}/fields/`.length)))).toEqual([]);
    expect(pictures.every((path) => path.startsWith(`${DAY}/fields/`))).toBe(true);
  });

  it('19 (SCREENS 7): pres.next6 is written only with column 7 of the hour chart, and is then column 7 minus column 1 as shown', async () => {
    // The folder as the recorder keeps it (6 hours after the instant) stops one step short of column 7: no pres.next6.
    const { source, address } = day();
    await source.load(address);
    const short = source.values(address, INSTANT);
    expect(short.get('hour[7].pres')).toBeUndefined();
    expect(short.get('pres.next6')).toBeUndefined();
    // The same day keeping one step more: the column is there and the change is the difference of the two columns.
    const step6 = index.families.forecast!.files.filter((entry): entry is { valid: string; files: string[] } => 'files' in entry).find((entry) => Date.parse(entry.valid) > INSTANT + 6 * HOUR)!;
    keptFields.push(...step6.files);
    try {
      const longer = day();
      await longer.source.load(longer.address);
      const v = longer.source.values(longer.address, INSTANT);
      const [first, seventh] = [v.get('hour[0].pres')?.text, v.get('hour[7].pres')?.text];
      expect(seventh).toMatch(/^\d\d\.\d\d$/);
      expect(Math.round((Number(seventh) - Number(first)) * 100)).toBe(5);
      expect(v.get('pres.next6')?.text).toBe('+0.05 in');
    } finally {
      keptFields.splice(keptFields.length - step6.files.length);
    }
  });

  it('a day that holds fields: the map has its words on temperature, wind and cloud from the day\'s own fields', async () => {
    const { source } = day();
    const words = async (layer: string) => {
      const address = at(`/map?layer=${layer}&recorded=${ID}`);
      await source.load(address);
      const v = source.values(address, INSTANT);
      return [v.get('map.headline')?.text, v.get('map.line')?.text];
    };
    expect((await words('temperature'))[0]).toBe('Heat in the Southwest.');
    expect((await words('temperature'))[1]).toMatch(/^103° in Phoenix\./);
    expect((await words('wind'))[0]).toBe('Wind across the Plains.');
    expect((await words('cloud'))[0]).toBe('Cloud over the Great Lakes.');
  });

  it('an authored field file in a recorded folder is not read (10.1): the day plays without fields and says so in the log', async () => {
    const { source, address, pictures } = day(true);
    await source.load(address);
    const v = source.values(address, INSTANT);
    expect(v.recorded).toBe(ID);
    expect(v.get('hour[0].pres')?.text).toMatch(/^\d\d\.\d\d$/);
    expect(v.get('hour[2].pres')).toBeUndefined();
    expect(pictures).toEqual([]);
    expect(source.log().join('\n')).toContain('holds an authored field file');
  });

  it('with no reader of pictures a day that holds fields plays without them', async () => {
    const address = at(`/pressure?recorded=${ID}`);
    const source = createSource(config, address, { sameOrigin: async (path) => (path === `${DAY}/manifest.json` ? manifestWith(keptFields) : path.startsWith(`${DAY}/fields/`) ? fieldJson(path.slice(`${DAY}/fields/`.length)) : json(path)) });
    await source.load(address);
    const v = source.values(address, INSTANT);
    expect(v.recorded).toBe(ID);
    expect(v.get('hour[2].pres')).toBeUndefined();
  });

  it('the reader of pictures of the app\'s own origin gives bytes for a picture and nothing for the app\'s page or a missing file', async () => {
    const png = bytesOf(join(SHOWCASE_FIELDS, 'now/2026061902/temp.png'))!;
    const reply = (ok: boolean, body: Uint8Array) => ({ ok, arrayBuffer: async () => body.buffer.slice(body.byteOffset, body.byteOffset + body.byteLength) }) as unknown as Response;
    const asked: string[] = [];
    const fetchOf = (async (address: string) => {
      asked.push(address);
      if (address.endsWith('temp.png')) return reply(true, png);
      if (address.endsWith('page.png')) return reply(true, new TextEncoder().encode('<!doctype html><title>Weather</title>'));
      return reply(false, new Uint8Array());
    }) as unknown as typeof fetch;
    const read = sameOriginBytesReader(fetchOf, 'https://app.invalid/weather/');
    expect((await read(`${DAY}/fields/now/2026120507/temp.png`))?.length).toBe(png.length);
    expect(await read(`${DAY}/fields/now/2026120507/page.png`)).toBeNull();
    expect(await read(`${DAY}/fields/now/2026120507/none.png`)).toBeNull();
    expect(asked[0]).toBe(`https://app.invalid/weather/${DAY}/fields/now/2026120507/temp.png`);
  });
});
