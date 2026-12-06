// The Map's stand-in slab against the land (the lead's orders of Dec 5, 2026, 6:20 PM and 7:03 PM MT): one rigid box (SP35), the
// rectangle that holds the land's rim, turned so that it is smallest, and placed by each layout's land. The land is whole on every
// layout, `camera.map.slabWidthM` coast to coast (the second reading); the camera stands farther off where the picture draws it smaller.
import { describe, expect, it } from 'vitest';
import { parseAddress } from '../src/app/address';
import type { AppConfig, Layout } from '../src/core/config';
import { stageFrame } from '../src/scenes';
import { cameraConfig } from '../src/scenes/camera';
import { mapCamera, mapGround, mapRaised, mapSlabBox } from '../src/scenes/map/chips';
import { CLOUD_HEIGHT_SHARE, CLOUD_OVER_SLAB_M, LAND_COASTS_DEG, LAND_ON_STAGE, LAND_RIM_DEG, SLAB_THICK_M, SLAB_TURN_DEG } from '../src/scenes/map/settings';
import { FIRST_PLACE_AT } from '../src/scenes/settings';
import { readJson } from './helpers';

const config = readJson('config/showcase.json') as AppConfig;
const LAYOUTS: Layout[] = ['desktop', 'ipad', 'iphone'];
const RAD = Math.PI / 180;
/** The far edge's row where MOTION 12.7 reads it on approved 09, CSS px: the north edge on Desktop and iPad, the frame's left and right on iPhone. */
const FAR_EDGE_APPROVED: Record<Layout, readonly number[]> = { desktop: [241], ipad: [272], iphone: [301, 337] };
/** How far the box's far edge may stand from that reading, px: the land's own far edge (the 49th parallel) falls about 30 px across the frame and the box's is straight. */
const FAR_EDGE_WITHIN_PX = 40;
/** How much wider than coast to coast the rim's rectangle may be, as a share: Cape Mendocino and the turn add 7.1%. */
const RIM_OVERRUN_SHARE = 0.08;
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
  it('is one rigid box on the three layouts: one width, one depth, one turn', () => {
    const boxes = LAYOUTS.map((layout) => slabOf(layout));
    for (const slab of boxes) {
      expect(slab.box![0]).toBeCloseTo(boxes[0]!.box![0], 9);
      expect(slab.box![0]).toBeGreaterThan(cameraConfig(config).map.slabWidthM);
      expect(slab.box![0]).toBeLessThan(cameraConfig(config).map.slabWidthM * (1 + RIM_OVERRUN_SHARE));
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

  it('is the rectangle that holds the rim on every layout: its four edges on the rim\'s four far points', () => {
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
      expect(across + box.depthM / 2, layout).toBeCloseTo(rim.south, 9);
      expect(along - box.widthM / 2, layout).toBeCloseTo(rim.west, 9);
      expect(along + box.widthM / 2, layout).toBeCloseTo(rim.east, 9);
      console.log(`rim ${layout}: ${(rim.east - rim.west).toFixed(3)} m wide by ${(rim.south - rim.north).toFixed(3)} m deep in the box's frame; the box ${box.widthM.toFixed(3)} by ${box.depthM.toFixed(3)}`);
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
      console.log(`slab ${layout}: turn ${SLAB_TURN_DEG}, far edge ${first.x.toFixed(1)}, ${first.y.toFixed(1)} to ${last.x.toFixed(1)}, ${last.y.toFixed(1)}; box ${box.widthM.toFixed(3)} by ${box.depthM.toFixed(3)} m; best turn area ${areaAt(SLAB_TURN_DEG).toFixed(4)} (-0.1: ${areaAt(SLAB_TURN_DEG - 0.1).toFixed(4)}, +0.1: ${areaAt(SLAB_TURN_DEG + 0.1).toFixed(4)})`);
    }
  });
});

