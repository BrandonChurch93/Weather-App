import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { GLASS } from '../src/world/glass/settings';
import { glassFrag } from '../src/world/glass/shaders';

// LAB (the family's ask of Dec 14, 2026): a dressed body's own lights may stand UNDER its vapour (GlassDress.inner.under),
// so thick smoke hides a light and the light is seen behind and round it. One option of the dress; no second glass.
describe('a dressed body\'s own lights under its vapour', () => {
  const dress = readFileSync('src/world/glass/dress.ts', 'utf8');
  const over = glassFrag(1, false, 'solid', false, { small: true, body: 3, gleam: GLASS.innerMost });
  const under = glassFrag(1, false, 'solid', false, { small: true, body: 3, gleam: GLASS.innerMost, gleamUnder: true });
  const held = 'uniform float uGleamUnder; float gleamMilk = 0.0;\n';
  const kept = '      gleamMilk = am; // the cover of the vapour at this pixel, kept for the own lights that stand under it\n';
  const taken = ' * (1.0 - uGleamUnder * gleamMilk)';

  it('change no text of a body that does not name it', () => {
    expect(over).not.toContain('uGleamUnder');
    expect(over).not.toContain('gleamMilk');
    expect(glassFrag(0, true)).not.toContain('gleamMilk');
  });

  it('add three pieces of text and nothing else', () => {
    for (const piece of [held, kept, taken]) expect(under.split(piece).length).toBe(2);
    expect(under.replace(held, '').replace(kept, '').replace(taken, '')).toBe(over);
  });

  it('keep the cover of the vapour where it is laid and take the lights down by the share of it the dress names', () => {
    expect(under).toContain('      trans = trans * (1.0 - am) + Lm * (am * uMilk.w);\n' + kept);
    expect(under).toContain('col += mix(sunNow, uGleamOwn.rgb, uGleamOwn.w) * gleamAt(Wp, V) * (1.0 - min(F, 1.0)) * (1.0 - uGleamUnder * gleamMilk);');
    expect(under.indexOf(kept)).toBeLessThan(under.indexOf(taken));
    expect(under.indexOf(held)).toBeLessThan(under.indexOf(kept));
  });

  it('is the dress\'s own number, sent only where the dress names it', () => {
    expect(dress).toContain('inner?: { own?: readonly [number, number, number]; under?: number };');
    expect(dress).toContain('...(opts.inner?.under !== undefined ? { gleamUnder: true as const } : {}),');
    expect(dress).toContain('if (opts.inner.under !== undefined) own.uGleamUnder = { value: opts.inner.under };');
  });
});
