// The small line under the large numeral of Now on a phone held on its side (the Short layout): under Tornado on the
// smallest of those frames the low light stands behind it and it read 2.34 to 1 (src/ui/type/settings.ts,
// NEAR_SHORT_LINE_KINDS). There the hero's box wears a class under which the line alone has the week row's wide and
// close shadow; the numeral and the condition keep their one soft shadow, and no other layout, part or kind changes.
import { describe, expect, it } from 'vitest';
import { nearClass } from '../src/ui/type';
import { typeCss } from '../src/ui/type/css';
import { LAYOUTS } from '../src/ui/layout/layout';
import { NEAR_KINDS, NEAR_SHORT_LINE_KINDS, NEAR_SHORT_LINE_PARTS } from '../src/ui/type/settings';

describe('the near ground of the small line under the numeral on a phone on its side', () => {
  const line = nearClass('now', 'tornado', 'hero', 'short');
  const css = typeCss();

  it('the settings name the hero and the kind measured', () => {
    expect(NEAR_SHORT_LINE_KINDS).toEqual(['tornado']);
    expect(NEAR_SHORT_LINE_PARTS.test('hero')).toBe(true);
    for (const part of ['place', 'reading:wind', 'hour:2', 'day:3', 'tab-pill']) expect(NEAR_SHORT_LINE_PARTS.test(part), part).toBe(false);
    for (const kind of NEAR_SHORT_LINE_KINDS) expect(NEAR_KINDS, kind).not.toContain(kind);
  });

  it('the hero on Short wears the line\'s class in that kind, a class of its own', () => {
    expect(line).toBeTruthy();
    expect(line).not.toBe(nearClass('now', 'hurricane', 'day:0'));
    expect(line).not.toBe(nearClass('now', 'fog', 'hero'));
  });

  it('no other layout, part, screen or kind wears it', () => {
    for (const layout of [undefined, ...LAYOUTS.filter((name) => name !== 'short')]) expect(nearClass('now', 'tornado', 'hero', layout), String(layout)).toBeUndefined();
    for (const kind of ['sunny', 'snow', 'ice', 'hurricane', 'rainbow', 'heavy_rain', 'windy', 'blizzard', 'clear_night']) expect(nearClass('now', kind, 'hero', 'short'), kind).toBeUndefined();
    for (const part of ['place', 'hour:2', 'reading:wind', 'day:3']) expect(nearClass('now', 'tornado', part, 'short'), part).not.toBe(line);
    for (const route of ['week', 'tonight', 'wind', 'map', 'places']) expect(nearClass(route, 'tornado', 'hero', 'short'), route).toBeUndefined();
    // Fog keeps its own on the hero.
    expect(nearClass('now', 'fog', 'hero', 'short')).toBe(nearClass('now', 'fog', 'hero'));
  });

  it('under the class the line alone has the week row\'s shadow, its share of white kept', () => {
    const rule = css.match(/\.nearLine \.line \{\n {2}text-shadow: ([^;]+);/)![1]!;
    const row = css.match(/\.nearRow \.type \{\n {2}text-shadow: ([^;]+);/)![1]!;
    expect(rule).toBe(row);
    // No rule of the class reaches the numeral, the condition or every piece of type, and none sets a share of white.
    expect(css).not.toMatch(/\.nearLine \.type\b/);
    expect(css).not.toMatch(/\.nearLine \.heroNumeral/);
    expect(css).not.toMatch(/\.nearLine[^{]*\{\n {2}--type-white/);
    expect(css.match(/^\.nearLine\b/gm)!.length).toBe(1);
  });
});
