// The hours and NOW under Windy: the sky's bright curl stands inside the ring behind NOW and its pale band behind the
// hours (src/ui/type/settings.ts, NEAR_RING_SHADOW). On Now under that kind an hour's words and NOW wear a class under
// which a word has the ring's own shadow and one close layer over it, on every layout; no other kind, part or screen
// changes, and the ring's own shadow is as it was.
import { describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { nearClass } from '../src/ui/type';
import { typeCss } from '../src/ui/type/css';
import { LAYOUTS } from '../src/ui/layout/layout';
import { NEAR_KINDS, NEAR_RING_KINDS, NEAR_RING_PARTS, NEAR_RING_SHADOW, NEAR_SHORT_LIGHT_SHADOW, RING_NEAR_SHADOW } from '../src/ui/type/settings';

const KINDS = Object.keys((JSON.parse(readFileSync('config/showcase.json', 'utf8')) as { kinds: Record<string, unknown> }).kinds);

describe('the near ground of the hours and NOW under Windy', () => {
  const ring = nearClass('now', 'windy', 'own:now-mark');
  const css = typeCss();

  it('the settings name the kind, the parts and one close layer; the ring\'s own shadow is not heavier', () => {
    expect(NEAR_RING_KINDS).toEqual(['windy']);
    expect(NEAR_RING_SHADOW).toEqual({ blurEm: 0.4, share: 0.9, times: 1 });
    expect(RING_NEAR_SHADOW).toEqual({ blurPx: 8, share: 0.8, times: 2 });
    for (const part of ['hour:0', 'hour:3', 'hour:11', 'own:now-mark']) expect(NEAR_RING_PARTS.test(part), part).toBe(true);
    for (const part of ['hero', 'place', 'reading:wind', 'day:3', 'own:note', 'own:warning', 'own:now-mark-2', 'hour:', 'tab-pill']) expect(NEAR_RING_PARTS.test(part), part).toBe(false);
    // Lighter than the readings' half rim: fewer close layers of the same reach.
    expect(NEAR_RING_SHADOW.times).toBeLessThan(NEAR_SHORT_LIGHT_SHADOW.wide.times + NEAR_SHORT_LIGHT_SHADOW.close.times);
  });

  it('under Windy every hour and NOW on Now wear one class, on every layout', () => {
    expect(ring).toBeTruthy();
    for (const layout of [undefined, ...LAYOUTS]) for (const part of ['hour:0', 'hour:5', 'hour:11', 'own:now-mark']) expect(nearClass('now', 'windy', part, layout), `${part} ${String(layout)}`).toBe(ring);
  });

  it('no other kind, part or screen wears it', () => {
    expect(KINDS).toHaveLength(25);
    for (const kind of KINDS) {
      if (NEAR_RING_KINDS.includes(kind)) continue;
      for (const layout of [undefined, ...LAYOUTS]) for (const part of ['hour:3', 'own:now-mark', 'hero', 'day:2', 'reading:wind']) expect(nearClass('now', kind, part, layout), `${kind} ${part} ${String(layout)}`).not.toBe(ring);
    }
    for (const part of ['hero', 'place', 'reading:wind', 'day:3', 'own:note', 'own:warning']) for (const layout of [undefined, ...LAYOUTS]) expect(nearClass('now', 'windy', part, layout), `${part} ${String(layout)}`).not.toBe(ring);
    for (const route of ['week', 'tonight', 'wind', 'humidity', 'map', 'places', 'storm']) for (const part of ['hour:3', 'own:now-mark']) expect(nearClass(route, 'windy', part), `${route} ${part}`).not.toBe(ring);
    for (const kind of NEAR_KINDS) expect(nearClass('now', kind, 'hour:3'), kind).toBe(nearClass('now', kind, 'hero'));
    expect(nearClass('now', null, 'hour:3')).toBeUndefined();
    expect(nearClass('now', 'windy')).toBeUndefined();
  });

  it('under the class a word has the one soft shadow, the ring\'s two layers and one close layer, over the shadow set on the word', () => {
    const rule = css.match(/\.nearRing \.type \{\n {2}text-shadow: ([^;]+);/)![1]!;
    expect(rule.endsWith(' !important')).toBe(true);
    const layers = rule.replace(/ !important$/, '').split(/,\s(?=0 )/);
    expect(layers).toHaveLength(1 + RING_NEAR_SHADOW.times + NEAR_RING_SHADOW.times);
    expect(layers[0]).toBe('0 calc(1px * var(--type-s) * var(--type-shade, 1)) calc(14px * var(--type-s) * var(--type-shade, 1)) rgb(4 6 22 / calc(0.6 * var(--type-shade-gain, 1)))');
    expect(layers[1]).toBe('0 0 calc(8px * var(--type-s) * var(--type-shade, 1)) rgb(4 6 22 / calc(0.8 * var(--type-shade-gain, 1)))');
    expect(layers[2]).toBe(layers[1]);
    expect(layers[3]).toBe('0 0 calc(0.4em * var(--type-shade, 1)) rgb(4 6 22 / calc(0.9 * var(--type-shade-gain, 1)))');
    const block = css.slice(css.indexOf('.nearRing .type {'), css.indexOf('}', css.indexOf('.nearRing .type {')));
    expect(block).not.toMatch(/color|opacity|background|box-shadow/);
  });
});
