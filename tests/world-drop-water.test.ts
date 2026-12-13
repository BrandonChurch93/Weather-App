// The water in Humidity's drop (kit/spec/MOTION.md 6.2, its leading part; src/world/glass/drop.ts, `dropWater`; the
// glass's `level`, src/world/glass/dress.ts and shaders.ts, SMALL_LEVEL), a first form. Pinned here: the top's height
// is the humidity in percent of the marked height (within 1% of it at 20, 50, 71 and 95), its mean over a loop is that
// height with no lean, the lean is two rates laid over each other (not one sine) and closes with the loop, it stands
// steady under reduced motion, the top's radius is the body's own at that height, the glass's text carries the water
// only for a dress that names `level`, and the pipeline hands the staged value to the dress. No pixel is read.
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { DROP, dropProfile, dropRadiusAt, dropWater } from '../src/world/glass/drop';
import { glassFrag } from '../src/world/glass/shaders';
import { LAB_DROP_WATER } from '../src/scenes/instruments.settings';

const read = (path: string): string => readFileSync(new URL(`../${path}`, import.meta.url), 'utf8');
const hero = JSON.parse(read('config/showcase.json')).camera.heroes.drop as { widthM: number; heightM: number };
const WIDE = hero.widthM, TALL = hero.heightM, STEPS = 512;
const shareOf = (percent: number): number => LAB_DROP_WATER.floorShare + (percent / 100) * (LAB_DROP_WATER.fullShare - LAB_DROP_WATER.floorShare);
const marked = (LAB_DROP_WATER.fullShare - LAB_DROP_WATER.floorShare) * TALL;

