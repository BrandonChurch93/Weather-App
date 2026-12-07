// The seam (the lead's grant of Dec 6, 2026, 4:52 PM MT): the scene's small lights read ONCE for the vapour. A place
// in a cloud has no face and is shaded by the body between it and the light, so the march needs three things of the
// small lights: the lights whole (no cosine), the way they come from, and how far off they stand. `lightNearWay`
// (src/world/light/env.ts) gives the three in one loop; before it the vapour took eight reads of `light()` to find
// them, at 68 to 71 % over thunderstorm's own draw. Pinned here: the function stands once in each make of the light,
// after the two it joins, with the fall's lines to the letter; the two before it are as they were; and its numbers.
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
const FACED = 'vec3 lightNear(vec3 p, vec3 n){', ROUND = 'vec3 lightNearRound(vec3 p){', WAY = 'vec3 lightNearWay(vec3 p, out vec3 way, out float far){';

// The function as the shader holds it, worked here in numbers. The text pins below tie it to its lines.
const lightNearWay = (lights: Lights, p: V3): { sum: V3; way: V3; far: number } => {
  const sum: V3 = [0, 0, 0], dir: V3 = [0, 0, 0]; let inv = 0, all = 0;
  for (let i = 0; i < NEAR.count; i += 1) {
    const to: V3 = [lights.at[i * 4] - p[0], lights.at[i * 4 + 1] - p[1], lights.at[i * 4 + 2] - p[2]];
    const r = lights.at[i * 4 + 3], len = Math.hypot(...to), d = Math.max(len, r), fall = (r * r) / Math.max(d * d, 1e-8);
    const one: V3 = [lights.col[i * 3] * fall, lights.col[i * 3 + 1] * fall, lights.col[i * 3 + 2] * fall], k = one[0] + one[1] + one[2];
    const unit: V3 = len > 1e-9 ? [to[0] / len, to[1] / len, to[2] / len] : [0, 1, 0]; // safeNormalize
    for (let c = 0; c < 3; c += 1) { sum[c] += one[c]; dir[c] += unit[c] * k; }
    inv += k / Math.max(len, 1e-6); all += k;
  }
  const dl = Math.hypot(...dir);
  return { sum, way: dl > 1e-9 ? [dir[0] / dl, dir[1] / dl, dir[2] / dl] : [0, 1, 0], far: all / Math.max(inv, 1e-9) };
};
const lightNearRound = (lights: Lights, p: V3): V3 => {
  const sum: V3 = [0, 0, 0];
  for (let i = 0; i < NEAR.count; i += 1) {
    const to: V3 = [lights.at[i * 4] - p[0], lights.at[i * 4 + 1] - p[1], lights.at[i * 4 + 2] - p[2]];
    const r = lights.at[i * 4 + 3], d = Math.max(Math.hypot(...to), r);
    for (let c = 0; c < 3; c += 1) sum[c] += lights.col[i * 3 + c] * ((r * r) / Math.max(d * d, 1e-8)) * 0.25;
  }
  return sum;
};
const none = (): Lights => ({ at: new Array(NEAR.count * 4).fill(0), col: new Array(NEAR.count * 3).fill(0) });
const write = (lights: Lights, i: number, centre: V3, radius: number, colour: V3): void => {
  lights.at.splice(i * 4, 4, ...centre, radius); lights.col.splice(i * 3, 3, ...colour);
};

