// The Map's stand-in slab against the land (the lead's orders of Dec 5, 2026, 6:20 PM and 7:03 PM MT): one rigid box (SP35), the
// rectangle that holds the land's rim, turned so that it is smallest, and placed by each layout's land. The land is whole on every
// layout, `camera.map.slabWidthM` coast to coast (the second reading); the camera stands farther off where the picture draws it smaller.
import { describe, expect, it } from 'vitest';
import { parseAddress } from '../src/app/address';
import type { AppConfig, Layout } from '../src/core/config';
import { stageFrame } from '../src/scenes';
import { cameraConfig } from '../src/scenes/camera';
import { mapCamera, mapGround, mapSlabBox } from '../src/scenes/map/chips';
import { CLOUD_HEIGHT_SHARE, CLOUD_MID_OVER_LAND_M, CLOUD_TOWARD_EYE_M, LAND_COASTS_DEG, LAND_LAY, LAND_ON_STAGE, LAND_RIM_DEG, SLAB_THICK_M, SLAB_TURN_DEG } from '../src/scenes/map/settings';
import { FIRST_PLACE_AT } from '../src/scenes/settings';
import { slabLie, slabOf as stormSlab } from '../src/scenes/storm';
import { CURTAIN_RATE_KIND, SCULPTURE_BOXES, SCULPTURE_ID, SCULPTURE_MAKE_IPHONE, SCULPTURE_MAKE_WIDE, SLAB_DEPTH_FITTED_ON, SLAB_DEPTH_M, SLAB_DEPTH_STEP_M, SLAB_ROWS } from '../src/scenes/storm/settings';
import { readJson } from './helpers';

const config = readJson('config/showcase.json') as AppConfig;
const LAYOUTS: Layout[] = ['desktop', 'ipad', 'iphone'];
const RAD = Math.PI / 180;
/** Denver's cloud's drawn width on the three pictures, CSS px (kit/spec/MOTION.md 12.7, line 1450). */
const CLOUD_DRAWN_PX: Record<Layout, number> = { desktop: 205, ipad: 202, iphone: 239 };
/**
 * The ruled box's width, CSS px (the lead's ruling of Dec 7, 2026, 2:34 AM MT, the FIRST reading: the showcase's own 0.60 m at the one
 * seat; 12.15 `framing`: "the test uses the ruled box"), and the most it stands off the pictures' width, as a share (+17.8% on Desktop).
 */
