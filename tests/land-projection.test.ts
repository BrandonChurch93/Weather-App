// THE ONE PROJECTION FUNCTION (kit/03-METHOD.md part 13; kit/spec/DATA.md 7.2): its numbers are the data's meta.json and
// no others, and Denver, Atlanta and Seattle fall on the cells an independent working of the same projection gives.
import { createHash } from 'node:crypto';
import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { landGrid, landPlace, landSamplers, texelOf } from '../src/world/land/index';
import { CITIES, META, ROOT, baked, fields, rectangle } from './land-shared';

const RAD = Math.PI / 180;
/** Lambert's conformal conic with one standard parallel on a sphere, worked from the textbook's form (Snyder 1987, 15-1 to 15-4), not from the app's function. */
function byTheBook(latitude: number, longitude: number): { x: number; y: number } {
  const g = JSON.parse(readFileSync(join(ROOT, META), 'utf8')).grid as { earthRadiusMetres: number; standardParallel: number; referenceLatitude: number; centralLongitude: number; firstPoint: { latitude: number; longitude: number }; cellMetres: number };
  const n = Math.sin(g.standardParallel * RAD);
  const F = (Math.cos(g.standardParallel * RAD) * Math.tan(Math.PI / 4 + (g.standardParallel * RAD) / 2) ** n) / n;
  const rho = (lat: number) => (g.earthRadiusMetres * F) / Math.tan(Math.PI / 4 + (lat * RAD) / 2) ** n;
  const at = (lat: number, lon: number) => ({ east: rho(lat) * Math.sin(n * (lon - g.centralLongitude) * RAD), north: rho(g.referenceLatitude) - rho(lat) * Math.cos(n * (lon - g.centralLongitude) * RAD) });
  const first = at(g.firstPoint.latitude, g.firstPoint.longitude), here = at(latitude, longitude);
  return { x: (here.east - first.east) / g.cellMetres, y: (here.north - first.north) / g.cellMetres };
}

describe('the land: the one projection function', () => {
  it('Denver, Atlanta and Seattle fall on the cells the projection, worked from the book, gives', () => {
    // The cells, written out: worked by the bake's own formula (scripts/land/bake.py) on Dec 6, 2026.
    const cells = { denver: [686, 584], atlanta: [1303, 382], seattle: [278, 952] } as const;
    for (const [name, place] of Object.entries(CITIES)) {
      const ours = landGrid(fields.grid, place.latitude, place.longitude), book = byTheBook(place.latitude, place.longitude);
      expect(Math.abs(ours.x - book.x), name).toBeLessThan(1e-6);
      expect(Math.abs(ours.y - book.y), name).toBeLessThan(1e-6);
      expect([Math.round(ours.x), Math.round(ours.y)], name).toEqual(cells[name as keyof typeof cells]);
    }
  });

  it('a place goes to the grid and comes back to itself', () => {
    for (const place of [...Object.values(CITIES), { latitude: 25.76, longitude: -80.19 }, { latitude: 44.8, longitude: -66.95 }, { latitude: 48.39, longitude: -124.73 }]) {
      const at = landGrid(fields.grid, place.latitude, place.longitude), back = landPlace(fields.grid, at.x, at.y);
      expect(back.latitude).toBeCloseTo(place.latitude, 8);
      expect(back.longitude).toBeCloseTo(place.longitude, 8);
    }
  });

  it('the pictures cover the rectangle of the map\'s field pictures: from half a cell before the first centre to half a cell past the last', () => {
    expect(rectangle).toEqual({ west: -0.5, east: 1799.5, south: -0.5, north: 1059.5 });
    expect(texelOf(rectangle, 2048, 1206, -0.5, 1059.5)).toEqual({ u: 0, v: 0 });
  });

  it('the land was cut by the grid the app reads: the grid of the meta the baked sheet names hashes to the sheet\'s own mark', () => {
    const sheet = JSON.parse(readFileSync(join(ROOT, 'public/land/land.json'), 'utf8')) as { cutBy: { meta: string; gridSha256: string } };
    expect(sheet.cutBy.meta).toBe(META);
    // The bake's own writing of the grid: keys in order, ", " between members and ": " after a key.
    const written = (value: unknown): string => Array.isArray(value) ? `[${value.map(written).join(', ')}]`
      : value !== null && typeof value === 'object' ? `{${Object.keys(value).sort().map((key) => `${JSON.stringify(key)}: ${written((value as Record<string, unknown>)[key])}`).join(', ')}}`
      : JSON.stringify(value);
    const grid = (JSON.parse(readFileSync(join(ROOT, sheet.cutBy.meta), 'utf8')) as { grid: unknown }).grid;
    expect(createHash('sha256').update(written(grid)).digest('hex')).toBe(sheet.cutBy.gridSha256);
    expect(createHash('sha256').update(written({ ...(grid as object), cellMetres: 3001 })).digest('hex')).not.toBe(sheet.cutBy.gridSha256);
  });

  it('the projection\'s numbers are written nowhere in the land\'s own files', () => {
    const folders = ['src/world/land', 'public/land'];
    const numbers = [/6371229/, /\b38\.5\b/, /-97\.5\b/, /21\.138/, /-?122\.7195/];
    for (const folder of folders) for (const name of readdirSync(join(ROOT, folder))) {
      if (!/\.(ts|json)$/.test(name)) continue;
      const text = readFileSync(join(ROOT, folder, name), 'utf8');
      for (const number of numbers) expect(number.test(text), `${folder}/${name} holds ${number}`).toBe(false);
    }
  });

  it('the baked relief stands where the projection says: the height read at each city is the ground\'s there', async () => {
    const land = await baked(), read = landSamplers(land);
    const { width, height } = land.sheet.country;
    const heightAt = (place: { latitude: number; longitude: number }) => { const g = landGrid(fields.grid, place.latitude, place.longitude), t = texelOf(rectangle, width, height, g.x, g.y); return { m: read.groundM(t.u, t.v), coast: read.coast(t.u, t.v) }; };
    // The National Weather Service's own height of each city's forecast cell (pipeline/showcase/cells.json), metres.
    const cells = JSON.parse(readFileSync(join(ROOT, 'pipeline/showcase/cells.json'), 'utf8')) as Record<string, { elevation: { value: number } }>;
    const pairs = [['denver', 'denver-co'], ['atlanta', 'atlanta-ga'], ['seattle', 'seattle-wa']] as const;
    for (const [name, id] of pairs) {
      const got = heightAt(CITIES[name]);
      expect(got.coast, `${name} is on the land`).toBeGreaterThan(0);
      // A texel is about 2.6 km and holds the mean of its ground; a city's cell is 2.5 km: within 60 m.
      expect(Math.abs(got.m - cells[id]!.elevation.value), `${name}: ${got.m.toFixed(0)} m against ${cells[id]!.elevation.value.toFixed(0)} m`).toBeLessThan(60);
    }
  });
});
