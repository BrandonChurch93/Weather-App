// The Map's hand (kit/spec/MOTION.md, 8.2: "Panning follows the finger one for one"; kit/spec/SCREENS.md, The Map, "Moving the map",
// R23; O16): the view under a drag, a pinch about a point, a let go with its glide, a nudge, reduced motion, and nothing in capture or
// in a move. Pure reads of `read()` and of the stage's own projection (src/scenes/map/chips.ts), the lens the runtime hands the hand.
import { describe, expect, it } from 'vitest';
import type { AppConfig, Layout } from '../src/core/config';
import {
  barsOfBeats, createMapHand, mapDegAt, mapHandView, mapViewMoved, mapViewText, motionSettings,
  type MapFramePoint, type MapHandKept, type MapLens, type MapViewAt,
} from '../src/motion';
import { MAP_LENS_DECIMALS } from '../src/capture/settings';
import { mapPointOf, mapRestView, mapViewOf, type MapFrame } from '../src/scenes/map/chips';
import { SLAB_BOX_DEG, VIEW_WIDTH_DEG } from '../src/scenes/map/settings';
import { readJson } from './helpers';

const config = readJson<AppConfig>('config/showcase.json');
const LAYOUTS: Layout[] = ['desktop', 'ipad', 'iphone'];
/** CSS px: how near the point of the earth under the finger stays to the finger. The solve's own miss is 1e-6. */
const UNDER_FINGER_PX = 1e-3;
/** With no point told, the follow is one for one at the frame's middle only: the earth first under it strays from the finger by less than this share of the travel. */
const NO_POINT_STRAYS = 0.05;
/** CSS px: how near a point a zoom is about stays to its place while the view is on its way there (the way is taken in degrees). */
const ABOUT_ON_THE_WAY_PX = 2;
/** The address's own form of a view (src/app/address.ts). */
const VIEW_FORM = /^-?\d+(\.\d+)?,-?\d+(\.\d+)?,\d+(\.\d+)?$/;
/** A frame of the live page, in bars: 60 a beat here. */
const FRAME_BARS = barsOfBeats(1 / 60);

const frameOf = (layout: Layout): MapFrame => ({ layout, width: config.sizes[layout].width, height: config.sizes[layout].height });
/** The lens as the runtime makes it (src/capture/drawn.ts). */
function lensOf(format: MapFrame): MapLens {
  return {
    width: format.width,
    height: format.height,
    pointOf: (view, latDeg, lonDeg) => mapPointOf({ config, format, address: { view: mapViewText(view, MAP_LENS_DECIMALS) } }, latDeg, lonDeg),
    held: (view) => mapViewOf(mapViewText(view, MAP_LENS_DECIMALS), format, config),
  };
}
const viewOfText = (text: string, format: MapFrame): MapViewAt => mapViewOf(text, format, config);

interface Bench {
  hand: MapHandKept;
  lens: MapLens;
  format: MapFrame;
  rest: MapViewAt;
  at: { bars: number; live: boolean; inMove: boolean; reduced: boolean; base: MapViewAt };
  middle: MapFramePoint;
  /** The hand's view now, or the address's own. */
  view(): MapViewAt;
  /** Where the point of the earth that is under `point` now is seen under another view. */
  seen(under: { latDeg: number; lonDeg: number }, view: MapViewAt): MapFramePoint;
  under(point: MapFramePoint, view?: MapViewAt): { latDeg: number; lonDeg: number };
}
function bench(layout: Layout = 'desktop'): Bench {
  const format = frameOf(layout);
  const lens = lensOf(format);
  const rest = mapRestView(config, format);
  const at = { bars: 4, live: true, inMove: false, reduced: false, base: rest };
  const hand = createMapHand({ live: () => at.live, inMove: () => at.inMove, reducedMotion: () => at.reduced, bars: () => at.bars, lens: () => lens, base: () => at.base });
  const view = () => hand.view() ?? at.base;
  return {
    hand, lens, format, rest, at, middle: { x: format.width / 2, y: format.height / 2 }, view,
    seen: (under, of) => lens.pointOf(of, under.latDeg, under.lonDeg)!,
    under: (point, of = view()) => mapDegAt(lens, of, point)!,
  };
}
const far = (a: MapFramePoint, b: MapFramePoint): number => Math.hypot(a.x - b.x, a.y - b.y);

