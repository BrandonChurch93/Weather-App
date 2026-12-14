import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { CROWN } from '../src/world/water/settings';
import { CROWN_FRAG } from '../src/world/water/shaders';

// The crowns under reduced motion (kit/spec/MOTION.md, 2.2: "Reduced motion. Swell at half height; rings stay; crowns
// become low dimples; no spray."). A first form of Dec 12, 2026: one number of the frame (1 where the device asks
// for reduced motion) takes the thrown beads and the fine spray out of the burst and lowers the blobs of broken
// water to a mound at the hit. With the number at 0 every factor is a mix from 1 or a times one: the old crown.
describe('the crowns under reduced motion', () => {
  it('has sane numbers: lower than the crown, and not nothing', () => {
    expect(CROWN.reduced.rise).toBeGreaterThan(0);
    expect(CROWN.reduced.rise).toBeLessThan(1);
    expect(CROWN.reduced.tall).toBeGreaterThan(0);
    expect(CROWN.reduced.tall).toBeLessThan(1);
    expect(CROWN.reduced.leastPx[0]).toBeGreaterThanOrEqual(CROWN.reduced.leastPx[1]); // a mound is wider than tall
    expect(CROWN.reduced.leastPx[1]).toBeGreaterThan(0);
  });
  it('lowers the blobs by a mix from 1', () => {
    expect(CROWN_FRAG).toContain(`* mix(1.0, ${CROWN.reduced.rise.toFixed(3)}, uCrownStill);`);
    expect(CROWN_FRAG).toContain(`* mix(1.0, ${CROWN.reduced.tall.toFixed(3)}, uCrownStill);`);
  });
  it('keeps a mound from being lost under a pixel, under the reduced word alone', () => {
    expect(CROWN_FRAG).toContain(`rx = max(rx, ${CROWN.reduced.leastPx[0].toFixed(3)} * leastM * uCrownStill); ry = max(ry, ${CROWN.reduced.leastPx[1].toFixed(3)} * leastM * uCrownStill);`);
  });
  it('draws no thrown bead and no spray', () => {
    expect(CROWN_FRAG).toContain('h5) * (1.0 - uCrownStill) * vFall.z;'); // row 503: and by the frame's reach (tests/water-crown-reach.test.ts)
    expect(CROWN_FRAG).toContain('fine *= (1.0 - uCrownStill) * vFall.z;');
  });
  it('is said by the frame alone: the pipeline hands the frame\'s own word, and the copies of the material share it', () => {
    const pipeline = readFileSync('src/world/pipeline.ts', 'utf8');
    expect(pipeline).toContain('crownMat.uniforms.uCrownStill.value = frame.reducedMotion === true ? 1 : 0;');
    expect(pipeline).toContain('uCrownStill: { value: 0 }');
    expect(pipeline).toContain('uniforms: { ...crownMat.uniforms, ...own }');
  });
});
