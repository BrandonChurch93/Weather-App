// Now on a Short frame (a phone on its side): the showcase stands under the hours row, not in its temperatures.
// FOUND, MEASURED on live stills of main 17a7c00e at 852 by 393 (Dec 12, 2026): the row's temperatures end at y 134 and
// the hero's box began at y 120.7, so the cloud's rim lay in "60°" under 10 PM and Tornado's cloud covered half of "73°".
import { describe, expect, it } from 'vitest';
import type { AppConfig } from '../src/core/config';
import { shortFraming, type CameraConfig } from '../src/scenes/camera';
import { SHORT_ROOM } from '../src/scenes/settings';
import { SHORT_HOUR } from '../src/ui/screens/now/small';
import { readJson } from './helpers';

const config = readJson<AppConfig>('config/showcase.json');
const camera = config.camera as unknown as CameraConfig;
/** Desktop at 200 percent zoom, a phone on its side, a small phone on its side, a large one. */
const SHORTS = [{ width: 704, height: 396 }, { width: 852, height: 393 }, { width: 667, height: 375 }, { width: 932, height: 430 }];
/** The room a word keeps from what stands by it, px (SCREENS 9: two controls keep 8 px between their boxes). */
const CLEAR = 8;

describe('Now on Short: the showcase stands under the hours row', () => {
  const rowFoot = SHORT_HOUR.y + SHORT_HOUR.height;

  it('the room of the showcase begins under the foot of the hours row', () => {
    expect(rowFoot).toBe(134);
    expect(SHORT_ROOM.nowTopPx).toBeGreaterThanOrEqual(rowFoot);
  });

  it('the hero box begins 8 px or more under the last line of the row, at four Short sizes', () => {
    for (const size of SHORTS) {
      const laid = shortFraming(config, { layout: 'desktop', ...size, short: true }, camera.now.desktop.box, true);
      expect(laid, `${size.width} x ${size.height}`).not.toBeNull();
      const top = camera.now.desktop.box!.y0 * laid!.scale + laid!.shiftY;
      expect(top, `${size.width} x ${size.height}`).toBeGreaterThanOrEqual(rowFoot + CLEAR);
    }
  });
});
