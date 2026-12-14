// The size a drop's body shows from, by layout (the lead's D1142, Dec 13, 2026, row 503): on iPad a lone small body
// among threads read as a white upright bar, so the body's two sizes on the screen are larger there by
// RAIN.drop.layoutBody. Desktop and iPhone keep the rule as it was, to the bit; a turn of layout goes between the two.
import { describe, expect, it } from 'vitest';
import type { Layout } from '../src/core/config';
import { RAIN } from '../src/world/weather/settings';
import { rainDress, rainUniforms } from '../src/world/weather/setup';

const LAYOUTS: Layout[] = ['desktop', 'ipad', 'iphone'];
const set = (layout?: Layout) => rainUniforms({ shutterS: 1 / 60, minDrawPx: 2, focalPx: 1000, layout });
const px = (u: ReturnType<typeof rainUniforms>): [number, number] => [u.uDropPx.value.x, u.uDropPx.value.y];

describe('the size a drop\'s body shows from, by layout', () => {
  it('is the rule as it was on Desktop and iPhone, and larger on iPad', () => {
    expect(RAIN.drop.layoutBody.desktop).toBe(1);
    expect(RAIN.drop.layoutBody.iphone).toBe(1);
    expect(RAIN.drop.layoutBody.ipad).toBeGreaterThan(1.25);
    expect(RAIN.drop.layoutBody.ipad).toBeLessThan(2.5);
  });
  it('a set takes its layout\'s sizes; with no layout, and on Desktop and iPhone, the rule\'s own to the bit', () => {
    expect(px(set())).toEqual([RAIN.drop.bodyPx[0], RAIN.drop.bodyPx[1]]);
    for (const layout of LAYOUTS) {
      const k = RAIN.drop.layoutBody[layout];
      expect(px(set(layout)), layout).toEqual([RAIN.drop.bodyPx[0] * k, RAIN.drop.bodyPx[1] * k]);
    }
    expect(px(set('desktop'))).toEqual(px(set()));
    expect(px(set('iphone'))).toEqual(px(set()));
  });
  it('the dress hands the layout\'s sizes to the set that is drawn, and goes between two through a turn', () => {
    const u = set();
    rainDress(u, set('ipad'), set('ipad'), 0);
    expect(px(u)).toEqual(px(set('ipad')));
    rainDress(u, set('desktop'), set('desktop'), 0);
    expect(px(u)).toEqual(px(set('desktop')));
    rainDress(u, set('ipad'), set('desktop'), 1);
    expect(px(u)).toEqual(px(set('desktop')));
    rainDress(u, set('ipad'), set('desktop'), 0.5);
    expect(u.uDropPx.value.x).toBeCloseTo(RAIN.drop.bodyPx[0] * (RAIN.drop.layoutBody.ipad + 1) / 2, 12);
    expect(u.uDropPx.value.y).toBeCloseTo(RAIN.drop.bodyPx[1] * (RAIN.drop.layoutBody.ipad + 1) / 2, 12);
  });
});
