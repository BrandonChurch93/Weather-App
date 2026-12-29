// The 3D picture's pixels on a phone or a tablet (the lead's orders of Dec 28, 2026: "cap device pixel ratio on
// phones and tablets"), and the two faults of a change of view found the same day: a try that waited the whole of
// the longest wait for a program a frame had linked, and an arriving view whose programs were linked by the frames
// of its move.
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { visitorRatio } from '../src/app/graphics/index';

const main = readFileSync(new URL('../src/app/main.tsx', import.meta.url), 'utf8');
const drawn = readFileSync(new URL('../src/capture/drawn.ts', import.meta.url), 'utf8');
const pixels = (ratio: number, width: number, height: number): number => width * ratio * height * ratio;

describe('a handheld is drawn in no more pixels than the middle level', () => {
  it('caps the heavy level on a phone and a tablet, and leaves a desktop alone', () => {
    expect(visitorRatio('high', 393, 852, 3, true)).toBeCloseTo(1.35, 5);
    expect(pixels(visitorRatio('high', 393, 852, 3, true), 393, 852)).toBeLessThan(620_000);
    expect(pixels(visitorRatio('high', 820, 1180, 2, true), 820, 1180)).toBeLessThanOrEqual(1_100_001);
    expect(visitorRatio('high', 393, 852, 3)).toBe(2);
    expect(visitorRatio('high', 1440, 900, 2)).toBeCloseTo(Math.sqrt(2_100_000 / (1440 * 900)), 5);
    expect(visitorRatio('high', 1440, 900, 2, false)).toBe(visitorRatio('high', 1440, 900, 2));
  });
  it('leaves the lighter levels as they were', () => {
    for (const level of ['medium', 'low'] as const) {
      expect(visitorRatio(level, 393, 852, 3, true)).toBe(visitorRatio(level, 393, 852, 3));
      expect(visitorRatio(level, 820, 1180, 2, true)).toBe(visitorRatio(level, 820, 1180, 2));
    }
  });
});

describe('a change of view asks before it moves', () => {
  it('counts a program a frame linked as built, so no try waits for a fence that is not coming', () => {
    expect(main).toContain('const frameBuilt = new Set<number>();');
    expect(main).toContain('program.id > builtUpTo && !frameBuilt.has(program.id)');
    expect(main).toContain('if (one.id > mostBefore) frameBuilt.add(one.id);');
  });
  it('meets the arriving view by its own doors, in sight, before the frame is tried', () => {
    expect(main).toContain('arriving = fenced && visitorFrameReady ? arrivingList() : null;');
    expect(main).toContain("map((part): WarmItem => ({ part: awayItem(part, route), step: 'frame' }))");
    expect(main).toContain('if (arriving !== null || cardBuilds()) { heldTicks += 1; queueTick(); return; }');
  });
  it("hands a visitor's live frames to the card without waiting for them", () => {
    expect(drawn).toContain('if (wait) renderer.gl.finish();');
    expect(drawn).toContain('draw(!liveUnwaited);');
    expect(main).toContain('live.unwaitLive();');
  });
});
