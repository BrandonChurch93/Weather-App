// The Map's hand (kit/spec/MOTION.md, 8.2; kit/spec/SCREENS.md, The Map, "Moving the map"; O16): the Map's view between frames,
// under a drag, a pinch, a let go and a nudge. Pure: every function is one of what it is handed. The projection is the stage's and
// is handed in as a lens (`MapLens`), so nothing here knows the slab; the runtime (src/capture/drawn.ts) makes the lens from
// `mapPointOf` and `mapViewOf` of src/scenes/map/chips.ts.
//
// Under the finger the view follows one for one: the point of the earth that stood under the finger (the point the frame tells as
// `about`: the pointers' middle; told none, the frame's middle) stands under it after the step, at the new width. The Map's camera looks
// down at a slant, so a px is not the same stretch of earth at every row: only with the finger's own point told is the follow one for
// one under the finger; with none it is one for one at the frame's middle and a few px in a hundred off elsewhere. Steps are taken from
// call to call, so a second finger landing or lifting is no jump. Let go, the view glides on with `settle`; a nudge and a newly named view are reached with `settle`. Reduced
// motion: no glide and no ease, the view is where it was sent.

import type { MotionBars } from '../core/time';
import { barsOfBeats, beatsOfBars, type Beats } from './clock';
import { settle } from './ease';
import {
  MAP_GLIDE_BEATS, MAP_GLIDE_FRESH_BEATS, MAP_GLIDE_LEAST_PX_PER_BEAT, MAP_NUDGE_BEATS, MAP_PAN_STEP_SHARE, MAP_SAME_WIDTH_RATIO, MAP_SOLVE_DAMP,
  MAP_SOLVE_LOOSE, MAP_SOLVE_SLOPE_SHARE, MAP_SOLVE_STEPS, MAP_SOLVE_WITHIN_PX, MAP_STEP_MOST_SHARE, MAP_VIEW_DECIMALS, MAP_ZOOM_STEP,
} from './settings';

/** A point of the frame, CSS px from its top left. */
export interface MapFramePoint { x: number; y: number }
/** A view: its middle in degrees (east and north positive) and its width in degrees of longitude. The stage's `MapViewDeg`. */
export interface MapViewAt { latDeg: number; lonDeg: number; widthDeg: number }

/** The stage's projection for one frame, as far as the hand reads it. */
export interface MapLens {
  /** The frame, CSS px. */
  width: number;
  height: number;
  /** Where a point of the earth is seen under a view; null where it cannot be projected. The view's middle is seen at the frame's middle. */
  pointOf(view: MapViewAt, latDeg: number, lonDeg: number): MapFramePoint | null;
  /** A view held to the stage's own bounds (R23). */
  held(view: MapViewAt): MapViewAt;
}

/** The hand between frames. */
export interface MapHandState {
  /** The view goes from `from` to `to` with `settle`, from `startedAtBars`, over `lengthBeats`; 0 beats: it stands at `to`. */
  from: MapViewAt;
  to: MapViewAt;
  startedAtBars: MotionBars;
  lengthBeats: Beats;
  /** A gesture holds the view (from the first `drag` to `letGo`). */
  held: boolean;
  /** The gesture as last told: its travel and its scale since the first press, and the point the scale is about. */
  lastPx: MapFramePoint;
  lastScale: number;
  about: MapFramePoint | null;
  /** The travel at the last two frames a drag was told on, for the speed at the lift. */
  before: { bars: MotionBars; px: MapFramePoint } | null;
  last: { bars: MotionBars; px: MapFramePoint } | null;
}

export interface MapHandRead {
  view: MapViewAt;
  held: boolean;
  /** The view is on its way (a glide or a nudge runs). */
  moving: boolean;
  /** Beats since the view last moved; 0 while it is held or on its way. */
  restedBeats: Beats;
}

/** `lat,lon,span`, the address's own form of a view. */
export function mapViewText(view: MapViewAt, decimals: number = MAP_VIEW_DECIMALS): string {
  return `${view.latDeg.toFixed(decimals)},${view.lonDeg.toFixed(decimals)},${view.widthDeg.toFixed(decimals)}`;
}
/** Two views that read the same as text. */
export function mapSameView(a: MapViewAt, b: MapViewAt): boolean {
  const step = 10 ** -MAP_VIEW_DECIMALS;
  return Math.abs(a.latDeg - b.latDeg) < step && Math.abs(a.lonDeg - b.lonDeg) < step && Math.abs(a.widthDeg - b.widthDeg) < step;
}

