// The facts of a reading page and of Storm on a phone held on its side stand along the foot on the scene's low light;
// their small words fell just under 3 to 1 (src/ui/type/settings.ts, NEAR_SHORT_FACT_ROUTES). On the Short layout
// those parts wear the warning's one close shadow, under every kind and with no kind; no other layout, screen or part
// changes.
import { describe, expect, it } from 'vitest';
import { nearClass } from '../src/ui/type';
import { LAYOUTS } from '../src/ui/layout/layout';
import { NEAR_ROUTES, NEAR_SHORT_FACT_PARTS, NEAR_SHORT_FACT_ROUTES } from '../src/ui/type/settings';

describe('the near ground of the facts on a phone on its side', () => {
  const close = nearClass('now', 'tornado', 'own:warning');

  it('the settings name the reading pages and Storm, the facts and the chart', () => {
    expect(NEAR_SHORT_FACT_ROUTES).toEqual(['wind', 'humidity', 'pressure', 'sun', 'moon', 'storm']);
    for (const route of NEAR_SHORT_FACT_ROUTES) expect(NEAR_ROUTES, route).not.toContain(route);
    for (const part of ['fact:0', 'fact:3', 'fact:12', 'own:chart']) expect(NEAR_SHORT_FACT_PARTS.test(part), part).toBe(true);
    for (const part of ['hero', 'headline', 'title', 'own:reading', 'own:sentence', 'own:chart-2', 'fact:', 'day:1', 'reading:wind']) expect(NEAR_SHORT_FACT_PARTS.test(part), part).toBe(false);
  });

  it('on Short the facts wear the one close shadow, under every kind and with none', () => {
    expect(close).toBeTruthy();
    // Storm's facts wear a place's three close shadows: its lower row stands on the lit ground on the lowest frames (fault 598).
    const three = nearClass('places', 'fog', 'cell:0');
    expect(three).toBeTruthy();
    expect(three).not.toBe(close);
    for (const route of NEAR_SHORT_FACT_ROUTES) for (const kind of ['sunny', 'tornado', 'fog', 'clear_night', null, undefined]) for (const part of ['fact:0', 'fact:2', 'own:chart']) expect(nearClass(route, kind, part, 'short'), `${route} ${String(kind)} ${part}`).toBe(route === 'storm' ? three : close);
  });

  it('no other layout, screen or part wears it', () => {
    for (const layout of [undefined, ...LAYOUTS.filter((name) => name !== 'short')]) for (const route of NEAR_SHORT_FACT_ROUTES) expect(nearClass(route, 'sunny', 'fact:0', layout), `${route} ${String(layout)}`).toBeUndefined();
    for (const route of ['week', 'tonight', 'map', 'warning', 'sources', 'search']) expect(nearClass(route, 'sunny', 'fact:0', 'short'), route).toBeUndefined();
    for (const part of ['hero', 'headline', 'title', 'own:reading', 'own:sentence']) for (const route of NEAR_SHORT_FACT_ROUTES) expect(nearClass(route, 'sunny', part, 'short'), `${route} ${part}`).toBeUndefined();
    expect(nearClass('wind', 'sunny', undefined, 'short')).toBeUndefined();
  });
});
