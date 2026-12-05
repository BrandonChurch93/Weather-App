// The seam (D16): a scene is a pure function, its parts are in the register,
// and the `rainbow` stage puts the sculpture, the ring and the plates where
// kit/spec/MOTION.md 12.2 and 12.3 measured them on the three pictures.
import { describe, expect, it } from 'vitest';
import { parseAddress } from '../src/app/address';
import type { AppConfig, Layout } from '../src/core/config';
import type { WorldFrame } from '../src/core/frame';
import { stageFrame, stagedUnits, sceneOf, stagingOf, unitOf } from '../src/scenes';
import { filesUnder } from './helpers';
import { existsSync, readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';
import type { CameraConfig } from '../src/scenes/camera';
import { standInMove, daylightShare } from '../src/world/standin';
import { LOOP_BARS } from '../src/world/standin/settings';
import { readJson } from './helpers';

const config = readJson<AppConfig>('config/showcase.json');
const camera = config.camera as unknown as CameraConfig;
const parts = readJson<{ parts: { name: string; state: string }[] }>('parts/PARTS.json').parts;
const LAYOUTS: Layout[] = ['desktop', 'ipad', 'iphone'];
/** CSS px: the readings of the pictures agree within about 3 px (MOTION 12.2). */
const WITHIN_PX = 3;

function frameOf(layout: Layout, motionBars = 0, scale = 1): WorldFrame {
  const size = config.sizes[layout];
  return stageFrame({
    address: parseAddress('/now', config),
    format: { layout, width: size.width * scale, height: size.height * scale, pixelRatio: size.pixelRatio, tier: 'final', capture: true, diagnostic: null },
    motionBars,
    worldMs: Date.parse(config.showcase.moment),
    place: { id: 'denver-co', latDeg: 39.7392, lonDeg: -104.9903, heightM: 1609, utcOffsetMinutes: -360 },
    values: null,
    config,
  });
}

/** Where a point of stage space lands on the frame, CSS px, by the camera's own numbers. */
function onFrame(frame: WorldFrame, point: readonly [number, number, number]): { x: number; y: number } {
  const c = frame.camera;
  const depth = c.position[2] - point[2];
  return { x: c.axisX + (c.focalPx * (point[0] - c.position[0])) / depth, y: c.horizonY! - (c.focalPx * (point[1] - c.position[1])) / depth };
}

describe('the stage', () => {
  it('has a scene for rainbow and every part it names is in the register', () => {
    expect(stagedUnits()).toContain('rainbow');
    const names = new Set(parts.map((part) => part.name));
    for (const part of sceneOf('rainbow')!.parts) expect(names.has(part), part).toBe(true);
  });

  it('is a pure function of its input', () => {
    for (const layout of LAYOUTS) expect(frameOf(layout, 3.25)).toEqual(frameOf(layout, 3.25));
  });

  it('every object has an id of its own and a part the scene lists', () => {
    for (const layout of LAYOUTS) {
      const frame = frameOf(layout);
      expect(new Set(frame.objects.map((object) => object.id)).size).toBe(frame.objects.length);
      for (const object of frame.objects) expect(sceneOf('rainbow')!.parts).toContain(object.part);
      expect(frame.panels).toEqual([]);
      expect(frame.icons).toEqual([]);
    }
  });

  it('the sculpture is 0.60 m wide with its lowest point 0.23 m over the water and lands in its measured box', () => {
    for (const layout of LAYOUTS) {
      const frame = frameOf(layout);
      const sculpture = frame.objects.find((object) => object.id === 'now.sculpture')!;
      expect(sculpture.box[0]).toBe(config.world.sculptureWidthM);
      expect(sculpture.at.position[1] - sculpture.box[1] / 2).toBeCloseTo(config.world.sculptureLowM, 9);
      const box = camera.now[layout].box;
      const [x, y] = sculpture.at.position;
      const low = onFrame(frame, [x - sculpture.box[0] / 2, y - sculpture.box[1] / 2, 0]);
      const high = onFrame(frame, [x + sculpture.box[0] / 2, y + sculpture.box[1] / 2, 0]);
      expect(Math.abs(low.x - box.x0)).toBeLessThan(WITHIN_PX);
      expect(Math.abs(high.x - box.x1)).toBeLessThan(WITHIN_PX);
      expect(Math.abs(low.y - box.y1)).toBeLessThan(WITHIN_PX);
      expect(Math.abs(high.y - box.y0)).toBeLessThan(WITHIN_PX);
    }
  });

  it('the ring stands on iPad and iPhone where it is seen, and not on desktop', () => {
    expect(frameOf('desktop').objects.some((object) => object.part === 'hour-ring')).toBe(false);
    for (const layout of ['ipad', 'iphone'] as const) {
      const frame = frameOf(layout);
      const hours = frame.objects.filter((object) => object.part === 'hour-ring');
      const seen = camera.ring[layout].seen!;
      const top = onFrame(frame, hours[0].at.position);
      const bottom = onFrame(frame, hours[hours.length / 2].at.position);
      expect(Math.abs(top.x - seen.x)).toBeLessThan(WITHIN_PX);
      expect(Math.abs((top.y + bottom.y) / 2 - seen.y)).toBeLessThan(WITHIN_PX);
      expect(Math.abs((bottom.y - top.y) / 2 - seen.radiusPx)).toBeLessThan(WITHIN_PX);
    }
  });

  it('the plates lie on the water in a row centred on the axis, on all three layouts', () => {
    for (const layout of LAYOUTS) {
      const frame = frameOf(layout);
      const plates = frame.objects.filter((object) => object.part === 'platforms');
      expect(plates.length).toBeGreaterThan(0);
      expect(plates.reduce((sum, plate) => sum + plate.at.position[0], 0)).toBeCloseTo(0, 9);
      for (const plate of plates) expect(plate.at.position[1] - plate.box[1] / 2).toBeCloseTo(0, 9);
      expect(plates[1].at.position[0] - plates[0].at.position[0]).toBeCloseTo(camera.plates[layout].pitchM, 9);
    }
  });

  it('a frame of another size keeps the picture: the px figures scale with the width', () => {
    const one = frameOf('desktop');
    const half = frameOf('desktop', 0, 0.5);
    expect(half.camera.focalPx).toBeCloseTo(one.camera.focalPx / 2, 9);
    expect(half.camera.axisX).toBeCloseTo(one.camera.axisX / 2, 9);
    expect(half.camera.position).toEqual(one.camera.position);
  });

  it('a window that is none of the three takes the staging whose shape is nearest', () => {
    expect(stagingOf('ipad', 1000, 800, config)).toBe('ipad');
    expect(stagingOf('short', 900, 400, config)).toBe('desktop');
    expect(stagingOf('glance', 200, 300, config)).toBe('iphone');
  });
});

describe('the scenes are found by folder', () => {
  it('every folder under src/scenes/ is a scene of its own name, and the reverse', () => {
    const root = join(process.cwd(), 'src', 'scenes');
    const folders = readdirSync(root).filter((name) => statSync(join(root, name)).isDirectory()).sort();
    for (const folder of folders) expect(existsSync(join(root, folder, 'index.ts')), folder).toBe(true);
    expect(stagedUnits()).toEqual(folders);
    expect(filesUnder(root).length).toBeGreaterThan(0);
  });

  it('Now shows the kind\'s unit; every other route shows its screen\'s, or the world behind it', () => {
    const unit = (address: string) => unitOf({ address: parseAddress(address, config) });
    expect(unit('/now')).toBe('rainbow');
    expect(unit('/now?kind=snow')).toBe('snow');
    expect(unit('/search?kind=snow')).toBe('snow');
    for (const route of ['tonight', 'week', 'wind', 'humidity', 'pressure', 'sun', 'moon', 'map', 'storm', 'places']) expect(unit(`/${route}?kind=snow`)).toBe(route);
    expect(unit('/warning')).toBe('storm');
    expect(unit('/sources')).toBe('places');
    expect(parseAddress('/tonight?kind=snow', config).kind).toBe('snow');
  });
});

describe('the stand-in drawer', () => {
  it('moves by motion time alone and comes round every loop', () => {
    const frame = frameOf('desktop');
    for (const object of frame.objects) {
      const a = standInMove(object, 0.4);
      const b = standInMove(object, 0.4 + LOOP_BARS);
      expect(b.lift).toBeCloseTo(a.lift, 9);
      expect(Math.sin(b.turn)).toBeCloseTo(Math.sin(a.turn), 9);
    }
    const sculpture = frame.objects.find((object) => object.id === 'now.sculpture')!;
    expect(standInMove(sculpture, LOOP_BARS / 4).lift).toBeGreaterThan(0);
    const icon = frame.objects.find((object) => object.part === 'small-icons')!;
    expect(standInMove(icon, 0.5).turn).not.toBe(standInMove(icon, 0).turn);
  });

  it('the sky follows the hour: dark at midnight, bright at noon', () => {
    expect(daylightShare(0)).toBeCloseTo(0, 9);
    expect(daylightShare(720)).toBeCloseTo(1, 9);
  });
});
