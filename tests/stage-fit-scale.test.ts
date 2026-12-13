// The camera follows the scale s of kit/spec/MOTION.md 12.11 (line 1488): the lesser of the frame's width and height over the
// layout's reference frame's, the iPhone layout's held between 1.00 and 1.60; the scaled reference stands in the frame's
// middle, the extra room half on each side (line 1490 with kit/spec/SCREENS.md line 53: "The 3D objects stay centred in the
// room left between the blocks"; the lead's word of Dec 8, 2026, 12:45 PM MT). Before this head the camera followed the frame's
// width alone, so a layout staged on another layout's frame (the two ends of a step of size) put its horizon off the frame.
// What is proved here is the staged camera, frame by frame; what a page draws is the lab strip's to show.
import { describe, expect, it } from 'vitest';
import { parseAddress } from '../src/app/address';
import type { Layout } from '../src/core/config';
import { moveEndBars, moveState, sizeMove } from '../src/motion/moves';
import { liveBeatSeconds } from '../src/motion/clock';
import { SIZE_REFLOW_BEATS } from '../src/motion/settings';
import { cameraBetween, travelPlace } from '../src/motion/stageMove';
import { IPHONE_SCALE_HELD, cameraConfig, fitScale, screenRest } from '../src/scenes/camera';
import { stageFrame } from '../src/scenes/index';
import { LAYOUT_RULES, scaleOf } from '../src/ui/layout/layout';
import { config } from './camera-shared';

/** Frames a second of a live window, and so the frames of a live step of size (12.12: "Live the move takes 2 beats"). */
const FRAMES_A_SECOND = 60;
const FRAMES = Math.round(SIZE_REFLOW_BEATS * liveBeatSeconds() * FRAMES_A_SECOND);
/** 12.12's test, line 1499: "the sculpture's drawn width changes by no more than 6% from one frame to the next". */
const STEP_MOST = 0.06;
/** The two pages the film's steps of size show: Storm, and Now under the rainbow. */
const ROUTES = ['/storm', '/?kind=rainbow'];
const storm = cameraConfig(config).heroes.storm;
/** The height of the sculpture's middle over the water, metres: where its row is read. */
const MIDDLE_UP_M = storm.hoverM + storm.heightM / 2;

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

interface Row { h: number; horizon: number; pxPerM: number; middleShare: number }
/**
 * The folded camera through a step of size, a row a frame. A live window is the arriving size from the move's first frame (the
 * frame before it is the leaving size at rest); a recorded sweep's frame glides with the move. Both ends are staged on the
 * instant's frame, each in its own layout, as the keeper stages them (src/capture/drawn.ts, `inputOf`).
 */
function rowsOf(route: string, a: Layout, b: Layout, way: 'live' | 'sweep'): Row[] {
  const A = config.sizes[a], B = config.sizes[b];
  const move = { ...sizeMove(), from: a, to: b };
  const endBars = moveEndBars(move as never, 0);
  const rows: Row[] = [];
  for (let i = 0; i <= FRAMES; i += 1) {
    const place = i === FRAMES ? 1 : i === 0 ? 0 : travelPlace(moveState(move as never, 0, (endBars * i) / FRAMES));
    const live = way === 'live';
    const w = live ? (i === 0 ? A.width : B.width) : Math.round(A.width + (B.width - A.width) * place);
    const h = live ? (i === 0 ? A.height : B.height) : Math.round(A.height + (B.height - A.height) * place);
    const camera = cameraBetween(stage(route, a, w, h).camera, stage(route, b, w, h).camera, place);
    const pxPerM = camera.focalPx / camera.position[2];
    rows.push({ h, horizon: camera.horizonY!, pxPerM, middleShare: (camera.horizonY! + (camera.position[1] - MIDDLE_UP_M) * pxPerM) / h });
  }
  return rows;
}
const stepMost = (rows: Row[]): number => Math.max(...rows.slice(1).map((row, i) => Math.abs(row.pxPerM / rows[i].pxPerM - 1)));
const offFrame = (rows: Row[]): number => rows.filter((row) => row.horizon < 0 || row.horizon > row.h).length;
/** How often the sculpture's row (a share of the frame's height) turns back on its way. */
function turns(rows: Row[]): number {
  let count = 0, last = 0;
  for (let i = 1; i < rows.length; i += 1) {
    const way = Math.sign(Math.round((rows[i].middleShare - rows[i - 1].middleShare) * 1e5));
    if (way !== 0 && last !== 0 && way !== last) count += 1;
    if (way !== 0) last = way;
  }
  return count;
}

