// The Map on a frame that is not its reference frame's shape (the lead's order of Dec 8, 2026, 1:11 PM MT, item 3).
//
// kit/spec/MOTION.md 12.11 (lines 1488 to 1492): the camera follows the scale s of SCREENS R03, the lesser of the frame's
// width and height over the layout's reference frame's (the iPhone's held between 1.00 and 1.60), and where the frame is
// wider or taller than the scaled reference the extra room goes to the scene, half on each side (SCREENS line 53; the lead's
// ruling of Dec 8, 2026, 1:11 PM MT). Its test: "at 1920 x 1080 and 2560 x 1440 px the showcase's box is the reference box
// times s within the framing tolerance of 12.15".
//
// THE FAULT: the Map's camera followed the frame's WIDTH alone (src/scenes/map/chips.ts, `rest`: `format.width` over the
// reference width), so at 3440 by 1440 its land stood 2.443 times the reference's size where every other screen stood at
// 1.818, and Denver's dot 388.9 px from where the reference picture times s puts it.
import { describe, expect, it } from 'vitest';
import { parseAddress } from '../src/app/address';
import type { Layout } from '../src/core/config';
import { cameraConfig, fitFraming } from '../src/scenes/camera';
import { stageFrame } from '../src/scenes/index';
import { mapCamera, mapCityPoints, mapRestView, mapSeenBox } from '../src/scenes/map/chips';
import { scaleOf } from '../src/ui/layout/layout';
import { config, framing } from './camera-shared';

/** The framing tolerance of MOTION 12.15, px: a box's edge. What is asked here is far inside it: the same picture to a millionth of a px. */
const BOX_PX = framing.boxPx;
const NEAR_PX = 1e-6;
const LAYERS = ['/map', '/map?layer=temperature', '/map?layer=wind', '/map?layer=cloud'];
/** Frames of another shape than their layout's reference frame: wider, taller, and the iPhone's hold at both ends. */
const OFF: readonly (readonly [Layout, number, number])[] = [
  ['desktop', 3440, 1440], ['desktop', 1500, 1200], ['ipad', 1100, 1000], ['ipad', 1300, 700], ['iphone', 600, 1100], ['iphone', 393, 900], ['iphone', 900, 1600],
];
/** Frames of their layout's own shape: there the width alone and s are one number, and nothing may move. */
const SAME: readonly (readonly [Layout, number, number])[] = [['desktop', 1408, 792], ['ipad', 1194, 834], ['iphone', 393, 852], ['desktop', 1920, 1080], ['desktop', 2560, 1440]];

const frame = (layout: Layout, width: number, height: number) => ({ layout, width, height });
const points = (layout: Layout, width: number, height: number, view: string | null = null) =>
  mapCityPoints({ config, format: frame(layout, width, height), address: { view }, values: null });
const stage = (route: string, layout: Layout, width: number, height: number) =>
  stageFrame({
    address: parseAddress(route, config),
    format: { layout, width, height, pixelRatio: 2, tier: 'final', capture: true, diagnostic: null },
    motionBars: 0,
    worldMs: Date.parse(config.showcase.moment),
    place: { id: 'denver-co', latDeg: 39.7392, lonDeg: -104.9903, heightM: 1609, utcOffsetMinutes: -360 },
    values: null,
    config,
  } as never);

describe('the Map on a frame of its layout\'s own shape', () => {
  for (const [layout, width, height] of SAME) {
    it(`${layout} at ${width} by ${height}: the lens is the reference's times the width's share, the axis Denver's column times it, as it was`, () => {
      const size = config.sizes[layout], k = width / size.width;
      const reference = mapCamera(config, frame(layout, size.width, size.height), null);
      const camera = mapCamera(config, frame(layout, width, height), null);
      expect(scaleOf(layout, width, height)).toBeCloseTo(k, 12);
      expect(camera.focalPx).toBeCloseTo(reference.focalPx * k, 9);
      expect(camera.axisX).toBeCloseTo(reference.axisX * k, 9);
      expect(camera.axisY).toBe(height / 2);
      expect(camera.position).toEqual(reference.position);
    });
  }
});

