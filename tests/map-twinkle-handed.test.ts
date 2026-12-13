// The Map's `twinkle` is handed to the page's frames (kit/spec/MOTION.md 8.2: the city lights take turns to brighten), so the land's towns take their turns in the app.
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import config from '../config/showcase.json';
import * as motion from '../src/motion';
import { townsTurns } from '../src/world/land/towns';

const at = (bars: number, screen: string | null) => motion.eventsOfFrame({ seed: config.seed, kind: 'rain', motionBars: bars, moves: [], cues: null, reducedMotion: false, screen });

describe("the Map's twinkle in the app", () => {
  it('the page hands the events of the Map and of the Storm page, each screen its own lines', () => {
    expect(motion.motionSettings.EVENT_SCREEN_ROUTES).toEqual(['storm', 'map']);
    for (const route of motion.motionSettings.EVENT_SCREEN_ROUTES) expect(motion.SCREEN_EVENT_LINES[route]?.length).toBeGreaterThan(0);
    const page = readFileSync('src/capture/drawn.ts', 'utf8');
    expect(page.split('EVENT_SCREEN_ROUTES.includes(address.route) ? address.route : null').length - 1).toBe(2);
  });

  it('on the Map a town takes its turn 8 times a schedule, on a kind with no twinkle of its own; with no screen handed none does', () => {
    const starts = new Set<number>();
    let most = 0;
    for (let bars = 0; bars < 8; bars += 1 / 64) {
      expect(townsTurns(at(bars, null), 600)).toEqual([]);
      for (const one of at(bars, 'map')) if (one.name === 'twinkle') starts.add(Math.round(one.startBars * 4096));
      for (const [town, more] of townsTurns(at(bars, 'map'), 600)) { expect(town).toBeGreaterThanOrEqual(0); expect(town).toBeLessThan(600); most = Math.max(most, more); }
    }
    expect(starts.size).toBe(8);
    expect(most).toBeGreaterThan(1);
  });
});
