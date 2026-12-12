// The swirl in the northern lights' crescent (src/world/small/night.ts swirlLights, swirlSurge; settings: CRESCENT_SWIRL; kit/spec/MOTION.md 3.25: "the swirl inside the
// crescent turns one arm spacing per loop and takes the curtain's colour one beat late"). On numbers: the cycle's seam, that no arm jumps, that every arm stands inside the
// body, the ends, the surge's lag and reduced motion.
import { describe, expect, it } from 'vitest';
import { nightDress, swirlLights, swirlSurge } from '../src/world/small/night';
import { CRESCENT_SWIRL as SWIRL, NIGHT_BODIES } from '../src/world/small/settings';

const body = NIGHT_BODIES[SWIRL.part]!;
const lune = body.form === 'crescent' ? body.shape.lune! : undefined!;
const tilt = body.form === 'crescent' ? body.shape.tiltDeg : 0;
const sorted = (lights: ReturnType<typeof swirlLights>) => lights.map((one) => [one.at[0], one.at[1], one.amount, one.along![0], one.along![1]]).sort((a, b) => a[1]! - b[1]! || a[0]! - b[0]!);
const surge = (share: number, strength = 1) => [{ name: SWIRL.surge.name, share, strength, by: 'cue' }] as unknown as Parameters<typeof swirlSurge>[0];

