// The sky read over a span of height (skySpan, src/world/light/env.ts): what rough far water returns is the mean of
// the sky over the heights its faces turn the mirrored ray to. Found on the far water of Desktop 01: the far read
// sends 48 rows of water to one third of a degree of sky, so one band's end stood there as a tall block.
import { describe, expect, it } from 'vitest';
import { ENV, ENV_PANO } from '../src/world/light/env';
import { SPAN } from '../src/world/light/settings';
import { PANORAMA } from '../src/world/sky/constants';
import { farRead } from '../src/world/water/far';

// The bell the shader lays over the span: the weight of read i of n.
const bell = (i: number, n: number): number => { const o = ((i + 0.5) / n) * 2 - 1; return 1 - o * o; };

describe('the sky over a span of height, for the far read of the sea', () => {
  it('is one function of the per ray door, read from the blurred copy of the panorama', () => {
    expect(ENV.split('vec3 skySpan(vec3 d, float span){').length - 1).toBe(1);
    expect(ENV).toContain('uniform sampler2D uPanoSoft;');
    expect(ENV).toContain('textureLod(uPanoSoft, vec2(across, max(d.y + o * span, 0.0)), 0.0).rgb');
    expect(ENV_PANO).not.toContain('skySpan');
  });

  it('has a one read form of the same copy, at the ray, that never reads below the horizon', () => {
    expect(ENV.split('vec3 skySoft(vec3 d){').length - 1).toBe(1);
    expect(ENV).toContain('textureLod(uPanoSoft, vec2(safeAtan(d.x, d.z) * 0.15915494309 + 0.5, max(d.y, 0.0)), 0.0).rgb; }');
    expect(ENV_PANO).not.toContain('skySoft');
  });

  it('lays a bell over the span that is even about the mean ray and never reads below the horizon', () => {
    const w = Array.from({ length: SPAN.taps }, (_, i) => bell(i, SPAN.taps));
    for (let i = 0; i < SPAN.taps; i++) expect(w[i]).toBeCloseTo(w[SPAN.taps - 1 - i], 12);
    expect(Math.min(...w)).toBeGreaterThan(0);
    expect(w[(SPAN.taps - 1) / 2]).toBe(1);
  });

  it('leaves no gap between its reads where the span is 0.09 in the sine of the height', () => {
    const rows = (0.09 * 2 * PANORAMA.softHeight) / SPAN.taps; // rows of the blurred copy between two reads
    expect(rows).toBeLessThan(5);
  });

  it('is needed: the far read sends a stretch of far water to a third of a degree of sky', () => {
    // Desktop 01: the rows 22 to 70 px under the horizon at 2092 px of focal length; the waves not drawn there at a
    // mean square slope of 0.0009 beside the ripple (the value at which the read meets the sky 4.9 degrees up).
    const ups = [22, 34, 46, 58, 70].map((px) => { const th = px / 2092; return farRead([0, -th, -Math.sqrt(1 - th * th)], 0.0009, 1).up; });
    const spanDeg = ((Math.max(...ups) - Math.min(...ups)) * 180) / Math.PI;
    const viewDeg = ((70 - 22) / 2092) * (180 / Math.PI);
    expect(spanDeg).toBeLessThan(0.4);
    expect(viewDeg / spanDeg).toBeGreaterThan(3);
  });

  it.todo('browser: the far water of Desktop 01 holds no step over 10 in the sum of the channels across x 940 to 1010');
});
