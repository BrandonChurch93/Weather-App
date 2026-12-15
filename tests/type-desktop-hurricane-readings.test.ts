// Desktop Now under Hurricane (the words a visitor reads): a pale band of cloud lies along the horizon behind the
// readings and the warning's second line. MEASURED by tests/type-ground.mjs on main f21aa1e8 at eight frames (0 to
// 1200): the same six lines over their limit at every frame, "in" 3.33 to 3.41 to 1, "PM" 3.49 to 3.57, "Dew point
// 79°" 3.81 to 4.00, "SUNSET" 4.23 to 4.34, "PRESSURE" 4.39 to 4.44, "Until 11:00 PM EDT" 3.75 to 4.39. On that
// layout the readings wear the week row's rim and the warning three close shadows, each as on a phone on its side
// under this kind (src/ui/type/settings.ts, NEAR_DESKTOP_KINDS). The half rim left "Falling" at 4.27 to 1 on a live
// page at 1440 x 900 and the row's rim "Dew point 79°" at 4.37 at 1366 x 768; both are second lines, so the box also
// wears the deep close layers a day's low has on a phone on its side (6.60 and 5.30). No rule of CSS is new. Nothing else changes.
import { describe, expect, it } from 'vitest';
import { nearClass } from '../src/ui/type';
import { LAYOUTS } from '../src/ui/layout/layout';
import { NEAR_DESKTOP_KINDS, NEAR_DESKTOP_LAYOUT, NEAR_DESKTOP_LIGHT_KINDS, NEAR_DESKTOP_SMALL_PARTS, NEAR_SHORT_LAYOUT } from '../src/ui/type/settings';

describe('the readings and the warning on Desktop under Hurricane', () => {
  const readings = ['reading:wind', 'reading:humidity', 'reading:pressure', 'reading:sun'];
  const row = nearClass('now', 'hurricane', 'day:0');
  const deep = nearClass('now', 'hurricane', 'day:0', NEAR_SHORT_LAYOUT);
  const half = nearClass('now', 'snow', 'reading:wind', NEAR_SHORT_LAYOUT);
  const three = nearClass('now', 'hurricane', 'own:warning', NEAR_SHORT_LAYOUT);
  const one = nearClass('now', 'sunny', 'own:warning', NEAR_DESKTOP_LAYOUT);

  // Restated Dec 14, 2026: Hurricane alone became Hurricane and Ice (tests/type-desktop-ice-readings.test.ts).
  it('the kinds are Hurricane and Ice and the layout is Desktop', () => {
    expect(NEAR_DESKTOP_KINDS).toEqual(['hurricane', 'ice']);
    expect(NEAR_DESKTOP_LAYOUT).toBe('desktop');
    expect(LAYOUTS).toContain(NEAR_DESKTOP_LAYOUT);
  });

  it('the readings wear the week row\'s rim with its deep close layers, the warning three close shadows', () => {
    expect(row).toBeTruthy();
    expect(half).toBeTruthy();
    expect(three).toBeTruthy();
    expect(one).toBeTruthy();
    expect(three).not.toBe(one);
    expect(row).not.toBe(half);
    expect(deep).not.toBe(row);
    expect(String(deep).split(' ')).toContain(row);
    expect(String(deep).split(' ')).toHaveLength(2);
    for (const kind of NEAR_DESKTOP_KINDS) {
      for (const part of readings) {
        // Restated Dec 14, 2026: Ice's readings leave the row's box for the half rim's, with the small words' class beside it (settings.ts, NEAR_DESKTOP_LIGHT_KINDS; tests/type-desktop-ice-readings.test.ts).
        if (NEAR_DESKTOP_LIGHT_KINDS.includes(kind)) expect(String(nearClass('now', kind, part, NEAR_DESKTOP_LAYOUT)).split(' ')[0], `${kind} ${part}`).toBe(nearClass('now', 'snow', 'reading:wind', NEAR_SHORT_LAYOUT));
        else expect(nearClass('now', kind, part, NEAR_DESKTOP_LAYOUT), `${kind} ${part}`).toBe(deep);
        // Restated Dec 14, 2026: on a phone on its side Hurricane's readings wear the row's rim, Ice's the half rim (settings.ts, NEAR_SHORT_LIGHT_KINDS).
        expect(nearClass('now', kind, part, NEAR_SHORT_LAYOUT), `${kind} ${part} on its side`).toBe(kind === 'hurricane' ? row : half);
      }
      expect(nearClass('now', kind, 'own:warning', NEAR_DESKTOP_LAYOUT), kind).toBe(three);
    }
  });

  it('no other layout, screen, part or kind is touched', () => {
    for (const kind of NEAR_DESKTOP_KINDS) {
      for (const layout of ['iphone', 'ipad', undefined]) {
        for (const part of readings) expect(nearClass('now', kind, part, layout), `${kind} ${part} ${layout}`).toBeUndefined();
        expect(nearClass('now', kind, 'own:warning', layout), `${kind} ${layout}`).toBe(one);
      }
      // Restated Dec 14, 2026: under Ice the hero and an hour wear the small words' class on Desktop (settings.ts, NEAR_DESKTOP_SMALL_PARTS; tests/type-desktop-ice-readings.test.ts).
      for (const part of ['hero', 'place', 'hour:2', 'own:now-mark', 'day:3']) if (!(NEAR_DESKTOP_LIGHT_KINDS.includes(kind) && NEAR_DESKTOP_SMALL_PARTS.test(part))) expect(nearClass('now', kind, part, NEAR_DESKTOP_LAYOUT), `${kind} ${part}`).toBe(nearClass('now', kind, part));
      for (const route of ['week', 'wind', 'map']) expect(nearClass(route, kind, 'reading:wind', NEAR_DESKTOP_LAYOUT), `${route} ${kind}`).toBeUndefined();
    }
    for (const kind of ['tornado', 'windy', 'blizzard', 'sunny', 'rain', 'snow']) {
      for (const part of readings) expect(nearClass('now', kind, part, NEAR_DESKTOP_LAYOUT), `${kind} ${part}`).toBeUndefined();
      expect(nearClass('now', kind, 'own:warning', NEAR_DESKTOP_LAYOUT), kind).toBe(one);
    }
  });
});
