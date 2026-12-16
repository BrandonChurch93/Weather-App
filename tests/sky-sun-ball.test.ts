// The sun's ball behind the place lines (src/world/sky/constants.ts SUN_BALL; LAB ONLY, D2073 part 3): on Desktop,
// Hot, with the sun before the camera, the disc of the sharp sky's own draw loses part of its brightness while it
// climbs through the place block, and nothing else does. AUTHORED; FITTED on the kit's judge of the type.
import { describe, expect, it } from 'vitest';
import { lineNotch } from '../src/world/sky/air';
import { AIR, SUN_BALL } from '../src/world/sky/constants';
import { SKY } from '../src/world/sky/shaders';
import { setSky, skyUniforms } from '../src/world/sky';

const RAD = Math.PI / 180;
const less = (kind: string, deg: number, layout?: 'desktop' | 'ipad' | 'iphone', behind = false) => {
  const u = skyUniforms();
  setSky(u, { sunDirection: [0, Math.sin(deg * RAD), (behind ? 1 : -1) * Math.cos(deg * RAD)], sunAltitudeDeg: deg, loop01: 0, kind, layout });
  return u.uDiscLess!.value as number;
};

describe('the sun\'s ball behind the place lines', () => {
  const row = SUN_BALL.byKind.hot!;
  const [from, low, high, to] = row.before!.deg;

  it('is one row, Hot\'s, on Desktop alone and with the sun before the camera alone', () => {
    expect(Object.keys(SUN_BALL.byKind)).toEqual(['hot']);
    expect(row.layouts).toEqual(['desktop']); expect(row.least).toBe(1);
    expect(row.before!.least).toBeGreaterThan(0); expect(row.before!.least).toBeLessThan(1);
    expect(from).toBeLessThan(low); expect(low).toBeLessThan(high); expect(high).toBeLessThan(to);
    // What is left of the disc is still over 1 of the direct light: the ball stays white.
    expect(AIR.discGain * row.before!.least).toBeGreaterThan(1);
  });

  it('takes nothing outside its heights, on another layout, behind the camera or in another kind', () => {
    for (const deg of [-18, 0, 9, from, to, 30, 60]) expect(less('hot', deg, 'desktop')).toBe(0);
    for (const deg of [low, (low + high) / 2, high]) {
      expect(less('hot', deg, 'desktop')).toBeCloseTo(1 - row.before!.least, 12);
      expect(less('hot', deg, 'desktop', true)).toBe(0);
      for (const layout of ['ipad', 'iphone', undefined] as const) expect(less('hot', deg, layout)).toBe(0);
      for (const kind of ['clear', 'blizzard', 'dust', 'smoke']) expect(less(kind, deg, 'desktop')).toBe(0);
    }
  });

  it('goes and comes back with no turn between', () => {
    let last = 0;
    for (let deg = from; deg <= low + 1e-9; deg += (low - from) / 40) { const v = less('hot', deg, 'desktop'); expect(v).toBeGreaterThanOrEqual(last - 1e-12); last = v; }
    for (let deg = high; deg <= to + 1e-9; deg += (to - high) / 40) { const v = less('hot', deg, 'desktop'); expect(v).toBeLessThanOrEqual(last + 1e-12); last = v; }
    expect(less('hot', 18.03, 'desktop')).toBeCloseTo(1 - lineNotch(row, 18.03, 'desktop', [0, Math.sin(18.03 * RAD), -Math.cos(18.03 * RAD)]), 12);
  });

  it('is taken by the sharp sky\'s own draw alone: the shader ties it to the stars flag', () => {
    const glsl: string = SKY;
    expect(glsl).toContain('uniform float uDiscLess;');
    expect(glsl.split('uDiscLess').length - 1).toBe(2);
    expect(glsl).toContain('(1.0 - uDiscLess * stars)');
  });
});
