// `twice-same`, through `npm run determinism`: a frame drawn twice, each on a
// fresh page, is the same to the pixel; frame B after frame A equals B on a
// fresh load; capture calls nothing outside.
// The default run is CUT INTO THREE CASES, a file each, so that each ends inside
// one lock turn (the lead's row of Dec 12, 2026, 5:28 PM MT: the one small case
// was five pages after a build and no longer ended inside a turn). Each draws
// two pages of the size with the fewest pixels through the world's pipeline:
//   this file                        frame 0 twice, each on a fresh page;
//   tests/twice-same-later.test.ts   frame 37 twice, each on a fresh page;
//   tests/twice-same-after.test.ts   frame 37 after frame 0 against 37 fresh; the two differ.
// The whole case, three frames on the three reference sizes, runs here under
// `npm run test -- --full` and under `npm run determinism` itself.
import { spawnSync } from 'node:child_process';
import { describe, expect, it } from 'vitest';
// @ts-expect-error a plain Node module of the helper commands
import { buildForTest } from '../tools/lib/test-build.mjs';
import { readJson, ROOT } from './helpers';

const FULL = process.env.TEST_FULL === '1';
/** The small case: the size with the fewest pixels, and its first frame. */
const SMALL_SIZES = ['iphone'];
const SMALL_FRAMES = [0];
const ALL_SIZES = ['desktop', 'ipad', 'iphone'];
// The whole case's own limit (the lead's ruling D1811, Dec 14, 2026). It draws 21 fresh pages: frames 0, 37 and 500 on three sizes, each
// twice, and one frame after another on each size. MEASURED on a 4-core machine with a software card, on 4ea4271f, alone:
// `node tools/determinism.mjs` whole took 1,090 s, 52 s a page, so the runner's 600 s for every test could not hold it. 25 minutes is
// 71 s a page for the 21 pages. The small case keeps the runner's own limit.
const FULL_LIMIT_MS = 25 * 60 * 1000;

type Result = { ok: boolean; sizes: Record<string, { twiceSame: boolean | null; bAfterA: { same: boolean } | null; framesDiffer: boolean | null }>; outsideCalls: string[]; pageErrors: string[] };

describe('twice-same', () => {
  it(FULL ? 'npm run build, then npm run determinism, passes on the three sizes' : 'the app built, frame 0 drawn twice, each on a fresh page, is the same to the pixel', () => {
    buildForTest();
    const narrowed = FULL ? [] : ['--frames', SMALL_FRAMES.join(','), '--sizes', SMALL_SIZES.join(','), '--part', 'twice'];
    const run = spawnSync(process.execPath, ['tools/determinism.mjs', ...narrowed], { cwd: ROOT, encoding: 'utf8' });
    expect(run.status, run.stdout + run.stderr).toBe(0);
    const result = readJson<Result>(FULL ? 'out/work/determinism.json' : `out/work/determinism-twice-${SMALL_FRAMES.join('-')}.json`);
    expect(result.ok).toBe(true);
    expect(Object.keys(result.sizes).sort()).toEqual(FULL ? ALL_SIZES : SMALL_SIZES);
    for (const size of Object.values(result.sizes)) {
      expect(size.twiceSame).toBe(true);
      // The frame after another and the frames' difference are the other two files' in the small case: null here, not passed.
      expect(size.bAfterA?.same ?? null).toBe(FULL ? true : null);
      expect(size.framesDiffer).toBe(FULL ? true : null);
    }
    expect(result.outsideCalls).toEqual([]);
    expect(result.pageErrors).toEqual([]);
  }, FULL ? FULL_LIMIT_MS : undefined);
});
