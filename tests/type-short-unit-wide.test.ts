// A unit beside a reading on Now on a phone on its side, under a kind whose readings wear the week row's near ground
// (src/ui/type/settings.ts, NEAR_SHORT_KINDS that are not light: Tornado, Hurricane): the unit is small, so the wide
// shadow by its own size reached half as far as its number's and a pale band showed at its edge (MEASURED live on main
// 304ddf4d, Hurricane 640x360 at text size 1.15: "mph" 3.94 to 1). Inside a .nearRow box the unit wears the same layers,
// the wide ones twice as wide by its own size. Wider, not heavier: no layer more, no share more, nothing else changes.
import { describe, expect, it } from 'vitest';
import { nearClass, unitClass } from '../src/ui/type';
import { typeCss } from '../src/ui/type/css';
import { NEAR_ROW_SHADOW, NEAR_ROW_UNIT_WIDE_EM, NEAR_SHORT_KINDS, NEAR_SHORT_LIGHT_KINDS } from '../src/ui/type/settings';

describe('the unit of a reading inside the week row\'s near ground', () => {
  const css = typeCss();
  const layersOf = (selector: string): string[] => css.match(new RegExp(`${selector.replace(/[.]/g, '\\.')} \\{\\n {2}text-shadow: ([^;]+);`))![1]!.split(/,\s(?=0 )/);

  it('the setting is twice the row\'s wide shadow, by the unit\'s own size', () => {
    expect(NEAR_ROW_UNIT_WIDE_EM).toBe(0.8);
    expect(NEAR_ROW_UNIT_WIDE_EM).toBe(2 * NEAR_ROW_SHADOW.wide.blurEm);
  });

  it('the unit wears the row\'s layers one for one: the wide ones wider, the close ones and the shares the same', () => {
    const row = layersOf('.nearRow .type');
    const unit = layersOf('.nearRow .unit');
    expect(unit).toHaveLength(row.length);
    expect(unit).toHaveLength(1 + NEAR_ROW_SHADOW.wide.times + NEAR_ROW_SHADOW.close.times);
    expect(unit[0]).toBe(row[0]);
    for (let i = 1; i <= NEAR_ROW_SHADOW.wide.times; i += 1) {
      expect(row[i]).toBe('0 0 calc(0.4em * var(--type-shade, 1)) rgb(4 6 22 / calc(0.9 * var(--type-shade-gain, 1)))');
      expect(unit[i]).toBe('0 0 calc(0.8em * var(--type-shade, 1)) rgb(4 6 22 / calc(0.9 * var(--type-shade-gain, 1)))');
    }
    for (let i = 1 + NEAR_ROW_SHADOW.wide.times; i < row.length; i += 1) expect(unit[i]).toBe(row[i]);
  });

  it('the rule stands after the row\'s own, says nothing but the shadow, and no other box has a rule for its unit', () => {
    expect(css.indexOf('.nearRow .unit {')).toBeGreaterThan(css.indexOf('.nearRow .type {'));
    const block = css.slice(css.indexOf('.nearRow .unit {'), css.indexOf('}', css.indexOf('.nearRow .unit {')));
    expect(block).not.toMatch(/!important|color|opacity|background|box-shadow|--type-white/);
    expect(css.match(/\.near[A-Za-z]* \.unit \{/g)).toEqual(['.nearRow .unit {']);
    expect(css).not.toMatch(/\.near[A-Za-z]* \.readingUnit \{/);
  });

  it('the boxes that wear it on a phone on its side are the readings of the kinds that keep the whole rim; a unit is a word of type', () => {
    const row = nearClass('now', 'hurricane', 'day:0');
    expect(row).toBeTruthy();
    const full = NEAR_SHORT_KINDS.filter((kind) => !NEAR_SHORT_LIGHT_KINDS.includes(kind));
    // Restated Dec 14, 2026: the two were Hurricane and Tornado; Windy and Blizzard joined (tests/type-short-rough-sea-readings.test.ts).
    expect([...full].sort()).toEqual(['blizzard', 'hurricane', 'tornado', 'windy']);
    for (const kind of full) expect(nearClass('now', kind, 'reading:wind', 'short'), kind).toBe(row);
    for (const kind of NEAR_SHORT_LIGHT_KINDS) expect(nearClass('now', kind, 'reading:wind', 'short'), kind).not.toBe(row);
    // Restated Dec 14, 2026: 'desktop' stood in this list; there Hurricane's readings now wear the row's rim, units and all (settings.ts, NEAR_DESKTOP_KINDS; tests/type-desktop-hurricane-readings.test.ts).
    for (const layout of ['iphone', 'ipad']) expect(nearClass('now', 'hurricane', 'reading:wind', layout), layout).not.toBe(row);
    expect(String(nearClass('now', 'hurricane', 'reading:wind', 'desktop')).split(' ')).toContain(row);
    expect(unitClass().split(' ').length).toBeGreaterThanOrEqual(2);
    expect(unitClass()).not.toBe(unitClass({ reading: true }));
  });
});
