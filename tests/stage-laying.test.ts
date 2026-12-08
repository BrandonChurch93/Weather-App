// THE LAND'S LINE BEHIND THE PRELOADER, THE STAGE'S SIDE (the land's ask of Dec 6, 2026, 10:24 PM MT; the lead's order of
// 10:23 PM MT, point 5 i: "you fill it from the one place your Map scene reads, as you did for the sculpture"). With no
// frame at hand, `layingOf(layout)` hands the land what a frame of that layout would: the same key and laying, the same
// fields, the slab's own box and top. Proved here against the staged frames of every layout, Map and Storm.
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { parseAddress } from '../src/app/address';
import type { AppConfig, Layout } from '../src/core/config';
import type { WorldFrame, WorldObject } from '../src/core/frame';
import { stageFrame } from '../src/scenes';
import type { SceneValues } from '../src/scenes/contract';
import { mapSlabStaged } from '../src/scenes/map/chips';
import { mapLandGiven } from '../src/scenes/map/land';
import { DENVER_DEG, STORM_PLACE_VALUES } from '../src/scenes/map/settings';
import { stormSlab } from '../src/scenes/storm';
import { stormSlabGiven } from '../src/scenes/storm/land';
import { seeStormPlace, stormPlaceSeen } from '../src/scenes/storm/place';
import { LAND_FILES } from '../src/world/land/settings';
import { pieceBoxOf } from '../src/world/land/storm';
import { readJson, ROOT } from './helpers';

const config = readJson<AppConfig>('config/showcase.json');
const LAYOUTS: Layout[] = ['desktop', 'ipad', 'iphone'];
/** A storm away from Denver, for the values: Atlanta's point. */
const ATLANTA = { lat: 33.749, lon: -84.388 };

const repoFile = async (path: string): Promise<unknown> => JSON.parse(readFileSync(join(ROOT, path), 'utf8'));
const publicFile = async (path: string): Promise<Uint8Array> => new Uint8Array(readFileSync(join(ROOT, 'public', path)));
const readers = { file: publicFile, shipped: repoFile };
const valuesAt = (place: { lat: number; lon: number }): SceneValues =>
  new Map([[`storm.${STORM_PLACE_VALUES.lat}`, { raw: place.lat }], [`storm.${STORM_PLACE_VALUES.lon}`, { raw: place.lon }]]) as unknown as SceneValues;

function frameOf(route: string, layout: Layout, values: SceneValues | null = null): WorldFrame {
  const size = config.sizes[layout];
  return stageFrame({
    address: parseAddress(`/${route}`, config),
    format: { layout, width: size.width, height: size.height, pixelRatio: size.pixelRatio, tier: 'high', capture: false, diagnostic: null },
    motionBars: 0,
    worldMs: Date.parse(config.showcase.moment),
    place: { id: 'denver-co', latDeg: DENVER_DEG.lat, lonDeg: DENVER_DEG.lon, heightM: 1609, utcOffsetMinutes: -360 },
    config,
    values,
  });
}
const slabIn = (frame: WorldFrame, id: string): WorldObject => frame.objects.find((object) => object.id === id)!;
const topOf = (object: WorldObject): number => object.at.position[1] + (object.box[1] * object.at.scale[1]) / 2;

describe('the Map\'s land, laid by the layout alone', () => {
  it('answers nothing while the fields are not in', () => {
    const given = mapLandGiven(config, readers);
    for (const layout of LAYOUTS) expect(given.layingOf(layout), layout).toBeNull();
  });

  it('hands what a frame of that layout hands: the key, the very laying, the fields, and the staged slab\'s top', async () => {
    const given = mapLandGiven(config, readers);
    await given.read(LAND_FILES.sheet);
    for (const layout of LAYOUTS) {
      // Asked first with no frame, as behind the preloader; then a frame of that layout.
      const ahead = given.layingOf(layout)!;
      const frame = frameOf('map', layout);
      const slab = slabIn(frame, 'map.slab');
      const framed = given.laying(frame, slab);
      expect(ahead.key, layout).toBe(framed.key);
      expect(ahead.lay, layout).toBe(framed.lay);
      expect(ahead.fields, layout).toBe(given.fields(frame));
      expect(ahead.wallM, layout).toBe(topOf(slab));
      expect(ahead.wallM, layout).toBeGreaterThan(0);
    }
  });

  it('the scene stages the slab from the one place the line reads', () => {
    for (const layout of LAYOUTS) {
      const slab = slabIn(frameOf('map', layout), 'map.slab');
      const staged = mapSlabStaged(config, layout);
      expect(slab.at.position, layout).toEqual(staged.position);
      expect(slab.box, layout).toEqual(staged.box);
      expect(slab.at.rotation, layout).toEqual(staged.rotation);
    }
  });
});

describe('the Storm\'s piece of the land, laid by the layout alone', () => {
  it('answers nothing while the fields are not in', () => {
    const given = stormSlabGiven(config, readers);
    for (const layout of LAYOUTS) expect(given.layingOf(layout), layout).toBeNull();
  });

  for (const [name, place, values] of [['Denver\'s with no values', DENVER_DEG, null], ['the storm\'s own by the values', ATLANTA, valuesAt(ATLANTA)]] as const) {
    it(`hands what a frame of that layout hands, about ${name}: the key, the laying, the fields, the slab's box and its top`, async () => {
      const given = stormSlabGiven(config, readers);
      await given.read(LAND_FILES.sheet);
      for (const layout of LAYOUTS) {
        // Another screen is staged with these values (Now, as under the preloader): the storm's place is told there.
        frameOf('now', layout, values);
        expect(stormPlaceSeen(), layout).toEqual({ lat: place.lat, lon: place.lon });
        const ahead = given.layingOf(layout)!;
        expect(given.layingOf(layout)!.lay, 'one laying while nothing changes').toBe(ahead.lay);
        const frame = frameOf('storm', layout, values);
        const slab = slabIn(frame, 'storm.slab');
        expect(slab.values.latDeg, layout).toBe(place.lat);
        expect(slab.values.lonDeg, layout).toBe(place.lon);
        const framed = given.laying(frame, slab)!;
        expect(ahead.key, layout).toBe(framed.key);
        // The very laying made ahead is the one the frame is handed: nothing is worked out twice.
        expect(framed.lay, layout).toBe(ahead.lay);
        expect(ahead.fields, layout).toBe(given.fields(frame));
        expect(ahead.box, layout).toEqual(pieceBoxOf(slab));
        expect(ahead.wallM, layout).toBe(topOf(slab));
      }
    });
  }

  it('a frame\'s laying is not thrown out by a line asked about another place', async () => {
    const given = stormSlabGiven(config, readers);
    await given.read(LAND_FILES.sheet);
    const frame = frameOf('storm', 'desktop', null);
    const slab = slabIn(frame, 'storm.slab');
    const framed = given.laying(frame, slab)!;
    seeStormPlace(valuesAt(ATLANTA));
    const ahead = given.layingOf('desktop')!;
    expect(ahead.key).not.toBe(framed.key);
    expect(given.laying(frame, slab)!.lay).toBe(framed.lay);
    seeStormPlace(null);
  });

  it('the scene stages the slab from the one place the line reads', () => {
    for (const layout of LAYOUTS) {
      const slab = slabIn(frameOf('storm', layout), 'storm.slab');
      const one = stormSlab(config, layout, DENVER_DEG);
      expect(slab.at, layout).toEqual(one.at);
      expect(slab.box, layout).toEqual(one.box);
      expect(slab.values, layout).toEqual(one.values);
    }
  });
});
