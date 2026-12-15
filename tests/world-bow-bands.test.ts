import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { BOW } from '../src/world/light/settings';
import { BOW_FRAG } from '../src/world/light/bow';

// The bow's bands (BOW.bands, Dec 12, 2026): the picture's red stands well over its sky and its cool side lower, so the
// warm side takes more of the bow's light than the cool side, and red is reached before the band's outer edge, where the
// band's own bell has taken the light to nothing.
describe('the bow: its bands', () => {
  it('gives the warm side more of the light than the cool side', () => {
    expect(BOW.bands.warm).toBeGreaterThan(BOW.bands.cool);
    expect(BOW.bands.from).toBeLessThan(BOW.bands.to);
    expect(BOW_FRAG).toContain('float share = mix(0.700, 2.000, smoothstep(0.500, 0.800, s));');
  });
  it('reaches red inside the band, not at its edge', () => {
    expect(BOW.bands.redAt).toBeGreaterThan(0.5);
    expect(BOW.bands.redAt).toBeLessThan(1);
    expect(BOW_FRAG).toContain('spectrum(min(s / 0.800, 1.0)) * share');
  });
  // BOW.noRing.asideShare (Dec 12, 2026): without the ring the circle's centre stands aside of the sculpture's middle,
  // toward the bow's own side, so the bow lands beside Monday's icon as in approved Desktop 01. With the ring: none.
  it('stands aside of the middle without the ring, and its foot and its launch go with it', () => {
    const pipeline = readFileSync(new URL('../src/world/pipeline.ts', import.meta.url), 'utf8');
    expect(BOW.noRing.asideShare).toBeGreaterThan(0);
    expect(BOW.noRing.asideShare).toBeLessThan(0.2);
    // Restated Dec 13, 2026 (the lead's D1185 item 5): the centre, the launch and the foot take the sculpture's offset, so the bow leaves with its cloud in a change of place.
    expect(pipeline).toContain('const bowAside = (sunDir.x < 0 ? 1 : -1) * BOW.noRing.asideShare * W * (1 - ringWay) + offset[0];');
    expect(pipeline).toContain('+ hv + offset[1], bowZ = -BOW.planeBehindM + offset[2];');
    // Restated Dec 15, 2026 (LAB, the stage's question on its Tonight travel joint): the circle is sized with its sculpture about the sculpture's low point; at the whole size it is the old one to the bit.
    expect(pipeline).toContain('bowAt = bowSize === 1 ? [bowAside, cy, bowZ] as const : toFrame([bowAside, cy, bowZ], sized.low, bowSize), bowRs = bowRn * bowSize;');
    expect(pipeline).toContain('bowU.uBow.value.set(bowAt[0], bowAt[1], bowRs, bowAt[2]);'); // was: bowU.uBow.value.set(bowAside, cy, bowRn, bowZ);
    expect(pipeline).toContain('cy + middleR * Math.cos(angle), bowZ).applyMatrix4(invModel);');
    expect(pipeline).toContain('bowFoot.z = bowAt[2];'); // was: bowFoot.z = bowZ;
    expect(pipeline).toContain('bowPoint.set(bowAside + side * middleR * Math.sin(angle), cy');
    expect(pipeline).toContain('bowFoot.x = foot.widthM > 0 ? bowAt[0] + foot.x : 0;'); // was: ... ? bowAside + foot.x : 0;
  });
});
