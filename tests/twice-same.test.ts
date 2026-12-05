// `twice-same`, through `npm run determinism`: a frame drawn twice, each on a
// fresh page, is the same to the pixel on the three reference sizes; frame B
// after frame A equals B on a fresh load; capture calls nothing outside.
import { spawnSync } from 'node:child_process';
import { describe, expect, it } from 'vitest';
import { readJson, ROOT } from './helpers';

describe('twice-same', () => {
  it('npm run build, then npm run determinism, passes', () => {
    const build = spawnSync(process.execPath, ['tools/build.mjs'], { cwd: ROOT, encoding: 'utf8' });
    expect(build.status, build.stderr).toBe(0);
    const run = spawnSync(process.execPath, ['tools/determinism.mjs'], { cwd: ROOT, encoding: 'utf8' });
    expect(run.status, run.stdout + run.stderr).toBe(0);
    const result = readJson<{ ok: boolean; sizes: Record<string, { twiceSame: boolean; bAfterA: { same: boolean }; framesDiffer: boolean }>; outsideCalls: string[] }>('out/work/determinism.json');
    expect(result.ok).toBe(true);
    expect(Object.keys(result.sizes).sort()).toEqual(['desktop', 'ipad', 'iphone']);
    for (const size of Object.values(result.sizes)) {
      expect(size.twiceSame).toBe(true);
      expect(size.bAfterA.same).toBe(true);
      expect(size.framesDiffer).toBe(true);
    }
    expect(result.outsideCalls).toEqual([]);
  });
});