/**
 * Newton's method in two unknowns with slopes by difference, damped so that a step still goes along a bound where one unknown no
 * longer answers. `miss(a, b)` is the miss in CSS px (x, y), null where the point cannot be projected. Null: no answer was found.
 */
function solved(miss: (a: number, b: number) => MapFramePoint | null, a0: number, b0: number, slopeStep: number): { a: number; b: number } | null {
  let a = a0;
  let b = b0;
  for (let i = 0; i < MAP_SOLVE_STEPS; i += 1) {
    const at = miss(a, b);
    if (at === null) return null;
    if (Math.hypot(at.x, at.y) <= MAP_SOLVE_WITHIN_PX) return { a, b };
    const [aMore, aLess, bMore, bLess] = [miss(a + slopeStep, b), miss(a - slopeStep, b), miss(a, b + slopeStep), miss(a, b - slopeStep)];
    if (aMore === null || aLess === null || bMore === null || bLess === null) return null;
    const two = 2 * slopeStep;
    // The slopes: [x by a, x by b; y by a, y by b].
    const [xa, xb, ya, yb] = [(aMore.x - aLess.x) / two, (bMore.x - bLess.x) / two, (aMore.y - aLess.y) / two, (bMore.y - bLess.y) / two];
    // The damped least-squares step: (J'J + damp) step = -J' miss.
    const [p, q, r] = [xa * xa + ya * ya, xa * xb + ya * yb, xb * xb + yb * yb];
    const damp = MAP_SOLVE_DAMP * (p + r) + Number.MIN_VALUE;
    const det = (p + damp) * (r + damp) - q * q;
    if (!(Math.abs(det) > 0)) return null;
    const [ga, gb] = [xa * at.x + ya * at.y, xb * at.x + yb * at.y];
    a -= ((r + damp) * ga - q * gb) / det;
    b -= ((p + damp) * gb - q * ga) / det;
  }
  // Not met within the steps: the nearest found (a view at a bound cannot bring the point all the way).
  return Number.isFinite(a) && Number.isFinite(b) ? { a, b } : null;
}

/** The point of the earth seen at a point of the frame under a view; null where none is. */
export function mapDegAt(lens: MapLens, view: MapViewAt, point: MapFramePoint): { latDeg: number; lonDeg: number } | null {
  const found = solved(
    (latDeg, lonDeg) => {
      const at = lens.pointOf(view, latDeg, lonDeg);
      return at === null ? null : { x: at.x - point.x, y: at.y - point.y };
    },
    view.latDeg,
    view.lonDeg,
    view.widthDeg * MAP_SOLVE_SLOPE_SHARE,
  );
  if (found === null) return null;
  // A point of the frame no point of the earth is seen at (above the slab's far edge) has no answer: the nearest is not one.
  const at = lens.pointOf(view, found.a, found.b);
  return at !== null && Math.hypot(at.x - point.x, at.y - point.y) <= MAP_SOLVE_WITHIN_PX * MAP_SOLVE_LOOSE ? { latDeg: found.a, lonDeg: found.b } : null;
}

/**
 * The view moved under the finger: the point of the earth seen at `from` is seen at `to`, and the view is `ratio` times nearer (more
 * than 1) or farther, as far as the stage's bounds let it. A long way is gone in equal parts, each no longer than a share of the frame,
 * always with the same point of the earth, so the whole way is that point's. Where a part cannot be gone (the point would have to
 * stand where no earth is seen) the view stops at the part before; at a bound of the view it goes as far along the bound as it can.
 */
