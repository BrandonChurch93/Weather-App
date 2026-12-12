// The moon's glow (src/world/small/night.ts moonGlow; settings: MOON_GLOW; kit/spec/MOTION.md 2.1, 3.23, 3.24): the Full moon's
// glow breathes once a loop and swells 8% under `pulse`; the partly cloudy night's crescent swells 10% under `pulse` and has
// no breath. On numbers: the cycle and its seam, the pulse's rise and ease, what reduced motion keeps, and whose it is.
import { describe, expect, it } from 'vitest';
import { moonGlow } from '../src/world/small/night';
import { MOON_GLOW, NIGHT_BODIES } from '../src/world/small/settings';

const SPHERE = 'full-moon-sphere', CRESCENT = 'partly-cloudy-night-crescent';
const event = (share: number, more: Record<string, unknown> = {}) => ({ name: 'pulse', share, startBars: 2, strength: 1, by: 'schedule', ...more });

describe('the moon glow', () => {
  it('is named for parts this folder draws, and for no other', () => {
    for (const part of Object.keys(MOON_GLOW.on)) expect(NIGHT_BODIES[part]).toBeDefined();
    for (const part of Object.keys(NIGHT_BODIES)) if (!(part in MOON_GLOW.on)) { expect(moonGlow(part, [event(0.5)], 0.5)).toBe(1); }
  });

  it('the sphere breathes once a loop, from its own line up to twice the breath, whole at the seam and never under 1', () => {
    const B = MOON_GLOW.on[SPHERE]!.breath;
    expect(B).toBe(0.03);
    expect(moonGlow(SPHERE, [], 0)).toBe(1);
    expect(moonGlow(SPHERE, [], 1)).toBeCloseTo(1, 9);
    expect(moonGlow(SPHERE, [], 0.5)).toBeCloseTo(1 + 2 * B, 9);
    expect(moonGlow(SPHERE, [], 0.25)).toBeCloseTo(1 + B, 9);
    let last = moonGlow(SPHERE, [], 1 - 1 / 480);
    for (let step = 0; step <= 480; step += 1) { const now = moonGlow(SPHERE, [], step / 480); expect(now).toBeGreaterThanOrEqual(1); expect(Math.abs(now - last)).toBeLessThan(0.001); last = now; }
    // The crescent has no breath.
    for (const loop of [0, 0.3, 0.5, 0.9]) expect(moonGlow(CRESCENT, [], loop)).toBe(1);
  });

  it('pulse swells the sphere 8% and the crescent 10%, highest half way, none at its ends, and never in a jump', () => {
    expect(moonGlow(SPHERE, [event(0.5)], 0)).toBeCloseTo(1.08, 9);
    expect(moonGlow(CRESCENT, [event(0.5)], 0)).toBeCloseTo(1.1, 9);
    for (const part of [SPHERE, CRESCENT]) {
      expect(moonGlow(part, [event(0)], 0)).toBe(1);
      expect(moonGlow(part, [event(1)], 0)).toBe(1);
      expect(moonGlow(part, [event(0.25)], 0)).toBeGreaterThan(1);
      expect(moonGlow(part, [event(0.25)], 0)).toBeLessThan(moonGlow(part, [event(0.5)], 0));
      // 4 beats live are 240 frames.
      let last = 1;
      for (let frame = 0; frame <= 240; frame += 1) { const now = moonGlow(part, [event(frame / 240)], 0); expect(Math.abs(now - last)).toBeLessThan(0.002); last = now; }
    }
    // The event's strength scales it; two running, the stronger.
    expect(moonGlow(CRESCENT, [event(0.5, { strength: 0.5 })], 0)).toBeCloseTo(1.05, 9);
    expect(moonGlow(CRESCENT, [event(0.5, { strength: 0.5 }), event(0.5)], 0)).toBeCloseTo(1.1, 9);
  });

  it('reads only a running pulse that is a body event: not another name, not one waiting, not one a cue gives to a screen', () => {
    expect(moonGlow(CRESCENT, [event(0.5, { name: 'twinkle' })], 0)).toBe(1);
    expect(moonGlow(CRESCENT, [event(0.5, { waiting: true })], 0)).toBe(1);
    expect(moonGlow(CRESCENT, [event(0.5, { by: 'cue', on: 'tonight, the hours' })], 0)).toBe(1);
    expect(moonGlow(CRESCENT, [event(0.5, { by: 'cue', on: 'partly_cloudy_night' })], 0)).toBeCloseTo(1.1, 9);
    expect(moonGlow(CRESCENT, undefined, 0)).toBe(1);
  });

  it('reduced motion: the crescent has no pulse; the sphere keeps its breath and its slow pulse', () => {
    expect(moonGlow(CRESCENT, [event(0.5)], 0, true)).toBe(1);
    expect(moonGlow(SPHERE, [event(0.5)], 0, true)).toBeCloseTo(1.08, 9);
    expect(moonGlow(SPHERE, [], 0.5, true)).toBeCloseTo(1.06, 9);
  });
});
