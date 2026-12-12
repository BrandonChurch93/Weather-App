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

  const LOST = { ...inputOf('/', null), fromSource: true };
  const lostFrame = (address: string, size: 'desktop' | 'ipad' | 'iphone' = 'desktop'): WorldFrame => stageFrame({ ...inputOf(address, null, size), fromSource: true } as Parameters<typeof stageFrame>[0]);

  it("with some values and no kind another screen keeps its own objects and loses the world's weather: no rain over the week or the map", () => {
    for (const route of ['tonight', 'week', 'wind', 'humidity', 'pressure', 'sun', 'moon', 'map', 'places']) {
      const frame = frameOf(`/${route}`, NONE), before = frameOf(`/${route}`, null);
      const world = frame.objects.filter((object) => object.id.startsWith(WORLD_ID_START)).map((object) => object.id).sort();
      expect(world, route).toEqual([...NO_WEATHER.keeps].sort());
      expect(frame.objects.filter((object) => !object.id.startsWith(WORLD_ID_START)), route).toEqual(before.objects.filter((object) => !object.id.startsWith(WORLD_ID_START)));
    }
  });

  it("with no values at all another screen stands the sky and the sea alone too: no pillar, arrow, needle, drop, dome or tower of a reading nobody took", () => {
    expect(noWeatherKnown(LOST)).toBe(true);
    for (const route of ['tonight', 'week', 'wind', 'humidity', 'pressure', 'sun', 'moon', 'storm', 'places']) {
      expect(NO_WEATHER.ownStays, route).not.toContain(route);
      for (const size of ['desktop', 'iphone'] as const) expect(lostFrame(`/${route}`, size).objects.map((object) => object.id).sort(), `${route} ${size}`).toEqual([...NO_WEATHER.keeps].sort());
      // With the config's figures (a bare input) the screen stages its own, as ever.
      expect(frameOf(`/${route}`, null).objects.some((object) => !object.id.startsWith(WORLD_ID_START)), route).toBe(true);
    }
  });

  it("with no values at all the Map keeps its country and loses its weather: no cloud and no fall over the land", () => {
    expect(NO_WEATHER.ownStays).toContain('map');
    const frame = lostFrame('/map'), before = frameOf('/map', null);
    expect(frame.objects.filter((object) => object.id.startsWith(WORLD_ID_START)).map((object) => object.id).sort()).toEqual([...NO_WEATHER.keeps].sort());
    const own = frame.objects.filter((object) => !object.id.startsWith(WORLD_ID_START));
    expect(own.map((object) => object.part)).toContain('map-slab');
    expect(before.objects.map((object) => object.part)).toContain('map-clouds');
    for (const part of NO_WEATHER.ownWeather) expect(own.map((object) => object.part), part).not.toContain(part);
    expect(own).toEqual(before.objects.filter((object) => !object.id.startsWith(WORLD_ID_START) && !NO_WEATHER.ownWeather.includes(object.part)));
  });
});
