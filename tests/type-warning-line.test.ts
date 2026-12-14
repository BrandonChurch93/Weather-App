// The warning's words on Now ("Tornado Warning", "Until 5:45 PM MDT") stand at the horizon's height: on Desktop under
// Tornado the second line read 2.99 to 1 (src/ui/type/settings.ts, NEAR_WARNING_SHADOW). The part wears a class under
// which a word has one close shadow over the one soft shadow, under every kind, on every layout; fog keeps its own
// near ground, and no other part or screen changes.
import { describe, expect, it } from 'vitest';
import { nearClass } from '../src/ui/type';
import { typeCss } from '../src/ui/type/css';
import { LAYOUTS } from '../src/ui/layout/layout';
import { NEAR_CELL_SHADOW, NEAR_KINDS, NEAR_ROW_SHADOW, NEAR_SHORT_LIGHT_SHADOW, NEAR_SHORT_LINE_KINDS, NEAR_SHORT_WARNING_KINDS, NEAR_WARNING_PARTS, NEAR_WARNING_SHADOW } from '../src/ui/type/settings';

describe('the near ground of the warning\'s words on Now', () => {
  const warning = nearClass('now', 'tornado', 'own:warning');
  const css = typeCss();

  it('the settings name the part and one close shadow, lighter than every other rim', () => {
    expect(NEAR_WARNING_SHADOW).toEqual({ blurPx: 6, share: 0.9, times: 1 });
    expect(NEAR_WARNING_PARTS.test('own:warning')).toBe(true);
    for (const part of ['hero', 'place', 'reading:wind', 'hour:2', 'day:3', 'own:note', 'own:warning-2', 'tab-pill']) expect(NEAR_WARNING_PARTS.test(part), part).toBe(false);
    expect(NEAR_WARNING_SHADOW.times).toBeLessThan(NEAR_CELL_SHADOW.times);
    expect(NEAR_WARNING_SHADOW.times).toBeLessThan(NEAR_ROW_SHADOW.close.times + NEAR_ROW_SHADOW.wide.times);
    expect(NEAR_WARNING_SHADOW.times).toBeLessThan(NEAR_SHORT_LIGHT_SHADOW.close.times + NEAR_SHORT_LIGHT_SHADOW.wide.times);
  });

  it('the warning on Now wears a class of its own under every kind and on every layout', () => {
    expect(warning).toBeTruthy();
    const row = nearClass('now', 'hurricane', 'day:0');
    // A phone on its side in a kind whose small line under the numeral wears the week row's shadow: the label line under it wears the same.
    // Restated Dec 13, 2026: under Hurricane on a phone on its side the line was the warning's own class; it is now a heavier one of
    // its own there (settings.ts, NEAR_SHORT_WARNING_KINDS; tests/type-short-warning.test.ts), so Hurricane on Short is read apart.
    const shortLine = nearClass('now', 'hurricane', 'own:warning', 'short');
    expect(shortLine).toBeTruthy();
    expect(shortLine).not.toBe(warning);
    expect(shortLine).not.toBe(row);
    // Restated Dec 14, 2026: Hurricane's warning on Desktop wore the one close shadow; it now wears the three there as on a phone on its side (settings.ts, NEAR_DESKTOP_KINDS; tests/type-desktop-hurricane-readings.test.ts).
    for (const kind of ['tornado', 'hurricane', 'blizzard', 'snow', 'thunderstorm', 'sunny', 'clear_night']) for (const layout of [undefined, ...LAYOUTS]) expect(nearClass('now', kind, 'own:warning', layout), `${kind} ${String(layout)}`).toBe(layout === 'short' && NEAR_SHORT_LINE_KINDS.includes(kind) ? row : layout === 'short' && NEAR_SHORT_WARNING_KINDS.includes(kind) ? shortLine : layout === 'desktop' && kind === 'hurricane' ? shortLine : warning);
    expect(nearClass('now', 'tornado', 'own:warning', 'short')).toBe(row);
    expect(warning).not.toBe(nearClass('now', 'hurricane', 'day:0'));
    expect(warning).not.toBe(nearClass('now', 'snow', 'reading:wind', 'short'));
    expect(warning).not.toBe(nearClass('now', 'tornado', 'hero', 'short'));
  });

  it('fog keeps its own near ground, and no other part, screen or missing kind wears the warning\'s', () => {
    for (const kind of NEAR_KINDS) expect(nearClass('now', kind, 'own:warning'), kind).toBe(nearClass('now', kind, 'hero'));
    for (const part of ['hero', 'place', 'hour:2', 'reading:wind', 'day:3', 'own:note']) for (const kind of ['tornado', 'hurricane', 'sunny']) expect(nearClass('now', kind, part), `${kind} ${part}`).not.toBe(warning);
    for (const route of ['week', 'tonight', 'wind', 'map', 'places', 'storm']) expect(nearClass(route, 'tornado', 'own:warning'), route).not.toBe(warning);
    expect(nearClass('now', null, 'own:warning')).toBeUndefined();
    expect(nearClass('now', 'tornado')).toBeUndefined();
  });

  it('under the class a word has the one soft shadow and one close shadow, its share of white kept', () => {
    const rule = css.match(/\.nearWarning \.type \{\n {2}text-shadow: ([^;]+);/)![1]!;
    const layers = rule.split(/,\s(?=0 )/);
    expect(layers).toHaveLength(1 + NEAR_WARNING_SHADOW.times);
    expect(layers[0]).toBe('0 calc(1px * var(--type-s) * var(--type-shade, 1)) calc(14px * var(--type-s) * var(--type-shade, 1)) rgb(4 6 22 / calc(0.6 * var(--type-shade-gain, 1)))');
    expect(layers[1]).toBe('0 0 calc(6px * var(--type-s) * var(--type-shade, 1)) rgb(4 6 22 / calc(0.9 * var(--type-shade-gain, 1)))');
    const block = css.slice(css.indexOf('.nearWarning .type {'), css.indexOf('}', css.indexOf('.nearWarning .type {')));
    expect(block).not.toMatch(/color|opacity/);
  });
});
