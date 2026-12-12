// No weather known (the lead's ruling D591; src/scenes/settings.ts, `NO_WEATHER`): on a page on Live data whose address names no kind
// and whose values give none (or which a source gives no values at all), no rain is read: the sky and the sea stand, and on Now nothing else.
import { describe, expect, it } from 'vitest';
import { parseAddress } from '../src/app/address';
import type { AppConfig } from '../src/core/config';
import type { WorldFrame } from '../src/core/frame';
import { noWeatherKnown, stageFrame } from '../src/scenes';
import type { SceneValues } from '../src/scenes/contract';
import { FIRST_PLACE_AT, KIND_VALUE, NO_WEATHER, SHOWCASE_KIND, WORLD_ID_START } from '../src/scenes/settings';
import { readJson } from './helpers';

const config = readJson<AppConfig>('config/showcase.json');
const WORLD_MS = Date.parse(config.showcase.moment);
const valuesOf = (held: Readonly<Record<string, string | number>>): SceneValues => ({ get: (name) => (name in held ? { raw: held[name]! } : undefined), count: () => 0, ids: () => [] });
const inputOf = (address: string, values: SceneValues | null, size: 'desktop' | 'ipad' | 'iphone' = 'desktop') => {
  const parsed = parseAddress(address, config);
  return { address: parsed, format: { layout: size, width: config.sizes[size].width, height: config.sizes[size].height, pixelRatio: 1, tier: 'final' as const, capture: false, diagnostic: null }, motionBars: 0, worldMs: WORLD_MS, place: { id: parsed.place, ...FIRST_PLACE_AT, utcOffsetMinutes: -360 }, values, config };
};
const frameOf = (address: string, values: SceneValues | null, size: 'desktop' | 'ipad' | 'iphone' = 'desktop'): WorldFrame => stageFrame(inputOf(address, values, size) as Parameters<typeof stageFrame>[0]);
const NONE = valuesOf({});

