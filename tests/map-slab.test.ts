// The Map's stand-in slab against the land (the lead's order of Dec 5, 2026, 6:20 PM MT, item 1): one rigid box (SP35), as wide as
// `camera.map.slabWidthM` and as deep as the land's rim at that width, turned so that the rectangle holding the rim is smallest, and
// placed by each layout's land: its far edge on the rim's northmost point, its middle west to east on the land's.
import { describe, expect, it } from 'vitest';
import { parseAddress } from '../src/app/address';
import type { AppConfig, Layout } from '../src/core/config';
import { stageFrame } from '../src/scenes';
import { cameraConfig } from '../src/scenes/camera';
import { mapCamera, mapGround, mapSlabBox } from '../src/scenes/map/chips';
import { LAND_RIM_DEG, SLAB_THICK_M, SLAB_TURN_DEG } from '../src/scenes/map/settings';
import { FIRST_PLACE_AT } from '../src/scenes/settings';
import { readJson } from './helpers';

const config = readJson('config/showcase.json') as AppConfig;
const LAYOUTS: Layout[] = ['desktop', 'ipad', 'iphone'];
const RAD = Math.PI / 180;
/** The far edge's row where MOTION 12.7 reads it on approved 09, CSS px: the north edge on Desktop and iPad, the frame's left and right on iPhone. */
const FAR_EDGE_APPROVED: Record<Layout, readonly number[]> = { desktop: [241], ipad: [272], iphone: [301, 337] };
/** How far the box's far edge may stand from that reading, px: the land's own far edge (the 49th parallel) falls about 30 px across the frame and the box's is straight. */
const FAR_EDGE_WITHIN_PX = 40;
/** How far the rim may be wider than the box, as a share of the box's width (see the third test). */
const RIM_OVERRUN_SHARE = 0.04;
/** A tenth of a degree: the step the turn is fitted to. */
const TURN_STEP_DEG = 0.1;

const formatOf = (layout: Layout) => ({ layout, width: config.sizes[layout].width, height: config.sizes[layout].height, pixelRatio: 1, tier: 'final' as const, capture: true, diagnostic: null });
const slabOf = (layout: Layout) => {
  const address = parseAddress('/map', config);
  const frame = stageFrame({ address, format: formatOf(layout), motionBars: 0, worldMs: Date.parse(config.showcase.moment), place: { id: address.place, ...FIRST_PLACE_AT, utcOffsetMinutes: -360 }, values: null, config });
  return frame.objects.find((object) => object.id === 'map.slab')!;
};
/** A point of the stage on the frame, by the Map's own camera. */
const seen = (layout: Layout, x: number, y: number, z: number): { x: number; y: number } => {
  const camera = mapCamera(config, formatOf(layout), null);
  const pitch = camera.pitchDeg * RAD;
  const [dx, dy, dz] = [x - camera.position[0], y - camera.position[1], z - camera.position[2]];
  const depth = -(dy * Math.sin(pitch) + dz * Math.cos(pitch));
  return { x: camera.axisX + (camera.focalPx * dx) / depth, y: camera.axisY - (camera.focalPx * (dy * Math.cos(pitch) - dz * Math.sin(pitch))) / depth };
};
/** The rim in a frame turned `turnDeg` about y: its width and depth. */
const rimIn = (layout: Layout, turnDeg: number) => {
  const turn = turnDeg * RAD;
  const points = LAND_RIM_DEG.map((point) => mapGround(config, layout, point.lat, point.lon));
  const along = points.map((point) => point[0] * Math.cos(turn) - point[2] * Math.sin(turn));
  const across = points.map((point) => point[0] * Math.sin(turn) + point[2] * Math.cos(turn));
  return { west: Math.min(...along), east: Math.max(...along), north: Math.min(...across), south: Math.max(...across) };
};
const areaAt = (turnDeg: number): number => {
  const rim = rimIn('desktop', turnDeg);
  return (rim.east - rim.west) * (rim.south - rim.north);
};

