// THE FORMING VAPOUR'S LEVEL BY THE SKY'S OWN LIGHT (LAB, Dec 14, 2026, the lead's D1906 (2): one law, two named ends,
// no table by kind). An arrival option of the dress: the vapour's whole light times a level between `dark` and
// `bright` by where the mean of light()'s zenith stands between `from` and `to`. None: as it was, to the bit.
// Held on the shader's and the dress's text.
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { glassFrag } from '../src/world/glass/shaders';

const dress = readFileSync(new URL('../src/world/glass/dress.ts', import.meta.url), 'utf8');

describe('the forming vapour takes one level by the sky\'s own light', () => {
  const forming = glassFrag(1, false, 'solid', false, { small: true, smallArrival: true });
  const line = 'arrLit *= uSmallLevel.x + (uSmallLevel.y - uSmallLevel.x) * smoothstep(uSmallLevel.z, uSmallLevel.w, dot(L.zenith, vec3(1.0 / 3.0)));';

  it('the law stands once, on light()\'s zenith, after the vapour is lit and before it is gathered', () => {
    expect(forming.split(line)).toHaveLength(2);
    expect(forming.split('uniform vec4 uSmallLevel;\n')).toHaveLength(2);
    expect(forming.indexOf(line)).toBeGreaterThan(forming.indexOf('vec3 arrLit = L.zenith * uSmallArrivalFill.x'));
    expect(forming.indexOf(line)).toBeLessThan(forming.indexOf('arrMist = vec4(arrLit * gather, gather);'));
  });

  it('only scales what the vapour holds: no light is added', () => {
    expect(line.startsWith('arrLit *= ')).toBe(true);
  });

  it('a body that is not forming has no word of it', () => {
    expect(glassFrag(1, false, 'solid', false, { small: true })).not.toContain('uSmallLevel');
  });

  it('the dress names it as an arrival option, and none of it is both ends at one', () => {
    expect(dress).toContain('levelBy?: { dark: number; bright: number; from: number; to: number }');
    expect(dress).toContain('by ? new THREE.Vector4(by.dark, by.bright, by.from, by.to) : new THREE.Vector4(1, 1, 0, 1)');
  });
});
