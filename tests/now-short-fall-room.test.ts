// Now on a Short frame (a phone on its side): what falls from the showcase ends over the days row.
// FOUND, MEASURED by the type judge on main b85928e4 at 852 by 393 (Dec 12, 2026): the rain met the sea in the days row and
// its splashes lay in Monday's numbers ("85°" at 1.36 to 1 under Showers, 1.96 under Rain).
import { describe, expect, it } from 'vitest';
import type { AppConfig } from '../src/core/config';
import { nowFallY, shortFraming, type CameraConfig } from '../src/scenes/camera';
import { SHORT_ROOM } from '../src/scenes/settings';
import { SHORT_HOUR } from '../src/ui/screens/now/small';
import { readJson } from './helpers';

const config = readJson<AppConfig>('config/showcase.json');
const camera = config.camera as unknown as CameraConfig;
const box = camera.now.desktop.box;
/** The room a word keeps from what stands by it, px (SCREENS 9). */
const CLEAR = 8;
/** The days' words begin this far over the frame's foot: the one line (60 px, its first word 4 px under that) and the low frame's stack (70 px, 3 px under). */
const DAYS_LINE = 60 - 4, DAYS_STACK = 70 - 3;

describe('Now on Short: what falls from the showcase ends over the days', () => {
  it('the row the fall meets the sea on is the sea right under the showcase: Desktop 564.7, under the horizon and under the box', () => {
    const fall = nowFallY(config, 'desktop');
    expect(fall).toBeCloseTo(492 + (1046 * 0.098) / 1.41, 6);
    expect(fall).toBeGreaterThan(camera.now.desktop.horizonY);
    expect(fall).toBeGreaterThan(box.y1);
  });

  it('the stage holds the days at their highest form and keeps 8 px', () => {
    expect(SHORT_ROOM.nowDaysPx).toBeGreaterThanOrEqual(Math.max(DAYS_LINE, DAYS_STACK));
    expect(SHORT_ROOM.nowFallClearPx).toBeGreaterThanOrEqual(CLEAR);
  });

  it('on every Short frame the fall ends 8 px or more over the days, and the box still begins under the hours row', () => {
    const fall = nowFallY(config, 'desktop');
    for (let width = 560; width <= 1290; width += 10) {
      for (let height = 320; height <= 632; height += 4) {
        const tag = `${width} x ${height}`;
        const laid = shortFraming(config, { layout: 'desktop', width, height, short: true }, box, true);
        expect(laid, tag).not.toBeNull();
        expect(fall * laid!.scale + laid!.shiftY, tag).toBeLessThanOrEqual(height - Math.max(DAYS_LINE, DAYS_STACK) - CLEAR + 1e-6);
        expect(box.y0 * laid!.scale + laid!.shiftY, tag).toBeGreaterThanOrEqual(SHORT_HOUR.y + SHORT_HOUR.height + CLEAR);
        // The showcase is still a showcase: 40 px high or more on the lowest frame.
        expect((box.y1 - box.y0) * laid!.scale, tag).toBeGreaterThanOrEqual(40);
      }
    }
  });

  it('the sizes MEASURED: 852 by 393 lays the box 102 px high (it was 128), 560 by 320 about 60 (it was 65)', () => {
    const high = (width: number, height: number) => (box.y1 - box.y0) * shortFraming(config, { layout: 'desktop', width, height, short: true }, box, true)!.scale;
    expect(high(852, 393)).toBeGreaterThan(100);
    expect(high(852, 393)).toBeLessThan(105);
    expect(high(560, 320)).toBeGreaterThan(57);
    expect(high(560, 320)).toBeLessThan(62);
  });

  it('the other Short pages keep their framing: the foot is raised on Now alone', () => {
    const size = { width: 852, height: 393 };
    const other = shortFraming(config, { layout: 'desktop', ...size, short: true }, box, false)!;
    const room = size.height - SHORT_ROOM.footPx - SHORT_ROOM.topPx;
    expect(other.scale).toBeCloseTo(Math.min((room / (box.y1 - box.y0)) * SHORT_ROOM.fill, other.scale), 9);
    expect((box.y0 + box.y1) / 2 * other.scale + other.shiftY).toBeCloseTo((SHORT_ROOM.topPx + size.height - SHORT_ROOM.footPx) / 2, 6);
  });
});
