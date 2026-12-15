// The hours on iPad under Ice (the words a visitor reads): the name of the 8 o'clock hour stands on the horizon's
// bright line at the ring's left. MEASURED on a live page of main 4ea4271f at 1194 x 834, text size 1: "8 AM" 2.85 to 1
// in two looks of two, on its light patch. Under this kind on that layout an hour keeps the light patch and wears the
// ring's class over it (src/ui/type/settings.ts, NEAR_RING_PATCH_KINDS): 3.41. No rule of CSS is new. Nothing else changes.
import { describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { nearClass } from '../src/ui/type';
import { LAYOUTS } from '../src/ui/layout/layout';
import { NEAR_PATCH_LIGHT_KINDS, NEAR_RING_KINDS, NEAR_RING_PATCH_KINDS, NEAR_RING_PATCH_LAYOUT } from '../src/ui/type/settings';

const KINDS = Object.keys((JSON.parse(readFileSync('config/showcase.json', 'utf8')) as { kinds: Record<string, unknown> }).kinds);

describe('the hours on iPad under Ice', () => {
  const light = nearClass('now', 'cloudy', 'hour:3')!;
  const ring = nearClass('now', 'windy', 'hour:3')!;
  const both = nearClass('now', 'ice', 'hour:3', NEAR_RING_PATCH_LAYOUT)!;

  it('the kind is Ice alone, a kind of the light patch, and the layout is iPad', () => {
    expect(NEAR_RING_PATCH_KINDS).toEqual(['ice']);
    expect(NEAR_RING_PATCH_LAYOUT).toBe('ipad');
    expect(LAYOUTS).toContain(NEAR_RING_PATCH_LAYOUT);
    for (const kind of NEAR_RING_PATCH_KINDS) {
      expect(NEAR_PATCH_LIGHT_KINDS).toContain(kind);
      expect(NEAR_RING_KINDS).not.toContain(kind);
    }
  });

  it('every hour there wears the light patch and the ring\'s class', () => {
    expect(light).toBeTruthy();
    expect(ring).toBeTruthy();
    expect(both.split(' ')).toEqual([light, ring]);
    for (const part of ['hour:0', 'hour:2', 'hour:11']) expect(nearClass('now', 'ice', part, NEAR_RING_PATCH_LAYOUT), part).toBe(both);
  });

  it('no other layout, part, screen or kind is touched', () => {
    for (const layout of [undefined, ...LAYOUTS]) {
      if (layout === NEAR_RING_PATCH_LAYOUT) continue;
      // Restated Dec 14, 2026: on Desktop an hour keeps its light patch first and wears the small words' class with it (settings.ts, NEAR_DESKTOP_SMALL_PARTS; tests/type-desktop-ice-readings.test.ts).
      for (const part of ['hour:0', 'hour:2', 'hour:11']) expect(String(nearClass('now', 'ice', part, layout)).split(' ')[0], `${part} ${String(layout)}`).toBe(light);
      for (const part of ['hour:0', 'hour:2', 'hour:11']) expect(String(nearClass('now', 'ice', part, layout)).split(' ').length, `${part} ${String(layout)}`).toBe(layout === 'desktop' ? 2 : 1);
    }
    for (const part of ['own:now-mark', 'hero', 'place', 'reading:wind', 'day:3']) expect(nearClass('now', 'ice', part, NEAR_RING_PATCH_LAYOUT), part).toBe(nearClass('now', 'ice', part));
    for (const route of ['week', 'wind', 'map', 'places']) expect(nearClass(route, 'ice', 'hour:2', NEAR_RING_PATCH_LAYOUT) ?? '', route).not.toContain(ring);
    expect(KINDS).toHaveLength(25);
    for (const kind of KINDS) {
      if (NEAR_RING_PATCH_KINDS.includes(kind)) continue;
      expect(nearClass('now', kind, 'hour:2', NEAR_RING_PATCH_LAYOUT), kind).toBe(nearClass('now', kind, 'hour:2'));
    }
  });
});