describe('the seam: the small lights read once for the vapour', () => {
  it('stands once in each make of the light, after the two it joins, with the fall\'s lines to the letter', () => {
    for (const glsl of [ENV, ENV_PANO]) {
      expect(glsl.split(WAY).length - 1).toBe(1);
      expect(glsl.indexOf(WAY)).toBeGreaterThan(glsl.indexOf(ROUND));
      expect(glsl.indexOf(ROUND)).toBeGreaterThan(glsl.indexOf(FACED));
      const way = body(glsl, WAY), round = body(glsl, ROUND);
      // the same three lines of the fall as the round reading holds, in the same order
      for (const line of ['    vec3 to = uGlowAt[i].xyz - p;\n    float r = uGlowAt[i].w;\n    float d = max(length(to), r);\n']) { expect(round).toContain(line); expect(way).toContain(line); }
      expect(way).toContain('vec3 one = uGlowCol[i] * (r * r / max(d * d, 1e-8));');
      expect(round).toContain('sum += uGlowCol[i] * (r * r / max(d * d, 1e-8)) * 0.25;');
      expect(way.split('for(int i = 0;').length - 1).toBe(1); // one loop
      // the way and how far, each light by its strength at the place; how far by one over the distance, turned back
      for (const line of ['float k = one.r + one.g + one.b;', 'dir += safeNormalize(to) * k;', 'inv += k / max(length(to), 1e-6);', 'way = safeNormalize(dir);', 'far = all / max(inv, 1e-9);']) expect(way).toContain(line);
      expect(way).not.toMatch(/max\(dot\(/); // no cosine: a place in vapour has no face
      expect(way).not.toMatch(/\bpow\(|\bnormalize\(|\basin\(|\bacos\(|\batan\(/); // guarded maths only
    }
  });

  it('leaves the two functions before it as they were', () => {
    for (const glsl of [ENV, ENV_PANO]) {
      expect(body(glsl, FACED)).toBe(`${FACED}
  vec3 sum = vec3(0.0);
  for(int i = 0; i < ${NEAR.count}; i++){
    vec3 to = uGlowAt[i].xyz - p;
    float r = uGlowAt[i].w;
    float d = max(length(to), r);
    sum += uGlowCol[i] * (r * r / max(d * d, 1e-8)) * max(dot(n, safeNormalize(to)), 0.0);
  }
  return sum;
}`);
      expect(body(glsl, ROUND)).toBe(`${ROUND}
  vec3 sum = vec3(0.0);
  for(int i = 0; i < ${NEAR.count}; i++){
    vec3 to = uGlowAt[i].xyz - p;
    float r = uGlowAt[i].w;
    float d = max(length(to), r);
    sum += uGlowCol[i] * (r * r / max(d * d, 1e-8)) * 0.25;
  }
  return sum;
}`);
    }
  });

  it('gives the lights whole: four times the round reading, at three places with two lights written', () => {
    const lights = none();
    write(lights, 0, [0.4, 2.6, -1.2], 0.9, [0.2, 0.3, 0.5]); // a wide dim ball in the cloud
    write(lights, 3, [-0.3, 0.05, 0.6], 0.03, [7.085, 2.143, 0.1]); // a small ball near the water
    for (const p of [[0, 1.2, 0], [1.5, 0.2, -0.8], [-0.31, 0.06, 0.62]] as V3[]) {
      const { sum } = lightNearWay(lights, p), round = lightNearRound(lights, p);
      for (let c = 0; c < 3; c += 1) { expect(sum[c]).toBeGreaterThan(0); expect(sum[c]).toBeCloseTo(4 * round[c], 12); }
    }
  });

  it('for one light: the way is the unit way to it and far its distance to the centre, nothing at its heart', () => {
    const lights = none();
    write(lights, 2, [1, 2, -2], 0.5, [2, 3, 4]);
    const out = lightNearWay(lights, [0, 0, 0]); // 3 metres off: six radii
    expect(out.far).toBeCloseTo(3, 12);
    for (let c = 0; c < 3; c += 1) { expect(out.way[c]).toBeCloseTo([1 / 3, 2 / 3, -2 / 3][c], 12); expect(out.sum[c]).toBeCloseTo([2, 3, 4][c] / 36, 12); }
    const inside = lightNearWay(lights, [1.1, 2, -2]); // inside the ball: the colour at its surface, the true distance
    expect(inside.sum).toEqual([2, 3, 4]); expect(inside.far).toBeCloseTo(0.1, 12);
    const heart = lightNearWay(lights, [1, 2, -2]);
    expect(heart.sum).toEqual([2, 3, 4]); expect(heart.far).toBeCloseTo(0, 5);
  });

  it('for two lights: each counts by its own strength at the place, and the nearer tells most of how far', () => {
    const lights = none();
    write(lights, 0, [2, 0, 0], 0.5, [1, 1, 1]); write(lights, 5, [0, 4, 0], 0.5, [1, 1, 1]);
    const out = lightNearWay(lights, [0, 0, 0]); // strengths 3/16 and 3/64: four to one
    expect(out.far).toBeCloseTo(5 / (4 / 2 + 1 / 4), 12); // the nearer tells more than its strength alone: 2.22, not 2.4
    const l = Math.hypot(4, 1);
    expect(out.way[0]).toBeCloseTo(4 / l, 12); expect(out.way[1]).toBeCloseTo(1 / l, 12); expect(out.way[2]).toBeCloseTo(0, 12);
    // a light a thousand times stronger takes the way and the distance to itself
    write(lights, 5, [0, 4, 0], 0.5, [4000, 4000, 4000]);
    const strong = lightNearWay(lights, [0, 0, 0]);
    expect(strong.far).toBeGreaterThan(3.99); expect(strong.way[1]).toBeGreaterThan(0.999);
  });

  it('gives nothing with no light written', () => {
    const out = lightNearWay(none(), [0.2, 0.4, -0.1]);
    expect(out.sum).toEqual([0, 0, 0]); expect(out.far).toBe(0);
  });
});
