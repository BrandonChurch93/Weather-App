// The icon family's frame (kit/02-SUBJECT.md, the unit `icons`: "All 39 on platforms in one frame"). It is asked for by one view
// word, read in capture alone (`diag=icons-platforms`, the config's own word, units.icons.stills); with it away every address stages
// what it staged before; in it stand the 39 plates and the 39 icons, I01 to I39, each icon over its own plate, all inside the frame.
import { describe, expect, it } from 'vitest';
import { parseAddress } from '../src/app/address';
import type { AppConfig, Layout } from '../src/core/config';
import type { WorldFrame } from '../src/core/frame';
import { sceneOf, stageFrame, stagedUnits } from '../src/scenes';
import { iconGrid } from '../src/scenes/icons';
import { ICON_CODES, ICON_COLUMNS, ICON_GRID, ICONS_PLATFORMS_VIEW, ICONS_UNIT } from '../src/scenes/icons/settings';
import { PLATE_PART } from '../src/scenes/now/settings';
import type { CameraConfig } from '../src/scenes/camera';
import { readJson } from './helpers';

const config = readJson<AppConfig>('config/showcase.json');
const camera = config.camera as unknown as CameraConfig;
const parts = readJson<{ parts: { name: string }[] }>('parts/PARTS.json').parts;
const LAYOUTS: Layout[] = ['desktop', 'ipad', 'iphone'];
/** The addresses a visitor has, and two of the lab's: none stages the icon family's frame without the view word in capture. */
const TODAY = ['/now', '/now?kind=sunny', '/now?kind=clear_night', '/now?kind=hurricane', '/today', '/moon', '/sun', '/map', '/storm', '/places', '/wind'];

function frameOf(path: string, layout: Layout, capture: boolean, diagnostic: string | null, motionBars = 0): WorldFrame {
  const size = config.sizes[layout];
  return stageFrame({
    address: parseAddress(path, config),
    format: { layout, width: size.width, height: size.height, pixelRatio: size.pixelRatio, tier: capture ? 'final' : 'high', capture, diagnostic },
    motionBars,
    worldMs: Date.parse(config.showcase.moment),
    place: { id: 'denver-co', latDeg: 39.7392, lonDeg: -104.9903, heightM: 1609, utcOffsetMinutes: -360 },
    values: null,
    config,
  });
}

/** Where a point of stage space lands on the frame, CSS px, by the camera's own numbers. */
function onFrame(frame: WorldFrame, point: readonly [number, number, number]): { x: number; y: number; perM: number } {
  const c = frame.camera, depth = c.position[2] - point[2];
  return { x: c.axisX + (c.focalPx * (point[0] - c.position[0])) / depth, y: c.horizonY! - (c.focalPx * (point[1] - c.position[1])) / depth, perM: c.focalPx / depth };
}

