// The check the Phase 1 gate asks for, through tests/every-address.mjs:
// every address opens on the three reference frames in capture, with no
// console error, with the shared controls that belong on it, and writes a
// still each under out/work/addresses/.
import { spawnSync } from 'node:child_process';
import { describe, expect, it } from 'vitest';
import { readJson, ROOT } from './helpers';

// The whole pass takes 84 s of browser time (MEASURED Dec 5, 2026, 1:57 AM MT, 17 addresses on 3 frames,
// `diag=interface`), over the 60 s the default allows, and one headless browser runs at a time on a
// builder's machine. So the default runs a short pass (three addresses, one layout, the film's names);
// the whole pass and the pass over the world run under `npm run test -- --full`, or alone:
//   node tests/every-address.mjs --build            node tests/every-address.mjs --build --world
const FULL = process.env.TEST_FULL === '1';
type Record_ = { failures: string[]; stills: number; sizes: Record<string, Record<string, unknown>> };

const run = (flags: string[]): void => {
  const done = spawnSync(process.execPath, ['tests/every-address.mjs', '--build', ...flags], { cwd: ROOT, encoding: 'utf8' });
  expect(done.status, done.stdout + done.stderr).toBe(0);
};

const check = (world: boolean): void => {
  run(world ? ['--world'] : []);
  const record = readJson<Record_>(`out/work/${world ? 'addresses-world' : 'addresses'}/every-address.json`);
  expect(record.failures).toEqual([]);
  expect(record.stills).toBe(51);
  expect(Object.keys(record.sizes)).toEqual(['desktop', 'ipad', 'iphone']);
  for (const size of Object.values(record.sizes)) expect(Object.keys(size)).toHaveLength(17);
};

describe('every address', () => {
  it('the short pass: Now, Wind and the Map open on desktop in capture, the interface alone', () => {
    run(['--short']);
    const record = readJson<Record_>('out/work/addresses-short/every-address.json');
    expect(record.failures).toEqual([]);
    expect(Object.keys(record.sizes)).toEqual(['desktop']);
    expect(Object.keys(record.sizes.desktop!)).toEqual(['01-now', '04-wind', '09-map-rain']);
  }, 120_000);
  it.skipIf(!FULL)('opens on desktop, ipad and iphone in capture, the interface alone (diag=interface)', () => check(false), 300_000);
  it.skipIf(!FULL)('opens on desktop, ipad and iphone in capture, over the world', () => check(true), 900_000);
  // The keyboard-only journey with its focus-ring picture (SCREENS 9), after the passes above so one browser runs at a time.
  it.skipIf(!FULL)('by keys alone: the Tab order, the groups, Search and back, with the focus ring in the picture', () => {
    const done = spawnSync(process.execPath, ['tests/keyboard-journey.mjs'], { cwd: ROOT, encoding: 'utf8' });
    expect(done.status, done.stdout + done.stderr).toBe(0);
    const record = readJson<{ failures: string[]; rings: Record<string, unknown> }>('out/work/keyboard/keyboard-journey.json');
    expect(record.failures).toEqual([]);
    expect(Object.keys(record.rings)).toEqual(['back', 'tab:now', 'search-input', 'page:wind']);
  }, 120_000);
});