describe('the Map\'s hand: a drag', () => {
  it.each(LAYOUTS)('%s: the earth under one finger follows it one for one, step by step, with the finger\'s point told', (layout) => {
    const b = bench(layout);
    // The finger lands off the middle, where a px is another stretch of earth than at the middle.
    const down = { x: b.format.width * 0.25, y: b.format.height * 0.3 };
    const earth = b.under(down);
    b.hand.drag({ x: 0, y: 0 }, 1, down);
    expect(b.hand.read()).toEqual({ view: mapViewText(b.rest), held: true, restedBeats: 0 });
    let worst = 0;
    for (let i = 1; i <= 24; i += 1) {
      b.at.bars += FRAME_BARS;
      const px = { x: 5 * i, y: -2.5 * i };
      const finger = { x: down.x + px.x, y: down.y + px.y };
      b.hand.drag(px, 1, finger);
      worst = Math.max(worst, far(b.seen(earth, b.view()), finger));
    }
    expect(worst).toBeLessThan(UNDER_FINGER_PX);
    const read = b.hand.read()!;
    expect(read.held).toBe(true);
    expect(read.restedBeats).toBe(0);
    expect(read.view).toMatch(VIEW_FORM);
    expect(read.view.split(',').every((one) => (one.split('.')[1] ?? '').length === motionSettings.MAP_VIEW_DECIMALS)).toBe(true);
    // The width is the address's: a drag is no zoom.
    expect(b.view().widthDeg).toBe(b.rest.widthDeg);
  });

  it.each(LAYOUTS)('%s: with no point told the view follows at the frame\'s middle: each step is the step there, and the whole strays little', (layout) => {
    const b = bench(layout);
    const first = b.under(b.middle);
    b.hand.drag({ x: 0, y: 0 }, 1, null);
    let worstStep = 0;
    let px = { x: 0, y: 0 };
    for (let i = 1; i <= 24; i += 1) {
      b.at.bars += FRAME_BARS;
      // The earth that will be brought under the middle by this step stands one step before it.
      const coming = b.under({ x: b.middle.x - 5, y: b.middle.y + 2.5 });
      px = { x: 5 * i, y: -2.5 * i };
      b.hand.drag(px, 1, null);
      worstStep = Math.max(worstStep, far(b.seen(coming, b.view()), b.middle));
    }
    expect(worstStep).toBeLessThan(UNDER_FINGER_PX);
    const strayed = far(b.seen(first, b.view()), { x: b.middle.x + px.x, y: b.middle.y + px.y });
    expect(strayed / Math.hypot(px.x, px.y)).toBeLessThan(NO_POINT_STRAYS);
    expect(b.view().widthDeg).toBe(b.rest.widthDeg);
  });

  it('the first call of a gesture moves nothing, and the same gesture told twice gives the same reads', () => {
    const run = () => {
      const b = bench('ipad');
      const reads: unknown[] = [];
      b.hand.drag({ x: 0, y: 0 }, 1, null);
      reads.push(b.hand.read());
      for (const px of [{ x: 14, y: 3 }, { x: 40, y: 9 }, { x: 41, y: -30 }]) {
        b.at.bars += FRAME_BARS;
        b.hand.drag(px, 1, null);
        reads.push(b.hand.read());
      }
      return reads;
    };
    const first = run();
    expect((first[0] as { view: string }).view).toBe(mapViewText(mapRestView(config, frameOf('ipad'))));
    expect(run()).toEqual(first);
  });

  it('a second finger landing or lifting is no jump: the same travel and scale about another point leave the view where it is', () => {
    const b = bench();
    b.hand.drag({ x: 0, y: 0 }, 1, null);
    b.at.bars += FRAME_BARS;
    b.hand.drag({ x: 60, y: 20 }, 1, null);
    const before = b.hand.read()!.view;
    b.hand.drag({ x: 60, y: 20 }, 1, { x: 300, y: 500 });
    expect(b.hand.read()!.view).toBe(before);
    b.hand.drag({ x: 60, y: 20 }, 1, null);
    expect(b.hand.read()!.view).toBe(before);
  });
});

