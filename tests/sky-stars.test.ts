// The dome's small stars (STARS): the sky's own, in the sharp sky only, 0 by day, in no mirror. A stand-in field
// until the catalogue is in the build, and named as one.
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { SKY } from '../src/world/sky/shaders';
import { NIGHT, STAND_IN_NOTES, STARS } from '../src/world/sky/constants';
import { nightShare } from '../src/world/sky/air';
import { sunInStage } from '../src/world/light/bodies';
import { SHOWCASE_PLACE } from '../src/world/light/settings';
import showcase from '../config/showcase.json';

const read = (path: string): string => readFileSync(new URL(path, import.meta.url), 'utf8');

describe('the dome\'s small stars', () => {
  it('are added in one place, by the night\'s share and by the caller\'s own word', () => {
    expect(SKY.split('skyStars(up)').length - 1).toBe(1);
    expect(SKY).toContain('float night = skyNightShare() * stars;');
    const at = SKY.indexOf('float night = skyNightShare() * stars;');
    const add = SKY.slice(at, SKY.indexOf('return col;', at));
    expect(add).toMatch(/if\(night > 0\.0 && d\.y > 0\.0\)\{\s*col \+= night \* skyStars\(up\)/);
  });

  it('are 0 by day: the night\'s share is nothing at every sun height over the end of civil twilight', () => {
    for (let alt = 90; alt >= -5.9; alt -= 0.1) expect(nightShare(alt)).toBe(0);
    expect(NIGHT.from).toBeCloseTo(Math.sin((-6 * Math.PI) / 180), 3);
    // Every kind whose own hour is day draws none.
    const kinds = showcase.kinds as unknown as Record<string, { testTime: string; headingDeg: number }>;
    let day = 0;
    for (const kind of Object.values(kinds)) {
      const sun = sunInStage(Date.parse(kind.testTime), SHOWCASE_PLACE, kind.headingDeg);
      if (sun.altitudeDeg > -6) { day += 1; expect(nightShare(sun.altitudeDeg)).toBe(0); }
    }
    expect(day).toBeGreaterThan(10);
  });

  it('stand in the sharp sky only: every mirror and every blurred copy asks for none', () => {
    expect(SKY).toContain('vec3 skyBlend(vec3 d, float soft){ return skyBlendWith(d, soft, 0.0); }');
    expect(SKY).toContain('vec3 skyColor(vec3 d){ return skyBlend(d, 0.0); }');
    // The sharp sky is the one blend with the stars in it; the soft shade behind the type is its one more line (tests/sky-shade.test.ts).
    expect(SKY).toContain('vec3 skySharp(vec3 d){\n  vec3 col = skyBlendWith(d, 0.0, 1.0);');
    expect(SKY.split('skyBlendWith(').length - 1).toBe(3);
    // What the sea and the glass mirror is never the sharp sky with its stars.
    for (const file of ['../src/world/water/seaShort.ts', '../src/world/light/env.ts']) expect(read(file)).not.toContain('skySharp');
    // The far draw alone shows them (the lead's order of 5:59 AM MT, Dec 6): one read, above the horizon.
    const far = read('../src/world/water/shaders.ts');
    expect(far.split('skySharp(').length - 1).toBe(1);
    expect(far).toContain('if(d.y >= 0.0){ col = skySharp(d); }');
  });

  it('are hidden by the sky\'s cloud as the night\'s ground is, and by the haze over a clear night\'s on the sight line', () => {
    expect(SKY).toMatch(/skyStars\(up\) \* \(1\.0 - body\.a \* uNightCloud\.x\) \* exp\(-max\(uHaze - vec3\([0-9.e, -]+\), vec3\(0\.0\)\) \* skyHazeMass\(up\.y\)\);/);
  });

  it('are small squares at seeded places, one to a cell, their light round inside, with no clock and no chance in them', () => {
    const at = SKY.indexOf('vec3 skyStars(vec3 up){');
    const body = SKY.slice(at, SKY.indexOf('vec3 skyBlendWith(', at));
    // The square's half side bounds the star; the light inside falls round from its centre and is 0 at that half side.
    expect(body).toContain('float m = length(off);');
    expect(body).toMatch(/float seen = 1\.0 - smoothstep\(half_ \* [0-9.e-]+, half_, m\);/);
    expect(body).toContain('float halo = max(1.0 - m / reach, 0.0);');
    expect(body).not.toMatch(/gl_PointSize|gl_PointCoord/);
    expect(body).toContain(`${showcase.seed >>> 0}u`);
    expect(body).not.toMatch(/uLoop|uTime|uBars/);
    for (const bare of [/[^e]pow\(/, /[^e]normalize\(/, /[^e]atan\(/]) expect(body).not.toMatch(bare);
  });

  it('carry the approved Clear Night\'s count, and are named as a stand-in', () => {
    // The stars over the light that stood 6 display levels over the sky in the look, a square degree: the picture's
    // left holds 0.84 to 1.02 of them.
    const seen = STARS.perSqDeg * Math.pow(0.0005 / STARS.least, -STARS.slope);
    expect(seen).toBeGreaterThan(0.8);
    expect(seen).toBeLessThan(1.6);
    expect(STARS.perSqDeg).toBeGreaterThanOrEqual(seen);
    // The halo is a share of the star's own light and reaches past its square, inside its own cell.
    expect(STARS.halo.share).toBeGreaterThan(0);
    expect(STARS.halo.share).toBeLessThan(0.5);
    const cellDeg = 1 / Math.sqrt(STARS.perSqDeg);
    expect((STARS.sideDeg[1] / 2) * STARS.halo.times).toBeLessThan(0.45 * cellDeg);
    expect(STARS.least).toBeLessThan(STARS.most);
    expect(STARS.sideDeg[0]).toBeLessThanOrEqual(STARS.sideDeg[1]);
    expect(STAND_IN_NOTES.some((note) => note.startsWith('stars:'))).toBe(true);
  });
});
