// THE RAIN OVER THE LAND BY THE HOUR (src/world/land/field.ts, `rainRates`, `rainLight`, `rainNear`; src/world/land/night.ts,
// `fall`; src/world/land/clouds.ts, `fallPlace`; settings, `FIELD.rain`): what the data's picture of the hour tells is what
// the land shows, and a glass cloud throws no rain on the land at an hour with no rain near it.
import { describe, expect, it } from 'vitest';
import type { FieldLayer, Picture } from '../src/data/fields';
import { fallPlace } from '../src/world/land/clouds';
import { crossOf, fallThere } from '../src/world/land/cross';
import { rainLight, rainNear, rainRates } from '../src/world/land/field';
import { FIELD } from '../src/world/land/settings';
import type { WorldObject } from '../src/core/frame';

/** The shipped day's scale of a rain picture: half a millimetre an hour a byte, 255 no word. */
const LAYER: FieldLayer = { columns: 8, rows: 4, stride: 1, centreOfFirstCell: 0, offset: 0, step: 0.5, bytes: 1, noData: 255, parts: [] };
/** A picture of 8 x 4 cells, every cell `fill`, but the cells named. */
const pictureOf = (fill: number, set: Record<string, number> = {}): Picture => {
  const data = new Uint8Array(8 * 4).fill(fill);
  for (const [at, byte] of Object.entries(set)) { const [x, y] = at.split(',').map(Number); data[y! * 8 + x!] = byte; }
  return { width: 8, height: 4, channels: 1, data };
};

describe('the rain of the hour on the land', () => {
  it('reads a rate a texel in mm an hour, north row first, and none where the picture has no word', () => {
    const rates = rainRates(pictureOf(0, { '0,0': 4, '7,3': 20, '3,1': 255 }), LAYER, 8, 4);
    expect(rates[0]).toBe(2);
    expect(rates[3 * 8 + 7]).toBe(10);
    expect(rates[1 * 8 + 3]).toBe(0);
    expect(Array.from(rates).filter((rate) => rate > 0)).toHaveLength(2);
  });

  it('gives a texel of a smaller picture the mean of the cells it covers that have a word', () => {
    const rates = rainRates(pictureOf(0, { '0,0': 8, '1,0': 255, '0,1': 4, '1,1': 0 }), LAYER, 4, 2);
    expect(rates).toHaveLength(8);
    expect(rates[0]).toBeCloseTo((4 + 2 + 0) / 3, 6);
    expect(rates[1]).toBe(0);
  });

  it('a picture with no rain is no light, and a picture of no words is no light', () => {
    expect(Array.from(rainLight(rainRates(pictureOf(0), LAYER, 8, 4))).every((light) => light === 0)).toBe(true);
    expect(Array.from(rainLight(rainRates(pictureOf(255), LAYER, 8, 4))).every((light) => light === 0)).toBe(true);
  });

  it('lights the land more where more rain falls, toward the heavy end, and not under the least rate', () => {
    const light = rainLight(new Float32Array([0, FIELD.rain.least / 2, 0.5, 2, FIELD.rain.heavyAtMmHr, 50]));
    const at = (index: number): number[] => [light[index * 3]!, light[index * 3 + 1]!, light[index * 3 + 2]!];
    expect(at(0)).toEqual([0, 0, 0]);
    expect(at(1)).toEqual([0, 0, 0]);
    expect(at(2)[2]).toBeGreaterThan(0);
    expect(at(3)[2]).toBeGreaterThan(at(2)[2]!);
    // Light rain is the pale blue end (more green than red), heavy rain the violet one (more red than green).
    expect(at(2)[1]).toBeGreaterThan(at(2)[0]!);
    expect(at(4)[0]).toBeGreaterThan(at(4)[1]!);
    // Never more than the heavy end's own light.
    for (let c = 0; c < 3; c++) expect(at(5)[c]).toBeLessThanOrEqual(FIELD.rain.heavy[c]! + 1e-6);
  });

  it('is the same light for the same rates', () => {
    const rates = rainRates(pictureOf(0, { '2,2': 9, '5,1': 30 }), LAYER, 8, 4);
    expect(Array.from(rainLight(rates))).toEqual(Array.from(rainLight(rates)));
  });
});

describe('the fall under a cloud by the hour', () => {
  // The picture is 60 x 40 texels with rain at one of them; the settings' own reach (`nearTexels`) and wet rate.
  const W = 60, H = 40, set = FIELD.rain;
  const rates = new Float32Array(W * H);
  rates[20 * W + 30] = set.wetAtMmHr * 2;

  it('is whole where the hour tells rain near the fall, and none where it tells none', () => {
    expect(rainNear(rates, W, H, 30, 20)).toBe(1);
    expect(rainNear(rates, W, H, 30 + set.nearTexels - 0.5, 20 - set.nearTexels + 0.8)).toBe(1);
    expect(rainNear(rates, W, H, 30 + set.nearTexels + 2, 20)).toBe(0);
    expect(rainNear(new Float32Array(W * H), W, H, 30, 20)).toBe(0);
  });

  it('is part there under a rain lighter than the wet rate', () => {
    const light = new Float32Array(W * H);
    light[20 * W + 30] = set.wetAtMmHr * 0.4;
    expect(rainNear(light, W, H, 30, 20)).toBeCloseTo(0.4, 6);
  });

  it('reads no texel off the picture at its edge', () => {
    expect(rainNear(rates, W, H, -set.nearTexels - 3, -set.nearTexels - 3)).toBe(0);
    expect(rainNear(rates, W, H, W + set.nearTexels + 3, H + set.nearTexels + 3)).toBe(0);
  });

  it('places the fall of the Map\'s glass cloud alone, on the land\'s picture', () => {
    const object = (part: string): WorldObject => ({ part, at: { position: [0, 0, 0], scale: [1, 1, 1] }, box: [2, 1, 2], values: {} } as unknown as WorldObject);
    const uvOfStage = [0.1, 0, 0.5, 0, 0.1, 0.5];
    expect(fallPlace(object('storm-cells'), uvOfStage, 320, 188)).toBeNull();
    const at = fallPlace(object('map-clouds'), uvOfStage, 320, 188)!;
    expect(at.u).toBeGreaterThanOrEqual(0);
    expect(at.u).toBeLessThanOrEqual(320);
    expect(at.v).toBeGreaterThanOrEqual(0);
    expect(at.v).toBeLessThanOrEqual(188);
  });
});

describe('the fall under a cloud as the hour is read', () => {
  it('is none with no picture held, and comes with the rain by its cross with no step', () => {
    expect(fallThere(null, 0)).toBe(0);
    expect(fallThere(null, 1)).toBe(0);
    expect(fallThere(1, 0)).toBe(0);
    expect(fallThere(1, 1)).toBe(1);
    expect(fallThere(0, 1)).toBe(0);
    expect(fallThere(0.4, 0.5)).toBeCloseTo(0.2, 12);
    // A visitor's frames: no picture for ten frames, then one telling whole rain there; the cross is the rain's own.
    const cross = crossOf(FIELD.cross.bars);
    let last = 0, most = 0;
    for (let frame = 0; frame < 400; frame += 1) {
      const held = frame >= 10, far = cross(held, frame / 240, false), fall = fallThere(held ? 1 : null, far);
      most = Math.max(most, Math.abs(fall - last));
      last = fall;
    }
    expect(last).toBe(1);
    expect(most).toBeLessThan(0.02);
  });
});
