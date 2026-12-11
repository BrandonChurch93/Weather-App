// The layers' cross (src/world/land/cross.ts): the Temperature's colour and the Wind's marks never come or go in one frame.
import { describe, expect, it } from 'vitest';
import { crossOf } from '../src/world/land/cross';
import { BEATS_PER_BAR } from '../src/core/settings';
import { FIELD } from '../src/world/land/settings';
import { readJson } from './helpers';

const config = readJson<{ motion: { liveBeatSeconds: number } }>('config/showcase.json');

describe('a layer never changes hands in one frame', () => {
  it('the first frame is whole, and a change takes the cross\'s whole length, eased, by the motion\'s time alone', () => {
    const cross = crossOf(0.5);
    expect(cross(true, 3, false)).toBe(1);
    expect(cross(false, 3, false)).toBe(1); // the frame the layer changes on: nothing has gone yet
    expect(cross(false, 3.25, false)).toBeCloseTo(0.5, 12);
    expect(cross(false, 3.5, false)).toBe(0);
    expect(cross(true, 3.5, false)).toBe(0);
    expect(cross(true, 3.625, false)).toBeCloseTo(0.15625, 12);
    expect(cross(true, 3.75, false)).toBeCloseTo(0.5, 12);
  });
  it('a change of mind goes back from where it stands, with no step', () => {
    const cross = crossOf(0.5);
    cross(false, 0, false);
    expect(cross(true, 0.125, false)).toBeCloseTo(0.15625, 12);
    expect(cross(false, 0.125, false)).toBeCloseTo(0.15625, 12);
    expect(cross(false, 0.25, false)).toBe(0);
  });
  it('a capture page\'s frame and a frame whose time went back are whole at once', () => {
    const cross = crossOf(0.5);
    cross(false, 2, false);
    expect(cross(true, 2, true)).toBe(1);
    expect(cross(false, 1, false)).toBe(0);
  });
  it('at 60 frames a second and the config\'s tempo no frame of the layers\' cross moves more than a tenth of the way', () => {
    const cross = crossOf(FIELD.cross.bars), barsAFrame = 1 / 60 / (BEATS_PER_BAR * config.motion.liveBeatSeconds);
    let last = cross(false, 0, false), most = 0;
    for (let frame = 1; frame <= 200; frame++) { const now = cross(true, frame * barsAFrame, false); most = Math.max(most, Math.abs(now - last)); last = now; }
    expect(last).toBe(1);
    expect(most).toBeLessThan(0.1);
  });
  it('a share of the stage\'s own is followed at the cross\'s pace, and is the share itself on a capture page', () => {
    const cross = crossOf(0.5);
    expect(cross(0, 0, false)).toBe(0);
    expect(cross(1, 0.125, false)).toBeCloseTo(0.15625, 12); // a number that stepped: still a quarter of the way a frame at most
    expect(cross(0.25, 0.25, false)).toBeCloseTo(0.15625, 12); // already past it: it stands at the number
    expect(cross(0.5, 9, true)).toBeCloseTo(0.5, 12);
    expect(cross(2, 9, true)).toBe(1);
  });
});
