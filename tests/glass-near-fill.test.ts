// The large cloud's pale fill of the wall on the side of the outline turned to the sun (GLASS.nearFill): the rim there
// is a filled band, not thin stripes with the bare sky between them. Held on the numbers and on the shader's text:
// the fill is light at the sky line's own brightness (black when light() is dark), none at a seam, none under the
// body, and nothing on a body that sets no share.
import { describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { GLASS } from '../src/world/glass/settings';
import { glassFrag } from '../src/world/glass/shaders';

describe('the pale fill of the large cloud\'s wall on the sun\'s side', () => {
  it('has two bands with a dark line between them, and a side with none', () => {
    const f = GLASS.nearFill;
    expect(f.outer).toBeGreaterThan(0);
    expect(f.outer).toBeLessThanOrEqual(1); // a fill, never brighter than a line
    expect(f.inner).toBeGreaterThan(0);
    expect(f.inner).toBeLessThanOrEqual(1);
    expect(f.facing[1]).toBeGreaterThan(f.facing[0]);
    expect(f.facing[0]).toBeGreaterThan(-1); // the side turned from the sun has none
    expect(f.at[1]).toBeGreaterThan(f.at[0]);
    expect(f.at[2]).toBeGreaterThan(f.at[1] + 0.1); // the inner band begins past the dark line
    expect(f.at[3]).toBeGreaterThan(f.at[2]);
    expect(f.outerHue).toHaveLength(3);
    expect(f.innerHue).toHaveLength(3);
    expect(f.innerHue[2]).toBeGreaterThan(f.innerHue[0]); // the inner band is the bluer one
  });

  it('is light of the sky line, off at a seam and under the body, and off where no share is set', () => {
    const src = glassFrag(0, true);
    const from = src.indexOf('if(uNearFill.x > 0.0){');
    expect(from).toBeGreaterThan(0);
    const body = src.slice(from, src.indexOf('}', from));
    expect(body).toContain('dot(Ns, safeNormalize(L.sunDir - V * dot(L.sunDir, V)))');
    expect(body).toContain('lines += (uSkyLine.x * dot(skyCol, LUMA) * nearSide * (1.0 - seamAt) * (1.0 - dn))');
    // after the lines near the sun take the sun's hue, so the fill keeps its own
    expect(from).toBeGreaterThan(src.indexOf('lines = mix(lines, dot(lines, LUMA) * sunNow / max(sn, 1e-6), through)'));
  });

  it('is set on the large cloud\'s wall alone', () => {
    const pipe = readFileSync(new URL('../src/world/pipeline.ts', import.meta.url), 'utf8');
    expect(pipe.split('uNearFill:').length - 1).toBe(1);
    expect(pipe).toContain('uNearFill: { value: new THREE.Vector4(GLASS.nearFill.outer, GLASS.nearFill.inner, GLASS.nearFill.facing[0], GLASS.nearFill.facing[1]) }');
  });
});
