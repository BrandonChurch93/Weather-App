// `twice-same`, through `npm run determinism`: a frame drawn twice, each on a
// fresh page, is the same to the pixel; frame B after frame A equals B on a
// fresh load; capture calls nothing outside.
// The default run draws ONE small case through the world's pipeline (one size,
// two frames: the fewest that still prove "twice the same", "B after A" and
// "frames differ"). The whole case, three frames on the three reference sizes,
// runs under `npm run test -- --full` and under `npm run determinism` itself.
import { spawnSync } from 'node:child_process';
import { describe, expect, it } from 'vitest';
import { readJson, ROOT } from './helpers';

const FULL = process.env.TEST_FULL === '1';
/** The small case: the size with the fewest pixels, and two frames. */
const SMALL_SIZES = ['iphone'];
const SMALL_FRAMES = [0, 37];
const ALL_SIZES = ['desktop', 'ipad', 'iphone'];

describe('twice-same', () => {
  it(FULL ? 'npm run build, then npm run determinism, passes on the three sizes' : 'npm run build, then the small determinism case, passes', () => {
    const build = spawnSync(process.execPath, ['tools/build.mjs'], { cwd: ROOT, encoding: 'utf8' });
    expect(build.status, build.stderr).toBe(0);
    const narrowed = FULL ? [] : ['--frames', SMALL_FRAMES.join(','), '--sizes', SMALL_SIZES.join(',')];
    const run = spawnSync(process.execPath, ['tools/determinism.mjs', ...narrowed], { cwd: ROOT, encoding: 'utf8' });
    expect(run.status, run.stdout + run.stderr).toBe(0);
    const result = readJson<{ ok: boolean; sizes: Record<string, { twiceSame: boolean; bAfterA: { same: boolean }; framesDiffer: boolean }>; outsideCalls: string[] }>('out/work/determinism.json');
    expect(result.ok).toBe(true);
    expect(Object.keys(result.sizes).sort()).toEqual(FULL ? ALL_SIZES : SMALL_SIZES);
    for (const size of Object.values(result.sizes)) {
      expect(size.twiceSame).toBe(true);
      expect(size.bAfterA.same).toBe(true);
      expect(size.framesDiffer).toBe(true);
    }
    expect(result.outsideCalls).toEqual([]);
  });
});
