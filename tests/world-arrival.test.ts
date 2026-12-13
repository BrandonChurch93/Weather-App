import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { glassFrag } from '../src/world/glass/shaders';
import { GLASS } from '../src/world/glass/settings';

// The sculpture's arrival (MOTION 9.1 and 9.3; WorldArrival in src/core/frame.ts): the glass clouds over into
// vapour from its outline inward and clears from its core outward. The shell's half is the text's end and the
// pipeline's hand-over; the picture is measured on the page (tests/motion-world-reads.mjs, lab/glass/arrival-strip.mjs).
describe('the shell reads the sculpture\'s arrival', () => {
  const asked = glassFrag(0, true, 'shell', true, { vapour: 'lift', outlinePx: GLASS.outlineCoverPx, arrival: true });
  const plain = glassFrag(0, true, 'shell', true, { vapour: 'lift', outlinePx: GLASS.outlineCoverPx });

  it('a text that does not ask for it holds no line of it', () => {
    expect(plain).not.toContain('uArrival');
    expect(plain).not.toContain('vapourAlone');
    expect(plain).toContain('gl_FragColor = vec4(col, 1.0);');
    for (const text of [glassFrag(0, false, 'solid', false), glassFrag(1, false), glassFrag(2, false)]) expect(text).not.toContain('uArrival');
  });

  it('a text that asks reads it only while an arrival runs', () => {
    expect(asked).toContain('uniform vec3 uArrival;');
    // The whole body (glass 1, opacity 1) takes neither block: the cover stays 1 and the colour is untouched.
    expect(asked).toContain('float cover = 1.0;\n  if(uArrival.x < 1.0 || uArrival.y < 1.0){');
    expect(asked).toContain('gl_FragColor = vec4(col, cover);');
    expect(asked).not.toContain('gl_FragColor = vec4(col, 1.0);');
    // The wall's vapour on the straight ray: while the glass is clouded, and at a seam (tests/world-seam-mass.test.ts).
    expect(asked).toContain('if(dot(dc, dc) < 0.5){\n#if OWN_SHAPE == 1\n    vec4 wallVap = vec4(0.0);\n    if(seamAt > 0.0 || uArrival.x < 1.0){');
    expect(asked).toContain('if(uArrival.x < 1.0) vapourAlone = wallVap;');
  });

  it('the text that asks differs from the plain one by its own lines alone', () => {
    // What the plain text holds and the asking one does not: its last line (the cover) and the lines that start the
    // vapour's ray on the inner wall, which the asking text starts from its own eased ray.
    const gone = plain.split('\n').filter((line) => !asked.split('\n').includes(line));
    for (const line of gone) expect(line === '  gl_FragColor = vec4(col, 1.0);' || line === '    if(seamAt > 0.0){' || line.includes('marchVapour(P2, dc,') || line.includes('length(P2 - cameraPosition) - uVHalfRef')).toBe(true);
    // What the asking text adds names its own values.
    const added = asked.split('\n').filter((line) => !plain.split('\n').includes(line));
    const own = ['uArrival', 'vapourAlone', 'vapourFrom', 'cover', 'marchVapour(Wp, V,', 'length(Wp - cameraPosition)', 'float turn', 'float shell', '#if VAPOUR_AT', '#elif VAPOUR_AT', '#else', '#endif', '}'];
    for (const line of added) expect(own.some((word) => line.includes(word)), line).toBe(true);
    // At rest the eased ray is the old one: its two values are set to the inner wall's and changed only under the guard.
    expect(asked).toContain('vec3 vapourFrom = P2, vapourDir = dc;\n  if(uArrival.x < 1.0){ vapourFrom = mix(Wp, P2, uArrival.x); vapourDir = safeNormalize(mix(V, dc, uArrival.x)); }');
  });

  it('the march and its key fill the wall while the glass is clouded', () => {
    const march = glassFrag(0, false, 'shell', true, { vapour: 'march', arrival: true });
    const key = glassFrag(0, false, 'shell', true, { vapour: 'key', arrival: true });
    expect(march).toContain('gl_FragColor = marchVapour(Wp, V, uVSteps, ign(gl_FragCoord.xy)); return;');
    expect(key).toContain('gl_FragColor = vec4(length(Wp - cameraPosition) - uVHalfRef, 0.0, 0.0, 1.0); return;');
  });

  it('the outline runs ahead by a named share', () => {
    expect(GLASS.arrival.spread).toBeGreaterThanOrEqual(0);
    // The shell's share at a place: 1 everywhere when the glass is clear, 0 everywhere when it is gone, and at the
    // outline never more than where the body faces the eye (the same arithmetic as the text's).
    const smooth = (x: number) => { const t = Math.min(Math.max(x, 0), 1); return t * t * (3 - 2 * t); };
    const shell = (glass: number, turn: number) => smooth(glass * (1 + GLASS.arrival.spread) - (1 - turn) * GLASS.arrival.spread);
    for (const turn of [0, 0.25, 0.5, 1]) { expect(shell(1, turn)).toBe(1); expect(shell(0, turn)).toBe(0); }
    for (const glass of [0.1, 0.3, 0.5, 0.7, 0.9]) expect(shell(glass, 0)).toBeLessThanOrEqual(shell(glass, 1));
    expect(asked).toContain('float shell = smoothstep(0.0, 1.0, uArrival.x * (1.0 + uArrival.z) - (1.0 - turn) * uArrival.z);');
  });

  it('the pipeline hands the sculpture\'s arrival to the shell and to the vapour, and blends only while it runs', () => {
    const lines = readFileSync('src/world/pipeline.ts', 'utf8').split('\n').map((line) => line.trim());
    expect(lines).toContain('const arrival = glass?.arrival ?? null;');
    expect(lines).toContain('const arrivalWhole = arrival === null || (arrival.glass >= 1 && arrival.opacity >= 1);');
    expect(lines).toContain("arrivalU.uArrival.value.set(arrival?.glass ?? 1, arrival?.opacity ?? 1, GLASS.arrival.spread);");
    // LAB (Dec 13, 2026, D1351 item 2): the shell and its vapour are cut by the opacity to a power over 1; a whole body is times exactly 1
    expect(lines).toContain('arrivalU.uArrival.value.y = Math.pow(arrivalU.uArrival.value.y, 1 + GLASS.arrival.thin);');
    expect(GLASS.arrival.thin).toBeGreaterThanOrEqual(0);
    expect(Math.pow(1, 1 + GLASS.arrival.thin)).toBe(1);
    expect(lines).toContain('for (const m of [glassMat, glassMirrorMat]) { m.blending = arrivalWhole ? THREE.NormalBlending : THREE.CustomBlending; m.transparent = !arrivalWhole; }');
    expect(lines).toContain('updateVapourUniforms(vapOwn, vapourFrame);');
  });
});