describe('the Map\'s hand: a pinch about a point', () => {
  it.each(LAYOUTS)('%s: the earth under the fingers\' middle stays under it while the view narrows, and travels with it', (layout) => {
    const b = bench(layout);
    const start = { x: b.format.width * 0.3, y: b.format.height * 0.6 };
    const earth = b.under(start);
    b.hand.drag({ x: 0, y: 0 }, 1, null);
    b.hand.drag({ x: 0, y: 0 }, 1, start);
    let worst = 0;
    for (let i = 1; i <= 20; i += 1) {
      b.at.bars += FRAME_BARS;
      const px = { x: 2 * i, y: 1.5 * i };
      const about = { x: start.x + px.x, y: start.y + px.y };
      b.hand.drag(px, 1 + 0.05 * i, about);
      worst = Math.max(worst, far(b.seen(earth, b.view()), about));
    }
    expect(worst).toBeLessThan(UNDER_FINGER_PX);
    expect(b.view().widthDeg).toBeCloseTo(b.rest.widthDeg / 2, 9);
  });

  it('R23: the view is never narrower than 3 degrees nor wider than 62, and its middle stays over the lower 48', () => {
    const b = bench();
    b.hand.drag({ x: 0, y: 0 }, 1, null);
    b.hand.drag({ x: 0, y: 0 }, 1000, b.middle);
    expect(b.view().widthDeg).toBe(VIEW_WIDTH_DEG.least);
    b.hand.drag({ x: 0, y: 0 }, 1e-3, b.middle);
    expect(b.view().widthDeg).toBe(VIEW_WIDTH_DEG.most);
    for (let i = 1; i <= 40; i += 1) b.hand.drag({ x: -400 * i, y: -300 * i }, 1e-3, null);
    const view = b.view();
    expect(view.lonDeg).toBeLessThanOrEqual(SLAB_BOX_DEG.east);
    expect(view.lonDeg).toBeGreaterThanOrEqual(SLAB_BOX_DEG.west);
    expect(view.latDeg).toBeLessThanOrEqual(SLAB_BOX_DEG.north);
    expect(view.latDeg).toBeGreaterThanOrEqual(SLAB_BOX_DEG.south);
    expect(Number.isFinite(view.latDeg) && Number.isFinite(view.lonDeg)).toBe(true);
    // Back from the bound the view answers the very next step: no travel is owed to the bound.
    const atBound = b.hand.read()!.view;
    b.hand.drag({ x: -400 * 40 + 50, y: -300 * 40 + 50 }, 1e-3, null);
    expect(b.hand.read()!.view).not.toBe(atBound);
  });
});

/** A drag at a steady speed for some frames, then the lift on the next frame. Returns the travel a frame. */
function fling(b: Bench, pxPerFrame: MapFramePoint, frames = 6, down: MapFramePoint = b.middle): MapFramePoint {
  b.hand.drag({ x: 0, y: 0 }, 1, down);
  let finger = down;
  for (let i = 1; i <= frames; i += 1) {
    b.at.bars += FRAME_BARS;
    finger = { x: down.x + pxPerFrame.x * i, y: down.y + pxPerFrame.y * i };
    b.hand.drag({ x: pxPerFrame.x * i, y: pxPerFrame.y * i }, 1, finger);
  }
  b.at.bars += FRAME_BARS;
  b.hand.letGo();
  return finger;
}

