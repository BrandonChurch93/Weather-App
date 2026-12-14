// HOW FAR A CLOUD OF THE MAP HAS COME (src/world/land/clouds.ts, `cloudCome`; the lead's order of Dec 7, 2026, 12:08 AM MT):
// its bright lines and its glow rise over the arrival's share and fall over the leaving's, never in one frame, and a
// forming cloud is its own vapour from the first, never a plain cover.
import { describe, expect, it } from 'vitest';
import type { WorldObject } from '../src/core/frame';
import { form, unform } from '../src/motion/ease';
import { cloudCome, cloudGlows, cloudLight, mapCloudDress, mapCloudMesh } from '../src/world/land/clouds';
import { MAP_CLOUDS } from '../src/world/land/settings';

type Arrival = NonNullable<WorldObject['arrival']>;
const FRAMES = 12; // a beat of the look's strip
const forming = (beats: number): Arrival => { const by = form(beats); return { way: 'form', share: by.share, vapour: by.vapour, glass: by.glass, opacity: 1, weatherBorn: by.weatherBorn }; };
const leaving = (beats: number): Arrival => { const by = unform(beats); return { way: 'unform', share: by.share, vapour: by.vapour, glass: by.glass, opacity: 1, weatherBorn: false }; };
// The hand-over as ordered of the stage: the body carried whole, the share of its way alone rising.
const carried = (way: 'form' | 'unform', share: number): Arrival => ({ way, share, vapour: 1, glass: 1, opacity: 1, weatherBorn: way === 'form' });