describe('the Map\'s stand-in slab', () => {
  it('is one rigid box on the three layouts: the config\'s width, one depth, one turn', () => {
    const boxes = LAYOUTS.map((layout) => slabOf(layout));
    for (const slab of boxes) {
      expect(slab.box![0]).toBe(cameraConfig(config).map.slabWidthM);
      expect(slab.box![1]).toBe(SLAB_THICK_M);
      expect(slab.box![2]).toBeCloseTo(boxes[0]!.box![2], 9);
      expect(slab.at.rotation).toEqual([0, SLAB_TURN_DEG, 0]);
      expect(slab.at.scale).toEqual(boxes[0]!.at.scale);
    }
  });

  it('is turned so that the rectangle holding the land\'s rim is smallest, to a tenth of a degree', () => {
    expect(areaAt(SLAB_TURN_DEG)).toBeLessThanOrEqual(areaAt(SLAB_TURN_DEG - TURN_STEP_DEG));
    expect(areaAt(SLAB_TURN_DEG)).toBeLessThanOrEqual(areaAt(SLAB_TURN_DEG + TURN_STEP_DEG));
  });

  it('has the rim\'s own shape on every layout, its far edge on the northmost point and its middle on the land\'s', () => {
    for (const layout of LAYOUTS) {
      const slab = slabOf(layout);
      const box = mapSlabBox(config, layout);
      expect(slab.at.position[0]).toBeCloseTo(box.x, 9);
      expect(slab.at.position[2]).toBeCloseTo(box.z, 9);
      const rim = rimIn(layout, SLAB_TURN_DEG);
      const turn = SLAB_TURN_DEG * RAD;
      const along = box.x * Math.cos(turn) - box.z * Math.sin(turn);
      const across = box.x * Math.sin(turn) + box.z * Math.cos(turn);
      expect(across - box.depthM / 2, layout).toBeCloseTo(rim.north, 9);
      expect(along, layout).toBeCloseTo((rim.west + rim.east) / 2, 9);
      // The config's width is coast to coast (Cape Alava to West Quoddy Head); Cape Mendocino stands west of Cape Alava in the turned
      // frame, so the rim may overrun the box west and east, alike on both sides, by no more than `RIM_OVERRUN_SHARE` of the width.
      expect(rim.east - rim.west - box.widthM, layout).toBeLessThanOrEqual(RIM_OVERRUN_SHARE * box.widthM);
      console.log(`rim ${layout}: ${(rim.east - rim.west).toFixed(3)} m wide by ${(rim.south - rim.north).toFixed(3)} m deep in the box's frame; the box ${box.widthM} by ${box.depthM.toFixed(3)}`);
      // The box keeps the rim's own shape at the config's width, so the rim's south end overruns it by the same share at most.
      expect(rim.south - (across + box.depthM / 2), layout).toBeLessThanOrEqual(RIM_OVERRUN_SHARE * box.widthM);
      expect(box.depthM / box.widthM, layout).toBeCloseTo((rim.south - rim.north) / (rim.east - rim.west), 9);
    }
  });

  it('stands its far edge near the row the approved pictures have the land\'s (MOTION 12.7)', () => {
    for (const layout of LAYOUTS) {
      const box = mapSlabBox(config, layout);
      const turn = SLAB_TURN_DEG * RAD;
      const width = config.sizes[layout].width;
      // The far edge walked west to east; its rows where it crosses the frame's left edge, middle and right edge (or its own ends).
      const rows: { x: number; y: number }[] = [];
      for (let step = 0; step <= 1000; step++) {
        const [la, lc] = [(step / 1000 - 0.5) * box.widthM, -box.depthM / 2];
        rows.push(seen(layout, box.x + la * Math.cos(turn) + lc * Math.sin(turn), SLAB_THICK_M, box.z - la * Math.sin(turn) + lc * Math.cos(turn)));
      }
      const inFrame = rows.filter((row) => row.x >= 0 && row.x <= width);
      const [first, last] = [inFrame[0]!, inFrame[inFrame.length - 1]!];
      const approved = FAR_EDGE_APPROVED[layout];
      expect(Math.abs(first.y - approved[0]!), `${layout} left ${first.y.toFixed(1)}`).toBeLessThanOrEqual(FAR_EDGE_WITHIN_PX);
      expect(Math.abs(last.y - approved[approved.length - 1]!), `${layout} right ${last.y.toFixed(1)}`).toBeLessThanOrEqual(FAR_EDGE_WITHIN_PX);
      console.log(`slab ${layout}: turn ${SLAB_TURN_DEG}, far edge ${first.x.toFixed(1)}, ${first.y.toFixed(1)} to ${last.x.toFixed(1)}, ${last.y.toFixed(1)}; box ${box.widthM} by ${box.depthM.toFixed(3)} m; best turn area ${areaAt(SLAB_TURN_DEG).toFixed(4)} (-0.1: ${areaAt(SLAB_TURN_DEG - 0.1).toFixed(4)}, +0.1: ${areaAt(SLAB_TURN_DEG + 0.1).toFixed(4)})`);
    }
  });
});

describe('the slab of Storm and of the storm warning', () => {
  it('is rigid glass: one box on the three layouts, wider than every frame at the sculpture', () => {
    for (const route of ['storm', 'warning']) {
      const slabs = LAYOUTS.map((layout) => {
        const address = parseAddress(`/${route}`, config);
        const frame = stageFrame({ address, format: formatOf(layout), motionBars: 0, worldMs: Date.parse(config.showcase.moment), place: { id: address.place, ...FIRST_PLACE_AT, utcOffsetMinutes: -360 }, values: null, config });
        return { layout, frame, slab: frame.objects.find((object) => object.id === 'storm.slab')! };
      });
      for (const { layout, frame, slab } of slabs) {
        expect(slab.box, `${route} ${layout}`).toEqual(slabs[0]!.slab.box);
        expect(slab.at, `${route} ${layout}`).toEqual(slabs[0]!.slab.at);
        // The frame's width in metres at the slab's own depth from the camera.
        const across = (config.sizes[layout].width * (frame.camera.position[2] - slab.at.position[2])) / frame.camera.focalPx;
        expect(slab.box![0], `${route} ${layout}`).toBeGreaterThan(across);
      }
    }
  });
});
