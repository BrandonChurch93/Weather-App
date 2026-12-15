// Desktop Now under Ice (the words a visitor reads): the horizon's pale glow stands behind the right column. MEASURED
// on live pages of main 4ea4271f at text size 1, two looks each: at 1440 x 900 "In 10 min" 2.59 to 1 and 11 words
// under 4.5; at 1300 x 650 "in" 2.54 and "PRESSURE" 2.61; at 1366 x 768 "mph" 2.81 and "SUNRISE" 2.97. The half rim
// left "in" at 3.48 and "mph" at 3.41. The row's rim with its deep close layers (what Hurricane wears) passed and read
// as a dark blot behind every word on the pale sky (the lead's D1892). So the readings wear about two thirds of it:
// three wide layers and one close one, a second line five close ones, and a unit the row's full layers by its
// number's reach (src/ui/type/settings.ts, NEAR_DESKTOP_LIGHT_KINDS; the rules `.nearLight .type` and
// `.nearLight .secondLine`, with the row's own `.nearRow .unit` after them). The line under the numeral and an
// hour's chance of rain, which stood under 4.5 beside them, wear the half rim alone of their boxes (NEAR_DESKTOP_SMALL_PARTS).
// Nothing else changes.
import { describe, expect, it } from 'vitest';
import { nearClass } from '../src/ui/type';
import { typeCss } from '../src/ui/type/css';
import {
  NEAR_DESKTOP_KINDS,
  NEAR_DESKTOP_LAYOUT,
  NEAR_DESKTOP_LIGHT_DEEP_CLOSE_TIMES,
  NEAR_DESKTOP_LIGHT_KINDS,
  NEAR_DESKTOP_LIGHT_SHADOW,
  NEAR_DESKTOP_SMALL_PARTS,
  NEAR_ROW_DEEP_CLOSE_TIMES,
  NEAR_ROW_SHADOW,
  NEAR_SHORT_LAYOUT,
  NEAR_SHORT_LIGHT_KINDS,
  NEAR_SHORT_LIGHT_SHADOW,
} from '../src/ui/type/settings';

const css = typeCss();
const ruleOf = (selector: string): string => css.match(new RegExp(`\\n${selector.replace(/[.]/g, '\\.')} \\{\\n {2}text-shadow: ([^;]+);`))![1]!;
const WIDE = /0 0 calc\(0\.4em \* var\(--type-shade, 1\)\) rgb\(4 6 22 \/ calc\(0\.9 \* var\(--type-shade-gain, 1\)\)\)/g;
const WIDE_UNIT = /0 0 calc\(0\.8em \* var\(--type-shade, 1\)\) rgb\(4 6 22 \/ calc\(0\.9 \* var\(--type-shade-gain, 1\)\)\)/g;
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

  it('the readings stay in the row\'s box on Desktop and wear the lighter class in place of the deep one', () => {
    const row = nearClass('now', 'hurricane', 'day:2');
    expect(row).toBeTruthy();
    const [first, second, ...rest] = String(light).split(' ');
    expect(rest).toEqual([]);
    expect(first).toBe(row);
    expect(String(deep).split(' ')[0]).toBe(row);
    expect(second).toBeTruthy();
    expect(String(deep).split(' ')).not.toContain(second);
    expect(String(half).split(' ')).not.toContain(second);
    for (const part of readings) expect(nearClass('now', 'ice', part, NEAR_DESKTOP_LAYOUT), part).toBe(light);
  });

  it('a word has about two thirds of the row\'s layers, a second line fewer close ones than the deep rule', () => {
    expect(NEAR_DESKTOP_LIGHT_SHADOW).toEqual({ wide: { blurEm: 0.4, share: 0.9, times: 3 }, close: { blurPx: 6, share: 0.9, times: 1 } });
    expect(NEAR_DESKTOP_LIGHT_SHADOW.wide.times).toBeLessThan(NEAR_ROW_SHADOW.wide.times);
    expect(NEAR_DESKTOP_LIGHT_SHADOW.close.times).toBeLessThan(NEAR_ROW_SHADOW.close.times);
    expect(NEAR_DESKTOP_LIGHT_DEEP_CLOSE_TIMES).toBe(5);
    expect(NEAR_DESKTOP_LIGHT_DEEP_CLOSE_TIMES).toBeLessThan(NEAR_ROW_DEEP_CLOSE_TIMES);
    const word = ruleOf('.nearLight .type');
    expect(word.match(WIDE)!.length).toBe(3);
    expect(word.match(CLOSE)!.length).toBe(1);
    const second = ruleOf('.nearLight .secondLine');
    expect(second.match(WIDE)!.length).toBe(3);
    expect(second.match(CLOSE)!.length).toBe(5);
  });

  it('a unit keeps the row\'s full layers by its number\'s reach: the row\'s own rule stands after the lighter two, which stand after the row\'s', () => {
    const unit = ruleOf('.nearRow .unit');
    expect(unit.match(WIDE_UNIT)!.length).toBe(NEAR_ROW_SHADOW.wide.times);
    expect(unit.match(CLOSE)!.length).toBe(NEAR_ROW_SHADOW.close.times);
    const at = (selector: string): number => css.indexOf(`\n${selector} {`);
    expect(at('.nearRow .type')).toBeGreaterThan(-1);
    expect(at('.nearLight .type')).toBeGreaterThan(at('.nearRow .type'));
    expect(at('.nearLight .secondLine')).toBeGreaterThan(at('.nearLight .type'));
    expect(at('.nearRow .unit')).toBeGreaterThan(at('.nearLight .secondLine'));
    expect(css.match(/^\.nearLight [^{\n]*\{$/gm)).toEqual(['.nearLight .type {', '.nearLight .secondLine {']);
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
    expect(css.match(/\.nearSmall /g)!.length).toBe(2 + 1);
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
