// LAB (fault row 537, ruling D974): the hour pressure of a place outside the lower 48, read from the far field
// (src/data/farPressure.ts). The field of these tests is made here by a rule, so each value asked is known; one
// more case reads the files the lab bake wrote (lab/sources/far-sample) with the app's own reader.
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { deflateSync } from 'node:zlib';
import { describe, expect, it } from 'vitest';
import { loadConfig } from '../src/core/config';
import { FAR_ASK_AGAIN_MS, FAR_INDEX, FAR_ROUND_CALLS, farGate, farIndexYoung, farStepsOf, farValueAt, isFarPlace, parseFarIndex, parseFarMeta, pressureStepsWithFar } from '../src/data/farPressure';
import { decodePng } from '../src/data/fields';
import { DATA_REPO_HOST, REPO_ROUND_CALLS, ceilingOf, lawfulMinute, repoRoundCalls, screenValues, setValues } from '../src/data/load';
import type { Values } from '../src/ui/screens/contract';
import { diskSet, fromDisk, SHOWCASE } from './dataSet';

const ROOT = join(__dirname, '..');
const HOUR = 3600000;
const SOUTH = 17, NORTH = 72, WEST = 172, CELL = 0.25, COLUMNS = 497, ROWS = 221;
const OFFSET = 400, STEP = 0.02, NO_DATA = 65535;
const BOXES: [number, number, number, number][] = [[50, 72, 172, 230], [18, 23.5, 199, 206], [17, 19.5, 291.5, 296]];
const ANCHORAGE = { id: 'anchorage-ak', latitude: 61.2181, longitude: -149.9003 };
const HONOLULU = { id: 'honolulu-hi', latitude: 21.3069, longitude: -157.8583 };
const SAN_JUAN = { id: 'san-juan-pr', latitude: 18.4655, longitude: -66.1057 };
const DENVER = { id: 'denver-co', latitude: 39.7392, longitude: -104.9903 };

/** The made field: a plane over latitude and longitude that rises 0.5 hPa an hour, so a blend of four cells is the plane itself. */
const rule = (latitude: number, east: number, k: number): number => 900 + latitude + 0.25 * (east - WEST) + 0.5 * k;
const east = (longitude: number): number => ((longitude % 360) + 360) % 360;

