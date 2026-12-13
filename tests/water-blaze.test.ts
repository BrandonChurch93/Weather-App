import { describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { BLAZE, BLAZE_FRONT_FAR_GLSL, BLAZE_FRONT_GLSL, BLAZE_FRONT_SKY_GLSL, BLAZE_GLSL, blazeFrontFarGlsl, blazeGlsl, blazeRead } from '../src/world/water/blaze';
import { backgroundFrag } from '../src/world/water/shaders';
import { WATER } from '../src/world/water/settings';
import { MOON_BALL } from '../src/world/family/settings';

// Approved Desktop 08 Moon holds a bright broken blaze on the water under the ball; ours held a thin pale line of the
// ball's rim. A first form: on a frame that stands the Moon screen's ball the sea reads the ball's lit part itself,
// each place by its own wave's tilt, and holds its light where the read meets it.
describe('the blaze on the water under the Moon screen\'s ball', () => {
  const frag = backgroundFrag(WATER.trains);
  const ball = (values: Record<string, unknown>) => ({ part: 'moon-ball', at: { position: [1, 3, -8], scale: [2, 2, 2] }, box: [1, 1, 1], values });
  const other = { part: 'sunny-orb', at: { position: [0, 2, -8], scale: [1, 1, 1] }, box: [1, 1, 1], values: { lit: 1 } };

  it('is read on a frame that stands the ball with a lit part, and on no other', () => {
    expect(BLAZE.part).toBe(MOON_BALL.screen.row);
    expect(blazeRead([other]).ball[3]).toBe(0);
    expect(blazeRead([]).ball[3]).toBe(0);
    expect(blazeRead([ball({ lit: 0 })]).ball[3]).toBe(0);
    expect(blazeRead([ball({})]).ball[3]).toBe(0);
    expect(blazeRead([other, ball({ lit: 0.16 })]).ball[3]).toBeGreaterThan(0);
    expect(blazeRead([other]).light).toEqual([0, 0, 0]);
  });

  it('reads the ball where the mirror\'s pass stands it, at the family\'s share of its radius', () => {
    const S = MOON_BALL.screen, read = blazeRead([ball({ lit: 0.16 })]);
    expect(read.ball[0]).toBe(1);
    expect(read.ball[2]).toBe(-8);
    expect(read.ball[1]).toBeCloseTo(3 - S.imageNear * (3 - 1), 9);
    expect(read.ball[3]).toBeCloseTo(1 * S.share, 9);
    expect(read.light).toEqual([BLAZE.light[0], BLAZE.light[1], BLAZE.light[2]]);
  });

  it('takes the lit part\'s face from the family\'s rule: the hollow by the lit share, the side by waxing', () => {
    const S = MOON_BALL.screen;
    expect(blazeRead([ball({ lit: 0.16 })]).face[0]).toBeCloseTo(1 - 2 * (0.16 / S.share ** 2), 9);
    expect(blazeRead([ball({ lit: 1 })]).face[0]).toBe(-1);
    expect(blazeRead([ball({ lit: 0.5, waxing: true })]).face[1]).toBe(1);
    expect(blazeRead([ball({ lit: 0.5 })]).face[1]).toBe(1);
    expect(blazeRead([ball({ lit: 0.5, waxing: false })]).face[1]).toBe(-1);
  });

  it('reads nothing where the radius is 0, and is drawn in the front pass alone, not in the picture the glass reads', () => {
    expect(BLAZE_GLSL).toContain('if(uBlazeBall.w > 0.0){');
    expect(BLAZE_GLSL).toContain('col += uBlazeLight * ((1.0 - smoothstep(');
    expect(frag).toContain('uniform vec4 uBlazeBall; uniform vec3 uBlazeLight; uniform vec2 uBlazeFace; uniform vec4 uBlazeHide;');
    // The sea's own shader holds no blaze: what the ball's glass reads is the sea as it was.
    expect(frag).not.toContain(BLAZE_GLSL.trim());
    expect(frag).not.toContain('uBlazeLight *');
    // The front pass's build: the same text, with three pieces more, in the shader's own order.
    const front = backgroundFrag(WATER.trains, undefined, undefined, 'desktop');
    const sky = front.indexOf(BLAZE_FRONT_SKY_GLSL.trim()), far = front.indexOf(BLAZE_FRONT_FAR_GLSL.trim()), blaze = front.indexOf(BLAZE_FRONT_GLSL.trim());
    expect(sky).toBeGreaterThan(front.indexOf('vec3 d = safeNormalize('));
    expect(far).toBeGreaterThan(front.indexOf('vec3 p = uCamPos + d * t;'));
    expect(far).toBeGreaterThan(sky);
    expect(far).toBeLessThan(front.indexOf('textureLod(uSea')); // a place past the fade ends before any wave is read
    expect(blaze).toBeGreaterThan(front.indexOf('vec3 r = reflect(d, n);'));
    expect(blaze).toBeLessThan(front.indexOf('col = (uDeep + uDeepFar * steep)')); // it ends before the sea's colour is made
    expect(BLAZE_FRONT_GLSL).toContain(BLAZE_GLSL.trim());
    expect(BLAZE_FRONT_GLSL).toContain('gl_FragColor = vec4(col, 0.0); return;'); // added over the scene: no cover of its own
    expect(front.replace(BLAZE_FRONT_SKY_GLSL, '').replace(BLAZE_FRONT_FAR_GLSL, '').replace(BLAZE_FRONT_GLSL, '')).toBe(frag); // the same ray, place and tilt as the sea's, to the letter
    const pipeline = readFileSync('src/world/pipeline.ts', 'utf8');
    expect(pipeline.split("if (part === 'water' && pass.name === 'front' && (bgMat.uniforms.uBlazeBall.value as THREE.Vector4).w > 0) r.render(sBlaze, c);").length - 1).toBe(1);
    expect(pipeline.split('uniforms: bgMat.uniforms }); const sBlaze = single(new THREE.Mesh(quad, blazeMat));').length - 1).toBe(1); // on the sea's own uniforms
  });

  it('leaves the ball\'s own face free in the front pass', () => {
    const read = blazeRead([ball({ lit: 0.16 })]);
    expect(read.hide).toEqual([1, 3, -8, 1]); // the ball as it is drawn: its own middle and radius
    expect(blazeRead([other]).hide).toEqual([0, 0, 0, 0]);
    expect(BLAZE.hide[0]).toBeLessThan(BLAZE.hide[1]);
    expect(BLAZE_FRONT_GLSL).toContain('if(alongH > 0.0 && alongH < t) col *= smoothstep(');
  });

  it('carries the read by the wave\'s own tilt, draws the image nearer the ball\'s foot, with soft edges that lie in order', () => {
    expect(BLAZE.reach).toBeGreaterThanOrEqual(1);
    expect(BLAZE_GLSL).toContain(`rb = r0 + (r - r0) * ${BLAZE.reach.toFixed(3)} + fine; rb = safeNormalize(vec3(rb.x, rb.y * ${BLAZE.near.desktop.toFixed(3)}, rb.z));`);
    for (const layout of ['desktop', 'ipad', 'iphone'] as const) expect(BLAZE.near[layout]).toBeGreaterThanOrEqual(1);
  });

  it('stands under the ball\'s middle at its foot: a whole white heart with broken gold round it', () => {
    // Under the middle, not under the lit side alone: the lit part's test counts for a share only.
    expect(BLAZE.side).toBeGreaterThan(0);
    expect(BLAZE.side).toBeLessThan(0.5);
    expect(BLAZE_GLSL).toContain(`mix(1.0, smoothstep(-${BLAZE.soft.toFixed(3)}, ${BLAZE.soft.toFixed(3)}, u - uBlazeFace.x * sqrt(1.0 - v * v)), ${BLAZE.side.toFixed(3)})`);
    // At the foot: the ball the sea reads stands back from the eye, level, by its own radii.
    expect(BLAZE.back).toBeGreaterThan(0);
    expect(BLAZE_GLSL).toContain(`vec3 seat = uBlazeBall.xyz + safeNormalize(vec3(uBlazeBall.x - uCamPos.x, 0.0, uBlazeBall.z - uCamPos.z)) * (uBlazeBall.w * ${BLAZE.back.toFixed(3)});`);
    expect(BLAZE_GLSL).toContain('toC = seat - p;');
    // The heart counts the wave's tilt less than the wings and holds the tighter round, so it stands whole.
    for (const layout of ['desktop', 'ipad', 'iphone'] as const) {
      expect(BLAZE.heart.reach[layout]).toBeGreaterThanOrEqual(1);
      expect(BLAZE.heart.reach[layout]).toBeLessThan(BLAZE.reach);
      expect(blazeGlsl(layout)).toContain(`vec3 rh = r0 + (r - r0) * ${BLAZE.heart.reach[layout].toFixed(3)} + fine; rh = safeNormalize(vec3(rh.x, rh.y * ${BLAZE.near[layout].toFixed(3)}, rh.z));`);
    }
    expect(BLAZE.heart.rim[1]).toBeLessThan(BLAZE.rim[1]);
    expect(BLAZE.wings).toBeGreaterThan(0);
    expect(BLAZE.wings).toBeLessThan(1);
    // Gold: blue falls first and red last with the blaze's strength; at full strength the light is its own.
    expect(BLAZE.gold[0]).toBe(1);
    expect(BLAZE.gold[1]).toBeGreaterThan(BLAZE.gold[0]);
    expect(BLAZE.gold[2]).toBeGreaterThan(BLAZE.gold[1]);
    expect(BLAZE.light[0]).toBeGreaterThan(BLAZE.light[1]);
    expect(BLAZE.light[1]).toBeGreaterThan(BLAZE.light[2]);
    expect(BLAZE_GLSL).toContain(`float fall = max(heart, wings * ${BLAZE.wings.toFixed(3)});`);
    expect(BLAZE_GLSL).toContain(`vec3(${BLAZE.gold.map((one) => `safePow(fall, ${one.toFixed(3)})`).join(', ')})`);
  });

  it('fades out on the way to the eye, by layout, before the frame\'s bottom words (the type judge is the measure of that)', () => {
    for (const layout of ['desktop', 'ipad', 'iphone'] as const) {
      const far = BLAZE.far[layout];
      expect(far[0]).toBeGreaterThan(0);
      expect(far[1]).toBeGreaterThan(far[0]);
      expect(far[1]).toBeLessThan(1);
      expect(blazeGlsl(layout)).toContain(`(1.0 - smoothstep(${far[0].toFixed(3)}, ${far[1].toFixed(3)}, way))`);
      expect(blazeFrontFarGlsl(layout)).toContain(`> ${far[1].toFixed(3)} * length(uCamPos.xz - uBlazeBall.xz)`);
    }
    expect(BLAZE_GLSL).toContain('float way = length(p.xz - seat.xz) / max(length(uCamPos.xz - seat.xz), 1e-4);');
  });

  it('holds the same light on the page at every hour: handed over the frame\'s exposure, so no place of it is over the lit face after dark', () => {
    const ball = { part: BLAZE.part, at: { position: [1, 3, -8], scale: [1, 1, 1] }, box: [2, 2, 2], values: { lit: 0.16, waxing: true } };
    expect(blazeRead([ball]).light).toEqual([BLAZE.light[0], BLAZE.light[1], BLAZE.light[2]]);
    for (const exposure of [0.5, 2.4, 6]) expect(blazeRead([ball], exposure).light).toEqual(BLAZE.light.map((one) => one / exposure));
    expect(blazeRead([ball], 6).ball).toEqual(blazeRead([ball]).ball); // the exposure moves the light alone
    const pipeline = readFileSync('src/world/pipeline.ts', 'utf8');
    expect(pipeline.split('const blaze = blazeRead(frame.objects, postMat.uniforms.uExposure.value as number);').length - 1).toBe(1);
    expect(pipeline.indexOf('postMat.uniforms.uExposure.value = skyCross ? skyCross.exposure : exposureOf(sun.altitudeDeg);')).toBeGreaterThan(0);
    expect(pipeline.indexOf('postMat.uniforms.uExposure.value = skyCross ? skyCross.exposure : exposureOf(sun.altitudeDeg);')).toBeLessThan(pipeline.indexOf('const blaze = blazeRead(')); // the frame's exposure is set before the blaze reads it
  });

  it('breaks into fine ripples: the short waves\' own slope along the eye\'s line, read finer than the sea reads it, moves the read up and down the ball', () => {
    expect(BLAZE.fine.levels).toBeGreaterThan(0);
    expect(BLAZE.fine.reach).toBeGreaterThan(0);
    expect(BLAZE.fine.reach).toBeLessThan(BLAZE.reach);
    expect(BLAZE_GLSL).toContain(`vec3 fine = vec3(0.0, 2.0 * dot((textureLod(uSea, p.xz * uTile.y, max(tapB - ${BLAZE.fine.levels.toFixed(3)}, 0.0)).ba - 0.5) * (chop.y / ${WATER.tileGain.toFixed(3)}), along) * ${BLAZE.fine.reach.toFixed(3)}, 0.0);`);
    expect(BLAZE_GLSL.split('+ fine;').length - 1).toBe(2); // the heart and the wings both
  });

  it('has soft edges that lie in order and a cream light', () => {
    expect(BLAZE.soft).toBeGreaterThan(0);
    expect(BLAZE.rim[0]).toBeGreaterThan(0);
    expect(BLAZE.rim[1]).toBeGreaterThan(BLAZE.rim[0]);
    expect(BLAZE.rim[1]).toBeLessThanOrEqual(1);
    for (const channel of BLAZE.light) expect(channel).toBeGreaterThan(0);
    expect(BLAZE.light[0]).toBeGreaterThanOrEqual(BLAZE.light[1]);
    expect(BLAZE.light[1]).toBeGreaterThanOrEqual(BLAZE.light[2]);
  });
});
