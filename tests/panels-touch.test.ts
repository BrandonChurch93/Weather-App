// A touched panel's look on the canvas (D24, MOTION 9.6): between `rest`, `hover` and `pressed` by the shares the
// interface's face hands with the panel (src/ui/frame/face.ts `touchShares`), so the hover comes in over its half
// beat and the release goes back over its beat, where the state alone could only step.
import { describe, expect, it } from 'vitest';
import { lookDrawn, lookMixed, lookOf, ringDrawn, type TouchedPanel } from '../src/world/panels';
import { LOOKS, LOOKS_BY_PANEL, RING } from '../src/world/panels/settings';
import { PANEL_FRAG } from '../src/world/panels/shaders';
import { pressedPanels } from '../src/ui/frame/face';
import type { InterfacePanel } from '../src/ui/frame/panels';
import { PRESSED_SINK } from '../src/motion/settings';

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

  it('under the pointer the rim brightens 15% (MOTION 9.6)', () => {
    expect(LOOKS.hover!.rim).toBeCloseTo(LOOKS.rest!.rim * 1.15, 12);
  });
});

describe('the ring of light of a press (MOTION 9.6)', () => {
  const at = [600, 72] as const;
  const pressed = (share: number) => panel({ state: 'pressed', touch: { hover: 0, press: 1, ring: { share, atPx: at } } });
  it('no touch, no ring on its way, a dim layer or a share outside 0 up to 1: none', () => {
    expect(ringDrawn(panel())).toBeNull();
    expect(ringDrawn(panel({ state: 'pressed', touch: { hover: 0, press: 1 } }))).toBeNull();
    expect(ringDrawn({ ...pressed(0.5), kind: 'dim' })).toBeNull();
    expect(ringDrawn(pressed(1))).toBeNull();
    expect(ringDrawn(pressed(-0.1))).toBeNull();
  });
  it('it starts on the point touched, at its whole light and no radius', () => {
    const start = ringDrawn(pressed(0))!;
    expect(start.ring).toEqual([600, 72, 0, RING.gain]);
  });
  it('it spreads evenly to the reach over its beat and fades evenly to nothing', () => {
    const reach = RING.reach * 240;
    for (const share of [0.25, 0.5, 0.75]) {
      const ring = ringDrawn(pressed(share))!;
      expect(ring.ring[2]).toBeCloseTo(share * reach, 9);
      expect(ring.ring[3]).toBeCloseTo(RING.gain * (1 - share), 12);
      expect(ring.widePx).toBeCloseTo(Math.max(reach * RING.wide, RING.leastPx), 12);
    }
    expect(ringDrawn(pressed(0.999))!.ring[3]).toBeLessThan(RING.gain * 0.002);
  });
  it('the band is never thinner than its least, which scales with the frame', () => {
    const small = panel({ id: 'back-pill', rect: { x: 20, y: 20, width: 44, height: 44 }, radius: 22, state: 'pressed', touch: { hover: 0, press: 1, ring: { share: 0.5, atPx: [40, 40] } } });
    expect(ringDrawn(small)!.widePx).toBe(RING.leastPx);
    expect(ringDrawn(small, 2)!.widePx).toBe(RING.leastPx * 2);
  });
  it('the program adds the ring to the body and nothing where its light is 0', () => {
    expect(PANEL_FRAG).toContain('uniform vec4 uRing;');
    expect(PANEL_FRAG).toMatch(/body \+= uRingCol \* \(uRing\.w \* exp\(-band \* band\)\) \/ uExposure;/);
  });
  it('the face hands the ring with the pressed panel while it is on its way, from the point pressed, and not after', () => {
    const glass: InterfacePanel = { id: 'back-pill', rect: { x: 20, y: 20, width: 90, height: 44 }, radius: 22, kind: 'glass', brightness: 1, state: 'rest', phase: 1 };
    const read = (ringOfLight: number | null) => ({ read: () => ({ rise: -PRESSED_SINK, rimBrightness: 1, ringOfLight, atPx: [44, 40] as const }) });
    const onItsWay = pressedPanels([glass], read(0.3) as never)[0]!;
    expect(onItsWay.state).toBe('pressed');
    expect(onItsWay.touch).toEqual({ hover: 0, press: 1, ring: { share: 0.3, atPx: [44, 40] } });
    const held = pressedPanels([glass], read(null) as never)[0]!;
    expect(held.touch).toEqual({ hover: 0, press: 1 });
  });
});
