// Where a place stands on the earth (the `place-at` part): the frame's place is the one the values of the place in view
// give, so two places have two suns at one world time, and Denver stands where the runtime's first place does.
import { describe, expect, it } from 'vitest';
import { parseAddress } from '../src/app/address';
import type { AppConfig } from '../src/core/config';
import type { WorldFrame, WorldPlace } from '../src/core/frame';
import { stageFrame } from '../src/scenes';
import type { SceneValues } from '../src/scenes/contract';
import { placeOnEarth } from '../src/scenes/place';
import { FIRST_PLACE_AT, HEIGHT_WHEN_ABSENT_M, PLACE_AT_VALUES } from '../src/scenes/settings';
import { sunInStage } from '../src/world/light/bodies';
import { readJson } from './helpers';

const config = readJson<AppConfig>('config/showcase.json');
/** One world time for both places: the showcase's own moment, an evening in Denver. */
const WORLD_MS = Date.parse(config.showcase.moment);
/** Degrees: two places' suns are apart by at least this at one world time. */
const SUNS_APART_DEG = 10;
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