export function mapViewMoved(lens: MapLens, view: MapViewAt, from: MapFramePoint, to: MapFramePoint, ratio: number): MapViewAt {
  if (from.x === to.x && from.y === to.y && ratio === 1) return view;
  if (![from.x, from.y, to.x, to.y, ratio].every(Number.isFinite) || !(ratio > 0)) return view;
  const earth = mapDegAt(lens, view, from);
  if (earth === null) return view;
  const parts = Math.max(1, Math.ceil(Math.hypot(to.x - from.x, to.y - from.y) / (lens.width * MAP_STEP_MOST_SHARE)));
  const missOf = (of: MapViewAt, target: MapFramePoint): number => {
    const at = lens.pointOf(of, earth.latDeg, earth.lonDeg);
    return at === null ? Infinity : Math.hypot(at.x - target.x, at.y - target.y);
  };
  let stands = view;
  for (let i = 1; i <= parts; i += 1) {
    const share = i / parts;
    const target = { x: from.x + (to.x - from.x) * share, y: from.y + (to.y - from.y) * share };
    const widthDeg = lens.held({ ...stands, widthDeg: view.widthDeg / ratio ** share }).widthDeg;
    const middle = solved(
      (latDeg, lonDeg) => {
        const at = lens.pointOf({ latDeg, lonDeg, widthDeg }, earth.latDeg, earth.lonDeg);
        return at === null ? null : { x: at.x - target.x, y: at.y - target.y };
      },
      stands.latDeg,
      stands.lonDeg,
      widthDeg * MAP_SOLVE_SLOPE_SHARE,
    );
    const next = middle === null ? null : lens.held({ latDeg: middle.a, lonDeg: middle.b, widthDeg });
    // A part is gone when it brings the point nearer its mark than it stood; else the view stops here, at the width of this part.
    if (next === null || !(missOf(next, target) < missOf({ ...stands, widthDeg }, target))) return lens.held({ ...stands, widthDeg });
    stands = next;
  }
  return stands;
}

/**
 * A view on the way from one to another. The width goes by ratio (a zoom reads even to the eye), and where the width changes the
 * middle goes with the width, so that a zoom about a point keeps that point still all the way; else it goes with the ease itself.
 */
export function mapViewBetween(from: MapViewAt, to: MapViewAt, share: number): MapViewAt {
  if (share <= 0) return from;
  if (share >= 1) return to;
  const widthDeg = from.widthDeg * (to.widthDeg / from.widthDeg) ** share;
  const way = Math.abs(Math.log(to.widthDeg / from.widthDeg)) > MAP_SAME_WIDTH_RATIO ? (widthDeg - from.widthDeg) / (to.widthDeg - from.widthDeg) : share;
  return { latDeg: from.latDeg + (to.latDeg - from.latDeg) * way, lonDeg: from.lonDeg + (to.lonDeg - from.lonDeg) * way, widthDeg };
}

/** The hand's view on a bar. */
export function mapHandView(state: MapHandState, nowBars: MotionBars): MapViewAt {
  if (state.lengthBeats <= 0) return state.to;
  return mapViewBetween(state.from, state.to, settle(beatsOfBars(nowBars - state.startedAtBars) / state.lengthBeats));
}

export function mapHandRead(state: MapHandState, nowBars: MotionBars): MapHandRead {
  const since = beatsOfBars(nowBars - state.startedAtBars) - state.lengthBeats;
  const moving = !state.held && state.lengthBeats > 0 && since < 0;
  return { view: mapHandView(state, nowBars), held: state.held, moving, restedBeats: state.held || moving ? 0 : Math.max(since, 0) };
}

const middleOf = (lens: MapLens): MapFramePoint => ({ x: lens.width / 2, y: lens.height / 2 });
const standing = (view: MapViewAt, nowBars: MotionBars): Pick<MapHandState, 'from' | 'to' | 'startedAtBars' | 'lengthBeats'> => ({ from: view, to: view, startedAtBars: nowBars, lengthBeats: 0 });
const NO_GESTURE: Pick<MapHandState, 'held' | 'lastPx' | 'lastScale' | 'about' | 'before' | 'last'> = { held: false, lastPx: { x: 0, y: 0 }, lastScale: 1, about: null, before: null, last: null };

/**
 * A drag told: the travel and the scale since the first press, and the point the scale is about. The first call of a gesture takes the
 * view as it stands (the hand's on this bar, else `base`, the address's own) and moves nothing. `frozen` (a move runs): the gesture is
 * kept in step and the view is not moved.
 */
