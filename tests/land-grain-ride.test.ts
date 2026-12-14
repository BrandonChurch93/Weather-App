// THE RIDE OF A FIELD'S GRAINS (LAB; src/world/land/towns.ts, `grainRide` and TOWNS_VERT; src/world/land/settings.ts,
// GRAIN_RIDE; the lead's D1416): each grain rides a stretch along one way through its laid place, up from nothing at the
// windward end and out to nothing at the lee, and the loop closes inside its fade.
import { describe, expect, it } from 'vitest';
import { grainBand, grainRide, TOWNS_VERT } from '../src/world/land/index';
import { smallBy } from '../src/world/land/reach';
import { GRAIN_RIDE, MAP_CLOUDS } from '../src/world/land/settings';

/** A grain's light by its life, as the program has it. */
const light = (life: number, fade: number): number => {
  const step = (a: number, b: number, x: number): number => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
  return (step(0, fade, life) * (1 - step(1 - fade, 1, life))) / (1 - fade);
};

describe("the ride of a field's grains", () => {
  it('the bands lie across the way of the ride, a band long along it; no length, no bands', () => {
    const [east, south, loose] = grainBand();
    expect(1 / Math.hypot(east, south)).toBeCloseTo(GRAIN_RIDE.bandM, 12);
    expect(south / east).toBeCloseTo(GRAIN_RIDE.toward[1] / GRAIN_RIDE.toward[0], 12);
    expect(loose).toBe(GRAIN_RIDE.bandLoose);
    expect(grainBand(1, { ...GRAIN_RIDE, bandM: 0 })).toEqual([0, 0, 0]);
    // Only a small frame's field is banded: none on a full frame, and between the two longer and looser.
    expect(grainBand(0)).toEqual([0, 0, 0]);
    const [halfEast, halfSouth, halfLoose] = grainBand(0.5);
    expect(1 / Math.hypot(halfEast, halfSouth)).toBeCloseTo(GRAIN_RIDE.bandM * 2, 12);
    expect(halfLoose).toBeCloseTo(0.5 + 0.5 * GRAIN_RIDE.bandLoose, 12);
    const rule = MAP_CLOUDS.cloud.glow.small;
    if (!rule) throw new Error('the small rule is gone');
    expect(smallBy(rule.fromPxPerM)).toBe(1);
    expect(smallBy(98)).toBe(1);
    expect(smallBy(rule.fullPxPerM)).toBe(0);
    expect(smallBy(342)).toBe(0);
    expect(smallBy(0)).toBe(0);
    expect(smallBy(98, null)).toBe(0);
    expect(smallBy((rule.fromPxPerM + rule.fullPxPerM) / 2)).toBeCloseTo(0.5, 12);
    // Two grains laid a band apart along the way start together; the program reads the band as written here.
    const way = Math.hypot(GRAIN_RIDE.toward[0], GRAIN_RIDE.toward[1]), ahead = [(GRAIN_RIDE.bandM * GRAIN_RIDE.toward[0]) / way, (GRAIN_RIDE.bandM * GRAIN_RIDE.toward[1]) / way] as const;
    expect(ahead[0] * east + ahead[1] * south).toBeCloseTo(1, 12);
    expect(TOWNS_VERT).toContain('fract(mix(lot, uBand.z * lot - dot(world.xz, uBand.xy), rides))');
  });
  it('the lives are whole a loop, and half as many under reduced motion', () => {
    expect(Number.isInteger(GRAIN_RIDE.lives)).toBe(true);
    expect(Number.isInteger(GRAIN_RIDE.reducedLives)).toBe(true);
    expect(GRAIN_RIDE.reducedLives * 2).toBe(GRAIN_RIDE.lives);
  });
  it('the stretch is the set length along the set way, at every place in the loop', () => {
    for (const bars of [0, 0.3, 1, 1.99, 7.5]) for (const reduced of [false, true]) {
      const [east, south, , fade] = grainRide(bars, reduced);
      expect(Math.hypot(east, south)).toBeCloseTo(GRAIN_RIDE.lengthM, 12);
      expect(south / east).toBeCloseTo(GRAIN_RIDE.toward[1] / GRAIN_RIDE.toward[0], 12);
      expect(fade).toBe(GRAIN_RIDE.fade);
    }
  });
  it('the loop closes: a grain is where it was a loop before', () => {
    const fract = (x: number): number => x - Math.floor(x);
    for (const own of [0, 0.13, 0.5, 0.97]) for (const bars of [0, 0.4, 1.25]) for (const reduced of [false, true]) {
      const was = fract(own + grainRide(bars, reduced)[2]), is = fract(own + grainRide(bars + GRAIN_RIDE.loopBars, reduced)[2]);
      expect(Math.min(Math.abs(is - was), 1 - Math.abs(is - was))).toBeLessThan(1e-9);
    }
  });
  it('a quarter of a loop on, a grain has gone a whole life, and half of one under reduced motion', () => {
    expect(grainRide(GRAIN_RIDE.loopBars / 4, false)[2]).toBeCloseTo(GRAIN_RIDE.lives / 4, 12);
    expect(grainRide(GRAIN_RIDE.loopBars / 4, true)[2]).toBeCloseTo(GRAIN_RIDE.reducedLives / 4, 12);
  });
  it('a grain is nothing where its life begins and ends, and the field sums as it was laid', () => {
    expect(light(0, GRAIN_RIDE.fade)).toBe(0);
    expect(light(1, GRAIN_RIDE.fade)).toBe(0);
    let sum = 0; const n = 20000;
    for (let i = 0; i < n; i++) sum += light((i + 0.5) / n, GRAIN_RIDE.fade);
    expect(sum / n).toBeCloseTo(1, 6);
    // No grain comes or goes in one frame: its light's greatest step from one frame to the next is a small share of its most.
    const frames = (GRAIN_RIDE.loopBars * 240) / GRAIN_RIDE.lives, most = light(0.5, GRAIN_RIDE.fade);
    let step = 0;
    for (let f = 0; f < frames; f++) step = Math.max(step, Math.abs(light((f + 1) / frames, GRAIN_RIDE.fade) - light(f / frames, GRAIN_RIDE.fade)));
    expect(step / most).toBeLessThan(0.06);
  });
  it('the program holds the same ride', () => {
    expect(TOWNS_VERT).toContain('float life = fract(own + uDrift.z);');
    expect(TOWNS_VERT).toContain('world.xz += uDrift.xy * (life - 0.5) * rides;');
    // A grain at the field's middle stands; one at the set share of its reach, or farther, rides its whole stretch.
    expect(TOWNS_VERT).toContain('float rides = uHeart.z > 0.0 ? smoothstep(0.0, uHeart.z, distance(position.xz, uHeart.xy)) : 1.0;');
    expect(GRAIN_RIDE.heart).toBeGreaterThan(0);
    expect(GRAIN_RIDE.heart).toBeLessThanOrEqual(1);
    expect(TOWNS_VERT).toContain('float breath = uDrift.w > 0.0 ? smoothstep(0.0, uDrift.w, life) * (1.0 - smoothstep(1.0 - uDrift.w, 1.0, life)) / (1.0 - uDrift.w) : 1.0;');
  });
});