describe('the Map\'s second reading (the lead\'s order of Dec 5, 2026, 7:03 PM MT)', () => {
  const frameOf = (layout: Layout) => {
    const address = parseAddress('/map', config);
    return stageFrame({ address, format: formatOf(layout), motionBars: 0, worldMs: Date.parse(config.showcase.moment), place: { id: address.place, ...FIRST_PLACE_AT, utcOffsetMinutes: -360 }, values: null, config });
  };

  it('keeps the land whole and rigid: one size on the three layouts, the config\'s width coast to coast', () => {
    const sizes = LAYOUTS.map((layout) => {
      const rim = rimIn(layout, SLAB_TURN_DEG);
      return { width: rim.east - rim.west, depth: rim.south - rim.north };
    });
    for (const size of sizes) {
      expect(size.width).toBeCloseTo(sizes[0]!.width, 9);
      expect(size.depth).toBeCloseTo(sizes[0]!.depth, 9);
    }
    // Coast to coast along the land's own east (the stage's, turned back by the land's turn): the two capes' points.
    for (const layout of LAYOUTS) {
      const west = mapGround(config, layout, LAND_COASTS_DEG.west.lat, LAND_COASTS_DEG.west.lon);
      const east = mapGround(config, layout, LAND_COASTS_DEG.east.lat, LAND_COASTS_DEG.east.lon);
      expect(Math.hypot(east[0] - west[0], east[2] - west[2]), layout).toBeGreaterThan(cameraConfig(config).map.slabWidthM);
      expect(Math.hypot(east[0] - west[0], east[2] - west[2]), layout).toBeLessThan(cameraConfig(config).map.slabWidthM * (1 + RIM_OVERRUN_SHARE));
    }
  });

  it('stands the camera `sightM` over the layout\'s share from Denver\'s spot on the land, and `sightM` from the cloud\'s foot on the same line', () => {
    for (const layout of LAYOUTS) {
      const frame = frameOf(layout);
      const sight = cameraConfig(config).map[layout].sightM;
      const share = LAND_ON_STAGE[layout].widthShare;
      const [cx, cy, cz] = frame.camera.position;
      expect(Math.hypot(cx, cy - SLAB_THICK_M, cz), layout).toBeCloseTo(sight / share, 9);
      const cloud = frame.objects.find((object) => object.id === 'map.cloud.denver')!;
      const foot = [cloud.at.position[0], cloud.at.position[1] - CLOUD_OVER_SLAB_M - cloud.box![1] / 2, cloud.at.position[2]] as const;
      expect(cloud.box![1]).toBeCloseTo(config.world.sculptureWidthM * CLOUD_HEIGHT_SHARE, 12);
      expect(Math.hypot(foot[0] - cx, foot[1] - cy, foot[2] - cz), layout).toBeCloseTo(sight, 9);
      // On the line from the camera to Denver's spot: seen at the same point of the frame.
      const [a, b] = [seen(layout, foot[0], foot[1], foot[2]), seen(layout, 0, SLAB_THICK_M, 0)];
      expect(a.x, layout).toBeCloseTo(b.x, 6);
      expect(a.y, layout).toBeCloseTo(b.y, 6);
      console.log(`second reading ${layout}: camera ${(sight / share).toFixed(3)} m from the land, ${sight} from the cloud; the cloud's foot ${(foot[1] - SLAB_THICK_M).toFixed(3)} m over the land, ${foot[2].toFixed(3)} m toward the camera`);
    }
  });

  it('raises every sculpture on the line the rest camera sees its point of the land by', () => {
    for (const layout of LAYOUTS) {
      for (const point of LAND_RIM_DEG) {
        const ground = mapGround(config, layout, point.lat, point.lon);
        const raised = mapRaised(config, layout, ground);
        const [a, b] = [seen(layout, raised[0], raised[1], raised[2]), seen(layout, ground[0], ground[1], ground[2])];
        expect(a.x, layout).toBeCloseTo(b.x, 6);
        expect(a.y, layout).toBeCloseTo(b.y, 6);
        expect(raised[1], layout).toBeGreaterThan(ground[1]);
      }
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
