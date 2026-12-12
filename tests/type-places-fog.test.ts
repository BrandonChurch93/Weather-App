// Places under fog: the sky gave Places the kind's own pale air (Dec 11, 2026), and the top line fell under 3 to 1.
// The top line and the frame's own words wear the near ground; a place's words on the water wear the row's shadow with
// their shares of white kept; nothing else changes, and no other kind and no other screen is touched.
import { describe, expect, it } from 'vitest';
import { nearClass } from '../src/ui/type';
import { NEAR_KEPT_PARTS, NEAR_KINDS, NEAR_ROUTES, NEAR_SKY_PARTS } from '../src/ui/type/settings';

describe('the near ground on Places under fog', () => {
  const near = nearClass('now', 'fog', 'hero');
  const row = nearClass('now', 'hurricane', 'day:0');

  it('the settings name Places, its top line and its places', () => {
    expect(NEAR_ROUTES).toContain('places');
    expect(NEAR_KINDS).toEqual(['fog']);
    expect(Object.keys(NEAR_SKY_PARTS)).toEqual(['places']);
    expect(Object.keys(NEAR_KEPT_PARTS)).toEqual(['places']);
    expect(near).toBeTruthy();
    expect(row).toBeTruthy();
    expect(row).not.toBe(near);
  });

  it('the top line and the frame\'s own words wear the near ground', () => {
    expect(nearClass('places', 'fog', 'headline')).toBe(near);
    expect(nearClass('places', 'fog', 'own:edit')).toBe(near);
    expect(nearClass('places', 'fog')).toBe(near); // the tab pill: the frame names no part
  });

  it('a place\'s words wear the row\'s shadow, whites kept; the other parts wear nothing', () => {
    expect(nearClass('places', 'fog', 'cell:denver-co')).toBe(row);
    expect(nearClass('places', 'fog', 'cell:nashville-tn')).toBe(row);
    for (const part of ['own:sources', 'own:search', 'storm:0', 'own:cells']) expect(nearClass('places', 'fog', part), part).toBeUndefined();
  });

  it('no other kind on Places and no other screen wears any of it; Now is as it was', () => {
    for (const kind of ['sunny', 'haze', 'dust', 'smoke', 'cloudy', 'rain', 'hurricane', 'northern_lights']) {
      for (const part of [undefined, 'headline', 'own:edit', 'cell:denver-co']) expect(nearClass('places', kind, part), `${kind} ${part}`).toBeUndefined();
    }
    for (const route of ['week', 'tonight', 'map', 'wind', 'search', 'sources']) expect(nearClass(route, 'fog', 'headline'), route).toBeUndefined();
    for (const part of [undefined, 'hero', 'hour:3', 'day:2', 'reading:wind', 'place']) expect(nearClass('now', 'fog', part), String(part)).toBe(near);
    expect(nearClass('places', null, 'headline')).toBeUndefined();
  });
});
