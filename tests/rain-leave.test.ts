// The open fall under a cloud that leaves with its page (kit/spec/MOTION.md 9.1: "Nothing new is born from the object
// once `unform` starts; what is already in the air finishes its fall at its own speed."). MEASURED in the mover on
// Dec 11, 2026, Now to This Week under rain: the unform's share was read over one beat while the stage plays it over
// two, so the births went on at half their pace through it and the object left with drops still in the air, all cut
// in one frame.
import { describe, expect, it } from 'vitest';
import type { WorldObject } from '../src/core/frame';
import { FORM_BEATS } from '../src/motion/settings';
import { MOTION } from '../src/world/shared/motion';
import { rainBirths } from '../src/world/weather/births';
import { RAIN } from '../src/world/weather/settings';
import { dropsFalling } from './rain-alive';

const LOOP_S = 8, beatS = LOOP_S / (MOTION.loopBars * MOTION.beatsPerBar);
const rain = (share: number | null): WorldObject =>
  ({ id: 'rain', part: 'rain', at: { position: [0, 0, 0] }, box: [1, 1, 1], values: { born: 1 }, ...(share == null ? {} : { arrival: { way: 'unform', share, vapour: 1, glass: 1, opacity: 1, weatherBorn: false } }) }) as unknown as WorldObject;
const falling = (share: number | null, motionBars: number): number => dropsFalling({ objects: [rain(share)], layout: 'desktop', level: 'high', motionBars, loopSeconds: LOOP_S });

describe('the open fall under a leaving cloud', () => {
  it('reads the unform\'s share over the beats the stage plays it: the births stopped as it began', () => {
    expect(RAIN.births.leaveBeats).toBe(FORM_BEATS);
    for (const share of [0, 0.25, 0.5, 1]) expect(rainBirths(rain(share), { loopSeconds: LOOP_S }).stoppedS).toBeCloseTo(share * FORM_BEATS * beatS, 12);
  });

  it('has landed whole before the object is gone: no drop is in the air on the unform\'s last frame, at any place in the loop', () => {
    expect(RAIN.births.leaveBeats * beatS).toBeGreaterThanOrEqual(RAIN.births.airShownS); // the longest a drop is in the air
    for (let i = 0; i < 16; i++) {
      const bars = 2 + (i * MOTION.loopBars) / 16;
      expect(falling(null, bars)).toBeGreaterThan(0);
      expect(falling(0, bars)).toBe(falling(null, bars)); // the first frame of the leaving is the rest's own
      expect(falling(119 / 120, bars)).toBe(0);
    }
  });

  it('runs out with no step: from one frame to the next the count falls by no more than a small share of the rest\'s', () => {
    const whole = falling(null, 2);
    let last = whole, most = 0;
    for (let f = 0; f <= 119; f++) {
      const now = falling(f / 120, 2 + f / 60 / (MOTION.beatsPerBar * beatS));
      most = Math.max(most, last - now); last = now;
    }
    expect(last).toBe(0);
    expect(most).toBeLessThan(whole * 0.05);
  });
});