describe('the Map on a frame of another shape (MOTION 12.11)', () => {
  for (const [layout, width, height] of OFF) {
    const size = config.sizes[layout];
    const s = scaleOf(layout, width, height);
    const shiftX = (width - size.width * s) / 2, shiftY = (height - size.height * s) / 2;
    const at = `${layout} at ${width} by ${height}`;

    it(`${at}: the lens follows s, the axis stands in the scaled reference, and the camera stands where the reference's does`, () => {
      const reference = mapCamera(config, frame(layout, size.width, size.height), null);
      const camera = mapCamera(config, frame(layout, width, height), null);
      expect(fitFraming(config, { layout, width, height } as never)).toEqual({ scale: s, shiftX, shiftY });
      expect(camera.focalPx).toBeCloseTo(reference.focalPx * s, 9);
      expect(camera.axisX).toBeCloseTo(reference.axisX * s + shiftX, 9);
      expect(camera.axisY).toBeCloseTo(reference.axisY * s + shiftY, 9);
      expect(camera.pitchDeg).toBe(reference.pitchDeg);
      expect(camera.position).toEqual(reference.position);
    });
    it(`${at}: every city's point is the reference picture's times s, moved by half the extra room (far inside the ${BOX_PX} px of 12.15)`, () => {
      const reference = points(layout, size.width, size.height);
      const here = points(layout, width, height);
      expect(here.map((point) => point.id)).toEqual(reference.map((point) => point.id));
      expect(here.length).toBeGreaterThan(5);
      for (const [i, point] of here.entries()) {
        expect(Math.abs(point.x - (reference[i].x * s + shiftX)), `${point.id} x`).toBeLessThan(NEAR_PX);
        expect(Math.abs(point.y - (reference[i].y * s + shiftY)), `${point.id} y`).toBeLessThan(NEAR_PX);
      }
    });
    it(`${at}: the opening view is the reference frame's own land, and a named view keeps its middle on the frame's middle`, () => {
      const reference = mapRestView(config, frame(layout, size.width, size.height));
      const here = mapRestView(config, frame(layout, width, height));
      // The frame's middle column is the scaled reference's middle column: the same point of the earth under it.
      expect(here.lonDeg).toBeCloseTo(reference.lonDeg, 9);
      expect(here.latDeg).toBeCloseTo(reference.latDeg, 9);
      expect(here.widthDeg).toBe(reference.widthDeg);
      const view = '39.7392,-104.9903,20';
      const denver = points(layout, width, height, view).find((point) => point.id === 'denver-co');
      const named = mapCamera(config, frame(layout, width, height), view);
      expect(named.focalPx).toBeCloseTo(mapCamera(config, frame(layout, size.width, size.height), view).focalPx * s, 9);
      if (denver) expect(denver.x).toBeCloseTo(width / 2, 6);
    });
    it(`${at}: the staged camera of every layer is that camera, its far softening by s`, () => {
      const camera = mapCamera(config, frame(layout, width, height), null);
      for (const route of LAYERS) {
        const staged = stage(route, layout, width, height).camera;
        expect(staged.focalPx, route).toBe(camera.focalPx);
        expect(staged.axisX, route).toBe(camera.axisX);
        expect(staged.position, route).toEqual(camera.position);
        expect(staged.farSoftPx, route).toBeCloseTo(cameraConfig(config).farSoftPx[layout] * s, 9);
      }
    });
  }

  it('desktop at 3440 by 1440: the numbers of the fault: the lens at 1.818 and not 2.443 of the reference, Denver 440 px right of the scaled reference\'s left edge', () => {
    const reference = mapCamera(config, frame('desktop', 1408, 792), null);
    const camera = mapCamera(config, frame('desktop', 3440, 1440), null);
    expect(camera.focalPx / reference.focalPx).toBeCloseTo(1440 / 792, 9);
    expect(camera.axisX - reference.axisX * (1440 / 792)).toBeCloseTo((3440 - 1408 * (1440 / 792)) / 2, 9);
  });
  it('desktop at 3440 by 1440: the land a visitor reads is no less than the reference frame shows (more of it is seen, none is stretched)', () => {
    const [west, south, east, north] = mapSeenBox(config, frame('desktop', 3440, 1440), null);
    const [refWest, refSouth, refEast, refNorth] = mapSeenBox(config, frame('desktop', 1408, 792), null);
    expect(west).toBeLessThanOrEqual(refWest);
    expect(east).toBeGreaterThanOrEqual(refEast);
    expect(south).toBeLessThanOrEqual(refSouth);
    expect(north).toBeGreaterThanOrEqual(refNorth);
  });
});
