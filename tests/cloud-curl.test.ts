// cloud-curl (orders of 3:13 and 4:26 AM, Dec 6): the eye of a curl is shade, not a hole, and there are a few on the
// mass, not one in every curl. THE COUNT (ruling of 1:55 PM, Dec 6: a turn round a point draws rings and the picture
// has none; the middle eye goes out as the third went): the floor of the count is 1 where it was 2, by that ruling
// alone. THE EYE GONE (the lead's ruling of 4:41 AM MT, Dec 7: "the ring and the curl's eye gone"): the floor of the
// count is 0 where it was 1, by that ruling alone; no eye stands in the settings, so the third test names the last
// eye that stood for the length of its own run, and the law "shade, not a hole" stays asked of the model for the
// day an eye is named again. Every other line of this file stands as it was. Asked of the model in plain numbers (the shader's lines are held to the model's
// by their text), at the look sample's moment, on rays from the eye of the look sample's desktop frame as cloud-lit
// takes them.
import { describe, expect, it } from 'vitest';
import { VAPOUR as GLSL } from '../src/world/glass/vapour';
import { VAPOUR } from '../src/world/vapour/settings';
import { box, eye, lightOfTheMoment, model } from './cloud-shared';

const luma = (c: readonly number[]) => 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2];
const f = (n: number) => (Number.isInteger(n) ? n.toFixed(1) : String(n));

describe('cloud-curl', () => {
  it('the shader: the eye dims the light and does not thin the body', () => {
    expect(VAPOUR.windTurns).toBeGreaterThan(0);
    expect(GLSL).toContain(`L *= 1.0 - ${f(VAPOUR.windEye)} * eyeS;`);
    expect(GLSL).toMatch(/float dn = vapourDensityL\(pl\);[^\n]*eyeS = vEyeAt;/);
    expect(GLSL).toContain('vec3 pw = vWind(pl); vEyeAt = vWEye;');
    expect(GLSL).toContain('return vWall(dWall) * dn;'); // the density is not asked for the eye
    for (const e of VAPOUR.windEyes) expect(GLSL).toContain(`vec2(${f(e[0])}, ${f(e[1])}) * uVMassR.xy) / cm;`); // each eye stands by the mass's own bounds
  });

  it('the model: none to three eyes (rulings of 1:55 PM, Dec 6 and 4:41 AM, Dec 7), each at its own place on the mass, and no eye on most of the mass', () => {
    const m = model();
    expect(VAPOUR.windEyes.length).toBeGreaterThanOrEqual(0);
    expect(VAPOUR.windEyes.length).toBeLessThanOrEqual(3);
    for (const e of VAPOUR.windEyes) {
      expect(Math.abs(e[0])).toBeLessThan(1); expect(Math.abs(e[1])).toBeLessThan(1); // on the mass
      expect(m.curlEye([m.middle[0] + e[0] * m.half[0], m.middle[1] + e[1] * m.half[1], m.middle[2]])).toBeCloseTo(e[2], 6);
    }
    const nx = 120, ny = 80; let none = 0;
    for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) {
      if (m.curlEye([m.middle[0] + (((i + 0.5) / nx) * 2 - 1) * m.half[0], m.middle[1] + (((j + 0.5) / ny) * 2 - 1) * m.half[1], m.middle[2]]) < 0.02) none++;
    }
    console.log(`cloud-curl: ${VAPOUR.windEyes.length} eyes; no eye on ${((100 * none) / (nx * ny)).toFixed(1)} % of the mass's box`);
    expect(none / (nx * ny)).toBeGreaterThan(0.8);
  });

  it('the model: the light dips at the deepest eye, the cover does not', () => {
    const m = model(), L = lightOfTheMoment(), cm = VAPOUR.windM * m.half[0];
    const ray = (x: number, y: number) => {
      const d = [x - eye[0], y - eye[1], m.middle[2] - eye[2]], len = Math.hypot(d[0], d[1], d[2]);
      const t = (box.z1 - eye[2]) / d[2]; // from the plane of the cloud's front, toward the place on the mass's middle plane
      return m.march([eye[0] + d[0] * t, eye[1] + d[1] * t, box.z1], [d[0] / len, d[1] / len, d[2] / len], 48, 0.5, 0, L);
    };
    const eyes = VAPOUR.windEyes as (readonly number[])[], own = eyes.length === 0;
    if (own) eyes.push([-0.18, -0.48, 1.0, 1, 1.3]); // no eye stands: the last that stood, for this test alone
    try {
    const e = [...VAPOUR.windEyes].sort((a, b) => b[2] - a[2])[0];
    const ex = m.middle[0] + e[0] * m.half[0], ey = m.middle[1] + e[1] * m.half[1];
    const at = ray(ex, ey);
    expect(at[3]).toBeGreaterThan(0.5); // the eye stands on vapour
    const r = 2.5 * VAPOUR.windEyeR * cm; let round = 0, cover = 0, n = 0;
    for (let k = 0; k < 8; k++) { const c = ray(ex + r * Math.cos((k * Math.PI) / 4), ey + r * Math.sin((k * Math.PI) / 4)); if (c[3] > 0.5) { round += luma(c); cover += c[3]; n++; } }
    expect(n).toBeGreaterThanOrEqual(4);
    const dip = luma(at) / (round / n);
    console.log(`cloud-curl: the deepest eye's light ${luma(at).toFixed(3)} against ${(round / n).toFixed(3)} round it (${dip.toFixed(2)} of it), cover ${at[3].toFixed(2)} against ${(cover / n).toFixed(2)}`);
    expect(dip).toBeLessThan(1 - 0.5 * VAPOUR.windEye * e[2]); // the dip: at least half the eye's own depth is seen
    expect(at[3]).toBeGreaterThan(0.9 * (cover / n)); // shade, not a hole: the body is as closed at the eye as round it
    } finally { if (own) eyes.pop(); }
  });
});
