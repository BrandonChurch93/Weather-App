// What the camera tests of kit/spec/MOTION.md 12.15 share: the 16 screens, a
// staging of each on a reference frame, and the hero's box as the staged
// camera sees it (each box at its own plane, as section 12 solves a box).
import { parseAddress } from '../src/app/address';
import { loadConfig } from '../src/core/config';
import type { Layout } from '../src/core/config';
import type { WorldFrame, WorldObject } from '../src/core/frame';
import { stageFrame } from '../src/scenes/index';
// @ts-expect-error a plain Node module of the helper commands
import { ballBox } from '../tools/lib/framing-box.mjs';

export const config = loadConfig();
export const LAYOUTS: Layout[] = ['desktop', 'ipad', 'iphone'];
/** The tolerances of 12.15, from the config. */
export const framing = config.framing as { horizonPx: number; boxPx: number; boxShare: number };
const DEG = Math.PI / 180;

export interface Screen {
  n: number;
  label: string;
  route: string;
  /** Where the config holds its rest: `now`, or a key of `camera.screens`. */
  key: string;
  hero: RegExp;
}

export const SCREENS: Screen[] = [
  { n: 1, label: 'Now', route: '/now', key: 'now', hero: /^now\.sculpture$/ },
  { n: 2, label: 'Tonight', route: '/tonight', key: 'tonight', hero: /^tonight\.ribbon\./ },
  { n: 3, label: 'This Week', route: '/week', key: 'week', hero: /^week\.pillar\.\d+$/ },
  { n: 4, label: 'Wind', route: '/wind', key: 'wind', hero: /^wind\.ring$/ },
  { n: 5, label: 'Humidity', route: '/humidity', key: 'humidity', hero: /^humidity\.drop$/ },
  { n: 6, label: 'Pressure', route: '/pressure', key: 'pressure', hero: /^pressure\.ring$/ },
  { n: 7, label: 'Sun', route: '/sun', key: 'sun', hero: /^sun\.arch\./ },
  { n: 8, label: 'Moon', route: '/moon', key: 'moon', hero: /^moon\.ball$/ },
  { n: 9, label: 'Map Rain', route: '/map', key: 'map', hero: /^map\.slab$/ },
  { n: 10, label: 'Map Temperature', route: '/map', key: 'map', hero: /^map\.slab$/ },
  { n: 11, label: 'Map Wind', route: '/map', key: 'map', hero: /^map\.slab$/ },
  { n: 12, label: 'Map Cloud', route: '/map', key: 'map', hero: /^map\.slab$/ },
  { n: 13, label: 'Storm', route: '/storm', key: 'storm', hero: /^storm\.sculpture\.(iphone\.)?\w+$/ },
  { n: 14, label: 'Warning', route: '/warning', key: 'storm', hero: /^storm\.sculpture\.(iphone\.)?\w+$/ },
  { n: 15, label: 'Search', route: '/search', key: 'now', hero: /^now\.sculpture$/ },
  { n: 16, label: 'Places', route: '/places', key: 'places', hero: /^places\.(plate|dome)\./ },
];

export interface Box {
  x0: number;
  x1: number;
  y0: number;
  y1: number;
}

export function staged(route: string, layout: Layout): WorldFrame {
  const size = config.sizes[layout];
  return stageFrame({
    address: parseAddress(route, config),
    format: { layout, width: size.width, height: size.height, pixelRatio: size.pixelRatio, tier: 'final', capture: true, diagnostic: null },
    motionBars: 0,
    worldMs: Date.parse(config.showcase.moment),
    place: { id: 'denver-co', latDeg: 39.7392, lonDeg: -104.9903, heightM: 1609, utcOffsetMinutes: -360 },
    values: null,
    config,
  });
}

/** The config's row and box of a screen on a layout (12.2, 12.6 to 12.8); a row held as two is their middle. */
export function ruled(screen: Screen, layout: Layout): { horizonY: number | null; box: Box | null } {
  const camera = config.camera as unknown as { now: Record<string, { horizonY: number; box: Box }>; screens: Record<string, Record<string, { horizonY?: number | number[] | null; box?: Box | null }>> };
  const held = screen.key === 'now' ? camera.now[layout] : camera.screens[screen.key][layout];
  const row = held.horizonY;
  return { horizonY: row === null || row === undefined ? null : Array.isArray(row) ? row.reduce((a, b) => a + b, 0) / row.length : row, box: held.box ?? null };
}

function corners(object: WorldObject): [number, number, number][] {
  const [w, h, d] = object.box.map((side, i) => side * object.at.scale[i]);
  const [rx, ry, rz] = object.at.rotation.map((turn) => turn * DEG);
  const out: [number, number, number][] = [];
  for (const sx of [-0.5, 0.5]) for (const sy of [-0.5, 0.5]) for (const sz of [-0.5, 0.5]) {
    let [x, y, z] = [sx * w, sy * h, sz * d];
    [x, y] = [x * Math.cos(rz) - y * Math.sin(rz), x * Math.sin(rz) + y * Math.cos(rz)];
    [x, z] = [x * Math.cos(ry) + z * Math.sin(ry), -x * Math.sin(ry) + z * Math.cos(ry)];
    [y, z] = [y * Math.cos(rx) - z * Math.sin(rx), y * Math.sin(rx) + z * Math.cos(rx)];
    out.push([x + object.at.position[0], y + object.at.position[1], z + object.at.position[2]]);
  }
  return out;
}

