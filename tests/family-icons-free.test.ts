// The icon family's two other frames (kit/02-SUBJECT.md, the unit `icons`: "all 39 cut free at list size, shown at four times size",
// "a close-up of I17 at a strike"): `diag=icons-free` and `diag=icons-platforms&icon=I17`, both read in capture alone. The 39 cut free
// are icon boxes at the list's own size, given with the frame; the close-up is one of Now's plates and its icon under a low lens, the
// horizon in the frame. With the words away every address is as it was.
import { describe, expect, it } from 'vitest';
import { formatAddress, parseAddress } from '../src/app/address';
import type { AppConfig, Layout } from '../src/core/config';
import type { WorldFrame } from '../src/core/frame';
import { stageFrame } from '../src/scenes';
import { iconClose } from '../src/scenes/icons';
import { ICON_CLOSE, ICON_CODES, ICON_FREE, ICONS_FREE_VIEW, ICONS_PLATFORMS_VIEW, ICONS_UNIT } from '../src/scenes/icons/settings';
import { freeBoxes, freeGrid, isIconsView } from '../src/scenes/icons/views';
import { PLATE_PART } from '../src/scenes/now/settings';
import type { CameraConfig } from '../src/scenes/camera';
import { readJson } from './helpers';

const config = readJson<AppConfig>('config/showcase.json');
const camera = config.camera as unknown as CameraConfig;
const LAYOUTS: Layout[] = ['desktop', 'ipad', 'iphone'];

function frameOf(path: string, layout: Layout, capture: boolean, diagnostic: string | null): WorldFrame {
  const size = config.sizes[layout];
  return stageFrame({
    address: parseAddress(path, config),
    format: { layout, width: size.width, height: size.height, pixelRatio: size.pixelRatio, tier: capture ? 'final' : 'high', capture, diagnostic },
    motionBars: 0,
    worldMs: Date.parse(config.showcase.moment),
    place: { id: 'denver-co', latDeg: 39.7392, lonDeg: -104.9903, heightM: 1609, utcOffsetMinutes: -360 },
    values: null,
    config,
  });
}
const onFrame = (frame: WorldFrame, point: readonly [number, number, number]) => {
  const c = frame.camera, depth = c.position[2] - point[2];
  return { x: c.axisX + (c.focalPx * (point[0] - c.position[0])) / depth, y: c.horizonY! - (c.focalPx * (point[1] - c.position[1])) / depth, perM: c.focalPx / depth };
};