export function mapHandDrag(state: MapHandState | null, base: MapViewAt, lens: MapLens, px: MapFramePoint, scale: number, about: MapFramePoint | null, nowBars: MotionBars, frozen = false): MapHandState {
  const stands = state ? mapHandView(state, nowBars) : base;
  if (state === null || !state.held) return { ...standing(stands, nowBars), held: true, lastPx: px, lastScale: scale, about, before: null, last: { bars: nowBars, px } };
  // The finger's own point where it is told (`about`), else the frame's middle: the earth that stood under it before this step stands under it now.
  const anchor = about ?? middleOf(lens);
  const next = frozen ? stands : mapViewMoved(lens, stands, { x: anchor.x - (px.x - state.lastPx.x), y: anchor.y - (px.y - state.lastPx.y) }, anchor, state.lastScale > 0 && scale > 0 ? scale / state.lastScale : 1);
  const sameFrame = state.last !== null && state.last.bars === nowBars;
  return {
    ...standing(next, nowBars),
    held: true,
    lastPx: px,
    lastScale: scale,
    about,
    before: sameFrame ? state.before : state.last,
    last: { bars: nowBars, px },
  };
}

/** The finger's speed at the lift, CSS px a beat: the travel between the last two frames a drag was told on; none when it stood still before the lift. */
export function mapLiftSpeed(state: MapHandState, nowBars: MotionBars): MapFramePoint {
  const { before, last } = state;
  if (before === null || last === null || !(last.bars > before.bars) || beatsOfBars(nowBars - last.bars) > MAP_GLIDE_FRESH_BEATS) return { x: 0, y: 0 };
  const beats = beatsOfBars(last.bars - before.bars);
  return { x: (last.px.x - before.px.x) / beats, y: (last.px.y - before.px.y) / beats };
}

/**
 * Let go: the view glides on and stops with `settle` in `MAP_GLIDE_BEATS`. `settle` leaves at twice its mean speed, so the glide
 * covers the finger's speed x half its beats (as 9.7's panels). A slow or a still finger, and reduced motion: the view stays.
 */
export function mapHandLetGo(state: MapHandState, lens: MapLens, nowBars: MotionBars, reducedMotion = false): MapHandState {
  if (!state.held) return state;
  const stands = mapHandView(state, nowBars);
  const speed = mapLiftSpeed(state, nowBars);
  const glides = !reducedMotion && Math.hypot(speed.x, speed.y) >= MAP_GLIDE_LEAST_PX_PER_BEAT;
  if (!glides) return { ...standing(stands, nowBars), ...NO_GESTURE, about: state.about };
  const anchor = state.about ?? middleOf(lens);
  const to = mapViewMoved(lens, stands, anchor, { x: anchor.x + (speed.x * MAP_GLIDE_BEATS) / 2, y: anchor.y + (speed.y * MAP_GLIDE_BEATS) / 2 }, 1);
  return { from: stands, to, startedAtBars: nowBars, lengthBeats: MAP_GLIDE_BEATS, ...NO_GESTURE, about: state.about };
}

/**
 * A nudge: `pan` in steps (x to the east, y to the south: the view goes that way and the content the other), `zoom` in steps (more than
 * 0: nearer), about a point (null: the frame's middle). Steps add up on where the view is going, and the view goes there from where it
 * stands with `settle` in `MAP_NUDGE_BEATS`; reduced motion: at once. Nothing while a gesture holds the view.
 */
export function mapHandNudge(state: MapHandState | null, base: MapViewAt, lens: MapLens, pan: MapFramePoint, zoom: number, about: MapFramePoint | null, nowBars: MotionBars, reducedMotion = false): MapHandState | null {
  if (state !== null && state.held) return state;
  if (pan.x === 0 && pan.y === 0 && zoom === 0) return state;
  const stands = state ? mapHandView(state, nowBars) : base;
  const step = lens.width * MAP_PAN_STEP_SHARE;
  const anchor = about ?? middleOf(lens);
  const to = mapViewMoved(lens, state ? state.to : base, anchor, { x: anchor.x - pan.x * step, y: anchor.y - pan.y * step }, MAP_ZOOM_STEP ** zoom);
  return { from: reducedMotion ? to : stands, to, startedAtBars: nowBars, lengthBeats: reducedMotion ? 0 : MAP_NUDGE_BEATS, ...NO_GESTURE };
}

