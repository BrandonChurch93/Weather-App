// A control that is one thing with a thing on the stage is under the pointer when the stage's thing is
// (kit/spec/SCREENS.md 4: "a control under the pointer brightens its type to full white", from the app's own
// state; src/ui/frame/touched.ts): with `now.plate.3` hovered by the runtime's touch, the day's control over it
// writes the hover look on itself by the same share in the same frame, and no other control does. And a press on
// the plate is a press on the day (the lead's ruling D295, Dec 6, 2026, 12:27 PM MT: one control, one state).
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { beforeAll, describe, expect, it } from 'vitest';
import { createStore, type StoreHost } from '../src/app/store';
import type { AppConfig } from '../src/core/config';
import { BEATS_PER_BAR } from '../src/core/settings';
import { screenValues, setValues } from '../src/data/load';
import { settle, touchedAt, touchHover, touchLeave, touchPress, type Touched } from '../src/motion';
import { LOOK_AT_REST, LOOK_BEATS, lookAt, lookOf, lookTo, wornAt, wornWith } from '../src/ui/controls/look';
import { Frame } from '../src/ui/frame/Frame';
import { hoverShared, ONE_WITH, oneWith, touchShared } from '../src/ui/frame/touched';
import type { TouchRead, Values } from '../src/ui/screens/contract';
import { diskSet, SHOWCASE } from './dataSet';
import { readJson } from './helpers';

const config = readJson<AppConfig>('config/showcase.json');
const BEAT = 1 / BEATS_PER_BAR;
const SIZES = { desktop: [1408, 792], ipad: [1194, 834], iphone: [393, 852] } as const;
/** The runtime's read of one touched thing at a motion time, as `Runtime['drawn']['touch']` hands it on. */
const readOf = (touched: Touched | null, bars: number): TouchRead => ({ read: (name) => (touched !== null && touched.id === name ? touchedAt(touched, bars) : null) });

describe('the things a control is one with', () => {
  it('Now\'s day is one thing with its plate and the icon over it; nothing else has a row', () => {
    expect(ONE_WITH).toEqual([{ route: 'now', part: 'day', objects: ['now.plate.#', 'now.plate.#.icon'] }]);
    expect(oneWith('now', 'day:3')).toEqual(['now.plate.3', 'now.plate.3.icon']);
    expect(oneWith('now', 'day:0')).toEqual(['now.plate.0', 'now.plate.0.icon']);
    expect(oneWith('week', 'day:3')).toEqual([]);
    expect(oneWith('now', 'hour:3')).toEqual([]);
    expect(oneWith('now', 'day')).toEqual([]);
    expect(oneWith('now', 'day:x')).toEqual([]);
    expect(oneWith('now', 'own:hours')).toEqual([]);
  });
  it('the share is the stage\'s own: nothing at the frame the hover begins, `settle` on the way, whole after half a beat', () => {
    const hover = touchHover(null, 'now.plate.3', 2);
    expect(hoverShared('now', 'day:3', readOf(hover, 2))).toBe(0);
    expect(hoverShared('now', 'day:3', readOf(hover, 2 + (LOOK_BEATS.hover * BEAT) / 2))).toBeCloseTo(settle(0.5), 9);
    expect(hoverShared('now', 'day:3', readOf(hover, 2 + LOOK_BEATS.hover * BEAT))).toBe(1);
    expect(hoverShared('now', 'day:3', readOf(hover, 9))).toBe(1);
    // The icon over the plate is the same day's.
    expect(hoverShared('now', 'day:3', readOf(touchHover(null, 'now.plate.3.icon', 2), 9))).toBe(1);
    // Another day's plate, another screen, no touch read: nothing.
    expect(hoverShared('now', 'day:2', readOf(hover, 9))).toBe(0);
    expect(hoverShared('week', 'day:3', readOf(hover, 9))).toBe(0);
    expect(hoverShared('now', 'day:3', null)).toBe(0);
    expect(hoverShared('now', 'day:3', undefined)).toBe(0);
    // The pointer gone: back to nothing within 1 beat.
    const left = touchLeave(hover, 9);
    expect(hoverShared('now', 'day:3', readOf(left, 9 + LOOK_BEATS.release * BEAT))).toBe(0);
  });
});

describe('what a control wears with a hover shared', () => {
  it('the larger hover of the two, the control\'s own dim', () => {
    expect(wornWith({ hover: 0, dim: 0 }, 1)).toEqual({ hover: 1, dim: 0 });
    expect(wornWith({ hover: 0.25, dim: 0.2 }, 0.5)).toEqual({ hover: 0.5, dim: 0.2 });
    expect(wornWith({ hover: 0.75, dim: 0 }, 0.5)).toEqual({ hover: 0.75, dim: 0 });
  });
  it('with a press shared: the deeper dim of the two, whole while the thing is held (D295)', () => {
    const whole = wornAt(lookTo(LOOK_AT_REST, 1, 'pressed'), 2).dim;
    expect(whole).toBeGreaterThan(0);
    expect(wornWith({ hover: 0, dim: 0 }, 0, 1)).toEqual({ hover: 0, dim: whole });
    expect(wornWith({ hover: 0, dim: 0 }, 1, 1)).toEqual({ hover: 1, dim: whole });
    expect(wornWith({ hover: 0, dim: 0 }, 0, 0.5)).toEqual({ hover: 0, dim: whole / 2 });
    // The control's own press is not deepened by the plate's: one press, not two.
    expect(wornWith({ hover: 1, dim: whole }, 1, 1)).toEqual({ hover: 1, dim: whole });
    // A release that carries the plate's press a hair past rest dims nothing.
    const own = { hover: 0, dim: 0 };
    expect(wornWith(own, 0, -0.01)).toBe(own);
  });
  it('with none shared it is the control\'s own to the last figure, also a hair past rest on the release (found by tests/frame-checks.mjs, `wears own:hours`)', () => {
    // Pressed under the pointer, let go off it: half a beat on, the spring has carried both a hair past rest.
    const release = lookTo(lookTo(lookTo(LOOK_AT_REST, 1, 'hover'), 2, 'pressed'), 3, 'rest');
    let past = 0;
    for (let i = 1; i < 60; i += 1) {
      const bars = 3 + (i / 60) * LOOK_BEATS.release * BEAT;
      const own = wornAt(release, bars);
      if (own.hover < 0) past += 1;
      expect(wornWith(own, 0)).toBe(own);
      expect(lookOf(wornWith(own, 0))).toEqual(lookAt(release, bars));
    }
    expect(past).toBeGreaterThan(0);
  });
});

