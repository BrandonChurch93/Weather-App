// Where a place stands on the earth (the `place-at` part): the frame's place is the one the values of the place in view
// give, so two places have two suns at one world time, and Denver stands where the runtime's first place does.
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { beforeAll, describe, expect, it } from 'vitest';
import { parseAddress } from '../src/app/address';
import type { AppConfig } from '../src/core/config';
import type { WorldFrame, WorldPlace } from '../src/core/frame';
import { stageFrame } from '../src/scenes';
import type { SceneValues } from '../src/scenes/contract';
import { placeOnEarth } from '../src/scenes/place';
import { FIRST_PLACE_AT, HEIGHT_WHEN_ABSENT_M, PLACE_AT_VALUES, STORM_AT_VALUES, STORM_PLACE_ROUTES } from '../src/scenes/settings';
import { sunInStage } from '../src/world/light/bodies';
import { createSource } from '../src/data/source';
import { SHOWCASE, fromDisk } from './dataSet';
import { readJson, ROOT } from './helpers';

const config = readJson<AppConfig>('config/showcase.json');
/** One world time for both places: the showcase's own moment, an evening in Denver. */
const WORLD_MS = Date.parse(config.showcase.moment);
/** Degrees: two places' suns are apart by at least this at one world time. */
const SUNS_APART_DEG = 10;
/** Degrees: any two of the showcase day's saved places have suns at least this far apart (Denver and Nampa are the nearest pair). */
const SUNS_APART_LEAST_DEG = 3;
const SEATTLE = { lat: 47.6062, lon: -122.3321, heightM: 56 };
const MIAMI = { lat: 25.7617, lon: -80.1918 };
const RAD = Math.PI / 180;

const valuesOf = (held: Readonly<Record<string, number>>): SceneValues => ({
  get: (name) => (name in held ? { raw: held[name]! } : undefined),
  count: () => 0,
  ids: () => [],
});
const handed = (id: string): WorldPlace => ({ id, ...FIRST_PLACE_AT, utcOffsetMinutes: -360 });
const frameOf = (id: string, values: SceneValues | null): WorldFrame =>
  stageFrame({
    address: parseAddress(`/?place=${id}`, config),
    format: { layout: 'desktop', width: config.sizes.desktop.width, height: config.sizes.desktop.height, pixelRatio: 1, tier: 'final', capture: true, diagnostic: null },
    motionBars: 0,
    worldMs: WORLD_MS,
    place: handed(id),
    values,
    config,
  });
const angleDeg = (a: readonly number[], b: readonly number[]): number => Math.acos(Math.min(1, a[0]! * b[0]! + a[1]! * b[1]! + a[2]! * b[2]!)) / RAD;

describe('place-at', () => {
  it('two places have a sun in two directions at one world time', () => {
    const seattle = frameOf('seattle-wa', valuesOf({ [PLACE_AT_VALUES.lat]: SEATTLE.lat, [PLACE_AT_VALUES.lon]: SEATTLE.lon, [PLACE_AT_VALUES.height]: SEATTLE.heightM }));
    const miami = frameOf('miami-fl', valuesOf({ [PLACE_AT_VALUES.lat]: MIAMI.lat, [PLACE_AT_VALUES.lon]: MIAMI.lon }));
    expect(seattle.place).toMatchObject({ id: 'seattle-wa', latDeg: SEATTLE.lat, lonDeg: SEATTLE.lon, heightM: SEATTLE.heightM });
    expect(miami.place).toMatchObject({ id: 'miami-fl', latDeg: MIAMI.lat, lonDeg: MIAMI.lon });
    // The same heading for both, so the difference is the place's alone.
    const heading = seattle.camera.headingDeg;
    const a = sunInStage(WORLD_MS, seattle.place, heading);
    const b = sunInStage(WORLD_MS, miami.place, heading);
    const apart = angleDeg(a.direction, b.direction);
    if (process.env.STAGE_OFFSETS) console.log(`place-at: Seattle's sun ${a.altitudeDeg.toFixed(1)} up at ${a.azimuthDeg.toFixed(1)}, Miami's ${b.altitudeDeg.toFixed(1)} up at ${b.azimuthDeg.toFixed(1)}; ${apart.toFixed(1)} degrees apart`);
    expect(apart).toBeGreaterThan(SUNS_APART_DEG);
    expect(a.altitudeDeg).toBeGreaterThan(0);
    expect(b.altitudeDeg).toBeLessThan(0);
  });

  it('a place whose values hold no height stands at the written height, and keeps its own clock', () => {
    const miami = frameOf('miami-fl', valuesOf({ [PLACE_AT_VALUES.lat]: MIAMI.lat, [PLACE_AT_VALUES.lon]: MIAMI.lon }));
    expect(miami.place.heightM).toBe(HEIGHT_WHEN_ABSENT_M);
    expect(miami.place.utcOffsetMinutes).toBe(handed('miami-fl').utcOffsetMinutes);
  });

  it('with no values, or values that hold no place, the place the runtime handed stands, the same object', () => {
    const given = handed('denver-co');
    expect(placeOnEarth(given, null)).toBe(given);
    expect(placeOnEarth(given, valuesOf({}))).toBe(given);
    expect(placeOnEarth(given, valuesOf({ [PLACE_AT_VALUES.lat]: 39 }))).toBe(given);
    expect(placeOnEarth(given, valuesOf({ [PLACE_AT_VALUES.lat]: 91, [PLACE_AT_VALUES.lon]: -100 }))).toBe(given);
    expect(frameOf('denver-co', null).place).toEqual(given);
  });

  it("Denver's own numbers leave Denver where it was: the same place to the last bit", () => {
    const denver = frameOf('denver-co', valuesOf({ [PLACE_AT_VALUES.lat]: FIRST_PLACE_AT.latDeg, [PLACE_AT_VALUES.lon]: FIRST_PLACE_AT.lonDeg, [PLACE_AT_VALUES.height]: FIRST_PLACE_AT.heightM }));
    expect(denver.place).toEqual(handed('denver-co'));
  });
});

