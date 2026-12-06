import { describe, expect, it } from 'vitest';
import { DECK } from '../src/world/sky/constants';
import { SKY } from '../src/world/sky/shaders';
import { breakOf } from '../src/world/sky/air';

const step = (a: number, b: number, x: number) => {
  const t = Math.min(1, Math.max(0, (x - a) / (b - a)));
  return t * t * (3 - 2 * t);
};

describe('the thin cloud among the bodies stands as wisps', () => {
  it('reads the wisps from the fine field the bands already read, so they cost no new read of the noise', () => {
    expect(SKY).toContain('float wisp = ');
    expect(SKY).toContain('mix(0.5, still, (1.0 - soft) * (1.0 - farRun)));');
    expect(SKY).toContain('dens += wisp;');
    expect(SKY).toContain('float wispPart = wisp / max(dens, 1e-4);');
    expect(SKY.split('float wisp = ').length).toBe(2);
  });

  it('stands them only where the bodies stand: in the kind with the break and on the sun\'s side', () => {
    expect(SKY).toContain('float gathered = bodies * sunSide;');
    expect(SKY).toMatch(/float wisp = [0-9.]+ \* gathered \* smoothstep\(/);
    expect(breakOf('sunny', [0.6, 0.2, 0.77]).shape[2]).toBe(0);
    expect(breakOf('thunderstorm', [0.6, 0.2, 0.77]).shape[2]).toBe(0);
    expect(breakOf('rainbow', [0.6, 0.2, 0.77]).shape[2]).toBe(1);
  });

  it('gives a wisp a wide edge and leaves the long run and the blurred copy none', () => {
    const [lo, hi] = DECK.wispEdge;
    // The field's values crowd round a half, and the long run and the blurred copy read a half: none stands there.
    expect(lo).toBeGreaterThanOrEqual(0.5);
    expect(step(lo, hi, 0.5)).toBe(0);
    // Wide: from none to full over a fifth of the field's range or more, so a wisp is never a hard line.
    expect(hi - lo).toBeGreaterThanOrEqual(0.2);
    expect(hi).toBeLessThanOrEqual(1);
  });

  it('keeps them thin, and off the sun\'s own bearing where the bank stands deep', () => {
    expect(DECK.wispDensity).toBeGreaterThan(0);
    expect(DECK.wispDensity).toBeLessThanOrEqual(0.4);
    const [a, b, c, d] = DECK.wispSunCos;
    expect(a).toBeGreaterThanOrEqual(DECK.bodySunCos[0]);
    expect(a).toBeLessThan(b);
    expect(b).toBeLessThanOrEqual(c);
    expect(c).toBeLessThan(d);
    expect(d).toBeLessThan(1);
  });

  it('lights them by the sun through the bank twice over and by the sky above', () => {
    expect(SKY).toContain(' * sunIn * sunIn) + zen * ');
    expect(DECK.wispLit).toBeGreaterThan(0);
    expect(DECK.wispSky).toBeGreaterThan(0);
  });
});
