// The cloud over the place by the hour (the lead's ruling D577; src/scenes/map/hour.ts): the Map's cloud and what falls under it
// follow the values' two words, `map.cloud_share` and `map.rain_rate`; with no word they are the kind's, as before.
import { describe, expect, it } from 'vitest';
import { parseAddress } from '../src/app/address';
import type { AppConfig } from '../src/core/config';
import type { WorldFrame } from '../src/core/frame';
import { stageFrame } from '../src/scenes';
import type { SceneValues } from '../src/scenes/contract';
import { cloudSizeAt, fallsAt, mapHourTold } from '../src/scenes/map/hour';
import { CLOUD_BY_HOUR, CLOUD_HEIGHT_SHARE } from '../src/scenes/map/settings';
import { readJson } from './helpers';

const config = readJson<AppConfig>('config/showcase.json');
const WORLD_MS = Date.parse(config.showcase.moment);
const valuesOf = (held: Readonly<Record<string, string | number>>): SceneValues => ({ get: (name: string) => (name in held ? { raw: held[name]! } : undefined), count: () => 0, ids: () => [] }) as unknown as SceneValues;
const frameOf = (address: string, values: SceneValues | null): WorldFrame => {
  const parsed = parseAddress(address, config);
  return stageFrame({ address: parsed, format: { layout: 'desktop', width: config.sizes.desktop.width, height: config.sizes.desktop.height, pixelRatio: 1, tier: 'final', capture: true, diagnostic: null }, motionBars: 0, worldMs: WORLD_MS, place: { id: 'denver-co', latDeg: 39.7392, lonDeg: -104.9903, heightM: 1609, utcOffsetMinutes: -360 }, config, values } as unknown as Parameters<typeof stageFrame>[0]);
};
const cloudOf = (frame: WorldFrame) => frame.objects.find((object) => object.id === 'map.cloud.denver');
const rainOf = (frame: WorldFrame) => frame.objects.find((object) => object.id === 'world.rain');
const hourOf = (share: number | null, rate: number | null) => valuesOf({ ...(share === null ? {} : { [CLOUD_BY_HOUR.share]: share }), ...(rate === null ? {} : { [CLOUD_BY_HOUR.rate]: rate }) });

