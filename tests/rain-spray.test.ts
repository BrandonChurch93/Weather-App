// The tornado's spray (the part `tornado-spray`; kit/spec/MOTION.md 3.19): a first form, specks through the pillars' own program.
import { describe, expect, it } from 'vitest';
import { registerWeatherParts, sprayAt, sprayShown } from '../src/world/weather/parts';
import { SPRAY } from '../src/world/weather/settings';
import { slotsAlone } from '../src/world/weather/slots';

const LOOP_S = 16, BEAT_S = 0.5;
const box = { x: 0.1, z: -0.2, w: 0.24, d: 0.24, top: 0.03, h: 0.03 };
const slots = slotsAlone(7, SPRAY.count.high, SPRAY.slots, undefined, 'tornado.spray');

describe('the tornado\'s spray', () => {
  it('is a built part of the weather, in place of the flat box', () => {
    const names: string[] = [];
    registerWeatherParts((name) => { names.push(name); });
    expect(names).toContain('tornado-spray');
  });

  it('a level never shows more than high, and reduced motion shows a share', () => {
    expect(sprayShown('final', false)).toBe(SPRAY.count.high);
    expect(sprayShown('medium', false)).toBeLessThanOrEqual(SPRAY.count.high);
    expect(sprayShown('low', false)).toBeLessThanOrEqual(sprayShown('medium', false));
    expect(sprayShown('high', true)).toBe(Math.round(SPRAY.count.high * SPRAY.reducedK));
  });

  it('every speck stands over the water, inside the ring\'s reach, and the loop closes', () => {
    const most = (box.w / 2) * Math.max(SPRAY.thrown.reach, SPRAY.mound.reach * (1 + SPRAY.mound.spread)) + 1e-9;
    let seen = 0;
    for (const loop of [0, 0.13, 0.5, 0.77]) {
      for (const slot of slots) {
        const now = sprayAt(slot, loop, LOOP_S, BEAT_S, box), again = sprayAt(slot, loop + 1, LOOP_S, BEAT_S, box);
        if (!now) { expect(again).toBeNull(); continue; }
        seen += 1;
        expect(now.y).toBeGreaterThanOrEqual(0);
        expect(now.y).toBeLessThanOrEqual(box.top * SPRAY.thrown.high[1] + 1e-9);
        expect(Math.hypot(now.x - box.x, now.z - box.z)).toBeLessThanOrEqual(most);
        expect(now.wideM).toBeGreaterThan(0);
        expect(again!.x).toBeCloseTo(now.x, 6); expect(again!.y).toBeCloseTo(now.y, 6); expect(again!.z).toBeCloseTo(now.z, 6);
      }
    }
    expect(seen).toBeGreaterThan(slots.length); // most specks are in the air on a frame
  });

  it('the ring turns counterclockwise from above: on the near face a speck goes to screen right', () => {
    let right = 0, left = 0;
    for (const slot of slots) {
      const a = sprayAt(slot, 0.4, LOOP_S, BEAT_S, box), b = sprayAt(slot, 0.4 + 0.002, LOOP_S, BEAT_S, box);
      if (!a || !b || a.z - box.z < 0.3 * (box.d / 2) * SPRAY.foot) continue; // the near face only (z toward the eye)
      if (Math.abs(b.x - a.x) > box.w / 4) continue; // a new birth between the two frames
      if (b.x > a.x) right += 1; else left += 1;
    }
    expect(right).toBeGreaterThan(left * 3);
  });

  it('under reduced motion the spray is low', () => {
    for (const slot of slots.slice(0, 200)) {
      const whole = sprayAt(slot, 0.3, LOOP_S, BEAT_S, box), low = sprayAt(slot, 0.3, LOOP_S, BEAT_S, box, SPRAY.reducedHigh);
      if (whole && low) expect(low.y).toBeCloseTo(whole.y * SPRAY.reducedHigh, 9);
    }
  });
});
