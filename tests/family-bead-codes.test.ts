// The 18 codes the family has not built as platform sculptures (I16, I20 to I36): since Dec 11, 2026 a plate draws the small things' own make of such a code in place of the stand-in's clear bead
// (Brandon's order of that day: the missing parts first, each as a first form that runs). src/world/family/index.ts, `createIconsDrawer`: the guest.
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { GUEST_FROM, makeOf } from '../src/world/family';
import { ALL_CODES } from '../src/world/family/bead';
import { piecesOf } from '../src/world/small';

const ROOT = join(__dirname, '..');
const GUESTS = ALL_CODES.filter((code) => makeOf(code) === 'unbuilt-code-bead');

describe('family-bead-codes: a plate of a code the family has not built shows that code\'s icon', () => {
  it('the codes are I16 and I20 to I36, and the small things have a make of every one of them', () => {
    // RESTATED Dec 11, 2026 (the lead's order of 4:04 PM MT: each code its own body): I20, I27, I25 and I16 are the family's own now (tests/family-guests.test.ts); before, the list was I16 and I20 to I36.
    // RESTATED again, 5:05 PM MT: I21, I24, I28 and I29 too (tests/family-guests-2.test.ts); ten are left. And 5:35 PM MT: I30 to I33 (tests/family-guests-3.test.ts); six are left.
    // RESTATED 6:10 PM MT: the last six too (tests/family-guests-4.test.ts); none is left, and the row is closed.
    expect(GUESTS).toEqual([]);
    for (const code of GUESTS) {
      const pieces = piecesOf(code, 0.1, 'small', 96, 'ring') ?? [];
      expect(pieces.length, code).toBeGreaterThan(0);
      for (const piece of pieces) expect(piece.mesh().indices.length, `${code} ${piece.key}`).toBeGreaterThan(0);
    }
  });

  it('the plates\' drawer hands such a code to the small things\' drawer, and the two folders load whichever is read first', () => {
    const source = readFileSync(join(ROOT, 'src/world/family/index.ts'), 'utf8');
    expect(source).toMatch(/guest \?\?= createDomeWeatherDrawer\(context, part\)/);
    expect(GUEST_FROM).toBeGreaterThan(0);
    expect(GUEST_FROM).toBeLessThanOrEqual(1);
  });

  it('the parts list still names it a stand-in (for the platform sculptures), and says what a plate now shows', () => {
    const rows = (JSON.parse(readFileSync(join(ROOT, 'parts/PARTS.json'), 'utf8')) as { parts: { name: string; state: string; says: string }[] }).parts.filter((part) => part.name === 'unbuilt-code-bead');
    // RESTATED 6:10 PM MT: the row is closed (was: 'stand-in', and its words named the small things' own make as what a plate shows).
    expect(rows.map((row) => row.state)).toEqual(['built']);
    expect(rows[0].says).toMatch(/^CLOSED/);
    expect(rows[0].says).toMatch(/No code takes the bead or the small things' own make/);
  });
});
