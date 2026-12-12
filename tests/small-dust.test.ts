// The silver dust's drift (src/world/small/night.ts dustLights; settings: SILVER_DUST; kit/spec/MOTION.md 3.21): grains of light
// travel down the clear night's crescent along the line of its frost, one space of their pattern a loop. On numbers: the
// stream's seam, its speed, that every grain stands inside the crescent's box and by the line, the ends, and the winks.
import { describe, expect, it } from 'vitest';
import { dustLights, nightDress } from '../src/world/small/night';
import { SILVER_DUST as DUST, NIGHT_BODIES } from '../src/world/small/settings';

const body = NIGHT_BODIES[DUST.part]!, line = body.dress.frost!.at;
const whole = line.slice(1).reduce((sum, at, index) => sum + Math.hypot(at[0]! - line[index]![0]!, at[1]! - line[index]![1]!), 0);
const sorted = (lights: ReturnType<typeof dustLights>) => lights.map((one) => [one.at[0], one.at[1], one.amount]).sort((a, b) => a[1]! - b[1]! || a[0]! - b[0]!);

describe('the silver dust', () => {
  it('is the clear night crescent\'s, whose dress names the light, and no other body\'s dress changes for it', () => {
    expect(nightDress(body).inner).toEqual({ own: DUST.own });
    for (const [part, other] of Object.entries(NIGHT_BODIES)) if (other.form === 'crescent' && part !== DUST.part) expect(nightDress(other).inner).toBeUndefined();
    expect(DUST.grains).toBeLessThanOrEqual(8);
  });

  it('is a stream with no seam: one space on, the picture is the same', () => {
    for (const travel of [0, 0.3, 0.77, 5.5]) {
      const a = sorted(dustLights(body, 1, travel)), b = sorted(dustLights(body, 1, travel + 1)), c = sorted(dustLights(body, 1, travel + DUST.grains));
      expect(b.length).toBe(a.length); expect(c.length).toBe(a.length);
      a.forEach((one, index) => one.forEach((v, axis) => { expect(b[index]![axis]).toBeCloseTo(v!, 9); expect(c[index]![axis]).toBeCloseTo(v!, 9); }));
    }
  });

  it('travels 5 to 10 mm a second at the sculpture\'s 0.6 m, one space a loop of 8 s', () => {
    const mmPerSecond = ((whole * 0.6) / DUST.grains / 8) * 1000;
    expect(mmPerSecond).toBeGreaterThanOrEqual(5);
    expect(mmPerSecond).toBeLessThanOrEqual(10);
  });

  it('never jumps: a 60th of a second moves a grain under a 500th of the width and its light by under a tenth of its most', () => {
    const most = DUST.amount * DUST.wink.times;
    for (let frame = 0; frame < 480; frame += 1) {
      const a = dustLights(body, 1, 3 + frame / 480), b = dustLights(body, 1, 3 + (frame + 1) / 480);
      // The same grain is the nearest one a frame on.
      for (const one of a) {
        const near = b.reduce((best, other) => (Math.hypot(other.at[0] - one.at[0], other.at[1] - one.at[1]) < Math.hypot(best.at[0] - one.at[0], best.at[1] - one.at[1]) ? other : best), b[0]!);
        if (one.amount > most * 0.1) { expect(Math.hypot(near.at[0] - one.at[0], near.at[1] - one.at[1])).toBeLessThan(1 / 500); expect(Math.abs(near.amount - one.amount)).toBeLessThan(most * 0.1); }
      }
    }
  });

  it('every grain stands by the line of the frost, inside the body\'s box, and sinks as it goes', () => {
    for (let step = 0; step < 64; step += 1) for (const one of dustLights(body, 1, step / 64)) {
      const away = Math.min(...line.map((at) => Math.hypot(at[0]! - one.at[0], at[1]! - one.at[1])));
      expect(away).toBeLessThan(0.08);
      expect(Math.abs(one.at[0])).toBeLessThan(0.5); expect(Math.abs(one.at[1])).toBeLessThan(0.5); expect(one.at[2]).toBe(0);
      expect(one.radiusM).toBe(DUST.radius);
    }
    // One grain followed over a space: lower at its end than at its start (the line runs from the upper limb to the foot).
    const first = dustLights(body, 1, 2.2).reduce((top, one) => (one.at[1] > top.at[1] ? one : top)), later = dustLights(body, 1, 2.2 + DUST.grains * 0.5);
    expect(Math.min(...later.map((one) => one.at[1]))).toBeLessThan(first.at[1]);
  });

  it('comes in and goes at the line\'s ends, winks where it passes a wink\'s place, and scales with the width', () => {
    // travel 0: grain 0 stands at the line's start with no light, so it is not handed.
    expect(dustLights(body, 1, 0).length).toBe(DUST.grains - 1);
    const at = (share: number) => dustLights(body, 1, share * DUST.grains).filter((one) => one.amount > 0);
    const amountAt = (share: number): number => { const all = dustLights(body, 1, share * DUST.grains); return all[all.length - 1]!.amount; };
    expect(at(0.5).length).toBeGreaterThan(0);
    // Grain 0 (the last handed is not always grain 0; read its own light by the formula's places): a wink's place is brighter than the way between two.
    const lightOf = (share: number): number => Math.max(...dustLights(body, 1, share * DUST.grains - 0).filter((_, index) => index === 0).map((one) => one.amount));
    expect(lightOf(DUST.wink.at[1])).toBeCloseTo(DUST.amount * DUST.wink.times, 6);
    expect(lightOf((DUST.wink.at[0] + DUST.wink.at[1]) / 2)).toBeCloseTo(DUST.amount, 6);
    expect(amountAt(0.5)).toBeGreaterThan(0);
    const one = dustLights(body, 1, 1.3), two = dustLights(body, 2, 1.3);
    one.forEach((light, index) => { expect(two[index]!.at[0]).toBeCloseTo(light.at[0] * 2, 9); expect(two[index]!.radiusM).toBeCloseTo(light.radiusM * 2, 9); expect(two[index]!.amount).toBe(light.amount); });
    // A body with no frost has no dust.
    expect(dustLights({ ...body, dress: { ...body.dress, frost: undefined } } as typeof body, 1, 0.5)).toEqual([]);
  });
});
