// THE READING BAKED (src/world/land/baked.ts; scripts/land/read.mjs; the lead's ruling of Dec 6, 2026, 2:20 PM MT, item 3):
// the three files under public/land/read/ hold the ground's reading as the code makes it now, to the byte, so the app that
// reads them draws the land the reading gives; and files made by another reading's numbers are not read.
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { landReadSteps, landSamplers, loadLandWhole, readingText, whole } from '../src/world/land/baked';
import { LAND_READ, LAND_READING } from '../src/world/land/settings';
import { ROOT } from './land-shared';

const publicFile = async (path: string): Promise<Uint8Array> => new Uint8Array(readFileSync(join(ROOT, 'public', path)));
const bytesOf = (values: Float32Array): Buffer => Buffer.from(values.buffer, values.byteOffset, values.byteLength);

// One reading of the whole ground for the two tests that need it (about 3 s on the builders' machine).
const once = loadLandWhole(publicFile).then((land) => ({ land, made: landSamplers(land) }));

describe('the reading baked', () => {
  it('the files are the reading the code makes now, to the byte', async () => {
    const { land, made } = await once;
    expect(land.sheet.read?.reading).toBe(readingText(LAND_READING));
    expect(land.read).toBeDefined();
    const read = whole(landReadSteps(land));
    for (const name of ['tops', 'meshTops', 'coasts', 'states', 'lakes'] as const) {
      expect(read.at[name].length, name).toBe(made.at[name].length);
      expect(bytesOf(read.at[name]).equals(bytesOf(made.at[name])), name).toBe(true);
    }
    for (const [u, v] of [[300.5, 400.25], [1024, 603], [1800.75, 250.5], [5, 5]] as const) for (const one of ['groundM', 'topM', 'meshM', 'coast', 'state', 'lake'] as const) expect(read[one](u, v), one).toBe(made[one](u, v));
    expect([read.width, read.height, read.per]).toEqual([made.width, made.height, made.per]);
  });

  it('the reading ends on the files\' steps, inside what two bytes hold', async () => {
    const made = (await once).made.at;
    const on = (values: Float32Array, offset: number, step: number): [number, number, number] => {
      let off = 0, least = Infinity, most = -Infinity;
      for (const value of values) { const n = (value - offset) / step; if (n !== Math.round(n)) off += 1; if (n < least) least = n; if (n > most) most = n; }
      return [off, least, most];
    };
    for (const [values, offset, step] of [[made.tops, LAND_READ.topOffsetM, LAND_READ.topStepM], [made.meshTops, LAND_READ.topOffsetM, LAND_READ.topStepM], [made.coasts, LAND_READ.coastOffsetTexels, LAND_READ.coastStepTexels]] as const) {
      const [off, least, most] = on(values, offset, step);
      expect(off).toBe(0);
      // Not at either end of the two bytes: nothing was held back by them.
      expect(least).toBeGreaterThan(0);
      expect(most).toBeLessThan(65535);
    }
  });

  it('files made by another reading\'s numbers are not read: the reading is made from the land\'s two pictures', async () => {
    const other = async (path: string): Promise<Uint8Array> => {
      const bytes = await publicFile(path);
      if (!path.endsWith('land.json')) return bytes;
      const sheet = JSON.parse(new TextDecoder().decode(bytes)) as { read: { reading: string } };
      sheet.read.reading = `${sheet.read.reading} `;
      return new TextEncoder().encode(JSON.stringify(sheet));
    };
    expect((await loadLandWhole(other)).read).toBeUndefined();
    // And a file that does not come is no failure.
    const gone = async (path: string): Promise<Uint8Array> => { if (path.endsWith(LAND_READ.tops)) throw new Error('not there'); return publicFile(path); };
    const land = await loadLandWhole(gone);
    expect(land.read).toBeUndefined();
    expect(land.relief.width).toBe(land.sheet.country.width);
  });
});
