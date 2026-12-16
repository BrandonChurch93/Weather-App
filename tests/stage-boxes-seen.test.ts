// THE BOXES SET BY THE PICTURES (the lead's orders of Dec 6, 2026, 7:24 PM, 7:56 PM, 8:10 PM and 8:27 PM MT):
// what stands behind a Now cloud is staged as the rest camera SEES it (`behindSculpture`, src/scenes/now/boxes.ts), so the
// three layouts see it at the same shares; the Map's rain stands in its own box under Denver's cloud (`fallUnderCloud`,
// src/scenes/map/fall.ts); the Map cloud's height share is the picture's and the cells keep their own.
import { describe, expect, it } from 'vitest';
import { parseAddress } from '../src/app/address';
import type { AppConfig } from '../src/core/config';
import type { WorldFrame, WorldObject } from '../src/core/frame';
import { stageFrame } from '../src/scenes';
import { hoverRest } from '../src/scenes/hover';
import { BACK_CLOUD } from '../src/scenes/cloudy/settings';
import { CELL_HEIGHT_SHARE, CLOUD_HEIGHT_SHARE, CLOUD_MID_OVER_LAND_M, FALL_DEPTH_M, FALL_FOOT_M, FALL_GAP_VALUE, FALL_HEIGHT_SHARE, FALL_TOWARD_EYE_M, FALL_WIDTH_SHARE, MAP_WIND_MPH, SLAB_THICK_M } from '../src/scenes/map/settings';
import { SUN as PARTLY_SUN, SCULPTURE_WIDTH_M as PARTLY_WIDTH_M } from '../src/scenes/partly_cloudy/settings';
import { SUN as SHOWERS_SUN } from '../src/scenes/showers/settings';
import { FIRST_PLACE_AT } from '../src/scenes/settings';
import { GLASS } from '../src/world/glass/settings';
import { rainLean } from '../src/world/weather/lean';
import { rainHeld } from '../src/world/weather/setup';
import { readJson } from './helpers';

const config = readJson<AppConfig>('config/showcase.json');
const SIZES = ['desktop', 'ipad', 'iphone'] as const;

function staged(address: string, size: (typeof SIZES)[number], capture = true): WorldFrame {
  const parsed = parseAddress(address, config);
  const format = { layout: size, width: config.sizes[size].width, height: config.sizes[size].height, pixelRatio: 1, tier: 'final', capture, diagnostic: null };
  return stageFrame({ address: parsed, format: format as never, motionBars: 0, worldMs: Date.parse(config.showcase.moment), place: { id: parsed.place, ...FIRST_PLACE_AT, utcOffsetMinutes: -360 }, values: null as never, config });
}
// THE REST SEAT (src/scenes/hover.ts; the lead's ruling of Dec 8, 2026, 4:18 PM MT, point 1 (f)): a box is measured with the heroes' rise taken off.
const one = (frame: WorldFrame, id: string): WorldObject => hoverRest(frame.objects, frame.motionBars).find((object) => object.id === id)!;

/** A staged box as the Now rest camera sees it on the sculpture's plane: its middle and its size, metres there. */
function seenOnPlane(frame: WorldFrame, object: WorldObject): { x: number; y: number; w: number; h: number } {
  const eye = frame.camera.position;
  const share = eye[2] / (eye[2] - object.at.position[2]);
  return { x: object.at.position[0] * share, y: eye[1] + (object.at.position[1] - eye[1]) * share, w: object.box[0] * share, h: object.box[1] * share };
}

