// The seam (the lead's ruling of Dec 6, 2026, 1:46 PM MT): the scene's small lights read all round. A drop of rain has
// no one facing, and the mean of the cosine over every facing is one quarter whatever the direction a light stands in:
// so the round reading (`lightNearRound`, src/world/light/env.ts) is the same lights and the same fall with distance
// as `lightNear`, with no cosine, times 0.25, in one loop. Pinned here: the two share the fall's lines to the letter,
// and the round reading is the mean of `lightNear` over many facings.
import { describe, expect, it } from 'vitest';
import { ENV, ENV_PANO } from '../src/world/light/env';
import { NEAR } from '../src/world/light/settings';

type V3 = [number, number, number];
interface Lights { at: number[]; col: number[] } // uGlowAt (centre and radius, four floats a place) and uGlowCol (three)

const body = (glsl: string, head: string): string => {
  const from = glsl.indexOf(head);
  expect(from, head).toBeGreaterThan(-1);
  return glsl.slice(from, glsl.indexOf('\n}', from) + 2);
};
const FACED = 'vec3 lightNear(vec3 p, vec3 n){', ROUND = 'vec3 lightNearRound(vec3 p){';
const COSINE = ' * max(dot(n, safeNormalize(to)), 0.0);', QUARTER = ' * 0.25;';

// The two functions as the shader holds them, worked here in numbers. The text pins below tie each to its lines.
const fall = (lights: Lights, p: V3, i: number) => {
  const to: V3 = [lights.at[i * 4] - p[0], lights.at[i * 4 + 1] - p[1], lights.at[i * 4 + 2] - p[2]];
  const r = lights.at[i * 4 + 3];
  const d = Math.max(Math.hypot(...to), r);
  return { to, fall: (r * r) / Math.max(d * d, 1e-8) };
};
const lightNear = (lights: Lights, p: V3, n: V3): V3 => {
  const sum: V3 = [0, 0, 0];
  for (let i = 0; i < NEAR.count; i += 1) {
    const { to, fall: f } = fall(lights, p, i);
    const len = Math.hypot(...to), cos = len > 0 ? Math.max((n[0] * to[0] + n[1] * to[1] + n[2] * to[2]) / len, 0) : 0;
    for (let c = 0; c < 3; c += 1) sum[c] += lights.col[i * 3 + c] * f * cos;
  }
  return sum;
};
const lightNearRound = (lights: Lights, p: V3): V3 => {
  const sum: V3 = [0, 0, 0];
  for (let i = 0; i < NEAR.count; i += 1) {
    const { fall: f } = fall(lights, p, i);
    for (let c = 0; c < 3; c += 1) sum[c] += lights.col[i * 3 + c] * f * 0.25;
  }
  return sum;
};

/** Facings spread evenly on the sphere (the golden spiral). */
const facings = (count: number): V3[] => Array.from({ length: count }, (_, k) => {
  const y = 1 - (2 * (k + 0.5)) / count, ring = Math.sqrt(1 - y * y), turn = k * Math.PI * (3 - Math.sqrt(5));
  return [ring * Math.cos(turn), y, ring * Math.sin(turn)] as V3;
});
const none = (): Lights => ({ at: new Array(NEAR.count * 4).fill(0), col: new Array(NEAR.count * 3).fill(0) });
const write = (lights: Lights, i: number, centre: V3, radius: number, colour: V3): void => {
  lights.at.splice(i * 4, 4, ...centre, radius); lights.col.splice(i * 3, 3, ...colour);
};

describe('the seam: the small lights read all round', () => {
  it('stands once in each make of the light, after lightNear, and shares the fall\'s lines with it to the letter', () => {
    for (const glsl of [ENV, ENV_PANO]) {
      expect(glsl.split(ROUND).length - 1).toBe(1);
      expect(glsl.indexOf(ROUND)).toBeGreaterThan(glsl.indexOf(FACED));
      const faced = body(glsl, FACED), round = body(glsl, ROUND);
      expect(round).toContain(`sum += uGlowCol[i] * (r * r / max(d * d, 1e-8))${QUARTER}`);
      expect(faced).toContain(`sum += uGlowCol[i] * (r * r / max(d * d, 1e-8))${COSINE}`);
      // the round reading with the cosine put back and the facing named is lightNear, line for line: the fall cannot drift
      expect(round.replace(ROUND, FACED).replace(QUARTER, COSINE)).toBe(faced);
    }
  });

  it('is the mean of lightNear over many facings, to 1 in 100, at three places with two lights written', () => {
    const lights = none();
    write(lights, 0, [0.4, 2.6, -1.2], 0.9, [0.105, 0.0875, 0.14]); // a flash's heart in the cloud
    write(lights, 3, [-0.3, 0.05, 0.6], 0.03, [7.085, 2.143, 0.1]); // a small ball near the water
    const all = facings(400);
    expect(all.length).toBeGreaterThanOrEqual(200);
    for (const p of [[0, 1.2, 0], [1.5, 0.2, -0.8], [-0.31, 0.06, 0.62]] as V3[]) { // under the cloud, far to the side, beside the small ball
      const mean: V3 = [0, 0, 0];
      for (const n of all) { const one = lightNear(lights, p, n); for (let c = 0; c < 3; c += 1) mean[c] += one[c] / all.length; }
      const round = lightNearRound(lights, p);
      for (let c = 0; c < 3; c += 1) {
        expect(round[c]).toBeGreaterThan(0);
        expect(Math.abs(round[c] - mean[c]) / mean[c]).toBeLessThan(0.01);
      }
    }
  });

  it('gives nothing with no light written, and a light it stands inside counts from the ball\'s surface', () => {
    expect(lightNearRound(none(), [0.2, 0.4, -0.1])).toEqual([0, 0, 0]);
    const lights = none();
    write(lights, 1, [0, 1, 0], 0.5, [2, 3, 4]);
    expect(lightNearRound(lights, [0, 1, 0])).toEqual([0.5, 0.75, 1]); // at the centre: the colour at its surface, times one quarter
    const twice = lightNearRound(lights, [1, 1, 0]); // at twice the radius: a quarter of that
    for (let c = 0; c < 3; c += 1) expect(twice[c]).toBeCloseTo([0.125, 0.1875, 0.25][c], 12);
  });
});
