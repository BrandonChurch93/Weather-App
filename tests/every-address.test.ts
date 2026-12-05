// The check the Phase 1 gate asks for, through tests/every-address.mjs:
// every address opens on the three reference frames in capture, with no
// console error, with the shared controls that belong on it, and writes a
// still each under out/work/addresses/.
import { spawnSync } from 'node:child_process';
import { describe, expect, it } from 'vitest';
import { readJson, ROOT } from './helpers';

describe('every address', () => {
  it('opens on desktop, ipad and iphone in capture', () => {
    const run = spawnSync(process.execPath, ['tests/every-address.mjs', '--build'], { cwd: ROOT, encoding: 'utf8' });
    expect(run.status, run.stdout + run.stderr).toBe(0);
    const record = readJson<{ failures: string[]; stills: number; sizes: Record<string, Record<string, unknown>> }>('out/work/addresses/every-address.json');
    expect(record.failures).toEqual([]);
    expect(record.stills).toBe(51);
    expect(Object.keys(record.sizes)).toEqual(['desktop', 'ipad', 'iphone']);
    for (const size of Object.values(record.sizes)) expect(Object.keys(size)).toHaveLength(17);
  });
});