describe('Now: what stands behind the cloud is seen where the picture has it on the three layouts, at one real size', () => {
  it.each([['partly_cloudy', PARTLY_SUN], ['showers', SHOWERS_SUN]] as const)('%s: the sun\'s middle is seen at its shares of the sculpture on every layout, its size is one, and it is behind the glass by the glass\'s own rule', (kind, sun) => {
    const sizes: number[][] = [];
    for (const size of SIZES) {
      const frame = staged(`/?kind=${kind}`, size);
      const object = one(frame, 'now.sun'), glass = one(frame, 'now.sculpture');
      const seen = seenOnPlane(frame, object);
      const low = config.world.sculptureLowM, widthM = PARTLY_WIDTH_M, heightM = glass.box[1] / 0.72; // the cloud's box is 0.72 of the sculpture's height (its settings)
      expect(seen.x / widthM).toBeCloseTo(sun.x, 9);
      expect((seen.y - (low + heightM / 2)) / heightM).toBeCloseTo(sun.y, 6);
      expect(object.box[0] / widthM).toBeCloseTo(sun.w, 9);
      sizes.push([...object.box]);
      // Behind: the whole ball (the family's: 0.6 of 1.22 of the box across) is farther than the plane the glass counts from.
      expect(object.at.position[2] + (object.box[0] * 1.22 * 0.6) / 2).toBeLessThan(glass.at.position[2] - GLASS.behindShare * glass.box[0]);
    }
    for (const size of sizes) expect(size).toEqual(sizes[0]);
    // On Desktop it is seen 0.45 of the sculpture's width: the picture's ball of 0.34 by the family's shape.
    const desktop = staged(`/?kind=${kind}`, 'desktop');
    expect(seenOnPlane(desktop, one(desktop, 'now.sun')).w / PARTLY_WIDTH_M).toBeCloseTo(0.45, 2);
  });
  it('the two kinds stage the same sun', () => { expect(SHOWERS_SUN).toEqual(PARTLY_SUN); });

  it('cloudy: the back cloud is about the front cloud\'s size as seen, to its right with its right edge inside the sculpture\'s box, its middle over the front cloud\'s as the picture has it, at one real size', () => {
    const sizes: number[][] = [];
    for (const size of SIZES) {
      const frame = staged('/?kind=cloudy', size);
      const back = one(frame, 'now.back-cloud'), front = one(frame, 'now.sculpture');
      const seen = seenOnPlane(frame, back);
      const widthM = config.world.sculptureWidthM;
      sizes.push([...back.box]);
      expect(seen.x / widthM).toBeCloseTo(BACK_CLOUD.x, 9);
      // As large as the front cloud as seen, to an eighth (the picture's are equal; Desktop's camera sees it smallest).
      expect(seen.w / front.box[0]).toBeGreaterThan(0.875);
      expect(seen.w / front.box[0]).toBeLessThan(1);
      // Its right edge is inside the sculpture's box and no more than 0.03 of the width from it.
      expect(seen.x + seen.w / 2).toBeLessThanOrEqual(widthM / 2);
      expect(seen.x + seen.w / 2).toBeGreaterThan(widthM * 0.47);
      expect(back.at.position[2]).toBeLessThan(front.at.position[2] - GLASS.behindShare * front.box[0]);
      // Its middle stands the picture's 0.21 of the front cloud's height over the front cloud's middle, to a hundredth.
      expect((seen.y - front.at.position[1]) / front.box[1]).toBeGreaterThan(0.2);
      expect((seen.y - front.at.position[1]) / front.box[1]).toBeLessThan(0.22);
      // Seen to the right of the front cloud's right edge: the part in view beside it, a fifth of its own width at least.
      expect(seen.x + seen.w / 2 - (front.at.position[0] + front.box[0] / 2)).toBeGreaterThan(0.2 * seen.w);
    }
    for (const size of sizes) expect(size).toEqual(sizes[0]);
  });
});

