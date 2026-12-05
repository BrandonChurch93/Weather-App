import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import * as lists from '../src/world/shared/standins';

// The world's two lists (the lead's D235, item 1): what is built at a plainer level than the kit's method names, and
// what is not built. Neither is a list of stand-ins, and neither is called one.
describe('the world\'s plain-level list', () => {
  const pipeline = readFileSync('src/world/pipeline.ts', 'utf8');

  it('is called PLAIN_LEVEL in the file and plainLevel in info()', () => {
    expect(Object.keys(lists).sort()).toEqual(['NOT_BUILT', 'PLAIN_LEVEL']);
    expect(pipeline).toContain("import { PLAIN_LEVEL, NOT_BUILT } from './shared/standins';");
    expect(pipeline).toContain('plainLevel: PLAIN_LEVEL, notBuilt: NOT_BUILT,');
    expect(pipeline).not.toContain('standIns: ');
  });

  it('holds plain lines, each named once', () => {
    for (const list of [lists.PLAIN_LEVEL, lists.NOT_BUILT]) {
      expect(list.length).toBeGreaterThan(0);
      expect(new Set(list).size).toBe(list.length);
      for (const line of list) expect(line).not.toMatch(/[\u2014!]/);
    }
  });

  it('no longer names what main has built: the veil under the cloud, the half-size vapour, the platforms, the 8 trains', () => {
    const all = [...lists.PLAIN_LEVEL, ...lists.NOT_BUILT].join('\n');
    for (const gone of ['mist veil', 'half-size vapour', 'platforms', '8 trains']) expect(all).not.toContain(gone);
  });
});
