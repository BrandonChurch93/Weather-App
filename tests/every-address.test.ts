// The check the Phase 1 gate asks for, through tests/every-address.mjs:
// every address opens on the three reference frames in capture, with no
// console error, with the shared controls that belong on it, and writes a
// still each under out/work/addresses/.
import { spawnSync } from 'node:child_process';
import { describe, expect, it } from 'vitest';
// @ts-expect-error a plain Node module of the helper commands
import { ADDRESS_PARTS, wholeCountOf } from '../tools/lib/address-parts.mjs';
import { readJson, ROOT } from './helpers';

// The whole pass takes 84 s of browser time (MEASURED Dec 5, 2026, 1:57 AM MT, 17 addresses on 3 frames,
// `diag=interface`), over the 60 s the default allows, and one headless browser runs at a time on a
// builder's machine. So the default runs a short pass (three addresses, one layout, the film's names);
// the whole pass and the pass over the world run under `npm run test -- --full`, or alone:
//   node tests/every-address.mjs --build            node tests/every-address.mjs --build --world --part <name>
const FULL = process.env.TEST_FULL === '1';
type Record_ = { failures: string[]; stills: number; sizes: Record<string, Record<string, unknown>> };
type Part_ = { name: string; sizes: string[]; blocks: string[]; limitS: number };
type PartRecord_ = Record_ & { partsProof: string; part: { name: string; addresses: number; blocks: string[]; limitS: number } };

const run = (flags: string[]): void => {
  const done = spawnSync(process.execPath, ['tests/every-address.mjs', '--build', ...flags], { cwd: ROOT, encoding: 'utf8' });
  expect(done.status, done.stdout + done.stderr).toBe(0);
};

const check = (): void => {
  run([]);
  const record = readJson<Record_>('out/work/addresses/every-address.json');
  expect(record.failures).toEqual([]);
  expect(record.stills).toBe(51);
  expect(Object.keys(record.sizes)).toEqual(['desktop', 'ipad', 'iphone']);
  for (const size of Object.values(record.sizes)) expect(Object.keys(size)).toHaveLength(17);
};

// One part of the pass over the world (a row of ADDRESS_PARTS in tools/lib/address-parts.mjs): the script runs that part alone under the
// row's own limit and writes the part's own record beside the whole's. What a line proves of its part: no failure; a size part its 17
// addresses and 17 stills, a part of blocks its own blocks, no address and no still; and the script's own proof line, kept in the record, that the
// parts' addresses together are the whole list, each once (51 of 51), with each block in one part.
const checkPart = (part: Part_): void => {
  run(['--world', '--part', part.name]);
  const record = readJson<PartRecord_>(`out/work/addresses-world/every-address-${part.name}.json`);
  expect(record.failures).toEqual([]);
  expect(record.part.name).toBe(part.name);
  expect(record.part.blocks).toEqual(part.blocks);
  expect(record.part.addresses).toBe(17 * part.sizes.length);
  expect(Object.keys(record.sizes)).toEqual(part.sizes);
  for (const size of Object.values(record.sizes)) expect(Object.keys(size)).toHaveLength(17);
  expect(record.stills).toBe(17 * part.sizes.length);
  expect((wholeCountOf as (text: string) => number | null)(record.partsProof)).toBe(51);
};

describe('every address', () => {
  it('the short pass: Now, Wind and the Map open on desktop in capture, the interface alone', () => {
    run(['--short']);
    const record = readJson<Record_>('out/work/addresses-short/every-address.json');
    expect(record.failures).toEqual([]);
    expect(Object.keys(record.sizes)).toEqual(['desktop']);
    expect(Object.keys(record.sizes.desktop!)).toEqual(['01-now', '04-wind', '09-map-rain']);
  }, 120_000);
  it.skipIf(!FULL)('opens on desktop, ipad and iphone in capture, the interface alone (diag=interface)', () => check(), 300_000);
  // Over the world, in the five parts of the table, one line a row, each under the row's own limit as tools/gate.mjs runs them (the lead's
  // ruling D1775, Dec 14, 2026). The whole pass under one clock of 900 s no longer ended: it takes 3,290 s alone on a 4-core machine
  // (MEASURED by the keeper on 304ddf4d4, stills 51, failures 0), 3.66 times that clock. No limit is longer than the table's and no check is
  // shorter. Given up: the one record of one whole run (51 stills in one file); the three size parts' 17 each stand in for it.
  for (const part of ADDRESS_PARTS as Part_[]) {
    const what = part.sizes.length > 0 ? `opens on ${part.sizes.join(', ')} in capture` : `the blocks ${part.blocks.join(', ')}`;
    it.skipIf(!FULL)(`${what}, over the world (part ${part.name})`, () => checkPart(part), part.limitS * 1000);
  }
  // The keyboard-only journey with its focus-ring picture (SCREENS 9), after the passes above so one browser runs at a time.
  it.skipIf(!FULL)('by keys alone: the Tab order, the groups, Search and back, with the focus ring in the picture', () => {
    const done = spawnSync(process.execPath, ['tests/keyboard-journey.mjs'], { cwd: ROOT, encoding: 'utf8' });
    expect(done.status, done.stdout + done.stderr).toBe(0);
    const record = readJson<{ failures: string[]; rings: Record<string, unknown> }>('out/work/keyboard/keyboard-journey.json');
    expect(record.failures).toEqual([]);
    expect(Object.keys(record.rings)).toEqual(['back', 'tab:now', 'search-input', 'page:wind']);
  }, 120_000);
});
