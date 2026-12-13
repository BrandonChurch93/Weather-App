// `twice-same`, the second of its three cases (tests/twice-same.test.ts says why it is cut): a LATER frame, 37,
// drawn twice, each on a fresh page, is the same to the pixel; capture calls nothing outside. Two pages of the size
// with the fewest pixels, so that the case ends inside one lock turn. Under `npm run test -- --full` the whole case
// of tests/twice-same.test.ts holds this one, and this file is skipped.
import { spawnSync } from 'node:child_process';
import { describe, expect, it } from 'vitest';
// @ts-expect-error a plain Node module of the helper commands
import { buildForTest } from '../tools/lib/test-build.mjs';
import { readJson, ROOT } from './helpers';

const FULL = process.env.TEST_FULL === '1';
const SIZE = 'iphone';
const FRAME = 37;

describe('twice-same, a later frame', () => {
  it.skipIf(FULL)(`the app built, frame ${FRAME} drawn twice, each on a fresh page, is the same to the pixel`, () => {
    buildForTest();
    const run = spawnSync(process.execPath, ['tools/determinism.mjs', '--frames', String(FRAME), '--sizes', SIZE, '--part', 'twice'], { cwd: ROOT, encoding: 'utf8' });
    expect(run.status, run.stdout + run.stderr).toBe(0);
    const result = readJson<{ ok: boolean; sizes: Record<string, { first: Record<string, string>; second: Record<string, string>; twiceSame: boolean | null }>; outsideCalls: string[]; pageErrors: string[] }>(`out/work/determinism-twice-${FRAME}.json`);
    expect(result.ok).toBe(true);
    expect(Object.keys(result.sizes)).toEqual([SIZE]);
    expect(result.sizes[SIZE].twiceSame).toBe(true);
    expect(result.sizes[SIZE].first[FRAME]).toBe(result.sizes[SIZE].second[FRAME]);
    expect(result.outsideCalls).toEqual([]);
    expect(result.pageErrors).toEqual([]);
  });
});
