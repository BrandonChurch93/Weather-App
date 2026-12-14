// The dim of the seen picture (fault row 486): the pure parts of it in src/world/light/post.ts. What is drawn is
// read off a page (Search open over the week); here the table the pass reads and the pass's own text are held.
import { describe, expect, it } from 'vitest';
import { DIM_FRAG, lightOfShown } from '../src/world/light/post';
import { GRADE } from '../src/world/light/settings';

/** What the curve and the grade show of a grey whose light is 2 to the `log2` (the same sum as the table's maker). */
function shownOfGrey(log2: number, contrast: number): number {
  const x = Math.min(1, Math.max(0, (log2 + 12.47393) / 16.5)), x2 = x * x, x4 = x2 * x2;
  const c = Math.min(1, Math.max(1e-6, 15.5 * x4 * x2 - 40.14 * x4 * x + 31.96 * x4 - 6.868 * x2 * x + 0.4298 * x2 + 0.1191 * x - 0.00232) ** 2.2) ** contrast;
  return c >= 0.0031308 ? 1.055 * c ** (1 / 2.4) - 0.055 : c * 12.92;
}

describe('the dim of the seen picture', () => {
  const table = lightOfShown(GRADE.contrast);

  it('reads a table of 512 lights that never falls as the shown value rises', () => {
    expect(table.length).toBe(512);
    for (let i = 1; i < table.length; i++) expect(table[i]!).toBeGreaterThanOrEqual(table[i - 1]!);
    expect(table[0]!).toBeLessThan(-10);
    expect(table[511]!).toBeGreaterThan(0);
    expect(table[511]!).toBeLessThanOrEqual(5);
  });

  it('gives back the light of a grey: what is shown of the table light is the shown value, to a level of 255', () => {
    for (let i = 8; i < 504; i += 8) expect(Math.abs(shownOfGrey(table[i]!, GRADE.contrast) - i / 511)).toBeLessThan(1 / 255);
  });

  it('keeps a share of what is SHOWN: the wanted colour is the share times the curve of the scene, set right twice', () => {
    expect(DIM_FRAG).toContain('want = uKeep * shown(c)');
    expect(DIM_FRAG).toContain('for(int i = 0; i < 2; i++) y = lightOf(grey(y) + want - shown(y));');
    expect(DIM_FRAG).toContain('gl_FragColor = vec4(y / uExposure, at.a);');
  });

  it('brings no glow and no time of its own into the pass', () => {
    expect(DIM_FRAG).not.toMatch(/uTime|uBloom|uGlow/);
  });
});
