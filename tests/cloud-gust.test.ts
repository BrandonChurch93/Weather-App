// The gust on Windy's vapour and on the Blizzard's plume (kit/spec/MOTION.md 3.16, Events: "`gust`, the stream speeds
// up"; 3.10: "`gust`, speed x 1.4 and density x 1.5 for 3 beats, the cloud nearly lost to view", "`lull` ... the cloud seen
// clear"; both: Reduced motion "no `gust`"). A first form (order 278, Dec 12, 2026): on main both pages ran the events
// and no sheet of the vapour read them. A frame drawn alone is the frame the page shows: nothing is kept between frames.
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import type { WorldEvent } from '../src/core/frame';
import { KIND_EVENT_LINES } from '../src/motion/eventLines';
import { GUST, SHEET_FRAG, gustOf } from '../src/world/vapour/sheet';

const text = readFileSync('src/world/vapour/sheet.ts', 'utf8');
const event = (share: number, more: Partial<WorldEvent> = {}): WorldEvent => ({ name: 'gust', share, startBars: 0, strength: 1, by: 'schedule', fade: false, ...more } as WorldEvent);

describe('the gust on the sheets', () => {
  it('is the event the pages of Windy and Blizzard schedule, by its own name', () => {
    for (const kind of ['windy', 'blizzard']) expect(KIND_EVENT_LINES[kind]!.some((line) => line.name === GUST.name)).toBe(true);
  });

  it('asks nothing with no gust and at a gust\'s start, stands whole at its middle, and is a whole length ahead at its end', () => {
    expect(gustOf({ reducedMotion: false })).toEqual({ stands: 0, ahead: 0 });
    expect(gustOf({ reducedMotion: false, events: [event(0)] })).toEqual({ stands: 0, ahead: 0 });
    expect(gustOf({ reducedMotion: false, events: [event(0.5)] }).stands).toBe(1);
    const end = gustOf({ reducedMotion: false, events: [event(1)] });
    expect(end.stands).toBe(0); expect(end.ahead).toBeCloseTo(GUST.lengths, 9);
    expect(Number.isInteger(GUST.lengths)).toBe(true); // a whole length: the read is the loop's own again when the gust is over
    expect(gustOf({ reducedMotion: false, events: [event(0.5, { name: 'lull' })] })).toEqual({ stands: 0, ahead: 0 });
  });

  it('runs ahead with no step and never back: no two shares a hundredth apart differ by more than a fiftieth of a length', () => {
    let last = 0;
    for (let i = 0; i <= 100; i++) {
      const now = gustOf({ reducedMotion: false, events: [event(i / 100)] }).ahead;
      expect(now).toBeGreaterThanOrEqual(last); expect(now - last).toBeLessThan(0.02 * GUST.lengths);
      last = now;
    }
  });

  it('adds the lengths of two gusts that run together, takes the stronger stand, and reads none that waits and none under reduced motion', () => {
    const one = gustOf({ reducedMotion: false, events: [event(0.3)] }), two = gustOf({ reducedMotion: false, events: [event(0.8)] });
    const both = gustOf({ reducedMotion: false, events: [event(0.3), event(0.8)] });
    expect(both.ahead).toBeCloseTo(one.ahead + two.ahead, 9); expect(both.stands).toBe(Math.max(one.stands, two.stands));
    expect(gustOf({ reducedMotion: false, events: [event(0.5, { waiting: true })] })).toEqual({ stands: 0, ahead: 0 });
    expect(gustOf({ reducedMotion: true, events: [event(0.5)] })).toEqual({ stands: 0, ahead: 0 });
  });

  it('thickens the plume in a gust and thins it in a lull, and never clears it', () => {
    expect(GUST.dense).toBeGreaterThan(1); expect(GUST.clear).toBeGreaterThan(0); expect(GUST.clear).toBeLessThan(1);
    expect(GUST.ease).toBeGreaterThan(0); expect(GUST.ease).toBeLessThanOrEqual(0.5);
  });

  it('is read by the sheet\'s one text as a place along the read, by Windy\'s streams and by the plume\'s cover', () => {
    expect(SHEET_FRAG).toContain('- uLoop * uStreak.z - uAhead');
    expect(text).toContain('u.uAhead!.value = gustOf(pass.frame).ahead;');
    expect(text).toContain('(1 + (GUST.dense - 1) * gustOf(pass.frame).stands) * (1 - (1 - GUST.clear) * lullOf(pass.frame))');
  });

  it('is the event the page of Hurricane schedules too, and the bands\' drawer hands it on as Windy\'s does (MOTION 3.20)', () => {
    expect(KIND_EVENT_LINES.hurricane!.some((line) => line.name === GUST.name)).toBe(true);
    const bands = text.slice(text.indexOf('export const createBandsSheetDrawer'));
    expect(bands.slice(0, bands.indexOf('\n}, true);'))).toContain('u.uAhead!.value = gustOf(pass.frame).ahead;');
    expect(text.split('u.uAhead!.value = gustOf(pass.frame).ahead;').length - 1).toBe(2); // Windy's streams and the bands, no third
  });
});
