// The low of a day on a phone on its side under a rough sea (the words a visitor reads): the white line of a
// breaking wave passes behind the week row, and the row's dimmest word, the low, falls under 3 to 1 against it.
// MEASURED in capture on main f21aa1e8 at text size 1: Blizzard at 560 x 320 "17°" 2.03 to 1, Windy at 3 PM "62°"
// 2.62, Hurricane at 667 x 375 "80°" 2.78. So the low there wears the row's shadow with more close layers
// (src/ui/type/settings.ts, NEAR_ROW_DEEP_CLOSE_TIMES and NEAR_ROW_DEEP_KINDS). Nothing else changes.
import { describe, expect, it } from 'vitest';
import { nearClass, typeClass } from '../src/ui/type';
import { typeCss } from '../src/ui/type/css';
import { LAYOUTS } from '../src/ui/layout/layout';
import { NEAR_ROW_DEEP_CLOSE_TIMES, NEAR_ROW_DEEP_KINDS, NEAR_ROW_KINDS, NEAR_ROW_SHADOW, NEAR_SHORT_LAYOUT } from '../src/ui/type/settings';

describe('the low of a day on a phone on its side under a rough sea', () => {
  const css = typeCss();
  const layersOf = (selector: string): string[] => css.match(new RegExp(`${selector.replace(/[.]/g, '\\.')} \\{\\n {2}text-shadow: ([^;]+);`))![1]!.split(/,\s(?=0 )/);
  const row = nearClass('now', 'tornado', 'day:0')!;

  it('the kinds are three of the row\'s four, and the close layers are more than the row\'s', () => {
    expect(NEAR_ROW_DEEP_KINDS).toEqual(['hurricane', 'windy', 'blizzard']);
    for (const kind of NEAR_ROW_DEEP_KINDS) expect(NEAR_ROW_KINDS, kind).toContain(kind);
    expect(NEAR_ROW_DEEP_CLOSE_TIMES).toBe(8);
    expect(NEAR_ROW_DEEP_CLOSE_TIMES).toBeGreaterThan(NEAR_ROW_SHADOW.close.times);
  });

  it('the low wears the row\'s layers one for one, with the close one more times and no other change', () => {
    const rowLayers = layersOf('.nearRow .type');
    const lowLayers = layersOf('.nearRowDeep .secondLine');
    const head = 1 + NEAR_ROW_SHADOW.wide.times;
    expect(rowLayers.length).toBe(head + NEAR_ROW_SHADOW.close.times);
    expect(lowLayers.length).toBe(head + NEAR_ROW_DEEP_CLOSE_TIMES);
    expect(lowLayers.slice(0, head)).toEqual(rowLayers.slice(0, head));
    const close = rowLayers[head]!;
    expect(close).toContain(`${NEAR_ROW_SHADOW.close.blurPx}px`);
    for (const layer of lowLayers.slice(head)) expect(layer).toBe(close);
    // The rule stands after the row's own, says nothing but the shadow, and no other word of the box has one.
    expect(css.indexOf('.nearRowDeep .secondLine {')).toBeGreaterThan(css.indexOf('.nearRow .type {'));
    expect(css.match(/\.nearRowDeep[^{]*\{[^}]*\}/g)!.length).toBe(1);
    expect(css.match(/\.nearRowDeep[^{]*\{([^}]*)\}/)![1]!.trim().split('\n').length).toBe(1);
  });

  it('a day on Now on that layout wears the row\'s class and this one; the low is a word of type', () => {
    for (const kind of NEAR_ROW_DEEP_KINDS) {
      for (const part of ['day:0', 'day:3', 'day:6']) {
        const classes = nearClass('now', kind, part, NEAR_SHORT_LAYOUT)!.split(' ');
        expect(classes.length, `${kind} ${part}`).toBe(2);
        expect(classes[0], `${kind} ${part}`).toBe(row);
        expect(classes[1], `${kind} ${part}`).not.toBe(row);
      }
    }
    expect(typeClass('secondLine').split(' ').length).toBeGreaterThanOrEqual(2);
  });

  it('no other layout, screen, part or kind is touched', () => {
    for (const kind of NEAR_ROW_DEEP_KINDS) {
      for (const layout of [undefined, ...LAYOUTS.filter((name) => name !== NEAR_SHORT_LAYOUT)]) expect(nearClass('now', kind, 'day:3', layout), `${kind} ${layout}`).toBe(row);
      expect(nearClass('places', kind, 'day:3', NEAR_SHORT_LAYOUT), kind).toBe(row);
      for (const part of ['reading:wind', 'reading:sun']) expect(nearClass('now', kind, part, NEAR_SHORT_LAYOUT), `${kind} ${part}`).toBe(row);
      for (const part of ['place', 'hour:2', 'own:now-mark']) expect(nearClass('now', kind, part, NEAR_SHORT_LAYOUT), `${kind} ${part}`).toBe(nearClass('now', kind, part));
    }
    // Tornado, the row's fourth kind, read clean (no word under 4.5 to 1 in 48 frames at 560 x 320) and keeps the row's class alone.
    expect(nearClass('now', 'tornado', 'day:3', NEAR_SHORT_LAYOUT)).toBe(row);
    for (const kind of ['sunny', 'rain', 'snow', 'ice']) expect(nearClass('now', kind, 'day:3', NEAR_SHORT_LAYOUT), kind).toBeUndefined();
  });
});
