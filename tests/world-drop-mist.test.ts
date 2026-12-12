// The mist in the air over the water of Humidity's drop (kit/spec/MOTION.md 6.2): amount = 1 minus (temperature minus
// dew point) over 30 degrees Fahrenheit; it travels at 0.05 m/s and closes with the loop (never fades in place); half
// that speed under reduced motion (law M10). By the loop's place alone (law M5).
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { DROP, dropMist, dropMistAmount } from '../src/world/glass/drop';
import { glassFrag } from '../src/world/glass/shaders';

const read = (path: string): string => readFileSync(new URL(`../${path}`, import.meta.url), 'utf8');
const LOOP_SEC = 8;

describe('the mist in the drop', () => {
  it('has the amount the air gives: 1 minus (temperature minus dew point) over 30 F, held in 0 to 1', () => {
    expect(DROP.mist.spanF).toBe(30);
    expect(dropMistAmount(64, 54)).toBeCloseTo(2 / 3, 9);
    expect(dropMistAmount(60, 60)).toBe(1);
    expect(dropMistAmount(90, 40)).toBe(0);
    expect(DROP.mist.amount).toBeCloseTo(dropMistAmount(64, 54), 2);
  });

  it('travels at 0.05 m/s, closes with the loop, and goes at half that under reduced motion', () => {
    const M = DROP.mist, D = DROP.dress.mist!, round = D.cellM * D.period;
    expect((M.perLoop * round) / LOOP_SEC).toBeCloseTo(0.05, 9);
    expect(M.stillPerLoop * 2).toBe(M.perLoop);
    for (const still of [false, true]) {
      const [, begin] = dropMist(undefined, 0, still), [, end] = dropMist(undefined, 1, still);
      expect(begin).toBe(0);
      expect(Number.isInteger(end)).toBe(true);
      expect(end).toBeGreaterThan(0);
    }
    expect(Number.isInteger(D.period)).toBe(true);
  });

  it('takes the staged amount where there is one, held in 0 to 1, and the picture where there is none', () => {
    expect(dropMist(undefined, 0.25, false)[0]).toBe(DROP.mist.amount);
    expect(dropMist(0.3, 0.25, false)[0]).toBe(0.3);
    expect(dropMist(4, 0.25, false)[0]).toBe(1);
    expect(dropMist(-1, 0.25, false)[0]).toBe(0);
  });

  it('is an option of the one glass shader: the text is as before without it, and it needs the level', () => {
    const level = glassFrag(0, false, 'solid', true, { small: true, level: true });
    const misty = glassFrag(0, false, 'solid', true, { small: true, level: true, mist: true });
    expect(glassFrag(0, false, 'solid', true, { small: true, mist: true })).not.toContain('mistNoise(mtQ');
    expect(level).not.toContain('uMist');
    expect(misty).toContain('uniform vec4 uMist;');
    expect(misty).toContain('mistNoise(mtQ');
    // its light is light()'s own: the overhead light and the sun's light, no floor of its own (D63)
    expect(misty).toContain('L.zenith * uMistLook.x + sunNow * uMistLook.y');
    // the travel is the turn alone: nothing in it reads a clock
    expect(misty.slice(misty.indexOf('if(uMist.x > 0.0'), misty.indexOf('L.zenith * uMistLook.x'))).not.toMatch(/uTime|uLoop/);
  });

  it('is told to the dress for each draw of the drop, and the falling bead carries none', () => {
    const pipeline = read('src/world/pipeline.ts');
    expect(pipeline).toContain("if (part === 'drop') dress.mist(...dropMist(typeof object.values.mist === 'number' ? object.values.mist : undefined, envU.uLoop.value, pass.frame.reducedMotion === true));");
    expect(pipeline).toContain('bead.mist(0, 0);');
    expect(DROP.dress.mist!.most).toBeLessThanOrEqual(1);
  });
});
