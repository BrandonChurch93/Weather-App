// The wall of Humidity's drop (the picture Desktop 05 Humidity): thin and crisp, a bright outline and a soft second
// line a little inside it, clear between them; the lines as every solid has them stood as a wide pale rim. It is the
// glass's own text (src/world/glass/shaders.ts, SMALL_WALL), compiled only for a dress that names `thinWall`, and it
// brings no light of its own: it only shapes the shares the lines of light() are drawn by. With it, two mends of the
// water the drop holds: the top is seen only where the sight meets it inside the body (a thin dotted ring stood under
// the tip), and the mist is not cut along the far edge of the top. The marks are pale, as the picture's are.
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { DROP } from '../src/world/glass/drop';
import { glassFrag } from '../src/world/glass/shaders';

const read = (path: string): string => readFileSync(new URL(`../${path}`, import.meta.url), 'utf8');

describe('the thin wall of the drop', () => {
  it('is in the glass\'s text only for a dress that names it', () => {
    const plain = glassFrag(0, false, 'solid', true, { small: true }), thin = glassFrag(0, false, 'solid', true, { small: true, thinWall: true });
    expect(plain).not.toContain('uSmallWall');
    expect(plain).not.toContain('wlAt');
    expect(thin).toContain('uniform vec4 uSmallWall;');
    expect(thin).toContain('sunShare = safePow(sunShare, uSmallWall.x);');
    expect(thin).toContain('skyShare += sunShare - wlOld + uSmallWall.w * exp(-wlIn * wlIn);');
    expect(glassFrag(0, false, 'solid', true, {})).not.toContain('uSmallWall'); // a large solid: as before
  });

  it('shapes the lines\' shares and brings no light of its own, and leaves a slab\'s flat face alone', () => {
    const thin = glassFrag(0, false, 'solid', true, { small: true, thinWall: true });
    const own = thin.slice(thin.indexOf('float wlOld = sunShare;'), thin.indexOf('skyShare += sunShare - wlOld'));
    expect(own.length).toBeGreaterThan(0);
    for (const word of ['sunNow', 'L.', 'light(', 'env(', 'texture2D', 'vec3(']) expect(own).not.toContain(word);
    expect(thin).toContain('if(!isSlab){\n    float wlOld = sunShare;');
  });

  it('is named by the drop: a thinner outline and a soft line inside it, a share of the sky\'s line', () => {
    const W = DROP.dress.thinWall!;
    expect(W.sharp).toBeGreaterThan(1);
    expect(W.at).toBeGreaterThan(0); expect(W.at).toBeLessThan(1);
    expect(W.wide).toBeGreaterThan(0); expect(W.at + W.wide).toBeLessThan(1); // the second line stands inside the outline, not on it
    expect(W.share).toBeGreaterThan(0); expect(W.share).toBeLessThan(1);
    const dress = read('src/world/glass/dress.ts');
    expect(dress).toContain('...(small && opts.thinWall ? { thinWall: true } : {}),');
    expect(dress).toContain('if (opts.thinWall) own.uSmallWall = { value: new THREE.Vector4(opts.thinWall.sharp, opts.thinWall.at, opts.thinWall.wide, opts.thinWall.share) };');
  });
});

describe('the water the drop holds', () => {
  const held = glassFrag(0, false, 'solid', true, { small: true, level: true, mist: true });

  it('shows its top only where the sight meets it inside the body', () => {
    expect(held).toContain('lvTop *= step(lvT, chord);');
    expect(held.indexOf('lvTop *= step(lvT, chord);')).toBeLessThan(held.indexOf('float lvWet = max(lvUnder, lvTop);'));
  });

  it('carries its mist over the top by the share of the sight that lies over it', () => {
    expect(held).toContain('lvAir = (1.0 - lvUnder) * mix(1.0, clamp(lvT / max(chord, 1e-6), 0.0, 1.0), lvTop); lvOver = lvH;');
    expect(held).not.toContain('lvAir = 1.0 - lvWet;');
  });

  it('has pale marks: a stroke shows more of the dome\'s light than it takes of the body\'s colour', () => {
    expect(DROP.marks.pale).toBeGreaterThan(1);
    expect(DROP.marks.share).toBeLessThanOrEqual(1);
  });
});
