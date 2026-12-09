import { describe, expect, it } from 'vitest';
import * as THREE from 'three';
import { BOLT, createBolt } from '../src/world/light/bolt';

// The Map's cell asks its bolt wider than the hero's (the lead's ruling of Dec 8, 2026, 2:31 PM MT; the world's leave
// of 3:50 PM MT for two lines in src/world/light/bolt.ts): a strike's `wide` times the channel's half width as seen.
// With none the number is the one of before, so the hero's and the tower's bolts do not move.
describe('a strike may ask its channel wider (the Map cell\'s bolt)', () => {
  const strike = { seed: 20260618, startBars: 5.5, top: [0, 0.4, 0] as [number, number, number], foot: [0, 0, 0] as [number, number, number], share: 1, grown: 1, exposure: 1, widthPx: 2816, heightPx: 1584 };
  const halfOf = (more: { wide?: number }): number => {
    const bolt = createBolt(), line = bolt.scene.children[0] as THREE.Mesh, uniforms = (line.material as THREE.ShaderMaterial).uniforms;
    bolt.set({ ...strike, ...more });
    const half = uniforms.uHalfPx!.value as number;
    bolt.dispose();
    return half;
  };

  it('with no `wide` the half width is the one of before', () => {
    expect(halfOf({})).toBeCloseTo((BOLT.glowPx / 2) * (1584 / BOLT.glowAtPx), 12);
  });

  it('`wide` 2 gives twice the half width of the same strike with none', () => {
    expect(halfOf({ wide: 2 })).toBeCloseTo(2 * halfOf({}), 12);
  });
});
