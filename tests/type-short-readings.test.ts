// The readings of Now on a phone held on its side (the Short layout): they stand at the horizon's height, and in a kind
// whose horizon runs pale or lit their words stood under 3 to 1 (src/ui/type/settings.ts, NEAR_SHORT_KINDS). There a
// reading wears the week row's near ground, its shares of white kept; no other layout, part, screen or kind is touched.
import { describe, expect, it } from 'vitest';
import { nearClass } from '../src/ui/type';
import { LAYOUTS } from '../src/ui/layout/layout';
import { NEAR_KINDS, NEAR_PATCH_KINDS, NEAR_ROW_KINDS, NEAR_SHORT_KINDS, NEAR_SHORT_LAYOUT, NEAR_SHORT_LINE_KINDS, NEAR_SHORT_PARTS } from '../src/ui/type/settings';

describe('the near ground of the readings on a phone on its side', () => {
  const row = nearClass('now', 'hurricane', 'day:0');
  const readings = ['reading:wind', 'reading:humidity', 'reading:pressure', 'reading:sun'];

  it('the settings name the Short layout, the four readings and the kinds measured', () => {
    expect(NEAR_SHORT_LAYOUT).toBe('short');
    expect(LAYOUTS).toContain(NEAR_SHORT_LAYOUT);
    for (const part of readings) expect(NEAR_SHORT_PARTS.test(part), part).toBe(true);
    for (const part of ['hero', 'place', 'hour:2', 'day:3', 'own:readings', 'tab-pill']) expect(NEAR_SHORT_PARTS.test(part), part).toBe(false);
    expect(NEAR_SHORT_KINDS).toEqual(['tornado', 'snow', 'ice', 'hurricane', 'rainbow', 'heavy_rain']);
    // A kind that wears another near ground on its readings already is not named twice.
    for (const kind of NEAR_SHORT_KINDS) expect([...NEAR_KINDS, ...NEAR_PATCH_KINDS], kind).not.toContain(kind);
  });

  it('a reading on Short wears the week row\'s near ground in those kinds', () => {
    expect(row).toBeTruthy();
    for (const kind of NEAR_SHORT_KINDS) for (const part of readings) expect(nearClass('now', kind, part, 'short'), `${kind} ${part}`).toBe(row);
  });

  it('no other layout, part, screen or kind is touched', () => {
    for (const kind of NEAR_SHORT_KINDS) {
      for (const layout of [undefined, ...LAYOUTS.filter((name) => name !== 'short')]) for (const part of readings) expect(nearClass('now', kind, part, layout), `${kind} ${part} ${layout}`).toBeUndefined();
      // Every other part of Now wears on Short what it wears on every layout (an hour under ice its light patch), the hero and the place nothing.
      for (const part of ['place', 'hour:2', 'own:now-mark']) expect(nearClass('now', kind, part, 'short'), `${kind} ${part}`).toBe(nearClass('now', kind, part));
      expect(nearClass('now', kind, 'place', 'short'), `${kind} place`).toBeUndefined();
      // The hero: nothing, but for the kinds whose small line wears its own (tests/type-short-hero-line.test.ts).
      if (!NEAR_SHORT_LINE_KINDS.includes(kind)) expect(nearClass('now', kind, 'hero', 'short'), `${kind} hero`).toBeUndefined();
      // A day of the week row goes by its own list, on Short as on every layout.
      expect(nearClass('now', kind, 'day:3', 'short'), kind).toBe(NEAR_ROW_KINDS.includes(kind) ? row : undefined);
      for (const route of ['week', 'tonight', 'wind', 'map', 'places']) expect(nearClass(route, kind, 'reading:wind', 'short'), `${route} ${kind}`).toBeUndefined();
    }
    for (const kind of ['sunny', 'cloudy', 'rain', 'windy', 'blizzard', 'dust', 'clear_night']) for (const part of readings) expect(nearClass('now', kind, part, 'short'), `${kind} ${part}`).toBeUndefined();
    expect(nearClass('now', null, 'reading:wind', 'short')).toBeUndefined();
    // Fog and northern lights keep their own on Short.
    expect(nearClass('now', 'fog', 'reading:wind', 'short')).toBe(nearClass('now', 'fog', 'reading:wind'));
    expect(nearClass('now', 'northern_lights', 'reading:wind', 'short')).toBe(nearClass('now', 'northern_lights', 'reading:wind'));
  });
});