describe('no weather known', () => {
  it("is a page on Live data whose values give no kind, or to which a source gives none, and no other", () => {
    expect(noWeatherKnown(inputOf('/', NONE))).toBe(true);
    expect(noWeatherKnown({ ...inputOf('/', null), fromSource: true })).toBe(true);
    // A bare input (no values, no word of a source) stages from the config's own figures, as ever.
    expect(noWeatherKnown(inputOf('/', null))).toBe(false);
    expect(noWeatherKnown({ ...inputOf('/', null), fromSource: false })).toBe(false);
    expect(noWeatherKnown(inputOf('/', valuesOf({ [KIND_VALUE]: 'sunny' })))).toBe(false);
    for (const showcase of ['/?kind=snow', '/?mode=capture', '/?mode=autopilot', '/?data=showcase']) {
      expect(noWeatherKnown(inputOf(showcase, NONE)), showcase).toBe(false);
      expect(noWeatherKnown({ ...inputOf(showcase, null), fromSource: true }), showcase).toBe(false);
    }
  });

  it('Now stands the sky and the sea alone on every layout: no hero, no fall, no bow, no stands', () => {
    for (const size of ['desktop', 'ipad', 'iphone'] as const) {
      const frame = frameOf('/', NONE, size);
      expect(frame.objects.map((object) => object.id).sort(), size).toEqual([...NO_WEATHER.keeps].sort());
      // The unit and the air stay the showcase moment's: the camera and the sky are staged as ever.
      expect(frame.unit, size).toBe(SHOWCASE_KIND);
      expect(frame.camera, size).toEqual(frameOf('/', null, size).camera);
      expect(stageFrame({ ...inputOf('/', null, size), fromSource: true } as Parameters<typeof stageFrame>[0]).objects, size).toEqual(frame.objects);
    }
  });

  it("a bare input with no values stands the showcase moment's weather, as before, and a known kind is staged whole", () => {
    expect(frameOf('/', null).objects.length).toBeGreaterThan(NO_WEATHER.keeps.length);
    expect(frameOf('/?mode=capture', null).objects).toEqual(frameOf('/', null).objects);
    expect(frameOf('/', valuesOf({ [KIND_VALUE]: 'sunny' })).objects).toEqual(frameOf('/?kind=sunny', null).objects);
  });

  const lostFrame = (address: string, size: 'desktop' | 'ipad' | 'iphone' = 'desktop'): WorldFrame => stageFrame({ ...inputOf(address, null, size), fromSource: true } as Parameters<typeof stageFrame>[0]);
  const own = (frame: WorldFrame) => frame.objects.filter((object) => !object.id.startsWith(WORLD_ID_START));
  const world = (frame: WorldFrame) => frame.objects.filter((object) => object.id.startsWith(WORLD_ID_START)).map((object) => object.id).sort();
  /** Values that hold what the route's row needs and no kind: the kind's source alone is down. */
  const withNeed = (route: keyof typeof NO_WEATHER.needs): SceneValues => {
    const need = NO_WEATHER.needs[route]!, held = valuesOf(need.value ? { [need.value]: 1 } : {});
    return { ...held, count: (of) => (of === need.count ? 1 : 0) };
  };

  it("another screen whose figure did not come stands none of its own: no pillar, arrow, needle, drop, arc or ball of a reading nobody took", () => {
    for (const route of ['tonight', 'week', 'wind', 'humidity', 'pressure', 'sun', 'moon'] as const) {
      expect(NO_WEATHER.needs[route]?.parts, route).toBeUndefined();
      for (const size of ['desktop', 'iphone'] as const) {
        expect(frameOf(`/${route}`, NONE, size).objects.map((object) => object.id).sort(), `${route} ${size}`).toEqual([...NO_WEATHER.keeps].sort());
        expect(lostFrame(`/${route}`, size).objects.map((object) => object.id).sort(), `${route} ${size} none`).toEqual([...NO_WEATHER.keeps].sort());
      }
      // The config's figures (a bare input) stage the screen's own, as ever.
      expect(own(frameOf(`/${route}`, null)).length, route).toBeGreaterThan(0);
    }
  });

  it("a screen whose figure came keeps its own, read from it, and loses the world's weather alone", () => {
    for (const route of ['tonight', 'week', 'wind', 'humidity', 'pressure', 'sun', 'moon', 'map', 'storm'] as const) {
      const values = withNeed(route), frame = frameOf(`/${route}`, values);
      expect(noWeatherKnown(inputOf(`/${route}`, values)), route).toBe(true);
      expect(world(frame), route).toEqual([...NO_WEATHER.keeps].sort());
      expect(own(frame).length, route).toBeGreaterThan(0);
      expect(own(frame).map((object) => object.id), route).toEqual(own(frameOf(`/${route}?data=showcase`, values)).map((object) => object.id));
    }
  });

  it("the Map keeps its country and loses its cloud; Storm keeps its piece of the country and loses the tower and the rod", () => {
    for (const [route, stays] of [['map', 'map-slab'], ['storm', 'storm-slab']] as const) {
      const parts = NO_WEATHER.needs[route]!.parts!, before = own(frameOf(`/${route}`, null));
      expect(before.some((object) => parts.includes(object.part)), route).toBe(true);
      for (const frame of [frameOf(`/${route}`, NONE), lostFrame(`/${route}`)]) {
        expect(world(frame), route).toEqual([...NO_WEATHER.keeps].sort());
        expect(own(frame).map((object) => object.part), route).toContain(stays);
        expect(own(frame).some((object) => parts.includes(object.part)), route).toBe(false);
        expect(own(frame).map((object) => object.id), route).toEqual(before.filter((object) => !parts.includes(object.part)).map((object) => object.id));
      }
    }
  });

  it("a screen with no row (Places) keeps its own while the page holds values and stands none where it holds none at all", () => {
    expect(NO_WEATHER.needs.places).toBeUndefined();
    expect(own(frameOf('/places', NONE))).toEqual(own(frameOf('/places?data=showcase', NONE)));
    expect(lostFrame('/places').objects.map((object) => object.id).sort()).toEqual([...NO_WEATHER.keeps].sort());
  });
});
