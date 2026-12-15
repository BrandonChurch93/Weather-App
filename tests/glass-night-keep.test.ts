// A BODY THAT KEEPS ITS NIGHT DRESS THROUGH A MOVE (LAB, Dec 14, 2026, the lead's D1930: the hour ring stays dark by
// night). The night's paler vapour (GLASS.smallArrival.night, the frame's uVapourNight) is taken by a forming body by
// a share its dress may name (`arrival.night`) or a draw may hand (`arrival()`, fourth number): 0, the body's vapour is
// lit as by day's law and stays dark; none, the whole of it (the frame's own two numbers, copied). Held on the dress's text.
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';

const dress = readFileSync(new URL('../src/world/glass/dress.ts', import.meta.url), 'utf8');

describe('a forming body may keep its night dress', () => {
  it('the dress names the share as an arrival option', () => {
    expect(dress).toContain('night?: number };');
  });

  it('a draw may hand the share: the fourth number of arrival(), else the dress\'s own, else the whole', () => {
    expect(dress).toContain('arrival(glass: number, vapour: number, opacity: number, night?: number): void;');
    expect(dress.split('forming.night = unit(night ?? opts.arrival?.night ?? 1);')).toHaveLength(2);
  });

  it('a small body with a milk and no fire holds its own night line', () => {
    expect(dress.split('if (small && opts.milk && !opts.fire) own.uVapourNight = { value: new THREE.Vector2(1, 0) };')).toHaveLength(2);
  });

  it('its own line is the frame\'s by the share, written at each draw: the frame\'s own at 1; at 0 the gain is 1 and the pale share 0, as by day', () => {
    expect(dress.split('if (share === 1) (own.uVapourNight.value as THREE.Vector2).copy(of); else (own.uVapourNight.value as THREE.Vector2).set(1 + (of.x - 1) * share, of.y * share);')).toHaveLength(2);
    const of = { x: 3, y: 0.6 };
    expect([1 + (of.x - 1) * 0, of.y * 0]).toEqual([1, 0]);
    expect([1 + (of.x - 1) * 1, of.y * 1]).toEqual([3, 0.6]);
  });
});
