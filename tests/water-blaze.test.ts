import { describe, expect, it } from 'vitest';
import { BLAZE, BLAZE_GLSL, blazeOf } from '../src/world/water/blaze';
import { backgroundFrag } from '../src/world/water/shaders';
import { WATER } from '../src/world/water/settings';

// Approved Desktop 08 Moon holds a bright broken blaze on the water under the ball; ours held a thin pale line of the
// ball's rim. A first form: on a frame that stands the Moon screen's ball the sea keeps the bright part of the image
// it mirrors at a share of its own light.
describe('the blaze on the water under the Moon screen\'s ball', () => {
  const frag = backgroundFrag(WATER.trains);
  it('is kept on a frame that stands the ball, and on no other', () => {
    expect(BLAZE.part).toBe('moon-ball');
    expect(blazeOf([{ part: 'sea' }, { part: 'moon-ball' }])).toBe(BLAZE.gain);
    expect(blazeOf([{ part: 'sea' }, { part: 'full-moon-sphere' }, { part: 'sunny-orb' }])).toBe(0);
    expect(blazeOf([])).toBe(0);
  });
  it('reads nothing where the share is 0, and is added after the sea\'s colour is made from the mirror', () => {
    expect(BLAZE_GLSL).toContain('if(uBlaze > 0.0) col += m.rgb * ');
    expect(frag).toContain('uniform float uBlaze;');
    const made = frag.indexOf('col = (uDeep + uDeepFar * steep)');
    expect(made).toBeGreaterThan(0);
    expect(frag.indexOf(BLAZE_GLSL.trim())).toBeGreaterThan(made);
  });
  it('keeps the bright part of the image alone, at a share of its own light of 1 at most, over what the mirror gave', () => {
    expect(BLAZE.from[0]).toBeGreaterThanOrEqual(0.3);
    expect(BLAZE.from[1]).toBeGreaterThan(BLAZE.from[0]);
    expect(BLAZE.gain).toBeGreaterThan(0);
    expect(BLAZE.gain).toBeLessThanOrEqual(1);
    expect(BLAZE_GLSL).toContain(`smoothstep(${BLAZE.from[0].toFixed(3)}, ${BLAZE.from[1].toFixed(3)}, max(m.r, max(m.g, m.b))) * uBlaze * (1.0 - F)`);
  });
});