const crcTable = Array.from({ length: 256 }, (_, n) => {
  let c = n;
  for (let k = 0; k < 8; k += 1) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
  return c >>> 0;
});
const crc = (bytes: Uint8Array): number => {
  let c = 0xffffffff;
  for (const b of bytes) c = crcTable[(c ^ b) & 255]! ^ (c >>> 8);
  return (c ^ 0xffffffff) >>> 0;
};
const chunk = (type: string, data: Uint8Array): Uint8Array => {
  const out = new Uint8Array(12 + data.length);
  const view = new DataView(out.buffer);
  view.setUint32(0, data.length);
  for (let i = 0; i < 4; i += 1) out[4 + i] = type.charCodeAt(i);
  out.set(data, 8);
  view.setUint32(8 + data.length, crc(out.subarray(4, 8 + data.length)));
  return out;
};
/** The picture of hour k as the bake writes it: 8 bit RGB, north row first, red high byte, green low byte. */
function pictureOf(k: number): Uint8Array {
  const raw = new Uint8Array(ROWS * (1 + COLUMNS * 3));
  for (let row = 0; row < ROWS; row += 1) {
    const latitude = NORTH - CELL * row;
    for (let column = 0; column < COLUMNS; column += 1) {
      const lon = WEST + CELL * column;
      const inside = BOXES.some(([s, n, w, e]) => latitude >= s && latitude <= n && lon >= w && lon <= e);
      const stored = inside ? Math.round((rule(latitude, lon, k) - OFFSET) / STEP) : NO_DATA;
      const at = row * (1 + COLUMNS * 3) + 1 + column * 3;
      raw[at] = stored >> 8;
      raw[at + 1] = stored & 255;
    }
  }
  const head = new Uint8Array(13);
  const view = new DataView(head.buffer);
  view.setUint32(0, COLUMNS);
  view.setUint32(4, ROWS);
  head[8] = 8;
  head[9] = 2;
  const parts = [new Uint8Array([137, 80, 78, 71, 13, 10, 26, 10]), chunk('IHDR', head), chunk('IDAT', new Uint8Array(deflateSync(raw))), chunk('IEND', new Uint8Array(0))];
  const out = new Uint8Array(parts.reduce((n, p) => n + p.length, 0));
  let at = 0;
  for (const p of parts) {
    out.set(p, at);
    at += p.length;
  }
  return out;
}
const META = {
  schema: 1,
  grid: { projection: 'latitude_longitude', firstPoint: { latitude: SOUTH, longitude: WEST - 360, corner: 'south-west' }, cellDegrees: CELL, columns: COLUMNS, rows: ROWS },
  layers: { pres: { unit: 'hPa', columns: COLUMNS, rows: ROWS, stride: 1, centreOfFirstCell: 0, channels: [{ name: 'pressure', offset: OFFSET, step: STEP, bytes: 2 }], noData: NO_DATA } },
};
const T0 = Date.parse('2026-12-13T09:00:00Z');
const iso = (ms: number): string => new Date(ms).toISOString().replace('.000Z', 'Z');
/** A far field of `hours` pictures from T0, made `madeBefore` hours before T0 from a run `runBefore` hours before T0; `without` drops those hours. */
function far(hours = 10, madeBefore = 1, without: number[] = [], runBefore: number | null = 9) {
  const files = Array.from({ length: hours }, (_, k) => ({ path: `far/x/pres-f${k}.png`, valid: iso(T0 + k * HOUR) })).filter((_, k) => !without.includes(k));
  const asked: string[] = [];
  const readJson = async (path: string): Promise<unknown | null> => {
    asked.push(path);
    if (path === FAR_INDEX) return { schema: 1, generated: iso(T0 - madeBefore * HOUR), run: '2026121300', ...(runBefore === null ? {} : { runTime: iso(T0 - runBefore * HOUR) }), meta: 'far/x/meta.json', files };
    return path === 'far/x/meta.json' ? META : null;
  };
  const readBytes = async (path: string): Promise<Uint8Array | null> => {
    asked.push(path);
    const found = /^far\/x\/pres-f(\d+)\.png$/.exec(path);
    return found ? pictureOf(Number(found[1])) : null;
  };
  return { readJson, readBytes, asked };
}

describe('LAB far pressure: the shapes', () => {
  it('reads a grid of latitude and longitude and refuses the country\'s own projection', () => {
    const meta = parseFarMeta(META)!;
    expect([meta.firstLatitude, meta.firstLongitude, meta.cellDegrees, meta.layer.columns, meta.layer.rows, meta.layer.bytes]).toEqual([17, -188, 0.25, 497, 221, 2]);
    expect(parseFarMeta({ ...META, grid: { ...META.grid, projection: 'lambert_conformal' } })).toBeNull();
    expect(parseFarMeta({ grid: META.grid, layers: {} })).toBeNull();
    expect(parseFarMeta(null)).toBeNull();
  });
  it('reads the list, leaves out an entry with no time, and refuses a list with no meta', () => {
    const index = parseFarIndex({ generated: '2026-12-13T09:09:21Z', meta: 'far/x/meta.json', files: [{ path: 'a.png', valid: '2026-12-13T09:00:00Z' }, { path: 'b.png' }, { path: 'c.png', valid: 'soon' }] })!;
    expect(index.files).toEqual([{ path: 'a.png', validMs: T0 }]);
    expect(index.generatedMs).toBe(Date.parse('2026-12-13T09:09:21Z'));
    expect(parseFarIndex({ files: [] })).toBeNull();
    expect(parseFarIndex(null)).toBeNull();
  });
});

describe('LAB far pressure: a value at a place', () => {
  it('Anchorage, Honolulu and San Juan read the field\'s own value there; Denver and the open sea read nothing', async () => {
    const meta = parseFarMeta(META)!;
    const picture = await decodePng(pictureOf(0));
    expect([picture.width, picture.height, picture.channels]).toEqual([COLUMNS, ROWS, 3]);
    for (const place of [ANCHORAGE, HONOLULU, SAN_JUAN]) {
      // Within the packing step of 0.02 hPa.
      expect(Math.abs(farValueAt(meta, picture, place.latitude, place.longitude)! - rule(place.latitude, east(place.longitude), 0))).toBeLessThan(0.011);
    }
    expect(farValueAt(meta, picture, DENVER.latitude, DENVER.longitude)).toBeNull();
    expect(farValueAt(meta, picture, 30, -150)).toBeNull();
    expect(farValueAt(meta, picture, 10, -150)).toBeNull();
    expect(farValueAt(meta, picture, 80, -150)).toBeNull();
    // West of the date line: Adak, 51.88 N 176.66 W.
    expect(Math.abs(farValueAt(meta, picture, 51.88, -176.66)! - rule(51.88, east(-176.66), 0))).toBeLessThan(0.011);
  });
});

