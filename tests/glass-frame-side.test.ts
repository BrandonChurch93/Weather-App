import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { GLASS } from '../src/world/glass/settings';
import { glassFrag } from '../src/world/glass/shaders';

// The dark wedge and the plain band in the outermost pillars of This Week (the stage's builder's knock-outs of Dec 12,
// 2026, 5:14 PM MT; SEEN by the world's builder on iPhone, frame 600): where the glass bent the sight past the side of
// the frame it read the sky's formula in place of the picture. It now reads the picture turned over at that side and
// goes to the formula only far outside. No pixel is read here; the stills are in the LAND mail.

const source = readFileSync(new URL('../src/world/glass/shaders.ts', import.meta.url), 'utf8');

describe('a sight bent past the side of the frame', () => {
  it('reads the picture turned over at that side, and the formula of the sky only far outside', () => {
    expect(GLASS.edgeHold).toEqual([0.3, 0.6]);
    expect(GLASS.edgeHold[0]).toBeLessThan(GLASS.edgeHold[1]);
    const small = glassFrag(1, false, 'solid', false, { small: true });
    expect(small.split('vec3 beyond(vec2 u, vec3 d){').length - 1).toBe(1);
    expect(small).toContain('if(o >= 0.60) return env(d);');
    expect(small).toContain('vec3 over = texture2D(uBehind, clamp(1.0 - abs(1.0 - abs(u)), 0.0, 1.0)).rgb;');
    expect(small).toContain('if(o <= 0.30) return over;');
    expect(small).toContain('return mix(over, env(d), smoothstep(0.30, 0.60, o));');
  });

  it('no read of the picture through the glass falls back on the formula at the side itself', () => {
    for (const old of [': env(dout);', ': env(dc);', 'else { trans = env(dout); }', ': env(dout), trans, lvWet);']) expect(source).not.toContain(old);
    expect(source.split(': beyond(uvs, dout);').length - 1).toBe(2);
    expect(source).toContain('trans = inFrame(uv) ? texture2D(uBehind, uv).rgb : beyond(uv, dc);');
    expect(source).toContain('} else { trans = beyond(uv, dout); }');
    expect(source).toContain('inFrame(lvUv) ? texture2D(uBehind, lvUv).rgb : beyond(lvUv, dout)');
  });

  it('turned over, a place outside lands as far inside the side it left by', () => {
    const over = (u: number): number => Math.min(1, Math.max(0, 1 - Math.abs(1 - Math.abs(u))));
    expect(over(-0.1)).toBeCloseTo(0.1, 12);
    expect(over(1.2)).toBeCloseTo(0.8, 12);
    expect(over(0.4)).toBeCloseTo(0.4, 12);
  });
});