describe('how far a cloud of the Map has come', () => {
  it('with no arrival, and at the end of one, the body is whole', () => {
    expect(cloudCome(undefined)).toEqual({ body: 1, lines: 1, glow: 1, opacity: 1 });
    expect(cloudCome(forming(2))).toEqual({ body: 1, lines: 1, glow: 1, opacity: 1 });
    expect(cloudCome(carried('form', 1))).toEqual({ body: 1, lines: 1, glow: 1, opacity: 1 });
    expect(cloudCome(leaving(0))).toEqual({ body: 1, lines: 1, glow: 1, opacity: 1 });
  });

  it('a forming cloud is its own vapour from the first: the body stands as soon as the vapour does, no plain cover stands in for it, and nothing falls as it comes', () => {
    expect(MAP_CLOUDS.arrival.cover).toBe(0.85);
    expect(MAP_CLOUDS.arrival.spread).toBeGreaterThan(0);
    expect(cloudCome(forming(0)).body).toBe(0);
    let before = cloudCome(forming(0));
    for (let f = 1; f <= 2 * FRAMES; f++) {
      const now = cloudCome(forming(f / FRAMES));
      expect(now.body).toBeGreaterThan(0);
      for (const what of ['body', 'lines', 'glow'] as const) expect(now[what]).toBeGreaterThanOrEqual(before[what]);
      // The lines never run ahead of the body they lie on.
      expect(now.lines).toBeLessThanOrEqual(now.body);
      before = now;
    }
  });

  it('nothing comes in one frame: forming over two beats and handed over in one, no share steps by more than a fifth between two frames of the strip', () => {
    const runs: Arrival[][] = [
      Array.from({ length: 2 * FRAMES + 1 }, (_, f) => forming(f / FRAMES)),
      Array.from({ length: 2 * FRAMES + 1 }, (_, f) => leaving(f / FRAMES)),
      Array.from({ length: FRAMES + 1 }, (_, f) => carried('form', f / FRAMES)),
      Array.from({ length: FRAMES + 1 }, (_, f) => carried('unform', f / FRAMES)),
    ];
    for (const run of runs) for (let f = 1; f < run.length; f++) {
      const a = cloudCome(run[f - 1]), b = cloudCome(run[f]);
      for (const what of ['body', 'lines', 'glow'] as const) expect(Math.abs(b[what] - a[what])).toBeLessThan(0.2);
    }
  });

  it('the cloud the stage hands over whole keeps its body on every frame; its lines and its glow go by the share alone, from none to whole and back', () => {
    expect(cloudCome(carried('form', 0))).toEqual({ body: 1, lines: 0, glow: 0, opacity: 1 });
    expect(cloudCome(carried('unform', 1))).toEqual({ body: 1, lines: 0, glow: 0, opacity: 1 });
    for (let f = 0; f <= FRAMES; f++) {
      const there = cloudCome(carried('form', f / FRAMES)), back = cloudCome(carried('unform', 1 - f / FRAMES));
      expect(there.body).toBe(1);
      // Leaving is forming said backward.
      expect(back.lines).toBeCloseTo(there.lines, 12);
      expect(back.glow).toBeCloseTo(there.glow, 12);
    }
    const half = cloudCome(carried('form', 0.5));
    expect(half.lines).toBeGreaterThan(0);
    expect(half.lines).toBeLessThan(1);
    expect(half.glow).toBeGreaterThan(0);
    expect(half.glow).toBeLessThan(1);
  });

  it('a leaving cloud falls as a forming one rises, and one changing under vapour or fading keeps its lines by what stands of it', () => {
    for (let f = 0; f <= 2 * FRAMES; f++) {
      const gone = cloudCome(leaving(f / FRAMES)), come = cloudCome(forming(2 - f / FRAMES));
      for (const what of ['body', 'lines', 'glow'] as const) expect(gone[what]).toBeCloseTo(come[what], 12);
    }
    // Kind to kind under vapour (`cloud`): the vapour stands, the glass dips; the share of the way is not read.
    const dipped = cloudCome({ way: 'cloud', share: 0.1, vapour: 1, glass: 0, opacity: 1, weatherBorn: false });
    expect(dipped).toEqual(cloudCome(forming(1)));
    // Reduced motion (`fade`): whole glass, the opacity its own.
    expect(cloudCome({ way: 'fade', share: 0.5, vapour: 1, glass: 1, opacity: 0.5, weatherBorn: true })).toEqual({ body: 1, lines: 1, glow: 1, opacity: 0.5 });
  });

  it('the dress is made with its bright lines at their least, and the whole body raises them to the kind\'s own; the light on the land goes by the glow', () => {
    const mesh = mapCloudMesh('cloud', 0.6, 0.3, MAP_CLOUDS.detail), from = MAP_CLOUDS.arrival.rimFrom;
    expect(from).toBeGreaterThan(0);
    expect(from).toBeLessThan(1);
    for (const kind of ['cloud', 'cell'] as const) {
      const dress = mapCloudDress(kind, 0.6, mesh.lobes);
      expect(dress.rim).toBeCloseTo(MAP_CLOUDS[kind].rim * from, 12);
      // As the drawer raises them (`rimTimes`), in the uniform's own single precision: the kind's rim to the bit.
      expect(Math.fround(dress.rim! * ((from + (1 - from) * 1) / from))).toBe(Math.fround(MAP_CLOUDS[kind].rim));
    }
    const UV = [1 / 3, 0, 0.5, 0, 1 / 2, 0.5];
    const body = (arrival?: Arrival): WorldObject => ({ id: 'map.cloud.denver', part: 'map-clouds', unit: 'map', at: { position: [0, 0.3, 0], rotation: [0, 0, 0], scale: [1, 1, 1] }, box: [0.6, 0.27, 0.3], values: {}, ...(arrival ? { arrival } : {}) });
    expect(cloudGlows([body(carried('form', 0))], UV, 160, 94)).toEqual([]);
    const half = carried('form', 0.5);
    expect(cloudGlows([body(half)], UV, 160, 94)[0]!.share).toBeCloseTo(MAP_CLOUDS.cloud.glow.share * cloudCome(half).glow, 12);
    expect(cloudGlows([body()], UV, 160, 94)[0]!.share).toBe(MAP_CLOUDS.cloud.glow.share);
  });

  it('a handed cloud holds its rest fill on every frame; one that forms by itself comes to its own light by the share of its way, with no step at either end or between', () => {
    expect(cloudLight(undefined)).toBe(1);
    // LAB ONLY (the lead's D1649, Dec 14, 2026): a handed cloud (the stage carries it whole: vapour 1, glass 1) holds its rest fill on every frame, both ways. Before: 0 on the frame the part changes.
    expect(cloudLight(carried('form', 0))).toBe(1);
    expect(cloudLight(carried('form', 1))).toBe(1);
    expect(cloudLight(carried('unform', 1))).toBe(1);
    expect(cloudLight(carried('unform', 0))).toBe(1);
    for (let f = 0; f <= FRAMES; f++) { expect(cloudLight(carried('form', f / FRAMES))).toBe(1); expect(cloudLight(carried('unform', f / FRAMES))).toBe(1); }
    expect(cloudLight({ way: 'fade', share: 0.5, vapour: 1, glass: 1, opacity: 0.5, weatherBorn: true })).toBe(1);
    // A cloud that forms or leaves by itself (a cold open of the Map: its vapour or its glass under 1) comes to its light by the share of its way, as before.
    const alone = (way: 'form' | 'unform', share: number): Arrival => ({ ...carried(way, share), glass: 0.5 });
    expect(cloudLight(alone('form', 0))).toBe(0);
    expect(cloudLight(alone('form', 1))).toBe(1);
    expect(cloudLight(alone('unform', 1))).toBe(0);
    expect(cloudLight(alone('unform', 0))).toBe(1);
    for (let f = 1; f <= FRAMES; f++) {
      const a = cloudLight(alone('form', (f - 1) / FRAMES)), b = cloudLight(alone('form', f / FRAMES));
      expect(b).toBeGreaterThan(a);
      expect(b - a).toBeLessThan(0.2);
      // Leaving is forming said backward.
      expect(cloudLight(alone('unform', 1 - f / FRAMES))).toBeCloseTo(b, 12);
    }
    // The first and the last frame of a beat move least: the ends are eased.
    expect(cloudLight(alone('form', 1 / FRAMES))).toBeLessThan(0.03);
    expect(cloudLight(alone('form', 1 - 1 / FRAMES))).toBeGreaterThan(0.97);
    // What it comes from and to: the cloud names the sculpture's level, under its own; the cell names none.
    const from = MAP_CLOUDS.cloud.milkFrom!, rest = MAP_CLOUDS.cloud.milk;
    expect(from.bright).toBeLessThan(rest.bright);
    expect(from.cover).toBeLessThanOrEqual(rest.cover);
    expect(MAP_CLOUDS.cell.milkFrom).toBeNull();
  });
});
