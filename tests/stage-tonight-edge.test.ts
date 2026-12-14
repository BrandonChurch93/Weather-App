// TONIGHT'S HOURS STAND WHOLE IN THE WINDOW (LAB; the lead's order of Dec 14, 2026, 11:59 AM MT, on the screens seat's find).
// On a phone 320 wide the fitted picture is cut by both side edges (the iPhone layout's scale is held at 1.00 and over), and on
// main f21aa1e8a the last hour's sun and the first hour's cloud were cut with it. The outer sculptures move in by the least that
// keeps them whole (src/scenes/tonight/window.ts) and the hours between close up with them in one pitch (D1821 (2)); the tube and
// every frame as wide as the pictures stay.
// The numbers are read from the settings and the staged frame, never typed.
import { describe, expect, it } from 'vitest';
import { parseAddress } from '../src/app/address';
import type { AppConfig, Layout } from '../src/core/config';
import type { WorldFrame, WorldObject } from '../src/core/frame';
import { stageFrame } from '../src/scenes';
import { cameraConfig, fitFraming, metresPerPx, screenRest } from '../src/scenes/camera';
import { HOUR_POINTS, HOURS } from '../src/scenes/tonight/settings';
import { HOUR_IN_WINDOW, hourIn } from '../src/scenes/tonight/window';
import { readJson } from './helpers';

const config = readJson<AppConfig>('config/showcase.json');
const LAYOUTS: Layout[] = ['desktop', 'ipad', 'iphone'];
const moment = Date.parse(config.showcase.moment);
/** Phone windows narrower than the pictures', px wide by px high. */
const NARROW: readonly (readonly [number, number])[] = [[320, 640], [340, 700], [360, 640], [375, 667]];

function tonight(layout: Layout, width: number, height: number): WorldFrame {
  return stageFrame({
    address: parseAddress('/tonight', config),
    format: { layout, width, height, pixelRatio: config.sizes[layout].pixelRatio, tier: 'final', capture: true, diagnostic: null },
    motionBars: 0,
    worldMs: moment,
    place: { id: 'denver-co', latDeg: 39.7392, lonDeg: -104.9903, heightM: 1609, utcOffsetMinutes: -420 },
    values: null,
    config,
  });
}
const hours = (frame: WorldFrame): WorldObject[] => frame.objects.filter((object) => object.part === 'hour-sculptures');
const ribbon = (frame: WorldFrame): WorldObject[] => frame.objects.filter((object) => object.part === 'ribbon');
/** The column of the frame a point of the world at the ribbon's distance stands at, px. */
const columnOf = (frame: WorldFrame, layout: Layout, x: number): number => frame.camera.axisX + (x / metresPerPx(config, layout, screenRest(config, 'tonight', layout).distanceM)) * (frame.camera.focalPx / cameraConfig(config).focalPx[layout]);
/** Half the width a sculpture's drawn body takes in the frame, px. */
const seenHalf = (frame: WorldFrame, layout: Layout, hour: WorldObject): number => ((hour.box[0] / metresPerPx(config, layout, screenRest(config, 'tonight', layout).distanceM)) * (frame.camera.focalPx / cameraConfig(config).focalPx[layout]) * HOUR_IN_WINDOW.seenShare) / 2;

