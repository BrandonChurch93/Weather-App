// The canvas's glass panels (kit/03-METHOD.md part 15): the pure parts of src/world/panels/. What is drawn is
// measured on a page by tests/frame-checks.mjs (`panel-register`, the colours against Desktop 01).
import { describe, expect, it } from 'vitest';
import type { WorldFrame, WorldPanel } from '../src/core/frame';
import { PASSES, builtParts } from '../src/world';
import { bellWeights, copySizes, drawnPanels, lookOf, quadOf, tapsFor } from '../src/world/panels';
import { LOOKS, LOOKS_BY_PANEL, PANEL_PART, PANEL_PASS, RIM, SOFT } from '../src/world/panels/settings';
import { ICON_BOX_PART } from '../src/world/small/settings';
import { readJson } from './helpers';

const config = readJson<{ look: { bloom: { threshold: number } }; sizes: Record<string, { width: number; height: number }> }>('config/showcase.json');
const panel = (over: Partial<WorldPanel> = {}): WorldPanel => ({ id: 'p', rect: { x: 10, y: 20, width: 100, height: 44 }, radius: 22, kind: 'glass', brightness: 1, state: 'rest', phase: 1, ...over });
const frameOf = (panels: WorldPanel[]): WorldFrame => ({ panels } as unknown as WorldFrame);

