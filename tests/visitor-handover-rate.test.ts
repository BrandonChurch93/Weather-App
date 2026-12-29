import { describe, expect, it } from 'vitest';
import { handoverLeastFps, HANDOVER_FLOOR_FPS, HANDOVER_LEAST_FPS } from '../src/app/boot';

// The rate the card must hold behind the simple picture before the 3D picture takes its place (src/app/boot.ts).
describe('the rate asked of the card before the 3D picture is shown', () => {
  it('asks the full rate of a display that ticks 60 times a second or more, and where the display was not measured', () => {
    expect(handoverLeastFps(null)).toBe(HANDOVER_LEAST_FPS);
    expect(handoverLeastFps(60)).toBe(HANDOVER_LEAST_FPS);
    expect(handoverLeastFps(120)).toBe(HANDOVER_LEAST_FPS);
    expect(handoverLeastFps(Number.NaN)).toBe(HANDOVER_LEAST_FPS);
  });
  it('asks a display held to 30 ticks for most of them, and never under the floor', () => {
    expect(handoverLeastFps(30)).toBeCloseTo(25.5, 5);
    expect(handoverLeastFps(48)).toBeCloseTo(40.8, 5);
    expect(handoverLeastFps(12)).toBe(HANDOVER_FLOOR_FPS);
  });
});
