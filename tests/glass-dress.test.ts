// One glass path for every body (kit/03-METHOD.md): a dressed mesh is drawn by the large cloud's own shader, with the
// body and the grade as switches, and carries the same bright lines. Held on the shader's text; a drawn frame of a
// dressed ball and disc was looked at by hand and is listed as still to do as a check.
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { glassFrag } from '../src/world/glass/shaders';
import { GLASS_PASSES } from '../src/world/glass/dress';

describe('glass dressed on any closed mesh', () => {
  it('is the cloud\'s own shader with two switches, not a second one', () => {
    const cloud = glassFrag(0, true), solid = glassFrag(1, false, 'solid', false), shell = glassFrag(0, false, 'shell', false);
    expect(cloud).toContain('#define SOLID 0'); expect(cloud).toContain('#define OWN_SHAPE 1');
    expect(solid).toContain('#define SOLID 1'); expect(solid).toContain('#define OWN_SHAPE 0');
    expect(shell).toContain('#define SOLID 0'); expect(shell).toContain('#define OWN_SHAPE 0');
    const body = (s: string) => s.slice(s.indexOf('#define OWN_SHAPE') + 20);
    expect(body(solid)).toBe(body(cloud).replace('#define SPLIT 1', '#define SPLIT 0'));
  });

  it('gives every body the bright lines of the one light', () => {
    for (const src of [glassFrag(1, false, 'solid', false), glassFrag(0, false, 'shell', false)]) {
      expect(src).toContain('vec3 lines = sunNow * (uSunLine.x * (lineLobe(V, N, L.sunDir) * sunShare + sunFar) + sunHeart) + skyLight(N, look) * (uSkyLine.x * skyShare);');
      expect(src).toContain('sunNow * glintLobe(rd, L.sunDir)');
    }
  });

  it('is drawn in the sea\'s mirror, the back pass and the glass pass', () => {
    expect([...GLASS_PASSES]).toEqual(['mirror', 'glass-back', 'glass']);
  });

  it('may name its own share of the sky\'s mirror image, and keeps the glass\'s where it names none', () => {
    const src = readFileSync(join(__dirname, '../src/world/glass/dress.ts'), 'utf8');
    expect(src).toContain('if (opts.sheen !== undefined) own.uSheen = { value: opts.sheen };');
    expect(src).toContain('const uniforms = { ...u, ...own };'); // the body's own numbers stand over the published ones
    expect(glassFrag(1, false, 'solid', false)).toContain('vec3 refl = env(rd) * uSheen + sunNow * glintLobe(rd, L.sunDir);');
  });

  it('softens a small body\'s outline in the sea by the blend, reading nothing of the frame', () => {
    const dress = readFileSync(join(__dirname, '../src/world/glass/dress.ts'), 'utf8');
    expect(dress).toContain('const mirrorCoverPx = small ? opts.edgeCoverPx ?? 0 : 0;');
    expect(dress).toContain("transparent: mirrorCoverPx > 0, uniforms: 'uEdgeCover' in own ? { ...uniforms, uEdgeCover: { value: -mirrorCoverPx } } : uniforms })"); // a minus before it on the mirror's material alone
    const small = glassFrag(1, false, 'solid', false, { small: true });
    const mine = small.slice(small.indexOf('  if(uEdgeCover < 0.0){'), small.indexOf('  gl_FragColor = vec4(col, 1.0);'));
    expect(mine).toBe('  if(uEdgeCover < 0.0){ float mq = dot(N, V); mq *= mq; gl_FragColor = vec4(col, clamp(mq / max(fwidth(mq) * -uEdgeCover, 1e-6), 0.0, 1.0)); return; }\n');
    expect(small.indexOf('  if(uEdgeCover < 0.0){')).toBeGreaterThan(small.indexOf('  if(uEdgeCover > 0.0){')); // after the cover that reads the picture behind, which a minus keeps off
    expect(glassFrag(0, true)).not.toContain('uEdgeCover'); // the large cloud's alpha stays 1
  });

  it('lights the small bodies\' vapour by the glass\'s own named fill, not by the large cloud\'s vapour\'s fit', () => {
    // The sixteenth join: the family's lines hold the fill as the body's own uniform (uMilkFill), and where a body hands
    // none the default is the glass's named fill times its gain (agreed by the world's and the family's builders).
    const text = readFileSync(join(__dirname, '../src/world/glass/shaders.ts'), 'utf8');
    expect(text).not.toContain("from '../vapour/settings'");
    expect(text).toContain('vec3 fill = L.zenith * uMilkFill.x * mix(0.6, 1.0, hm) + L.horizon * uMilkFill.y + L.seaUp * uMilkFill.z * (1.0 - hm);');
    const dress = readFileSync(join(__dirname, '../src/world/glass/dress.ts'), 'utf8');
    expect(dress).not.toContain("from '../vapour/settings'");
    expect(dress).toContain('opts.milk.fill ?? [GLASS.milkFill.zenith * GLASS.milkFill.gain, GLASS.milkFill.horizon * GLASS.milkFill.gain, GLASS.milkFill.sea * GLASS.milkFill.gain]');
  });

  it.todo('a dressed solid ball and disc on a drawn frame (heavy, for --full)');
});
