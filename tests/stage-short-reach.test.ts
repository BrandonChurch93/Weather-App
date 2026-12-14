// THE SHARED CAMERA'S REACH ON SHORT (row 648, the lead's order D1695 of Dec 14, 2026; src/scenes/settings.ts, `SHORT_REACH`): the five
// reading pages' objects stand clear of the 300 px text column (kit/spec/SCREENS.md line 57) on every Short frame, and a frame whose
// objects were clear keeps its framing to the bit.
import { describe, expect, it } from 'vitest';
import { parseAddress } from '../src/app/address';
import type { AppConfig } from '../src/core/config';
import type { WorldFrame } from '../src/core/frame';
import { stageFrame } from '../src/scenes';
import { fitScale, screenRest, shortFraming, type CameraConfig, type Framing, type PxBox } from '../src/scenes/camera';
import { SHARED_CAMERA_SCREEN } from '../src/scenes/instruments';
import { SHORT_REACH, SHORT_ROOM } from '../src/scenes/settings';
import { readJson } from './helpers';

const config = readJson<AppConfig>('config/showcase.json');
const camera = config.camera as unknown as CameraConfig;
/** The sizes of the lead's order, the layout's least (560 by 320: SCREENS R03) and the two of tests/stage-short.test.ts's. */
const NARROW = [{ width: 560, height: 320 }, { width: 568, height: 320 }];
const CLEAR = [{ width: 640, height: 360 }, { width: 667, height: 375 }, { width: 704, height: 396 }, { width: 844, height: 390 }, { width: 852, height: 393 }];
/** The room's left edge: the column and the margin, 312 px. */
const ROOM_LEFT = SHORT_ROOM.columnPx + SHORT_ROOM.marginPx;

const short = (size: { width: number; height: number }) => ({ layout: 'desktop' as const, ...size, short: true });
const boxOf = (screen: string): PxBox => screenRest(config, screen, 'desktop').box;
/** The framing as it was before the reach was held: the box in the room's middle, as large as the room takes. The sums of `shortFraming` before row 648, written out. */
function before(size: { width: number; height: number }, box: PxBox): Framing {
  const room = { x0: ROOM_LEFT, x1: size.width - SHORT_ROOM.marginPx, y0: SHORT_ROOM.topPx, y1: size.height - SHORT_ROOM.footPx };
  const scale = Math.min(Math.min((room.x1 - room.x0) / (box.x1 - box.x0), (room.y1 - room.y0) / (box.y1 - box.y0)) * SHORT_ROOM.fill, fitScale(config, { layout: 'desktop', ...size }) * SHORT_ROOM.mostOverFit);
  return { scale, shiftX: (room.x0 + room.x1) / 2 - ((box.x0 + box.x1) / 2) * scale, shiftY: (room.y0 + room.y1) / 2 - ((box.y0 + box.y1) / 2) * scale };
}
function frameOf(route: string, size: { width: number; height: number }): WorldFrame {
  return stageFrame({
    address: parseAddress(`/${route}`, config),
    format: { layout: 'desktop', ...size, pixelRatio: 1, tier: 'final', capture: true, diagnostic: null, short: true },
    motionBars: 0,
    worldMs: Date.parse(config.showcase.moment),
    place: { id: 'denver-co', latDeg: 39.7392, lonDeg: -104.9903, heightM: 1609, utcOffsetMinutes: -360 },
    values: null,
    config,
  });
}

