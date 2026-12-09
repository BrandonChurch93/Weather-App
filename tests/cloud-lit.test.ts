// cloud-lit (kit/03-METHOD.md part 2): the half of the cloud toward the sun is at least 25% brighter than the half
// away from it at the look sample's moment. Asked of the model in plain numbers: rays from the eye of the look sample's
// desktop frame to the plane of the cloud's front, marched from there (the glass's own bending of the ray is not in the model).
import { describe, expect, it } from 'vitest';
import { VAPOUR as GLSL } from '../src/world/glass/vapour';
import { box, eye, lightOfTheMoment, model } from './cloud-shared';
import { VAPOUR as S } from '../src/world/vapour/settings';

const fl = (n: number) => (Number.isInteger(n) ? n.toFixed(1) : String(n));

const luma = (c: readonly number[]) => 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2];

describe('cloud-lit', () => {
  it('the model: the half toward the sun is at least 25% brighter than the half away, and the shade is bluer than the lit side', () => {
    const m = model(), L = lightOfTheMoment();
    const toward = Math.sign(L.sunDir[0]) || 1; // the sun's side of the screen
    const nx = 36, ny = 22;
    const sum = { near: [0, 0, 0, 0], far: [0, 0, 0, 0] };
    let stands = 0;
    for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) {
      const x = box.x0 + ((i + 0.5) / nx) * (box.x1 - box.x0), y = box.y0 + ((j + 0.5) / ny) * (box.y1 - box.y0);
      const d = [x - eye[0], y - eye[1], box.z1 - eye[2]], len = Math.hypot(d[0], d[1], d[2]);
      const c = m.march([x, y, box.z1], [d[0] / len, d[1] / len, d[2] / len], 24, 0.5, 0, L);
      const side = (x - m.middle[0]) * toward > 0 ? sum.near : sum.far;
      for (let k = 0; k < 4; k++) side[k] += c[k];
      if (c[3] > 0.1) stands++;
    }
    const cover = (sum.near[3] + sum.far[3]) / (nx * ny);
    // There is vapour. Ruling D92 has the body thin and seen through, so the floor of 0.10 is held on where the vapour
    // stands (the share of the box whose cover is over 0.1), not on the mean cover, which a seen-through body cannot
    // reach on a mass that stands on a fifth of the box. Both are printed.
    expect(stands / (nx * ny)).toBeGreaterThan(0.1);
    expect(cover).toBeLessThan(0.8); // and clear glass round it
    // The vapour's own brightness on each half: its light over its cover, so a fuller half is not a brighter one.
    const near = luma(sum.near) / sum.near[3], far = luma(sum.far) / sum.far[3];
    expect(near).toBeGreaterThan(1.25 * far);
    expect(sum.far[2] / sum.far[0]).toBeGreaterThan(sum.near[2] / sum.near[0]); // never one grey: warm toward the sun, bluer away
    console.log(`cloud-lit, the model: toward the sun ${(near / far).toFixed(2)} times the half away; mean cover ${cover.toFixed(3)}, cover over 0.1 on ${(100 * stands / (nx * ny)).toFixed(1)}% of the box; blue over red ${(sum.near[2] / sum.near[0]).toFixed(2)} toward, ${(sum.far[2] / sum.far[0]).toFixed(2)} away`);
  });
  it(`the sun is read only through light(): where light().sun is 0 the vapour's sun term is exactly 0 and the sky's fill stays`, () => {
    expect(GLSL).not.toMatch(/uSunCol|uSunDir|uZenithLight|uHorizonLight|uSeaUp/);
    expect(GLSL).toMatch(/Light Lt = light\(/);
    const m = model(), L = lightOfTheMoment();
    // A ray through the mass where it lies: low and left of the box's middle.
    const ro: [number, number, number] = [m.middle[0] - 0.4 * m.half[0], m.middle[1] - 0.5 * m.half[1], box.z1], rd: [number, number, number] = [0, 0, -1];
    const lit = m.march(ro, rd, 24, 0.5, 0, L);
    const covered = m.march(ro, rd, 24, 0.5, 0, { ...L, sun: [0, 0, 0] });
    const dark = m.march(ro, rd, 24, 0.5, 0, { ...L, sun: [0, 0, 0], zenith: [0, 0, 0], horizon: [0, 0, 0], seaUp: [0, 0, 0] });
    expect(lit[3]).toBeGreaterThan(0.05); // the ray meets vapour
    expect(dark.slice(0, 3)).toEqual([0, 0, 0]); // no light of the vapour's own: with no sun and no sky it is black
    expect(covered[2]).toBeGreaterThan(0); // the fill stays
    expect(covered[0]).toBeLessThan(lit[0]);
    expect(covered[3]).toBe(lit[3]); // the cover does not change with the light
    // The sun's term alone is the difference, and it scales with light().sun exactly: half the sun, half the term.
    const half = m.march(ro, rd, 24, 0.5, 0, { ...L, sun: [L.sun[0] / 2, L.sun[1] / 2, L.sun[2] / 2] });
    expect(half[0] - covered[0]).toBeCloseTo((lit[0] - covered[0]) / 2, 9);
  });
  it('the mounds have a side of their own: the carried read\'s rise toward the light is shade, its fall that much less (the lead\'s ruling of 12:45 PM MT, Dec 8, 2026)', () => {
    // The text: ONE function is the carried read, the march reads it twice (here, and slopeShadeM toward the light), and
    // the shade's depth takes the slope with the fold; never under 0.
    expect(GLSL.split('vCarried(').length - 1).toBe(3);
    expect(GLSL).toContain(`vSlope += (1.0 - abs(2.0 * fk - 1.0)) * (vCarried(qc + vSunWay * (${fl(S.slopeShadeM)} * uVMassR.x / ${fl(S.massRefM)})).r - c.r);`);
    expect(GLSL).toContain(`float tau = max(tau6 * sigma * fk.w + ${fl(S.foldShade)} * fold + lit.z * slope, 0.0);`); // the strength is the kind's (below)
    expect(GLSL).toContain(`vec3 vLitK(){ return uVOwn > 0.5 ? uVLit : vec3(${fl(S.lightFront)}, 0.0, ${fl(S.slopeShade)}); }`);
    // The glass's body alone: in a body free of glass the read is not compiled (fog's bank read worse by it: the look of 1:51 PM), so the free bodies stand as they stood and pay nothing.
    expect(GLSL).toMatch(/#ifndef VAPOUR_FREE\n    vSlope \+= [^\n]*\n    #endif\n/);
    expect(GLSL).toContain('vSunWay = ln;');
    expect(S.slopeShade).toBe(8); expect(S.slopeShadeM).toBe(0.03);
    // The model sees the setting: the same rays with the slope's shade and with none.
    const L = lightOfTheMoment(); const nx = 36, ny = 22;
    const grid = (): number[] => { const m = model(), out: number[] = [];
      for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) {
        const x = box.x0 + ((i + 0.5) / nx) * (box.x1 - box.x0), y = box.y0 + ((j + 0.5) / ny) * (box.y1 - box.y0);
        const d = [x - eye[0], y - eye[1], box.z1 - eye[2]], len = Math.hypot(d[0], d[1], d[2]);
        const c = m.march([x, y, box.z1], [d[0] / len, d[1] / len, d[2] / len], 24, 0.5, 0, L);
        out.push(c[3] > 0.3 ? luma(c) / c[3] : NaN, c[3]);
      }
      return out; };
    const w = S as { slopeShade: number }; const kept = S.slopeShade;
    const withIt = grid(); w.slopeShade = 0; let without: number[]; try { without = grid(); } finally { w.slopeShade = kept; }
    let n = 0, up = 0, down = 0, sumA = 0, sumB = 0, sqA = 0, sqB = 0;
    for (let k = 0; k < withIt.length; k += 2) {
      expect(withIt[k + 1]).toBe(without[k + 1]); // the cover is the body's: the shade moves none of it
      if (Number.isNaN(withIt[k])) continue;
      n++; const a = withIt[k], b = without[k]; sumA += a; sumB += b; sqA += a * a; sqB += b * b;
      if (a > b * 1.02) up++; if (a < b * 0.98) down++;
    }
    const meanA = sumA / n, meanB = sumB / n, relA = Math.sqrt(sqA / n - meanA * meanA) / meanA, relB = Math.sqrt(sqB / n - meanB * meanB) / meanB;
    console.log(`cloud-lit, the slope's shade on the model: ${n} rays on the body; brighter by over 2% on ${up}, darker on ${down}; mean ${meanB.toFixed(4)} to ${meanA.toFixed(4)}; relief (spread over mean) ${relB.toFixed(3)} to ${relA.toFixed(3)}`);
    expect(n).toBeGreaterThan(100);
    expect(up).toBeGreaterThan(0.1 * n); expect(down).toBeGreaterThan(0.1 * n); // both ways: a lit side and a shaded side, not a dimming
    expect(Math.abs(meanA / meanB - 1)).toBeLessThan(0.1); // no gain on the whole body
    expect(relA).toBeGreaterThan(relB);
  });
  it.todo('drawn: the same count on the app\'s still, the cloud\'s box split at the mass\'s middle (waits for a test that draws on a graphics card)');
  it.todo('cloud-inside-light: at a lightning event the mean brightness inside the shell rises by at least 50% (waits for the lightning sources of light(), METHOD part 6: light() carries none yet)');
});
