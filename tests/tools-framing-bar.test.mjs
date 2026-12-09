// node --test tests/tools-framing-bar.test.mjs
// The Map's bar is ONE picture, Map Rain (row 09, the config's): the lead's ruling of Dec 8, 2026, 12:24 PM MT. The other three
// Map pictures do not hold the slab at one place (on iPad their right sides lie 7 to 14 px inside Map Rain's), so the tool says
// each one's own sides against the bar's as a NOTE under its row, and the four pictures' spread under the last: never a failure.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import test from 'node:test';
import { fileURLToPath } from 'node:url';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const lib = () => import(join(ROOT, 'tools', 'lib', 'framing-bar.mjs'));
const row = (n, screen, box, how = {}) => ({ n, screen, layout: 'ipad', counted: { box, boxHow: { x0: 'firm', x1: 'firm', y0: 'firm', y1: 'firm', ...how } } });
// iPad's four Map rows as the finder read them on Dec 8, 2026 (out/work/framing.json).
const RAIN = row(9, 'Map Rain', { x0: 97, x1: 1101, y0: 274, y1: 708 }, { x0: 'weak: moves 30 px with the step', y0: 'weak: moves 16 px with the step' });
const TEMPERATURE = row(10, 'Map Temperature', { x0: 92, x1: 1087, y0: 256, y1: 700 });
const WIND = row(11, 'Map Wind', { x0: 79, x1: 1094, y0: 257, y1: 695 }, { y1: 'weak: moves 3 px with the step' });
const CLOUD = row(12, 'Map Cloud', { x0: 97, x1: 1090, y0: 254, y1: 702 }, { x0: 'weak: moves 5 px with the step', y0: 'weak: moves 18 px with the step' });

test('the bar is Map Rain, row 09', async () => {
  const { MAP_BAR_ROW } = await lib();
  assert.equal(MAP_BAR_ROW, 9);
});

test('a Map picture against the bar: a side is said only where both pictures hold it firm', async () => {
  const { minusBar, barNote } = await lib();
  assert.deepEqual(minusBar(TEMPERATURE, RAIN), { x0: null, x1: -14, y0: null, y1: -8 });
  assert.deepEqual(minusBar(WIND, RAIN), { x0: null, x1: -7, y0: null, y1: null });
  assert.equal(barNote(TEMPERATURE, RAIN), "  note, never a failure: this picture's own sides minus the bar's (09 Map Rain, the config's picture): x0 not firm on both, x1 -14, y0 not firm on both, y1 -8");
  assert.equal(barNote(row(10, 'Map Temperature', { x0: 97, x1: 1103, y0: 274, y1: 708 }), row(9, 'Map Rain', { x0: 97, x1: 1101, y0: 274, y1: 708 })), "  note, never a failure: this picture's own sides minus the bar's (09 Map Rain, the config's picture): x0 0, x1 +2, y0 0, y1 0");
});

test('the bar itself, and a row with no counted box, have no note', async () => {
  const { minusBar, barNote } = await lib();
  assert.equal(minusBar(RAIN, RAIN), null);
  assert.equal(barNote(RAIN, RAIN), null);
  assert.equal(minusBar({ ...WIND, counted: { box: null } }, RAIN), null);
  assert.equal(barNote(WIND, { ...RAIN, counted: { box: null } }), null);
});

test('the spread of the four pictures, side by side: the least and the most of the firm sides, and how many are firm', async () => {
  const { spread, spreadNote } = await lib();
  assert.deepEqual(spread([RAIN, TEMPERATURE, WIND, CLOUD]), {
    x0: { least: 79, most: 92, firm: 2 }, x1: { least: 1087, most: 1101, firm: 4 }, y0: { least: 256, most: 257, firm: 2 }, y1: { least: 700, most: 708, firm: 3 },
  });
  assert.equal(spreadNote([RAIN, TEMPERATURE, WIND, CLOUD]), '  note, never a failure: the 4 Map pictures do not hold the land at one place; their firm sides lie x0 79..92 (13 px, 2 firm), x1 1087..1101 (14 px, 4 firm), y0 256..257 (1 px, 2 firm), y1 700..708 (8 px, 3 firm); the bar is 09 Map Rain alone');
  // A side firm on no picture or one says so, and is no spread.
  const one = [row(9, 'Map Rain', { x0: 1, x1: 9, y0: 1, y1: 9 }, { x0: 'weak: x', y0: 'weak: x' }), row(10, 'Map Temperature', { x0: 1, x1: 9, y0: 1, y1: 9 }, { x0: 'weak: x' })];
  assert.deepEqual(spread(one).x0, { least: null, most: null, firm: 0 });
  assert.equal(spreadNote(one), '  note, never a failure: the 2 Map pictures hold the land at one place where their sides are firm; their firm sides lie x0 none firm, x1 9..9 (0 px, 2 firm), y0 1..1 (0 px, 1 firm), y1 9..9 (0 px, 2 firm); the bar is 09 Map Rain alone');
});

test('a side set by hand counts as firm', async () => {
  const { minusBar } = await lib();
  assert.deepEqual(minusBar(row(10, 'Map Temperature', { x0: 5, x1: 9, y0: 1, y1: 9 }, { x0: 'hand' }), row(9, 'Map Rain', { x0: 1, x1: 9, y0: 1, y1: 9 })), { x0: 4, x1: 0, y0: 0, y1: 0 });
});

test('the tool says the notes under the Map rows and keeps each row\'s `minusBar`; no note is a line of failure', () => {
  const text = readFileSync(join(ROOT, 'tools', 'framing.mjs'), 'utf8');
  assert.match(text, /from '\.\/lib\/framing-bar\.mjs'/);
  assert.match(text, /row\.minusBar = minusBar\(row, bar\)/);
  assert.match(text, /console\.log\(barNote\(row, bar\)\)/);
  assert.match(text, /console\.log\(spreadNote\(/);
});