describe('the Map\'s hand: let go', () => {
  it('the view glides on from the finger\'s speed and stops with `settle` in 2 beats, the finger\'s speed x 1 beat further', () => {
    const b = bench();
    const perFrame = { x: 3, y: -1 };
    const finger = fling(b, perFrame, 6, { x: b.format.width * 0.4, y: b.format.height * 0.6 });
    const lift = b.view();
    const liftBars = b.at.bars;
    const earth = b.under(finger, lift);
    expect(b.hand.read()).toMatchObject({ held: false, restedBeats: 0 });
    // Frame by frame: the travel a frame never grows, starts near the finger's and ends at none.
    const travels: number[] = [];
    let last = b.seen(earth, b.view());
    const glideFrames = Math.round(motionSettings.MAP_GLIDE_BEATS * 60);
    for (let i = 1; i <= glideFrames; i += 1) {
      b.at.bars = liftBars + i * FRAME_BARS;
      const now = b.seen(earth, b.view());
      travels.push(far(now, last));
      last = now;
      if (i < glideFrames) expect(b.hand.read()!.restedBeats).toBe(0);
    }
    const fingers = Math.hypot(perFrame.x, perFrame.y);
    expect(travels[0]).toBeGreaterThan(fingers * 0.9);
    expect(travels[0]).toBeLessThan(fingers * 1.05);
    for (let i = 1; i < travels.length; i += 1) expect(travels[i]).toBeLessThanOrEqual(travels[i - 1] + 1e-6);
    expect(travels[travels.length - 1]).toBeLessThan(fingers * 0.05);
    // Where it stops: the finger's speed (px a beat) x half the glide's beats on.
    const speed = { x: perFrame.x * 60, y: perFrame.y * 60 };
    const end = b.seen(earth, b.view());
    expect(far(end, { x: finger.x + (speed.x * motionSettings.MAP_GLIDE_BEATS) / 2, y: finger.y + (speed.y * motionSettings.MAP_GLIDE_BEATS) / 2 })).toBeLessThan(UNDER_FINGER_PX);
    // Then it stands, and the beats it has stood are counted from the stop.
    b.at.bars = liftBars + barsOfBeats(motionSettings.MAP_GLIDE_BEATS + 0.5);
    expect(far(b.seen(earth, b.view()), end)).toBe(0);
    expect(b.hand.read()!.restedBeats).toBeCloseTo(0.5, 9);
    expect(b.hand.read()!.held).toBe(false);
  });

  it('a slow finger, and a finger that stood still before the lift, leave the view where it is: it rests from the lift', () => {
    const slow = bench();
    fling(slow, { x: (motionSettings.MAP_GLIDE_LEAST_PX_PER_BEAT * 0.9) / 60, y: 0 });
    const stood = slow.hand.read()!;
    slow.at.bars += barsOfBeats(0.5);
    expect(slow.hand.read()).toEqual({ view: stood.view, held: false, restedBeats: 0.5 });

    const still = bench();
    still.hand.drag({ x: 0, y: 0 }, 1, null);
    for (let i = 1; i <= 6; i += 1) {
      still.at.bars += FRAME_BARS;
      still.hand.drag({ x: 5 * i, y: 0 }, 1, null);
    }
    still.at.bars += barsOfBeats(motionSettings.MAP_GLIDE_FRESH_BEATS + 0.1);
    still.hand.letGo();
    const held = still.hand.read()!.view;
    still.at.bars += barsOfBeats(1);
    expect(still.hand.read()).toMatchObject({ view: held, held: false });
    expect(still.hand.read()!.restedBeats).toBeCloseTo(1, 9);
  });

  it('a finger that catches the view in its glide takes it where it stands', () => {
    const b = bench();
    fling(b, { x: 4, y: 0 });
    b.at.bars += barsOfBeats(0.5);
    const caught = b.hand.read()!.view;
    b.hand.drag({ x: 0, y: 0 }, 1, null);
    expect(b.hand.read()).toEqual({ view: caught, held: true, restedBeats: 0 });
    b.at.bars += barsOfBeats(1);
    expect(b.hand.read()!.view).toBe(caught);
  });
});