const CLOUD_RULED_PX: Record<Layout, number> = { desktop: 241, ipad: 228, iphone: 213 };
const WIDTH_OFF_MOST = 0.18;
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
    // Coast to coast along the grid's own east (the lead's ruling of Dec 6, 2026, 8:02 AM MT): the two capes' points on the stage,
    // with the turn on the stage, the squash and the turn in the grid's plane undone.
    const [turn, gridTurn] = [LAND_LAY.stageTurnDeg * RAD, LAND_LAY.gridTurnDeg * RAD];
    for (const layout of LAYOUTS) {
      const west = mapGround(config, layout, LAND_COASTS_DEG.west.lat, LAND_COASTS_DEG.west.lon);
      const east = mapGround(config, layout, LAND_COASTS_DEG.east.lat, LAND_COASTS_DEG.east.lon);
      const [dx, dz] = [east[0] - west[0], east[2] - west[2]];
      const across = dx * Math.cos(turn) - dz * Math.sin(turn);
      const down = (dz * Math.cos(turn) + dx * Math.sin(turn)) / LAND_LAY.depthShare;
      expect(across * Math.cos(gridTurn) - down * Math.sin(gridTurn), layout).toBeCloseTo(cameraConfig(config).map.slabWidthM, 9);
    }
  });

  it('stands the camera `sightM` over the layout\'s share from Denver\'s spot on the land, and hangs Denver\'s cloud at its one seat, the showcase\'s own 0.60 m on the three layouts (the lead\'s ruling of Dec 7, 2026, 2:34 AM MT: drawn 241, 228 and 213 px where MOTION 12.7 reads 205, 202 and 239)', () => {
    for (const layout of LAYOUTS) {
      const frame = frameOf(layout);
      const sight = cameraConfig(config).map[layout].sightM;
      const share = LAND_ON_STAGE[layout].widthShare;
      const [cx, cy, cz] = frame.camera.position;
      expect(Math.hypot(cx, cy - SLAB_THICK_M, cz), layout).toBeCloseTo(sight / share, 9);
      const cloud = frame.objects.find((object) => object.id === 'map.cloud.denver')!;
      expect(cloud.box![1]).toBeCloseTo(cloud.box![0] * CLOUD_HEIGHT_SHARE, 12);
      // The seat (the lead's ruling of Dec 7, 2026, 1:33 AM MT, reading B): the same two numbers on the three layouts.
      expect(cloud.at.position).toEqual([0, SLAB_THICK_M + CLOUD_MID_OVER_LAND_M, CLOUD_TOWARD_EYE_M]);
      // ONE REAL SIZE (MOTION line 1410, 12.15 `rigid-glass`): the showcase's own width on every layout, so it is drawn the ruled box's
      // width and not the pictures' (`CLOUD_DRAWN_PX`; `CLOUD_RULED_PX` says by how much).
      expect(cloud.box![0], layout).toBe(config.world.sculptureWidthM);
      const pitch = frame.camera.pitchDeg * RAD;
      const [dx, dy, dz] = [cloud.at.position[0] - cx, cloud.at.position[1] - cy, cloud.at.position[2] - cz];
      const depth = -(dy * Math.sin(pitch) + dz * Math.cos(pitch));
      const drawn = (cloud.box![0] * frame.camera.focalPx) / depth;
      expect(Math.round(drawn), layout).toBe(CLOUD_RULED_PX[layout]);
      expect(Math.abs(drawn / CLOUD_DRAWN_PX[layout] - 1), layout).toBeLessThan(WIDTH_OFF_MOST);
      expect(dx).toBe(0);
      console.log(`reading B ${layout}: camera ${(sight / share).toFixed(3)} m from the land, ${depth.toFixed(3)} from the cloud's middle; the cloud ${cloud.box![0].toFixed(3)} m wide, drawn ${drawn.toFixed(1)} px`);
    }
  });
});

