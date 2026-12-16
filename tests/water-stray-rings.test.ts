import { describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { RINGS, WATER } from '../src/world/water/settings';
import { backgroundFrag } from '../src/world/water/shaders';
import { rainField, rainFieldNow } from '../src/world/water/field';
import { STRAY_RINGS, strayHash, strayLives, strayRingsNow } from '../src/world/water/strays';
import { BIRTHS_WHOLE } from '../src/world/weather/births';
import { RAIN } from '../src/world/weather/settings';

// The single fine rings far out round the rain (the approved showcases Rain, Heavy Rain, Showers). A first form:
// a few sites round the rain's box, each one packet of fine crests drawn by the sea's own text.
describe('the single fine rings far out round the rain', () => {
  const loopSec = 8, S = RAIN.S;
  const field = [0.5, 0.3, 1, 0] as const;
  const site = (all: number[], i: number) => all.slice(i * 4, i * 4 + 4);

  it('is drawn by the sea\'s own text after the field\'s rings, read only with a rain, none on a storm\'s sea', () => {
    const src = backgroundFrag(WATER.trains);
    const rings = src.indexOf('if(uRainField.z > 0.0){'), strays = src.indexOf('if(uRainField.z > 0.0){', rings + 1);
    expect(rings).toBeGreaterThan(0);
    expect(strays).toBeGreaterThan(rings);
    const text = src.slice(strays, strays + 2400);
    expect(src).toContain(`uniform vec4 uStrayRings[${STRAY_RINGS.most}];`);
    expect(text).toContain('float gClear = 1.0 - uStorm;');
    expect(text).toContain('sl += stray; slow += stray;');
    expect(text).toContain(`${RINGS.speedMS.toFixed(4)} * uStrayRings[i].z`);
    const pipeline = readFileSync('src/world/pipeline.ts', 'utf8');
    expect(pipeline).toContain('bgMat.uniforms.uStrayRings = { value: rainFieldOwn.far };');
  });

  it('dies away toward each plate as the field\'s rings do, and reads a pixel\'s reach outside its loop', () => {
    const src = backgroundFrag(WATER.trains), text = src.slice(src.lastIndexOf('if(uRainField.z > 0.0){'));
    expect(text).toContain(`gClear = min(gClear, smoothstep(0.0, ${STRAY_RINGS.clearM.toFixed(4)}, length(p.xz - uPlates[i].xy) - uPlates[i].z));`);
    expect(text.indexOf('vec2 gPx = dFdx(p.xz), gPy = dFdy(p.xz);')).toBeGreaterThan(0);
    expect(text.indexOf('vec2 gPx = dFdx(p.xz), gPy = dFdy(p.xz);')).toBeLessThan(text.indexOf(`for(int i = 0; i < ${STRAY_RINGS.most}; i++){`));
    expect(text).not.toContain('fwidth(');
  });

  it('dies away where type stands on the scene, by the blocks of the scene\'s one field with a fall of its own', () => {
    const src = backgroundFrag(WATER.trains), text = src.slice(src.lastIndexOf('if(uRainField.z > 0.0){'));
    expect(STRAY_RINGS.typeClear).toBe(1);
    expect(STRAY_RINGS.typeFallPx).toBe(16);
    const near = `gType = max(gType, uSoftShadeBlockShares[i] * softShadeNear(softShadeOff(gAt, uSoftShadeBlocks[i]), ${STRAY_RINGS.typeFallPx.toFixed(4)}));`;
    const line = `gClear *= 1.0 - ${STRAY_RINGS.typeClear.toFixed(4)} * gType;`;
    expect(text).toContain('vec2 gAt = vec2(gl_FragCoord.x, uSoftShadeFrame.x - gl_FragCoord.y) / max(uSoftShadeFrame.y, 1e-4); float gType = 0.0;');
    expect(text).toContain('if(i >= uSoftShadeBlockCount) break;');
    expect(text).toContain(near);
    expect(text.indexOf(near)).toBeLessThan(text.indexOf(line));
    expect(text.indexOf(line)).toBeLessThan(text.indexOf(`for(int i = 0; i < ${STRAY_RINGS.most}; i++){`));
    expect(src.indexOf('float softShadeNear(float off, float fall){')).toBeGreaterThan(0);
    expect(src.indexOf('float softShadeNear(float off, float fall){')).toBeLessThan(src.indexOf('void main(){'));
  });

  it('is nothing with no rain, and gathers and thins with the field', () => {
    expect(strayRingsNow([0.5, 0.3, 0, 0], 0.3, loopSec, S).every((v) => v === 0)).toBe(true);
    expect(strayRingsNow(rainFieldNow(undefined, BIRTHS_WHOLE, 0.3, loopSec), 0.3, loopSec, S).every((v) => v === 0)).toBe(true);
    const whole = strayRingsNow(field, 0.3, loopSec, S), half = strayRingsNow([0.5, 0.3, 0.5, 0], 0.3, loopSec, S);
    for (let i = 0; i < STRAY_RINGS.most; i += 1) {
      expect(site(half, i)[3]).toBeCloseTo(site(whole, i)[3] / 2, 9);
      expect(site(half, i).slice(0, 3)).toEqual(site(whole, i).slice(0, 3));
    }
  });

  it('holds as many sites as the sea\'s text reads, each a whole number of lives in the loop', () => {
    expect(strayRingsNow(field, 0.3, loopSec, S)).toHaveLength(STRAY_RINGS.most * 4);
    expect(rainField().far).toHaveLength(STRAY_RINGS.most);
    for (let i = 0; i < STRAY_RINGS.most; i += 1) {
      expect(Number.isInteger(strayLives(i))).toBe(true);
      expect(strayLives(i)).toBeGreaterThanOrEqual(1);
    }
  });

  it('closes the loop: the same rings at the loop\'s start and end', () => {
    const start = strayRingsNow(field, 0, loopSec, S), end = strayRingsNow(field, 1, loopSec, S);
    start.forEach((v, i) => expect(end[i]).toBeCloseTo(v, 9));
    const early = strayRingsNow(field, 0.125, loopSec, S), late = strayRingsNow(field, 3.125, loopSec, S);
    early.forEach((v, i) => expect(late[i]).toBeCloseTo(v, 9));
  });

  it('never cuts: over a loop of 480 frames no site\'s strength steps by more than a twelfth, and a site takes a new place only where it has none', () => {
    const frames = 480;
    let last = strayRingsNow(field, 0, loopSec, S), moved = 0, most = 0;
    for (let n = 1; n <= frames; n += 1) {
      const now = strayRingsNow(field, n / frames, loopSec, S);
      for (let i = 0; i < STRAY_RINGS.most; i += 1) {
        const a = site(last, i), b = site(now, i);
        most = Math.max(most, Math.abs(b[3] - a[3]));
        if (a[0] !== b[0] || a[1] !== b[1]) {
          moved += 1;
          expect(a[3]).toBeLessThanOrEqual(1 / 12);
          expect(b[3]).toBeLessThanOrEqual(1 / 12);
        }
      }
      last = now;
    }
    expect(most).toBeLessThanOrEqual(1 / 12);
    let lives = 0;
    for (let i = 0; i < STRAY_RINGS.most; i += 1) lives += strayLives(i);
    expect(moved).toBe(lives);
  });

  it('lands outside the rain\'s box, between nearM and farM from its rim along the site\'s bearing', () => {
    for (let n = 0; n < 24; n += 1) {
      const now = strayRingsNow(field, n / 24, loopSec, S);
      for (let i = 0; i < STRAY_RINGS.most; i += 1) {
        const [x, z] = site(now, i), far = Math.hypot(x, z), rim = Math.min(field[0] / Math.max(Math.abs(x / far), 1e-6), field[1] / Math.max(Math.abs(z / far), 1e-6));
        expect(Math.abs(x) > field[0] || Math.abs(z) > field[1]).toBe(true);
        expect(far - rim).toBeGreaterThanOrEqual(STRAY_RINGS.nearM - 1e-9);
        expect(far - rim).toBeLessThanOrEqual(STRAY_RINGS.farM + 1e-9);
      }
    }
  });

  it('ages at the shown speed and lives one share of the loop, so its front leaves at the rings\' own speed', () => {
    for (let i = 0; i < STRAY_RINGS.most; i += 1) {
      let oldest = 0;
      for (let n = 0; n < 480; n += 1) oldest = Math.max(oldest, site(strayRingsNow(field, n / 480, loopSec, S), i)[2]);
      const life = (loopSec / strayLives(i)) * S;
      expect(oldest).toBeLessThan(life);
      expect(oldest).toBeGreaterThan(life * 0.98);
    }
  });

  it('is the same for the same numbers, and its fixed numbers lie from 0 to 1', () => {
    expect(strayRingsNow(field, 0.37, loopSec, S)).toEqual(strayRingsNow(field, 0.37, loopSec, S));
    for (let i = 0; i < STRAY_RINGS.most; i += 1) for (let k = 0; k < 3; k += 1) for (let s = 0; s < 3; s += 1) {
      expect(strayHash(i, k, s)).toBeGreaterThanOrEqual(0);
      expect(strayHash(i, k, s)).toBeLessThan(1);
    }
  });

  it('is written once a frame with the field: the holder\'s far rings follow its set', () => {
    const own = rainField(), rain = { part: 'rain', at: { position: [0.2, 0.5, -0.1] as const, scale: [1, 1, 1] as const }, box: [1.2, 1.0, 0.6] as const };
    own.set(rain, BIRTHS_WHOLE, 0.3, loopSec);
    const want = strayRingsNow(rainFieldNow(rain, BIRTHS_WHOLE, 0.3, loopSec), 0.3, loopSec, S);
    own.far.forEach((v, i) => expect([v.x, v.y, v.z, v.w]).toEqual(site(want, i)));
    own.set(undefined, BIRTHS_WHOLE, 0.3, loopSec);
    own.far.forEach((v) => expect(v.w).toBe(0));
  });
});
