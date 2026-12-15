// Desktop Now under Ice (the words a visitor reads): the horizon's pale glow stands behind the right column. MEASURED
// on live pages of main 4ea4271f at text size 1, two looks each: at 1440 x 900 "In 10 min" 2.59 to 1 and 11 words
// under 4.5; at 1300 x 650 "in" 2.54 and "PRESSURE" 2.61; at 1366 x 768 "mph" 2.81 and "SUNRISE" 2.97. The half rim
// left "in" at 3.48 and "mph" at 3.41, the row's rim alone "mph" at 3.84. So on that layout the readings wear what
// they wear under Hurricane: the week row's rim with its deep close layers (src/ui/type/settings.ts,
// NEAR_DESKTOP_KINDS). No rule of CSS is new. Nothing else changes.
import { describe, expect, it } from 'vitest';
import { nearClass } from '../src/ui/type';
import { NEAR_DESKTOP_KINDS, NEAR_DESKTOP_LAYOUT, NEAR_SHORT_LAYOUT, NEAR_SHORT_LIGHT_KINDS } from '../src/ui/type/settings';

describe('the readings on Desktop under Ice', () => {
  const readings = ['reading:wind', 'reading:humidity', 'reading:pressure', 'reading:sun'];
  const deep = nearClass('now', 'hurricane', 'reading:wind', NEAR_DESKTOP_LAYOUT);
  const half = nearClass('now', 'snow', 'reading:wind', NEAR_SHORT_LAYOUT);

  it('Ice is one of the kinds', () => {
    expect(NEAR_DESKTOP_KINDS).toContain('ice');
    expect(NEAR_SHORT_LIGHT_KINDS).toContain('ice');
  });

  it('the readings wear the week row\'s rim with its deep close layers on Desktop, as under Hurricane', () => {
    expect(deep).toBeTruthy();
    expect(String(deep).split(' ')).toHaveLength(2);
    for (const part of readings) expect(nearClass('now', 'ice', part, NEAR_DESKTOP_LAYOUT), part).toBe(deep);
  });

  it('no other layout, screen or part of Ice is touched', () => {
    for (const part of readings) {
      expect(nearClass('now', 'ice', part, NEAR_SHORT_LAYOUT), `${part} on its side`).toBe(half);
      for (const layout of ['iphone', 'ipad', undefined]) expect(nearClass('now', 'ice', part, layout), `${part} ${String(layout)}`).toBeUndefined();
    }
    for (const part of ['hero', 'place', 'hour:2', 'own:now-mark', 'day:3']) expect(nearClass('now', 'ice', part, NEAR_DESKTOP_LAYOUT), part).toBe(nearClass('now', 'ice', part));
    for (const route of ['week', 'wind', 'map']) expect(nearClass(route, 'ice', 'reading:wind', NEAR_DESKTOP_LAYOUT), route).toBeUndefined();
  });
});
