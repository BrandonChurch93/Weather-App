// The address the interface is laid by on the Map (src/app/mapFingers.ts `laidBy`): the view of the picture drawn
// last, so a city's chip follows the land through a zoom or a drag; and the map's own labels, which a wheel passes.
import { describe, expect, it } from 'vitest';
import { laidBy, MAP_LABEL } from '../src/app/mapFingers';

describe('laidBy', () => {
  const map = { route: 'map', view: '39.5,-98.35,4', place: 'us' };

  it('lays the Map by the view of the picture drawn last', () => {
    const laid = laidBy(map, '39.5,-98.35,5.2');
    expect(laid.view).toBe('39.5,-98.35,5.2');
    expect(laid.place).toBe('us');
    expect(map.view).toBe('39.5,-98.35,4');
  });

  it('hands the address back as it came where the two agree, and where the hand names no view', () => {
    expect(laidBy(map, '39.5,-98.35,4')).toBe(map);
    expect(laidBy(map, null)).toBe(map);
  });

  it('lays a Map that names no view by the hand\'s', () => {
    const bare = { route: 'map', view: null as string | null };
    expect(laidBy(bare, '40,-100,5').view).toBe('40,-100,5');
    expect(laidBy(bare, null)).toBe(bare);
  });

  it('leaves every other screen alone', () => {
    const now = { route: 'now', view: null as string | null };
    expect(laidBy(now, '40,-100,5')).toBe(now);
  });
});

describe('MAP_LABEL', () => {
  it('names a city\'s chip and nothing else of the interface', () => {
    expect(MAP_LABEL).toBe('[data-part^="chip:"]');
  });
});
