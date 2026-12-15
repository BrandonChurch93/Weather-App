// The week row on a phone on its side under a low warm sun (settings.ts, NEAR_SHORT_ROW_KINDS): a day wears the
// week row's rim there, under Dust half of it. MEASURED live before it, on main: Hot "SUN" 1.80 to 1 at 852 x 393, Dust "55°" 2.02 at 667 x 375.
import { describe, expect, it } from 'vitest';
import { nearClass } from '../src/ui/type';
import { NEAR_ROW_KINDS, NEAR_ROW_LIGHT_KINDS, NEAR_SHORT_LIGHT_KINDS, NEAR_SHORT_ROW_KINDS, NEAR_SHORT_ROW_LIGHT_KINDS } from '../src/ui/type/settings';

describe('the week row on a phone on its side under Hot and Dust', () => {
  const row = nearClass('now', 'hurricane', 'day:0', 'iphone');
  const half = nearClass('now', NEAR_SHORT_LIGHT_KINDS[0], 'reading:wind', 'short');
  it('the kinds are named once, and are not kinds of the week row on every layout', () => {
    expect(NEAR_SHORT_ROW_KINDS).toEqual(['hot', 'dust']);
    for (const kind of NEAR_SHORT_ROW_KINDS) expect(NEAR_ROW_KINDS, kind).not.toContain(kind);
    expect(NEAR_SHORT_ROW_LIGHT_KINDS).toEqual(['dust']);
    for (const kind of NEAR_SHORT_ROW_LIGHT_KINDS) expect(NEAR_SHORT_ROW_KINDS, kind).toContain(kind);
  });
  it('on Short every day wears the week row\'s rim under Hot, and half of it (the one the readings wear under snow) under Dust', () => {
    expect(row).toBeDefined();
    expect(half).toBeDefined();
    expect(half).not.toBe(row);
    for (const kind of NEAR_SHORT_ROW_KINDS) for (let day = 0; day < 7; day += 1) expect(nearClass('now', kind, `day:${day}`, 'short'), `${kind} ${day}`).toBe(NEAR_SHORT_ROW_LIGHT_KINDS.includes(kind) ? half : row);
  });
  // Restated with the Dust week row (settings.ts, NEAR_ROW_LIGHT_KINDS; the lead's D1491): the line read "toBeUndefined()" for both kinds; Dust now wears the half rim on every layout of Now.
  it('on no other layout but for a kind of the half rim on every layout (Dust), and on no other screen', () => {
    for (const kind of NEAR_SHORT_ROW_KINDS) {
      for (const layout of [undefined, 'desktop', 'ipad', 'iphone', 'glance']) expect(nearClass('now', kind, 'day:3', layout), `${kind} ${layout}`).toBe(NEAR_ROW_LIGHT_KINDS.includes(kind) ? half : undefined);
      for (const route of ['week', 'tonight', 'places', 'wind']) expect(nearClass(route, kind, 'day:3', 'short'), `${kind} ${route}`).toBeUndefined();
    }
  });
  it('the hours, the readings, the hero and the place there stay bare', () => {
    for (const kind of NEAR_SHORT_ROW_KINDS) for (const part of ['hour:2', 'reading:wind', 'reading:sun', 'hero', 'place', 'own:now-mark']) expect(nearClass('now', kind, part, 'short'), `${kind} ${part}`).toBeUndefined();
  });
  it('no other bare kind gains it: sunny, haze, smoke and clear night keep the bare row on Short', () => {
    for (const kind of ['sunny', 'haze', 'smoke', 'clear_night', 'partly_cloudy', 'rain']) expect(nearClass('now', kind, 'day:3', 'short'), kind).toBeUndefined();
  });
  it('the kinds of the week row keep it on every layout', () => {
    // Restated Dec 14, 2026: the day's class was the row's alone; on Short under a kind of NEAR_ROW_DEEP_KINDS a second class follows it, for the day's low (tests/type-week-row-low-deep.test.ts). The row's class stays first.
    for (const kind of NEAR_ROW_KINDS) for (const layout of ['short', 'iphone', 'ipad', 'desktop']) expect(nearClass('now', kind, 'day:3', layout)?.split(' ')[0], `${kind} ${layout}`).toBe(row);
  });
});
