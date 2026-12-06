import { describe, expect, it } from 'vitest';
import { AIR, DECK } from '../src/world/sky/constants';
import { SKY } from '../src/world/sky/shaders';
import { breakOf, farVisibilityKm, skyAir, slabMean } from '../src/world/sky/air';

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
    expect(SKY).toContain('float skimAt = bodies * smoothstep(');
    expect(SKY).toMatch(/underSun \+= \(skim \* [0-9.]+ \+ zen \* [0-9.]+\) \* skimAt;/);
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

describe('the mean of a fall along a way never reaches infinity', () => {
  it('holds q at slabLow in the shader and in its twin, inside a 32-bit float\'s exp', () => {
    expect(AIR.slabLow).toBeLessThan(0);
    expect(-AIR.slabLow).toBeLessThan(88);
    expect(SKY).toContain('exp(-max(q, ' + AIR.slabLow.toFixed(1) + '))');
    expect(Number.isFinite(slabMean(-1000))).toBe(true);
    expect(slabMean(-5)).toBeCloseTo((1 - Math.exp(5)) / -5, 12);
  });

  it('gives fog at night a sky of numbers: a quarter mile of fog under a sun 30 degrees down', () => {
    const km = farVisibilityKm('fog', 0.25);
    const sun = [0, Math.sin((-30 * Math.PI) / 180), -Math.cos((-30 * Math.PI) / 180)];
    for (const el of [0, 5, 30, 90]) {
      const c = skyAir([0, Math.sin((el * Math.PI) / 180), -Math.cos((el * Math.PI) / 180)], sun, 1609, 1, km, 1);
      for (const v of c) expect(Number.isFinite(v)).toBe(true);
    }
    // Thicker than any reading the service gives (a twentieth of a mile): the twin of doubles stays finite too.
    const thick = skyAir([0, 1, 0], sun, 1609, 1, 0.08, 1);
    for (const v of thick) expect(Number.isFinite(v)).toBe(true);
  });
});

describe('the streaks among the bodies stand as shade on the lit ground', () => {
  it('stands them only where the bodies stand: in the kind with the break and on the sun\'s side', () => {
    expect(SKY).toContain('float gathered = bodies * sunSide;');
    expect(SKY).toContain('float streak = gathered * inside * ');
    expect(SKY.split('float streak = ').length).toBe(2);
  });

  it('sets a streak\'s edge about the field\'s mean, soft, so the blurred copy keeps a middle share', () => {
    const [lo, hi] = DECK.streakEdge;
    // The field's values crowd round a half and the blurred copy reads a half: it stands between none and full.
    expect(lo).toBeLessThan(0.5);
    expect(hi).toBeGreaterThan(0.5);
    expect(step(lo, hi, 0.5)).toBeGreaterThan(0.05);
    expect(step(lo, hi, 0.5)).toBeLessThan(0.9);
    expect(hi - lo).toBeGreaterThanOrEqual(0.06);
  });

  it('never lays them level: their long way is turned well off the sun\'s bearing', () => {
    expect(Math.abs(DECK.streakTurnDeg)).toBeGreaterThanOrEqual(20);
    expect(Math.abs(DECK.streakTurnDeg)).toBeLessThanOrEqual(70);
    expect(DECK.streakAlongKm).toBeGreaterThan(DECK.streakAcrossKm);
  });

  it('shades the whole of the band\'s light, never to nothing, keeps a share of the level red light, and stands only low in the sky', () => {
    expect(SKY).toMatch(/\) \* streakLit \+ skim \* \([0-9.]+ \* streak \* skimAt\);/);
    expect(DECK.streakWarm).toBeGreaterThanOrEqual(0);
    expect(DECK.streakWarm).toBeLessThanOrEqual(DECK.skimLit);
    expect(DECK.streakShade).toBeGreaterThanOrEqual(0);
    expect(DECK.streakShade).toBeLessThanOrEqual(0.8);
    expect(DECK.streakDensity).toBeGreaterThanOrEqual(0);
    expect(DECK.streakDensity).toBeLessThanOrEqual(1);
    const [a, b] = DECK.streakUp;
    expect(a).toBeLessThan(b);
    expect(b).toBeLessThanOrEqual(0.3);
  });
});

describe('the lowest sky darkens into the sea in the kind with the break', () => {
  it('falls over the last quarter degree only, by a share under one, and nowhere without the break', () => {
    expect(SKY).toMatch(/float foot = 1\.0 - [0-9.]+ \* uBreakShape\.z \* \(1\.0 - smoothstep\(0\.0, [0-9.]+, up\.y\)\);/);
    expect(DECK.seaEdgeUp).toBeGreaterThan(0);
    expect(DECK.seaEdgeUp).toBeLessThanOrEqual(Math.sin((0.5 * Math.PI) / 180));
    expect(DECK.seaEdgeShade).toBeGreaterThanOrEqual(0);
    expect(DECK.seaEdgeShade).toBeLessThanOrEqual(0.5);
  });
});