describe.skipIf(!existsSync(join(SHOWCASE, 'manifest.json')))('place-at, through the source on the showcase day', () => {
  const start = parseAddress('/?mode=capture', config);
  const source = createSource(config, start, {
    shipped: (file) => fromDisk(join(ROOT, file)),
    shippedBytes: async (file) => (existsSync(join(ROOT, file)) ? new Uint8Array(readFileSync(join(ROOT, file))) : null),
  });
  /** The frame the runtime's own road gives: the values of the place in view from `source.scene`, the first place handed. */
  const staged = (id: string): WorldFrame => {
    const address = parseAddress(`/?mode=capture&place=${id}`, config);
    const values = source.scene(address, WORLD_MS);
    expect(values, id).not.toBeNull();
    return stageFrame({
      address,
      format: { layout: 'desktop', width: config.sizes.desktop.width, height: config.sizes.desktop.height, pixelRatio: 1, tier: 'final', capture: true, diagnostic: null },
      motionBars: 0,
      worldMs: WORLD_MS,
      place: handed(id),
      values,
      config,
    });
  };
  beforeAll(async () => {
    await source.load(start);
  });

  it('every saved place stands where its own values say, and no two have the same sun', () => {
    const ids = ['denver-co', 'nampa-id', 'seattle-wa', 'atlanta-ga', 'new-york-ny'];
    const frames = ids.map(staged);
    const suns = frames.map((frame) => sunInStage(WORLD_MS, frame.place, frames[0]!.camera.headingDeg));
    const lines: string[] = [];
    frames.forEach((frame, i) => {
      expect(frame.place.id).toBe(ids[i]);
      lines.push(`${ids[i]} ${frame.place.latDeg}, ${frame.place.lonDeg}, ${frame.place.heightM} m: sun ${suns[i]!.altitudeDeg.toFixed(2)} up at ${suns[i]!.azimuthDeg.toFixed(2)}`);
    });
    if (process.env.STAGE_OFFSETS) console.log(`place-at, the showcase day:\n${lines.join('\n')}`);
    for (let i = 1; i < frames.length; i += 1) {
      // Every place but Denver has left the first place.
      expect([frames[i]!.place.latDeg, frames[i]!.place.lonDeg]).not.toEqual([FIRST_PLACE_AT.latDeg, FIRST_PLACE_AT.lonDeg]);
      for (let j = 0; j < i; j += 1) expect(angleDeg(suns[i]!.direction, suns[j]!.direction), `${ids[i]} and ${ids[j]}`).toBeGreaterThan(SUNS_APART_LEAST_DEG);
    }
  });

  it("Denver's own values are the first place's three numbers, so Denver's frames are the frames they were", () => {
    expect(staged('denver-co').place).toEqual(handed('denver-co'));
  });
  // Fault 111 (the lead's order of Dec 6, 2026, 6:14 AM MT): the world's place for a frame is the place its address names.
  it('the place handed for each of the sixteen screens\' addresses: Storm and Warning stand at the storm, every other screen at the place in view', () => {
    // The sixteen approved screens (Desktop 01 to 16) by their addresses, as the judged list names them, and Sources after them.
    const SCREENS = ['', 'tonight', 'week', 'wind', 'humidity', 'pressure', 'sun', 'moon', 'map', 'map?layer=temperature', 'map?layer=wind', 'map?layer=cloud', 'storm', 'warning', 'search?q=Sea', 'places'];
    expect(SCREENS.length).toBe(16);
    const stormAt = { lat: 33.77, lon: -84.3 };
    const lines: string[] = [];
    for (const screen of [...SCREENS, 'sources']) {
      const address = parseAddress(`/${screen}${screen.includes('?') ? '&' : '?'}mode=capture`, config);
      const route = address.route;
      expect(route, screen).toBe(screen === '' ? 'now' : screen.split('?')[0]);
      const values = source.scene(address, WORLD_MS);
      expect(values, route).not.toBeNull();
      const frame = stageFrame({
        address,
        format: { layout: 'desktop', width: config.sizes.desktop.width, height: config.sizes.desktop.height, pixelRatio: 1, tier: 'final', capture: true, diagnostic: null },
        motionBars: 0,
        worldMs: WORLD_MS,
        place: handed(address.place),
        values,
        config,
      });
      const sun = sunInStage(WORLD_MS, frame.place, frame.camera.headingDeg);
      lines.push(`${screen || 'now'}: ${frame.place.latDeg}, ${frame.place.lonDeg}, ${frame.place.heightM} m; sun ${sun.altitudeDeg.toFixed(2)} up`);
      // The id, the clock and the instant are the place in view's and the frame's on every screen.
      expect(frame.place.id, route).toBe('denver-co');
      expect(frame.place.utcOffsetMinutes, route).toBe(-360);
      expect(frame.worldMs, route).toBe(WORLD_MS);
      if (STORM_PLACE_ROUTES.includes(route)) {
        // The storm's own point, read from the day's values and equal to the day's Atlanta storm; its sun is down at 9:42 PM EDT.
        expect([values!.get(STORM_AT_VALUES.lat)?.raw, values!.get(STORM_AT_VALUES.lon)?.raw], route).toEqual([stormAt.lat, stormAt.lon]);
        expect(frame.place, route).toEqual({ ...handed('denver-co'), latDeg: stormAt.lat, lonDeg: stormAt.lon, heightM: HEIGHT_WHEN_ABSENT_M });
        expect(sun.altitudeDeg, route).toBeLessThan(0);
      } else {
        // Denver, to the last bit: the frames of every other screen are the frames they were.
        expect(frame.place, route).toEqual(handed('denver-co'));
        expect(sun.altitudeDeg, route).toBeGreaterThan(0);
      }
    }
    if (process.env.STAGE_OFFSETS) console.log(`place-at, the sixteen screens:\n${lines.join('\n')}`);
    expect(STORM_PLACE_ROUTES).toEqual(['storm', 'warning']);
  });

  it('a Storm address whose values hold no storm stands at the place in view; a storm\'s point beyond the poles is refused', () => {
    const given = handed('denver-co');
    const denver = { [PLACE_AT_VALUES.lat]: FIRST_PLACE_AT.latDeg, [PLACE_AT_VALUES.lon]: FIRST_PLACE_AT.lonDeg, [PLACE_AT_VALUES.height]: FIRST_PLACE_AT.heightM };
    expect(placeOnEarth(given, valuesOf(denver), 'storm')).toEqual(given);
    expect(placeOnEarth(given, valuesOf({ ...denver, [STORM_AT_VALUES.lat]: 33.77 }), 'storm')).toEqual(given);
    expect(placeOnEarth(given, valuesOf({ ...denver, [STORM_AT_VALUES.lat]: 91, [STORM_AT_VALUES.lon]: -84.3 }), 'storm')).toEqual(given);
    expect(placeOnEarth(given, null, 'storm')).toBe(given);
    // The storm's values on another screen move nothing (the Map holds them too).
    const both = valuesOf({ ...denver, [STORM_AT_VALUES.lat]: 33.77, [STORM_AT_VALUES.lon]: -84.3 });
    expect(placeOnEarth(given, both, 'map')).toEqual(given);
    expect(placeOnEarth(given, both)).toEqual(given);
    expect(placeOnEarth(given, both, 'warning')).toMatchObject({ latDeg: 33.77, lonDeg: -84.3, heightM: HEIGHT_WHEN_ABSENT_M, id: 'denver-co', utcOffsetMinutes: -360 });
  });
});
