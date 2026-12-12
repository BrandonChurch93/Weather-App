// SHORT'S OWN STAGING, a first form (the lead's build row of Dec 11, 2026, 6:41 PM MT; kit/spec/SCREENS.md line 57): where the
// page says the frame is Short, the screen's hero stands in the room right of the text column and Now's showcase stands alone.
import { describe, expect, it } from 'vitest';
import { parseAddress } from '../src/app/address';
import type { AppConfig } from '../src/core/config';
import type { WorldFrame } from '../src/core/frame';
import { stageFrame } from '../src/scenes';
import { fitFraming, fitScale, screenRest, shortFraming, type CameraConfig, type PxBox } from '../src/scenes/camera';
import { SHARED_CAMERA_SCREEN } from '../src/scenes/instruments';
import { PLATE_PART } from '../src/scenes/now/settings';
import { SHORT_ROOM } from '../src/scenes/settings';
import { readJson } from './helpers';

const config = readJson<AppConfig>('config/showcase.json');
const camera = config.camera as unknown as CameraConfig;
/** The two windows of the lead's row: Desktop at 200 percent zoom and a phone on its side. */
const SHORTS = [{ width: 704, height: 396 }, { width: 852, height: 393 }];

function frameOf(route: string, width: number, height: number, short: boolean): WorldFrame {
  return stageFrame({
    address: parseAddress(`/${route}`, config),
    format: { layout: 'desktop', width, height, pixelRatio: 1, tier: 'final', capture: true, diagnostic: null, ...(short ? { short: true } : {}) },
    motionBars: 0,
    worldMs: Date.parse(config.showcase.moment),
    place: { id: 'denver-co', latDeg: 39.7392, lonDeg: -104.9903, heightM: 1609, utcOffsetMinutes: -360 },
    values: null,
    config,
  });
}

describe('Short frames have their own staging', () => {
  it('with no word of the page the framing is the fitted one, at any size', () => {
    for (const size of [...SHORTS, { width: 1408, height: 792 }]) {
      expect(shortFraming(config, { layout: 'desktop', ...size }, camera.now.desktop.box)).toBeNull();
      const now = frameOf('now', size.width, size.height, false), fit = fitFraming(config, { layout: 'desktop', ...size });
      expect(now.camera.focalPx).toBeCloseTo(camera.focalPx.desktop * fit.scale, 9);
      expect(now.objects.filter((object) => object.part === PLATE_PART)).toHaveLength(7);
    }
  });

  it('the hero box of a level screen stands in the room right of the column, between the rows', () => {
    const boxes: [string, PxBox, boolean][] = [
      ['now', camera.now.desktop.box!, true],
      ['instruments', screenRest(config, SHARED_CAMERA_SCREEN, 'desktop').box, false],
      ['storm', screenRest(config, 'storm', 'desktop').box, false],
      ['week', screenRest(config, 'week', 'desktop').box, false],
    ];
    for (const size of SHORTS) for (const [name, box, now] of boxes) {
      const laid = shortFraming(config, { layout: 'desktop', ...size, short: true }, box, now);
      expect(laid, name).not.toBeNull();
      const x0 = box.x0 * laid!.scale + laid!.shiftX, x1 = box.x1 * laid!.scale + laid!.shiftX, y0 = box.y0 * laid!.scale + laid!.shiftY, y1 = box.y1 * laid!.scale + laid!.shiftY;
      expect(x0, name).toBeGreaterThanOrEqual(SHORT_ROOM.columnPx + SHORT_ROOM.marginPx);
      expect(x1, name).toBeLessThanOrEqual(size.width - SHORT_ROOM.marginPx);
      expect(y0, name).toBeGreaterThanOrEqual(now ? SHORT_ROOM.nowTopPx : SHORT_ROOM.topPx);
      expect(y1, name).toBeLessThanOrEqual(size.height - (now ? SHORT_ROOM.nowFootPx : SHORT_ROOM.footPx));
      expect(laid!.scale, name).toBeLessThanOrEqual(fitScale(config, { layout: 'desktop', ...size }) * SHORT_ROOM.mostOverFit + 1e-12);
    }
  });

  it('a hero as wide as its picture keeps the fitted framing (Tonight, Places)', () => {
    for (const screen of ['tonight', 'places']) expect(shortFraming(config, { layout: 'desktop', ...SHORTS[0], short: true }, screenRest(config, screen, 'desktop').box), screen).toBeNull();
  });

  it('Now on a Short frame stands the showcase alone: no week plates, no hour ring, the axis right of the column', () => {
    for (const size of SHORTS) {
      const now = frameOf('now', size.width, size.height, true), whole = frameOf('now', size.width, size.height, false);
      expect(now.objects.filter((object) => object.part === PLATE_PART)).toHaveLength(0);
      expect(now.objects.filter((object) => object.part === 'hour-ring')).toHaveLength(0);
      expect(now.objects.length).toBe(whole.objects.length - 14);
      expect(now.camera.axisX).toBeGreaterThan(SHORT_ROOM.columnPx);
      expect(now.camera.position).toEqual(whole.camera.position);
    }
  });

  it('the Sun page and the Storm page on a Short frame stand their axis right of the column', () => {
    for (const size of SHORTS) for (const route of ['sun', 'storm']) {
      const laid = frameOf(route, size.width, size.height, true), fitted = frameOf(route, size.width, size.height, false);
      expect(laid.camera.axisX, route).toBeGreaterThan(SHORT_ROOM.columnPx);
      expect(laid.camera.axisX, route).toBeGreaterThan(fitted.camera.axisX);
      expect(laid.objects.length, route).toBe(fitted.objects.length);
    }
  });
});
