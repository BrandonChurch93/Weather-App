// What the camera tests of kit/spec/MOTION.md 12.15 share: the 16 screens, a
// staging of each on a reference frame, and the hero's box as the staged
// camera sees it (each box at its own plane, as section 12 solves a box).
import { parseAddress } from '../src/app/address';
import { loadConfig } from '../src/core/config';
import type { Layout } from '../src/core/config';
import type { WorldFrame, WorldObject } from '../src/core/frame';
import { stageFrame } from '../src/scenes/index';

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
  { n: 2, label: 'Tonight', route: '/tonight', key: 'tonight', hero: /^tonight\.(ribbon|hour)\./ },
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
  { n: 13, label: 'Storm', route: '/storm', key: 'storm', hero: /^storm\.sculpture$/ },
  { n: 14, label: 'Warning', route: '/warning', key: 'storm', hero: /^storm\.sculpture$/ },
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

/** The hero's box in CSS px of the reference frame, cut by the frame's sides; null for a camera that is not level. */
export function heroBox(frame: WorldFrame, screen: Screen, layout: Layout): Box | null {
  const { camera } = frame;
  if (camera.pitchDeg !== 0 || camera.horizonY === null) return null;
  const heroes = frame.objects.filter((object) => screen.hero.test(object.id));
  if (heroes.length === 0) return null;
  const box = { x0: Infinity, x1: -Infinity, y0: Infinity, y1: -Infinity };
  for (const hero of heroes) {
    const depth = camera.position[2] - hero.at.position[2];
    for (const [x, y] of corners(hero)) {
      const px = camera.axisX + (camera.focalPx * (x - camera.position[0])) / depth;
      const py = camera.horizonY - (camera.focalPx * (y - camera.position[1])) / depth;
      box.x0 = Math.min(box.x0, px); box.x1 = Math.max(box.x1, px); box.y0 = Math.min(box.y0, py); box.y1 = Math.max(box.y1, py);
    }
  }
  const width = config.sizes[layout].width;
  return { x0: Math.max(0, box.x0), x1: Math.min(width, box.x1), y0: box.y0, y1: box.y1 };
}
