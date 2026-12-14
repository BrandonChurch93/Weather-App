// cloud-cover (orders of 5:14 and 5:59 AM, Dec 6): a full body passes nothing from behind. The march stops when less
// than stopLight of the light comes through, and what was left then passed everywhere: the rain's threads and the bow
// were seen through the fullest body. The cover is counted from the stop: nothing passes a body the march stopped in,
// all passes clear glass, graded between with no step. Asked of the model in plain numbers (the shader's lines are
// held to the model's by their text), at the look sample's moment, on rays from the eye of the look sample's desktop
// frame as cloud-curl takes them.
import { describe, expect, it } from 'vitest';
import { VAPOUR as GLSL } from '../src/world/glass/vapour';
import { VAPOUR } from '../src/world/vapour/settings';
import { box, eye, lightOfTheMoment, model } from './cloud-shared';

const f = (n: number) => (Number.isInteger(n) ? n.toFixed(1) : String(n));

describe('cloud-cover', () => {
  it('the shader: the cover is counted from the stop the march makes', () => {
    expect(VAPOUR.stopLight).toBeGreaterThan(0);
    expect(GLSL).toContain(`if(t > tOut || T < ${f(VAPOUR.stopLight)}) break;`);
    expect(GLSL).toContain(`float Tc = max(T - ${f(VAPOUR.stopLight)}, 0.0) / ${f(1 - VAPOUR.stopLight)};`);
    // Restated Dec 14, 2026 (lab): the text now holds the answer at a kept body's tone over the cover, so the line that gives the cover
    // is its own and the answer's fourth is that cover; before, one line read `return vec4(col, 1.0 - Tc);`. The cover is the same number.
    expect(GLSL).toContain('float cover = 1.0 - Tc;');
    // Restated again Dec 14, 2026 (lab, the lead's D1834): the kept tone is now a dimming of the answer, not a mix toward a flat tone.
    expect(GLSL).toMatch(/return vec4\(col \* mix\([^;]*, cover\);/);
    expect(GLSL).not.toContain('float cover = 1.0 - T;'); expect(GLSL).not.toContain('return vec4(col, 1.0 - T);');
  });

  it('the model: a body the march stopped in passes nothing, clear glass passes all, and the grade between has no step', () => {
    const m = model(), L = lightOfTheMoment();
    const ray = (x: number, y: number) => {
      const d = [x - eye[0], y - eye[1], m.middle[2] - eye[2]], len = Math.hypot(d[0], d[1], d[2]);
      const t = (box.z1 - eye[2]) / d[2];
      return m.march([eye[0] + d[0] * t, eye[1] + d[1] * t, box.z1], [d[0] / len, d[1] / len, d[2] / len], 48, 0.5, 0, L);
    };
    const nx = 40, ny = 24; let full = 0, part = 0, clear = 0, leak = 0; const covers: number[] = [];
    for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) {
      const c = ray(m.middle[0] + (((i + 0.5) / nx) * 2 - 1) * m.half[0], m.middle[1] + (((j + 0.5) / ny) * 2 - 1) * m.half[1])[3];
      expect(c).toBeGreaterThanOrEqual(0); expect(c).toBeLessThanOrEqual(1);
      covers.push(c);
      if (c === 1) full++; else if (c === 0) clear++; else part++;
      if (c > 1 - VAPOUR.stopLight && c < 1) leak++; // the band the old count could never leave: full bodies stood in it
    }
    const n = nx * ny;
    console.log(`cloud-cover: of ${n} rays on the mass's box ${full} are covered whole (cover 1 exactly), ${part} in part, ${clear} clear; ${leak} between ${(1 - VAPOUR.stopLight).toFixed(2)} and 1`);
    expect(full / n).toBeGreaterThan(0.15); // the full body is a large part of the mass, and every ray of it is closed (restated Dec 11 by the lead's order of 1:13 PM MT: 0.25 before; the body's head, thin smoke, gives 0.1896)
    // No step at the stop: the covers just under 1 are as many as the grade gives, not a heap left at 1 - stopLight.
    const justUnder = covers.filter((c) => c > 1 - 2 * VAPOUR.stopLight && c <= 1 - VAPOUR.stopLight).length;
    expect(leak).toBeLessThanOrEqual(justUnder + 0.02 * n);
    // Clear glass: a ray well above the mass meets no vapour and passes everything.
    expect(ray(m.middle[0] + 0.95 * m.half[0], m.middle[1] + 1.6 * m.half[1])[3]).toBe(0);
  });
});