describe("the icon family's frame", () => {
  it('is a scene of the folder src/scenes/icons/ and every part it names is in the register', () => {
    expect(stagedUnits()).toContain(ICONS_UNIT);
    const names = new Set(parts.map((part) => part.name));
    for (const part of sceneOf(ICONS_UNIT)!.parts) expect(names.has(part), part).toBe(true);
    expect(ICONS_PLATFORMS_VIEW).toBe('icons-platforms');
    expect(JSON.stringify((config.units as { id: string }[]).find((unit) => unit.id === ICONS_UNIT))).toContain(`diag=${ICONS_PLATFORMS_VIEW}`);
  });

  it('is staged by the view word in capture alone: the word outside capture, and capture without the word, stage what they staged', () => {
    for (const layout of LAYOUTS) {
      for (const path of TODAY) {
        const plain = frameOf(path, layout, false, null), captured = frameOf(path, layout, true, null);
        expect(plain.stagedBy, path).not.toBe(ICONS_UNIT);
        expect(captured.stagedBy, path).not.toBe(ICONS_UNIT);
        // The word outside capture changes nothing (the address reads `diag` in capture alone; the stage asks for capture too).
        expect({ ...frameOf(path, layout, false, ICONS_PLATFORMS_VIEW), format: plain.format }, path).toEqual(plain);
        // Another view word in capture is not this one.
        expect(frameOf(path, layout, true, 'closeup').stagedBy, path).not.toBe(ICONS_UNIT);
        expect(frameOf(path, layout, true, ICONS_PLATFORMS_VIEW).stagedBy, path).toBe(ICONS_UNIT);
      }
      expect(parseAddress(`/now?diag=${ICONS_PLATFORMS_VIEW}`, config).diag).toBe(null);
      expect(parseAddress(`/now?mode=capture&diag=${ICONS_PLATFORMS_VIEW}`, config).diag).toBe(ICONS_PLATFORMS_VIEW);
    }
  });

  it('holds the 39 plates and the 39 icons, I01 to I39 in reading order, each icon over its own plate, the sky and the sea and no more', () => {
    expect(ICON_CODES).toHaveLength(39);
    expect(ICON_CODES[0]).toBe('I01');
    expect(ICON_CODES[38]).toBe('I39');
    for (const layout of LAYOUTS) {
      for (const path of ['/now', '/now?kind=sunny', '/now?kind=clear_night', '/now?kind=hurricane']) {
        const frame = frameOf(path, layout, true, ICONS_PLATFORMS_VIEW);
        const plates = frame.objects.filter((object) => object.part === PLATE_PART), icons = frame.objects.filter((object) => object.part === 'small-icons');
        expect(plates).toHaveLength(39);
        expect(icons.map((icon) => icon.values?.code)).toEqual(ICON_CODES);
        expect(frame.objects.map((object) => object.part).filter((part) => part !== PLATE_PART && part !== 'small-icons').sort(), path).toEqual(['sky', 'water']);
        icons.forEach((icon, n) => {
          const plate = plates[n]!;
          expect(icon.id).toBe(`${plate.id}.icon`);
          expect(icon.at.position[0]).toBe(plate.at.position[0]);
          expect(icon.at.position[2]).toBe(plate.at.position[2]);
          expect(icon.at.position[1] - icon.box[1] / 2).toBeGreaterThan(plate.at.position[1] + plate.box[1] / 2);
        });
        // Reading order: a row's plates run left to right, and each row stands lower on the frame than the row before.
        const seen = plates.map((plate) => onFrame(frame, plate.at.position)), columns = ICON_COLUMNS[layout];
        seen.forEach((at, n) => {
          if (n % columns > 0) expect(at.x).toBeGreaterThan(seen[n - 1]!.x);
          if (n >= columns) expect(at.y).toBeGreaterThan(seen[n - columns]!.y);
        });
      }
    }
  });

  it("stands every plate and icon whole inside the frame, at Now's own plate and no larger, the back row no smaller than the share says", () => {
    for (const layout of LAYOUTS) {
      const size = config.sizes[layout], frame = frameOf('/now?kind=sunny', layout, true, ICONS_PLATFORMS_VIEW);
      const nowPerM = camera.focalPx[layout] / camera.plates[layout].distanceM;
      const sizes: number[] = [];
      for (const object of frame.objects.filter((one) => one.part === PLATE_PART || one.part === 'small-icons')) {
        const [x, y, z] = object.at.position;
        const left = onFrame(frame, [x - object.box[0] / 2, y, z]), right = onFrame(frame, [x + object.box[0] / 2, y, z]);
        const top = onFrame(frame, [x, y + object.box[1] / 2, z]), foot = onFrame(frame, [x, y - object.box[1] / 2, z + object.box[2] / 2]);
        expect(left.x, object.id).toBeGreaterThan(0);
        expect(right.x, object.id).toBeLessThan(size.width);
        expect(top.y, object.id).toBeGreaterThan(0);
        expect(foot.y, object.id).toBeLessThan(size.height);
        if (object.part === PLATE_PART) {
          expect(object.box[0]).toBe(camera.plates[layout].widthM);
          expect(left.perM).toBeLessThanOrEqual(nowPerM + 1e-9);
          sizes.push(left.perM);
        }
      }
      expect(Math.min(...sizes) / Math.max(...sizes)).toBeCloseTo(ICON_GRID.backShare, 6);
      // The horizon is over the frame: only the sea stands behind the rows.
      expect(frame.camera.horizonY!).toBeLessThan(0);
      // The lens sees each row from the height over the distance Now sees its row from.
      const grid = iconGrid(config, layout, size.width, size.height);
      expect(grid.heightM / grid.frontM).toBeCloseTo(camera.now[layout].heightM / camera.plates[layout].distanceM, 9);
    }
  });

  it('is a pure function of what it is handed: the same frame twice, and no plate moves with the bars', () => {
    const a = frameOf('/now?kind=sunny', 'desktop', true, ICONS_PLATFORMS_VIEW, 1.25), b = frameOf('/now?kind=sunny', 'desktop', true, ICONS_PLATFORMS_VIEW, 1.25);
    expect(a).toEqual(b);
    const later = frameOf('/now?kind=sunny', 'desktop', true, ICONS_PLATFORMS_VIEW, 3);
    expect(later.objects.filter((object) => object.part === PLATE_PART).map((object) => object.at.position)).toEqual(a.objects.filter((object) => object.part === PLATE_PART).map((object) => object.at.position));
  });
});
