// The embers in smoke's gust (kit/spec/MOTION.md 3.14, Events: "`gust`, smoke × 1.5 for 3 beats and embers streak, 2 per
// schedule."; Reduced motion: "smoke at half speed; half the embers; no `gust`."). A first form: each ember is drawn
// longer along its own way while the event runs; its path, its count and its light are as they were.
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { KIND_EVENT_LINES } from '../src/motion/eventLines';
import { emberStreak, embersGust } from '../src/world/weather/parts';
import { EMBERS } from '../src/world/weather/settings';
import { slotsAlone } from '../src/world/weather/slots';

const seed = JSON.parse(readFileSync('config/showcase.json', 'utf8')).seed as number;
const slots = slotsAlone(seed, EMBERS.count.high, EMBERS.slots, undefined, 'smoke.embers');
const gust = (share: number, waiting = false) => ({ name: 'gust', share, waiting });

describe("the embers in smoke's gust", () => {
  it('reads the event the stage gives smoke by its name', () => {
    expect(KIND_EVENT_LINES.smoke!.some((line) => line.name === EMBERS.gust.name)).toBe(true);
  });

  it('stands 0 with no gust, grows and shortens smoothly, and is whole between', () => {
    expect(embersGust(undefined, false)).toBe(0);
    expect(embersGust([{ name: 'flare', share: 0.5 }], false)).toBe(0);
    expect(embersGust([gust(0)], false)).toBe(0);
    expect(embersGust([gust(1)], false)).toBe(0);
    expect(embersGust([gust(0.5)], false)).toBe(1);
    expect(embersGust([gust(EMBERS.gust.rise / 2)], false)).toBeCloseTo(0.5, 12);
    expect(embersGust([gust(1 - EMBERS.gust.fall / 2)], false)).toBeCloseTo(0.5, 12);
    let most = 0;
    for (let i = 0; i < 180; i++) most = Math.max(most, Math.abs(embersGust([gust((i + 1) / 180)], false) - embersGust([gust(i / 180)], false)));
    expect(most).toBeLessThan(0.05); // 3 beats of 60 frames: no frame moves the streak by a twentieth of itself
  });

  it('is none under reduced motion and none while the event waits', () => {
    expect(embersGust([gust(0.5)], true)).toBe(0);
    expect(embersGust([gust(0.5, true)], false)).toBe(0);
  });

  it('draws an ember its own width long with no gust and EMBERS.gust.long widths at the height, along its own way', () => {
    for (const slot of slots) {
      expect(emberStreak(slot, 1, 0).long).toBe(1);
      expect(emberStreak(slot, 1, 1).long).toBe(EMBERS.gust.long);
      const right = emberStreak(slot, 1, 1).turn, left = emberStreak(slot, -1, 1).turn, calm = emberStreak(slot, 0, 1).turn;
      expect(right).toBeGreaterThan(0); expect(right).toBeLessThan(Math.PI / 2); // up and to the wind's side
      expect(left).toBeCloseTo(Math.PI - right, 12);
      expect(calm).toBeCloseTo(Math.PI / 2, 12); // straight up in no wind
    }
  });
});