describe('the Map\'s hand: a nudge', () => {
  it('one step in about a point: the width is divided by the step in 1 beat with `settle`, and the point stays where it is', () => {
    const b = bench();
    const about = { x: b.format.width * 0.7, y: b.format.height * 0.4 };
    const earth = b.under(about);
    b.hand.nudge({ x: 0, y: 0 }, 1, about);
    const began = b.at.bars;
    expect(b.hand.read()).toEqual({ view: mapViewText(b.rest), held: false, restedBeats: 0 });
    let before = b.rest.widthDeg;
    for (const share of [0.25, 0.5, 0.75]) {
      b.at.bars = began + barsOfBeats(motionSettings.MAP_NUDGE_BEATS * share);
      const view = b.view();
      expect(view.widthDeg).toBeLessThan(before);
      before = view.widthDeg;
      expect(far(b.seen(earth, view), about)).toBeLessThan(ABOUT_ON_THE_WAY_PX);
    }
    // Three quarters of the way in the first half of the time (`settle`, 9.1), read on the width's ratio.
    b.at.bars = began + barsOfBeats(motionSettings.MAP_NUDGE_BEATS / 2);
    expect(Math.log(b.view().widthDeg / b.rest.widthDeg) / Math.log(1 / motionSettings.MAP_ZOOM_STEP)).toBeCloseTo(motionSettings.SETTLE_WAY_AT_HALF, 9);
    b.at.bars = began + barsOfBeats(motionSettings.MAP_NUDGE_BEATS);
    expect(b.view().widthDeg).toBeCloseTo(b.rest.widthDeg / motionSettings.MAP_ZOOM_STEP, 9);
    expect(far(b.seen(earth, b.view()), about)).toBeLessThan(UNDER_FINGER_PX);
    b.at.bars += barsOfBeats(0.5);
    expect(b.hand.read()!.restedBeats).toBeCloseTo(0.5, 9);
  });

  it('an arrow key: the view goes a quarter of the frame that way; steps add up on where it is going', () => {
    const b = bench('iphone');
    const earth = b.under(b.middle);
    const step = b.format.width * motionSettings.MAP_PAN_STEP_SHARE;
    b.hand.nudge({ x: 1, y: 0 }, 0, null);
    const began = b.at.bars;
    b.at.bars = began + barsOfBeats(motionSettings.MAP_NUDGE_BEATS);
    // The view went east: what was at the middle is seen one step to the left.
    expect(far(b.seen(earth, b.view()), { x: b.middle.x - step, y: b.middle.y })).toBeLessThan(UNDER_FINGER_PX);
    const one = b.view();
    expect(one.lonDeg).toBeGreaterThan(b.rest.lonDeg);
    // Two more while the first of them is on its way: the second is added to where the first is going.
    b.hand.nudge({ x: 1, y: 0 }, 0, null);
    b.at.bars += barsOfBeats(0.25);
    const onTheWay = b.view();
    b.hand.nudge({ x: 0, y: -1 }, 0, null);
    expect(b.view()).toEqual(onTheWay);
    b.at.bars += barsOfBeats(motionSettings.MAP_NUDGE_BEATS);
    const three = b.view();
    expect(three.lonDeg - one.lonDeg).toBeGreaterThan(0.9 * (one.lonDeg - b.rest.lonDeg));
    expect(three.latDeg).toBeGreaterThan(one.latDeg);
    expect(b.hand.read()).toMatchObject({ held: false, restedBeats: 0 });
  });

  it('the wheel in parts of a step, and nothing while a finger holds the view', () => {
    const b = bench();
    for (let i = 0; i < 4; i += 1) b.hand.nudge({ x: 0, y: 0 }, -0.25, { x: 200, y: 200 });
    b.at.bars += barsOfBeats(motionSettings.MAP_NUDGE_BEATS);
    // Desktop opens on R23's widest view: one step out is held to it, and the hand rests on the address's own view.
    expect(b.hand.read()).toBeNull();
    for (let i = 0; i < 4; i += 1) b.hand.nudge({ x: 0, y: 0 }, 0.25, { x: 200, y: 200 });
    b.at.bars += barsOfBeats(motionSettings.MAP_NUDGE_BEATS);
    expect(b.view().widthDeg).toBeCloseTo(b.rest.widthDeg / motionSettings.MAP_ZOOM_STEP, 6);
    b.hand.drag({ x: 0, y: 0 }, 1, null);
    const held = b.hand.read()!.view;
    b.hand.nudge({ x: 1, y: 1 }, 1, null);
    b.at.bars += barsOfBeats(1);
    expect(b.hand.read()).toEqual({ view: held, held: true, restedBeats: 0 });
  });
});