describe('the swirl in the northern lights\' crescent', () => {
  it('is that crescent\'s, whose dress names the curtain\'s green, with no more arms than the glass holds lights', () => {
    expect(nightDress(body).inner).toEqual({ own: SWIRL.own });
    expect(SWIRL.own[1]).toBeGreaterThan(SWIRL.own[0]); expect(SWIRL.own[1]).toBeGreaterThan(SWIRL.own[2]);
    expect(SWIRL.arms).toBeLessThanOrEqual(8);
  });

  it('is a cycle: one arm\'s space on (a loop), the picture is the same', () => {
    for (const travel of [0, 0.25, 0.6, 7.5, -1.3]) {
      const a = sorted(swirlLights(body, 1, travel)), b = sorted(swirlLights(body, 1, travel + 1)), c = sorted(swirlLights(body, 1, travel + SWIRL.arms));
      expect(a.length).toBeGreaterThanOrEqual(SWIRL.arms - 1); expect(b.length).toBe(a.length); expect(c.length).toBe(a.length);
      a.forEach((one, index) => one.forEach((v, axis) => { expect(b[index]![axis]).toBeCloseTo(v!, 9); expect(c[index]![axis]).toBeCloseTo(v!, 9); }));
    }
  });

  it('never jumps: a 60th of a second moves an arm under a 500th of the width and its light by under a 20th of its most', () => {
    for (let frame = 0; frame < 480; frame += 1) {
      const a = swirlLights(body, 1, 2 + frame / 480), b = swirlLights(body, 1, 2 + (frame + 1) / 480);
      for (const one of a) {
        const near = b.reduce((best, other) => (Math.hypot(other.at[0] - one.at[0], other.at[1] - one.at[1]) < Math.hypot(best.at[0] - one.at[0], best.at[1] - one.at[1]) ? other : best), b[0]!);
        if (one.amount > SWIRL.amount * 0.05) { expect(Math.hypot(near.at[0] - one.at[0], near.at[1] - one.at[1])).toBeLessThan(1 / 500); expect(Math.abs(near.amount - one.amount)).toBeLessThan(SWIRL.amount * 0.05); }
      }
    }
  });

  it('every arm\'s middle stands inside the crescent (in the outer disc, out of the inner one), in its plane, a band no longer than `half`', () => {
    const turn = (tilt * Math.PI) / 180, inner = [lune.offset * Math.cos(turn), lune.offset * Math.sin(turn)];
    for (let step = 0; step < 96; step += 1) for (const one of swirlLights(body, 1, step / 96)) {
      expect(Math.hypot(one.at[0], one.at[1])).toBeLessThan(lune.outer);
      expect(Math.hypot(one.at[0] - inner[0]!, one.at[1] - inner[1]!)).toBeGreaterThan(lune.inner);
      expect(one.at[2]).toBe(0); expect(one.radiusM).toBe(SWIRL.radius);
      expect(Math.hypot(one.along![0], one.along![1])).toBeLessThanOrEqual(SWIRL.half + 1e-12); expect(one.along![2]).toBe(0);
      expect(one.amount).toBeGreaterThan(0); expect(one.amount).toBeLessThanOrEqual(SWIRL.amount + 1e-12);
    }
  });

  it('comes in and goes at the ends, is strongest by the body\'s thickest place, and scales with the width', () => {
    // travel 0: arm 0 stands at the start with no light, so it is not handed.
    expect(swirlLights(body, 1, 0).length).toBe(SWIRL.arms - 1);
    const all = Array.from({ length: 240 }, (_, step) => swirlLights(body, 1, step / 240)).flat(), most = all.reduce((best, one) => (one.amount > best.amount ? one : best));
    // The strongest arm stands opposite the inner disc (the middle of the lit limb), within a fifth of the outer radius.
    const turn = ((tilt + 180) * Math.PI) / 180, away = Math.hypot(most.at[0] / Math.hypot(most.at[0], most.at[1]) - Math.cos(turn), most.at[1] / Math.hypot(most.at[0], most.at[1]) - Math.sin(turn));
    expect(away).toBeLessThan(0.2); expect(most.amount).toBeCloseTo(SWIRL.amount, 3);
    const one = swirlLights(body, 1, 1.3), two = swirlLights(body, 2, 1.3);
    expect(one.length).toBe(two.length);
    one.forEach((light, index) => { expect(two[index]!.at[0]).toBeCloseTo(light.at[0] * 2, 9); expect(two[index]!.radiusM).toBeCloseTo(light.radiusM * 2, 9); expect(two[index]!.along![1]).toBeCloseTo(light.along![1] * 2, 9); expect(two[index]!.amount).toBe(light.amount); });
    // No other night body has a swirl.
    for (const [part, other] of Object.entries(NIGHT_BODIES)) if (other.form !== 'crescent') expect(swirlLights(other, 1, 0.5), part).toEqual([]);
  });

  it('takes the curtain\'s surge one beat late: nothing for the first beat of eight, the most at the event\'s end of rise, none under reduced motion or with no event', () => {
    const S = SWIRL.surge;
    expect(swirlSurge(undefined)).toBe(1); expect(swirlSurge([])).toBe(1);
    for (const share of [0, 0.05, S.lagBeats / S.lengthBeats]) expect(swirlSurge(surge(share))).toBe(1);
    let last = 1, top = 1;
    for (let step = 0; step <= 200; step += 1) { const now = swirlSurge(surge(step / 200)); expect(now).toBeGreaterThanOrEqual(1); expect(now).toBeLessThanOrEqual(S.times + 1e-12); expect(Math.abs(now - last)).toBeLessThan(0.05); last = now; top = Math.max(top, now); }
    expect(top).toBeCloseTo(S.times, 2);
    expect(swirlSurge(surge(1))).toBeCloseTo(1, 6);
    expect(swirlSurge(surge(0.6, 0.5))).toBeLessThan(swirlSurge(surge(0.6, 1)));
    expect(swirlSurge(surge(0.6), true)).toBe(1);
    // Another event is not the swirl's.
    expect(swirlSurge([{ name: 'pulse', share: 0.5, strength: 1, by: 'cue' }] as unknown as Parameters<typeof swirlSurge>[0])).toBe(1);
    // The arms' light is lifted by it.
    const rest = swirlLights(body, 1, 0.4), up = swirlLights(body, 1, 0.4, S.times);
    rest.forEach((light, index) => expect(up[index]!.amount).toBeCloseTo(light.amount * S.times, 9));
  });
});