describe('LAB far pressure: the eight steps', () => {
  it('each far place gets S(0) to S(7), rising 0.5 hPa an hour as the made field does; Denver gets none', async () => {
    const { readJson, readBytes } = far();
    const steps = await farStepsOf([ANCHORAGE, HONOLULU, SAN_JUAN, DENVER], T0 + 10 * 60000, readJson, readBytes);
    expect(Object.keys(steps).sort()).toEqual(['anchorage-ak', 'honolulu-hi', 'san-juan-pr']);
    for (const id of Object.keys(steps)) {
      expect(steps[id]).toHaveLength(8);
      for (let k = 1; k < 8; k += 1) expect(steps[id]![k]! - steps[id]![0]!).toBeCloseTo(0.5 * k, 1);
    }
  });
  it('S(0) is the whole hour nearest the instant: at 40 past, the next hour', async () => {
    const { readJson, readBytes } = far();
    const early = await farStepsOf([ANCHORAGE], T0 + 20 * 60000, readJson, readBytes);
    const late = await farStepsOf([ANCHORAGE], T0 + 40 * 60000, readJson, readBytes);
    expect(late['anchorage-ak']![0]! - early['anchorage-ak']![0]!).toBeCloseTo(0.5, 1);
  });
  it('an hour the list does not hold is an empty step, and with no S(0) the place gets nothing', async () => {
    const gap = far(10, 1, [3]);
    const steps = await farStepsOf([ANCHORAGE], T0, gap.readJson, gap.readBytes);
    expect(steps['anchorage-ak']![3]).toBeNull();
    expect(steps['anchorage-ak']![4]).not.toBeNull();
    const none = far(10, 1, [0]);
    expect(await farStepsOf([ANCHORAGE], T0, none.readJson, none.readBytes)).toEqual({});
    const short = far(5);
    const few = await farStepsOf([ANCHORAGE], T0, short.readJson, short.readBytes);
    expect(few['anchorage-ak']!.map((s) => s !== null)).toEqual([true, true, true, true, true, false, false, false]);
  });
  it('a list made over 12 hours before the instant is not read, and no picture is fetched for it', async () => {
    const old = far(30, 1);
    expect(await farStepsOf([ANCHORAGE], T0 + 12 * HOUR, old.readJson, old.readBytes)).toEqual({});
    expect(old.asked).toEqual([FAR_INDEX]);
    const young = far(30, 1);
    expect(Object.keys(await farStepsOf([ANCHORAGE], T0 + 10 * HOUR, young.readJson, young.readBytes))).toEqual(['anchorage-ak']);
  });
  it('with no list, or a list that is not one, nothing is read and nothing is thrown', async () => {
    expect(await farStepsOf([ANCHORAGE], T0, async () => null, async () => null)).toEqual({});
    expect(await farStepsOf([ANCHORAGE], T0, async () => ({ families: {} }), async () => null)).toEqual({});
    expect(await farStepsOf([ANCHORAGE], T0, async () => { throw new Error('offline'); }, async () => null)).toEqual({});
    expect(await farStepsOf([], T0, async () => { throw new Error('not asked'); }, async () => null)).toEqual({});
  });
});

