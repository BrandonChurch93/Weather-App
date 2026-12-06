// The stair-steps under the plates (WATER.plateMark): the mark of a plate's tight image between four texels of
// the mirror's depth. Worked by numbers alone, no drawing.
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { WATER } from '../src/world/water/settings';
import { plateMark } from '../src/world/water/plateMark';

type Four = readonly [number, number, number, number];
const ALL_PLATE: Four = [1, 1, 1, 1];
const ALL_BODY: Four = [0, 0, 0, 0];
// A body's edge standing upright between the texels: the left pair a plate's glass, the right pair a body.
const EDGE: Four = [1, 0, 1, 0];
const PLACES = [0, 0.1, 0.25, 0.5, 0.75, 0.9, 1];
const STEPS = 200;
// The most of a body's colour the plate's image may carry at any place across the edge: the image's share times
// the body's weight in the colour read there.
const BLEED_MOST = 0.15;
const NEAR = 1e-12;

describe('the mark of a plate\'s tight image', () => {
  it('a read wholly on the plate marks all of the image, as before', () => {
    for (const fx of PLACES) for (const fy of PLACES) expect(plateMark(ALL_PLATE, fx, fy)).toBeCloseTo(1, 12);
  });
  it('a read wholly on a body marks none of it, as before', () => {
    for (const fx of PLACES) for (const fy of PLACES) expect(plateMark(ALL_BODY, fx, fy)).toBe(0);
  });
  it('a read on a texel\'s own middle takes that texel\'s mark alone, as before', () => {
    expect(plateMark(EDGE, 0, 0.5)).toBeCloseTo(1, 12);
    expect(plateMark(EDGE, 1, 0.5)).toBe(0);
    expect(plateMark([0, 0, 0, 1], 1, 1)).toBeCloseTo(1, 12);
    expect(plateMark([1, 1, 1, 0], 1, 1)).toBe(0);
  });
  it('a read with half or more of its weight on a body marks none of the plate\'s image', () => {
    expect(WATER.plateMark[0]).toBeGreaterThanOrEqual(0.5);
    expect(WATER.plateMark[1]).toBeGreaterThan(WATER.plateMark[0]);
    expect(WATER.plateMark[1]).toBeLessThanOrEqual(1);
    for (let i = 0; i <= STEPS; i++) {
      const fx = 0.5 + 0.5 * i / STEPS;
      for (const fy of PLACES) expect(plateMark(EDGE, fx, fy)).toBe(0);
    }
  });
  it('a body\'s edge does not bleed: across the edge the image never carries more than a named share of the body', () => {
    for (let i = 0; i <= STEPS; i++) {
      const fx = i / STEPS;
      expect(plateMark(EDGE, fx, 0.5) * fx).toBeLessThan(BLEED_MOST);
    }
  });
  it('across the edge the mark only falls, with no step of a whole texel', () => {
    let before = 1;
    for (let i = 0; i <= STEPS; i++) {
      const mark = plateMark(EDGE, i / STEPS, 0.5);
      expect(mark).toBeLessThanOrEqual(before + NEAR);
      expect(before - mark).toBeLessThan(4 / STEPS);
      before = mark;
    }
  });
  it('the water\'s shader works the same sum: four weighted marks, tightened once, and no least of four', () => {
    const src = readFileSync(new URL('../src/world/water/shaders.ts', import.meta.url), 'utf8');
    expect(src).toContain('vec2 mf = fract((muv + mo) * msize - 0.5);');
    expect(src).toContain('vec2 mw = mix(1.0 - mf, mf, vec2(float(k & 1), float(k >> 1)));');
    expect(src).toContain('plate += mw.x * mw.y * inDisc');
    expect(src).toContain('plate = smoothstep(${WATER.plateMark[0].toFixed(4)}, ${WATER.plateMark[1].toFixed(4)}, plate);');
    expect(src).not.toContain('plate = min(plate,');
  });
});