describe('the Map: the rain in its own box under Denver\'s cloud', () => {
  // THE FALL'S BOX BY THE PICTURE (the lead's rulings of Dec 7, 2026, 5:56 PM and 7:13 PM MT; src/scenes/map/settings.ts): until then the
  // box stood under the cloud's middle, as deep as the cloud, down to the land's top.
  it('its top is the cloud\'s under face, its height the layout\'s share of the gap to the land, its depth and its place toward the eye the ruled metres, and it says its own height as the gap', () => {
    expect([FALL_DEPTH_M, FALL_TOWARD_EYE_M, FALL_HEIGHT_SHARE]).toEqual([0.075, 0.03, { desktop: 0.31, ipad: 0.27, iphone: 0.22 }]);
    for (const size of SIZES) {
      for (const capture of [true, false]) {
        const frame = staged('/map?kind=rainbow', size, capture);
        const rain = one(frame, 'world.rain'), cloud = one(frame, 'map.cloud.denver');
        const width = cloud.box[0], gap = cloud.at.position[1] - cloud.box[1] / 2 - FALL_FOOT_M; // LOOK ONLY (LAB, D1996 (1)): from the cloud's own under face; the line assumed its middle at SLAB_THICK_M + CLOUD_MID_OVER_LAND_M, which a make moves
        expect(rain.part).toBe('rain');
        expect(rain.at.position[0]).toBe(cloud.at.position[0]);
        expect(rain.at.position[2]).toBeCloseTo(cloud.at.position[2] + FALL_TOWARD_EYE_M, 12);
        // LOOK ONLY (LAB, D1996 (1)): the make holds the whole box's under face, so the rain's top is where it was on every layout.
        expect(cloud.at.position[1] - cloud.box[1] / 2).toBeCloseTo(SLAB_THICK_M + CLOUD_MID_OVER_LAND_M - (config.world.sculptureWidthM * CLOUD_HEIGHT_SHARE) / 2, 12);
        expect(rain.at.position[1] + rain.box[1] / 2).toBeCloseTo(cloud.at.position[1] - cloud.box[1] / 2, 12);
        expect(rain.box[0]).toBeCloseTo(width * FALL_WIDTH_SHARE, 12);
        expect(rain.box[2]).toBe(FALL_DEPTH_M);
        expect(rain.values[FALL_GAP_VALUE]).toBeCloseTo(rain.box[1], 12);
        expect(rain.box[1]).toBeCloseTo(gap * FALL_HEIGHT_SHARE[size], 12);
        // The floor stands over the land, and the box is higher than twice the 0.04 m of the rain's shortest run (the lead's ruling of 7:34 PM MT).
        expect(rain.at.position[1] - rain.box[1] / 2).toBeGreaterThan(FALL_FOOT_M);
        expect(rain.box[1]).toBeGreaterThan(2 * 0.04);
      }
    }
  });
  it('the cloud\'s middle stands over the fall\'s box, so the rain finds what it hangs from (`rainHeld`): the place toward the eye is under half the depth', () => {
    expect(FALL_TOWARD_EYE_M).toBeLessThan(FALL_DEPTH_M / 2);
    for (const size of SIZES) {
      const frame = staged('/map?kind=rainbow', size);
      expect(rainHeld(frame.objects)?.over?.id, size).toBe('map.cloud.denver');
    }
  });
  it('the Map\'s air is still and keeps the kind\'s direction: what falls on it is plumb; Now keeps the kind\'s wind', () => {
    expect(MAP_WIND_MPH).toBe(0);
    for (const size of SIZES) {
      const map = staged('/map?kind=rainbow', size), now = staged('/?kind=rainbow', size);
      expect(map.air.windMph, size).toBe(0);
      expect(map.air.windFromDeg, size).toBe(now.air.windFromDeg);
      expect(map.air.gustMph, size).toBe(now.air.gustMph);
      expect(now.air.windMph, size).toBe(config.kinds.rainbow.windMph);
      expect(rainLean({ windFromDeg: map.air.windFromDeg, windMph: map.air.windMph, headingDeg: map.camera.headingDeg }), size).toEqual([0, 0]);
    }
  });
  it('the foot is the slab\'s flat top until the land hands its own height: a stand-in number, named', () => { expect(FALL_FOOT_M).toBe(SLAB_THICK_M); });
  it('the same rain on Now keeps Now\'s box: the Map alone restages it', () => {
    const now = one(staged('/?kind=rainbow', 'desktop'), 'world.rain'), map = one(staged('/map?kind=rainbow', 'desktop'), 'world.rain');
    expect(now.values[FALL_GAP_VALUE]).toBeUndefined();
    expect(map.id).toBe(now.id);
    expect(map.box).not.toEqual(now.box);
  });
});

describe('the Map: the cloud\'s height is the picture\'s and the cells keep their own', () => {
  it('the cloud is 0.6 as high as wide (approved 09: 0.585, 0.61, 0.615) and its under face hangs where it did', () => {
    expect(CLOUD_HEIGHT_SHARE).toBe(0.6);
    expect(CELL_HEIGHT_SHARE).toBe(0.45);
    for (const size of SIZES) {
      const cloud = one(staged('/map?kind=rainbow', size), 'map.cloud.denver');
      expect(cloud.box[1] / cloud.box[0]).toBeCloseTo(CLOUD_HEIGHT_SHARE, 12);
    }
  });
});