// D1015 (c): 3.5's 12 hours against the made time and 24 hours against the run; after one list that is absent or old,
// the list is asked again no sooner than 10 minutes later in the session, and never tried a second time at once.
describe('far pressure: an old or absent list (D1015 c)', () => {
  it('the list carries both times, and is young only by both', () => {
    const index = parseFarIndex({ generated: '2026-12-13T08:00:00Z', runTime: '2026-12-13T00:00:00Z', meta: 'far/meta.json', files: [] })!;
    expect([index.generatedMs, index.runMs]).toEqual([Date.parse('2026-12-13T08:00:00Z'), Date.parse('2026-12-13T00:00:00Z')]);
    expect(farIndexYoung(index, Date.parse('2026-12-13T20:00:00Z'))).toBe(true);
    expect(farIndexYoung(index, Date.parse('2026-12-13T20:00:01Z'))).toBe(false);
    // made 2 hours before, from a run 25 hours old
    expect(farIndexYoung({ ...index, generatedMs: Date.parse('2026-12-13T23:00:00Z') }, Date.parse('2026-12-14T01:00:00Z'))).toBe(false);
    expect(farIndexYoung({ ...index, generatedMs: Date.parse('2026-12-13T22:00:00Z') }, Date.parse('2026-12-14T00:00:00Z'))).toBe(true);
    expect(farIndexYoung({ ...index, runMs: null }, Date.parse('2026-12-13T09:00:00Z'))).toBe(false);
    expect(farIndexYoung({ ...index, generatedMs: null }, Date.parse('2026-12-13T09:00:00Z'))).toBe(false);
  });
  it('a run over 24 hours old is refused though the list was made an hour before, and no picture is fetched', async () => {
    const old = far(10, 1, [], 25);
    expect(await farStepsOf([ANCHORAGE], T0, old.readJson, old.readBytes)).toEqual({});
    expect(old.asked).toEqual([FAR_INDEX]);
    const none = far(10, 1, [], null);
    expect(await farStepsOf([ANCHORAGE], T0, none.readJson, none.readBytes)).toEqual({});
    expect(none.asked).toEqual([FAR_INDEX]);
  });
  it('after one absent list the far field is not asked again for 10 minutes, then it is', async () => {
    const gate = farGate();
    let calls = 0;
    const absent = async (): Promise<unknown | null> => {
      calls += 1;
      return null;
    };
    const t = 1000000;
    expect(await farStepsOf([ANCHORAGE], T0, absent, async () => null, gate, t)).toEqual({});
    expect(calls).toBe(1);
    for (const later of [1000, 60000, 5 * 60000, FAR_ASK_AGAIN_MS - 1]) expect(await farStepsOf([ANCHORAGE], T0, absent, async () => null, gate, t + later)).toEqual({});
    expect(calls).toBe(1);
    // 10 minutes on the list is there: asked, read, and the place is answered.
    const made = far();
    expect(Object.keys(await farStepsOf([ANCHORAGE], T0, made.readJson, made.readBytes, gate, t + FAR_ASK_AGAIN_MS))).toEqual(['anchorage-ak']);
    expect(made.asked).toHaveLength(FAR_ROUND_CALLS);
    // A good list does not shut the gate: the next round asks again.
    expect(gate.shut(t + FAR_ASK_AGAIN_MS + 1)).toBe(false);
  });
  it('after one old list the same: one call, and none for 10 minutes', async () => {
    const gate = farGate();
    const old = far(30, 1);
    expect(await farStepsOf([ANCHORAGE], T0 + 12 * HOUR, old.readJson, old.readBytes, gate, 0)).toEqual({});
    expect(await farStepsOf([ANCHORAGE], T0 + 12 * HOUR, old.readJson, old.readBytes, gate, 9 * 60000)).toEqual({});
    expect(old.asked).toEqual([FAR_INDEX]);
    expect(await farStepsOf([ANCHORAGE], T0 + 12 * HOUR, old.readJson, old.readBytes, gate, 10 * 60000)).toEqual({});
    expect(old.asked).toEqual([FAR_INDEX, FAR_INDEX]);
  });
  it('the far list is read by its own reader, once, while the country\'s list keeps its reader', async () => {
    const nearAsked: string[] = [];
    const farAsked: string[] = [];
    const gate = farGate();
    const far2 = { readList: async (file: string) => { farAsked.push(file); return null; }, gate, nowMs: 0 };
    const steps = await pressureStepsWithFar([HONOLULU], T0, async (file) => { nearAsked.push(file); return null; }, async () => null, far2);
    expect(steps).toEqual({});
    expect(nearAsked).toEqual(['index.json']);
    expect(farAsked).toEqual([FAR_INDEX]);
  });
});

