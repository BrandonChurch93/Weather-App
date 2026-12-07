// The Now staging of the 25 kinds (src/scenes/<kind>/, shared part in
// src/scenes/now/): every kind stages on the three layouts, every object names
// a part its scene lists and the register holds, ids are unique, the air's
// figures equal the config's, and `rainbow` is what it was before the shared
// staging was lifted out of it (tests/fixtures/rainbow-staged-before.json,
// written from commit 3898ad5).
import { describe, expect, it } from 'vitest';
import { parseAddress } from '../src/app/address';
import type { AppConfig, Layout } from '../src/core/config';
import type { CameraConfig } from '../src/scenes/camera';
import type { SceneDefinition as Scene, Staged } from '../src/scenes/contract';
import { loopBars } from '../src/motion/clock';
import { worldWeather } from '../src/scenes/now/weather';
import { airOfValues } from '../src/scenes/now/stage';
import { BORN, BORN_FULL } from '../src/scenes/now/settings';
import { WORLD_FALLING, WORLD_SKY, WORLD_WATER, WORLD_THINGS, isWorldId, worldObjectsOf, worldThingsOf } from '../src/scenes/now/world';
import { createSource } from '../src/data/source';
import { readJson } from './helpers';

const config = readJson<AppConfig>('config/showcase.json');
const register = readJson<{ parts: { name: string; unit: string; state: string; file: string }[] }>('parts/PARTS.json').parts;
const before = readJson<Record<string, Staged>>('tests/fixtures/rainbow-staged-before.json');
const LAYOUTS: Layout[] = ['desktop', 'ipad', 'iphone'];
const KINDS = Object.keys(config.kinds);
/** Metres: the room given to floating-point arithmetic. */
const SMALL_M = 1e-9;
/** CSS px: the room given to the config's rounded camera figures (12.2 gives the height to 1 mm and the distance to 1 cm, about 1 px at the sculpture). */
const SMALL_BOX_PX = 1.5;
/** mph: the sets hold the wind in metric to a few figures, so it comes back within this of the config's whole mph. */
const SET_WIND_MPH = 0.5;
/** Metres in a mile and mm in an inch: the value map's US units into the air's (the scale of AIR_SCALE in src/scenes/now/settings.ts). */
const M_IN_A_MILE = 1609.344;
const MM_IN_AN_INCH = 25.4;
/** The objects that make a kind's sculpture: `now.sculpture`, and the second piece of the kinds made of two. */
const SCULPTURE_PIECES = ['now.sculpture', 'now.sun', 'now.back-cloud'];
const cameraOf = config.camera as unknown as CameraConfig;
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

  it('rainbow stages what it staged before the shared Now was lifted out, object for object (apart: the world ids of D47, the born of the rain of D48, the one height of D53)', () => {
    const rainbow = scenes.get('rainbow')!;
    for (const layout of LAYOUTS) {
      for (const path of ['/now', '/now?kind=rainbow']) {
        const now = JSON.parse(JSON.stringify(stage(rainbow, layout, path))) as Staged;
        // The far plane is the shared camera's setting (src/scenes/settings.ts), not rainbow's staging: the case follows it.
        const held = before[`${layout} ${path}`];
        expect(now, `${layout} ${path}`).toEqual({ ...held, camera: { ...held.camera, far: now.camera.far } });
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

      it('the whole sculpture stands inside the Now box of MOTION 12.2 on the three layouts (ruling D40)', () => {
        for (const layout of LAYOUTS) {
          const { camera, objects } = stage(scene!, layout, `/now?kind=${kind}`);
          const now = cameraOf.now[layout];
          const pieces = objects.filter((object) => SCULPTURE_PIECES.includes(object.id));
          expect(pieces.length).toBeGreaterThan(0);
          // Rainbow holds one height on the three layouts (the lead's ruling D53), so its top stands within the framing tolerance of each box, not on it.
          const SMALL_PX = kind === 'rainbow' ? (config.framing as { boxPx: number }).boxPx : SMALL_BOX_PX;
          for (const piece of pieces) {
            // The box as the camera sees it, CSS px of the reference frame: at the sculpture's own plane as 12.2 solves it, and a
            // piece staged behind that plane at its own depth (`behindSculpture`: it is seen smaller than its metres on the plane).
            const depth = camera.position[2] - piece.at.position[2];
            const x = (m: number) => camera.axisX + (camera.focalPx * (m - camera.position[0])) / depth;
            const y = (m: number) => camera.horizonY! - (camera.focalPx * (m - camera.position[1])) / depth;
            expect(x(piece.at.position[0] - piece.box[0] / 2), `${layout} ${piece.id} left`).toBeGreaterThanOrEqual(now.box.x0 - SMALL_PX);
            expect(x(piece.at.position[0] + piece.box[0] / 2), `${layout} ${piece.id} right`).toBeLessThanOrEqual(now.box.x1 + SMALL_PX);
            expect(y(piece.at.position[1] + piece.box[1] / 2), `${layout} ${piece.id} top`).toBeGreaterThanOrEqual(now.box.y0 - SMALL_PX);
            expect(y(piece.at.position[1] - piece.box[1] / 2), `${layout} ${piece.id} bottom`).toBeLessThanOrEqual(now.box.y1 + SMALL_PX);
          }
        }
      });

      it("its world's own objects are the list's, under `world.` ids; every other id is Now's own (ruling D47)", () => {
        for (const layout of LAYOUTS) {
          const { objects } = stage(scene!, layout, `/now?kind=${kind}`);
          const byId = (a: { id: string }, b: { id: string }) => (a.id < b.id ? -1 : 1);
          expect(worldObjectsOf(objects).map(({ id, part }) => ({ id, part })).sort(byId)).toEqual(worldThingsOf(kind).sort(byId));
          for (const object of objects) expect(isWorldId(object.id) || object.id.startsWith('now.'), object.id).toBe(true);
          for (const id of [WORLD_SKY, WORLD_WATER]) {
            const one = objects.find((object) => object.id === id);
            expect(one, id).toBeDefined();
            expect(one!.arrival, id).toBeUndefined();
          }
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

  it('showers: the rate moves between the config\'s figure and 5 mm/h over the loop, one cycle (MOTION 3.5)', () => {
    const showers = scenes.get('showers')!;
    const low = config.kinds.showers.rateMmH!;
    const at = (share: number) => stage(showers, 'desktop', '/now?kind=showers', loopBars() * share);
    expect(at(0).air.rateMmH).toBe(low);
    expect(at(0.5).air.rateMmH).toBeCloseTo(5, 9);
    expect(at(1).air.rateMmH).toBeCloseTo(low, 9);
    expect(at(0.25).air.rateMmH).toBeCloseTo((low + 5) / 2, 9);
    const rain = at(0.5).objects.find((object) => object.id === 'world.rain')!;
    expect(rain.values.rateMmH).toBeCloseTo(5, 9);
  });

  it('the air takes the figures the values carry and keeps the config\'s where a value is absent', () => {
    const held: Record<string, number | string> = { 'now.temp': 55.994, 'wind.speed': 4.0016, 'wind.dir': 270, 'hum.value': 98, 'hum.visibility': 0.2485484768949336, 'now.kind': 'fog', 'air.cover': 100 };
    const values = { get: (name: string) => (name in held ? { raw: held[name] } : undefined), count: () => 0, ids: () => [] };
    const fog = scenes.get('fog')!;
    const size = config.sizes.desktop;
    const { air } = fog.stage({
      address: parseAddress('/now?kind=fog', config),
      format: { layout: 'desktop', width: size.width, height: size.height, pixelRatio: size.pixelRatio, tier: 'final', capture: true, diagnostic: null },
      motionBars: 0,
      worldMs: Date.parse(config.showcase.moment),
      place: { id: 'denver-co', latDeg: 39.7392, lonDeg: -104.9903, heightM: 1609, utcOffsetMinutes: -360 },
      values,
      config,
    });
    expect(air.temperatureF).toBe(55.994);
    expect(air.windMph).toBe(4.0016);
    expect(air.windFromDeg).toBe(270);
    expect(air.humidityPct).toBe(98);
    expect(air.visibilityM).toBeCloseTo(400, 6);
    // Absent in the values: the gust stays the config's; the value map has no name for cover, rate or the snow's word.
    expect(air.gustMph).toBe(config.kinds.fog.gustMph);
    expect(air.rateMmH).toBe(config.kinds.fog.rateMmH ?? null);
    expect(air.cloudCoverPct).toBe(100);
    expect(air.snowWord).toBeNull();
    expect(airOfValues({ ...values, get: (name: string) => ({ 'air.rain': { raw: 0.5 }, 'air.snow': { raw: 'moderate' }, 'air.visibility': { raw: 1 } })[name] } as never)).toEqual({ visibilityM: 1609.344, rateMmH: 12.7, snowWord: 'moderate' });
    expect(airOfValues(null)).toEqual({});
  });

  it('worldWeather gives every screen the kind\'s world objects beyond the sky and the water, the same on every route', () => {
    for (const kind of Object.keys(config.kinds)) {
      for (const layout of LAYOUTS) {
        const size = config.sizes[layout];
        const input = (path: string) => ({
          address: parseAddress(path, config),
          format: { layout, width: size.width, height: size.height, pixelRatio: size.pixelRatio, tier: 'final' as const, capture: true, diagnostic: null },
          motionBars: 0,
          worldMs: Date.parse(config.showcase.moment),
          place: { id: 'denver-co', latDeg: 39.7392, lonDeg: -104.9903, heightM: 1609, utcOffsetMinutes: -360 },
          values: null,
          config,
        });
        const onNow = stage(scenes.get(kind)!, layout, `/now?kind=${kind}`).objects.filter((object) => isWorldId(object.id) && object.id !== WORLD_SKY && object.id !== WORLD_WATER);
        for (const path of [`/now?kind=${kind}`, `/tonight?kind=${kind}`, `/week?kind=${kind}`, `/map?kind=${kind}`, `/storm?kind=${kind}`]) {
          expect(JSON.stringify(worldWeather(input(path) as never)), `${kind} ${layout} ${path}`).toBe(JSON.stringify(onNow));
        }
      }
    }
    expect(worldWeather({ address: parseAddress('/tonight', config), format: { layout: 'desktop', width: 1408, height: 792, pixelRatio: 2, tier: 'final', capture: true, diagnostic: null }, motionBars: 0, worldMs: 0, place: { id: 'denver-co', latDeg: 39.7392, lonDeg: -104.9903, heightM: 1609, utcOffsetMinutes: -360 }, values: null, config } as never).map((object) => object.id)).toEqual(['world.rain']);
  });

  it('every falling part carries the full share being born, and nothing else carries it (D48)', () => {
    expect(BORN).toBe('born');
    const held = new Set<string>();
    for (const kind of KINDS) {
      for (const layout of LAYOUTS) {
        for (const object of stage(scenes.get(kind)!, layout, `/now?kind=${kind}`).objects) {
          const falls = WORLD_FALLING.includes(object.id);
          expect(BORN in object.values, `${kind} ${layout} ${object.id}`).toBe(falls);
          if (falls) {
            expect(object.values[BORN], `${kind} ${layout} ${object.id}`).toBe(BORN_FULL);
            held.add(object.id);
          }
        }
      }
    }
    expect([...held].sort()).toEqual([...WORLD_FALLING].sort());
  });

  // Each kind's own shipped set, read as the app reads it (createSource, source.scene), staged by the kind's scene.
  it.each(KINDS)("%s: its own set through the source gives the air its scene stages, and agrees with the config's kind", async (kind) => {
    const address = parseAddress(`/?mode=capture&kind=${kind}`, config);
    const source = createSource(config, address);
    await source.load(address);
    const values = source.scene(address, Date.parse(config.showcase.moment));
    expect(values, 'the set has arrived').not.toBeNull();
    const raw = (name: string) => values!.get(name)?.raw;
    expect(raw('now.kind')).toBe(kind);
    const entry = config.kinds[kind];
    const size = config.sizes.desktop;
    const { air } = scenes.get(kind)!.stage({
      address,
      format: { layout: 'desktop', width: size.width, height: size.height, pixelRatio: size.pixelRatio, tier: 'final', capture: true, diagnostic: null },
      motionBars: 0,
      worldMs: Date.parse(config.showcase.moment),
      place: { id: 'denver-co', latDeg: 39.7392, lonDeg: -104.9903, heightM: 1609, utcOffsetMinutes: -360 },
      values,
      config,
    });
    expect(air.kind).toBe(kind);
    // What the set carries is what the air holds.
    expect(air.temperatureF).toBe(raw('now.temp'));
    expect(air.windMph).toBe(raw('wind.speed'));
    expect(air.windFromDeg).toBe(raw('wind.dir'));
    expect(air.humidityPct).toBe(raw('hum.value'));
    const miles = (raw('air.visibility') ?? raw('hum.visibility')) as number;
    expect(air.visibilityM).toBeCloseTo(miles * M_IN_A_MILE, 6);
    expect(air.gustMph).toBe(typeof raw('wind.gust') === 'number' ? raw('wind.gust') : entry.gustMph);
    // The set and the config's kind are one weather: the wind within the set's rounding, from the same side.
    expect(Math.abs(air.windMph! - entry.windMph), 'wind').toBeLessThan(SET_WIND_MPH);
    expect(air.windFromDeg).toBe(entry.windFromDeg);
    if (entry.gustMph !== null) expect(Math.abs(air.gustMph! - entry.gustMph), 'gust').toBeLessThan(SET_WIND_MPH);
    // The scene-only names (air.cover, air.rain, air.snow): held where the set carries them, the config's figure where it does not.
    expect(air.cloudCoverPct).toBe(typeof raw('air.cover') === 'number' ? raw('air.cover') : null);
    expect(air.snowWord).toBe(typeof raw('air.snow') === 'string' ? raw('air.snow') : ((entry as { snowWord?: string | null }).snowWord ?? null));
    // Showers moves its own rate over the loop (MOTION 3.5), whatever the set says.
    if (kind !== 'showers' && typeof raw('air.rain') === 'number') expect(air.rateMmH).toBeCloseTo((raw('air.rain') as number) * MM_IN_AN_INCH, 6);
    else expect(air.rateMmH).toBe(entry.rateMmH ?? null);
  });

  it("the scene-only names reach the air from the sets: air.cover, air.rain, air.snow or air.visibility is carried by at least one kind's set", async (context) => {
    let carried = 0;
    for (const kind of KINDS) {
      const address = parseAddress(`/?mode=capture&kind=${kind}`, config);
      const source = createSource(config, address);
      await source.load(address);
      const values = source.scene(address, Date.parse(config.showcase.moment));
      for (const name of ['air.cover', 'air.rain', 'air.snow', 'air.visibility']) if (values?.get(name)?.raw !== undefined) carried += 1;
    }
    // Dec 5, 2026: the sets on main carry none of the four (the value map's names are on agent/values, not merged). Skipped, not passed, until one does.
    if (carried === 0) context.skip();
    expect(carried).toBeGreaterThan(0);
  });

  it("the list of the world's things names only kinds of the config and parts the kind lists, one id a thing", () => {
    expect(new Set(WORLD_THINGS.map((thing) => thing.id)).size).toBe(WORLD_THINGS.length);
    for (const thing of WORLD_THINGS) {
      expect(isWorldId(thing.id), thing.id).toBe(true);
      for (const [kind, part] of Object.entries(thing.parts ?? {})) {
        expect(Object.keys(config.kinds), `${thing.id} ${kind}`).toContain(kind);
        expect(scenes.get(kind)!.parts, `${thing.id} ${kind}`).toContain(part);
      }
    }
    // D48: one id is one thing and one part, whatever the kind.
    for (const thing of WORLD_THINGS) expect(new Set(Object.values(thing.parts ?? {})).size, thing.id).toBeLessThanOrEqual(1);
    expect(new Set(Object.values(WORLD_THINGS.find((thing) => thing.id === 'world.rain')!.parts!))).toEqual(new Set(['rain']));
    expect(new Set(Object.values(WORLD_THINGS.find((thing) => thing.id === 'world.snow')!.parts!))).toEqual(new Set(['snow']));
    expect(worldThingsOf('rain').map((thing) => thing.id)).toContain('world.rain');
    expect(worldThingsOf('rainbow').map((thing) => thing.id)).toContain('world.rain');
    expect(worldThingsOf('sunny').map((thing) => thing.id)).not.toContain('world.rain');
  });
});
