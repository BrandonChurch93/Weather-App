// The sky under reduced motion (law M10; kit/spec/MOTION.md line 137, 2.3, 3.22, 3.25; the lead's order of 7:03 PM
// MT, Dec 11, 2026), a first form: the stars twinkle by the kit's starting numbers, at half rate under the reduced
// word, and the northern lights' folds run at half speed. Both are counted on the sky's slow loop, which is the
// world's half-rate share of the loop; no surge and no pulse are built in the sky, so none is there to stop.
import { describe, expect, it } from 'vitest';
import { STARS } from '../src/world/sky/constants';
import { skyUniforms } from '../src/world/sky';
import { skySlowLoop } from '../src/world/sky/panorama';
import { AURORA_CURTAINS, SKY } from '../src/world/sky/shaders';
import { readFileSync } from 'node:fs';

const PANORAMA = readFileSync(new URL('../src/world/sky/panorama.ts', import.meta.url), 'utf8');

describe('sky-reduced: what the sky slows under reduced motion', () => {
  it('the twinkle carries the kit\'s starting numbers: 10% overhead, 35% within 15 degrees, 8 to 16 whole swings a loop', () => {
    expect(STARS.twinkle.swing).toEqual([0.1, 0.35]);
    expect(STARS.twinkle.lowDeg).toBe(15);
    expect(STARS.twinkle.perLoop).toEqual([8, 16]);
    for (const n of STARS.twinkle.perLoop) expect(Number.isInteger(n)).toBe(true);
  });

  it('a star swings a whole number of times on the slow loop, by its own seed, and nothing else in its body reads a clock', () => {
    const body = SKY.slice(SKY.indexOf('vec3 skyStars(vec3 up){'), SKY.indexOf('// The Milky Way (MILKY)'));
    expect(body).toContain('float swings = min(floor(mix(8.0, 17.0, u5)), 16.0);');
    expect(body).toContain('sin(6.28318530718 * (swings * uSkySlow + u6));');
    expect(body.split('uSkySlow').length - 1).toBe(1);
    expect(body).not.toContain('uLoop');
    expect(SKY.split('uniform float uSkySlow;').length - 1).toBe(1);
  });

  it('the slow loop is the loop\'s own share at full motion and the world\'s half-rate share under the reduced word', () => {
    expect(skyUniforms().uSkySlow!.value).toBe(0);
    expect(skySlowLoop({ uLoop: { value: 0.75 }, uVLoop: { value: 0.75 } })).toBe(0.75);
    expect(skySlowLoop({ uLoop: { value: 0.75 }, uVLoop: { value: 0.375 } })).toBe(0.375);
    expect(skySlowLoop({ uLoop: { value: 0.75 } })).toBe(0.75);
    expect(skySlowLoop({})).toBe(0);
  });

  it('the panorama writes the slow loop once a draw and the curtains\' map reads it as its loop', () => {
    expect(PANORAMA.split('if (u.uSkySlow) u.uSkySlow.value = skySlowLoop(u);').length - 1).toBe(1);
    expect(PANORAMA.split('if (u.uSkySlow) auroraMat.uniforms.uLoop = u.uSkySlow as THREE.IUniform;').length - 1).toBe(1);
    expect(PANORAMA).toContain("'uLoop', 'uSkySlow',");
    // The curtains move by their loop alone: the fold's turn and the two fields that slide with it.
    expect(AURORA_CURTAINS.split('uLoop').length - 1).toBe(4);
    expect(AURORA_CURTAINS).not.toContain('uSkySlow');
  });
});
