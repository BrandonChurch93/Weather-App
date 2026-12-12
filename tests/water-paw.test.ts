import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { PAW, PAW_GLSL, pawNow, pawShare } from '../src/world/water/paw';
import { backgroundFrag } from '../src/world/water/shaders';
import { WATER } from '../src/world/water/settings';

const pipeline = readFileSync('src/world/pipeline.ts', 'utf8');
const KINDS = Object.keys(JSON.parse(readFileSync('config/showcase.json', 'utf8')).kinds as Record<string, unknown>);

// MOTION 3.15 (dust): "gust, x 1.5 for 3 beats, the plume lengthens and a dark cat's paw crosses the water". MOTION 3.6 (rainbow): "the veil streams
// and a cat's paw crosses the water". KINDS, Dec 11, 2026, 5:19 PM MT: the cat's paw is the water's; the event is `gust` in the frame's events.
describe('the cat\'s paw of a gust', () => {
  it('is named for kinds the showcase has, dust and the rainbow among them, and for no other kind', () => {
    for (const kind of Object.keys(PAW.kinds)) expect(KINDS).toContain(kind);
    expect(pawShare('dust')).toBe(1);
    expect(pawShare('rainbow')).toBeGreaterThan(0);
    for (const kind of KINDS) if (!(kind in PAW.kinds)) expect(pawShare(kind)).toBe(0);
  });

  it('stands only while a gust runs, and not under reduced motion', () => {
    expect(pawNow(undefined, false)).toEqual([0, 0]);
    expect(pawNow([], false)).toEqual([0, 0]);
    expect(pawNow([{ name: 'lull', share: 0.5 }], false)).toEqual([0, 0]);
    expect(pawNow([{ name: 'gust', share: 0.5, waiting: true }], false)).toEqual([0, 0]);
    expect(pawNow([{ name: 'gust', share: 0.5 }], true)).toEqual([0, 0]); // MOTION 3.15, Reduced motion: no gust
    expect(pawNow([{ name: 'gust', share: 0.5 }], false)[1]).toBe(1);
    expect(pawNow([{ name: 'gust', share: 0.5, strength: 0.5 }], false)[1]).toBe(0.5);
  });

  it('crosses the frame from off its left edge to off its right, with the wind, and comes and goes with no step', () => {
    expect(PAW.from).toBeLessThan(-PAW.half[0]);
    expect(PAW.to).toBeGreaterThan(1 + PAW.half[0]);
    let last = pawNow([{ name: 'gust', share: 0 }], false);
    expect(last[1]).toBe(0);
    for (let i = 1; i <= 200; i++) {
      const now = pawNow([{ name: 'gust', share: i / 200 }], false);
      if (now[1] > 0 && last[1] > 0) expect(now[0]).toBeGreaterThan(last[0]); // left to right: the wind is from screen left (MOTION 3.0)
      expect(Math.abs(now[1] - last[1])).toBeLessThan(0.06); // no step in its strength
      last = now;
    }
    expect(last[1]).toBe(0);
    expect(pawNow([{ name: 'gust', share: 0.5 }], false)[0]).toBeCloseTo(0.5, 6); // mid gust it stands under the frame's middle
  });

  it('reads nothing where there is no gust, and takes light only: the sea is never lighter for it', () => {
    expect(PAW_GLSL.trimStart().startsWith('if(uPaw.y > 0.0){')).toBe(true);
    expect(PAW_GLSL.split('textureLod(').length - 1).toBe(1); // one read, behind the share
    expect(PAW.dark).toBeGreaterThan(0);
    expect(PAW.dark + PAW.rough).toBeLessThan(1); // never to black
    expect(PAW_GLSL).toContain('col *= 1.0 - uPaw.y * inP');
    const frag = backgroundFrag(WATER.trains);
    expect(frag).toContain('uniform vec2 uPaw;');
    expect(frag.split(PAW_GLSL).length - 1).toBe(1);
    expect(frag.indexOf(PAW_GLSL)).toBeGreaterThan(frag.indexOf('if(uSwellLow > 0.0){')); // after the sea's colour is whole
    expect(PAW_GLSL).toContain(`smoothstep(${WATER.nightSwell.flat[0].toFixed(1)}`); // none under a steep camera (the Map): the night streaks' own gate
  });

  it('is handed by the pipeline from the frame\'s events, by kind across a change of kind', () => {
    expect(pipeline.split('pawNow(frame.events, frame.reducedMotion === true)').length - 1).toBe(1);
    expect(pipeline).toContain('share * acrossKinds(frame.air, (kind) => [pawShare(kind)])[0]');
    expect(pipeline).toContain('uPaw: { value: new THREE.Vector2(0, 0) }');
  });
});