describe('the 39 cut free (diag=icons-free)', () => {
  it('is the config\'s own word, read in capture alone', () => {
    expect(ICONS_FREE_VIEW).toBe('icons-free');
    expect(JSON.stringify((config.units as { id: string }[]).find((unit) => unit.id === ICONS_UNIT))).toContain(`diag=${ICONS_FREE_VIEW}`);
    for (const layout of LAYOUTS) {
      const size = config.sizes[layout], format = { layout, width: size.width, height: size.height, pixelRatio: size.pixelRatio, tier: 'high' as const, capture: false, diagnostic: ICONS_FREE_VIEW };
      expect(isIconsView(format)).toBe(false);
      expect(freeBoxes(format)).toBe(null);
      expect(freeBoxes({ ...format, capture: true, diagnostic: ICONS_PLATFORMS_VIEW })).toBe(null);
      expect(isIconsView({ ...format, capture: true })).toBe(true);
      // Outside capture the word changes nothing; in capture without it a frame has no box of the stage's.
      const plain = frameOf('/now?kind=sunny', layout, false, null);
      expect({ ...frameOf('/now?kind=sunny', layout, false, ICONS_FREE_VIEW), format: plain.format }).toEqual(plain);
      expect(frameOf('/now?kind=sunny', layout, true, null).icons).toEqual([]);
      expect(frameOf('/now?kind=sunny', layout, true, ICONS_PLATFORMS_VIEW).icons).toEqual([]);
    }
  });

  it('gives the 39 as icon boxes at the list\'s own size, I01 to I39 in reading order, whole in the frame and none on another; the sea and the sky behind and no plate', () => {
    expect(ICON_FREE.boxPx).toBe(30);
    for (const layout of LAYOUTS) {
      const size = config.sizes[layout], frame = frameOf('/now?kind=sunny', layout, true, ICONS_FREE_VIEW);
      expect(frame.stagedBy).toBe(ICONS_UNIT);
      expect(frame.objects.map((object) => object.part).sort()).toEqual(['sky', 'water']);
      expect(frame.icons.map((icon) => icon.code)).toEqual(ICON_CODES);
      const grid = freeGrid(size.width, size.height);
      frame.icons.forEach((icon, n) => {
        expect(icon.phase).toBe(1);
        expect(icon.panel ?? null).toBe(null);
        expect(icon.rect.width).toBe(ICON_FREE.boxPx);
        expect(icon.rect.height).toBe(ICON_FREE.boxPx);
        expect(icon.rect.x).toBeGreaterThanOrEqual(0);
        expect(icon.rect.y).toBeGreaterThanOrEqual(0);
        expect(icon.rect.x + icon.rect.width).toBeLessThanOrEqual(size.width);
        expect(icon.rect.y + icon.rect.height).toBeLessThanOrEqual(size.height);
        if (n % grid.columns > 0) expect(icon.rect.x - frame.icons[n - 1]!.rect.x).toBe(ICON_FREE.acrossPx);
        if (n >= grid.columns) expect(icon.rect.y - frame.icons[n - grid.columns]!.rect.y).toBe(ICON_FREE.downPx);
      });
      expect(ICON_FREE.acrossPx).toBeGreaterThan(ICON_FREE.boxPx);
      expect(ICON_FREE.downPx).toBeGreaterThan(ICON_FREE.boxPx);
    }
  });

  it('stands on Desktop inside the frame\'s middle half, so that half shown at twice a picture\'s px is the list\'s icon at four times', () => {
    expect(ICON_FREE.times * ICON_FREE.shownShare).toBe(config.sizes.desktop.pixelRatio);
    expect(freeGrid(config.sizes.ipad.width, config.sizes.ipad.height).columns).toBe(ICON_FREE.columns);
    for (const layout of ['desktop'] as const) {
      const size = config.sizes[layout], grid = freeGrid(size.width, size.height);
      expect(grid.columns).toBe(ICON_FREE.columns);
      expect(grid.width).toBeLessThanOrEqual(size.width * ICON_FREE.shownShare);
      expect(grid.height).toBeLessThanOrEqual(size.height * ICON_FREE.shownShare);
      for (const icon of freeBoxes({ layout, width: size.width, height: size.height, pixelRatio: size.pixelRatio, tier: 'final', capture: true, diagnostic: ICONS_FREE_VIEW })!) {
        expect(icon.rect.x).toBeGreaterThanOrEqual(size.width * (1 - ICON_FREE.shownShare) / 2);
        expect(icon.rect.x + icon.rect.width).toBeLessThanOrEqual(size.width * (1 + ICON_FREE.shownShare) / 2);
        expect(icon.rect.y).toBeGreaterThanOrEqual(size.height * (1 - ICON_FREE.shownShare) / 2);
        expect(icon.rect.y + icon.rect.height).toBeLessThanOrEqual(size.height * (1 + ICON_FREE.shownShare) / 2);
      }
    }
  });
});

