// No weather known (the lead's ruling D591; src/scenes/settings.ts, `NO_WEATHER`): on a Live page whose address names no kind
// and whose value map gives none, no rain is read: the sky and the sea stand, and on Now nothing else.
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
  it('is a Live page whose values give no kind, or which has none, and no other', () => {
    expect(noWeatherKnown(inputOf('/', NONE))).toBe(true);
    expect(noWeatherKnown(inputOf('/', null))).toBe(true);
    expect(noWeatherKnown(inputOf('/?mode=capture', null))).toBe(false);
    expect(noWeatherKnown(inputOf('/', valuesOf({ [KIND_VALUE]: 'sunny' })))).toBe(false);
    expect(noWeatherKnown(inputOf('/?kind=snow', NONE))).toBe(false);
    expect(noWeatherKnown(inputOf('/?mode=capture', NONE))).toBe(false);
    expect(noWeatherKnown(inputOf('/?mode=autopilot', NONE))).toBe(false);
  });

  it('Now stands the sky and the sea alone on every layout: no hero, no fall, no bow, no stands', () => {
    for (const size of ['desktop', 'ipad', 'iphone'] as const) {
      const frame = frameOf('/', NONE, size);
      expect(frame.objects.map((object) => object.id).sort(), size).toEqual([...NO_WEATHER.keeps].sort());
      // The unit and the air stay the showcase moment's: the camera and the sky are staged as ever.
      expect(frame.unit, size).toBe(SHOWCASE_KIND);
      expect(frame.camera, size).toEqual(frameOf('/?mode=capture', null, size).camera);
      expect(frameOf('/', null, size).objects, size).toEqual(frame.objects);
    }
  });

  it("in another mode with no values the showcase moment's weather stands, as before, and a known kind is staged whole", () => {
    expect(frameOf('/?mode=capture', null).objects.length).toBeGreaterThan(NO_WEATHER.keeps.length);
    expect(frameOf('/?mode=autopilot', null).objects.length).toBeGreaterThan(NO_WEATHER.keeps.length);
    expect(frameOf('/', valuesOf({ [KIND_VALUE]: 'sunny' })).objects).toEqual(frameOf('/?kind=sunny', null).objects);
  });

  it("another screen keeps its own objects and loses the world's weather: no rain over the week or the map", () => {
    for (const route of ['tonight', 'week', 'wind', 'humidity', 'pressure', 'sun', 'moon', 'map', 'places']) {
      const frame = frameOf(`/${route}`, NONE), before = frameOf(`/${route}?mode=capture`, null);
      const world = frame.objects.filter((object) => object.id.startsWith(WORLD_ID_START)).map((object) => object.id).sort();
      expect(world, route).toEqual([...NO_WEATHER.keeps].sort());
      expect(frame.objects.filter((object) => !object.id.startsWith(WORLD_ID_START)), route).toEqual(before.objects.filter((object) => !object.id.startsWith(WORLD_ID_START)));
    }
  });
});
