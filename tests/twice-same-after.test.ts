// `twice-same`, the third of its three cases (tests/twice-same.test.ts says why it is cut): frame 37 drawn AFTER
// frame 0 on one page is the same to the pixel as frame 37 on a fresh page, and the two frames differ (a picture that
// never changed would pass every other line); capture calls nothing outside. Two pages of the size with the fewest
// pixels, so that the case ends inside one lock turn. Under `npm run test -- --full` the whole case of
// tests/twice-same.test.ts holds this one, and this file is skipped.
import { spawnSync } from 'node:child_process';
import { describe, expect, it } from 'vitest';
// @ts-expect-error a plain Node module of the helper commands
import { buildForTest } from '../tools/lib/test-build.mjs';
import { readJson, ROOT } from './helpers';

const FULL = process.env.TEST_FULL === '1';
const SIZE = 'iphone';
const FRAMES = [0, 37];

describe('twice-same, a frame after another', () => {
  it.skipIf(FULL)(`the app built, frame ${FRAMES[1]} after frame ${FRAMES[0]} is frame ${FRAMES[1]} on a fresh page, and the two frames differ`, () => {
    buildForTest();
    const run = spawnSync(process.execPath, ['tools/determinism.mjs', '--frames', FRAMES.join(','), '--sizes', SIZE, '--part', 'after'], { cwd: ROOT, encoding: 'utf8' });
    expect(run.status, run.stdout + run.stderr).toBe(0);
    const result = readJson<{ ok: boolean; sizes: Record<string, { twiceSame: boolean | null; bAfterA: { afterA: string; fresh: string; same: boolean } | null; framesDiffer: boolean | null }>; outsideCalls: string[]; pageErrors: string[] }>(`out/work/determinism-after-${FRAMES.join('-')}.json`);
    expect(result.ok).toBe(true);
    expect(Object.keys(result.sizes)).toEqual([SIZE]);
    const size = result.sizes[SIZE];
    expect(size.bAfterA?.same).toBe(true);
    expect(size.bAfterA?.afterA).toBe(size.bAfterA?.fresh);
    expect(size.framesDiffer).toBe(true);
    // Drawn twice is the other two files': null here, not passed.
    expect(size.twiceSame).toBe(null);
    expect(result.outsideCalls).toEqual([]);
    expect(result.pageErrors).toEqual([]);
  });
});
