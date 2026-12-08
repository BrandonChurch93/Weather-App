// HOW HIGH A STORM'S CELL STANDS ON THE MAP (src/world/land/settings.ts, MAP_CLOUDS.cell.height; the lead's ruling of
// Dec 7, 2026): approved 09's cell is seen 88 px tall on Desktop where the body of 0.44 was seen 104, so the body's
// height over its width is the old one's times 88 over 104.
import { describe, expect, it } from 'vitest';
import { mapCloudMesh } from '../src/world/land/clouds';
import { MAP_CLOUDS } from '../src/world/land/settings';

describe('how high a storm\'s cell stands', () => {
  it('the body at the stage\'s width is 0.372 as high as wide: the 0.4396 it was built at, times 88 over 104', () => {
    // The stage's box for a cell on the Map (src/scenes/map/index.ts): its width and height, metres.
    const widthM = 0.63, mesh = mapCloudMesh('cell', widthM, 0.2835, MAP_CLOUDS.detail);
    expect(MAP_CLOUDS.cell.height).toBe(0.372);
    expect(mesh.sizeM[1] / mesh.sizeM[0]).toBeGreaterThan(0.4396 * (88 / 104) - 0.004);
    expect(mesh.sizeM[1] / mesh.sizeM[0]).toBeLessThan(0.4396 * (88 / 104) + 0.004);
  });
});
