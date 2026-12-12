import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { GLASS } from '../src/world/glass/settings';
import { glassFrag } from '../src/world/glass/shaders';

// The large cloud's wall is no pale ribbon (the lead's eye, Dec 11, 2026, 5:28 PM MT: "the right wall is one grey
// band"; his order: the dark band): the band between the outline's line and the second line is carved into thin
// curves with the dark between them, by named settings a layout may give or leave out.

describe('the large cloud\'s wall is carved, dark between its lines', () => {
  const large = glassFrag(0, true, 'shell', true, { vapour: 'lift', arrival: true });
  const pipeline = readFileSync(new URL('../src/world/pipeline.ts', import.meta.url), 'utf8');

  it('the carve is the layout\'s own: how many curves, how deep, how thin; none named is the band as it was', () => {
    expect(pipeline).toContain('uWallCarve: { value: new THREE.Vector3(wallBy.carve?.count ?? 0, wallBy.carve?.depth ?? 0, wallBy.carve?.sharp ?? 1) },');
    expect(pipeline).toContain('wallBy.floor ?? GLASS.lineFirst.floor');
    for (const size of ['desktop', 'ipad', 'iphone'] as const) {
      const carve = GLASS.wallBy[size].carve;
      if (carve === undefined) continue;
      expect(carve.count).toBeGreaterThanOrEqual(1);
      expect(carve.depth).toBeGreaterThan(0);
      expect(carve.depth).toBeLessThanOrEqual(1);
      expect(carve.sharp).toBeGreaterThanOrEqual(1);
    }
  });

  it('it cuts the band only, before the sky share is summed, and not under the body', () => {
    const cut = large.indexOf('if(uWallCarve.y > 0.0) shp.y *= mix(1.0, safePow(');
    expect(cut).toBeGreaterThan(-1);
    expect(large.indexOf('float skyShare = (mix(shp.x')).toBeGreaterThan(cut);
    expect(large).toContain('uWallCarve.z), uWallCarve.y * (1.0 - dn));');
  });

  it('Desktop\'s wall is dark between its lines: the carve whole, a floor of sky light of at most 0.05', () => {
    const wall = GLASS.wallBy.desktop;
    expect(wall.carve?.depth).toBe(1);
    expect(wall.floor ?? 1).toBeLessThanOrEqual(0.05);
  });
});