describe('the Map\'s hand: reduced motion', () => {
  it('no glide: the view stands where the finger left it, at any speed', () => {
    const b = bench();
    b.at.reduced = true;
    fling(b, { x: 12, y: 5 });
    const left = b.hand.read()!;
    expect(left).toMatchObject({ held: false, restedBeats: 0 });
    b.at.bars += barsOfBeats(0.5);
    expect(b.hand.read()).toEqual({ view: left.view, held: false, restedBeats: 0.5 });
  });

  it('no ease: a nudge and a view named anew are where they were sent at once; the finger is still followed one for one', () => {
    const b = bench();
    b.at.reduced = true;
    const about = { x: 500, y: 300 };
    const earth = b.under(about);
    b.hand.nudge({ x: 0, y: 0 }, 2, about);
    expect(b.view().widthDeg).toBeCloseTo(b.rest.widthDeg / motionSettings.MAP_ZOOM_STEP ** 2, 9);
    expect(far(b.seen(earth, b.view()), about)).toBeLessThan(UNDER_FINGER_PX);
    expect(b.hand.read()).toMatchObject({ held: false, restedBeats: 0 });
    const named = { latDeg: 33.75, lonDeg: -84.39, widthDeg: 12 };
    b.hand.named(named);
    expect(b.hand.read()!.view).toBe(mapViewText(named));
    const down = { x: 900, y: 200 };
    const under = b.under(down);
    b.hand.drag({ x: 0, y: 0 }, 1, down);
    b.hand.drag({ x: -80, y: 33 }, 1, { x: down.x - 80, y: down.y + 33 });
    expect(far(b.seen(under, b.view()), { x: down.x - 80, y: down.y + 33 })).toBeLessThan(UNDER_FINGER_PX);
  });
});

