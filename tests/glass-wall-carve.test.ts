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

  it('the large cloud takes its own first and second line where its layout names them; the shared ones where not', () => {
    expect(pipeline).toContain('uLineSecond: { value: new THREE.Vector2(wallBy.second?.at ?? GLASS.lineSecond.at, wallBy.second?.width ?? GLASS.lineSecond.width) },');
    expect(pipeline).toContain('uLineFirst: { value: new THREE.Vector4(wallBy.first?.from ?? GLASS.lineFirst.from, wallBy.first?.soft ?? GLASS.lineFirst.soft, GLASS.lineFirst.to, GLASS.lineFirst.toSoft) },');
    const wall = GLASS.wallBy.desktop;
    expect(wall.second?.at ?? 0).toBeGreaterThan(GLASS.lineSecond.at); // a wider wall than the small bodies have
    expect(wall.layers?.span[1] ?? 9).toBeLessThanOrEqual(wall.second?.at ?? 0); // the layers end by the second line
    // Wall 10 (Dec 11, 2026, 9:00 PM MT): the broad inner line is the dimmer of the two, as the picture's is (about 105 against 140 of 255 down the dome's top).
    for (const layout of ['desktop', 'ipad', 'iphone'] as const) expect(GLASS.wallBy[layout].sky!.second).toBeLessThan(GLASS.wallBy[layout].sky!.wall);
  });

  it('the large cloud takes its own sun line where its layout names one: a thin bright line, not a broad cream stroke (wall 13)', () => {
    // On the cloud's own materials after the published set, so the small bodies keep GLASS.sunLine.
    expect(pipeline).toContain('uSunLine: { value: new THREE.Vector4(wallBy.sun?.gain ?? GLASS.sunLine.gain, wallBy.sun?.tight ?? GLASS.sunLine.tight, GLASS.sunLine.turn, GLASS.sunLine.sharp) }, uSunShares: { value: new THREE.Vector4(wallBy.sun?.first ?? GLASS.sunLine.first, wallBy.sun?.wall ?? GLASS.sunLine.wall, GLASS.sunLine.second, GLASS.sunLine.floor) },');
    expect(pipeline.indexOf('uSunLine: { value: new THREE.Vector4(wallBy.sun?.gain')).toBeGreaterThan(pipeline.indexOf('const cloudWallU = {'));
    for (const layout of ['desktop', 'ipad', 'iphone'] as const) {
      const sun = GLASS.wallBy[layout].sun!;
      expect(sun.wall).toBeLessThan(GLASS.sunLine.wall); // less of the sun in the wall's broad band
      expect(sun.first).toBeGreaterThan(GLASS.sunLine.first); // more of it in the crisp first line
      expect(sun.gain).toBeGreaterThan(0);
    }
  });

  it('Desktop\'s wall is dark between its lines: the carve whole, a floor of sky light of at most 0.05', () => {
    const wall = GLASS.wallBy.desktop;
    expect(wall.carve?.depth).toBe(1);
    expect(wall.floor ?? 1).toBeLessThanOrEqual(0.05);
  });
});