// D1015 (d): the schedule counts the far files for a far place only.
describe('far pressure: the schedule of calls (D1015 d)', () => {
  it('the three far places lie in the boxes; Denver, Seattle, Miami and the open sea do not', () => {
    expect([ANCHORAGE, HONOLULU, SAN_JUAN].map(isFarPlace)).toEqual([true, true, true]);
    expect(isFarPlace({ latitude: 51.88, longitude: -176.66 })).toBe(true); // Adak
    expect(isFarPlace({ latitude: 52.9, longitude: 172.9 })).toBe(true); // Attu, west of the date line
    expect(isFarPlace({ latitude: 18.34, longitude: -64.93 })).toBe(true); // Charlotte Amalie
    expect([DENVER, { latitude: 47.6062, longitude: -122.3321 }, { latitude: 25.7617, longitude: -80.1918 }, { latitude: 30, longitude: -150 }].map(isFarPlace)).toEqual([false, false, false, false]);
  });
  it('a far place adds the list, the meta file and 8 pictures to the round; Denver\'s count is unchanged', () => {
    expect(FAR_ROUND_CALLS).toBe(10);
    expect(repoRoundCalls(false)).toBe(REPO_ROUND_CALLS);
    expect(repoRoundCalls(false)).toBe(15);
    expect(repoRoundCalls(true)).toBe(25);
    expect(lawfulMinute(DATA_REPO_HOST, 3)).toBe((15 + 4 + 78 + 3 + 8) * 3);
    expect(lawfulMinute(DATA_REPO_HOST, 3, false)).toBe(lawfulMinute(DATA_REPO_HOST, 3));
    expect(lawfulMinute(DATA_REPO_HOST, 3, true)).toBe((25 + 4 + 78 + 3 + 8) * 3);
    expect(ceilingOf(DATA_REPO_HOST, 3)).toBe(648);
    expect(ceilingOf(DATA_REPO_HOST, 3, true)).toBe(708);
  });
  it('a place of the lower 48 never asks for the far list, even when the country\'s field does not answer', async () => {
    const asked: string[] = [];
    const steps = await pressureStepsWithFar([DENVER], T0, async (file) => { asked.push(file); return null; }, async () => null);
    expect(steps).toEqual({});
    expect(asked).toEqual(['index.json']);
  });
});

// D1015 (e): the word above (the past 3 hours) and the sentence (the next 6) may differ only as a turn.
describe('pressure: the word and the sentence (D1015 e)', () => {
  it('when they point opposite ways the sentence leads with "Then"; when they agree it stands as it did', async () => {
    const raw = await diskSet(SHOWCASE);
    const said = (stepHpa: number): { word: string | undefined; sentence: string | undefined } => {
      const steps = Array.from({ length: 8 }, (_, k) => 1013 + stepHpa * k);
      const values = screenValues(setValues(raw, 'showcase', { pressureSteps: { 'denver-co': steps } }), 'denver-co') as unknown as Values;
      return { word: values.get('pres.trend')?.text, sentence: values.get('pres.outlook')?.text };
    };
    const up = said(0.2);
    const down = said(-0.2);
    const fast = said(-1);
    // The made day's word at its moment is one of the three; each case is written out, so the line cannot pass empty.
    expect(['Rising', 'Falling', 'Steady']).toContain(up.word);
    if (up.word === 'Rising') {
      expect([up.sentence, down.sentence, fast.sentence]).toEqual(['Rising slowly overnight.', 'Then falling slowly overnight.', 'Then falling overnight.']);
    } else if (up.word === 'Falling') {
      expect([up.sentence, down.sentence, fast.sentence]).toEqual(['Then rising slowly overnight.', 'Falling slowly overnight.', 'Falling overnight.']);
    } else {
      expect([up.sentence, down.sentence, fast.sentence]).toEqual(['Rising slowly overnight.', 'Falling slowly overnight.', 'Falling overnight.']);
    }
  });
});

