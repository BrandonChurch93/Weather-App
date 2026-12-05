// The frame's checks in a browser, through tests/frame-checks.mjs: the states
// of SCREENS.md 5 on words, names and focus (9), behind Search (screen 15),
// the review menu (10) and the frame's time. Over the heavy picture it is
// slow: it runs under `npm run test -- --full`, when named
// (`npm run test -- frame-checks`), or alone as `node tests/frame-checks.mjs --build`.
import { spawnSync } from 'node:child_process';
import { describe, expect, it } from 'vitest';
import { readJson, ROOT } from './helpers';

describe('the frame in a browser', () => {
  it.skipIf(process.env.TEST_FULL !== '1')('states, names, focus, behind Search, the review menu, the time', () => {
    const run = spawnSync(process.execPath, ['tests/frame-checks.mjs', '--build'], { cwd: ROOT, encoding: 'utf8' });
    expect(run.status, run.stdout + run.stderr).toBe(0);
    expect(readJson<{ failures: string[] }>('out/work/frame-checks/frame-checks.json').failures).toEqual([]);
  });
});
