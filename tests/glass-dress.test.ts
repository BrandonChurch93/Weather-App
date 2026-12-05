// One glass path for every body (kit/03-METHOD.md): a dressed mesh is drawn by the large cloud's own shader, with the
// body and the grade as switches, and carries the same bright lines. Held on the shader's text; a drawn frame of a
// dressed ball and disc was looked at by hand and is listed as still to do as a check.
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { GLASS_VERT, glassFrag } from '../src/world/glass/shaders';
import { GLASS_PASSES, pieceCount } from '../src/world/glass/dress';
import { GLASS } from '../src/world/glass/settings';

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

  it('may give the lit rim two shares, the sun\'s line\'s and the sky\'s line\'s, each 1 where the dress names none', () => {
    const src = readFileSync(join(__dirname, '../src/world/glass/dress.ts'), 'utf8');
    expect(src).toContain('own.uBodyRim = { value: new THREE.Vector2(opts.rimSun ?? 1, opts.rimSky ?? 1) };');
    const bodied = glassFrag(1, false, 'solid', false, { small: true, body: 0 });
    expect(bodied).toContain('uniform vec2 uBodyRim;');
    // shares of the two lines of light(): the sun's stays the sun's, the sky's the sky's, and neither lights by itself
    expect(bodied).toContain('sunShare = (safePow(sunShare, uBodyThin) * uBodyRead.z + tube) * uBodyRim.x; skyShare = (safePow(skyShare, uBodyThin) * uBodyRead.z + tube * 0.35) * uBodyRim.y;');
    // The fire's rays: the family's lit edge (rayLit) first, then the dress's two shares.
    expect(glassFrag(1, false, 'solid', false, { small: true, body: 0, fire: true })).toContain('sunShare = rayEdge * uBodyRead.z * mix(1.0, rayLit, uFireEdge.x); skyShare = sunShare * uBodyRim.y; sunShare *= uBodyRim.x; path = 0.0;');
    // a clear small solid and the large cloud know nothing of it
    expect(glassFrag(1, false, 'solid', false, { small: true })).not.toContain('uBodyRim');
    expect(glassFrag(0, true)).not.toContain('uBodyRim');
  });

  it('softens a small body\'s outline in the sea by the blend, reading nothing of the frame', () => {
    const dress = readFileSync(join(__dirname, '../src/world/glass/dress.ts'), 'utf8');
    expect(dress).toContain('const mirrorCoverPx = small ? opts.edgeCoverPx ?? 0 : 0;');
    expect(dress).toContain("transparent: mirrorCoverPx > 0, uniforms: 'uEdgeCover' in own ? { ...uniforms, uEdgeCover: { value: -mirrorCoverPx } } : uniforms, ...pieced })"); // a minus before it on the mirror's material alone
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

  it('draws one mesh with moved pieces: a vertex stands at the model times its own piece\'s place', () => {
    // The vertex shader: with pieces, the model times the piece's place for the point and the normal; without, the model alone.
    expect(GLASS_VERT).toContain('#ifdef GLASS_PIECES\nattribute float aPiece; uniform mat4 uPiece[GLASS_PIECES];\n#endif');
    expect(GLASS_VERT).toContain('#ifdef GLASS_PIECES\n  mat4 own = modelMatrix * uPiece[int(aPiece + 0.5)];\n#else\n  mat4 own = modelMatrix;\n#endif');
    expect(GLASS_VERT).toContain('vec4 wp = own * vec4(position, 1.0);');
    expect(GLASS_VERT).toContain('vN = mat3(own) * normal;');
    const dress = readFileSync(join(__dirname, '../src/world/glass/dress.ts'), 'utf8');
    // Only a mesh that names pieces is built with the list; the three passes share the one list of places.
    expect(dress).toContain("const pieced: THREE.ShaderMaterialParameters = pieces > 0 ? { defines: { GLASS_PIECES: GLASS.piecesMost } } : {};");
    expect(dress).toContain('if (pieces > 0) own.uPiece = pieceU;');
    expect(dress.match(/\.\.\.pieced/g)?.length).toBe(3);
    expect(dress).toContain("if (places && pieces === 0) throw new Error('GlassDress.draw: places given for pieces, but the mesh names none (GlassMesh.piece)');");
    expect(dress).toContain('if (!place) pieceU.value[i].identity();'); // a piece with no place given stands unmoved
    expect(GLASS.piecesMost).toBe(8);
    // The list: one whole number for each vertex, under the most.
    expect(pieceCount(new Float32Array([0, 0, 1, 2, 1]), 5)).toBe(3);
    expect(pieceCount(new Float32Array([0, 0, 0]), 3)).toBe(1);
    expect(() => pieceCount(new Float32Array([0, 1]), 3)).toThrow(/2 numbers for 3 vertices/);
    expect(() => pieceCount(new Float32Array([0, 8, 1]), 3)).toThrow(/whole number from 0 to 7/);
    expect(() => pieceCount(new Float32Array([0, 0.5, 1]), 3)).toThrow(/whole number/);
    expect(() => pieceCount(new Float32Array([0, -1, 1]), 3)).toThrow(/whole number/);
  });

  it('fades a large body into the picture behind at its outline only where asked, and never before its own body', () => {
    const asked = glassFrag(0, true, 'shell', true, { outlinePx: GLASS.outlineCoverPx });
    // The cover is the square of the face's turn to the eye over its own change across a pixel; seamAt keeps a
    // lobe's outline whole where another lobe stands behind it (the picture behind would show through as a line).
    expect(asked).toContain(`float oc = max(clamp(oq / max(fwidth(oq) * ${GLASS.outlineCoverPx.toFixed(2)}, 1e-6), 0.0, 1.0), seamOwn); col = mix(texture2D(uBehind, gl_FragCoord.xy / uRT).rgb, col, oc);`);
    // The turn is the surface's own (the one shell's face does not come to nothing on the mesh's outline), and the
    // seam is the one kept before the one shell took the wall's seams away.
    expect(asked).toContain('{ float oq = dot(Nown, V); oq *= oq;');
    expect(asked.indexOf('float seamOwn = seamAt;')).toBeGreaterThan(asked.indexOf('seamAt = max(seamAt, bodyBeside);'));
    expect(asked.indexOf('float seamOwn = seamAt;')).toBeLessThan(asked.indexOf('seamAt *= 1.0 - uOneShell.x;'));
    expect(asked.indexOf('float oc = ')).toBeGreaterThan(asked.indexOf('float seamOwn = seamAt;'));
    // The cover is the body's outline's alone: kept whole where the body still stands further along the sight, and
    // where the point is not on the lobes' shape. Only the text that asks for a cover pays for the steps.
    expect(asked).toContain('left = max(left, step(0.0, bd));');
    expect(asked).toContain('seamOwn = max(seamOwn, max(beyond, smoothstep(');
    expect(asked.indexOf('seamOwn = max(seamOwn, max(beyond,')).toBeLessThan(asked.indexOf('float oc = '));
    expect(glassFrag(0, true)).not.toContain('float beyond = ');
    expect(GLASS.outlineBeyond.steps * GLASS.outlineBeyond.stepM).toBeGreaterThan(GLASS.outlineBeyond.chordM);
    expect(GLASS.outlineBeyond.steps).toBeLessThanOrEqual(16);
    expect(GLASS.outlineCoverPx).toBeGreaterThan(0); expect(GLASS.outlineCoverPx).toBeLessThanOrEqual(2);
    // Nothing asked: the text as before, for every body.
    for (const src of [glassFrag(0, true), glassFrag(1, false), glassFrag(0, false, 'solid', false), glassFrag(1, false, 'solid', false, { small: true })]) expect(src).not.toContain('float oc = ');
    // The mirror is drawn before the picture behind the glass is: its text asks for none.
    const pipe = readFileSync(join(__dirname, '../src/world/pipeline.ts'), 'utf8');
    expect(pipe).toContain('const glassMirrorMat = mat({ vertexShader: GLASS_VERT, fragmentShader: glassFrag(1, false), side: THREE.BackSide,');
    expect(pipe.split('outlinePx').length - 1).toBe(1);
  });

  it('names the pixel\'s place in the frame before any route reads it (the single route lifting the smaller vapour)', () => {
    for (const route of [0, 1, 2, 3]) for (const vapour of [undefined, 'lift', 'march', 'key'] as const) {
      const src = glassFrag(route, false, 'shell', true, vapour ? { vapour } : {});
      const named = src.indexOf('vec2 suv = gl_FragCoord.xy / uRT;');
      expect(named).toBeGreaterThan(0);
      expect(named).toBeLessThan(src.indexOf('#if ROUTE == 0\n  // One cast body'));
      expect(src.indexOf('#if VAPOUR_AT >= 2\n  vec2 suv')).toBeLessThan(src.indexOf('#if ROUTE == 0\n  // One cast body'));
    }
  });
});
