// The large cloud's seam by what stands behind a lobe (GLASS.seamBehindCloud, GLASS.seamBehindSoft): a front lobe's
// edge before a lobe behind it is a seam and shows the mass, not the free outline's wall of bare sky; and a lobe
// behind counts softly from its own outline inward, so the measure cuts no hard piece.
// Held on the shader's text and on the numbers.
import { describe, expect, it } from 'vitest';
import { GLASS } from '../src/world/glass/settings';
import { glassFrag } from '../src/world/glass/shaders';

const glsl = (v: number) => (Number.isInteger(v) ? v.toFixed(1) : String(v));

describe('the large cloud\'s seam by the body behind a lobe', () => {
  it('is on, and soft over a part of a join\'s roundness', () => {
    expect(GLASS.seamBehindCloud).toBe(1);
    expect(GLASS.seamBehindSoft).toBeGreaterThan(0); // 0 would be the hard step again
    expect(GLASS.seamBehindSoft).toBeLessThanOrEqual(2);
    expect(GLASS.seamBehindM[1]).toBeGreaterThan(GLASS.seamBehindM[0]);
  });

  it('counts a lobe behind by how far inside its own outline the ray passes, and leaves the point\'s own lobe whole', () => {
    const src = glassFrag(0, true);
    expect(src).toContain('float bodyBehind = behindLobes(Wp, V);');
    expect(src).toContain(`bodyBehind *= ${glsl(GLASS.seamBehindCloud)};`);
    const from = src.indexOf('float behindLobes(vec3 p, vec3 V){'), body = src.slice(from, src.indexOf('return far - own / max(ws, 1e-6);', from));
    expect(from).toBeGreaterThan(0);
    expect(body).toContain('float out_ = step(0.0, h) * (tc + sqrt(max(h, 0.0)));');
    expect(body).toContain(`far = max(far, out_ * smoothstep(0.0, uLobeK * ${glsl(GLASS.seamBehindSoft)}, uLobe[i].w - sqrt(max(dot(c, c) - tc * tc, 0.0))));`);
    expect(body).not.toContain('far = max(far, out_);');
    expect(body).toContain('ws += wt; own += wt * out_;'); // the own lobe's way out is the whole one
  });
});
