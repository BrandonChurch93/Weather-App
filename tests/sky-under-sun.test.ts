import { describe, expect, it } from 'vitest';
import { DECK } from '../src/world/sky/constants';
import { SKY } from '../src/world/sky/shaders';

const step = (a: number, b: number, x: number) => {
  const t = Math.min(1, Math.max(0, (x - a) / (b - a)));
  return t * t * (3 - 2 * t);
};
/** The window on the bearing from the sun, as the shader reckons it: opens over the first pair, shuts over the second. */
const win = (w: readonly [number, number, number, number], c: number) => step(w[0], w[1], c) * (1 - step(w[2], w[3], c));

describe('the bank on the sun\'s side: the low sun comes in under the layer and the heaped bodies thin (D220)', () => {
  it('thins the heaped bodies toward the sun\'s bearing by a window, never to nothing and never past the sun', () => {
    expect(SKY).toContain('float massOpen = 1.0 - ');
    expect(SKY).toContain('mass *= massOpen;');
    expect(DECK.massSunOpen).toBeGreaterThan(0);
    expect(DECK.massSunOpen).toBeLessThan(1);
    const w = DECK.massSunCos;
    expect(w[0]).toBeLessThan(w[1]);
    expect(w[1]).toBeLessThanOrEqual(w[2]);
    expect(w[2]).toBeLessThan(w[3]);
    expect(w[3]).toBeLessThan(1);
    expect(win(w, 1)).toBe(0);
    expect(win(w, w[0])).toBe(0);
    expect(win(w, (w[1] + w[2]) / 2)).toBe(1);
  });

  it('adds the light under the layer to the bands and to the heaped bodies alike, inside the same kind of window', () => {
    expect(SKY).toContain('vec3 underSun = (sunOn * (');
    expect(SKY).toContain('max(uSunDir.y, 0.0)');
    expect(SKY.split('underSun').length - 1).toBeGreaterThanOrEqual(3);
    const w = DECK.sunUnderCos;
    expect(w[0]).toBeLessThan(w[1]);
    expect(w[1]).toBeLessThanOrEqual(w[2]);
    expect(w[2]).toBeLessThan(w[3]);
    expect(win(w, 1)).toBe(0);
    expect(win(w, -1)).toBe(0);
    expect(DECK.sunUnder).toBeGreaterThan(0);
    expect(DECK.sunUnder).toBeLessThanOrEqual(1);
    expect(DECK.sunUnderSky).toBeGreaterThan(0);
    expect(DECK.sunUnderUp[0]).toBeLessThan(DECK.sunUnderUp[1]);
  });

  it('keeps guarded maths and no clock in the lines it adds', () => {
    const lines = SKY.split('\n').filter((l) => l.includes('underSun') || l.includes('float massOpen = 1.0 - '));
    expect(lines.length).toBeGreaterThan(0);
    for (const l of lines) {
      expect(l).not.toMatch(/\bpow\(|\bnormalize\(|\batan\(/);
    }
  });
});
