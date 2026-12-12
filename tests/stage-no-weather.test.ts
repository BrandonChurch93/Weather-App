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

  it("with values that hold no kind another screen keeps its own objects and loses the world's weather: no rain over the week or the map", () => {
    for (const route of ['tonight', 'week', 'wind', 'humidity', 'pressure', 'sun', 'moon', 'map', 'places']) {
      const frame = frameOf(`/${route}`, NONE), before = frameOf(`/${route}`, null);
      expect(world(frame), route).toEqual([...NO_WEATHER.keeps].sort());
      if (route === 'places') {
        // RESTATED Dec 12, 2026 (DATA): these values hold no place in their list, and Places with nothing saved stands ONE
        // dome (kit/spec/SCREENS.md 5, `no-places`), the first of the row. OLD: the screen's own objects equal to those of
        // the frame with no values at all, a row of five empty jars (20 objects). NEW: 4 objects, each one of that row's.
        expect(own(frame).length, route).toBe(4);
        expect(own(before).length, route).toBe(20);
        for (const object of own(frame)) expect(own(before), `${route} ${object.id}`).toContainEqual(object);
        continue;
      }
      expect(own(frame), route).toEqual(own(before));
    }
  });

  it("with no values at all another screen stands the sky and the sea alone: no pillar, arrow, needle, drop, arc, ball or dome of a reading nobody took", () => {
    for (const route of ['tonight', 'week', 'wind', 'humidity', 'pressure', 'sun', 'moon', 'places'] as const) {
      expect(NO_WEATHER.stays[route], route).toBeUndefined();
      for (const size of ['desktop', 'ipad', 'iphone'] as const) expect(lostFrame(`/${route}`, size).objects.map((object) => object.id).sort(), `${route} ${size}`).toEqual([...NO_WEATHER.keeps].sort());
      // The config's figures (a bare input) stage the screen's own, as ever.
      expect(own(frameOf(`/${route}`, null)).length, route).toBeGreaterThan(0);
    }
  });

  it("with no values at all the Map keeps its country and loses its cloud; Storm keeps its piece of the country and loses the tower and the rod", () => {
    for (const route of ['map', 'storm'] as const) {
      const stays = NO_WEATHER.stays[route]!, before = own(frameOf(`/${route}`, null)), frame = lostFrame(`/${route}`);
      expect(before.some((object) => !stays.includes(object.part)), route).toBe(true);
      expect(world(frame), route).toEqual([...NO_WEATHER.keeps].sort());
      expect(own(frame).length, route).toBeGreaterThan(0);
      expect(own(frame), route).toEqual(before.filter((object) => stays.includes(object.part)));
    }
  });
});