describe('LAB far pressure: beside the country\'s field', () => {
  const FIELDS = join(ROOT, 'data/showcase/day/fields');
  const INSTANT = Date.parse(loadConfig().showcase.moment);
  const disk = async (file: string): Promise<Uint8Array | null> => (existsSync(join(FIELDS, file)) ? new Uint8Array(readFileSync(join(FIELDS, file))) : null);
  it.skipIf(!existsSync(join(FIELDS, 'forecast')))('a place the country\'s field answers never asks for the far list', async () => {
    const asked: string[] = [];
    const steps = await pressureStepsWithFar([DENVER], INSTANT, (file) => { asked.push(file); return fromDisk(join(FIELDS, file)); }, disk);
    expect(steps['denver-co']![0]).not.toBeNull();
    expect(asked).not.toContain(FAR_INDEX);
  });
  it.skipIf(!existsSync(join(FIELDS, 'forecast')))('Denver keeps the country\'s steps and Anchorage takes the far ones, in one answer', async () => {
    // The made far field moved to the showcase day's hours: its first picture is the whole hour nearest the moment.
    const shift = Math.round(INSTANT / HOUR) * HOUR - T0;
    const made = far(10, 1);
    const readJson = async (file: string): Promise<unknown | null> => {
      if (!file.startsWith('far/')) return fromDisk(join(FIELDS, file));
      const raw = (await made.readJson(file)) as { generated?: string; files?: { path: string; valid: string }[] } | null;
      if (file !== FAR_INDEX || raw === null) return raw;
      return { ...raw, generated: iso(Date.parse(raw.generated!) + shift), files: raw.files!.map((f) => ({ ...f, valid: iso(Date.parse(f.valid) + shift) })) };
    };
    const readBytes = (file: string) => (file.startsWith('far/') ? made.readBytes(file) : disk(file));
    const near = await pressureStepsWithFar([DENVER], INSTANT, readJson, readBytes);
    const both = await pressureStepsWithFar([DENVER, ANCHORAGE], INSTANT, readJson, readBytes);
    expect(both['denver-co']).toEqual(near['denver-co']);
    expect(both['anchorage-ak']).toHaveLength(8);
    expect(both['anchorage-ak']![6]! - both['anchorage-ak']![0]!).toBeCloseTo(3, 1);
  });
  it('with no country field at all, the far places are still answered', async () => {
    const made = far();
    const steps = await pressureStepsWithFar([DENVER, HONOLULU], T0, made.readJson, made.readBytes);
    expect(Object.keys(steps)).toEqual(['honolulu-hi']);
  });
});

describe('LAB far pressure: the files the lab bake wrote', () => {
  const SAMPLE = join(ROOT, 'lab/sources/far-sample');
  const readJson = (file: string) => fromDisk(join(SAMPLE, file));
  const readBytes = async (file: string): Promise<Uint8Array | null> => (existsSync(join(SAMPLE, file)) ? new Uint8Array(readFileSync(join(SAMPLE, file))) : null);
  it.skipIf(!existsSync(join(SAMPLE, FAR_INDEX)))('GFS of 00Z Dec 13, 2026, hours 9 to 16: the app\'s reader gives eight steps at the three places and none at Denver', async () => {
    const index = parseFarIndex(await readJson(FAR_INDEX))!;
    expect(index.files).toHaveLength(8);
    const steps = await farStepsOf([ANCHORAGE, HONOLULU, SAN_JUAN, DENVER], index.files[0]!.validMs, readJson, readBytes);
    expect(Object.keys(steps).sort()).toEqual(['anchorage-ak', 'honolulu-hi', 'san-juan-pr']);
    for (const id of Object.keys(steps)) {
      const s = steps[id]!;
      expect(s.every((v) => v !== null && v > 850 && v < 1060)).toBe(true);
      for (let k = 1; k < 8; k += 1) expect(Math.abs(s[k]! - s[k - 1]!)).toBeLessThan(4);
    }
    // The bake's own print for the cell nearest each place (lab/sources/far-pressure.md). The blend of four cells takes in
    // cells that stand on an island's hills, so it sits some hPa off the nearest cell; the page uses the change alone.
    expect(Math.abs(steps['honolulu-hi']![0]! - 1012.18)).toBeLessThan(10);
    expect(Math.abs(steps['san-juan-pr']![0]! - 1015.58)).toBeLessThan(10);
    // The change at hour 6 beside the bake's print for the nearest cell: Honolulu -1.62 hPa, San Juan +2.06 hPa.
    expect(Math.abs(steps['honolulu-hi']![6]! - steps['honolulu-hi']![0]! + 1.62)).toBeLessThan(0.5);
    expect(Math.abs(steps['san-juan-pr']![6]! - steps['san-juan-pr']![0]! - 2.06)).toBeLessThan(0.5);
    // The change over the next 6 hours, as the page writes it: Anchorage rose, by the bake's print +4.42 hPa at the nearest cell.
    expect(steps['anchorage-ak']![6]! - steps['anchorage-ak']![0]!).toBeGreaterThan(3);
    expect(steps['anchorage-ak']![6]! - steps['anchorage-ak']![0]!).toBeLessThan(6);
  });
});
