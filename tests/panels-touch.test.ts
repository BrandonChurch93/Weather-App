// A touched panel's look on the canvas (D24, MOTION 9.6): between `rest`, `hover` and `pressed` by the shares the
// interface's face hands with the panel (src/ui/frame/face.ts `touchShares`), so the hover comes in over its half
// beat and the release goes back over its beat, where the state alone could only step.
import { describe, expect, it } from 'vitest';
import { lookDrawn, lookMixed, lookOf, type TouchedPanel } from '../src/world/panels';
import { LOOKS, LOOKS_BY_PANEL, STAND_IN_RING_OF_LIGHT } from '../src/world/panels/settings';

const panel = (over: Partial<TouchedPanel> = {}): TouchedPanel => ({ id: 'tab-pill', rect: { x: 584, y: 50, width: 240, height: 44 }, radius: 22, kind: 'glass', brightness: 1, state: 'rest', phase: 1, ...over });
const sum = (rgb: readonly number[]) => rgb[0]! + rgb[1]! + rgb[2]!;

describe('the look of a touched panel', () => {
  it('no touch: the state\'s look, whole, as before', () => {
    for (const state of ['rest', 'hover', 'pressed', 'chosen']) expect(lookDrawn(panel({ state })), state).toBe(lookOf(state, 'tab-pill'));
  });
  it('the ends of a touch are the states\' own looks', () => {
    expect(lookDrawn(panel({ touch: { hover: 0, press: 0 } }))).toBe(LOOKS.rest);
    expect(lookDrawn(panel({ touch: { hover: 1, press: 0 } }))).toBe(LOOKS.hover);
    expect(lookDrawn(panel({ state: 'pressed', touch: { hover: 0, press: 1 } }))).toBe(LOOKS.pressed);
    expect(lookDrawn(panel({ state: 'pressed', touch: { hover: 1, press: 1 } }))).toBe(LOOKS.pressed);
  });
  it('a hover half way is half way in every number that differs, and no other number moves', () => {
    const half = lookDrawn(panel({ touch: { hover: 0.5, press: 0 } }));
    const rest = LOOKS.rest!, hover = LOOKS.hover!;
    expect(half.rim).toBeCloseTo((rest.rim + hover.rim) / 2, 12);
    expect(sum(half.tint)).toBeCloseTo((sum(rest.tint) + sum(hover.tint)) / 2, 12);
    for (const key of ['keep', 'sheenFallPx', 'sheenShape', 'inner', 'innerFallPx', 'rimLeast', 'shadow', 'bend', 'reach'] as const) expect(half[key], key).toBe(rest[key]);
    expect(half.sheen).toEqual([...rest.sheen]);
  });
  it('the release runs from pressed back to rest, a hair past it and never further than the spring goes', () => {
    const rest = LOOKS.rest!, pressed = LOOKS.pressed!;
    const on = lookDrawn(panel({ touch: { hover: 0.4, press: 0.4 } }));
    expect(on.rim).toBeGreaterThan(rest.rim);
    expect(on.rim).toBeLessThan(pressed.rim);
    const past = lookDrawn(panel({ touch: { hover: -0.05, press: -0.05 } }));
    expect(past.rim).toBeLessThan(rest.rim);
    expect(past.rim).toBeGreaterThan(rest.rim - 0.1 * (pressed.rim - rest.rim));
    for (const part of past.tint) expect(part).toBeGreaterThan(0);
  });
  it('a lit pill and a panel with a look of its own by id are not touched', () => {
    expect(lookDrawn(panel({ state: 'chosen', touch: { hover: 1, press: 1 } }))).toBe(LOOKS.chosen);
    expect(lookDrawn(panel({ id: 'search-list', touch: { hover: 1, press: 1 } }))).toBe(LOOKS_BY_PANEL['search-list']);
  });
  it('a mix is a function of its three arguments and gives the ends themselves', () => {
    expect(lookMixed(LOOKS.rest!, LOOKS.chosen!, 0)).toBe(LOOKS.rest);
    expect(lookMixed(LOOKS.rest!, LOOKS.chosen!, 1)).toBe(LOOKS.chosen);
    expect(lookMixed(LOOKS.rest!, LOOKS.chosen!, 0.3)).toEqual(lookMixed(LOOKS.rest!, LOOKS.chosen!, 0.3));
  });

  it('under the pointer the rim brightens 15% (MOTION 9.6); the ring of light of a press is a named stand-in until it is drawn', () => {
    expect(LOOKS.hover!.rim).toBeCloseTo(LOOKS.rest!.rim * 1.15, 12);
    expect(STAND_IN_RING_OF_LIGHT).toBe(true);
  });
});
