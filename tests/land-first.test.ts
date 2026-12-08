// THE SMALL FIRST BODY (src/world/land/first.ts; the lead's order of Dec 6, 2026, item 4; kit/FAULTS.md 128 and 132): the
// shipped file is what the code reads of the baked land now, and the body made of it stands where the country's own stands.
import { readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { decodePng } from '../src/data/fields';
import { landSamplers } from '../src/world/land/baked';
import { firstPicture, firstSamplers, firstSheetOf, loadFirst } from '../src/world/land/first';
import { buildLandMesh, buildLandMeshOf, landBox } from '../src/world/land/index';
import { FIRST, MESH_STEP_TEXELS } from '../src/world/land/settings';
import { baked, fields, rectangle, ROOT, testLay } from './land-shared';

const read = async (path: string) => new Uint8Array(readFileSync(join(ROOT, 'public', path)));

describe('the small first body', () => {
  // One reading of the whole ground (about 3 s on the builders' machine), shared by the checks below.
  it('its file is what the code reads of the baked land now, is small, and makes a body where the country\'s own stands', async () => {
    const land = await baked();
    const named = land.sheet.first;
    expect(named, 'land.json names no first body: run node scripts/land/first.mjs').toBeDefined();
    const whole = landSamplers(land);

    // THE FILE: the sheet's lines and every byte are what the settings and the reading give now.
    const of = firstSheetOf(land.sheet, landBox(land));
    expect(named).toEqual(of);
    const shipped = await decodePng(await read('land/' + of.file));
    const now = firstPicture(whole, of);
    expect([shipped.width, shipped.height, shipped.channels]).toEqual([of.width, of.height, 4]);
    let differ = 0;
    for (let i = 0; i < now.length; i++) if (shipped.data[i] !== now[i]) differ += 1;
    expect(differ, 'the first file is not the reading: run node scripts/land/first.mjs').toBe(0);
    // A few hundred kB at most (the order's size); the country's two pictures are 1.7 MB.
    const size = statSync(join(ROOT, 'public/land', of.file)).size;
    expect(size).toBeLessThan(300_000);

    // THE READING: the first's fields are the country's, coarser. Inland the top is the mesh's own top within metres.
    const small = (await loadFirst(read, land.sheet))!;
    expect(small.per).toBe(FIRST.per);
    let worst = 0, sum = 0, count = 0, wrongSide = 0;
    for (let v = 8; v < land.sheet.country.height - 8; v += 7) for (let u = 8; u < land.sheet.country.width - 8; u += 7) {
      const coast = whole.coast(u, v);
      if (Math.abs(coast) > FIRST.per && (coast > 0) !== (small.coast(u, v) > 0)) wrongSide += 1;
      if (coast < FIRST.per * 2) continue;
      const d = Math.abs(small.meshM(u, v) - whole.meshM(u, v));
      worst = Math.max(worst, d); sum += d; count += 1;
    }
    console.log(`FIRST file ${size} B ${of.width} x ${of.height}; top against the mesh's own inland: mean ${(sum / count).toFixed(2)} m worst ${worst.toFixed(1)} m of ${count} points; points over ${FIRST.per} texels from the coast on the wrong side ${wrongSide}`);
    expect(wrongSide).toBe(0);
    expect(sum / count).toBeLessThan(FIRST_TOP_MEAN_M);
    expect(worst).toBeLessThan(FIRST_TOP_WORST_M);

    // THE BODY: about the same middle, the same height at a place, far fewer triangles, no line on its top.
    const lay = testLay(3 / 1540.7, -8, 0.73, 5, [-1.4, 0.9]);
    const options = { cellMetres: fields.grid.cellMetres, wallM: 0.07 };
    const own = buildLandMesh(land, rectangle, lay, { ...options, samplers: whole });
    const body = buildLandMeshOf(land.sheet.country, rectangle, lay, { ...options, samplers: small, box: of.box, stepTexels: FIRST.stepTexels, unlined: true });
    expect(body.extent).toEqual(own.extent);
    expect(FIRST.stepTexels).toBeGreaterThan(MESH_STEP_TEXELS);
    expect(body.triangles).toBeLessThan(own.triangles / 2);
    let high = 0, places = 0;
    const box = own.extent;
    for (let j = 1; j < 40; j++) for (let i = 1; i < 60; i++) {
      const x = box.west + ((box.east - box.west) * i) / 60, y = box.south + ((box.north - box.south) * j) / 40;
      if (!own.isLand(x, y) || !body.isLand(x, y)) continue;
      high = Math.max(high, Math.abs(body.topAt(x, y) - own.topAt(x, y))); places += 1;
    }
    const a = own.pictures(), b = body.pictures();
    expect([b.width, b.height]).toEqual([of.width, of.height]);
    expect(b.lines.every((value, i) => (i % 4 === 3 ? value === 255 : value === 0))).toBe(true);
    // One point of the body falls on the same texel of the country in both pictures.
    for (const [x, z] of [[0, 0], [0.7, -0.3], [-1.1, 0.4]] as const) {
      const at = (m: readonly number[], w: number, h: number) => [(m[0]! * x + m[1]! * z + m[2]!) * w, (m[3]! * x + m[4]! * z + m[5]!) * h];
      const fine = at(a.uvOfModel, a.width, a.height), coarse = at(b.uvOfModel, b.width * of.per, b.height * of.per);
      expect(coarse[0]).toBeCloseTo(fine[0]!, 6); expect(coarse[1]).toBeCloseTo(fine[1]!, 6);
    }
    console.log(`FIRST body ${body.triangles} triangles (the country's own ${own.triangles}); top against the country's own at ${places} places: worst ${(high * 1000).toFixed(2)} mm of the stage; highest ${(body.highest.y * 1000).toFixed(1)} mm against ${(own.highest.y * 1000).toFixed(1)} mm`);
    expect(high).toBeLessThan(FIRST_BODY_WORST_M);
  });

  it('a sheet with no first body gives none, and a file that is not the sheet\'s is refused', async () => {
    const land = await baked();
    const { first: _first, ...bare } = land.sheet;
    expect(await loadFirst(read, bare)).toBeNull();
    const of = land.sheet.first!;
    expect(() => firstSamplers({ width: of.width, height: of.height - 1, channels: 4, data: new Uint8Array(of.width * (of.height - 1) * 4) }, of)).toThrow();
  });
});

// The bounds of this test, over what is measured on Dec 6, 2026 (printed above).
const FIRST_TOP_MEAN_M = 5, FIRST_TOP_WORST_M = 150, FIRST_BODY_WORST_M = 0.005;