describe('the canvas\'s glass panels', () => {
  it('are drawn in the last pass, after the scene, and before the small icons', () => {
    expect(PASSES.indexOf(PANEL_PASS)).toBe(PASSES.indexOf('front') + 1);
    expect(PASSES[PASSES.length - 1]).toBe('over-glass');
    const parts = builtParts();
    expect(parts).toContain(PANEL_PART);
    expect(parts.indexOf(PANEL_PART)).toBeLessThan(parts.indexOf(ICON_BOX_PART));
    for (const world of ['sky', 'glass', 'water', 'rain']) expect(parts.indexOf(world), world).toBeLessThan(parts.indexOf(PANEL_PART));
  });

  it('the copies are a half, a quarter and an eighth of the frame in CSS px, whatever the device scale', () => {
    expect(copySizes(1408, 792)).toEqual([[704, 396], [352, 198], [176, 99]]);
    expect(copySizes(393, 852)).toEqual([[197, 426], [98, 213], [49, 107]]);
    expect(copySizes(3, 3).every(([w, h]) => w >= 2 && h >= 2)).toBe(true);
    expect(copySizes(1408, 792)).toHaveLength(SOFT.levels);
  });

  it('the first copy reads the whole of each of its pixels\' share of the target at device scale 1, 2 and 3', () => {
    // A read is the mean of two texels a side: scale 1 halves (one read), scale 2 quarters (two), scale 3 takes a sixth (three).
    expect(tapsFor(2)).toBe(1);
    expect(tapsFor(4)).toBe(2);
    expect(tapsFor(6)).toBe(3);
    expect(tapsFor(0.5)).toBe(1);
    expect(tapsFor(40)).toBe(3);
  });

  it('the bell sums to one, falls from its middle and widens with its sigma', () => {
    for (const sigma of [0.5, 2.25, 6]) {
      const w = bellWeights(sigma);
      expect(w).toHaveLength(SOFT.reach + 1);
      expect(w[0]! + 2 * w.slice(1).reduce((s, x) => s + x, 0)).toBeCloseTo(1, 12);
      for (let i = 1; i < w.length; i++) expect(w[i]!).toBeLessThanOrEqual(w[i - 1]!);
    }
    expect(bellWeights(6)[SOFT.reach]!).toBeGreaterThan(bellWeights(2.25)[SOFT.reach]!);
    expect(bellWeights(0)[0]!).toBeCloseTo(1, 9);
  });

  it('a panel\'s square holds its rectangle and the margin, and never leaves the frame', () => {
    const [cx, cy, hw, hh] = quadOf({ x: 100, y: 50, width: 200, height: 44 }, 26, 1408, 792);
    expect(cx - hw).toBeCloseTo((2 * 74) / 1408 - 1, 12);
    expect(cx + hw).toBeCloseTo((2 * 326) / 1408 - 1, 12);
    expect(cy + hh).toBeCloseTo(1 - (2 * 24) / 792, 12);
    expect(cy - hh).toBeCloseTo(1 - (2 * 120) / 792, 12);
    const whole = quadOf({ x: -40, y: -40, width: 2000, height: 2000 }, 26, 1408, 792);
    expect(whole).toEqual([0, 0, 1, 1]);
  });

  it('draws the panels that have arrived, glass or dim, in the frame\'s order', () => {
    const list = [panel({ id: 'a' }), panel({ id: 'gone', phase: 0 }), panel({ id: 'flat', rect: { x: 0, y: 0, width: 10, height: 0 } }), panel({ id: 'dim', kind: 'dim', brightness: 0.72, radius: 0 }), panel({ id: 'no-dim', kind: 'dim', brightness: 1 }), panel({ id: 'b', state: 'chosen', phase: 0.4 })];
    expect(drawnPanels(frameOf(list)).map((one) => one.id)).toEqual(['a', 'dim', 'b']);
  });

  it('every state of the interface has a look, an unnamed one takes rest, and the lit one is the brighter', () => {
    for (const state of ['rest', 'hover', 'pressed', 'chosen']) expect(LOOKS[state], state).toBeDefined();
    expect(lookOf('never-heard-of')).toBe(LOOKS.rest);
    // Search's list and its lit row have looks of their own by id, whatever state they are handed with; no other id has.
    expect(lookOf('rest', 'search-list')).toBe(LOOKS_BY_PANEL['search-list']);
    expect(lookOf('chosen', 'search-row-lit')).toBe(LOOKS_BY_PANEL['search-row-lit']);
    expect(lookOf('chosen', 'tab-pill:now')).toBe(LOOKS.chosen);
    expect(lookOf('rest', 'toString')).toBe(LOOKS.rest);
    const sum = (rgb: readonly number[]) => rgb[0]! + rgb[1]! + rgb[2]!;
    expect(sum(LOOKS.chosen!.tint)).toBeGreaterThan(sum(LOOKS.rest!.tint));
    expect(sum(LOOKS_BY_PANEL['search-row-lit']!.tint)).toBeGreaterThan(sum(LOOKS_BY_PANEL['search-list']!.tint));
    // A control's rim reads the picture behind outward; the quiet glass reads it from inside its own outline, no
    // nearer its edge than the soft picture's width, so nothing bright beside it stands in its edge as a glow.
    for (const state of ['rest', 'hover', 'pressed', 'chosen']) expect([LOOKS[state]!.bend, LOOKS[state]!.reach], state).toEqual([1, 1]);
    for (const id of ['search-list', 'search-row-lit']) {
      const look = LOOKS_BY_PANEL[id]!, bend = -look.bend * RIM.bendPx, reach = look.reach * RIM.reachPx;
      expect(look.bend, id).toBeLessThan(0);
      let least = Infinity;
      for (let t = 0; t <= reach; t += 0.25) { const u = t / reach, s = u * u * (3 - 2 * u); least = Math.min(least, t + bend * (1 - s) * (1 - s)); }
      expect(least, id).toBeGreaterThanOrEqual(SOFT.sigmaPx);
    }
    for (const look of Object.values(LOOKS)) {
      expect(look.keep).toBeGreaterThan(0);
      expect(look.keep).toBeLessThanOrEqual(1);
      // Never a flat dark box (SCREENS section 8): every look lifts the scene and lights its rim.
      expect(sum(look.tint)).toBeGreaterThan(0);
      expect(look.rim * look.rimLeast).toBeGreaterThan(0);
    }
  });

  it('the lit line stays under the glow\'s threshold, so a rim throws no glow of its own', () => {
    expect(RIM.ceiling).toBeLessThan(config.look.bloom.threshold);
    for (const look of Object.values(LOOKS)) expect(Math.min(look.rim, RIM.ceiling)).toBeLessThan(config.look.bloom.threshold);
  });
});