describe('one icon close (diag=icons-platforms&icon=I17)', () => {
  it('reads `icon` in capture alone, a code of the 39 and no other, and writes it back', () => {
    expect(parseAddress('/now?icon=I17', config).icon).toBe(undefined);
    expect('icon' in parseAddress('/now?kind=sunny', config)).toBe(false);
    expect('icon' in parseAddress(`/now?mode=capture&diag=${ICONS_PLATFORMS_VIEW}`, config)).toBe(false);
    for (const word of ['I00', 'I40', 'i17', 'I1', 'sun', '']) expect(parseAddress(`/now?mode=capture&icon=${word}`, config).icon, word).toBe(undefined);
    for (const code of ICON_CODES) {
      const address = parseAddress(`/now?mode=capture&diag=${ICONS_PLATFORMS_VIEW}&icon=${code}`, config);
      expect(address.icon).toBe(code);
      expect(parseAddress(formatAddress(address), config)).toEqual(address);
    }
  });

  it('stages the one plate and its icon, Now\'s own, and the grid when no icon is named or the frame is not a capture', () => {
    for (const layout of LAYOUTS) {
      for (const code of ['I01', 'I17', 'I39']) {
        const frame = frameOf(`/now?mode=capture&diag=${ICONS_PLATFORMS_VIEW}&icon=${code}`, layout, true, ICONS_PLATFORMS_VIEW);
        const plates = frame.objects.filter((object) => object.part === PLATE_PART), icons = frame.objects.filter((object) => object.part === 'small-icons');
        expect(frame.stagedBy).toBe(ICONS_UNIT);
        expect(plates).toHaveLength(1);
        expect(icons.map((icon) => icon.values?.code)).toEqual([code]);
        expect(frame.objects.map((object) => object.part).sort()).toEqual([PLATE_PART, 'sky', 'small-icons', 'water'].sort());
        expect(plates[0]!.box[0]).toBe(camera.plates[layout].widthM);
        expect(icons[0]!.at.position[1] - icons[0]!.box[1] / 2).toBeGreaterThan(plates[0]!.at.position[1] + plates[0]!.box[1] / 2);
        // The grid's own plate and icon of that code, moved to the stage's middle: the same boxes.
        const grid = frameOf(`/now?mode=capture&diag=${ICONS_PLATFORMS_VIEW}`, layout, true, ICONS_PLATFORMS_VIEW);
        expect(grid.objects.filter((object) => object.part === PLATE_PART)).toHaveLength(39);
        expect(plates[0]!.box).toEqual(grid.objects.find((object) => object.id === plates[0]!.id)!.box);
        expect(icons[0]!.box).toEqual(grid.objects.find((object) => object.id === icons[0]!.id)!.box);
      }
      // The 39 cut free name no icon: the word is not read there.
      expect(frameOf(`/now?mode=capture&diag=${ICONS_FREE_VIEW}&icon=I17`, layout, true, ICONS_FREE_VIEW).objects.map((object) => object.part).sort()).toEqual(['sky', 'water']);
    }
  });

  it('frames it as the approved pictures do: the plate its share of the width, its middle and the horizon at their shares of the height, the icon whole in the frame', () => {
    for (const layout of LAYOUTS) {
      const size = config.sizes[layout], close = iconClose(config, layout, size.width, size.height);
      const frame = frameOf(`/now?mode=capture&diag=${ICONS_PLATFORMS_VIEW}&icon=I17`, layout, true, ICONS_PLATFORMS_VIEW);
      const plate = frame.objects.find((object) => object.part === PLATE_PART)!, icon = frame.objects.find((object) => object.part === 'small-icons')!;
      const [x, , z] = plate.at.position, middle = onFrame(frame, [x, 0, z]);
      expect(frame.camera.horizonY).toBeCloseTo(size.height * ICON_CLOSE.footShare - ICON_CLOSE.horizonUp * close.platePx, 9);
      // On Desktop that is the picture's own: 0.32 of the height, to a hundredth.
      if (layout === 'desktop') expect(Math.abs(frame.camera.horizonY! / size.height - 0.32)).toBeLessThan(0.01);
      expect(middle.x).toBeCloseTo(size.width / 2, 9);
      expect(middle.y).toBeCloseTo(size.height * ICON_CLOSE.footShare, 6);
      expect(middle.perM * plate.box[0]).toBeCloseTo(Math.min(size.width * ICON_CLOSE.plateShare, size.height * ICON_CLOSE.plateMostHeight), 6);
      expect(close.platePx).toBeCloseTo(middle.perM * plate.box[0], 6);
      // Seen `flat`: the lens's height over its distance is the tangent of the angle whose sine is the share.
      expect(frame.camera.position[1] / (frame.camera.position[2] - z)).toBeCloseTo(Math.tan(Math.asin(ICON_CLOSE.flat)), 9);
      // The horizon stands behind the icon, and the icon's top is in the frame.
      const top = onFrame(frame, [x, icon.at.position[1] + icon.box[1] / 2, z]), foot = onFrame(frame, [x, icon.at.position[1] - icon.box[1] / 2, z]);
      expect(top.y).toBeGreaterThan(0);
      expect(top.y).toBeLessThan(frame.camera.horizonY!);
      expect(foot.y).toBeGreaterThan(frame.camera.horizonY!);
      expect(onFrame(frame, [x, 0, z + plate.box[2] / 2]).y).toBeLessThan(size.height);
    }
  });
});