describe('the Map\'s hand: where it does nothing', () => {
  it('in capture, in the film and off the Map: every call does nothing and `read()` is null', () => {
    const b = bench();
    b.at.live = false;
    b.hand.drag({ x: 0, y: 0 }, 1, null);
    b.hand.drag({ x: 90, y: 10 }, 2, { x: 100, y: 100 });
    b.hand.nudge({ x: 1, y: 0 }, 1, null);
    b.hand.named({ latDeg: 40, lonDeg: -100, widthDeg: 20 });
    b.hand.letGo();
    expect(b.hand.read()).toBeNull();
    expect(b.hand.view()).toBeNull();
    expect(b.hand.state()).toBeNull();
    // A hand that held a view is dropped when the page is no longer on the live Map.
    b.at.live = true;
    b.hand.drag({ x: 0, y: 0 }, 1, null);
    b.hand.drag({ x: 90, y: 10 }, 1, null);
    expect(b.hand.read()).not.toBeNull();
    b.at.live = false;
    expect(b.hand.read()).toBeNull();
    expect(b.hand.state()).toBeNull();
  });

  it('in a move: a drag and a nudge do not move the view, and the drag goes on from the finger when the move ends, with no jump', () => {
    const b = bench();
    b.at.inMove = true;
    b.hand.nudge({ x: 1, y: 0 }, 1, null);
    expect(b.hand.read()).toBeNull();
    b.hand.drag({ x: 0, y: 0 }, 1, null);
    for (let i = 1; i <= 10; i += 1) {
      b.at.bars += FRAME_BARS;
      b.hand.drag({ x: 20 * i, y: 0 }, 1 + 0.1 * i, b.middle);
    }
    expect(b.view()).toEqual(b.rest);
    b.at.inMove = false;
    const earth = b.under({ x: b.middle.x - 3, y: b.middle.y });
    b.at.bars += FRAME_BARS;
    b.hand.drag({ x: 203, y: 0 }, 2, null);
    // Three px on from where the finger stood when the move ended: the view moves those three, not the two hundred.
    expect(far(b.seen(earth, b.view()), b.middle)).toBeLessThan(UNDER_FINGER_PX);
    expect(b.view().widthDeg).toBe(b.rest.widthDeg);
  });
});

describe('the Map\'s hand and the address', () => {
  it('at rest on the view the address names the hand is none; the hand\'s own view written back moves nothing', () => {
    const b = bench();
    fling(b, { x: 1, y: 6 });
    b.at.bars += barsOfBeats(motionSettings.MAP_GLIDE_BEATS + 0.5);
    const rested = b.hand.read()!;
    expect(rested.held).toBe(false);
    expect(rested.restedBeats).toBeGreaterThanOrEqual(0.5);
    // The frame writes it into the address (`replace`): the runtime is told, then the address names it.
    const written = viewOfText(rested.view, b.format);
    b.hand.named(written);
    expect(b.hand.read()).toEqual(rested);
    b.at.base = written;
    expect(b.hand.read()).toBeNull();
    expect(b.hand.view()).toBeNull();
    expect(b.hand.state()).toBeNull();
  });

  it('a view the address names anew is gone to in 1 beat with `settle`, from where the view stands, and then the hand is none', () => {
    const b = bench('ipad');
    const named = { latDeg: 33.75, lonDeg: -84.39, widthDeg: 14 };
    b.hand.named(named);
    b.at.base = named;
    const began = b.at.bars;
    expect(b.hand.read()).toEqual({ view: mapViewText(b.rest), held: false, restedBeats: 0 });
    b.at.bars = began + barsOfBeats(motionSettings.MAP_NUDGE_BEATS / 2);
    const half = b.view();
    expect(half.widthDeg).toBeLessThan(b.rest.widthDeg);
    expect(half.widthDeg).toBeGreaterThan(named.widthDeg);
    b.at.bars = began + barsOfBeats(motionSettings.MAP_NUDGE_BEATS);
    expect(b.hand.read()).toBeNull();
    expect(b.view()).toEqual(named);
  });

  it('the stage\'s view at rest, as text and back, is the view: the hand and the address agree on the form', () => {
    for (const layout of LAYOUTS) {
      const format = frameOf(layout);
      const rest = mapRestView(config, format);
      const back = viewOfText(mapViewText(rest), format);
      const lens = lensOf(format);
      const middle = lens.pointOf(back, rest.latDeg, rest.lonDeg)!;
      expect(far(middle, { x: format.width / 2, y: format.height / 2 })).toBeLessThan(0.1);
      // And a step of nothing is the view itself.
      expect(mapViewMoved(lens, rest, { x: 10, y: 20 }, { x: 10, y: 20 }, 1)).toBe(rest);
      expect(mapHandView({ from: rest, to: rest, startedAtBars: 0, lengthBeats: 0, held: false, lastPx: { x: 0, y: 0 }, lastScale: 1, about: null, before: null, last: null }, 9)).toBe(rest);
    }
  });
});