/** A point of the world on the reference frame under a camera that looks down (the Map, 12.7): the turn is about x, the axis meets the frame at `axisX` and the frame's middle row, as src/world/index.ts sets it. */
export function seenUnderPitch(frame: WorldFrame, layout: Layout, point: readonly [number, number, number]): [number, number] {
  const { camera } = frame;
  const pitch = camera.pitchDeg * DEG;
  const v = [point[0] - camera.position[0], point[1] - camera.position[1], point[2] - camera.position[2]];
  const depth = -v[1] * Math.sin(pitch) - v[2] * Math.cos(pitch);
  const up = v[1] * Math.cos(pitch) - v[2] * Math.sin(pitch);
  const row = camera.horizonY ?? config.sizes[layout].height / 2;
  return [camera.axisX + (camera.focalPx * v[0]) / depth, row - (camera.focalPx * up) / depth];
}

/** The eight corners of the staged objects that match, in the world. */
export function cornersOf(frame: WorldFrame, id: RegExp): [number, number, number][] {
  return frame.objects.filter((object) => id.test(object.id)).flatMap(corners);
}

/**
 * The hero's box in CSS px of the reference frame, cut by the frame's sides.
 * Under a level camera each box is taken at its own plane, as section 12
 * solves a box; under a camera that looks down every corner is seen in true
 * perspective.
 */
export function heroBox(frame: WorldFrame, screen: Screen, layout: Layout): Box | null {
  const { camera } = frame;
  const heroes = frame.objects.filter((object) => screen.hero.test(object.id));
  if (heroes.length === 0) return null;
  const box = { x0: Infinity, x1: -Infinity, y0: Infinity, y1: -Infinity };
  const take = (px: number, py: number) => { box.x0 = Math.min(box.x0, px); box.x1 = Math.max(box.x1, px); box.y0 = Math.min(box.y0, py); box.y1 = Math.max(box.y1, py); };
  for (const hero of heroes) {
    // The Moon's ball alone is taken by its OUTLINE as the staged camera sees it (the tools' `ballBox`, as tools/framing.mjs takes it
    // since the lead's ruling of Dec 8, 2026, 8:46 AM MT; this branch by the ruling of 10:59 AM MT): the picture shows the outline,
    // and SP27's true circle is the outline's. Above the eye a ball's outline grows upward, so its box at its middle's depth is not it.
    const outline = screen.key === 'moon' ? (ballBox(camera, hero, config.sizes[layout]) as Box | null) : null;
    if (outline) {
      take(outline.x0, outline.y0);
      take(outline.x1, outline.y1);
      continue;
    }
    if (camera.pitchDeg !== 0 || camera.horizonY === null) {
      for (const corner of corners(hero)) take(...seenUnderPitch(frame, layout, corner));
      continue;
    }
    const depth = camera.position[2] - hero.at.position[2];
    for (const [x, y] of corners(hero)) take(camera.axisX + (camera.focalPx * (x - camera.position[0])) / depth, camera.horizonY - (camera.focalPx * (y - camera.position[1])) / depth);
  }
  const width = config.sizes[layout].width;
  return { x0: Math.max(0, box.x0), x1: Math.min(width, box.x1), y0: box.y0, y1: box.y1 };
}

/**
 * The box the framing test holds a screen to (12.15: where a ruling departs
 * from a picture by name, the ruled box). The config's, but for round glass
 * (SP27, the lead's rulings D53 and D56):
 * - the Moon's ball: the true circle centred in the picture's box (top and
 *   bottom about 10 px inside the picture's on desktop and iPad);
 * - the instrument ring of Wind and Pressure: 0.66 by 0.70 m as the screen's
 *   camera sees it on the picture's centre column, its foot where the hover
 *   puts it (the hover is that of the pointed mark under the ring).
 */
export function ruledBox(screen: Screen, layout: Layout): Box | null {
  const box = ruled(screen, layout).box;
  if (box === null) return null;
  if (screen.key === 'moon') {
    const middle = (box.y0 + box.y1) / 2;
    const half = (box.x1 - box.x0) / 2;
    return { x0: box.x0, x1: box.x1, y0: middle - half, y1: middle + half };
  }
  if (screen.key === 'wind' || screen.key === 'pressure') {
    const camera = config.camera as unknown as {
      focalPx: Record<Layout, number>;
      heroes: { instrumentRing: { widthM: number; heightM: number; hoverM: number } };
      screens: Record<string, Record<Layout, { horizonY: number; distanceM: number; heightM: number; boxWithPoints: Box }>>;
    };
    const rest = camera.screens[screen.key][layout];
    const ring = camera.heroes.instrumentRing;
    const pxPerM = camera.focalPx[layout] / rest.distanceM;
    const centre = (box.x0 + box.x1) / 2;
    const foot = rest.horizonY + (rest.heightM - ring.hoverM) * pxPerM - (rest.boxWithPoints.y1 - box.y1);
    return { x0: centre - (ring.widthM / 2) * pxPerM, x1: centre + (ring.widthM / 2) * pxPerM, y0: foot - ring.heightM * pxPerM, y1: foot };
  }
  return box;
}
