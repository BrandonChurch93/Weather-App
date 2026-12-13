// The freezing rain's stroke (kit/spec/MOTION.md 3.11: "falling as rain does here"). The approved picture, Freezing Rain
// and Sleet, draws each drop of the rain as a long thin stroke; the shutter's fleck alone was a short dash beside it.
// So a drop's stroke has its own length (ICE.rain.lenM, least to most by the slot's own seed) and is never shorter
// than the open shutter draws it. A pellet and a drip keep their own form.
import { describe, expect, it } from 'vitest';
import { buildIceFall, iceAt, type IceBox, type IcePlate } from '../src/world/weather/ice';
import { iceCountMost } from '../src/world/weather/parts';
import { MOTION } from '../src/world/shared/motion';
import { ICE } from '../src/world/weather/settings';

const LOOP_S = 8, S = 0.5;
const slots = buildIceFall(7, iceCountMost());
const box: IceBox = { x: 0, z: 0, w: 0.42, d: 0.21, top: 0.23 };
const plate: IcePlate = { x: -0.03, z: -0.21, r: 0.53, top: 0.0095 };
const drops = slots.filter((one) => one.rain);
const strokeOf = (slot: (typeof slots)[number]): number => {
  const rounds = Math.round((LOOP_S * ICE.rain.fallMS * S) / box.top), body = iceAt(slot, ((1 - slot.phase + 0.4) / rounds) % 1, LOOP_S, box, plate, S).bodies[0]!;
  return body.wideM * (body.high - 1);
};

describe('the freezing rain\'s stroke', () => {
  it('names its length as a range, least under most, in metres', () => {
    expect(ICE.rain.lenM[0]).toBeGreaterThan(0);
    expect(ICE.rain.lenM[1]).toBeGreaterThan(ICE.rain.lenM[0]);
  });

  it('draws every drop of the rain as a stroke within the named range, never under the shutter\'s', () => {
    const shutterM = ICE.rain.fallMS * S * MOTION.shutterS;
    expect(drops.length).toBeGreaterThan(20);
    for (const slot of drops) {
      const stroke = strokeOf(slot);
      expect(stroke).toBeGreaterThanOrEqual(ICE.rain.lenM[0] - 1e-9);
      expect(stroke).toBeLessThanOrEqual(Math.max(ICE.rain.lenM[1], shutterM * 1.1) + 1e-9);
      expect(stroke).toBeGreaterThanOrEqual(shutterM * 0.9);
    }
  });

  it('gives the drops strokes of different lengths, by seed', () => {
    const lengths = drops.map(strokeOf);
    expect(Math.max(...lengths) - Math.min(...lengths)).toBeGreaterThan((ICE.rain.lenM[1] - ICE.rain.lenM[0]) / 2);
  });

  it('leaves a pellet round', () => {
    for (const slot of slots.filter((one) => one.pellet).slice(0, 8)) {
      const body = iceAt(slot, ((1 - slot.phase + 0.05) % 1 + 1) % 1, LOOP_S, box, plate, S).bodies[0];
      if (body) expect(body.high).toBe(1);
    }
  });
});
