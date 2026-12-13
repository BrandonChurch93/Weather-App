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
      // The unit stays the showcase moment's: the camera is staged as ever.
      // RESTATED Dec 12, 2026 (the stage, `NO_WEATHER.air`). Old: "The unit and the air stay the showcase moment's: the camera and
      // the sky are staged as ever". New: the air is a clear sky's by the place's hour (the case under this one), not a rainbow's.
      expect(frame.unit, size).toBe(SHOWCASE_KIND);
      expect(frame.camera, size).toEqual(frameOf('/', null, size).camera);
      expect(stageFrame({ ...inputOf('/', null, size), fromSource: true } as Parameters<typeof stageFrame>[0]).objects, size).toEqual(frame.objects);
    }
  });

  it("the air names a clear sky by the place's own hour, not the showcase's kind, and nothing falls through it", () => {
    const DAY = Date.parse('2026-06-18T19:00:00Z'), NIGHT = Date.parse('2026-06-18T08:00:00Z'); // 1 PM and 2 AM in Denver
    const at = (address: string, worldMs: number, values: SceneValues | null, more: object = {}) => stageFrame({ ...inputOf(address, values), worldMs, ...more } as Parameters<typeof stageFrame>[0]);
    for (const address of ['/', '/week', '/wind', '/tonight', '/humidity', '/pressure', '/sun', '/moon', '/map', '/storm', '/places']) {
      expect(at(address, DAY, NONE).air.kind, address).toBe(NO_WEATHER.air.day);
      expect(at(address, NIGHT, NONE).air.kind, address).toBe(NO_WEATHER.air.night);
      expect(at(address, DAY, null, { fromSource: true }).air.kind, address).toBe(NO_WEATHER.air.day);
      expect(at(address, DAY, NONE).air.rateMmH, address).toBeNull();
      // A kind known, a bare input and Showcase data keep the kind's own air, to the bit.
      expect(at(address, NIGHT, valuesOf({ [KIND_VALUE]: 'rain' })).air.kind, address).toBe('rain');
      expect(at(address, NIGHT, null).air.kind, address).toBe(SHOWCASE_KIND);
    }
    expect(at('/?data=showcase', NIGHT, NONE).air.kind).toBe(SHOWCASE_KIND);
    expect(at('/?kind=snow', NIGHT, NONE).air.kind).toBe('snow');
    expect(NO_WEATHER.air.day in config.kinds && NO_WEATHER.air.night in config.kinds).toBe(true);
    // A wind that came stays the wind; the clear kind's own stands where none came.
    expect(at('/', DAY, valuesOf({ 'wind.speed': 23 })).air.windMph).toBe(23);
    expect(at('/', DAY, NONE).air.windMph).toBe(config.kinds[NO_WEATHER.air.day]!.windMph);
  });

  it("a bare input with no values stands the showcase moment's weather, as before, and a known kind is staged whole", () => {
    expect(frameOf('/', null).objects.length).toBeGreaterThan(NO_WEATHER.keeps.length);
    expect(frameOf('/?mode=capture', null).objects).toEqual(frameOf('/', null).objects);
    expect(frameOf('/', valuesOf({ [KIND_VALUE]: 'sunny' })).objects).toEqual(frameOf('/?kind=sunny', null).objects);
  });

  const lostFrame = (address: string, size: 'desktop' | 'ipad' | 'iphone' = 'desktop'): WorldFrame => stageFrame({ ...inputOf(address, null, size), fromSource: true } as Parameters<typeof stageFrame>[0]);
  const own = (frame: WorldFrame) => frame.objects.filter((object) => !object.id.startsWith(WORLD_ID_START));
  const world = (frame: WorldFrame) => frame.objects.filter((object) => object.id.startsWith(WORLD_ID_START)).map((object) => object.id).sort();

  // RESTATED Dec 12, 2026 (the stage's builder; `NO_WEATHER.reads`). OLD: every one of these screens kept its own objects under
  // values that hold nothing at all (`NONE`), equal to those of a bare input. NEW: a screen with a line in `reads` keeps its own
  // only where one of the values it reads came (the next case says what it loses without them); here they are given, at the config's
  // own figures where the screen has one, so the bodies are the bare input's by id.
  const READ = valuesOf({ 'hour[1].temp': 60, 'day[1].high': 86, 'wind.speed': 9, 'hum.value': 71, 'pres.value': 29.92, 'map.cloud_share': 0.6, 'storm.top': 50000 });
  it("with values that hold no kind another screen keeps its own objects and loses the world's weather: no rain over the week or the map", () => {
    for (const route of ['tonight', 'week', 'wind', 'humidity', 'pressure', 'sun', 'moon', 'map', 'places'] as const) {
      const read = NO_WEATHER.reads[route] !== undefined;
      const frame = frameOf(`/${route}`, read ? READ : NONE), before = frameOf(`/${route}`, null);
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
      if (read) { expect(own(frame).map((object) => object.id).sort(), route).toEqual(own(before).map((object) => object.id).sort()); continue; }
      expect(own(frame), route).toEqual(own(before));
    }
  });

  it("the forecast alone down: a screen stands as with no values at all where not one of the values its own bodies read came", () => {
    // MEASURED on main 23dad846, Dec 12, 2026, in a Live window with the forecast's host cut: seven pillars at the config's heights under "Forecast unavailable".
    const others = valuesOf({ 'sun.rise': 5.5, 'sun.set': 20.5, 'moon.lit': 40, 'city[denver].temp': 35 });
    for (const [route, names] of Object.entries(NO_WEATHER.reads)) {
      const stays = NO_WEATHER.stays[route as keyof typeof NO_WEATHER.stays] ?? [], before = own(frameOf(`/${route}`, null));
      for (const size of ['desktop', 'ipad', 'iphone'] as const) {
        const frame = frameOf(`/${route}`, others, size);
        expect(world(frame), `${route} ${size}`).toEqual([...NO_WEATHER.keeps].sort());
        expect(own(frame).every((object) => stays.includes(object.part)), `${route} ${size}`).toBe(true);
      }
      expect(own(frameOf(`/${route}`, others)).length, route).toBe(before.filter((object) => stays.includes(object.part)).length);
      // One of the values it reads is enough (a true forecast may leave some out): its own stand.
      for (const name of names) expect(own(frameOf(`/${route}`, valuesOf({ [name]: 1 }))).some((object) => !stays.includes(object.part)), `${route} ${name}`).toBe(true);
    }
    // The Sun and the Moon are reckoned on the page: no line, and their own stand under values with no kind.
    for (const route of ['sun', 'moon'] as const) { expect(NO_WEATHER.reads[route], route).toBeUndefined(); expect(own(frameOf(`/${route}`, others)).length, route).toBeGreaterThan(0); }
    // A known kind, and a page on Showcase data: nothing is taken.
    expect(own(frameOf('/week', valuesOf({ [KIND_VALUE]: 'sunny' }))).length).toBe(own(frameOf('/week', null)).length);
    expect(own(frameOf('/week?data=showcase', others)).length).toBe(own(frameOf('/week', null)).length);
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
