// The Map's land and the frame, through tests/map-land-settled.mjs (the lead's order of Dec 6, 2026, 9:44 AM MT): a Map frame
// drawn on a fresh page, the land's files not yet read, holds the bytes of the same frame drawn after they are in.
import { spawnSync } from 'node:child_process';
import { describe, expect, it } from 'vitest';
import { ROOT } from './helpers';

// The whole proof opens ten pages over the world (three a size: the Map's address, a fresh page's first frame, a move from
// Now to the Map; and one with the read refused) and takes about five minutes of browser time (311.1 s, MEASURED Dec 6, 2026,
// 1:05 PM MT), and one headless browser runs at a time on a builder's machine. So the default runs the short pass (iPhone,
// three pages open at once, at half a device pixel to a CSS pixel); the three sizes and the refused read run under `npm run test -- --full`, or alone:
//   node tests/map-land-settled.mjs --build
const FULL = process.env.TEST_FULL === '1';

const run = (flags: string[]): string => {
  const done = spawnSync(process.execPath, ['tests/map-land-settled.mjs', '--build', ...flags], { cwd: ROOT, encoding: 'utf8' });
  expect(done.status, done.stdout + done.stderr).toBe(0);
  return done.stdout;
};

describe("the Map's land and the frame: nothing drawn depends on when the land's files came", () => {
  it('the short pass: on iPhone a fresh page and a page holding the files draw the same bytes', () => {
    const said = run(['--short']);
    expect(said).toMatch(/^PASS/m);
    expect(said).not.toMatch(/^FAIL/m);
    expect(said.match(/^ok {3}iphone: /gm)).toHaveLength(9);
  }, 300_000);
  it.skipIf(!FULL)('on desktop, ipad and iphone, and with the files refused', () => {
    const said = run([]);
    expect(said).toMatch(/^PASS/m);
    expect(said.match(/^ok {3}/gm)).toHaveLength(29);
  }, 900_000);
});
