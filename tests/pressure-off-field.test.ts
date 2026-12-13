// A PLACE THE PRESSURE FIELD DOES NOT REACH ASKS FOR NO PICTURE OF IT (src/data/fields.ts, `onLayer`, `pressureStepsOf`).
// SEEN on a Live page of San Juan, Dec 13, 2026, 2:38 AM MT: the page read the 8 `pres` pictures of the lower 48,
// 705,791 B by content length, and found no value in them. The meta of the field says where it lies; with no place of
// the set on it, the list and the meta are read and no picture is.
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { loadConfig } from '../src/core/config';
import { onLayer, parseFieldsIndex, parseFieldsMeta, pressureStepsOf } from '../src/data/fields';
import { fromDisk } from './dataSet';

const ROOT = join(__dirname, '..');
const FIELDS = join(ROOT, 'data/showcase/day/fields');
const INSTANT = Date.parse(loadConfig().showcase.moment);
const DENVER = { id: 'denver-co', latitude: 39.7392, longitude: -104.9903 };
const FAR = [
  { id: 'anchorage-ak', latitude: 61.2181, longitude: -149.9003 },
  { id: 'honolulu-hi', latitude: 21.3069, longitude: -157.8583 },
  { id: 'san-juan-pr', latitude: 18.4655, longitude: -66.1057 },
];
// Places of the lower 48 near each side of the field: they stay on it.
const NEAR = [
  { id: 'seattle-wa', latitude: 47.6062, longitude: -122.3321 },
  { id: 'miami-fl', latitude: 25.7617, longitude: -80.1918 },
  { id: 'caribou-me', latitude: 46.8606, longitude: -68.012 },
  { id: 'san-diego-ca', latitude: 32.7157, longitude: -117.1611 },
  { id: 'key-west-fl', latitude: 24.5551, longitude: -81.78 },
  { id: 'brownsville-tx', latitude: 25.9017, longitude: -97.4975 },
];

/** The folder read as the app reads the data repo, with every file asked for written down. */
const reader = () => {
  const json: string[] = [];
  const pictures: string[] = [];
  return {
    json,
    pictures,
    readJson: (file: string) => (json.push(file), fromDisk(join(FIELDS, file))),
    readBytes: async (file: string): Promise<Uint8Array | null> => (pictures.push(file), existsSync(join(FIELDS, file)) ? new Uint8Array(readFileSync(join(FIELDS, file))) : null),
  };
};

describe.skipIf(!existsSync(join(FIELDS, 'forecast')))('a place the pressure field does not reach', () => {
  it('Anchorage, Honolulu and San Juan, alone or together: the list and the meta are read, no picture, and no step is given', async () => {
    const index = parseFieldsIndex(await fromDisk(join(FIELDS, 'index.json')));
    for (const places of [[FAR[0]!], [FAR[1]!], [FAR[2]!], FAR]) {
      const read = reader();
      const steps = await pressureStepsOf(places, INSTANT, read.readJson, read.readBytes);
      expect(read.pictures, places.map((p) => p.id).join()).toEqual([]);
      // The list and one meta, the forecast's: the `now` family holds this hour too, and its meta is not asked for.
      expect(read.json).toEqual(['index.json', index.forecast!.meta]);
      expect(index.now!.pres.some((f) => f.validMs === Math.round(INSTANT / 3600000) * 3600000)).toBe(true);
      for (const place of places) expect((steps[place.id] ?? []).filter((s) => s !== null), place.id).toEqual([]);
    }
  });
  it('Denver: 8 pictures are read and 8 steps given, the same steps with a far place beside it', async () => {
    const alone = reader();
    const one = await pressureStepsOf([DENVER], INSTANT, alone.readJson, alone.readBytes);
    expect(alone.pictures).toHaveLength(8);
    expect(new Set(alone.pictures).size).toBe(8);
    expect(one[DENVER.id]!.every((s) => s !== null && s > 500 && s < 1100)).toBe(true);
    const beside = reader();
    const both = await pressureStepsOf([FAR[0]!, DENVER], INSTANT, beside.readJson, beside.readBytes);
    expect(beside.pictures).toEqual(alone.pictures);
    expect(both[DENVER.id]).toEqual(one[DENVER.id]);
    expect((both[FAR[0]!.id] ?? []).filter((s) => s !== null)).toEqual([]);
  });
  it('the meta alone says who stands on the field: the lower 48 to its edges, none of the three far places', async () => {
    const index = parseFieldsIndex(await fromDisk(join(FIELDS, 'index.json')));
    const meta = parseFieldsMeta(await fromDisk(join(FIELDS, index.forecast!.meta)));
    for (const place of [DENVER, ...NEAR]) expect(onLayer(meta, 'pres', place.latitude, place.longitude), place.id).toBe(true);
    for (const place of FAR) expect(onLayer(meta, 'pres', place.latitude, place.longitude), place.id).toBe(false);
    expect(onLayer(meta, 'no-such-layer', DENVER.latitude, DENVER.longitude)).toBe(false);
  });
  it('a place on the field keeps its step whatever the answer of `onLayer` at its neighbours: every place of the lower 48 named here has 8 steps', async () => {
    const read = reader();
    const steps = await pressureStepsOf(NEAR, INSTANT, read.readJson, read.readBytes);
    for (const place of NEAR) expect(steps[place.id]!.filter((s) => s !== null), place.id).toHaveLength(8);
  });
});
