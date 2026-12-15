// The readings of Now on a phone on its side under Windy and Blizzard (the words a visitor reads): the sea's moving
// light passes behind the readings' small units. MEASURED on live pages of main 304ddf4d at 560 x 320, text size 1:
// Windy at 3 PM "in" 2.14 to 1 and "PM" 2.92 in single takes, Blizzard "in" 2.78 in 1 of 12 takes of one page. Both
// kinds' days rows wear the week row's near ground on every layout; on this layout their readings now wear it too
// (src/ui/type/settings.ts, NEAR_SHORT_KINDS), the units with the wide shadow of NEAR_ROW_UNIT_WIDE_EM. So every kind
// whose days row wears the full rim has its readings on a phone on its side on the same ground. Nothing else changes.
import { describe, expect, it } from 'vitest';
import { nearClass } from '../src/ui/type';
import { LAYOUTS } from '../src/ui/layout/layout';
import { NEAR_ROW_KINDS, NEAR_SHORT_KINDS, NEAR_SHORT_LAYOUT, NEAR_SHORT_LIGHT_KINDS } from '../src/ui/type/settings';

describe('the readings on a phone on its side under a kind whose days row wears the near ground', () => {
  const readings = ['reading:wind', 'reading:humidity', 'reading:pressure', 'reading:sun'];
  const row = nearClass('now', 'hurricane', 'day:0');

  it('Windy and Blizzard are among the kinds, and wear the full rim, not the half', () => {
    expect(row).toBeTruthy();
    for (const kind of ['windy', 'blizzard']) {
      expect(NEAR_SHORT_KINDS, kind).toContain(kind);
      expect(NEAR_SHORT_LIGHT_KINDS, kind).not.toContain(kind);
      for (const part of readings) expect(nearClass('now', kind, part, NEAR_SHORT_LAYOUT), `${kind} ${part}`).toBe(row);
    }
  });

  it('every kind whose days row wears the full rim has its readings there on the same ground', () => {
    for (const kind of NEAR_ROW_KINDS) {
      expect(NEAR_SHORT_KINDS, kind).toContain(kind);
      // Restated Dec 14, 2026: the reading's class was the day's whole class; a day under a kind of NEAR_ROW_DEEP_KINDS now wears a second class after the row's, for its low (tests/type-week-row-low-deep.test.ts).
      for (const part of readings) expect(nearClass('now', kind, part, NEAR_SHORT_LAYOUT), `${kind} ${part}`).toBe(nearClass('now', kind, 'day:0', NEAR_SHORT_LAYOUT)!.split(' ')[0]);
    }
    expect(NEAR_SHORT_KINDS.filter((kind) => !NEAR_SHORT_LIGHT_KINDS.includes(kind)).sort()).toEqual([...NEAR_ROW_KINDS].sort());
  });

  it('no other layout and no other part of the two kinds is touched', () => {
    for (const kind of ['windy', 'blizzard']) {
      for (const layout of [undefined, ...LAYOUTS.filter((name) => name !== NEAR_SHORT_LAYOUT)]) for (const part of readings) expect(nearClass('now', kind, part, layout), `${kind} ${part} ${layout}`).toBeUndefined();
      // Restated Dec 14, 2026: 'day:3' stood in this list; the day's low now wears more close layers on this layout (tests/type-week-row-low-deep.test.ts), the row's class kept first.
      for (const part of ['hero', 'place', 'hour:2', 'own:now-mark', 'own:warning']) expect(nearClass('now', kind, part, NEAR_SHORT_LAYOUT), `${kind} ${part}`).toBe(nearClass('now', kind, part));
      expect(nearClass('now', kind, 'day:3', NEAR_SHORT_LAYOUT)!.split(' ')[0], `${kind} day:3`).toBe(nearClass('now', kind, 'day:3'));
    }
  });
});
