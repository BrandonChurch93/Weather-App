import { describe, expect, it } from 'vitest';
import { DECK } from '../src/world/sky/constants';
import { SKY } from '../src/world/sky/shaders';
import { breakOf } from '../src/world/sky/air';

const step = (a: number, b: number, x: number) => {
  const t = Math.min(1, Math.max(0, (x - a) / (b - a)));
  return t * t * (3 - 2 * t);
};

describe('the rose ground low on the sun\'s side', () => {
  it('is the seen sun reddened once more by the low air, guarded where the sun at the layer is none', () => {
    expect(SKY).toContain('vec3 skim = uSunSeen * uSunSeen / max(sunOn, vec3(1e-4));');
    expect(SKY.split('vec3 skim = ').length).toBe(2);
  });

  it('stands only in the kind with the break, so every other kind keeps its sky', () => {
    expect(SKY).toMatch(/underSun \+= \(skim \* [0-9.]+ \+ zen \* [0-9.]+\) \* \(bodies \* smoothstep\(/);
    expect(breakOf('sunny', [0.6, 0.2, 0.77]).shape[2]).toBe(0);
    expect(breakOf('thunderstorm', [0.6, 0.2, 0.77]).shape[2]).toBe(0);
    expect(breakOf('rainbow', [0.6, 0.2, 0.77]).shape[2]).toBe(1);
  });

  it('lies near the sun\'s bearing and low, and keeps a share only higher up', () => {
    const [a, b] = DECK.skimCos;
    expect(a).toBeGreaterThanOrEqual(DECK.bodySunCos[0]);
    expect(a).toBeLessThan(b);
    expect(b).toBeLessThan(1);
    const [u0, u1, u2, u3] = DECK.skimUp;
    expect(u0).toBeGreaterThanOrEqual(0);
    expect(u0).toBeLessThan(u1);
    expect(u1).toBeLessThanOrEqual(u2);
    expect(u2).toBeLessThan(u3);
    expect(DECK.skimHigh).toBeGreaterThanOrEqual(0);
    expect(DECK.skimHigh).toBeLessThanOrEqual(1);
    expect(DECK.skimLit).toBeGreaterThan(0);
    expect(DECK.skimLit).toBeLessThanOrEqual(1);
    expect(DECK.skimSky).toBeGreaterThanOrEqual(0);
  });
});

describe('the streaks among the bodies stand as shade on the lit ground', () => {
  it('stands them only where the bodies stand: in the kind with the break and on the sun\'s side', () => {
    expect(SKY).toContain('float gathered = bodies * sunSide;');
    expect(SKY).toContain('float streak = gathered * inside * ');
    expect(SKY.split('float streak = ').length).toBe(2);
  });

  it('gives a streak a wide edge and leaves the blurred copy none', () => {
    const [lo, hi] = DECK.streakEdge;
    // The field's values crowd round a half and the blurred copy reads a half: none stands there.
    expect(lo).toBeGreaterThanOrEqual(0.5);
    expect(step(lo, hi, 0.5)).toBe(0);
    expect(hi - lo).toBeGreaterThanOrEqual(0.1);
    expect(hi).toBeLessThanOrEqual(1);
  });

  it('never lays them level: their long way is turned well off the sun\'s bearing', () => {
    expect(Math.abs(DECK.streakTurnDeg)).toBeGreaterThanOrEqual(20);
    expect(Math.abs(DECK.streakTurnDeg)).toBeLessThanOrEqual(70);
    expect(DECK.streakAlongKm).toBeGreaterThan(DECK.streakAcrossKm);
  });

  it('shades the whole of the band\'s light, never to nothing, and only low in the sky', () => {
    expect(SKY).toContain(') * streakLit;');
    expect(DECK.streakShade).toBeGreaterThanOrEqual(0);
    expect(DECK.streakShade).toBeLessThanOrEqual(0.8);
    expect(DECK.streakDensity).toBeGreaterThanOrEqual(0);
    expect(DECK.streakDensity).toBeLessThanOrEqual(1);
    const [a, b] = DECK.streakUp;
    expect(a).toBeLessThan(b);
    expect(b).toBeLessThanOrEqual(0.3);
  });
});
