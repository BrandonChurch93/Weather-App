// Fog's lull (kit/spec/MOTION.md 3.12, Events: "`lull`, a thinner patch crosses the sculpture over 6 beats and it stands
// clearer, 2 per schedule"; Reduced motion: "layers at half speed; no `lull`"). A first form (order 278, Dec 12, 2026):
// on main the page's schedule ran the event and nothing of the fog read it. While a lull runs, the veil before the glass
// and the middle layers behind it thin by their own shares and come back; a frame drawn alone is the frame the page shows.
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import type { WorldEvent } from '../src/core/frame';
import { KIND_EVENT_LINES } from '../src/motion/eventLines';
import { LULL, lullOf } from '../src/world/vapour/sheet';

const text = readFileSync('src/world/vapour/sheet.ts', 'utf8');
const event = (share: number, more: Partial<WorldEvent> = {}): WorldEvent => ({ name: 'lull', share, startBars: 0, strength: 1, by: 'schedule', fade: false, ...more } as WorldEvent);

describe("the fog's lull", () => {
  it('is the event the page of Fog schedules, by its own name', () => {
    expect(KIND_EVENT_LINES.fog!.some((line) => line.name === LULL.name)).toBe(true);
  });

  it('stands at nothing with no lull, at its start and at its end, and whole at its middle', () => {
    expect(lullOf({ reducedMotion: false })).toBe(0);
    expect(lullOf({ reducedMotion: false, events: [] })).toBe(0);
    expect(lullOf({ reducedMotion: false, events: [event(0)] })).toBe(0);
    expect(lullOf({ reducedMotion: false, events: [event(1)] })).toBe(0);
    expect(lullOf({ reducedMotion: false, events: [event(0.5)] })).toBe(1);
    expect(lullOf({ reducedMotion: false, events: [event(0.5, { name: 'drip' })] })).toBe(0);
  });

  it('rises and falls with no step: no two shares a hundredth apart differ by more than a tenth, and it never leaves 0 to 1', () => {
    let last = 0;
    for (let i = 0; i <= 100; i++) {
      const now = lullOf({ reducedMotion: false, events: [event(i / 100)] });
      expect(now).toBeGreaterThanOrEqual(0); expect(now).toBeLessThanOrEqual(1);
      expect(Math.abs(now - last)).toBeLessThan(0.1);
      last = now;
    }
  });

  it('is the strongest of two lulls that run together, and reads none that waits and none under reduced motion', () => {
    const one = lullOf({ reducedMotion: false, events: [event(0.2)] });
    expect(lullOf({ reducedMotion: false, events: [event(0.2), event(0.5)] })).toBe(1);
    expect(lullOf({ reducedMotion: false, events: [event(0.2), event(0.05)] })).toBe(one);
    expect(lullOf({ reducedMotion: false, events: [event(0.5, { waiting: true })] })).toBe(0);
    expect(lullOf({ reducedMotion: true, events: [event(0.5)] })).toBe(0);
  });

  it('thins and never clears: each share is over 0 and under 1, the veil before the glass the more', () => {
    expect(LULL.veil).toBeGreaterThan(0); expect(LULL.veil).toBeLessThan(1);
    expect(LULL.layers).toBeGreaterThan(0); expect(LULL.layers).toBeLessThan(LULL.veil);
    expect(LULL.ease).toBeGreaterThan(0); expect(LULL.ease).toBeLessThanOrEqual(0.5);
  });

  it("is read by the veil's drawer and the layers' drawer, each by its own share", () => {
    const layers = text.slice(text.indexOf('export const createLayersSheetDrawer'), text.indexOf("/** The fog's veil's drawer:"));
    const veil = text.slice(text.indexOf('export const createVeilSheetDrawer'), text.indexOf("/** The hurricane's bands' drawer:"));
    expect(layers).toContain('LULL.layers * lullOf(pass.frame)');
    expect(veil).toContain('LULL.veil * lullOf(pass.frame)');
  });
});
