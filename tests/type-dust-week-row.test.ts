// The week row on Now under Dust (settings.ts, NEAR_ROW_LIGHT_KINDS; the lead's D1387 and D1491): a day wears half the
// week row's rim on every layout. MEASURED before it by tests/type-ground.mjs: 15 of 567 lines over their limit, after it 0.
import { describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { nearClass } from '../src/ui/type';
import { NEAR_ROW_KINDS, NEAR_ROW_LIGHT_KINDS, NEAR_SHORT_LIGHT_KINDS } from '../src/ui/type/settings';

const KINDS = Object.keys((JSON.parse(readFileSync('config/showcase.json', 'utf8')) as { kinds: Record<string, unknown> }).kinds);

describe('the week row on Now under Dust', () => {
  const row = nearClass('now', 'hurricane', 'day:0', 'iphone');
  const half = nearClass('now', NEAR_SHORT_LIGHT_KINDS[0], 'reading:wind', 'short');
  const layouts = [undefined, 'desktop', 'ipad', 'iphone', 'short', 'glance'];
  it('the kind is named once, and is not a kind of the full rim', () => {
    expect(NEAR_ROW_LIGHT_KINDS).toEqual(['dust']);
    for (const kind of NEAR_ROW_LIGHT_KINDS) expect(NEAR_ROW_KINDS, kind).not.toContain(kind);
  });
  it('every day wears half the rim on every layout', () => {
    expect(row).toBeDefined();
    expect(half).toBeDefined();
    expect(half).not.toBe(row);
    for (const kind of NEAR_ROW_LIGHT_KINDS) for (const layout of layouts) for (let day = 0; day < 7; day += 1) expect(nearClass('now', kind, `day:${day}`, layout), `${kind} ${layout} ${day}`).toBe(half);
  });
  it('on Now alone', () => {
    for (const kind of NEAR_ROW_LIGHT_KINDS) for (const route of ['week', 'tonight', 'places', 'wind', 'storm', 'map']) for (const layout of layouts) expect(nearClass(route, kind, 'day:3', layout), `${kind} ${route} ${layout}`).toBeUndefined();
  });
  it('the hours, the readings, the hero and the place stay as they were on iPhone, iPad and Desktop: bare', () => {
    for (const kind of NEAR_ROW_LIGHT_KINDS) for (const layout of ['desktop', 'ipad', 'iphone']) for (const part of ['hour:2', 'reading:wind', 'reading:sun', 'hero', 'place', 'own:now-mark', undefined]) expect(nearClass('now', kind, part, layout), `${kind} ${layout} ${part}`).toBeUndefined();
  });
  it('no other kind gains or loses a rim on its days: the full rim for its four kinds, none for the rest off a phone on its side', () => {
    expect(KINDS.length).toBe(25);
    for (const kind of KINDS) {
      if (NEAR_ROW_LIGHT_KINDS.includes(kind)) continue;
      for (const layout of ['desktop', 'ipad', 'iphone']) {
        const found = nearClass('now', kind, 'day:3', layout);
        if (NEAR_ROW_KINDS.includes(kind)) expect(found, `${kind} ${layout}`).toBe(row);
        else expect(found, `${kind} ${layout}`).not.toBe(half);
      }
    }
  });
});
