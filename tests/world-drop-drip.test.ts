// The bubbles and the drip of Humidity's drop (kit/spec/MOTION.md 6.2 and 2.4): bubbles rise through the water, each
// crossing its height in 3 beats; a bead swells at the foot for a beat, lets go and falls to the sea under gravity
// (`drip`): none under 40% humidity, none under reduced motion. All by the loop's place alone (law M5).
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { DROP, DROP_BEAD_DRESS, dropBeadMesh, dropBubbles, dropDrip, dropRadiusAt } from '../src/world/glass/drop';
import { LAB_DROP_WATER } from '../src/scenes/instruments.settings';

const read = (path: string): string => readFileSync(new URL(`../${path}`, import.meta.url), 'utf8');
const hero = JSON.parse(read('config/showcase.json')).camera.heroes.drop as { widthM: number; heightM: number };
const WIDE = hero.widthM, TALL = hero.heightM, STEPS = 480, LOOP_SEC = 8, G = 9.81, S = 0.5;
const shareOf = (percent: number): number => LAB_DROP_WATER.floorShare + (percent / 100) * (LAB_DROP_WATER.fullShare - LAB_DROP_WATER.floorShare);

describe('the bubbles in the drop', () => {
  it('are four, each rising for 3 beats of every 4 from the floor of the water to its top, inside the body', () => {
    const B = DROP.bubbles, top = -TALL / 2 + shareOf(71) * TALL;
    expect(B.loopBeats / B.perLoop).toBe(4);
    expect(B.beats).toBe(3);
    for (let slot = 0; slot < 4; slot++) {
      let seen = 0, low = Infinity, high = -Infinity;
      for (let k = 0; k < STEPS; k++) {
        const all = dropBubbles(WIDE, TALL, shareOf(71), k / STEPS);
        expect(all.length).toBe(4);
        const [x, y, z, r] = all[slot]!;
        if (r === 0) continue;
        seen += 1; low = Math.min(low, y); high = Math.max(high, y);
        expect(y + r).toBeLessThanOrEqual(top + 1e-9);
        expect(Math.hypot(x, z) + r).toBeLessThanOrEqual(dropRadiusAt(WIDE, TALL, y) + 1e-9);
      }
      expect(Math.abs(seen / STEPS - B.beats / (B.loopBeats / B.perLoop))).toBeLessThan(0.01);
      expect(low).toBeLessThan(-TALL / 2 + 0.2 * TALL); // it begins low in the water
      expect(high).toBeGreaterThan(top - 0.03 * TALL); // and reaches its top
    }
  });

  it('close with the loop and depend on the loop\'s place alone', () => {
    const at0 = dropBubbles(WIDE, TALL, shareOf(71), 0), at1 = dropBubbles(WIDE, TALL, shareOf(71), 1);
    for (let k = 0; k < 4; k++) for (let j = 0; j < 4; j++) expect(at1[k]![j]).toBeCloseTo(at0[k]![j]!, 9);
    expect(dropBubbles(WIDE, TALL, shareOf(71), 0.37)).toEqual(dropBubbles(WIDE, TALL, shareOf(71), 0.37));
  });

  it('are given to the dress by the pipeline for each draw', () => {
    expect(read('src/world/pipeline.ts')).toContain("if (part === 'drop') dress.bubbles(dropBubbles(one.wide, (object.box[1] * at.scale[1]) / share, typeof object.values.level === 'number' ? object.values.level : DROP.water.noLevel, envU.uLoop.value));");
    expect(DROP.dress.bubbles).toEqual({ at: [], gain: 40, fill: 0.45, rim: 0.55, tight: 40, light: { sky: 30, sun: 0.3 } });
    // Pale, as the picture's are: lit by the overhead light of light() beside the sun (by the sun alone they stood orange
    // at dusk). The line is in the text of a dress that names `light`; every other dress keeps the sun's line to the letter.
    expect(read('src/world/glass/shaders.ts')).toContain("(own.bubbleLight ? '  refl += (L.zenith * uSmallBubbleLight.x + sunNow * uSmallBubbleLight.y) * smallBubbles(vWp, V, L.sunDir);\\n' : '  refl += sunNow * smallBubbles(vWp, V, L.sunDir);\\n')");
    expect(read('src/world/glass/dress.ts')).toContain('if (b.light) own.uSmallBubbleLight = { value: new THREE.Vector2(b.light.sky, b.light.sun) };');
    expect(read('src/world/glass/dress.ts')).toContain('...(small && opts.bubbles?.light ? { bubbleLight: true } : {})');
    // The approved picture's are specks: none is wider than a fortieth of the body.
    for (const r of DROP.bubbles.radius) { expect(r).toBeGreaterThan(0); expect(2 * r).toBeLessThanOrEqual(WIDE / 40); }
  });
});

