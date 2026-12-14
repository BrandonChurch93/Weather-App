import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { GLASS } from '../src/world/glass/settings';
import { glassFrag } from '../src/world/glass/shaders';

// A dressed body's own lights for a draw (GlassDress.inner): a gleam, a band of light, a swelling core inside the
// body, with no bead and no draw of their own (the lead's D237, item 2b).
describe('a dressed body\'s own lights', () => {
  const dress = readFileSync('src/world/glass/dress.ts', 'utf8');
  const plain = glassFrag(1, false, 'solid', false, { small: true, body: 0 });
  const lit = glassFrag(1, false, 'solid', false, { small: true, body: 0, gleam: GLASS.innerMost });

  it('change no text of a body that names none', () => {
    expect(plain).not.toContain('uGleam');
    expect(plain).not.toContain('gleamAt');
    expect(glassFrag(0, true)).not.toContain('uGleam');
  });

  it('are a list of a named length, read along the sight through a bell', () => {
    expect(GLASS.innerMost).toBe(8);
    expect(lit).toContain(`#define GLEAM_MOST ${GLASS.innerMost}`);
    expect(lit).toContain('uniform vec4 uGleam[GLEAM_MOST]; uniform vec4 uGleamAlong[GLEAM_MOST]; uniform vec4 uGleamOwn; uniform int uGleamCount;');
    expect(lit).toContain('if(i >= uGleamCount) break;');
    expect(lit).toContain('sum += uGleamAlong[i].w * exp(-dot(q, q) / (r * r));');
  });

  it('take the colour of the body\'s sun of light(), so they are dark when it is, unless the dress names its own', () => {
    expect(lit).toContain('col += mix(sunNow, uGleamOwn.rgb, uGleamOwn.w) * gleamAt(Wp, V) * (1.0 - min(F, 1.0));');
    expect(lit.indexOf('col += mix(sunNow, uGleamOwn.rgb')).toBeGreaterThan(lit.indexOf('vec3 col = mix('));
    expect(dress).toContain('own.uGleamOwn = { value: new THREE.Vector4(...(opts.inner.own ?? [0, 0, 0]), opts.inner.own ? 1 : 0) };');
  });

  it('are given per draw in the model\'s space, for a solid, at most the named count', () => {
    expect(dress).toContain('inner(lights: readonly GlassInnerLight[]): void;');
    expect(dress).toContain("if (opts.inner && opts.body !== 'solid') throw new Error('dressGlass: `inner` is for a solid body');");
    expect(dress).toContain('if (list.length > GLASS.innerMost) throw new Error(');
    expect(dress).toContain('return { draw, dispose, inner, rimTimes, level, bubbles, mist, arrival, disc, milkLight, milkClimb, milkNear, fireLight, warmBuffers };');
  });

  // The same sum as the shader's, by hand: one light, the sight straight through its middle and one radius beside it.
  it('add the whole amount where the sight passes through the middle and 1/e of it one radius off', () => {
    const bell = (off: number, radius: number, amount: number) => amount * Math.exp(-(off * off) / (radius * radius));
    expect(bell(0, 0.01, 1)).toBe(1);
    expect(bell(0.01, 0.01, 1)).toBeCloseTo(1 / Math.E, 12);
  });
});
