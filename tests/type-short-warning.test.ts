// The warning's label line on a phone on its side under Hurricane (settings.ts, NEAR_SHORT_WARNING_KINDS): at a raised
// text size it stands right of the column and crosses the kind's glass icon. MEASURED live on main 4b7d0fe1 at text
// size 1.3: "HURRICANE WARNING" 2.94 to 1 at 560 x 320. There it wears three close shadows, the class a kept cell wears.
import { describe, expect, it } from 'vitest';
import { nearClass } from '../src/ui/type';
import { NEAR_CELL_SHADOW, NEAR_SHORT_LINE_KINDS, NEAR_SHORT_WARNING_KINDS, NEAR_WARNING_SHADOW } from '../src/ui/type/settings';

describe('the warning line on a phone on its side under Hurricane', () => {
  const warning = nearClass('now', 'sunny', 'own:warning', 'iphone');
  const line = nearClass('now', 'hurricane', 'own:warning', 'short');
  it('the kind is named once, and is not a kind whose small line wears the week row\'s shadow', () => {
    expect(NEAR_SHORT_WARNING_KINDS).toEqual(['hurricane']);
    for (const kind of NEAR_SHORT_WARNING_KINDS) expect(NEAR_SHORT_LINE_KINDS, kind).not.toContain(kind);
  });
  it('on Short the line wears a class of its own there, heavier than the warning\'s one close shadow', () => {
    expect(line).toBeDefined();
    expect(warning).toBeDefined();
    expect(line).not.toBe(warning);
    expect(NEAR_CELL_SHADOW.times).toBeGreaterThan(NEAR_WARNING_SHADOW.times);
    expect(NEAR_CELL_SHADOW.blurPx).toBe(NEAR_WARNING_SHADOW.blurPx);
  });
  it('it is not the week row\'s rim, nor the readings\' half rim', () => {
    expect(line).not.toBe(nearClass('now', 'hurricane', 'day:0', 'short'));
    expect(line).not.toBe(nearClass('now', 'snow', 'reading:wind', 'short'));
  });
  it('on every other layout Hurricane\'s warning keeps the one close shadow', () => {
    // Restated Dec 14, 2026: 'desktop' stood in this list; there Hurricane's warning now wears the three close shadows too (settings.ts, NEAR_DESKTOP_KINDS; tests/type-desktop-hurricane-readings.test.ts).
    for (const layout of [undefined, 'ipad', 'iphone', 'glance']) expect(nearClass('now', 'hurricane', 'own:warning', layout), String(layout)).toBe(warning);
    expect(nearClass('now', 'hurricane', 'own:warning', 'desktop')).toBe(line);
  });
  it('no other kind gains it on Short: Tornado keeps the week row\'s, the rest the one close shadow', () => {
    // Restated Dec 14, 2026: the line compared Tornado's warning with a Hurricane day on Short; that day now wears a second class after the row's, for its low (tests/type-week-row-low-deep.test.ts), so it reads Tornado's own day.
    expect(nearClass('now', 'tornado', 'own:warning', 'short')).toBe(nearClass('now', 'tornado', 'day:0', 'short'));
    for (const kind of ['blizzard', 'snow', 'thunderstorm', 'sunny', 'clear_night', 'windy']) expect(nearClass('now', kind, 'own:warning', 'short'), kind).toBe(warning);
  });
  it('no other part under Hurricane on Short wears it', () => {
    for (const part of ['hero', 'place', 'hour:2', 'reading:wind', 'day:3', 'own:now-mark']) expect(nearClass('now', 'hurricane', part, 'short'), part).not.toBe(line);
  });
});