describe('the drip of the drop', () => {
  const births = (percent: number): number => {
    let count = 0, before = dropDrip(shareOf(percent), (STEPS - 1) / STEPS, LOOP_SEC, G, S, false);
    for (let k = 0; k < STEPS; k++) {
      const now = dropDrip(shareOf(percent), k / STEPS, LOOP_SEC, G, S, false);
      if (now && before && now[1] < before[1]) count += 1;
      before = now;
    }
    return count;
  };

  it('falls none under 40% humidity, one a loop from 40% and two a loop from 80%', () => {
    for (let k = 0; k < STEPS; k++) expect(dropDrip(shareOf(20), k / STEPS, LOOP_SEC, G, S, false)).toBeNull();
    expect(births(39)).toBe(0);
    expect(births(41)).toBe(1);
    expect(births(71)).toBe(1);
    expect(births(79)).toBe(1);
    expect(births(81)).toBe(2);
    expect(births(95)).toBe(2);
  });

  it('is none under reduced motion', () => {
    for (let k = 0; k < STEPS; k++) expect(dropDrip(shareOf(71), k / STEPS, LOOP_SEC, G, S, true)).toBeNull();
  });

  it('swells where it hangs for one beat, then falls from rest under gravity at the shown speed', () => {
    const D = DROP.drip, beat = 1 / D.loopBeats;
    expect(D.swellBeats).toBe(1);
    expect(dropDrip(shareOf(71), D.at, LOOP_SEC, G, S, false)).toEqual([0, 0]);
    const half = dropDrip(shareOf(71), D.at + beat / 2, LOOP_SEC, G, S, false)!;
    expect(half[0]).toBe(0);
    expect(half[1]).toBeCloseTo(0.5, 6);
    for (const frames of [3, 6, 12]) {
      const shown = frames / 60, fell = dropDrip(shareOf(71), D.at + beat + shown / LOOP_SEC, LOOP_SEC, G, S, false)!;
      expect(fell[1]).toBe(1);
      expect(fell[0]).toBeCloseTo(0.5 * G * (shown * S) ** 2, 6);
    }
  });

  it('is a ball of the hanging bead\'s radius, in the drop\'s own dress with no marks on it', () => {
    const mesh = dropBeadMesh(TALL), r = TALL * DROP.bead;
    for (let k = 0; k < mesh.positions.length; k += 3) expect(Math.hypot(mesh.positions[k]!, mesh.positions[k + 1]!, mesh.positions[k + 2]!)).toBeCloseTo(r, 6);
    expect(DROP_BEAD_DRESS.marks?.gaps).toBe(0);
    expect({ ...DROP_BEAD_DRESS, marks: DROP.marks }).toEqual(DROP.dress);
  });

  it('is drawn by the pipeline from the hanging bead down to the sea, where it ends', () => {
    const pipeline = read('src/world/pipeline.ts');
    expect(pipeline).toContain("drip = dropDrip(typeof object.values.level === 'number' ? object.values.level : DROP.water.noLevel, envU.uLoop.value, loopSec, MOTION.g, RAIN.S, pass.frame.reducedMotion === true);");
    expect(pipeline).toContain('dripAt.set(0, -tall / 2 + DROP.bead * tall, 0).applyMatrix4(capModel);');
    expect(pipeline).toContain('if (drip && drip[1] > 0 && dripAt.y - drip[0] > 0) {');
  });
});
