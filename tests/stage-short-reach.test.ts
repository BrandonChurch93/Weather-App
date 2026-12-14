// THE SUN PAGE'S OWN REACH ON SHORT (row 648, the lead's orders D1695 and D1730 of Dec 14, 2026; src/scenes/settings.ts, `SHORT_REACH`):
// the Sun page's ring stands clear of the 300 px text column (kit/spec/SCREENS.md line 57) on every Short frame, by a framing of its
// own on the narrowest; Wind, Humidity, Pressure and Moon keep the shared camera's framing to the bit on every frame, and so does
// the Sun page on a frame where its ring was clear.
import { describe, expect, it } from 'vitest';
import { parseAddress } from '../src/app/address';
import type { AppConfig } from '../src/core/config';
import type { WorldFrame } from '../src/core/frame';
import { stageFrame } from '../src/scenes';
import { fitScale, screenRest, shortFraming, shortOwnFraming, type CameraConfig, type Framing, type PxBox } from '../src/scenes/camera';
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

const SHARED = ['wind', 'humidity', 'pressure', 'moon'];

describe('the Sun page on Short stands clear of the text column by its own framing; the four other reading pages keep theirs (row 648)', () => {
  it('the reach names the shared camera and the one page laid by its own', () => {
    expect(SHORT_REACH.camera).toBe(SHARED_CAMERA_SCREEN);
    expect([...SHORT_REACH.own]).toEqual(['sun']);
    for (const page of SHORT_REACH.own) expect(camera.screens[page].desktop.box, page).not.toBeNull();
  });

  it('before, the Sun ring stood left of the room on the narrow frames: 303.6 px at 568 by 320, where it was MEASURED at 303', () => {
    const was = before({ width: 568, height: 320 }, boxOf(SHARED_CAMERA_SCREEN));
    expect(boxOf('sun').x0 * was.scale + was.shiftX).toBeCloseTo(303.6, 1);
    expect(boxOf('sun').x1 * was.scale + was.shiftX).toBeGreaterThan(568);
  });

  it('the shared camera\'s framing is what it was, to the bit, on every size; Wind, Humidity, Pressure and Moon are staged by it and have no framing of their own', () => {
    for (const size of [...NARROW, ...CLEAR]) {
      const was = before(size, boxOf(SHARED_CAMERA_SCREEN));
      expect(shortFraming(config, short(size), boxOf(SHARED_CAMERA_SCREEN)), `${size.width}x${size.height}`).toEqual(was);
      for (const page of SHARED) {
        expect(shortOwnFraming(config, short(size), page), `${page} ${size.width}x${size.height}`).toBeNull();
        const frame = frameOf(page, size);
        expect(frame.camera.focalPx, page).toBe(camera.focalPx.desktop * was.scale);
        expect(frame.camera.axisX, page).toBe(screenRest(config, SHARED_CAMERA_SCREEN, 'desktop').axisX * was.scale + was.shiftX);
      }
    }
  });

  it('on the narrow frames the Sun page\'s reach takes the room\'s whole width and no more', () => {
    const rows: string[] = [];
    for (const size of NARROW) {
      const laid = shortOwnFraming(config, short(size), 'sun')!, was = before(size, boxOf(SHARED_CAMERA_SCREEN));
      expect(laid).not.toBeNull();
      // Its own room begins `clearPx` right of the shared one: the post's image in the sea keeps the room's edge too.
      expect(boxOf('sun').x0 * laid.scale + laid.shiftX).toBeCloseTo(ROOM_LEFT + SHORT_REACH.clearPx, 9);
      expect(boxOf('sun').x1 * laid.scale + laid.shiftX).toBeCloseTo(size.width - SHORT_ROOM.marginPx, 9);
      expect(laid.scale).toBeLessThan(was.scale);
      // What gives is the Sun page's size: no less than 0.87 of what it had, on the layout's least frame.
      expect(laid.scale / was.scale).toBeGreaterThan(0.87);
      // The shared box's middle row stays in the room's.
      const box = boxOf(SHARED_CAMERA_SCREEN);
      expect(((box.y0 + box.y1) / 2) * laid.scale + laid.shiftY).toBeCloseTo((SHORT_ROOM.topPx + size.height - SHORT_ROOM.footPx) / 2, 9);
      // The stage's camera on the Sun page is that framing's.
      const frame = frameOf('sun', size);
      expect(frame.camera.focalPx).toBeCloseTo(camera.focalPx.desktop * laid.scale, 9);
      expect(frame.camera.axisX).toBeCloseTo(screenRest(config, SHARED_CAMERA_SCREEN, 'desktop').axisX * laid.scale + laid.shiftX, 9);
      rows.push(`sun ${size.width}x${size.height}: before ${(boxOf('sun').x0 * was.scale + was.shiftX).toFixed(1)}, now ${(boxOf('sun').x0 * laid.scale + laid.shiftX).toFixed(1)}, scale ${(laid.scale / was.scale).toFixed(3)} of before`);
    }
    console.log(`SHORT REACH, the Sun page's seen box's left edge, px of the frame (the room begins at ${ROOM_LEFT}):\n${rows.join('\n')}`);
  });

  it('a frame where the Sun ring was clear keeps the shared framing to the bit: the Sun page has none of its own there', () => {
    for (const size of CLEAR) {
      expect(shortOwnFraming(config, short(size), 'sun'), `${size.width}x${size.height}`).toBeNull();
      expect(frameOf('sun', size).camera, `${size.width}x${size.height}`).toEqual(frameOf(SHARED_CAMERA_SCREEN, size).camera);
    }
  });

  it('not Short, no framing of its own', () => {
    expect(shortOwnFraming(config, { layout: 'desktop', width: 568, height: 320 }, 'sun')).toBeNull();
  });

  it('a box that is not the shared camera\'s keeps its framing to the bit, on every size (Storm, This Week)', () => {
    for (const size of [...NARROW, ...CLEAR]) for (const screen of ['storm', 'week']) {
      expect(shortFraming(config, short(size), boxOf(screen)), `${screen} ${size.width}x${size.height}`).toEqual(before(size, boxOf(screen)));
    }
  });
});