describe('the slab of Storm and of the storm warning', () => {
  const stormFrame = (route: string, layout: Layout) => {
    const address = parseAddress(`/${route}`, config);
    return stageFrame({ address, format: formatOf(layout), motionBars: 0, worldMs: Date.parse(config.showcase.moment), place: { id: address.place, ...FIRST_PLACE_AT, utcOffsetMinutes: -360 }, values: null, config });
  };
  /** A point of the stage on a level camera's frame. */
  const level = (frame: ReturnType<typeof stormFrame>, x: number, y: number, z: number): { x: number; y: number } => {
    const camera = frame.camera;
    const away = camera.position[2] - z;
    return { x: camera.axisX + (camera.focalPx * (x - camera.position[0])) / away, y: camera.horizonY! + (camera.focalPx * (camera.position[1] - y)) / away };
  };
  /** The four corners of the slab's top face on the frame: far left, far right, near left, near right. */
  const topFace = (frame: ReturnType<typeof stormFrame>) => {
    const slab = frame.objects.find((object) => object.id === 'storm.slab')!;
    const turn = slab.at.rotation[1] * RAD;
    const [w, h, d] = slab.box!;
    return [[-1, -1], [1, -1], [-1, 1], [1, 1]].map(([sx, sz]) => {
      const [lx, lz] = [(sx! * w) / 2, (sz! * d) / 2];
      return level(frame, slab.at.position[0] + lx * Math.cos(turn) + lz * Math.sin(turn), slab.at.position[1] + h / 2, slab.at.position[2] - lx * Math.sin(turn) + lz * Math.cos(turn));
    });
  };
  /** The row an edge of the top face crosses a column on: the edge is straight on a level camera's frame. */
  const rowAt = (a: { x: number; y: number }, b: { x: number; y: number }, x: number): number => a.y + ((b.y - a.y) * (x - a.x)) / (b.x - a.x);

  /** The rows the top face's two long edges cross the frame's two side columns on. */
  const edgeRows = (route: string, layout: Layout) => {
    const frame = stormFrame(route, layout);
    const width = config.sizes[layout].width;
    const [farLeft, farRight, nearLeft, nearRight] = topFace(frame);
    return {
      near: { left: rowAt(nearLeft!, nearRight!, 0), axis: rowAt(nearLeft!, nearRight!, frame.camera.axisX), right: rowAt(nearLeft!, nearRight!, width) },
      far: { left: rowAt(farLeft!, farRight!, 0), axis: rowAt(farLeft!, farRight!, frame.camera.axisX), right: rowAt(farLeft!, farRight!, width) },
    };
  };
  /** How far the one box's far edge may stand from each picture's, px (the lead's ruling 1 of 7:35 AM MT: the near edge is fitted, the far edge is what a rigid box gives). MEASURED: Desktop 8.0 and 25.9 high, iPad 27.1 and 11.0 low, iPhone 33.6 and 41.5 low. */
  const FAR_RESIDUE_WITHIN_PX: Record<Layout, number> = { desktop: 27, ipad: 28, iphone: 43 };

  it('is rigid glass: one box on the three layouts, its lie the layout\'s own, and both side edges cut it at its far edge and at its near edge', () => {
    for (const route of ['storm', 'warning']) {
      const slabs = LAYOUTS.map((layout) => {
        const frame = stormFrame(route, layout);
        return { layout, frame, slab: frame.objects.find((object) => object.id === 'storm.slab')! };
      });
      for (const { layout, frame, slab } of slabs) {
        // One box: the width, the height and the depth are the same glass on every layout (SP35).
        expect(slab.box, `${route} ${layout}`).toEqual(slabs[0]!.slab.box);
        expect(slab.box![2]).toBe(SLAB_DEPTH_M);
        // Its lie is the layout's own, as a camera is, and Storm and the warning over it share it.
        expect(slab.at, `${route} ${layout}`).toEqual(stormFrame('storm', layout).objects.find((object) => object.id === 'storm.slab')!.at);
        expect(slab.at.rotation[0]).toBe(0);
        expect(slab.at.rotation[2]).toBe(0);
        expect(slab.at.position[0]).toBe(0);
        // Where each long edge leaves the frame by its left and its right column, the slab is still under it: the point of the edge
        // seen on that column lies inside the slab's own width, in front of the camera. (A corner may stand beside or behind the
        // camera, so the corners are not asked.)
        const turn = slab.at.rotation[1] * RAD;
        const camera = frame.camera;
        for (const lz of [-slab.box![2] / 2, slab.box![2] / 2]) {
          for (const column of [0, config.sizes[layout].width]) {
            const k = column - camera.axisX;
            const lx = (k * (camera.position[2] - slab.at.position[2] - lz * Math.cos(turn)) - camera.focalPx * (slab.at.position[0] + lz * Math.sin(turn))) / (camera.focalPx * Math.cos(turn) - k * Math.sin(turn));
            expect(Math.abs(lx), `${route} ${layout} column ${column}`).toBeLessThan(slab.box![0] / 2);
            const z = slab.at.position[2] - lx * Math.sin(turn) + lz * Math.cos(turn);
            expect(camera.position[2] - z, `${route} ${layout} column ${column}`).toBeGreaterThan(camera.near);
            expect(level(frame, slab.at.position[0] + lx * Math.cos(turn) + lz * Math.sin(turn), 0, z).x, `${route} ${layout}`).toBeCloseTo(column, 6);
          }
        }
      }
      // The lie does differ: a layout's near edge is its own picture's.
      expect(slabs[1]!.slab.at.rotation[1]).not.toBeCloseTo(slabs[0]!.slab.at.rotation[1], 1);
    }
  });

  it('lies on each layout with its near edge on that layout\'s picture (MOTION 12.8), and its far edge where the one box gives it', () => {
    const lines: string[] = [];
    for (const layout of LAYOUTS) {
      const { near, far } = edgeRows('storm', layout);
      const picture = SLAB_ROWS[layout];
      // The near edge: the picture's own two rows, by turn and place alone.
      expect(near.left, layout).toBeCloseTo(picture.near[0], 6);
      expect(near.right, layout).toBeCloseTo(picture.near[1], 6);
      // Inside the frame from side to side, and falling to the right.
      expect(near.right, layout).toBeLessThan(config.sizes[layout].height);
      expect(near.right, layout).toBeGreaterThan(near.left);
      // The far edge: higher than the near edge, under the horizon, and the residue against the picture inside the pin.
      expect(far.right, layout).toBeGreaterThan(far.left);
      expect(far.axis, layout).toBeLessThan(near.axis);
      expect(Math.min(far.left, far.right), layout).toBeGreaterThan(stormFrame('storm', layout).camera.horizonY!);
      expect(Math.abs(far.left - picture.far[0]), layout).toBeLessThan(FAR_RESIDUE_WITHIN_PX[layout]);
      expect(Math.abs(far.right - picture.far[1]), layout).toBeLessThan(FAR_RESIDUE_WITHIN_PX[layout]);
      const slab = stormSlab(config, layout);
      expect(slab.turnDeg, layout).toBeLessThan(0);
      lines.push(`${layout}: near edge rows ${near.left.toFixed(1)} to ${near.right.toFixed(1)} (${near.axis.toFixed(1)} at the axis; the picture ${picture.near.join(' to ')}), far edge ${far.left.toFixed(1)} to ${far.right.toFixed(1)} (${far.axis.toFixed(1)}; the picture ${picture.far.join(' to ')}; residue ${(far.left - picture.far[0]).toFixed(1)} and ${(far.right - picture.far[1]).toFixed(1)} px, below zero is higher on the frame); turned ${slab.turnDeg.toFixed(2)} degrees, from ${slab.nearM.toFixed(3)} m in front of the axis to ${(-slab.farM).toFixed(3)} m behind it; the frame is ${config.sizes[layout].height} tall`);
    }
    const slab = stormSlab(config, 'desktop');
    if (process.env.STAGE_OFFSETS) console.log(`storm slab: ${slab.widthM.toFixed(3)} m wide by ${slab.depthM.toFixed(3)} m deep\n${lines.join('\n')}`);
    expect(slab.depthM).toBeGreaterThan(2);
  });

  it('the one depth is the fit of the far edge on the layouts that share the make, to a centimetre', () => {
    /** The far edge's rows at the frame's two side columns with the box `depthM` deep. */
    const farAt = (layout: Layout, depthM: number): [number, number] => {
      const frame = stormFrame('storm', layout);
      const camera = frame.camera;
      const lie = slabLie(config, layout, depthM);
      // The camera's height over the slab's top face.
      const over = camera.position[1] - frame.objects.find((object) => object.id === 'storm.slab')!.box![1];
      const axisRow = camera.horizonY! + (camera.focalPx * over) / (camera.position[2] - lie.farM);
      const perPx = ((axisRow - camera.horizonY!) * Math.tan(lie.turn)) / camera.focalPx;
      return [axisRow - perPx * camera.axisX, axisRow + perPx * (config.sizes[layout].width - camera.axisX)];
    };
    const missOf = (depthM: number): number => SLAB_DEPTH_FITTED_ON.reduce((sum, layout) => {
      const [left, right] = farAt(layout, depthM);
      return sum + (left - SLAB_ROWS[layout].far[0]) ** 2 + (right - SLAB_ROWS[layout].far[1]) ** 2;
    }, 0);
    // The helper is the stage's own far edge.
    for (const layout of LAYOUTS) {
      const { far } = edgeRows('storm', layout);
      const [left, right] = farAt(layout, SLAB_DEPTH_M);
      expect(left, layout).toBeCloseTo(far.left, 6);
      expect(right, layout).toBeCloseTo(far.right, 6);
    }
    expect(SLAB_DEPTH_FITTED_ON).toEqual(['desktop', 'ipad']);
    expect(missOf(SLAB_DEPTH_M)).toBeLessThan(missOf(SLAB_DEPTH_M - SLAB_DEPTH_STEP_M));
    expect(missOf(SLAB_DEPTH_M)).toBeLessThan(missOf(SLAB_DEPTH_M + SLAB_DEPTH_STEP_M));
  });

  it('the sculpture is three boxes of the one part, top over tower over base, in the hero\'s own box, with air beside the tower; Desktop and iPad share the make and iPhone has its own', () => {
    for (const route of ['storm', 'warning']) {
      for (const layout of LAYOUTS) {
        const frame = stormFrame(route, layout);
        const pieces = frame.objects.filter((object) => object.part === 'storm-sculpture');
        expect(pieces.map((object) => object.id), `${route} ${layout}`).toEqual(SCULPTURE_BOXES[layout].map((one) => `${SCULPTURE_ID[layout]}.${one.name}`));
        const heroes = cameraConfig(config).heroes as unknown as { storm: { widthM: number | Record<Layout, number>; heightM: number; hoverM: number } };
        const wide = typeof heroes.storm.widthM === 'number' ? heroes.storm.widthM : heroes.storm.widthM[layout];
        pieces.forEach((piece, at) => {
          expect(piece.box![0] / wide, piece.id).toBeCloseTo(SCULPTURE_BOXES[layout][at]!.widthShare, 9);
          expect(piece.box![1] / heroes.storm.heightM, piece.id).toBeCloseTo(SCULPTURE_BOXES[layout][at]!.heightShare, 9);
        });
        const slabTop = frame.objects.find((object) => object.id === 'storm.slab')!.box![1];
        // Stacked with no gap and no overlap, from the hero's top to its foot, the hover over the slab.
        let top = slabTop + heroes.storm.hoverM + heroes.storm.heightM;
        for (const piece of pieces) {
          expect(piece.at.position[1] + piece.box![1] / 2, piece.id).toBeCloseTo(top, 9);
          expect(piece.at.position[0], piece.id).toBe(0);
          top -= piece.box![1];
        }
        expect(top).toBeCloseTo(slabTop + heroes.storm.hoverM, 9);
        expect(pieces[0]!.box![0]).toBeCloseTo(wide, 9);
        expect(pieces[1]!.box![0]).toBeLessThan(wide / 2);
        expect(pieces[2]!.box![0]).toBeGreaterThan(pieces[1]!.box![0]);
        expect(pieces[2]!.box![0]).toBeLessThan(wide / 2);
      }
    }
    // Rigid glass (SP35): one make on Desktop and iPad; iPhone's own (the lead's ruling 4 of 7:35 AM MT), top a taller share, tower a shorter one.
    expect(SCULPTURE_BOXES.desktop).toBe(SCULPTURE_MAKE_WIDE);
    expect(SCULPTURE_BOXES.ipad).toBe(SCULPTURE_MAKE_WIDE);
    expect(SCULPTURE_BOXES.iphone).toBe(SCULPTURE_MAKE_IPHONE);
    expect(SCULPTURE_MAKE_IPHONE[0]!.heightShare).toBeGreaterThan(SCULPTURE_MAKE_WIDE[0]!.heightShare);
    expect(SCULPTURE_MAKE_IPHONE[1]!.heightShare).toBeLessThan(SCULPTURE_MAKE_WIDE[1]!.heightShare);
    for (const make of [SCULPTURE_MAKE_WIDE, SCULPTURE_MAKE_IPHONE]) expect(make.reduce((sum, one) => sum + one.heightShare, 0)).toBeCloseTo(1, 9);
  });

  it('the curtain carries the storm\'s own rate, not the kind in view\'s: the config\'s rate of the sculpture\'s relative, a named stand-in (the lead\'s ruling 1 of Dec 6, 2026, 8:43 AM MT)', () => {
    expect(CURTAIN_RATE_KIND).toBe('thunderstorm');
    const rate = config.kinds[CURTAIN_RATE_KIND]!.rateMmH;
    expect(rate).toBeGreaterThan(0);
    for (const route of ['storm', 'warning']) {
      for (const layout of LAYOUTS) {
        const frame = stormFrame(route, layout);
        const curtain = frame.objects.find((object) => object.id === 'storm.curtain')!;
        expect(curtain.values.rateMmH, `${route} ${layout}`).toBe(rate);
        // The kind in view is the showcase's (Denver's air), a lighter rain: the curtain does not take it.
        expect(frame.air.rateMmH, `${route} ${layout}`).not.toBe(rate);
      }
    }
  });
});
