// Desktop Now under Ice (the words a visitor reads): the horizon's pale glow stands behind the right column. MEASURED
// on live pages of main 4ea4271f at text size 1, two looks each: at 1440 x 900 "In 10 min" 2.59 to 1 and 11 words
// under 4.5; at 1300 x 650 "in" 2.54 and "PRESSURE" 2.61; at 1366 x 768 "mph" 2.81 and "SUNRISE" 2.97. The half rim
// left "in" at 3.48 and "mph" at 3.41. The row's rim with its deep close layers (what Hurricane wears) passed and read
// as a dark blot behind every word on the pale sky (the lead's D1892); two thirds of it passed and still stood as a
// smudge with the letters hidden, though only the dim words (units, second lines) were near 4.5. So the readings wear
// the half rim, every word of them, and the unit and the second line stand in white in place of 0.74 of it
// (src/ui/type/settings.ts, NEAR_DESKTOP_LIGHT_KINDS and NEAR_DESKTOP_LIGHT_WHITE; the rule `.nearSmall .unit,
// .nearSmall .secondLine`, one declaration and no shadow, in the class the small words beside them wear). The line under the numeral and an hour's chance of rain,
// which stood under 4.5 beside them, wear the half rim alone of their boxes (NEAR_DESKTOP_SMALL_PARTS).
// Nothing else changes.
import { describe, expect, it } from 'vitest';
import { nearClass } from '../src/ui/type';
import { typeCss } from '../src/ui/type/css';
import {
  NEAR_DESKTOP_KINDS,
  NEAR_DESKTOP_LAYOUT,
  NEAR_DESKTOP_LIGHT_KINDS,
  NEAR_DESKTOP_LIGHT_WHITE,
  NEAR_DESKTOP_SMALL_PARTS,
  NEAR_ROW_SHADOW,
  NEAR_SHORT_LAYOUT,
  NEAR_SHORT_LIGHT_KINDS,
  NEAR_SHORT_LIGHT_SHADOW,
} from '../src/ui/type/settings';

const css = typeCss();
const ruleOf = (selector: string): string => css.match(new RegExp(`\\n${selector.replace(/[.]/g, '\\.')} \\{\\n {2}text-shadow: ([^;]+);`))![1]!;
const WIDE = /0 0 calc\(0\.4em \* var\(--type-shade, 1\)\) rgb\(4 6 22 \/ calc\(0\.9 \* var\(--type-shade-gain, 1\)\)\)/g;
const CLOSE = /0 0 calc\(6px \* var\(--type-s\) \* var\(--type-shade, 1\)\) rgb\(4 6 22 \/ calc\(0\.9 \* var\(--type-shade-gain, 1\)\)\)/g;

