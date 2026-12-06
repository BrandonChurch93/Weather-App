// The rain's half of the short-lived lights (the lead's rulings of Dec 6, 2026, 6:37 and 11:40 AM MT): a light such
// as the bolt's enters through light() and only there, in its falling places, and the rain takes the light's own
// all-round reading of those places at each drop's own place (the ruling of 1:46 PM MT: lightNearRound,
// tests/rain-near-round.test.ts) and adds it to the thread and to the body: a stroke takes the flash by its own
// distance from it. The rain has no lamp and no uniform for one: the light here is handed to light()'s own places
// in the test, as the world enters the lightning.
import { describe, expect, it } from 'vitest';
import { nearUniforms, setNear, type NearLight } from '../src/world/light/bodies';
import { ENV_PANO } from '../src/world/light/env';
import { NEAR } from '../src/world/light/settings';
import { dropNearLight, dropNearby } from '../src/world/weather/near';
import { RAIN } from '../src/world/weather/settings';
import { rainUniforms } from '../src/world/weather/setup';
import { RAIN_FRAG, RAIN_VERT } from '../src/world/weather/shaders';

const small: NearLight = { centreM: [0.05, 0.1, 0], radiusM: 0.004, colour: [40, 36, 30] }; // a small warm light beside the rain
const lit = () => { const u = nearUniforms(); setNear(u, [small]); return u; };
const f = (v: number) => (Number.isInteger(v) ? v.toFixed(1) : String(v));

describe('the rain by the scene\'s small lights', () => {
  it('is as it was with no small light by it: the reading is 0', () => {
    const dark = nearUniforms();
    expect(dropNearby([0, 0.1, 0], dark)).toEqual([0, 0, 0]);
    expect(dropNearLight([0, 0.1, 0], dark)).toEqual({ thread: [0, 0, 0], body: [0, 0, 0] });
  });

  it('takes a small light handed to light(), at the drop\'s own place: in the light\'s colour, falling with the square of the way', () => {
    const u = lit();
    const near = dropNearby([0, 0.1, 0], u), wayM = 0.05, share = (small.radiusM / wayM) ** 2 * 0.25;
    for (let c = 0; c < 3; c++) expect(near[c]).toBeCloseTo(small.colour[c] * share, 9);
    expect(near[0]).toBeGreaterThan(0.01); // a light the eye can see on a thread
    // no tint: the drop takes the colour of what lights it
    expect(near[0] / near[1]).toBeCloseTo(small.colour[0] / small.colour[1], 9);
    expect(near[1] / near[2]).toBeCloseTo(small.colour[1] / small.colour[2], 9);
    // twice as far, a quarter of it; and a drop far from the light takes next to none
    const far = dropNearby([-0.05, 0.1, 0], u);
    expect(far[0] / near[0]).toBeCloseTo(0.25, 9);
    expect(dropNearby([0, 0.1, 5], u)[0]).toBeLessThan(1e-5);
    // the drop's own place: two drops of one frame read two lights
    expect(dropNearby([0.04, 0.1, 0], u)[0]).toBeGreaterThan(near[0] * 20);
  });

  it('shows a light on any side of the drop alike: before it, behind it, over it, beside it, askew', () => {
    const u = nearUniforms(), way = 0.05, k = 1 / Math.sqrt(3);
    const from = (dir: readonly [number, number, number]) => { setNear(u, [{ ...small, centreM: [dir[0] * way, 0.1 + dir[1] * way, dir[2] * way] }]); return dropNearby([0, 0.1, 0], u)[0]; };
    const sides = ([[1, 0, 0], [-1, 0, 0], [0, 1, 0], [0, -1, 0], [0, 0, 1], [0, 0, -1], [k, k, -k], [-k, k, k]] as const).map(from);
    expect(sides[0]).toBeGreaterThan(0);
    for (const v of sides) expect(v).toBeCloseTo(sides[0], 9); // a ball has no facing: the side the light stands on changes nothing
  });

  it('adds it to the thread and to the body by the named shares', () => {
    const u = lit(), near = dropNearby([0, 0.1, 0], u), light = dropNearLight([0, 0.1, 0], u);
    expect(RAIN.near.thread).toBeGreaterThan(0); expect(RAIN.near.body).toBeGreaterThan(0);
    for (let c = 0; c < 3; c++) { expect(light.thread[c]).toBeCloseTo(near[c] * RAIN.near.thread, 12); expect(light.body[c]).toBeCloseTo(near[c] * RAIN.near.body, 12); }
  });

  it('holds the same lines in the shaders: light() at the drop\'s place, added to the mark and to the body', () => {
    expect(RAIN_VERT).toContain('varying vec3 vNear;');
    expect(RAIN_VERT).toContain('vec3 dropAt = c + place;'); // the drop's own place in the world
    expect(RAIN_FRAG).toContain('varying vec3 vNear;');
    expect(RAIN_VERT.split('vNear = ').length - 1).toBe(1); // one reading at a corner, and one loop in it
    expect(RAIN_VERT).toContain('vNear = lightNearRound(dropAt);');
    expect(RAIN_FRAG).toContain(`col += vNear * ${f(RAIN.near.thread)};`);
    expect(RAIN_FRAG).toContain(`dropCol += vNear * ${f(RAIN.near.body)};`);
    // the mark's light is added before its cover and its hiding are taken, the body's before its own
    expect(RAIN_FRAG.indexOf('col += vNear')).toBeLessThan(RAIN_FRAG.indexOf('gl_FragColor = vec4(col * a'));
    expect(RAIN_FRAG.indexOf('dropCol += vNear')).toBeLessThan(RAIN_FRAG.indexOf('gl_FragColor = mix(gl_FragColor, vec4(dropCol * dropK'));
    // the light's line the numbers copy
    expect(ENV_PANO).toContain('sum += uGlowCol[i] * (r * r / max(d * d, 1e-8)) * 0.25;');
    expect(ENV_PANO).toContain(`uniform vec4 uGlowAt[${NEAR.count}];`);
  });

  it('falls with the way from the flash: the reading has no term that does not fall', () => {
    // the world's ruling of Dec 6: no flash term that does not fall lies on the rain. Ten times as far, a hundredth.
    const u = lit(), near = dropNearby([0, 0.1, 0], u), far = dropNearby([-0.45, 0.1, 0], u);
    expect(far[0] / near[0]).toBeCloseTo(0.01, 9);
  });

  it('has no lamp of its own: no uniform of the rain names a light, and the shader reads the small lights only by the light\'s own round reading', () => {
    for (const name of Object.keys(rainUniforms({ shutterS: 1 / 60, minDrawPx: 2, focalPx: 1000 }))) expect(name).not.toMatch(/glow|lamp|near|bolt|flash/i);
    for (const shader of [RAIN_FRAG, RAIN_VERT]) {
      const own = shader.replace(ENV_PANO, '');
      expect(own.length).toBeLessThan(shader.length);
      expect(own).not.toMatch(/uGlow|lightNear\(/); // no list of lights and no faced reading in the rain's own lines
    }
    // the one place the rain names the small lights: the light's own function, once, in the vertex
    expect(RAIN_VERT.replace(ENV_PANO, '').split('lightNearRound(').length - 1).toBe(1);
    expect(RAIN_FRAG.replace(ENV_PANO, '')).not.toContain('lightNearRound');
  });
});
