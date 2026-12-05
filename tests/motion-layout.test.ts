// The runtime's layout is the frame's own (SCREENS section 2, "Which layout a
// frame gets"; src/ui/layout/): over every edge of the rule the two name the
// same layout, with and without a layout held from before (R04).
import { describe, expect, it } from 'vitest';
import { loadConfig } from '../src/core/config';
import { frameLayoutOf, stagingFor } from '../src/capture/layout';
import { LAYOUTS, LAYOUT_RULES, frameLayout, layoutOf, NO_INSETS } from '../src/ui/layout/layout';

const config = loadConfig();
const THREE = ['desktop', 'ipad', 'iphone'];
/** Every width and height the rule names, and the px on each side of it, and the give's edges. */
const r = LAYOUT_RULES;
const WIDTHS = [r.desktop.minWidth, r.ipad.minWidth, r.iphone.minWidth, r.iphone.narrowBelow, r.short.minWidth];
const HEIGHTS = [r.desktop.minHeight, r.ipad.minHeight, r.iphone.minHeight, r.short.minHeight];
const around = (edges: number[]) => [...new Set(edges.flatMap((edge) => [edge - r.give - 1, edge - r.give, edge - 1, edge, edge + 1, edge + r.give - 1, edge + r.give, edge + r.give + 1]))];

describe('the layout of the frame, for the runtime', () => {
  it('names the frame\'s own layout at every edge of the rule, and stages a short or very small frame by one of the three', () => {
    let seen = 0;
    const named = new Set<string>();
    for (const W of [...around(WIDTHS), 200, 2560]) for (const H of [...around(HEIGHTS), 200, 1600]) {
      const frame = frameLayout(W, H).layout;
      expect(frameLayoutOf(W, H)).toBe(frame);
      expect(frame).toBe(layoutOf(W, H));
      const staging = stagingFor(W, H, config);
      if (THREE.includes(frame)) expect(staging).toBe(frame);
      else expect(THREE).toContain(staging);
      named.add(frame);
      seen += 1;
    }
    expect(seen).toBeGreaterThan(1000);
    // Every layout of the rule was met on the way.
    expect([...named].sort()).toEqual([...LAYOUTS].sort());
  });
  it('with a layout held from before it keeps it as the frame does, to the px (R04)', () => {
    for (const before of LAYOUTS) for (const W of around(WIDTHS)) for (const H of around(HEIGHTS)) {
      const frame = frameLayout(W, H, NO_INSETS, before).layout;
      expect(frameLayoutOf(W, H, before)).toBe(frame);
      if (THREE.includes(frame)) expect(stagingFor(W, H, config, before)).toBe(frame);
    }
    // The give is seen: a desktop frame 1 px under the desktop width stays desktop, and a fresh one is not.
    expect(frameLayoutOf(r.desktop.minWidth - 1, 900, 'desktop')).toBe('desktop');
    expect(frameLayoutOf(r.desktop.minWidth - 1, 900)).not.toBe('desktop');
    expect(frameLayoutOf(r.desktop.minWidth - r.give - 1, 900, 'desktop')).not.toBe('desktop');
  });
  it('the three named sizes of the config get their own names by the rule', () => {
    for (const name of THREE) expect(stagingFor(config.sizes[name as 'desktop'].width, config.sizes[name as 'desktop'].height, config)).toBe(name);
  });
});
