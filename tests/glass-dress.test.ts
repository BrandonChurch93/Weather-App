// One glass path for every body (kit/03-METHOD.md): a dressed mesh is drawn by the large cloud's own shader, with the
// body and the grade as switches, and carries the same bright lines. Held on the shader's text; a drawn frame of a
// dressed ball and disc was looked at by hand and is listed as still to do as a check.
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { GLASS_VERT, glassFrag } from '../src/world/glass/shaders';
import type { ShaderMaterial, WebGLRenderer } from 'three';
import { GLASS_OVER_PASS, GLASS_PASSES, dressGlass, pieceCount, plainShare, publishGlass, rimLitOf } from '../src/world/glass/dress';
import { FIRE_SWIRL, GLASS } from '../src/world/glass/settings';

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
      expect(src).toContain(`vec3 lines = sunNow * (uSunLine.x * (lineLobe(V, N, L.sunDir) * sunShare + sunFar) + sunHeart * vec3(${GLASS.sunCore.hue.map((v) => (Number.isInteger(v) ? v.toFixed(1) : String(v))).join(', ')})) + skyCol * (uSkyLine.x * skyShare);`);
      // The sky's line keeps the sky's own colour on every body but the large cloud (whose line goes white by GLASS.lineHue).
      expect(src).toContain('#else\n  vec3 skyCol = skyLight(N, look);\n#endif');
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
    expect(dress).toContain('const mirrorCover = { value: -mirrorCoverPx };'); // a minus before it on the mirror's material alone
    expect(dress).toContain("transparent: mirrorCoverPx > 0, uniforms: 'uEdgeCover' in own ? { ...uniforms, uEdgeCover: mirrorCover } : uniforms, ...pieced })");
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
    expect(dress).toContain("const pieced: THREE.ShaderMaterialParameters = pieces > 0 ? { defines: { GLASS_PIECES: most } } : {};");
    // The count is the dress's own where it names one (`piecesMost`, asked by the rain's builder for the snow's flecks, Dec 12, 2026), else the glass's 8: the two lists, the define and the list's check all go by it.
    expect(dress).toContain('const most = opts.piecesMost ?? GLASS.piecesMost;');
    expect(dress).toContain('const pieces = mesh.piece ? pieceCount(mesh.piece, count, most) : 0;');
    expect(dress).toContain('const pieceU = { value: Array.from({ length: most }, () => new THREE.Matrix4()) };');
    expect(dress).toContain('const lookU = { value: Array.from({ length: most }, () => new THREE.Vector2(1, 1)) };');
    expect(dress).toContain('if (!Number.isInteger(most) || most < 1 || most > GLASS.piecesCap) throw new Error(');
    expect(dress).toContain("if (opts.piecesMost !== undefined && !mesh.piece) throw new Error('dressGlass: `piecesMost` is for a mesh of pieces (GlassMesh.piece)');");
    expect(dress.split('GLASS.piecesMost').length - 1).toBe(4); // two notes, pieceCount's default, the one fall-back: no list is sized by the glass's name any more
    expect(GLASS.piecesCap).toBe(32);
    expect(GLASS.piecesCap * 5).toBeLessThanOrEqual(256); // five vertex uniform vectors a piece, within what every WebGL2 device gives
    expect(pieceCount(new Float32Array([0, 23]), 2, 24)).toBe(24); // a dress that names 24 may carry 24
    expect(() => pieceCount(new Float32Array([0, 8]), 2)).toThrow(/whole number from 0 to 7/); // and one that names none keeps 8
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
    expect(asked).toContain(`float oc = max(clamp(oq / max(fwidth(oq) * ${GLASS.outlineCoverPx.toFixed(2)}, 1e-6), 0.0, 1.0), seamAt); col = mix(texture2D(uBehind, gl_FragCoord.xy / uRT).rgb, col, oc);`);
    expect(asked.indexOf('float oc = ')).toBeGreaterThan(asked.indexOf('seamAt = max(seamAt, bodyBeside);'));
    expect(GLASS.outlineCoverPx).toBeGreaterThan(0); expect(GLASS.outlineCoverPx).toBeLessThanOrEqual(2);
    // Nothing asked: the text as before, for every body.
    for (const src of [glassFrag(0, true), glassFrag(1, false), glassFrag(0, false, 'solid', false), glassFrag(1, false, 'solid', false, { small: true })]) expect(src).not.toContain('float oc = ');
    // The mirror is drawn before the picture behind the glass is: its text asks for none.
    const pipe = readFileSync(join(__dirname, '../src/world/pipeline.ts'), 'utf8');
    expect(pipe).toContain('const glassMirrorMat = mat({ vertexShader: GLASS_VERT, fragmentShader: glassFrag(1, false, \'shell\', true, { arrival: true }), side: THREE.BackSide,');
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

  // The grown ring (the lead's ruling of Dec 6, 2026, 2:02 AM MT: fault 97, way B). Held on the text: the drawn proof
  // (the three stills keep their hashes with no body asking; the ring on the hour ring's moon) was made by hand in
  // the lab and is in the builder's report; no body asks one in this tree yet.
  it('grows a ring outside the outline only for a dress that asks, by moved copies compiled under their own word', () => {
    expect(GLASS_VERT).toContain('#ifdef GLASS_RING\nuniform vec2 uRingShift;\n#endif');
    expect(GLASS_VERT).toContain('  gl_Position = projectionMatrix * viewMatrix * wp;\n#ifdef GLASS_RING\n  gl_Position.xy += uRingShift * gl_Position.w;\n#endif\n}');
    for (const src of [glassFrag(0, true), glassFrag(1, false, 'solid', false, { small: true })]) {
      expect(src).toContain('#ifdef GLASS_RING\nuniform vec2 uRing;\n#endif');
      // The ring's colour is the text's own last colour, never over the white handed in, at the copies' constant share.
      expect(src).toContain('#ifdef GLASS_RING\n  gl_FragColor = vec4(gl_FragColor.rgb * min(1.0, uRing.x / max(max(gl_FragColor.r, gl_FragColor.g), max(gl_FragColor.b, 1e-6))), uRing.y); // RING_OUT\n#endif\n}');
      expect(src.match(/GLASS_RING/g)?.length).toBe(2);
    }
    const dress = readFileSync(join(__dirname, '..', 'src', 'world', 'glass', 'dress.ts'), 'utf8');
    // Copies are drawn only where asked, only in the scene (not the sea's mirror, not the back pass), behind the first draw, writing no depth.
    expect(dress).toContain('const ringPx = opts.edgeRingPx ?? 0;');
    expect(dress).toContain("if (ringPx > 0 && as === 'glass') {");
    expect(dress).toMatch(/GLASS_RING: 1 \}, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: GLASS\.ring\.back, polygonOffsetUnits: GLASS\.ring\.back,/);
    expect(dress).toContain('blendSrcAlpha: THREE.ZeroFactor, blendDstAlpha: THREE.OneFactor'); // the target's alpha is left as it is
    expect(dress.match(/GLASS_RING/g)?.length).toBe(2); // the note and the ring's own material: no other material is compiled with it
    // The moves: six, none longer than the asked width, and together no drift.
    const { shifts, share, white, back } = GLASS.ring;
    expect(shifts.length).toBe(6);
    for (const [x, y] of shifts) expect(Math.hypot(x, y)).toBeLessThanOrEqual(1.001);
    expect(Math.abs(shifts.reduce((sum, at) => sum + at[0], 0))).toBeLessThan(0.01);
    expect(Math.abs(shifts.reduce((sum, at) => sum + at[1], 0))).toBeLessThan(0.01);
    expect(share).toBeGreaterThan(0); expect(share).toBeLessThan(0.5);
    expect(white).toBeLessThanOrEqual(1); expect(back).toBeGreaterThanOrEqual(1);
    const pipe = readFileSync(join(__dirname, '..', 'src', 'world', 'pipeline.ts'), 'utf8');
    expect(pipe).toContain('(glassU.uRing.value as THREE.Vector2).x = GLASS.ring.white / postMat.uniforms.uExposure.value;');
  });

  // The lead's word of 12:48 PM MT, Dec 8, 2026: the line of a top with no light of its own was shipped text that no address
  // linked, so no gate ever compiled it. It is out: a top's lines are written with its light alone.
  it('a slab\'s top by picture writes its lines with its light alone: a top with no light has its normal and no line', () => {
    const text = readFileSync(join(__dirname, '../src/world/glass/shaders.ts'), 'utf8');
    expect(text).not.toContain('const SLAB_TOP_LINE =');
    const line = 'gl_FragColor.rgb = mix(gl_FragColor.rgb, uSlabTopLine.rgb';
    const bare = glassFrag(0, false, 'solid', false, { small: true, slabTop: true }), lit = glassFrag(0, false, 'solid', false, { small: true, slabTop: true, slabLight: true });
    expect(bare).toContain('uSlabTopNormal'); expect(bare).not.toContain(line);
    expect(lit.split(line).length - 1).toBe(1);
  });
  // A slab's further options (the lead's order of Dec 6, 2026, 2:46 AM MT; named by the family's builder).
  it('compiles a slab\'s further options only for a dress that names one, and leaves every other small text to the letter', () => {
    const small = glassFrag(0, false, 'solid', false, { floorM: 0.0002, small: true });
    const more = glassFrag(0, false, 'solid', false, { floorM: 0.0002, small: true, slabMore: true });
    for (const word of ['uSlabEdgeFill', 'uSlabBand', 'uSlabSun', 'uSlabSpark', 'slabSpark(']) { expect(small).not.toContain(word); expect(more).toContain(word); }
    const uniforms = more.slice(more.indexOf('uniform vec4 uSlabEdgeFill; uniform vec3 uSlabBand; uniform vec4 uSlabSun; uniform vec4 uSlabSpark; uniform vec3 uSlabSparkMore; uniform vec2 uSlabSparkTop;\n'), more.indexOf('\n}\n', more.indexOf('float slabSpark(')) + 3);
    expect(uniforms).not.toContain('texture2D'); expect(uniforms).not.toContain('uTime'); expect(uniforms.length).toBeLessThan(940);
    expect(more.split(uniforms).length).toBe(2);
    // The edge's own fill takes the top's place only by its own switch; the edge's amount and reach are as before.
    expect(more).toContain('mix(mix(skyLight(vec3(0.0, 1.0, 0.0), V), L.zenith * uSlabFill.x + L.horizon * uSlabFill.y + L.seaUp * uSlabFill.z, fillOn), L.zenith * uSlabEdgeFill.x + L.horizon * uSlabEdgeFill.y + L.seaUp * uSlabEdgeFill.z, uSlabEdgeFill.w) * uSlabEdge.z, ');
    // The band and the sun's side are each one line behind its own amount: at 0 nothing is reckoned.
    const band = more.slice(more.indexOf('    if(uSlabBand.x > 0.0 && !isSlab){'), more.indexOf('\n', more.indexOf('    if(uSlabBand.x > 0.0 && !isSlab){')) + 1);
    const sun = more.slice(more.indexOf('      if(uSlabSun.x > 0.0){'), more.indexOf('\n', more.indexOf('      if(uSlabSun.x > 0.0){')) + 1);
    expect(band).toContain('trans *= 1.0 - uSlabBand.x * exp(-sbn * sbn);'); expect(band.length).toBeLessThan(160);
    expect(sun).toContain('uSlabSun.z * safePow('); expect(sun.length).toBeLessThan(520);
    const spark = more.slice(more.indexOf('    if(uSlabSpark.x > 0.0 || uSlabSparkMore.y > 0.0){'), more.indexOf('\n', more.indexOf('    if(uSlabSpark.x > 0.0 || uSlabSparkMore.y > 0.0){')) + 1);
    // The points are lit by the one sun and the zenith of light() alone, and stand in the body's own axes.
    expect(spark).toContain('trans += (sunNow * uSlabSpark.x + L.zenith * uSlabSparkMore.y) * ((isSlab ? uSlabSparkTop.y : 1.0) * slabSpark('); expect(spark).toContain('safeNormalize(modelMatrix[0].xyz)'); expect(spark.length).toBeLessThan(480);
    expect(more.split(band).length).toBe(2); expect(more.split(sun).length).toBe(2); expect(more.split(spark).length).toBe(2);
    // Taking the additions out gives the plain small text back, to the letter.
    const back = more.replace(uniforms, '').replace(band, '').replace(spark, '').replace(sun, '')
      .replace('uSlabLineMore.y > 0.0 || uSlabSun.x > 0.0)', 'uSlabLineMore.y > 0.0)')
      .replace('mix(trans, mix(mix(skyLight', 'mix(trans, mix(skyLight').replace('fillOn), L.zenith * uSlabEdgeFill.x + L.horizon * uSlabEdgeFill.y + L.seaUp * uSlabEdgeFill.z, uSlabEdgeFill.w) * uSlabEdge.z', 'fillOn) * uSlabEdge.z');
    expect(back).toBe(small);
    // The sun's side is the one sun of light() alone (dark when the light is dark), and reads nothing of the frame.
    expect(sun).toContain('trans += sunNow * ('); expect(sun).not.toContain('texture2D'); expect(band).not.toContain('texture2D');
    const dress = readFileSync(join(__dirname, '..', 'src', 'world', 'glass', 'dress.ts'), 'utf8');
    expect(dress).toContain('const slabMore = small && (opts.slabEdge?.fill !== undefined || opts.slabEdge?.band !== undefined || opts.slabLine?.sunSide !== undefined || opts.slabSparkle !== undefined);');
  });

  // A slab's rolled rim (the lead's order of Dec 6, 2026, 5:27 AM MT; asked by the family's builder).
  it('compiles a slab\'s rolled rim only for a dress that names `slabRoll` or `slabLine.inward`, and leaves every other small text to the letter', () => {
    const small = glassFrag(0, false, 'solid', false, { floorM: 0.0002, small: true });
    const more = glassFrag(0, false, 'solid', false, { floorM: 0.0002, small: true, slabMore: true });
    const roll = glassFrag(0, false, 'solid', false, { floorM: 0.0002, small: true, slabRoll: true });
    // Unnamed, neither text knows the rim's shares; named, the text is the further options' with four places changed.
    for (const text of [small, more, glassFrag(0, true), glassFrag(0, false, 'solid', false, { floorM: 0.0002, small: true, bubbles: true })]) { expect(text).not.toContain('uSlabRoll'); expect(text).not.toContain('slIn'); }
    expect(glassFrag(0, false, 'solid', false, { floorM: 0.0002, small: true, slabMore: true, slabRoll: true })).toBe(roll);
    expect(roll.split('uniform vec2 uSlabRoll;\n').length).toBe(2);
    // The rolled faces take a named share of the top's fill and mirror; a slab's flat face (isSlab) is not in that arm.
    expect(roll).toContain('float slabUp = max(N.y, 0.0) * (isSlab ? 1.0 : step(1e-6, uSlabFill.x + uSlabFill.y + uSlabFill.z) * smoothstep(0.2, 0.8, N.y) * uSlabRoll.x);');
    // The faces that look out carry the lines whole; those that look in a named share, the sun's side with them; at 0 they are not entered.
    expect(roll).toContain(' && !isSlab && (dot(N.xz, so.xz) > 0.0 || uSlabRoll.y > 0.0)){ float slIn = dot(N.xz, so.xz) > 0.0 ? 1.0 : uSlabRoll.y;');
    expect(roll).toContain('float slBell = slIn * (exp(-sl1 * sl1) + exp(-sl2 * sl2)) * mix(uSlabLineMore.x, 1.0, ');
    expect(roll).toContain('trans += sunNow * (slIn * uSlabSun.x * (exp(-sl1 * sl1) + exp(-sl2 * sl2)) * (');
    // Taking the four places back gives the further options' text, to the letter (and that one gives the plain small text back, above).
    const back = roll.replace('uniform vec2 uSlabRoll;\n', '').replace('smoothstep(0.2, 0.8, N.y) * uSlabRoll.x);', 'smoothstep(0.2, 0.8, N.y));')
      .replace(' && (dot(N.xz, so.xz) > 0.0 || uSlabRoll.y > 0.0)){ float slIn = dot(N.xz, so.xz) > 0.0 ? 1.0 : uSlabRoll.y;', ' && dot(N.xz, so.xz) > 0.0){')
      .replace('float slBell = slIn * (', 'float slBell = (').replace('trans += sunNow * (slIn * uSlabSun.x * (', 'trans += sunNow * (uSlabSun.x * (');
    expect(back).toBe(more);
    // It reads nothing of the frame and no clock: two numbers of the dress.
    expect(roll.split('uSlabRoll').length).toBe(5);
    const dress = readFileSync(join(__dirname, '..', 'src', 'world', 'glass', 'dress.ts'), 'utf8');
    expect(dress).toContain('const slabRoll = small && (opts.slabRoll !== undefined || opts.slabLine?.inward !== undefined);');
    // Where the dress names only one of the two, the other stands at what the glass had before: the whole fill, no inward line.
    expect(dress).toContain('if (slabRoll) own.uSlabRoll = { value: new THREE.Vector2(opts.slabRoll?.wet ?? 1, opts.slabLine?.inward ?? 0) };');
    expect(dress).toContain('if (slabMore || slabRoll) {');
  });

  // The foot's line's own numbers (the lead's orders of Dec 6, 2026, 10:05 and 10:35 AM MT; asked by the family's builder).
  it('compiles the foot\'s own sun share, sky share and width only for a dress that names one of them, and leaves every other small text to the letter', () => {
    const small = glassFrag(0, false, 'solid', false, { floorM: 0.0002, small: true });
    const more = glassFrag(0, false, 'solid', false, { floorM: 0.0002, small: true, slabMore: true });
    const roll = glassFrag(0, false, 'solid', false, { floorM: 0.0002, small: true, slabRoll: true });
    const takeBack = (text: string): string => text.replace('uniform vec3 uSlabFoot;\n', '')
      .replace('    if((uSlabLine.x > 0.0 || uSlabFoot.y > 0.0 || ', '    if((uSlabLine.x > 0.0 || ')
      .replace('float sl2 = (N.y - uSlabLine.w) / uSlabFoot.z;', 'float sl2 = (N.y - uSlabLine.w) / uSlabLine.z;')
      .replace('      float slBoth = max(exp(-sl1 * sl1) + exp(-sl2 * sl2), 1e-6); float slFoot = (exp(-sl1 * sl1) + uSlabFoot.x * exp(-sl2 * sl2)) / slBoth;\n      skyShare += slBell * (uSlabLine.x * exp(-sl1 * sl1) + uSlabFoot.y * exp(-sl2 * sl2)) / slBoth;\n', '      skyShare += uSlabLine.x * slBell;\n')
      .replace('(uSlabLineMore.y * slBell * slFoot);', '(uSlabLineMore.y * slBell);').replace('uSlabFoot.x * exp(-sl2 * sl2)) * (safePow(', 'exp(-sl2 * sl2)) * (safePow(');
    // Unnamed, no text knows the foot's numbers; named, the text is the other options' with them in it, and taking them back gives that text to the letter.
    for (const text of [small, more, roll, glassFrag(0, true)]) { expect(text).not.toContain('uSlabFoot'); expect(text).not.toContain('slFoot'); expect(text).not.toContain('slBoth'); }
    for (const [own, under] of [[{ slabFoot: true }, small], [{ slabMore: true, slabFoot: true }, more], [{ slabRoll: true, slabFoot: true }, roll]] as const) {
      const foot = glassFrag(0, false, 'solid', false, { floorM: 0.0002, small: true, ...own });
      expect(foot).not.toBe(under);
      expect(foot.split('uniform vec3 uSlabFoot;\n').length).toBe(2);
      expect(takeBack(foot)).toBe(under);
      // The foot's bell (the second: the tilt of uSlabLine.w) has its own width; the sky's line takes the rim's bell by the rim's share and the foot's by its own; the warm takes the foot's bell by the sun's share.
      expect(foot).toContain('float sl1 = (N.y - uSlabLine.y) / uSlabLine.z; float sl2 = (N.y - uSlabLine.w) / uSlabFoot.z;');
      expect(foot).toContain('      skyShare += slBell * (uSlabLine.x * exp(-sl1 * sl1) + uSlabFoot.y * exp(-sl2 * sl2)) / slBoth;\n      trans += (L.horizon + sunNow) * (uSlabLineMore.y * slBell * slFoot);');
    }
    // The sun's side is in the further options' text only: there the foot's bell takes the sun's share too, the rim's bell whole.
    expect(glassFrag(0, false, 'solid', false, { floorM: 0.0002, small: true, slabFoot: true })).not.toContain('uSlabFoot.x * exp(-sl2 * sl2)) * (safePow(');
    expect(glassFrag(0, false, 'solid', false, { floorM: 0.0002, small: true, slabMore: true, slabFoot: true })).toContain('trans += sunNow * (uSlabSun.x * (exp(-sl1 * sl1) + uSlabFoot.x * exp(-sl2 * sl2)) * (safePow(');
    expect(glassFrag(0, false, 'solid', false, { floorM: 0.0002, small: true, slabRoll: true, slabFoot: true })).toContain('trans += sunNow * (slIn * uSlabSun.x * (exp(-sl1 * sl1) + uSlabFoot.x * exp(-sl2 * sl2)) * (safePow(');
    // Three numbers of the dress, nothing of the frame and no clock; a number left out is the rim's, so naming one moves only that one.
    const dress = readFileSync(join(__dirname, '..', 'src', 'world', 'glass', 'dress.ts'), 'utf8');
    expect(dress).toContain('const slabFoot = small && (opts.slabLine?.footSun !== undefined || opts.slabLine?.footShare !== undefined || opts.slabLine?.footWidth !== undefined);');
    expect(dress).toContain('if (slabFoot) own.uSlabFoot = { value: new THREE.Vector3(opts.slabLine?.footSun ?? 1, opts.slabLine?.footShare ?? opts.slabLine?.share ?? 0, opts.slabLine?.footWidth ?? opts.slabLine?.width ?? 1) };');
    expect(dress).toContain('...(slabFoot ? { slabFoot: true } : {})');
  });

  it('LAB: the lines on a face that looks down are cut only where a small body\'s dress names it, and taking it back gives the other text to the letter', () => {
    const base = { floorM: 0.0002, small: true } as const;
    const line = '  { float lineDownAt = smoothstep(uLineDown.x, uLineDown.y, N.y); skyShare *= lineDownAt; sunShare *= lineDownAt; } // the lines on a face that looks down\n', uni = 'uniform vec2 uLineDown;\n';
    for (const own of [{}, { slabMore: true }, { thinWall: true }, { smallArrival: true }] as const) {
      const under = glassFrag(0, false, 'solid', false, { ...base, ...own }), down = glassFrag(0, false, 'solid', false, { ...base, ...own, lineDown: true });
      expect(under).not.toContain('uLineDown'); expect(under).not.toContain('lineDownAt');
      expect(down.split(line).length).toBe(2); expect(down.split(uni).length).toBe(2);
      expect(down.replace(line, '').replace(uni, '')).toBe(under);
      // The cut stands before the lines are made of the two shares.
      expect(down.indexOf(line)).toBeLessThan(down.indexOf('  vec3 lines = sunNow * ('));
    }
    // Not a small body: the word is not read.
    expect(glassFrag(0, true, undefined, undefined, { lineDown: true })).toBe(glassFrag(0, true));
    const dress = readFileSync(join(__dirname, '..', 'src', 'world', 'glass', 'dress.ts'), 'utf8');
    expect(dress).toContain('...(small && opts.lineDown ? { lineDown: true } : {})');
    expect(dress).toContain('if (opts.lineDown) own.uLineDown = { value: new THREE.Vector2(opts.lineDown[0], opts.lineDown[1]) };');
  });

  // The arrival's front reads the facing (the lead's order of Dec 6, 2026, 6:33 AM MT, item 6; accepted 10:05 AM MT).
  it('reads the arrival\'s front by the face\'s turn to the eye whichever way the view\'s line is signed', () => {
    const forms = glassFrag(0, false, 'solid', false, { floorM: 0.0002, small: true, smallArrival: true });
    // V runs from the eye to the point, so on a face turned to the eye dot(N, V) is under 0: clamped at 0 the front stood
    // at one place on the whole body and the spread only held the body back to the last 1 / (1 + spread) of the ramp.
    expect(forms).toContain(': abs(dot(N, V));\n    arrGlass = smoothstep(0.0, 1.0, uSmallArrival.x * (1.0 + uSmallArrival.w) - (1.0 - core) * uSmallArrival.w);');
    const cloud = glassFrag(0, true, 'shell', false, { arrival: true });
    expect(cloud).toContain('float turn = abs(dot(N, V));\n    float shell = smoothstep(0.0, 1.0, uArrival.x * (1.0 + uArrival.z) - (1.0 - turn) * uArrival.z);');
    for (const text of [forms, cloud]) { expect(text).not.toContain('max(dot(N, V), 0.0);\n    arrGlass'); expect(text).not.toContain('float turn = max(dot(N, V), 0.0);'); }
  });

  // A plain arrival (the lead's order of Dec 6, 2026, 10:05 AM MT: a plate's top has one turn to the eye all over).
  it('hands a plain arrival the share whose ease is the stage\'s own number, with no front and the ends whole', () => {
    const ease = (x: number) => x * x * (3 - 2 * x);
    expect(plainShare(0)).toBe(0); expect(plainShare(1)).toBe(1); expect(plainShare(-0.2)).toBe(0); expect(plainShare(1.3)).toBe(1); expect(plainShare(Number.NaN)).toBe(0);
    expect(plainShare(0.5)).toBeCloseTo(0.5, 12);
    let last = 0;
    for (let i = 1; i < 200; i++) {
      const x = i / 200, handed = plainShare(x);
      expect(ease(handed)).toBeCloseTo(x, 10);
      expect(handed).toBeGreaterThan(last); expect(handed).toBeLessThan(1); last = handed;
    }
    // Over seven even steps of a ramp the eased mix's largest step is 0.21 of the whole; the plain one's is a seventh.
    const steps = (f: (x: number) => number) => Math.max(...[0, 1, 2, 3, 4, 5, 6].map((i) => f((i + 1) / 7) - f(i / 7)));
    expect(steps(ease)).toBeGreaterThan(0.2); expect(steps((x) => ease(plainShare(x)))).toBeCloseTo(1 / 7, 10);
    const dress = readFileSync(join(__dirname, '..', 'src', 'world', 'glass', 'dress.ts'), 'utf8');
    // No front: the spread and the radius are not read, so the text's share is one number on every pixel of the body.
    expect(dress).toContain('own.uSmallArrival = { value: new THREE.Vector4(1, 0, 1, opts.arrival?.plain ? 0 : opts.arrival?.spread ?? GLASS.smallArrival.spread) };');
    expect(dress).toContain('GLASS.smallArrival.sunFloor, opts.arrival?.plain ? 0 : opts.arrival?.radiusM ?? 0) };');
    expect(dress).toContain('const share = opts.arrival?.plain ? plainShare : (x: number) => x;');
    expect(dress).toContain('set.x = share(forming.glass); set.y = share(unit(vapour)); set.z = forming.opacity;');
    // Whole and not whole are still told by the stage's own numbers, not by the handed share.
    expect(dress).toContain('const whole = forming.glass >= 1 && forming.opacity >= 1;');
  });

  it('compiles a small body\'s forming only for a dress that names `arrival`: a cover of light()\'s colours, cover out, nothing of the frame', () => {
    const small = glassFrag(0, false, 'solid', false, { floorM: 0.0002, small: true });
    const forms = glassFrag(0, false, 'solid', false, { floorM: 0.0002, small: true, smallArrival: true });
    expect(small).not.toContain('uSmallArrival'); expect(small).not.toContain('arrGlass');
    expect(glassFrag(0, true)).not.toContain('uSmallArrival'); // the large cloud keeps its own arrival
    expect(forms.split('uniform vec4 uSmallArrival, uSmallArrivalLook, uSmallGrain, uSmallDisc; uniform vec3 uSmallArrivalFill; uniform vec3 uSmallCover;\n').length).toBe(2);
    // Whole (glass 1 and opacity 1) the block is not entered: the glass is all of the pixel and the cover is nothing.
    const from = forms.indexOf('  float arrGlass = 1.0; vec4 arrMist = vec4(0.0);\n'), to = forms.indexOf('  if(uEdgeCover > 0.0){');
    expect(forms.split('  if(uSmallArrival.x < 1.0 || uSmallArrival.z < 1.0){\n').length).toBe(2);
    expect(from).toBeGreaterThan(0); expect(to).toBeGreaterThan(from);
    const block = forms.slice(from, to);
    expect(block).not.toContain('texture2D'); // it reads nothing of the frame
    expect(block).toContain('L.zenith * uSmallArrivalFill.x'); expect(block).toContain('L.sun * ('); // light()'s own colours: dark when it is
    // the vapour gathers inward (the outline first), the glass clears from the core outward
    expect(block).toContain('arrGlass = smoothstep(0.0, 1.0, uSmallArrival.x * (1.0 + uSmallArrival.w) - (1.0 - core) * uSmallArrival.w);');
    expect(block).toContain('float gather = smoothstep(0.0, 1.0, uSmallArrival.y * (1.0 + uSmallArrival.w) - core * uSmallArrival.w) * uSmallArrivalLook.x;');
    // cover out, the colour times its cover; in the sea's image by the straight alpha that image is laid with
    expect(forms).toContain('  gl_FragColor = vec4((col * arrGlass + arrMist.rgb * (1.0 - arrGlass)) * arrBody, (arrGlass + arrMist.a * (1.0 - arrGlass)) * arrBody);\n');
    expect(forms).not.toContain('  gl_FragColor = vec4(col, 1.0);\n');
    expect(forms).toContain('/ max(arrAll, 1e-6), clamp(mq / max(fwidth(mq) * -uEdgeCover, 1e-6), 0.0, 1.0) * arrAll * uSmallArrival.z); return;');
    const dress = readFileSync(join(__dirname, '..', 'src', 'world', 'glass', 'dress.ts'), 'utf8');
    expect(dress).toContain("if (!arrives) throw new Error('GlassDress.arrival: the dress named no `arrival`');");
    expect(dress).toContain('...(small && opts.arrival ? { smallArrival: true } : {})');
    expect(dress).toContain('own.uSmallArrival = { value: new THREE.Vector4(1, 0, 1, '); // whole until it is told otherwise
  });

  // A shell's forming (the lead's order of Dec 6, 2026, 6:06 PM MT): the large cloud's own text, not a second one.
  // The road from vapour to glass (fault 284; the lead's ruling of Dec 8, 2026, 9:21 PM MT): the cover's lumps, the outline's floor and the ball behind the body, each OFF until a dress names it.
  it('gives the forming cover lumps, an outline\'s floor and a ball behind the body only by a dress\'s numbers: with the glass\'s own every term is the text it was', () => {
    const forms = glassFrag(0, false, 'solid', false, { floorM: 0.0002, small: true, smallArrival: true });
    // The lumps stand inside one test of the soft width: at 0 nothing of them is run, and the cover and its light are as they were.
    expect(forms).toContain('    if(uSmallGrain.w > 0.0){\n      float grain = 0.5 + 0.5 * sin(arrAt.x + 1.5 * sin(arrAt.y + arrAt.z)) * sin(arrAt.y + 1.5 * sin(arrAt.z - arrAt.x));\n      gather *= smoothstep(0.0, uSmallGrain.w, core * abs(dot(N, V)) - uSmallGrain.y * grain) / smoothstep(0.0, uSmallGrain.w, 1.0); arrLit *= 1.0 - uSmallGrain.z * grain;\n    }\n');
    // The mist lab (Dec 15, 2026): no lumps and no shade of them still, the soft width alone, over 1 (the cover is counted against its own most, so at 1 and under the line is as it was).
    expect(GLASS.smallArrival.grain).toEqual([0, 0, 0, 1.4]);
    // The lumps stand still in the body: they read the pixel's place about the body's own origin, before the offset is flattened across the sight.
    expect(forms).toContain('    arrOff = modelMatrix[3].xyz - vWp; vec3 arrAt = arrOff * uSmallGrain.x; arrOff -= V * dot(arrOff, V);\n');
    // The floor is the least the outline's fade leaves: at 0 the larger of 0 and the fade is the fade.
    expect(forms).toContain('gather *= max(uSmallCover.z, clamp(aq / max(fwidth(aq) * uEdgeCover, 1e-6), 0.0, 1.0)); }');
    expect(GLASS.smallArrival.edgeFloor).toBe(0);
    // The ball: with no radius the step is 1 at every pixel (a length over a millionth), so the body's share is the share it had.
    expect(forms).toContain('  float arrBody = uSmallArrival.z * mix(uSmallCover.x, 1.0, smoothstep(uSmallCover.y, 1.0, length(arrOff) / max(uSmallDisc.w, 1e-6)));\n');
    expect(GLASS.smallArrival.disc[1]).toBeLessThan(1);
    const dress = readFileSync(join(__dirname, '..', 'src', 'world', 'glass', 'dress.ts'), 'utf8');
    expect(dress).toContain('own.uSmallGrain = { value: new THREE.Vector4(...(opts.arrival?.grain ?? GLASS.smallArrival.grain)) };');
    expect(dress).toContain('own.uSmallDisc = { value: new THREE.Vector4() };'); // no ball until `disc()` names one
    expect(dress).toContain('own.uSmallCover = { value: new THREE.Vector3(...(opts.arrival?.disc ?? GLASS.smallArrival.disc), opts.arrival?.edgeFloor ?? GLASS.smallArrival.edgeFloor) };');
    // The ball thins the body in the eye's pass alone (the sea's image and the back pass keep the whole body), and a body that is whole but for the ball is still blended.
    expect(dress).toContain("(own.uSmallDisc!.value as THREE.Vector4).w = as === 'glass' ? forming.disc : 0;");
    expect(dress).toContain("const whole = forming.glass >= 1 && forming.opacity >= 1 && !(as === 'glass' && forming.disc > 0);");
  });

  it('hands a shell that names `arrival` the large cloud\'s own forming, and leaves every other shell\'s text as it was', () => {
    const plain = glassFrag(0, false, 'shell', false, {}), forms = glassFrag(0, false, 'shell', false, { arrival: true });
    expect(plain).not.toContain('uArrival');
    expect(forms.split('uniform vec3 uArrival;\n').length).toBe(2);
    expect(forms).not.toContain('uSmallArrival'); // the small solid's forming is another text
    // it has no vapour: half formed it is clearing glass alone, the colour times its cover, the cover out
    expect(forms).toContain('    col = (col * shell + vapourAlone.rgb * (1.0 - shell)) * uArrival.y;\n    cover = (shell + vapourAlone.a * (1.0 - shell)) * uArrival.y;');
    expect(forms).toContain('  gl_FragColor = vec4(col, cover);\n');
    const dress = readFileSync(join(__dirname, '..', 'src', 'world', 'glass', 'dress.ts'), 'utf8');
    expect(dress).toContain("const shellArrives = opts.body === 'shell' && opts.arrival !== undefined;");
    expect(dress).toContain("...(opts.body === 'shell' && opts.arrival !== undefined ? { arrival: true } : {}),");
    expect(dress).toContain('if (shellArrives) own.uArrival = { value: new THREE.Vector3(1, 1, opts.arrival?.spread ?? GLASS.arrival.spread) };'); // whole until told
    expect(dress).toContain('if (shellArrives) { forming.glass = unit(glass); forming.opacity = unit(opacity); (own.uArrival!.value as THREE.Vector3).set(forming.glass, forming.opacity,');
    expect(GLASS.arrival.spread).toBeGreaterThan(0);
  });

  it('swells the lit rim on the side turned to light()\'s sun by a dress\'s ONE share, and at share 0 changes no number', () => {
    const read = (file: string) => readFileSync(join(__dirname, '..', 'src', 'world', file), 'utf8');
    const dress = read('glass/dress.ts'), pipeline = read('pipeline.ts');
    for (const src of [glassFrag(0, true), glassFrag(1, false, 'solid', false), glassFrag(0, false, 'shell', false)]) {
      expect(src).toContain('uniform vec4 uRimLit; uniform float uRimLitGain;');
      // The side: light()'s own direction against the face's outer normal, nothing by vertex; the share times it.
      expect(src).toContain('  float litSide = uRimLit.x * smoothstep(uRimLit.y, uRimLit.z, dot(N, L.sunDir));');
      // Share 0: the branch is not entered and the lines are times exactly 1.
      expect(src).toContain('  if(litSide > 0.0){ skyShare = safePow(max(skyShare, 0.0), 1.0 - uRimLit.w * litSide); sunShare = safePow(max(sunShare, 0.0), 1.0 - uRimLit.w * litSide); }');
      expect(src).toContain('  lines *= 1.0 + uRimLitGain * litSide;');
      // Before the lines are summed, and after the dress's dimming: once each.
      expect(src.indexOf('float litSide =')).toBeLessThan(src.indexOf('  vec3 lines = sunNow'));
      expect(src.indexOf('lines *= 1.0 + uRimLitGain * litSide;')).toBeGreaterThan(src.indexOf('lines *= mix(1.0, max(uRimFacing.y'));
      expect(src.split('uRimLitGain * litSide').length).toBe(2);
    }
    // The glass's own share is none; a dress hands its own only where it names one; the gain is the glass's alone.
    expect(GLASS.rimLit.share).toBe(0);
    expect(pipeline).toContain('uRimLit: { value: rimLitOf(GLASS.rimLit.share) }, uRimLitGain: { value: GLASS.rimLit.gain },');
    expect(dress).toContain('  if (opts.rimLit !== undefined) own.uRimLit = { value: rimLitOf(opts.rimLit) };');
    expect(rimLitOf(0).toArray()).toEqual([0, GLASS.rimLit.from, GLASS.rimLit.to, GLASS.rimLit.wide]);
    expect(rimLitOf(1).x).toBe(1); expect(rimLitOf(7).x).toBe(1); expect(rimLitOf(-1).x).toBe(0);
    // The band at share 1, on a face turned whole to the sun: the lines' share of the light (0 to 1, thin toward the
    // outline) is raised to at most a quarter of its power, so the line's skirt at a hundredth of its top stands at
    // a third of it or more (the hairline becomes a band), and the light is several times as much. The far side is
    // left alone: the swell begins at a facing over 0, well under the facing at which it is whole.
    expect(1 - GLASS.rimLit.wide).toBeGreaterThan(0); expect(1 - GLASS.rimLit.wide).toBeLessThanOrEqual(0.25);
    expect(Math.pow(0.01, 1 - GLASS.rimLit.wide)).toBeGreaterThan(1 / 3);
    expect(GLASS.rimLit.gain).toBeGreaterThanOrEqual(4);
    expect(GLASS.rimLit.from).toBeGreaterThan(0); expect(GLASS.rimLit.to).toBeGreaterThan(GLASS.rimLit.from + 0.25); expect(GLASS.rimLit.to).toBeLessThanOrEqual(1);
  });

  it('has a door behind the preloader: one program a call by a draw of no triangles, nothing cleared, "more" until all are made', () => {
    // A renderer that only writes down what it is asked to draw: the dress's mesh, its material, how many of its indices, and whether a clear would come first.
    const drawn: { material: ShaderMaterial; count: number; autoClear: boolean }[] = [];
    const renderer = { autoClear: true, render(scene: { children: { material: ShaderMaterial; geometry: { drawRange: { count: number } } }[] }) { const mesh = scene.children[0]!; drawn.push({ material: mesh.material, count: mesh.geometry.drawRange.count, autoClear: renderer.autoClear }); } };
    const card = renderer as unknown as WebGLRenderer;
    const tetra = { positions: new Float32Array([0, 0, 0, 1, 0, 0, 0, 1, 0, 0, 0, 1]), normals: new Float32Array([-1, -1, -1, 1, 0, 0, 0, 1, 0, 0, 0, 1]), indices: new Uint32Array([0, 2, 1, 0, 1, 3, 0, 3, 2, 1, 2, 3]), radius: 1 };
    const plain = dressGlass(card, tetra, { body: 'solid', grade: 'light' }), ringed = dressGlass(card, tetra, { body: 'solid', grade: 'light', blur: 1, edgeRingPx: 1 });
    // No pipeline stands on the renderer: nothing to make a program from, nothing drawn, and the part is to be met again.
    expect(plain.warmBuffers()).toBe(true); expect(plain.warmBuffers()).toBe(true);
    expect(drawn.length).toBe(0);
    publishGlass(card, {});
    try {
      // Three programs (the mirror's, the back's, the glass's), one a call, each answered true: the dress DREW (the
      // lead's ruling of Dec 7, 2026, 7:52 PM MT); then the door is shut, draws nothing and answers false.
      expect([plain.warmBuffers(), plain.warmBuffers(), plain.warmBuffers(), plain.warmBuffers(), plain.warmBuffers()]).toEqual([true, true, true, false, false]);
      expect(drawn.length).toBe(GLASS_PASSES.length);
      expect(new Set(drawn.map((d) => d.material)).size).toBe(GLASS_PASSES.length);
      // A dress with a grown ring has the ring's program as a fourth.
      expect([ringed.warmBuffers(), ringed.warmBuffers(), ringed.warmBuffers(), ringed.warmBuffers(), ringed.warmBuffers()]).toEqual([true, true, true, true, false]);
      expect(drawn.length).toBe(2 * GLASS_PASSES.length + 1);
      expect(drawn[drawn.length - 1]!.material.defines).toMatchObject({ GLASS_RING: 1 });
      // Every draw is of no triangles and clears nothing; after it the renderer and the mesh are as they were.
      for (const d of drawn) { expect(d.count).toBe(0); expect(d.autoClear).toBe(false); }
      expect(renderer.autoClear).toBe(true);
      // The door's materials are the ones a frame's draw takes: the first draw of a pass makes none anew.
      const before = drawn.length;
      expect(plain.draw({ name: 'glass', camera: {} as never }, [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1])).toBe(true);
      expect(drawn.length).toBe(before + 1);
      expect(drawn[before]!.count).toBe(Infinity);
      expect(drawn.slice(0, GLASS_PASSES.length).map((d) => d.material)).toContain(drawn[before]!.material);
      // BY THE PASS'S NAME (the family's count of Dec 7, 2026, 9:21 AM MT): the door asked with a pass meets that pass's
      // material alone (the ring with the glass's, and `over-glass` is the glass's), so a dress drawn in one pass links
      // nothing no frame draws; what a pass's call met, the whole door does not meet again.
      const one = dressGlass(card, tetra, { body: 'solid', grade: 'light', blur: 1, edgeRingPx: 1 }), at = drawn.length;
      try {
        expect([one.warmBuffers('glass'), one.warmBuffers(GLASS_OVER_PASS), one.warmBuffers('glass')]).toEqual([true, true, false]);
        expect(drawn.length).toBe(at + 2);
        expect(drawn[at + 1]!.material.defines).toMatchObject({ GLASS_RING: 1 });
        expect([one.warmBuffers('mirror'), one.warmBuffers('mirror')]).toEqual([true, false]);
        expect([one.warmBuffers(), one.warmBuffers()]).toEqual([true, false]);
        expect(new Set(drawn.slice(at).map((d) => d.material)).size).toBe(GLASS_PASSES.length + 1);
      } finally { one.dispose(); }
    } finally { publishGlass(card, null); plain.dispose(); ringed.dispose(); }
  });

  // seam (world), the lead's ruling of Dec 7, 2026, 10:57 PM MT: a thing forming through its levels wears a dress a
  // level, and each dress made the mesh's four or five buffers again at its first draw, in sight.
  it('keeps one geometry to a mesh object however many dresses it wears, and ends it once, with the mesh\'s last dress', () => {
    const seen: { addEventListener(name: string, heard: () => void): void; drawRange: { count: number } }[] = [];
    const renderer = { autoClear: true, render(scene: { children: { geometry: (typeof seen)[number] }[] }) { seen.push(scene.children[0]!.geometry); } };
    const card = renderer as unknown as WebGLRenderer;
    const tetra = () => ({ positions: new Float32Array([0, 0, 0, 1, 0, 0, 0, 1, 0, 0, 0, 1]), normals: new Float32Array([-1, -1, -1, 1, 0, 0, 0, 1, 0, 0, 0, 1]), indices: new Uint32Array([0, 2, 1, 0, 1, 3, 0, 3, 2, 1, 2, 3]), radius: 1 });
    const mesh = tetra(), copy = tetra();
    const first = dressGlass(card, mesh, { body: 'solid', grade: 'light' }), second = dressGlass(card, mesh, { body: 'solid', grade: 'light', blur: 1, arrival: {} }), other = dressGlass(card, copy, { body: 'solid', grade: 'light' });
    publishGlass(card, {});
    try {
      const identity = [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1], pass = { name: 'glass', camera: {} as never };
      for (const dress of [first, second, other]) expect(dress.draw(pass, identity)).toBe(true);
      // Two dresses of one mesh object draw the same geometry (its buffers go to the card once); a copy of equal numbers is another mesh.
      expect(seen[1]).toBe(seen[0]);
      expect(seen[2]).not.toBe(seen[0]);
      let ended = 0; seen[0]!.addEventListener('dispose', () => { ended += 1; });
      // The door's range on the shared geometry is given back inside its call: the other dress still draws the mesh whole.
      while (first.warmBuffers()) { /* one program a call */ }
      expect(second.draw(pass, identity)).toBe(true);
      expect(seen[seen.length - 1]!.drawRange.count).toBe(Infinity);
      // Ended once, with the last dress: the first let go (and let go again) leaves the second its buffers.
      first.dispose(); first.dispose();
      expect(ended).toBe(0);
      expect(second.draw(pass, identity)).toBe(true);
      expect(seen[seen.length - 1]).toBe(seen[0]);
      second.dispose();
      expect(ended).toBe(1);
      // A dress made after the last one went starts a geometry of its own.
      const again = dressGlass(card, mesh, { body: 'solid', grade: 'light' });
      try { expect(again.draw(pass, identity)).toBe(true); expect(seen[seen.length - 1]).not.toBe(seen[0]); } finally { again.dispose(); }
      expect(ended).toBe(1);
    } finally { publishGlass(card, null); first.dispose(); second.dispose(); other.dispose(); }
  });

  it('hands the floor as a value, no word of the text: two dresses that differ by their floor alone are drawn by the same texts, each with its own floor', () => {
    // The lead's ruling of Dec 7, 2026, 1:54 PM MT: a floor written into the text made two programs for every radius.
    const drawn: ShaderMaterial[] = [];
    const renderer = { autoClear: true, render(scene: { children: { material: ShaderMaterial }[] }) { drawn.push(scene.children[0]!.material); } };
    const card = renderer as unknown as WebGLRenderer;
    const tetra = { positions: new Float32Array([0, 0, 0, 1, 0, 0, 0, 1, 0, 0, 0, 1]), normals: new Float32Array([-1, -1, -1, 1, 0, 0, 0, 1, 0, 0, 0, 1]), indices: new Uint32Array([0, 2, 1, 0, 1, 3, 0, 3, 2, 1, 2, 3]), radius: 1 };
    const dresses = [dressGlass(card, tetra, { body: 'solid', grade: 'light', floorM: 0.001 }), dressGlass(card, tetra, { body: 'solid', grade: 'light', floorM: 0.004 }), dressGlass(card, tetra, { body: 'solid', grade: 'light' })];
    publishGlass(card, {});
    try {
      for (const dress of dresses) { while (dress.warmBuffers()) { /* one program a call */ } }
      const count = GLASS_PASSES.length, of = (at: number) => drawn.slice(at * count, (at + 1) * count);
      expect(drawn.length).toBe(3 * count);
      expect(of(0).map((material) => material.fragmentShader)).toEqual(of(1).map((material) => material.fragmentShader));
      const bent = (at: number) => of(at).filter((material) => material.fragmentShader.includes('max(vR'));
      for (const [at, floorM] of [[0, 0.001], [1, 0.004], [2, GLASS.floorM]] as const) {
        expect(bent(at).length).toBe(2); // the glass's and the mirror's
        for (const material of bent(at)) { expect(material.fragmentShader).toContain('float R = max(vR, uFloorM);'); expect(material.uniforms.uFloorM!.value).toBe(floorM); }
      }
    } finally { publishGlass(card, null); for (const dress of dresses) dress.dispose(); }
  });

  it('meets a forming dress at its door once: the forming draw takes the door\'s own material at the door\'s own version, so the forming state has no program of its own to make', () => {
    // three asks the card for a program when a material is first drawn and again only when its version moves
    // (WebGLRenderer `setProgram`); a dress sets its forming state (the blend, `transparent`) on the material in hand
    // and moves no version. So the door's list is the whole of it for a dress that names `arrival`, shell or solid.
    const drawn: { material: ShaderMaterial; version: number; transparent: boolean }[] = [];
    const renderer = { autoClear: true, render(scene: { children: { material: ShaderMaterial }[] }) { const m = scene.children[0]!.material; drawn.push({ material: m, version: m.version, transparent: m.transparent }); } };
    const card = renderer as unknown as WebGLRenderer;
    const tetra = { positions: new Float32Array([0, 0, 0, 1, 0, 0, 0, 1, 0, 0, 0, 1]), normals: new Float32Array([-1, -1, -1, 1, 0, 0, 0, 1, 0, 0, 0, 1]), indices: new Uint32Array([0, 2, 1, 0, 1, 3, 0, 3, 2, 1, 2, 3]), radius: 1 };
    const unit = [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1];
    publishGlass(card, {});
    for (const body of ['solid', 'shell'] as const) {
      const dress = dressGlass(card, tetra, body === 'solid' ? { body, grade: 'light', blur: 1, arrival: {} } : { body, grade: 'light', arrival: {} });
      try {
        drawn.length = 0;
        while (dress.warmBuffers()) { /* one program a call */ }
        const door = new Map(drawn.map((d) => [d.material, d.version]));
        expect(door.size).toBe(GLASS_PASSES.length);
        for (const [glass, whole] of [[0.4, false], [1, true], [0.2, false]] as const) {
          dress.arrival(glass, glass, glass);
          for (const name of ['mirror', 'glass'] as const) {
            drawn.length = 0;
            expect(dress.draw({ name, camera: {} as never }, unit)).toBe(true);
            expect(door.get(drawn[0]!.material)).toBe(drawn[0]!.version); // the door's material, its version unmoved
            if (name === 'glass') expect(drawn[0]!.transparent).toBe(!whole); // and the state did change
          }
        }
      } finally { dress.dispose(); }
    }
    publishGlass(card, null);
  });

  // The swirl about a fire's core (the lead's order of Dec 7, 2026, 3:38 AM MT and ruling of 4:06 AM MT; the family's sheets 47 to 49): the seam, not the look.
  it('carries the fire\'s swirl by dress as uniforms, 0 where a dress names none, and its text stands inside the core\'s braces with one guarded arctangent a layer', () => {
    const drawn: ShaderMaterial[] = [];
    const renderer = { autoClear: true, render(scene: { children: { material: ShaderMaterial }[] }) { drawn.push(scene.children[0]!.material); } };
    const card = renderer as unknown as WebGLRenderer;
    const tetra = { positions: new Float32Array([0, 0, 0, 1, 0, 0, 0, 1, 0, 0, 0, 1]), normals: new Float32Array([-1, -1, -1, 1, 0, 0, 0, 1, 0, 0, 0, 1]), indices: new Uint32Array([0, 2, 1, 0, 1, 3, 0, 3, 2, 1, 2, 3]), radius: 1 };
    const fire = { rgb: [4, 3, 2], radiusM: 1, bodyShare: 0.4, skinShare: 0, skinTimes: 1, low: 0, reach: 1, root: 0, rootReach: 1, climb: 0, glint: 0, glintPower: 1, dome: 0, ballRim: 0, ballRimThin: 1, coreReach: 0.5, coreLeast: 0.1 };
    const of = (swirl?: object) => {
      const dress = dressGlass(card, tetra, { body: 'solid', grade: 'light', small: true, fire: { ...fire, ...(swirl ? { swirl } : {}) } } as never);
      drawn.length = 0;
      while (dress.warmBuffers() === true);
      const glass = drawn[drawn.length - 1]!.uniforms;
      dress.dispose();
      return { swirl: (glass.uFireSwirl.value as { toArray(): number[] }).toArray(), tint: (glass.uFireSwirlTint.value as { toArray(): number[] }).toArray() };
    };
    publishGlass(card, {});
    try {
      // No swirl named: the amount is 0, and the text's one guard (`uFireSwirl.x > 0.0`) runs nothing of it.
      expect(of()).toEqual({ swirl: [0, 0, 0, 0], tint: [1, 1, 1, 2] });
      expect(of({ amount: 16, threads: [24, 58], white: 0.45, ridge: 4, tint: [1, 0.97, 0.85] })).toEqual({ swirl: [16, 24, 58, 0.45], tint: [1, 0.97, 0.85, 4] });
      expect(of({ amount: 4, threads: [24, 0], white: 0, ridge: 2 })).toEqual({ swirl: [4, 24, 0, 0], tint: [1, 1, 1, 2] });
    } finally { publishGlass(card, null); }
    const own = { floorM: 0.1, small: true, body: 0, fire: true } as const, fired = glassFrag(0, false, 'solid', false, own), plain = glassFrag(0, false, 'solid', false, { ...own, fire: false });
    // Declared with the fire's own uniforms, and so in no text that compiles no fire.
    expect(fired).toContain('uniform vec4 uFireSwirl, uFireSwirlTint;');
    expect(plain).not.toContain('uFireSwirl'); expect(plain).not.toContain('fireHash');
    // Inside the core's braces: after the core's own row, before the brace that shuts it, so it is met only where a dress names a core.
    const rows = fired.split('\n'), core = rows.findIndex((row) => row.trim().startsWith('if(uFireCore.x > 0.0){')), from = rows.findIndex((row) => row.trim() === 'if(uFireSwirl.x > 0.0){');
    expect(core).toBeGreaterThan(0); expect(from).toBeGreaterThan(core);
    const to = rows.findIndex((row, n) => n > from && row === '      }'), text = rows.slice(from, to + 1).join('\n');
    expect(rows[to + 1]).toBe('    }'); // the core's own brace shuts right after the swirl's
    expect(rows.slice(core + 1, from).filter((row) => /^ {4}\}/.test(row))).toEqual([]);
    // One arctangent in the text, the guarded one, inside the loop of the two layers; no bare one, no bare power, no sine of a large number for chance.
    expect(text.match(/safeAtan\(/g)!.length).toBe(1);
    expect(text).not.toMatch(/[^A-Za-z]atan\(|[^A-Za-z]pow\(|fract\(sin\(/);
    expect(text).toContain('for(int k = 0; k < 2; k++){');
    expect(text).toContain('if(n < 1.0) continue;'); // a layer with no threads is left out
    // The arms gather the threads' strength along the first layer's own turn; the sparks stand along the threads and there is no grid of them.
    expect(text).toContain(`if(k == 0){ e = 0.5 + 0.5 * cos(6.2831853 * u * ${FIRE_SWIRL.arms[0].toFixed(1)} / n + 1.0); e *= e; }`);
    // Restated Dec 13, 2026 (the swirl's own flow, D1187; tests/glass-swirl-flow.test.ts): the sparks' cell is taken within the run where the swirl flows, and as it was where it does not. Old: 'fireHash(floor(q) * 37.7 + id * 91.3 + c)'.
    expect(text).toContain('fireHash((flows ? mod(floor(q), qp) : floor(q)) * 37.7 + id * 91.3 + c)');
    expect(text).not.toContain('vec2 sg = ');
    expect(FIRE_SWIRL.arms[1]).toBeGreaterThan(0); expect(FIRE_SWIRL.arms[1]).toBeLessThan(1);
    // It only adds to the fire, times the dress's amount.
    expect(text).toContain('fire += uFire.rgb * uFireSwirlTint.rgb * ');
    expect(text).toContain(' * uFireSwirl.x * (thr + ');
  });

  // A line of light along a ray's middle (the family's ask; the lead's yes of Dec 7, 2026, 5:22 AM MT): the seam alone, two numbers by dress. The glass's own text reads neither.
  it('hands a ray\'s line by dress to the solid\'s text as two numbers, 0 and 0 where a dress names none, declared only where a fire is compiled', () => {
    const drawn: ShaderMaterial[] = [];
    const renderer = { autoClear: true, render(scene: { children: { material: ShaderMaterial }[] }) { drawn.push(scene.children[0]!.material); } };
    const card = renderer as unknown as WebGLRenderer;
    const tetra = { positions: new Float32Array([0, 0, 0, 1, 0, 0, 0, 1, 0, 0, 0, 1]), normals: new Float32Array([-1, -1, -1, 1, 0, 0, 0, 1, 0, 0, 0, 1]), indices: new Uint32Array([0, 2, 1, 0, 1, 3, 0, 3, 2, 1, 2, 3]), radius: 1 };
    const fire = { rgb: [4, 3, 2], radiusM: 1, bodyShare: 0.4, skinShare: 0, skinTimes: 1, low: 0, reach: 1, root: 0, rootReach: 1, climb: 0, glint: 0, glintPower: 1, dome: 0, ballRim: 0, ballRimThin: 1 };
    const of = (rayLine?: object) => {
      const dress = dressGlass(card, tetra, { body: 'solid', grade: 'light', small: true, fire: { ...fire, ...(rayLine ? { rayLine } : {}) } } as never);
      drawn.length = 0;
      while (dress.warmBuffers() === true);
      const line = (drawn[drawn.length - 1]!.uniforms.uFireRayLine.value as { toArray(): number[] }).toArray();
      dress.dispose();
      return line;
    };
    publishGlass(card, {});
    try {
      expect(of()).toEqual([0, 0]);
      expect(of({ amount: 2.5, thin: 0.125 })).toEqual([2.5, 0.125]);
    } finally { publishGlass(card, null); }
    const own = { floorM: 0.1, small: true, body: 0, fire: true } as const, fired = glassFrag(0, false, 'solid', false, own), plain = glassFrag(0, false, 'solid', false, { ...own, fire: false });
    expect(fired).toContain('uniform vec2 uFireRayLine;');
    expect(plain).not.toContain('uFireRayLine');
  });

  // The ball's wall by dress (the lead's ruling of Dec 7, 2026, 6:32 AM MT): the soft rise at the ball's outline cut inside a named share of the radius, thinned over the top, in its own colour. Five numbers and a colour by dress.
  it('hands the ball\'s wall by dress to the solid\'s text, 0 and white where a dress names none (the text then leaves the rise as it was), declared only where a fire is compiled', () => {
    const drawn: ShaderMaterial[] = [];
    const renderer = { autoClear: true, render(scene: { children: { material: ShaderMaterial }[] }) { drawn.push(scene.children[0]!.material); } };
    const card = renderer as unknown as WebGLRenderer;
    const tetra = { positions: new Float32Array([0, 0, 0, 1, 0, 0, 0, 1, 0, 0, 0, 1]), normals: new Float32Array([-1, -1, -1, 1, 0, 0, 0, 1, 0, 0, 0, 1]), indices: new Uint32Array([0, 2, 1, 0, 1, 3, 0, 3, 2, 1, 2, 3]), radius: 1 };
    const fire = { rgb: [4, 3, 2], radiusM: 1, bodyShare: 0.4, skinShare: 0, skinTimes: 1, low: 0, reach: 1, root: 0, rootReach: 1, climb: 0, glint: 0, glintPower: 1, dome: 0, ballRim: 0, ballRimThin: 1 };
    const of = (wall?: object) => {
      const dress = dressGlass(card, tetra, { body: 'solid', grade: 'light', small: true, fire: { ...fire, ...(wall ? { wall } : {}) } } as never);
      drawn.length = 0;
      while (dress.warmBuffers() === true);
      const u = drawn[drawn.length - 1]!.uniforms, told = [(u.uFireWall.value as { toArray(): number[] }).toArray(), (u.uFireWallTint.value as { toArray(): number[] }).toArray()];
      dress.dispose();
      return told;
    };
    publishGlass(card, {});
    try {
      expect(of()).toEqual([[0, 0, 0, 0], [1, 1, 1]]);
      expect(of({ in: 0.875, rise: 0.125, topIn: 0.9375, top: 0.25, tint: [1, 0.75, 0.5] })).toEqual([[0.875, 0.125, 0.9375, 0.25], [1, 0.75, 0.5]]);
    } finally { publishGlass(card, null); }
    const own = { floorM: 0.1, small: true, body: 0, fire: true } as const, fired = glassFrag(0, false, 'solid', false, own), plain = glassFrag(0, false, 'solid', false, { ...own, fire: false });
    expect(fired).toContain('uniform vec4 uFireWall; uniform vec3 uFireWallTint;');
    // No wall named (.y 0): the one branch is not entered, so the rise and the lines' colour are as they were.
    expect(fired).toContain('if(uFireWall.y > 0.0){');
    expect(fired).toContain('vec3 fireWall = vec3(1.0);');
    expect(fired).toContain('lines *= fireWall;');
    expect(plain).not.toContain('uFireWall');
    expect(plain).not.toContain('fireWall');
  });

  // The suns' deeper orange (the lead's ruling of Dec 8, 2026, 10:30 PM MT; the family's form and numbers): two terms of a
  // fire's body, each nothing until a dress names it.
  it('gives a fire a deeper colour away from its core and a share of its red off its blue only by a dress\'s numbers: with none the light is the light it was', () => {
    const own = { floorM: 0.1, small: true, body: 0, fire: true } as const, fired = glassFrag(0, false, 'solid', false, own), plain = glassFrag(0, false, 'solid', false, { ...own, fire: false });
    // Away from the core: the body's own glass over more of the way, by the core's bell. At 0 the term is e to the 0, a 1 the light is multiplied by.
    const core = fired.split('\n').find((row) => row.trim().startsWith('if(uFireCore.x > 0.0){'))!;
    expect(core.endsWith('float fcb = exp(-dot(fcd, fcd) / fcw); fire *= mix(uFireCore.y, 1.0, fcb) * exp(-uAbsorb * (fRa * uFireCore.z * (1.0 - fcb)));')).toBe(true);
    // The red's share off the blue: one line, right after the body's colour is made, in a fire's text alone. At a share of 0 it takes 0 off.
    const gold = "  col.b -= uFireGold.x * clamp(col.r - uFireGold.y, 0.0, uFireGold.z) * bodyIn;";
    expect(fired.split(gold).length).toBe(2);
    expect(fired.indexOf(gold)).toBeGreaterThan(fired.indexOf('  vec3 col = mix((mix(trans, refl2, min(F2, 1.0)) + lines) * exp(-uAbsorb * '));
    expect(fired.slice(fired.indexOf('  vec3 col = mix('), fired.indexOf(gold)).split('\n').filter((row) => !row.trim().startsWith('//')).length).toBe(2); // no line of text between the two rows
    expect(plain).not.toContain('uFireGold'); expect(plain).not.toContain('uFireCore');
    expect(fired.replace(/^  col\.b -= uFireGold.*\n/m, '').split('uFireGold').length).toBe(2); // declared once, read in that one line
    const dress = readFileSync(join(__dirname, '..', 'src', 'world', 'glass', 'dress.ts'), 'utf8');
    expect(dress).toContain('own.uFireCore = { value: new THREE.Vector3(f.coreReach ?? 0, f.coreLeast ?? 1, f.coreDeep ?? 0) };');
    expect(dress).toContain('own.uFireGold = { value: new THREE.Vector3(...(f.gold ?? [0, 0, 0])) };');
    // The core's place unturned (the lead's rulings of Dec 8, 9:28 PM, and Dec 9, 12:02 AM MT): between the body's axes and the world's by a named share, in the slot of uFireEdge no text read. At 0 the place is the body's own, as before.
    // Restated Dec 13, 2026 (D1187): a swirl that flows stands in the world's axes and its core with it, so the share is whole there; with no flow it is uFireEdge.y as before. Old end of the line: 'uFireEdge.y));'.
    expect(core).toContain('+ mix(mat3(modelMatrix) * uFireCoreAt * fRb, uFireCoreAt * (fRb * length(modelMatrix[0].xyz)), max(uFireEdge.y, uFireSwirlFlow.y > 0.0 ? 1.0 : 0.0)));');
    expect(fired.split('uFireEdge.y').filter((_, n) => n > 0).length).toBe(2); // the line, and the note over it
    expect(dress).toContain('own.uFireEdge = { value: new THREE.Vector4(f.raySide ?? 0, f.coreUnturned ?? 0, f.mirror ?? 1, f.under ?? 0) };');
  });
});
