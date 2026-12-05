// The Now staging of the 25 kinds (src/scenes/<kind>/, shared part in
// src/scenes/now/): every kind stages on the three layouts, every object names
// a part its scene lists and the register holds, ids are unique, the air's
// figures equal the config's, and `rainbow` is what it was before the shared
// staging was lifted out of it (tests/fixtures/rainbow-staged-before.json,
// written from commit 3898ad5).
import { describe, expect, it } from 'vitest';
import { parseAddress } from '../src/app/address';
import type { AppConfig, Layout } from '../src/core/config';
import type { SceneDefinition as Scene, Staged } from '../src/scenes/contract';
import { readJson } from './helpers';

const config = readJson<AppConfig>('config/showcase.json');
const register = readJson<{ parts: { name: string; unit: string; state: string; file: string }[] }>('parts/PARTS.json').parts;
const before = readJson<Record<string, Staged>>('tests/fixtures/rainbow-staged-before.json');
const LAYOUTS: Layout[] = ['desktop', 'ipad', 'iphone'];
const KINDS = Object.keys(config.kinds);
/** Metres: the room given to floating-point arithmetic. */
const SMALL_M = 1e-9;
const found = import.meta.glob<{ default: Scene }>('../src/scenes/*/index.ts', { eager: true });
const scenes = new Map(Object.values(found).map((module) => [module.default.unit, module.default]));

function stage(scene: Scene, layout: Layout, path: string, motionBars = 0): Staged {
  const size = config.sizes[layout];
  return scene.stage({
    address: parseAddress(path, config),
    format: { layout, width: size.width, height: size.height, pixelRatio: size.pixelRatio, tier: 'final', capture: true, diagnostic: null },
    motionBars,
    worldMs: Date.parse(config.showcase.moment),
    place: { id: 'denver-co', latDeg: 39.7392, lonDeg: -104.9903, heightM: 1609, utcOffsetMinutes: -360 },
    values: null,
    config,
  });
}

describe('the kinds on Now', () => {
  it('there are 25 kinds and each has a scene of its own', () => {
    expect(KINDS.length).toBe(25);
    for (const kind of KINDS) expect(scenes.has(kind), kind).toBe(true);
  });

  it('rainbow stages what it staged before the shared Now was lifted out, object for object', () => {
    const rainbow = scenes.get('rainbow')!;
    for (const layout of LAYOUTS) {
      for (const path of ['/now', '/now?kind=rainbow']) {
        const now = JSON.parse(JSON.stringify(stage(rainbow, layout, path))) as Staged;
        expect(now, `${layout} ${path}`).toEqual(before[`${layout} ${path}`]);
        expect(now.objects.map((object) => object.id)).toEqual(before[`${layout} ${path}`].objects.map((object) => object.id));
      }
    }
  });

  for (const kind of KINDS) {
    describe(kind, () => {
      const scene = scenes.get(kind);
      it('stages on the three layouts, a pure function of its input', () => {
        for (const layout of LAYOUTS) {
          const staged = stage(scene!, layout, `/now?kind=${kind}`, 3.25);
          expect(staged.objects.length).toBeGreaterThan(0);
          expect(staged).toEqual(stage(scene!, layout, `/now?kind=${kind}`, 3.25));
          expect(JSON.stringify(JSON.parse(JSON.stringify(staged)))).toBe(JSON.stringify(staged));
          for (const object of staged.objects) {
            expect(object.unit).toBe(kind);
            for (const n of [...object.at.position, ...object.at.rotation, ...object.at.scale, ...object.box]) expect(Number.isFinite(n), object.id).toBe(true);
          }
        }
      });

      it('every object names a part the scene lists and the register holds, and ids are unique', () => {
        const names = new Set(register.map((part) => part.name));
        for (const part of scene!.parts) expect(names.has(part), part).toBe(true);
        for (const layout of LAYOUTS) {
          const staged = stage(scene!, layout, `/now?kind=${kind}`);
          expect(new Set(staged.objects.map((object) => object.id)).size).toBe(staged.objects.length);
          for (const object of staged.objects) expect(scene!.parts, object.id).toContain(object.part);
        }
      });

      it('the sculpture hangs at the height the kit gives and keeps its real size on the three layouts', () => {
        const boxes = LAYOUTS.map((layout) => stage(scene!, layout, `/now?kind=${kind}`).objects.find((object) => object.id === 'now.sculpture')!);
        for (const sculpture of boxes) {
          expect(sculpture, 'now.sculpture').toBeDefined();
          // MOTION 2.1: 0.60 m wide at most (a kind of two pieces shares the width), its lowest point 0.23 m over the resting water.
          expect(sculpture.box[0]).toBeLessThanOrEqual(config.world.sculptureWidthM + SMALL_M);
          expect(sculpture.at.position[1] - sculpture.box[1] / 2).toBeCloseTo(config.world.sculptureLowM, 9);
          // MOTION 12.15, rigid glass. `rainbow` takes its height from each layout's picture (12.2) and is not held to it here.
          if (kind !== 'rainbow') expect(sculpture.box).toEqual(boxes[0].box);
        }
      });

      it("the air's figures equal the config's", () => {
        const entry = config.kinds[kind] as unknown as Record<string, number | string | null | undefined>;
        for (const layout of LAYOUTS) {
          const { air, camera } = stage(scene!, layout, `/now?kind=${kind}`);
          expect(air.kind).toBe(kind);
          expect(air.windFromDeg).toBe(entry.windFromDeg);
          expect(air.windMph).toBe(entry.windMph);
          expect(air.gustMph).toBe(entry.gustMph);
          expect(air.rateMmH).toBe(entry.rateMmH ?? null);
          expect(air.snowWord).toBe(entry.snowWord ?? null);
          expect(camera.headingDeg).toBe(entry.headingDeg);
        }
      });
    });
  }
});