describe('the cloud over the place by the hour', () => {
  it('reads the two words, held to their ranges, and nothing where none is told', () => {
    expect(mapHourTold(null)).toEqual({ cloudShare: null, rainInHr: null });
    expect(mapHourTold(valuesOf({}))).toEqual({ cloudShare: null, rainInHr: null });
    expect(mapHourTold(hourOf(1.4, -2))).toEqual({ cloudShare: 1, rainInHr: 0 });
    expect(mapHourTold(valuesOf({ [CLOUD_BY_HOUR.share]: 'much' }))).toEqual({ cloudShare: null, rainInHr: null });
  });

  it('sizes the cloud by the share: whole with no word, none under a clear sky, never a wisp over rain', () => {
    expect(cloudSizeAt({ cloudShare: null, rainInHr: null })).toBe(1);
    expect(cloudSizeAt({ cloudShare: null, rainInHr: 0 })).toBe(1);
    expect(cloudSizeAt({ cloudShare: 0, rainInHr: 0 })).toBeNull();
    expect(cloudSizeAt({ cloudShare: CLOUD_BY_HOUR.clearUnder / 2, rainInHr: null })).toBeNull();
    expect(cloudSizeAt({ cloudShare: 1, rainInHr: 0 })).toBe(1);
    const half = cloudSizeAt({ cloudShare: 0.5, rainInHr: 0 })!;
    expect(half).toBeCloseTo(CLOUD_BY_HOUR.leastSize + (1 - CLOUD_BY_HOUR.leastSize) * 0.5, 12);
    // The size grows with the share.
    expect(cloudSizeAt({ cloudShare: 0.2, rainInHr: 0 })!).toBeLessThan(half);
    // An hour that rains under a thin cover still has a cloud to fall from.
    expect(cloudSizeAt({ cloudShare: 0, rainInHr: 0.1 })).toBeCloseTo(CLOUD_BY_HOUR.leastSize + (1 - CLOUD_BY_HOUR.leastSize) * CLOUD_BY_HOUR.rainShare, 12);
  });

  it('with no word the Map is staged as before, object for object', () => {
    for (const address of ['/map?mode=capture', '/map?mode=capture&kind=sunny', '/map?mode=capture&kind=snow', '/map?mode=capture&layer=cloud']) {
      expect(frameOf(address, valuesOf({})).objects, address).toEqual(frameOf(address, null).objects);
    }
  });

  it('draws nothing of rain at a rate of 0 and keeps the cloud the share tells', () => {
    const before = frameOf('/map?mode=capture', null), dry = frameOf('/map?mode=capture', hourOf(0.6, 0));
    expect(rainOf(before)).toBeDefined();
    expect(rainOf(dry)).toBeUndefined();
    const size = cloudSizeAt({ cloudShare: 0.6, rainInHr: 0 })!;
    expect(cloudOf(dry)!.box[0]).toBeCloseTo(cloudOf(before)!.box[0] * size, 9);
    expect(cloudOf(dry)!.at.position).toEqual(cloudOf(before)!.at.position);
  });

  it('stages no cloud and no fall under a clear sky', () => {
    const clear = frameOf('/map?mode=capture', hourOf(0.02, 0));
    expect(cloudOf(clear)).toBeUndefined();
    expect(rainOf(clear)).toBeUndefined();
    // The land, the sky and the sea stand.
    expect(clear.objects.some((object) => object.id === 'map.slab')).toBe(true);
  });

  it('lets the rain fall at the rate told, under the cloud as large as it is', () => {
    const wet = frameOf('/map?mode=capture', hourOf(1, 0.25)), rain = rainOf(wet)!;
    expect(rain.values.rateMmH).toBeCloseTo(0.25 * 25.4, 9);
    const small = frameOf('/map?mode=capture', hourOf(0.5, 0.25)), cloud = cloudOf(small)!, under = rainOf(small)!;
    // The fall's top is the smaller cloud's under face.
    expect(under.at.position[1] + under.box[1] / 2).toBeCloseTo(cloud.at.position[1] - cloud.box[1] / 2, 9);
    expect(cloud.box[1]).toBeCloseTo(cloud.box[0] * CLOUD_HEIGHT_SHARE, 9);
    expect(under.box[0]).toBeLessThan(rain.box[0]);
  });

  it('stages a rain where the kind in view holds none and the hour rains', () => {
    expect(rainOf(frameOf('/map?mode=capture&kind=sunny', null))).toBeUndefined();
    const wet = frameOf('/map?mode=capture&kind=sunny', hourOf(0.9, 0.1)), rain = rainOf(wet)!;
    expect(rain.part).toBe('rain');
    expect(rain.values.born).toBe(1);
    expect(rain.values.rateMmH).toBeCloseTo(2.54, 9);
    // In the Map's own box under the cloud, as the kind's rain is.
    const kinds = rainOf(frameOf('/map?mode=capture', hourOf(0.9, 0.1)))!;
    expect(rain.box).toEqual(kinds.box);
    expect(rain.at.position).toEqual(kinds.at.position);
  });

  it("leaves a snow of the kind in view as the kind has it while the hour rains, and takes it out at 0", () => {
    const snow = (frame: WorldFrame) => frame.objects.find((object) => object.part === 'snow');
    expect(snow(frameOf('/map?mode=capture&kind=snow', null))).toBeDefined();
    expect(snow(frameOf('/map?mode=capture&kind=snow', hourOf(0.8, 0.05)))).toBeDefined();
    expect(snow(frameOf('/map?mode=capture&kind=snow', hourOf(0.8, 0)))).toBeUndefined();
  });

  it('leaves a hurricane its own body and rain', () => {
    const address = '/map?mode=capture&kind=hurricane';
    expect(frameOf(address, hourOf(0, 0)).objects).toEqual(frameOf(address, null).objects);
  });

  it('fallsAt hands the objects back where no rate is told', () => {
    const objects = frameOf('/map?mode=capture', null).objects;
    expect(fallsAt(objects, { cloudShare: 0.5, rainInHr: null }, true)).toEqual(objects);
  });
});
