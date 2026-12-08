// What the land's tests share: the baked land read from the repo's own files, and the fields' grid it was cut by.
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { parseFieldsMeta } from '../src/data/fields';
import { loadLand, rectangleOf, type LandLay } from '../src/world/land/index';

export const ROOT = join(__dirname, '..');
export const META = 'data/showcase/day/fields/now/2026061902/meta.json';
export const fields = parseFieldsMeta(JSON.parse(readFileSync(join(ROOT, META), 'utf8')));
export const rectangle = rectangleOf(Object.values(fields.layers).find((layer) => layer.stride === 2)!);
export const baked = () => loadLand(async (path) => new Uint8Array(readFileSync(join(ROOT, 'public', path))));

export const CITIES = {
  denver: { latitude: 39.7392, longitude: -104.9903 },
  atlanta: { latitude: 33.749, longitude: -84.388 },
  seattle: { latitude: 47.6062, longitude: -122.3321 },
} as const;

const RAD = Math.PI / 180;
/** A laying like the stage's (a turn in the grid's plane, a squash north to south, a turn on the stage, a shift): the test's own numbers, not the stage's. */
export function testLay(scale: number, turnDeg: number, squash: number, stageTurnDeg: number, shift: readonly [number, number] = [0, 0]): LandLay {
  const a = turnDeg * RAD, b = stageTurnDeg * RAD;
  return (gx, gy) => {
    const e = (gx * Math.cos(a) - gy * Math.sin(a)) * scale, n = (gx * Math.sin(a) + gy * Math.cos(a)) * scale * squash;
    // North is away from the eye: stage z is south.
    return [e * Math.cos(b) - n * Math.sin(b) + shift[0], -(e * Math.sin(b) + n * Math.cos(b)) + shift[1]];
  };
}