describe('Tonight: an hour\'s sculpture stands whole in the window', () => {
  it('on the three approved sizes every hour stands on its label\'s own column, to the bit', () => {
    for (const layout of LAYOUTS) {
      const size = config.sizes[layout], rest = screenRest(config, 'tonight', layout), mPerPx = metresPerPx(config, layout, rest.distanceM);
      const staged = hours(tonight(layout, size.width, size.height));
      expect(staged).toHaveLength(HOURS[layout]);
      staged.forEach((hour, index) => expect(hour.at.position[0]).toBe((HOUR_POINTS[layout][index][0] - rest.axisX) * mPerPx));
    }
  });
  it('on a phone narrower than the pictures\' every sculpture\'s drawn body is inside the window with the edge\'s room', () => {
    for (const [width, height] of NARROW) {
      const frame = tonight('iphone', width, height);
      for (const hour of hours(frame)) {
        const at = columnOf(frame, 'iphone', hour.at.position[0]), half = seenHalf(frame, 'iphone', hour);
        expect(at - half).toBeGreaterThanOrEqual(HOUR_IN_WINDOW.edgePx - 1e-9);
        expect(at + half).toBeLessThanOrEqual(width - HOUR_IN_WINDOW.edgePx + 1e-9);
      }
    }
  });
  it('at 320 wide the outer two move in, by the least that does it, and the three between close up with them in one pitch', () => {
    const frame = tonight('iphone', 320, 640), staged = hours(frame), fit = fitFraming(config, { layout: 'iphone', width: 320, height: 640 });
    const pictured = HOUR_POINTS.iphone.map(([column]) => column * fit.scale + fit.shiftX);
    const at = staged.map((hour) => columnOf(frame, 'iphone', hour.at.position[0]));
    expect(at[0]).toBeGreaterThan(pictured[0]);
    expect(at[0] - seenHalf(frame, 'iphone', staged[0])).toBeCloseTo(HOUR_IN_WINDOW.edgePx, 6);
    const last = at.length - 1;
    expect(at[last]).toBeLessThan(pictured[last]);
    expect(at[last] + seenHalf(frame, 'iphone', staged[last])).toBeCloseTo(320 - HOUR_IN_WINDOW.edgePx, 6);
    // One pitch (D1821 (2)): every gap is the pictures' own gap times one share, so no outer gap is pinched.
    const share = (at[last] - at[0]) / (pictured[last] - pictured[0]);
    expect(share).toBeLessThan(1);
    for (let index = 1; index <= last; index += 1) expect(at[index] - at[index - 1]).toBeCloseTo((pictured[index] - pictured[index - 1]) * share, 6);
  });
  it('the hours keep their order and no two sculptures\' bodies meet', () => {
    for (const [width, height] of NARROW) {
      const frame = tonight('iphone', width, height), staged = hours(frame);
      for (let index = 1; index < staged.length; index += 1) {
        const a = staged[index - 1], b = staged[index], mPerPx = metresPerPx(config, 'iphone', screenRest(config, 'tonight', 'iphone').distanceM);
        expect(b.at.position[0]).toBeGreaterThan(a.at.position[0]);
        expect(Math.hypot(b.at.position[0] - a.at.position[0], b.at.position[1] - a.at.position[1]) / mPerPx).toBeGreaterThan((a.box[0] / mPerPx) * HOUR_IN_WINDOW.seenShare);
      }
    }
  });
  it('the tube is not moved: its pieces at 320 wide are the pieces of the pictures\' width, and it still runs past both sides of the window', () => {
    const narrow = ribbon(tonight('iphone', 320, 640)), whole = ribbon(tonight('iphone', config.sizes.iphone.width, config.sizes.iphone.height));
    expect(narrow.map((piece) => [piece.at.position, piece.at.rotation])).toEqual(whole.map((piece) => [piece.at.position, piece.at.rotation]));
    const frame = tonight('iphone', 320, 640), xs = narrow.map((piece) => columnOf(frame, 'iphone', piece.at.position[0]));
    expect(Math.min(...xs)).toBeLessThan(0);
    expect(Math.max(...xs)).toBeGreaterThan(320);
  });
  it('the rule itself: nothing where there is room, the least move where there is not, the middle where the window is too narrow', () => {
    const half = (40 * HOUR_IN_WINDOW.seenShare) / 2 + HOUR_IN_WINDOW.edgePx;
    expect(hourIn(160, 40, 320)).toBe(0);
    expect(hourIn(half, 40, 320)).toBe(0);
    expect(hourIn(half - 3, 40, 320)).toBeCloseTo(3, 9);
    expect(hourIn(320 - half + 5, 40, 320)).toBeCloseTo(-5, 9);
    expect(hourIn(3, 40, 2 * half - 2)).toBeCloseTo(half - 1 - 3, 9);
  });
  it('one pitch at every narrow width: no gap between two hours is under the widest sculpture\'s drawn body', () => {
    for (const [width, height] of NARROW) {
      const frame = tonight('iphone', width, height), staged = hours(frame);
      const at = staged.map((hour) => columnOf(frame, 'iphone', hour.at.position[0]));
      for (let index = 1; index < at.length; index += 1) expect(at[index] - at[index - 1]).toBeGreaterThan(2 * Math.max(...staged.map((hour) => seenHalf(frame, 'iphone', hour))));
    }
  });
});
