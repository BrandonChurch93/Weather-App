import { describe, expect, it } from 'vitest';
import { CLOUD_LOBES, GLASS } from '../src/world/glass/settings';
import { glassFrag } from '../src/world/glass/shaders';

// Seed bubbles cast in the large cloud's glass (kit/spec/MOTION.md: "Seed bubbles and flecks cast in the glass are
// fixed in it. They only glint as the sculpture turns"). A first form, Dec 11, 2026: points of the body's own frame,
// drawn by the large cloud's shell only, as light added to the wall's lines.

describe('seed bubbles are cast in the large cloud\'s glass', () => {
  const large = glassFrag(0, true, 'shell', true, { vapour: 'lift', arrival: true });
  const other = glassFrag(0, true, 'shell', false);
  const seeds = GLASS.seeds;

  it('its numbers are named settings: the lobes exist, the list fits the count, a speck is small', () => {
    let many = 0;
    for (const [lobe, n] of seeds.in) { expect(CLOUD_LOBES[lobe]).toBeDefined(); many += n; }
    expect(many).toBeLessThanOrEqual(seeds.count);
    expect(seeds.sizeR[0]).toBeGreaterThan(0);
    for (const big of seeds.bigR) { expect(seeds.sizeR[1]).toBeLessThan(big); expect(big).toBeLessThan(0.05); }
    expect(seeds.lean.share).toBeGreaterThanOrEqual(0);
    expect(seeds.lean.share).toBeLessThanOrEqual(1);
    expect(seeds.lean.reach[0]).toBeLessThan(seeds.lean.reach[1]);
    expect(seeds.lean.reach[1]).toBeLessThanOrEqual(1);
    expect(seeds.sun).toBeGreaterThanOrEqual(0);
    expect(seeds.depth[1]).toBeLessThan(1);
  });

  it('the large cloud\'s shell adds them to its lines, under its own shape only', () => {
    expect(large).toContain(`uniform vec4 uSeed[${seeds.count}]`);
    expect(large).toContain('#if OWN_SHAPE == 1 && ROUTE == 0\n  lines += seedLight(Wp, V, sunNow, L.sunDir, massCover); // seed bubbles cast in the glass\n#endif');
    expect(other).toContain('#define OWN_SHAPE 0');
  });

  it('a seed takes the sun where the sight runs toward it, by the warm lines\' own span', () => {
    expect(large).toContain('dot(sky, LUMA) * sunNow / max(sn, 1e-6) * (uSeedLook.w * smoothstep(uLineWarm.y, uLineWarm.z, dot(V, S)) * smoothstep(0.0, uLineHueDark, sn))');
  });

  it('the dust is fine seeds in layers of the dome, fixed in the body, thick at the sun side', () => {
    const d = seeds.dust;
    expect(large).toContain(`for(int k = 0; k < ${d.layers}; k++){`);
    expect(large).toContain('vec3 c0 = uLobe[0].xyz; float r0 = uLobe[0].w;');
    expect(large).toContain('vec3 p = ql + vl * ((c0.z + r0 * (');
    expect(d.sizeR[0] + d.sizeR[1]).toBeLessThan(0.2 * d.cell); // a speck stays inside its own cell
    expect(d.at * Math.cos((seeds.lean.turnDeg * Math.PI) / 180)).toBeLessThan(0); // toward the sun's side on Now
  });

  it('nothing in it is chance or the clock', () => {
    const at = large.indexOf('vec3 seedLight(');
    const text = large.slice(at, large.indexOf('\n}\n', at));
    expect(text).not.toMatch(/uTime|rand|hash/);
  });
});
