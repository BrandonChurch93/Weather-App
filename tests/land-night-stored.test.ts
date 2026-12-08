// THE LAND'S PICTURE OF ITS LIGHT IS STORED BY THE DOOR (src/world/land/index.ts, `night.shown`; ./night.ts; kit/03-METHOD.md
// part 16: nothing is made after the cover lifts). The renderer stores a picture only once it is marked; one never marked
// was stored by the first frame that read it (a texture of 160 by 94 made at the Map's first frame, counted on a page).
// So every picture the door hands the renderer is marked when it is handed, the light's among them.
// The glass is not drawn here: its dress and the towns' drawer are stood in for.
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it, vi } from 'vitest';

vi.mock('../src/world/glass/dress', () => ({
  GLASS_PASSES: ['glass-back', 'glass', 'glass-over'],
  GLASS_OVER_PASS: 'glass-over',
  dressGlass: () => ({ draw: () => true, arrival: () => undefined, rimTimes: () => undefined, milkLight: () => undefined, inner: () => undefined, warmBuffers: () => false, dispose: () => undefined }),
}));
vi.mock('../src/world/land/towns', async (real) => ({
  ...(await real<typeof import('../src/world/land/towns')>()),
  drawTowns: () => ({ specks: 0, towns: 0, triangles: 0, draw: () => undefined, warm: () => false, dispose: () => undefined }),
}));

import { landPart, type LandGiven } from '../src/world/land/index';
import { NIGHT } from '../src/world/land/settings';
import { fields, rectangle, ROOT, testLay } from './land-shared';

type Door = { warmBuffers(renderer: unknown, layout: string): boolean | 'wait' | void };

describe('the land\'s picture of its light', () => {
  it('is marked when the door hands it to the renderer, as every picture of the top is, so the door stores it and no frame does', async () => {
    const lay = testLay(3 / 1540.7, -8, 0.73, 5, [-1.4, 0.9]);
    const given: LandGiven = {
      read: (path) => Promise.resolve(new Uint8Array(readFileSync(join(ROOT, 'public', path)))),
      fields: () => ({ grid: fields.grid, rectangle }), laying: () => ({ key: 'one', lay }), first: 'none',
      layingOf: () => ({ key: 'one', lay, fields: { grid: fields.grid, rectangle }, wallM: 0.07 }),
      underSun: () => ({ latDeg: 10, lonDeg: -100 }),
    };
    const handed: { width: number; height: number; version: number }[] = [];
    const renderer = { initTexture: (picture: { version: number; image: { width: number; height: number } }) => { handed.push({ width: picture.image.width, height: picture.image.height, version: picture.version }); } };
    const drawer = landPart(given)({ renderer } as never);
    expect((drawer as unknown as Door).warmBuffers(renderer, 'none')).toBe('wait');
    await drawer.settled!();
    for (let calls = 1; (drawer as unknown as Door).warmBuffers(renderer, 'none') === true; calls++) if (calls > 20_000) throw new Error('the door never ended');
    // Three pictures: the top's normals, its lines and the light, the last at the setting's size.
    expect(handed.length).toBe(3);
    expect(handed.filter((one) => one.width === NIGHT.picture[0] && one.height === NIGHT.picture[1]).length).toBe(1);
    for (const one of handed) expect(one.version, `${one.width} by ${one.height}`).toBeGreaterThan(0);
  }, 120_000);
});