describe('the readings on Desktop under Ice', () => {
  const readings = ['reading:wind', 'reading:humidity', 'reading:pressure', 'reading:sun'];
  const deep = nearClass('now', 'hurricane', 'reading:wind', NEAR_DESKTOP_LAYOUT);
  const light = nearClass('now', 'ice', 'reading:wind', NEAR_DESKTOP_LAYOUT);
  const half = nearClass('now', 'snow', 'reading:wind', NEAR_SHORT_LAYOUT);

  it('Ice is one of the kinds, and the one that wears the lighter rim', () => {
    expect(NEAR_DESKTOP_KINDS).toContain('ice');
    expect(NEAR_DESKTOP_LIGHT_KINDS).toEqual(['ice']);
    expect(NEAR_SHORT_LIGHT_KINDS).toContain('ice');
  });

  it('the readings wear the half rim\'s box on Desktop, with the small words\' class beside it, and leave the row\'s box', () => {
    const row = nearClass('now', 'hurricane', 'day:2');
    expect(row).toBeTruthy();
    const [first, second, ...rest] = String(light).split(' ');
    expect(rest).toEqual([]);
    expect(first).toBe(half);
    expect(String(deep).split(' ')[0]).toBe(row);
    expect(second).toBeTruthy();
    expect(String(light).split(' ')).not.toContain(row);
    expect(String(deep).split(' ')).not.toContain(second);
    expect(String(half).split(' ')).not.toContain(second);
    for (const part of readings) expect(nearClass('now', 'ice', part, NEAR_DESKTOP_LAYOUT), part).toBe(light);
  });

  it('every word of a reading has the half rim, fewer layers than the row\'s, and no rule of shadow is the kind\'s own', () => {
    const word = ruleOf('.nearShort .type');
    expect(word.match(WIDE)!.length).toBe(NEAR_SHORT_LIGHT_SHADOW.wide.times);
    expect(word.match(CLOSE)!.length).toBe(NEAR_SHORT_LIGHT_SHADOW.close.times);
    expect(NEAR_SHORT_LIGHT_SHADOW.wide.times).toBeLessThan(NEAR_ROW_SHADOW.wide.times);
    expect(NEAR_SHORT_LIGHT_SHADOW.close.times).toBeLessThan(NEAR_ROW_SHADOW.close.times);
    // The class beside it is the small words' own (one name, no new one), and holds one declaration more and no shadow.
    expect(String(light).split(' ')[1]).toBe(nearClass('now', 'ice', 'hero', NEAR_DESKTOP_LAYOUT));
    expect(css).toContain(`\n.nearSmall .unit,\n.nearSmall .secondLine {\n  --type-white: ${NEAR_DESKTOP_LIGHT_WHITE};\n}\n`);
    expect(css).not.toContain('nearLight');
  });

  it('the unit and the second line stand in white in place of their 0.74, a share the kit already has', () => {
    expect(NEAR_DESKTOP_LIGHT_WHITE).toBe(1);
    expect(NEAR_DESKTOP_LIGHT_WHITE).toBeGreaterThan(0.74);
    // The two words' own rules still say 0.74 for every other box.
    expect(css).toMatch(/\n\.unit \{\n[^}]*--type-white: 0\.74;/);
    expect(css).toMatch(/\n\.secondLine \{\n[^}]*--type-white: 0\.74;/);
    // And the lighter rule stands after both, so it is the one read inside its box.
    expect(css.indexOf('\n.nearSmall .unit,')).toBeGreaterThan(css.indexOf('\n.unit {'));
    expect(css.indexOf('\n.nearSmall .unit,')).toBeGreaterThan(css.indexOf('\n.secondLine {'));
  });

  it('the small line under the numeral and an hour\'s chance of rain wear the half rim, alone of their boxes', () => {
    const small = nearClass('now', 'ice', 'hero', NEAR_DESKTOP_LAYOUT);
    expect(small).toBeTruthy();
    expect(String(small).split(' ')).toHaveLength(1);
    expect(NEAR_DESKTOP_SMALL_PARTS.test('hero')).toBe(true);
    expect(NEAR_DESKTOP_SMALL_PARTS.test('hour:11')).toBe(true);
    for (const part of ['place', 'reading:wind', 'day:3', 'own:now-mark', 'own:warning']) expect(NEAR_DESKTOP_SMALL_PARTS.test(part), part).toBe(false);
    // An hour keeps the light patch it wears on every layout, and wears the same class with it.
    const patch = nearClass('now', 'ice', 'hour:2');
    expect(patch).toBeTruthy();
    for (const part of ['hour:0', 'hour:2', 'hour:5']) expect(nearClass('now', 'ice', part, NEAR_DESKTOP_LAYOUT), part).toBe(`${patch} ${small}`);
    // One rule, the half rim's own, with the two words named before it: no layer and no declaration is new.
    expect(css).toContain('\n.nearSmall .line,\n.nearSmall .chanceOfRain,\n.nearShort .type {\n');
    expect(css.match(/\.nearSmall /g)!.length).toBe(4 + 2);
    const half = ruleOf('.nearShort .type');
    expect(half.match(WIDE)!.length).toBe(NEAR_SHORT_LIGHT_SHADOW.wide.times);
    expect(half.match(CLOSE)!.length).toBe(NEAR_SHORT_LIGHT_SHADOW.close.times);
    // Not on another layout, and not under Hurricane.
    for (const layout of ['iphone', 'ipad', 'short', undefined]) {
      expect(nearClass('now', 'ice', 'hero', layout) ?? '', String(layout)).not.toContain(String(small));
      expect(nearClass('now', 'ice', 'hour:2', layout) ?? '', String(layout)).not.toContain(String(small));
    }
    expect(nearClass('now', 'hurricane', 'hero', NEAR_DESKTOP_LAYOUT) ?? '').not.toContain(String(small));
    expect(nearClass('now', 'hurricane', 'hour:2', NEAR_DESKTOP_LAYOUT) ?? '').not.toContain(String(small));
  });

  it('no other layout, screen or part of Ice is touched', () => {
    for (const part of readings) {
      expect(nearClass('now', 'ice', part, NEAR_SHORT_LAYOUT), `${part} on its side`).toBe(half);
      for (const layout of ['iphone', 'ipad', undefined]) expect(nearClass('now', 'ice', part, layout), `${part} ${String(layout)}`).toBeUndefined();
    }
    for (const part of ['place', 'own:now-mark', 'day:3']) expect(nearClass('now', 'ice', part, NEAR_DESKTOP_LAYOUT), part).toBe(nearClass('now', 'ice', part));
    for (const route of ['week', 'wind', 'map']) expect(nearClass(route, 'ice', 'reading:wind', NEAR_DESKTOP_LAYOUT), route).toBeUndefined();
  });
});