describe('the water in the drop', () => {
  it('stands at the humidity, in percent of the marked height, within 1% of that height at 20, 50, 71 and 95', () => {
    for (const percent of [20, 50, 71, 95]) {
      let sum = 0;
      for (let k = 0; k < STEPS; k++) sum += dropWater(WIDE, TALL, shareOf(percent), k / STEPS, false)[0];
      const over = sum / STEPS - (-TALL / 2 + LAB_DROP_WATER.floorShare * TALL);
      expect(Math.abs(over / marked - percent / 100)).toBeLessThan(0.01);
    }
  });

  it('rocks by two rates laid over each other, closes with the loop and leans as far one way as the other', () => {
    const lean = (loop: number): number => (Math.atan(dropWater(WIDE, TALL, shareOf(71), loop, false)[1]) * 180) / Math.PI;
    const rate = (turns: number): number => {
      let s = 0, c = 0;
      for (let k = 0; k < STEPS; k++) { const a = (2 * Math.PI * turns * k) / STEPS; s += lean(k / STEPS) * Math.sin(a); c += lean(k / STEPS) * Math.cos(a); }
      return (2 * Math.hypot(s, c)) / STEPS;
    };
    expect(rate(DROP.water.rockPerLoop)).toBeCloseTo(DROP.water.rockDeg, 6);
    expect(rate(1)).toBeCloseTo(DROP.water.swayDeg, 6);
    expect(DROP.water.rockPerLoop).toBe(2); // once per 4 beats: a loop is 2 bars of 4 beats
    expect(DROP.water.rockDeg).toBe(1.5);
    expect(DROP.water.swayDeg).toBe(0.5);
    expect(lean(1)).toBeCloseTo(lean(0), 9);
    let mean = 0;
    for (let k = 0; k < STEPS; k++) mean += lean(k / STEPS) / STEPS;
    expect(Math.abs(mean)).toBeLessThan(1e-9);
    for (let k = 0; k < STEPS; k++) expect(dropWater(WIDE, TALL, shareOf(71), k / STEPS, false)[2]).toBe(0);
  });

  it('stands steady under reduced motion', () => {
    for (let k = 0; k < 16; k++) expect(dropWater(WIDE, TALL, shareOf(71), k / 16, true)).toEqual(dropWater(WIDE, TALL, shareOf(71), 0, true));
    expect(dropWater(WIDE, TALL, shareOf(71), 0.3, true)[1]).toBe(0);
  });

  it('has the body\'s own radius at its height: inside the box, on the outline, none under the foot or over the tip', () => {
    const outline = dropProfile(WIDE, TALL, 'high');
    for (const point of outline) expect(dropRadiusAt(WIDE, TALL, point[1])).toBeGreaterThanOrEqual(0);
    for (const percent of [20, 50, 71, 95]) {
      const [y, , , radius] = dropWater(WIDE, TALL, shareOf(percent), 0, false);
      expect(radius).toBeGreaterThan(0.1 * WIDE);
      expect(radius).toBeLessThanOrEqual(WIDE / 2 + 1e-9);
      expect(radius).toBe(dropRadiusAt(WIDE, TALL, y));
    }
    expect(dropRadiusAt(WIDE, TALL, -TALL)).toBe(0);
    expect(dropRadiusAt(WIDE, TALL, TALL)).toBe(0);
  });

  it('is in the glass\'s text only for a dress that names it, and writes no colour into that text (the tint it keeps is the dress\'s)', () => {
    const plain = glassFrag(0, false, 'solid', true, { small: true }), water = glassFrag(0, false, 'solid', true, { small: true, level: true });
    expect(plain).not.toContain('uLevel');
    expect(water).toContain('uniform vec4 uLevel; uniform vec4 uLevelLook;');
    expect(water).toContain('if(uLevel.w > 0.0){');
    const own = water.slice(water.indexOf('if(uLevel.w > 0.0){'), water.indexOf('lvLine = uLevelLook.w'));
    expect(own).not.toMatch(/vec3\(\s*[0-9.]+\s*,\s*[0-9.]+\s*,\s*[0-9.]+\s*\)/); // no colour written into it: the sky and the picture behind alone
    expect(water).toContain('col *= 1.0 - lvLine;'); // the line is taken off the whole colour: it runs to the outline
    expect(plain).not.toContain('lvLine');
    expect(DROP.dress.level).toEqual({ lens: 0.25, top: 1, line: 0.016, dark: 0.75, lit: { sky: 11, sun: 0.08, share: 0.42, tint: [0.5, 0.74, 1] }, gather: { gain: 0.6, tight: 30 }, edge: { lean: 0.6, shine: 0.8, wide: 1.5 }, fine: { cells: 14, size: 0.25, gain: 14, ring: 0.6, dot: 0.5, day: 0.2 } });
  });

  it('is lit by light() alone: a share of the overhead light and the sun, and the sun gathered where the bent sight leaves toward it', () => {
    const water = glassFrag(0, false, 'solid', true, { small: true, level: true });
    expect(water).toContain('uniform vec3 uLevelLit; uniform vec2 uLevelSun;');
    expect(water).toContain('uniform vec3 uLevelEdge;');
    // It leans: more of the sun on the side whose bent sight leaves toward it, more of the overhead light on the far side.
    expect(water).toContain('float lvSide = uLevelEdge.x * (2.0 * max(dot(dout, L.sunDir), 0.0) - 1.0);');
    expect(water).toContain('vec3 lvLit = L.zenith * (uLevelLit.x * (1.0 - lvSide)) + sunNow * (uLevelLit.y * (1.0 + lvSide));');
    // The water keeps a share of each colour (uLevelTint) of what is seen through it and of the light it takes: a tint, no light of its own.
    expect(water).toContain('trans = mix(trans, mix(trans, lvLit, uLevelLit.z) * uLevelTint, lvWet);');
    // The fine bubbles on the wall: under the water only, lit by the water's light alone, none where the dress names none.
    expect(water).toContain('uniform vec3 uLevelTint; uniform vec3 uLevelFine;');
    expect(water).toContain('if(uLevelFine.z > 0.0){');
    // Row 492: a bubble is a dark ring about a clear middle with a small bright dot (uLevelRing: the ring's share, the dot's
    // share of the bubble, the light at which the dot is whole). The ring only takes light away; the dot is the water's
    // light alone and dims with it once more under that light, so by night the ring is what is seen.
    expect(water).toContain('uniform vec3 uLevelFine; uniform vec3 uLevelRing;');
    expect(water).toContain('trans *= 1.0 - uLevelRing.x * fon * smoothstep(0.45, 0.75, fd) * (1.0 - smoothstep(0.8, 1.0, fd));');
    expect(water).toContain('float fday = uLevelRing.z > 0.0 ? min(dot(lvLit, vec3(0.3333)) / uLevelRing.z, 1.0) : 1.0;');
    expect(water).toContain('trans += lvLit * (uLevelFine.z * fon * fday * (1.0 - smoothstep(0.5 * uLevelRing.y, uLevelRing.y, length(fo - (1.0 - uLevelRing.y) * vec3(-0.3, 0.4, 0.0)))));');
    // Each upright row of cells stands at its own height, so the bubbles near the limb are not rungs one over another.
    expect(water).toContain('fq.y += fract(sin(dot(floor(fq.xz), vec2(12.9898, 78.233))) * 43758.5453);');
    const fine = DROP.dress.level!.fine!;
    expect(fine.ring).toBeGreaterThan(0); expect(fine.ring).toBeLessThan(1); expect(fine.dot).toBeGreaterThan(0); expect(fine.dot).toBeLessThan(1);
    expect(fine.day).toBeGreaterThan(0); expect(fine.size).toBeLessThanOrEqual(0.25); // a bubble stays inside its own cell
    // A dress that names no ring has the plain soft dot: no ring, the dot the whole bubble, no dimming.
    expect(read('src/world/glass/dress.ts')).toContain('own.uLevelRing = { value: new THREE.Vector3(opts.level.fine?.ring ?? 0, opts.level.fine?.dot ?? 1, opts.level.fine?.day ?? 0) };');
    // The pale band of the top under its dark line is that light too, added where the dark line is taken off.
    expect(water).toContain('lvShine = lvLit * (uLevelEdge.y * (1.0 - smoothstep(0.0, uLevelEdge.z * lvW, abs(lvH + (1.0 + uLevelEdge.z) * lvW))));');
    expect(water).toContain('col *= 1.0 - lvLine; // the dark line where the water meets the wall\n  col += lvShine;');
    expect(glassFrag(0, false, 'solid', true, { small: true })).not.toContain('lvShine');
    expect(water).toContain('trans += sunNow * (uLevelSun.x * lvWet * safePow(max(dot(dout, L.sunDir), 0.0), uLevelSun.y));');
    expect(glassFrag(0, false, 'solid', true, { small: true })).not.toContain('uLevelLit');
    // The water's own share is bluer than the mist's light (more of the overhead light, less of the sun), under a half
    // so the picture behind still shows; the lean never turns either light off (under 1).
    const lit = DROP.dress.level!.lit!, gather = DROP.dress.level!.gather!, edge = DROP.dress.level!.edge!, mist = DROP.dress.mist!;
    expect(lit.sky).toBeGreaterThan(mist.sky); expect(lit.sun).toBeLessThan(mist.sun); expect(lit.sun).toBeGreaterThan(0);
    expect(edge.lean).toBeGreaterThan(0); expect(edge.lean).toBeLessThan(1);
    expect(edge.shine).toBeGreaterThan(0); expect(edge.wide).toBeGreaterThanOrEqual(1);
    expect(lit.share).toBeGreaterThan(0); expect(lit.share).toBeLessThan(0.5);
    expect(gather.gain).toBeGreaterThan(0); expect(gather.tight).toBeGreaterThanOrEqual(1);
    // A dress that names no light for its water has none: both shares fall to 0.
    const dress = read('src/world/glass/dress.ts');
    expect(dress).toContain('own.uLevelLit = { value: new THREE.Vector3(opts.level.lit?.sky ?? 0, opts.level.lit?.sun ?? 0, opts.level.lit?.share ?? 0) };');
    expect(dress).toContain('own.uLevelTint = { value: new THREE.Vector3(...(opts.level.lit?.tint ?? [1, 1, 1])) };');
    expect(dress).toContain('own.uLevelFine = { value: new THREE.Vector3(opts.level.fine?.cells ?? 1, opts.level.fine?.size ?? 0, opts.level.fine?.gain ?? 0) };');
    expect(dress).toContain('own.uLevelSun = { value: new THREE.Vector2(opts.level.gather?.gain ?? 0, opts.level.gather?.tight ?? 1) };');
    expect(dress).toContain('own.uLevelEdge = { value: new THREE.Vector3(opts.level.edge?.lean ?? 0, opts.level.edge?.shine ?? 0, opts.level.edge?.wide ?? 1) };');
  });

  it('is handed to the dress by the pipeline from the value the staged drop carries', () => {
    const pipeline = read('src/world/pipeline.ts');
    expect(pipeline).toContain("if (part === 'drop') { const held = object.values.level; dress.level(...dropWater(one.wide, (object.box[1] * at.scale[1]) / share, typeof held === 'number' ? held : DROP.water.noLevel, envU.uLoop.value, pass.frame.reducedMotion === true)); }");
    expect(read('src/scenes/humidity/index.ts')).toContain('{ phase: 0, level }');
  });
});
