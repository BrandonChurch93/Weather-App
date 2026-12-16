import { describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { PerspectiveCamera, Vector3 } from 'three';
import { RINGS, WATER } from '../src/world/water/settings';
import { backgroundFrag } from '../src/world/water/shaders';
import { rainField, rainFieldNow } from '../src/world/water/field';
import { STRAY_RINGS, strayHash, strayLives, strayRingsClear, strayRingsNow } from '../src/world/water/strays';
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

  it('goes out whole where type stands on its crests, by the blocks of the scene\'s one field, and none is cut by the sea\'s text', () => {
    const src = backgroundFrag(WATER.trains), from = src.lastIndexOf('if(uRainField.z > 0.0){'), text = src.slice(from, src.indexOf('sl += stray; slow += stray;', from));
    expect(text.length).toBeGreaterThan(900);
    expect(text).not.toContain('softShade');
    expect(text).not.toContain('gl_FragCoord');
    expect(STRAY_RINGS.typeClear).toBe(1);
    expect(STRAY_RINGS.typeFallPx).toBe(16);
    const cam = new PerspectiveCamera(40, 393 / 852, 0.1, 100);
    cam.position.set(0, 1.2, 4); cam.lookAt(0, 0, 0); cam.updateMatrixWorld(); cam.updateProjectionMatrix();
    const ringAt = (age: number) => [{ x: 0, y: 0, z: age, w: 1 }];
    const at = new Vector3(STRAY_RINGS.startM + RINGS.speedMS * 2, 0, 0).project(cam); // the front's place on the frame at an age of 2 s, straight to the side
    const px = (at.x + 1) / 2 * 393, py = (1 - at.y) / 2 * 852;
    const shade = (x: number, y: number) => ({ blocks: [{ rect: { x, y, width: 22, height: 8 }, limit: 0.141 }], keep: [], fallPx: 120, depth: 0.3 });
    // no shade and no type near: the ring as it was
    const free = ringAt(2); strayRingsClear(free, { x: 0, y: 0 }, null, cam, 393, 852); expect(free[0]!.w).toBe(1);
    const far = ringAt(2); strayRingsClear(far, { x: 0, y: 0 }, shade(px - 11, py + 200), cam, 393, 852); expect(far[0]!.w).toBe(1);
    // a word on its front: the whole ring is gone
    const under = ringAt(2); strayRingsClear(under, { x: 0, y: 0 }, shade(px - 11, py - 4), cam, 393, 852); expect(under[0]!.w).toBe(0);
    // the same word, the ring younger: its front comes toward the word and the ring thins on the way, by its own fall and not the shade's
    const young = [0.2, 1.3, 1.8, 1.9].map((age) => { const ring = ringAt(age); strayRingsClear(ring, { x: 0, y: 0 }, shade(px - 11, py - 4), cam, 393, 852); return ring[0]!.w; });
    expect(young[0]).toBe(1);
    for (let i = 1; i < young.length; i += 1) expect(young[i]!).toBeLessThanOrEqual(young[i - 1]!);
    expect(young[2]!).toBeGreaterThan(0);
    expect(young[2]!).toBeLessThan(1);
    // a ring with no strength is left alone
    const none = [{ x: 0, y: 0, z: 2, w: 0 }]; strayRingsClear(none, { x: 0, y: 0 }, shade(px - 11, py - 4), cam, 393, 852); expect(none[0]!.w).toBe(0);
    const pipeline = readFileSync('src/world/pipeline.ts', 'utf8');
    expect(pipeline).toContain('strayRingsClear(rainFieldOwn.far, ringRect, frame.shade, cam, frame.format.width, frame.format.height);');
    expect(pipeline.indexOf('strayRingsClear(rainFieldOwn.far')).toBeGreaterThan(pipeline.indexOf('rainFieldOwn.set(rain, rainBirthsNow, envU.uLoop.value, loopSec);'));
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