describe('the reading pages on Short stand clear of the text column (row 648)', () => {
  it('the reach names the shared camera and its five pages', () => {
    expect(SHORT_REACH.camera).toBe(SHARED_CAMERA_SCREEN);
    expect([...SHORT_REACH.pages].sort()).toEqual(['humidity', 'moon', 'pressure', 'sun', 'wind']);
    for (const page of SHORT_REACH.pages) expect(camera.screens[page].desktop.box, page).not.toBeNull();
  });

  it('before, the Sun ring stood left of the room on the narrow frames: 303.6 px at 568 by 320, where it was MEASURED at 303', () => {
    const was = before({ width: 568, height: 320 }, boxOf(SHARED_CAMERA_SCREEN));
    expect(boxOf('sun').x0 * was.scale + was.shiftX).toBeCloseTo(303.6, 1);
    expect(boxOf('sun').x1 * was.scale + was.shiftX).toBeGreaterThan(568);
  });

  it('every page\'s seen box begins at the room\'s left edge or right of it, on every size', () => {
    const rows: string[] = [];
    for (const size of [...NARROW, ...CLEAR]) {
      const laid = shortFraming(config, short(size), boxOf(SHARED_CAMERA_SCREEN))!, was = before(size, boxOf(SHARED_CAMERA_SCREEN));
      for (const page of SHORT_REACH.pages) {
        const left = boxOf(page).x0 * laid.scale + laid.shiftX;
        expect(left, `${page} ${size.width}x${size.height}`).toBeGreaterThanOrEqual(ROOM_LEFT - 1e-9);
        rows.push(`${page} ${size.width}x${size.height}: before ${(boxOf(page).x0 * was.scale + was.shiftX).toFixed(1)}, now ${left.toFixed(1)}, scale ${(laid.scale / was.scale).toFixed(3)} of before`);
      }
    }
    console.log(`SHORT REACH, each page's seen box's left edge, px of the frame (the room begins at ${ROOM_LEFT}):\n${rows.join('\n')}`);
  });

  it('on the narrow frames the reach takes the room\'s whole width and no more, the camera one for the five', () => {
    for (const size of NARROW) {
      const laid = shortFraming(config, short(size), boxOf(SHARED_CAMERA_SCREEN))!, was = before(size, boxOf(SHARED_CAMERA_SCREEN));
      expect(boxOf('sun').x0 * laid.scale + laid.shiftX).toBeCloseTo(ROOM_LEFT, 9);
      expect(boxOf('sun').x1 * laid.scale + laid.shiftX).toBeCloseTo(size.width - SHORT_ROOM.marginPx, 9);
      expect(laid.scale).toBeLessThan(was.scale);
      // What gives is size: no less than 0.88 of what the page had, on the layout's least frame.
      expect(laid.scale / was.scale).toBeGreaterThan(0.88);
      // The box's middle row stays in the room's.
      const box = boxOf(SHARED_CAMERA_SCREEN);
      expect(((box.y0 + box.y1) / 2) * laid.scale + laid.shiftY).toBeCloseTo((SHORT_ROOM.topPx + size.height - SHORT_ROOM.footPx) / 2, 9);
      // The stage's camera is that framing's, on all five pages.
      for (const page of SHORT_REACH.pages) {
        const frame = frameOf(page, size);
        expect(frame.camera.focalPx, page).toBeCloseTo(camera.focalPx.desktop * laid.scale, 9);
        expect(frame.camera.axisX, page).toBeCloseTo(screenRest(config, SHARED_CAMERA_SCREEN, 'desktop').axisX * laid.scale + laid.shiftX, 9);
      }
    }
  });

  it('a frame whose reach was clear keeps its framing to the bit', () => {
    for (const size of CLEAR) expect(shortFraming(config, short(size), boxOf(SHARED_CAMERA_SCREEN)), `${size.width}x${size.height}`).toEqual(before(size, boxOf(SHARED_CAMERA_SCREEN)));
  });

  it('a box that is not the shared camera\'s keeps its framing to the bit, on every size (Storm, This Week)', () => {
    for (const size of [...NARROW, ...CLEAR]) for (const screen of ['storm', 'week']) {
      expect(shortFraming(config, short(size), boxOf(screen)), `${screen} ${size.width}x${size.height}`).toEqual(before(size, boxOf(screen)));
    }
  });
});
