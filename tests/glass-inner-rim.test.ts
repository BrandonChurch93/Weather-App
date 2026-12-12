import { describe, expect, it } from 'vitest';
import { CLOUD_LOBES, GLASS } from '../src/world/glass/settings';
import { glassFrag } from '../src/world/glass/shaders';

// The inner walls (the lead's ruling, Dec 5, 2026, 8:44 PM MT): with the joins round the body read as one smooth
// pillow; the approved reads as clear bubbles pressed together. Each lobe's own rim is seen through the clear body as
// a thin bright line that comes from the lobe's own shape where the view ray grazes it, not from the joined surface,
// so GLASS.smoothK keeps the outline and the lines keep the bubbles. The line is light added: no dark band beside it.

describe('each lobe\'s own rim is seen through the clear body', () => {
  const large = glassFrag(0, true, 'shell', true, { vapour: 'lift', arrival: true });
  const other = glassFrag(0, true, 'shell', false);
  const rim = GLASS.innerRim;

  it('its numbers are named settings: the lobes exist, no lobe is in both rows, the line is thin and peaks near its outer edge', () => {
    for (const i of [...rim.front, ...rim.back]) expect(CLOUD_LOBES[i]).toBeDefined();
    expect(rim.front.filter((i) => rim.back.includes(i))).toEqual([]);
    expect(rim.front.length).toBeGreaterThan(1); // one long arc is a row of lobes joined, not one disc
    expect(rim.widthM).toBeGreaterThan(0);
    expect(rim.widthM).toBeLessThan(GLASS.wallM); // thinner than the wall itself
    expect(rim.peak).toBeGreaterThan(0);
    expect(rim.peak).toBeLessThan(0.5);
    expect(rim.backShare).toBeLessThan(1); // the back lobes' rims are fainter than the front's
    expect(rim.overMass).toBeGreaterThan(0);
    expect(rim.overMass).toBeLessThanOrEqual(1);
    expect(rim.behindFront).toBeGreaterThanOrEqual(0);
    expect(rim.behindFront).toBeLessThan(1);
    expect(rim.in[0]).toBeGreaterThanOrEqual(1); // at the outline the wall's own lines stand; the rim comes in inside the wall
    expect(rim.in[1]).toBeGreaterThan(rim.in[0]);
  });

  it('the line is added to the wall\'s lines after the sun\'s and the sky\'s, under the body\'s own shape; nothing is taken away beside it', () => {
    expect(large).toContain('#if OWN_SHAPE == 1 && ROUTE == 0\n  lines += innerRimLight(Wp, V, sunNow, L.sunDir, massCover); // each lobe\'s own rim, seen through the clear body\n#endif');
    expect(large).toContain('float line = smoothstep(0.0, 0.25, s) * (1.0 - smoothstep(0.25, 1.0, s));');
    expect(large).toContain('if(line <= 0.0) return vec3(0.0);');
    expect(large).toContain('return light * inner;');
    const body = large.slice(large.indexOf('vec3 innerRimLine('), large.indexOf('uniform float uRadiusBlend;'));
    expect(body).not.toMatch(/\b(light|lines|col) *-=/); // light only: no line of it darkens a pixel
    for (const i of rim.front) expect(body).toContain(`vec3 c = uLobe[${i}].xyz - ql; vec3 off = c - vl * dot(c, vl); float len = length(off); float d = len - uLobe[${i}].w; g = sminf(g, d, fk);`);
    expect(body).toContain(`float fk = uLobeK * ${rim.frontJoin};`); // the front row's lobes meet in a crease
    // the front row's wall is one broad soft band; a back lobe's rim the one thin line
    expect(body).toContain(`float sb = -g / ${rim.band.widthM};`);
    expect(body).toContain(`smoothstep(0.0, ${rim.band.rise}, sb) * (1.0 - smoothstep(${rim.band.fall}, 1.0, sb)), two);`);
    expect(rim.band.widthM).toBeGreaterThan(rim.widthM);
    // over the clear body the band is fainter, with a thin line at its outer edge (wall 11)
    expect(body).toContain('float clearBody = two * (1.0 - massCover);');
    expect(rim.band.clear).toBeLessThan(1); expect(rim.band.edge).toBeGreaterThan(0);
    // over the vapour the thin line stands at the band's outer edge too, and the band is the fainter of the two (wall 14)
    expect(body).toContain(` * clearBody + ${rim.band.edgeMass.toFixed(1)} * two * massCover);`);
    expect(rim.band.edgeMass).toBeGreaterThan(rim.band.gain);
    expect(rim.band.gain * rim.band.clear).toBeCloseTo(0.07, 2); // the clear body's share as wall 11 left it
    for (const i of rim.back) expect(body).toContain(`light += innerRimLine(len - uLobe[${i}].w, -off / max(len, 1e-6), V, sunNow, S, 0.0, massCover) * keep;`); // a back lobe's rim is one line
    // each back lobe alone: its rim runs creaseM into a neighbour of its row and is gone
    expect(body).toContain(`{ vec3 cj = uLobe[1].xyz - ql; keep *= smoothstep(-${rim.creaseM}, 0.0, length(cj - vl * dot(cj, vl)) - uLobe[1].w); }`);
    expect(rim.back).toEqual([0, 1, 2, 3]);
  });

  it('the line reads the same light as the wall\'s lines: dark where light() is dark', () => {
    // The look is bent by the shared wall's bend, not the cloud's own by layout (GLASS.wallBy): the hoop stays where it is when a layout's wall changes.
    expect(large).toContain(`vec3 rimLight = (sunNow * (uSunLine.x * ${rim.sun.toFixed(1)} * lineLobe(V, nW, S)) + lineSky(nW, safeNormalize(V - nW * ${GLASS.wallLens.bend}), sunNow, S) * (uSkyLine.x * ${rim.sky}));`);
    // Lightning is light() too (its nearby lights), read only while a flash gives light; the line shows nothing else.
    expect(large).toContain('if(nearRim.w > 0.0) rimLight += (light(nearRim.xyz, nW).nearby + light(nearRim.xyz, -nW).nearby) * nearRim.w;\n  return line * rimLight * mix(vec3(1.0), vec3(');
  });

  it('a body that is not the large cloud has no such line', () => {
    expect(other).toContain('#define OWN_SHAPE 0');
    expect(other.split('\n').filter((l) => l.includes('innerRimLight(Wp')).length).toBe(1); // the one call, under OWN_SHAPE == 1
  });
});
