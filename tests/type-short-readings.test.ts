// The readings of Now on a phone held on its side (the Short layout): they stand at the horizon's height, and in a kind
// whose horizon runs pale or lit their words stood under 3 to 1 (src/ui/type/settings.ts, NEAR_SHORT_KINDS). There a
// reading wears the week row's near ground, or half of it where the days row beside it is bare, its shares of white
// kept; no other layout, part, screen or kind is touched.
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { nearClass } from '../src/ui/type';
import { LAYOUTS } from '../src/ui/layout/layout';
import { NEAR_KINDS, NEAR_PATCH_KINDS, NEAR_ROW_KINDS, NEAR_ROW_SHADOW, NEAR_SHORT_KINDS, NEAR_SHORT_LAYOUT, NEAR_SHORT_LIGHT_KINDS, NEAR_SHORT_LIGHT_SHADOW, NEAR_SHORT_LINE_KINDS, NEAR_SHORT_PARTS } from '../src/ui/type/settings';

describe('the near ground of the readings on a phone on its side', () => {
  const row = nearClass('now', 'hurricane', 'day:0');
  const readings = ['reading:wind', 'reading:humidity', 'reading:pressure', 'reading:sun'];

  it('the settings name the Short layout, the four readings and the kinds measured', () => {
    expect(NEAR_SHORT_LAYOUT).toBe('short');
    expect(LAYOUTS).toContain(NEAR_SHORT_LAYOUT);
    for (const part of readings) expect(NEAR_SHORT_PARTS.test(part), part).toBe(true);
    for (const part of ['hero', 'place', 'hour:2', 'day:3', 'own:readings', 'tab-pill']) expect(NEAR_SHORT_PARTS.test(part), part).toBe(false);
    // Restated Dec 14, 2026: Windy and Blizzard joined the six (settings.ts, NEAR_SHORT_KINDS; tests/type-short-rough-sea-readings.test.ts).
    expect(NEAR_SHORT_KINDS).toEqual(['tornado', 'snow', 'ice', 'hurricane', 'rainbow', 'heavy_rain', 'windy', 'blizzard']);
    // A kind that wears another near ground on its readings already is not named twice.
    for (const kind of NEAR_SHORT_KINDS) expect([...NEAR_KINDS, ...NEAR_PATCH_KINDS], kind).not.toContain(kind);
  });

  // Restated Dec 12, 2026 (the lead's D684, open row 1): every one of the six kinds wore the week row's rim; now the four
  // whose days row is bare wear half of it, all four readings alike, and Tornado and Hurricane keep the whole.
  it('a reading on Short wears the week row\'s near ground where the days row wears it, and half of it where the days row is bare', () => {
    expect(row).toBeTruthy();
    const light = nearClass('now', 'snow', 'reading:wind', 'short');
    expect(light).toBeTruthy();
    expect(light).not.toBe(row);
    expect(NEAR_SHORT_LIGHT_KINDS).toEqual(['snow', 'ice', 'rainbow', 'heavy_rain']);
    for (const kind of NEAR_SHORT_LIGHT_KINDS) {
      expect(NEAR_SHORT_KINDS, kind).toContain(kind);
      expect(NEAR_ROW_KINDS, kind).not.toContain(kind);
    }
    // Restated Dec 14, 2026: the kinds that keep the whole rim were Tornado and Hurricane; Windy and Blizzard joined them.
    expect(NEAR_SHORT_KINDS.filter((kind) => !NEAR_SHORT_LIGHT_KINDS.includes(kind))).toEqual(['tornado', 'hurricane', 'windy', 'blizzard']);
    for (const kind of NEAR_SHORT_KINDS) for (const part of readings) expect(nearClass('now', kind, part, 'short'), `${kind} ${part}`).toBe(NEAR_SHORT_LIGHT_KINDS.includes(kind) ? light : row);
  });

  it('the lighter rim is half the week row\'s: two wide shadows and one close, by the same sizes and share, and keeps the shares of white', () => {
    expect(NEAR_SHORT_LIGHT_SHADOW).toEqual({ wide: { blurEm: 0.4, share: 0.9, times: 2 }, close: { blurPx: 6, share: 0.9, times: 1 } });
    expect(NEAR_SHORT_LIGHT_SHADOW.wide.times * 2).toBe(NEAR_ROW_SHADOW.wide.times);
    expect(NEAR_SHORT_LIGHT_SHADOW.close.times * 2).toBe(NEAR_ROW_SHADOW.close.times);
    expect(NEAR_SHORT_LIGHT_SHADOW.wide.blurEm).toBe(NEAR_ROW_SHADOW.wide.blurEm);
    expect(NEAR_SHORT_LIGHT_SHADOW.close.blurPx).toBe(NEAR_ROW_SHADOW.close.blurPx);
    const css = readFileSync(new URL('../src/ui/type/type.module.css', import.meta.url), 'utf8');
    const rule = css.match(/^\.nearShort \.type \{\n {2}text-shadow: ([^;]+);/m)![1]!;
    expect(rule.match(/0 0 calc\(0\.4em \* var\(--type-shade, 1\)\) rgb\(4 6 22 \/ calc\(0\.9 \* var\(--type-shade-gain, 1\)\)\)/g)!.length).toBe(2);
    expect(rule.match(/0 0 calc\(6px \* var\(--type-s\) \* var\(--type-shade, 1\)\) rgb\(4 6 22 \/ calc\(0\.9 \* var\(--type-shade-gain, 1\)\)\)/g)!.length).toBe(1);
    expect(rule.startsWith('0 calc(1px * var(--type-s) * var(--type-shade, 1)) calc(14px * var(--type-s) * var(--type-shade, 1)) rgb(4 6 22 / calc(0.6 * var(--type-shade-gain, 1)))')).toBe(true);
    expect(css.match(/^\.nearShort\b/gm)!.length).toBe(1);
    expect(css).not.toMatch(/\.nearShort[^{]*\{\n {2}--type-white/);
  });

  it('no other layout, part, screen or kind is touched', () => {
    for (const kind of NEAR_SHORT_KINDS) {
      // Restated Dec 14, 2026: every layout but Short read none; Desktop under Hurricane now wears the week row's rim with its deep close layers (settings.ts, NEAR_DESKTOP_KINDS; tests/type-desktop-hurricane-readings.test.ts).
      // Restated Dec 14, 2026: Hurricane alone became Hurricane and Ice (tests/type-desktop-ice-readings.test.ts).
      for (const layout of [undefined, ...LAYOUTS.filter((name) => name !== 'short')]) for (const part of readings) expect(nearClass('now', kind, part, layout), `${kind} ${part} ${layout}`).toBe(layout === 'desktop' && ['hurricane', 'ice'].includes(kind) ? nearClass('now', kind, 'reading:wind', 'desktop') : undefined);
      // Restated Dec 14, 2026: the line above named Hurricane's two classes for both kinds; Hurricane stays in the row's box, Ice wears the half rim's box and the small words' class (settings.ts, NEAR_DESKTOP_LIGHT_KINDS).
      expect(String(nearClass('now', 'hurricane', 'reading:wind', 'desktop')).split(' ')[0]).toBe(String(nearClass('now', 'hurricane', 'day:0', 'short')).split(' ')[0]);
      expect(String(nearClass('now', 'ice', 'reading:wind', 'desktop')).split(' ')[0]).toBe(nearClass('now', 'snow', 'reading:wind', 'short'));
      // Every other part of Now wears on Short what it wears on every layout (an hour under ice its light patch), the hero and the place nothing.
      for (const part of ['place', 'hour:2', 'own:now-mark']) expect(nearClass('now', kind, part, 'short'), `${kind} ${part}`).toBe(nearClass('now', kind, part));
      expect(nearClass('now', kind, 'place', 'short'), `${kind} place`).toBeUndefined();
      // The hero: nothing, but for the kinds whose small line wears its own (tests/type-short-hero-line.test.ts).
      if (!NEAR_SHORT_LINE_KINDS.includes(kind)) expect(nearClass('now', kind, 'hero', 'short'), `${kind} hero`).toBeUndefined();
      // A day of the week row goes by its own list, on Short as on every layout.
      // Restated Dec 14, 2026: the day wore the row's class alone; under a kind of NEAR_ROW_DEEP_KINDS it now wears a second class after it, for its low (tests/type-week-row-low-deep.test.ts).
      expect(nearClass('now', kind, 'day:3', 'short')?.split(' ')[0], kind).toBe(NEAR_ROW_KINDS.includes(kind) ? row : undefined);
      for (const route of ['week', 'tonight', 'wind', 'map', 'places']) expect(nearClass(route, kind, 'reading:wind', 'short'), `${route} ${kind}`).toBeUndefined();
    }
    // Restated Dec 14, 2026: Windy and Blizzard stood in this list of bare kinds; they joined NEAR_SHORT_KINDS and are held by the loop above.
    for (const kind of ['sunny', 'cloudy', 'rain', 'dust', 'clear_night']) for (const part of readings) expect(nearClass('now', kind, part, 'short'), `${kind} ${part}`).toBeUndefined();
    expect(nearClass('now', null, 'reading:wind', 'short')).toBeUndefined();
    // Fog and northern lights keep their own on Short.
    expect(nearClass('now', 'fog', 'reading:wind', 'short')).toBe(nearClass('now', 'fog', 'reading:wind'));
    expect(nearClass('now', 'northern_lights', 'reading:wind', 'short')).toBe(nearClass('now', 'northern_lights', 'reading:wind'));
  });
});
