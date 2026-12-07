// THE LAND'S TOP AT A POINT OF THE STAGE (src/world/land/top.ts): the seam the stage reads the foot of what stands on the
// land from. It is the built body's own top (src/world/land/mesh.ts, `topOver`) as the frame shows it, with its drop while
// it comes; none on the sea, none for a layout whose frame holds no body. The glass is not drawn here.
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it, vi } from 'vitest';

vi.mock('../src/world/glass/dress', () => ({
  GLASS_PASSES: ['a', 'b', 'c'],
  dressGlass: () => ({ draw: (pass: { y: number[] }, model: { elements: number[] }) => { pass.y.push(model.elements[13]!); return true; }, dispose: () => undefined }),
}));

import { buildLandMesh, landGrid, landPart, landTopM, type LandGiven } from '../src/world/land/index';
import { landStands } from '../src/world/land/top';
import { baked, CITIES, fields, rectangle, ROOT, testLay } from './land-shared';

const lay = testLay(3 / 1540.7, -8, 0.73, 5, [-1.4, 0.9]);
const object = { at: { position: [0, 0.05, 0], scale: [1, 1, 1] }, box: [3, 0.04, 2] };
const WALL_M = 0.05 + 0.04 / 2;
const at = (latitude: number, longitude: number): readonly [number, number] => { const g = landGrid(fields.grid, latitude, longitude); return lay(g.x, g.y); };

describe('the land\'s top at a point of the stage', () => {
  it('no body, no top; a standing body\'s top with its drop; none where it has no land; taken back, none again', () => {
    expect(landTopM('ipad', 0, 0)).toBeNull();
    const body = { top: (x: number, z: number) => (x < 1 ? 0.1 + z : null), dropM: 0 };
    landStands('ipad', body);
    expect(landTopM('ipad', 0, 0.02)).toBeCloseTo(0.12, 12);
    expect(landTopM('ipad', 2, 0.02)).toBeNull();
    // While it comes it stands under its place: the drop is in the answer the next time it is asked.
    body.dropM = -0.3;
    expect(landTopM('ipad', 0, 0.02)).toBeCloseTo(-0.18, 12);
    // A layout's body is that layout's alone.
    expect(landTopM('iphone', 0, 0.02)).toBeNull();
    landStands('ipad', null);
    expect(landTopM('ipad', 0, 0.02)).toBeNull();
  });

  it('the drawer says its frame\'s body: the top over Denver and Atlanta is the body\'s own, the Gulf has none, and a let go drawer leaves none', async () => {
    const given: LandGiven = {
      read: (path) => Promise.resolve(new Uint8Array(readFileSync(join(ROOT, 'public', path)))),
      fields: () => ({ grid: fields.grid, rectangle }),
      laying: () => ({ key: 'one', lay }),
      first: 'none',
    };
    const drawer = landPart(given)({ renderer: null } as never);
    const frame = (layout: string): number[] => {
      const y: number[] = [];
      for (const name of ['a', 'b', 'c']) drawer.draw({ name, objects: [object], frame: { format: { capture: true, pixelRatio: 1, layout }, motionBars: 10 }, y } as never);
      return y;
    };
    // Before its files are in the frame holds no body: no top.
    expect(frame('desktop')).toEqual([]);
    expect(landTopM('desktop', ...at(CITIES.denver.latitude, CITIES.denver.longitude))).toBeNull();
    await drawer.settled!();
    expect(frame('desktop')).toEqual([0, 0, 0]);
    // The same body built apart, about nothing: its top at the same places of the stage.
    const land = buildLandMesh(await baked(), rectangle, lay, { cellMetres: fields.grid.cellMetres, wallM: WALL_M });
    for (const city of [CITIES.denver, CITIES.atlanta]) {
      const [x, z] = at(city.latitude, city.longitude), top = landTopM('desktop', x, z);
      expect(top).not.toBeNull();
      expect(top!).toBeCloseTo(land.topOver(x, z), 9);
      expect(top!).toBeGreaterThan(WALL_M);
    }
    expect(landTopM('desktop', ...at(CITIES.denver.latitude, CITIES.denver.longitude))!).toBeGreaterThan(landTopM('desktop', ...at(CITIES.atlanta.latitude, CITIES.atlanta.longitude))!);
    // No land in the Gulf south of Mobile (28 N, 88 W): no top. Another layout's frame was not drawn: no top.
    expect(landTopM('desktop', ...at(28, -88))).toBeNull();
    expect(landTopM('iphone', ...at(CITIES.denver.latitude, CITIES.denver.longitude))).toBeNull();
    drawer.dispose();
    expect(landTopM('desktop', ...at(CITIES.denver.latitude, CITIES.denver.longitude))).toBeNull();
  });
});