describe('the day\'s control under a hovered plate', () => {
  let values: Values;
  beforeAll(async () => {
    values = screenValues(setValues(await diskSet(SHOWCASE), 'showcase'), 'denver-co') as unknown as Values;
  });
  const drawn = (layout: keyof typeof SIZES, touch: TouchRead | null, hash = '#/'): string => {
    const host: StoreHost = { href: () => `http://host.test/${hash}`, push: () => undefined, replace: () => undefined, listen: () => () => undefined };
    const [W, H] = SIZES[layout];
    return renderToStaticMarkup(createElement(Frame, { W, H, insets: { top: 0, right: 0, bottom: 0, left: 0 }, store: createStore(config, host, 'hash', '/'), values, worldMinutes: 1182, motionBars: 9, reducedMotion: false, canvasGlass: true, touch }));
  };
  /** The opening tag of the control named, as the page has it. */
  const control = (html: string, part: string): string => {
    const at = html.indexOf(`data-control="${part}"`);
    expect(at, part).toBeGreaterThan(-1);
    return html.slice(html.lastIndexOf('<button', at), html.indexOf('>', at) + 1);
  };
  const days = (html: string): string[] => [...html.matchAll(/data-control="(day:\d+)"/g)].map((found) => found[1]!);

  it.each(['desktop', 'ipad', 'iphone'] as const)('%s: at rest no day writes a look; with the plate of day 3 hovered whole, day 3 alone goes to full white', (layout) => {
    const rest = drawn(layout, null);
    const all = days(rest);
    expect(all.length).toBeGreaterThanOrEqual(4);
    expect(all).toContain('day:3');
    for (const day of all) expect(control(rest, day)).not.toContain('--look');

    const hovered = drawn(layout, readOf(touchHover(null, 'now.plate.3', 2), 9));
    expect(control(hovered, 'day:3')).toContain('--look-white:1;--look:1');
    // The state is the control's own still (the pointer is on the stage's thing, not on the button).
    expect(control(hovered, 'day:3')).toContain('data-state="rest"');
    for (const day of all) if (day !== 'day:3') expect(control(hovered, day)).not.toContain('--look');
    // Nothing but that one control differs between the two frames.
    expect(hovered.replace(control(hovered, 'day:3'), control(rest, 'day:3'))).toBe(rest);
  });
  it('half way through the hover the type is half way to full white', () => {
    const half = drawn('desktop', readOf(touchHover(null, 'now.plate.3', 9 - (LOOK_BEATS.hover * BEAT) / 2), 9));
    const share = Number(/--look:([0-9.]+)/.exec(control(half, 'day:3'))![1]);
    expect(share).toBeCloseTo(settle(0.5), 6);
    expect(control(half, 'day:3')).toContain('--look-white:1;');
  });
  it('a press on the plate is a press on the day (D295): its type wears what a pressed control wears, and springs back with the plate', () => {
    // The plate hovered whole at bar 2, pressed at bar 8, read at bar 9 while still held.
    const held = touchPress(touchHover(null, 'now.plate.3', 2), 'now.plate.3', [700, 600], 8);
    expect(touchShared('now', 'day:3', readOf(held, 9))).toEqual({ hover: 1, press: 1 });
    const pressed = drawn('desktop', readOf(held, 9));
    // What the control's own press over its own hover wears, to the figure.
    const own = lookAt(lookTo(lookTo(LOOK_AT_REST, 1, 'hover'), 8, 'pressed'), 9);
    expect(own.share).toBeGreaterThan(0);
    expect(control(pressed, 'day:3')).toContain(`--look-white:${own.white};--look:${own.share}`);
    expect(control(pressed, 'day:3')).not.toContain('--look-white:1;--look:1');
    for (const day of days(pressed)) if (day !== 'day:3') expect(control(pressed, day)).not.toContain('--look');
    // Let go: by the release's end the day stands as it stood under the hover that went with it.
    const left = touchLeave(held, 9);
    expect(touchShared('now', 'day:3', readOf(left, 9 + LOOK_BEATS.release * BEAT))).toEqual({ hover: 0, press: 0 });
    expect(drawn('desktop', readOf(left, 9 + LOOK_BEATS.release * BEAT))).toBe(drawn('desktop', null));
  });
  it('a press on the icon over the plate is the same day\'s', () => {
    const held = touchPress(null, 'now.plate.3.icon', [700, 560], 8);
    expect(touchShared('now', 'day:3', readOf(held, 9)).press).toBe(1);
    expect(touchShared('now', 'day:2', readOf(held, 9))).toEqual({ hover: 0, press: 0 });
  });
  it('a hover on another screen\'s thing of the same name reaches no control of Now', () => {
    const other = drawn('desktop', readOf(touchHover(null, 'week.pillar.3', 2), 9));
    expect(other).toBe(drawn('desktop', null));
  });
});