/** A view the address names anew (a storm pointer tapped, a step back): the view goes there as a nudge does. Nothing while a gesture holds it. */
export function mapHandAim(state: MapHandState | null, stands: MapViewAt, to: MapViewAt, nowBars: MotionBars, reducedMotion = false): MapHandState | null {
  if (state !== null && state.held) return state;
  return { from: reducedMotion ? to : state ? mapHandView(state, nowBars) : stands, to, startedAtBars: nowBars, lengthBeats: reducedMotion ? 0 : MAP_NUDGE_BEATS, ...NO_GESTURE };
}

/** The bar a hand that is on its way arrives on. */
export function mapHandEndBars(state: MapHandState): MotionBars {
  return state.startedAtBars + barsOfBeats(state.lengthBeats);
}

// ---------------------------------------------------------------------------------- the hand the frame calls

/** The hand as the frame calls it (src/app/mapFingers.ts, `MapHand`, agreed Dec 5, 2026, 9:24 AM MT). */
export interface MapHand {
  /** The travel of the pointers' middle and the scale since the first press, never jumping; `about`: the middle of a pinch, null with one pointer. */
  drag(px: MapFramePoint, scale: number, about: MapFramePoint | null): void;
  letGo(): void;
  /** `pan` and `zoom` in steps, about a point of the frame or its middle. */
  nudge(pan: MapFramePoint, zoom: number, about: MapFramePoint | null): void;
  /** Null: the view is the address's own. Else the hand's view in the address's form, whether a gesture holds it, and the beats it has stood still. */
  read(): { view: string; held: boolean; restedBeats: number } | null;
}

/** What the hand's keeper hands it, each asked at the call. */
export interface MapHandGround {
  /** The Map is in view on the live page: false in capture, in the film and off the Map, where every call does nothing and `read()` is null. */
  live(): boolean;
  /** A move runs: a drag and a nudge do nothing. */
  inMove(): boolean;
  reducedMotion(): boolean;
  bars(): MotionBars;
  lens(): MapLens;
  /** The address's own view. */
  base(): MapViewAt;
}

export interface MapHandKept extends MapHand {
  state(): MapHandState | null;
  /** The view to stage on this bar: the hand's, or null where the address's own stands. */
  view(): MapViewAt | null;
  /** The address named a view: the hand's own (it rests and is dropped), or another (the view goes there). */
  named(to: MapViewAt): void;
  /** Drops the hand: the view is the address's. */
  drop(): void;
}

export function createMapHand(ground: MapHandGround): MapHandKept {
  let state: MapHandState | null = null;
  /** A hand at rest on the address's own view is no hand. */
  const settled = (): MapHandState | null => {
    if (state === null) return null;
    if (!ground.live()) return (state = null);
    const read = mapHandRead(state, ground.bars());
    if (!read.held && !read.moving && mapSameView(read.view, ground.base())) state = null;
    return state;
  };
  return {
    drag(px, scale, about) {
      if (!ground.live()) return;
      state = mapHandDrag(state, ground.base(), ground.lens(), px, scale, about, ground.bars(), ground.inMove());
    },
    letGo() {
      if (!ground.live() || state === null) return;
      state = mapHandLetGo(state, ground.lens(), ground.bars(), ground.reducedMotion());
    },
    nudge(pan, zoom, about) {
      if (!ground.live() || ground.inMove()) return;
      state = mapHandNudge(state, ground.base(), ground.lens(), pan, zoom, about, ground.bars(), ground.reducedMotion());
    },
    read() {
      const now = settled();
      if (now === null) return null;
      const read = mapHandRead(now, ground.bars());
      return { view: mapViewText(read.view), held: read.held, restedBeats: read.restedBeats };
    },
    state: () => state,
    view() {
      const now = settled();
      return now === null ? null : mapHandView(now, ground.bars());
    },
    named(to) {
      if (!ground.live() || state === null) {
        // No hand: a view named from rest is reached as a nudge is, from the address's own.
        if (ground.live() && !mapSameView(ground.base(), to)) state = mapHandAim(null, ground.base(), to, ground.bars(), ground.reducedMotion());
        return;
      }
      const read = mapHandRead(state, ground.bars());
      // The frame wrote the hand's own view into the address: nothing moves.
      if (!read.held && !read.moving && mapSameView(read.view, to)) return;
      state = mapHandAim(state, read.view, to, ground.bars(), ground.reducedMotion());
    },
    drop() {
      state = null;
    },
  };
}
