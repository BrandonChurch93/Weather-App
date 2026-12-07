// A TEST THAT STANDS A MADE GLASS IN THE DRESS'S PLACE (tests/land-comes.test.ts does) names what it needs of the dress and
// no more. The land's files must load under such a stand-in, and a name it lacks must fail where it is used, by its name:
// the cloud's drawer reads the dress's pass when it is made, never when the file is loaded.
import { describe, expect, it, vi } from 'vitest';

vi.mock('../src/world/glass/dress', () => ({ GLASS_PASSES: ['a', 'b', 'c'], dressGlass: () => ({ draw: () => true, dispose: () => undefined }) }));

describe('the land under a made glass that names less than the dress', () => {
  it('loads: the land and its clouds read nothing of the dress at load', async () => {
    const land = await import('../src/world/land/index');
    const clouds = await import('../src/world/land/clouds');
    expect(typeof land.landPart).toBe('function');
    expect(typeof clouds.mapCloudPart).toBe('function');
    expect(typeof clouds.mapCloudPart('cloud')).toBe('function');
  });

  it('a name the stand-in lacks fails at once where the drawer is made, by its name', async () => {
    const { mapCloudPart } = await import('../src/world/land/clouds');
    expect(() => mapCloudPart('cloud')({ renderer: {}, config: {}, seed: 1 } as never)).toThrow(/GLASS_OVER_PASS/);
  });
});
