import { describe, expect, it } from 'vitest';
import { BLAZE, BLAZE_GLSL, blazeRead } from '../src/world/water/blaze';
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

  it('reads nothing where the radius is 0, and is added after the sea\'s colour is made', () => {
    expect(BLAZE_GLSL).toContain('if(uBlazeBall.w > 0.0){');
    expect(frag).toContain('uniform vec4 uBlazeBall; uniform vec3 uBlazeLight; uniform vec2 uBlazeFace;');
    const made = frag.indexOf('col = (uDeep + uDeepFar * steep)');
    expect(made).toBeGreaterThan(0);
    expect(frag.indexOf(BLAZE_GLSL.trim())).toBeGreaterThan(made);
    expect(BLAZE_GLSL).toContain('col += uBlazeLight * (step(0.0, along)');
  });

  it('carries the read by the wave\'s own tilt, draws the image nearer the ball\'s foot, with soft edges that lie in order', () => {
    expect(BLAZE.reach).toBeGreaterThanOrEqual(1);
    expect(BLAZE_GLSL).toContain(`rb = r0 + (r - r0) * ${BLAZE.reach.toFixed(3)}; rb = safeNormalize(vec3(rb.x, rb.y * ${BLAZE.near.toFixed(3)}, rb.z));`);
    expect(BLAZE.near).toBeGreaterThanOrEqual(1);
  });

  it('fades out on the way to the eye before iPhone\'s bottom row of words (from 0.58 of that way)', () => {
    expect(BLAZE.far[0]).toBeGreaterThan(0);
    expect(BLAZE.far[1]).toBeGreaterThan(BLAZE.far[0]);
    expect(BLAZE.far[1]).toBeLessThan(0.58);
    expect(BLAZE_GLSL).toContain('float way = length(p.xz - uBlazeBall.xz) / max(length(uCamPos.xz - uBlazeBall.xz), 1e-4);');
    expect(BLAZE_GLSL).toContain(`(1.0 - smoothstep(${BLAZE.far[0].toFixed(3)}, ${BLAZE.far[1].toFixed(3)}, way))`);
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