describe('the fitted scale (MOTION 12.11, line 1488)', () => {
  it('is the lesser of width over width and height over height, the iPhone held; the same number the interface lays its type by', () => {
    expect(IPHONE_SCALE_HELD).toEqual({ low: LAYOUT_RULES.iphone.scaleLow, high: LAYOUT_RULES.iphone.scaleHigh });
    for (const layout of ['desktop', 'ipad', 'iphone'] as const) {
      for (const [width, height] of [[1408, 792], [1194, 834], [393, 852], [1920, 1080], [3440, 1440], [600, 1100], [393, 700], [900, 1600]]) {
        const format = { layout, width, height, pixelRatio: 2, tier: 'final', capture: true, diagnostic: null } as never;
        expect(fitScale(config, format), `${layout} on ${width} by ${height}`).toBe(scaleOf(layout, width, height));
      }
    }
  });

  it('off the reference frames the lens follows s, and the extra room lies half on each side of the scaled reference (line 1490, SCREENS line 53)', () => {
    // An iPhone frame lower than the reference is read on Tonight: there Storm has a framing of its own since Dec 12, 2026 (the
    // tower stood on the heading at 393 x 660 and 360 x 640; tests/stage-storm-short-phone.test.ts), as the reading pages and
    // This week have theirs. Tonight has none, so the rule is read whole on it.
    for (const [screen, layout, width, height] of [['storm', 'desktop', 1920, 1080], ['storm', 'desktop', 3440, 1440], ['storm', 'ipad', 1100, 1000], ['storm', 'iphone', 600, 1100], ['tonight', 'iphone', 393, 700]] as const) {
      const size = config.sizes[layout], rest = screenRest(config, screen, layout);
      const camera = stage(`/${screen}`, layout, width, height).camera;
      // The scale the interface lays its type by (SCREENS R03) is the kit's s: the world's lens follows the same number.
      expect(camera.focalPx, `${layout} ${width}`).toBeCloseTo(cameraConfig(config).focalPx[layout] * scaleOf(layout, width, height), 9);
      const s = scaleOf(layout, width, height);
      expect(camera.axisX, `${layout} ${width}`).toBeCloseTo(rest.axisX * s + (width - size.width * s) / 2, 9);
      expect(camera.horizonY!, `${layout} ${width}`).toBeCloseTo(rest.horizonY * s + (height - size.height * s) / 2, 9);
    }
  });
});

describe('a step of size with the fitted scale (MOTION 12.12, line 1499)', () => {
  // Desktop to iPhone on a live window is NOT here: its first frame steps 72.1% with the kit's scale too (the Desktop layout
  // on a phone's frame is at 0.279); the way that mends it is priced apart and not ruled (the lead, Dec 8, 2026, 12:19 PM MT).
  for (const route of ROUTES) {
    for (const [a, b] of [['iphone', 'desktop'], ['iphone', 'ipad']] as const) {
      it(`${route}, ${a} to ${b} on a live window: the horizon is in the frame every frame and no frame steps over 6%`, () => {
        const rows = rowsOf(route, a, b, 'live');
        expect(offFrame(rows)).toBe(0);
        expect(stepMost(rows)).toBeLessThanOrEqual(STEP_MOST);
      });
    }
    for (const [a, b] of [['iphone', 'desktop'], ['desktop', 'iphone']] as const) {
      it(`${route}, ${a} to ${b} in a recorded sweep: the horizon in the frame, no step over 6%, the sculpture's row never turning back`, () => {
        const rows = rowsOf(route, a, b, 'sweep');
        expect(offFrame(rows)).toBe(0);
        expect(stepMost(rows)).toBeLessThanOrEqual(STEP_MOST);
        expect(turns(rows)).toBe(0);
      });
    }
  }
});
