// 4b. Turning the view (kit/spec/MOTION.md, 12.9), breathing and answering
// (12.10) and the change of layout (12.12 with kit/spec/SCREENS.md, R05).
// Each is a pure function of what it is handed. The numbers come from
// `config/showcase.json`, block `camera`.

import { loadConfig } from '../core/config';
import type { MotionBars } from '../core/time';
import { beatsOfBars, clamp01, loopPhase, type Beats, type Share } from './clock';
import { settle, spring, swell } from './ease';
import { ANSWER_BEATS, BREATHE_CYCLES_PER_LOOP, REDUCED_FADE_BEATS, SIZE_REFLOW_BEATS, VIEW_RETURN_BEATS, MM_PER_M } from './settings';

function cameraNumber(block: string, key: string): number {
  const camera = loadConfig().camera as Record<string, unknown>;
  const value = (camera[block] as Record<string, unknown> | undefined)?.[key];
  if (typeof value !== 'number') throw new Error(`config/showcase.json has no number at camera.${block}.${key}`);
  return value;
}
const clampTo = (value: number, most: number): number => Math.min(Math.max(value, -most), most);

// ------------------------------------------------------------ turning the view

export type Pointer = 'mouse' | 'touch';
export interface ViewTurn {
  /** Degrees along the level arc about the hero's upright axis. A drag to the right is more than 0. */
  yawDegrees: number;
  /** Degrees the camera rises (more than 0) or sinks, as seen from the hero. */
  pitchDegrees: number;
  /** Reduced motion, after release: how far the turned view has faded to the rest view, 0 to 1. Always 0 otherwise. */
  fadeToRest: Share;
}
export const VIEW_AT_REST: ViewTurn = { yawDegrees: 0, pitchDegrees: 0, fadeToRest: 0 };

/**
 * A drag on a large object, in CSS px from where it began: `camera.turn.degPerPx`
 * per px, up to `camera.turn.maxArcDeg` either way and `camera.turn.maxRiseDeg`
 * up or down. A finger never turns the view. `camera.turn.minHeightM` and
 * guard 2 of 12.4 need the camera and the sun, and stay with the stage.
 */
export function viewUnderDrag(dragAcrossPx: number, dragDownPx: number, pointer: Pointer = 'mouse'): ViewTurn {
  if (pointer === 'touch') return VIEW_AT_REST;
  const rate = cameraNumber('turn', 'degPerPx');
  return {
    yawDegrees: clampTo(dragAcrossPx * rate, cameraNumber('turn', 'maxArcDeg')),
    pitchDegrees: clampTo(dragDownPx * rate, cameraNumber('turn', 'maxRiseDeg')),
    fadeToRest: 0,
  };
}
/** On release the camera returns to rest by `spring` over 2 beats. Reduced motion: the view holds where it was turned and fades to the rest view over 1 beat. */
export function viewAfterRelease(at: ViewTurn, releasedAtBars: MotionBars, nowBars: MotionBars, reducedMotion = false): ViewTurn {
  const since = beatsOfBars(nowBars - releasedAtBars);
  if (since <= 0) return { ...at, fadeToRest: 0 };
  if (reducedMotion) return since >= REDUCED_FADE_BEATS ? VIEW_AT_REST : { ...at, fadeToRest: clamp01(since / REDUCED_FADE_BEATS) };
  if (since >= VIEW_RETURN_BEATS) return VIEW_AT_REST;
  const left = 1 - spring(since / VIEW_RETURN_BEATS);
  return { yawDegrees: at.yawDegrees * left, pitchDegrees: at.pitchDegrees * left, fadeToRest: 0 };
}

// ------------------------------------------------------ breathing and answering

/** The camera's drift from rest, in millimetres of the world. */
export interface Breath { sideMm: number; heightMm: number }
const STILL: Breath = { sideMm: 0, heightMm: 0 };
const TURN = 2 * Math.PI;

/** Breathing: `camera.breathe.sideMm` either way sideways and `camera.breathe.heightMm` in height, 1 cycle per loop, closing with the loop. None under reduced motion. */
export function breathing(motionBars: MotionBars, reducedMotion = false): Breath {
  if (reducedMotion) return STILL;
  const angle = TURN * BREATHE_CYCLES_PER_LOOP * loopPhase(motionBars);
  return { sideMm: cameraNumber('breathe', 'sideMm') * Math.sin(angle), heightMm: cameraNumber('breathe', 'heightMm') * Math.sin(angle + TURN / 4) };
}

/** The pointer's place in the frame, or a phone's tilt: -1 to 1 across (right is 1) and -1 to 1 down (the bottom is 1). */
export interface PointerPlace { across: number; down: number }
/** Where the camera would stand for a pointer's place: `camera.answer.sideMm` and `camera.answer.heightMm` either way. */
export function answerFor(place: PointerPlace): Breath {
  return { sideMm: cameraNumber('answer', 'sideMm') * clampTo(place.across, 1), heightMm: -cameraNumber('answer', 'heightMm') * clampTo(place.down, 1) };
}
/**
 * Answering: from where the camera's answer stood when the pointer last
 * moved, to the answer for the pointer's place, by `settle` over 2 beats.
 * None under reduced motion. In `capture` the place comes only from the
 * film's pointer cues.
 */
export function answering(from: Breath, place: PointerPlace, beatsSinceMoved: Beats, reducedMotion = false): Breath {
  if (reducedMotion) return STILL;
  const to = answerFor(place);
  const way = settle(beatsSinceMoved / ANSWER_BEATS);
  return { sideMm: from.sideMm + (to.sideMm - from.sideMm) * way, heightMm: from.heightMm + (to.heightMm - from.heightMm) * way };
}
/**
 * The bound of 12.10: the drift never moves the sculpture more than `maxPx`
 * CSS px in the frame. The sculpture stands on the stage's upright axis at the
 * origin; a drift of the camera of d metres shifts it by d times the focal
 * length over the camera's distance from that axis. A drift past the bound is
 * scaled back whole, so its direction holds.
 */
export function driftBounded(drift: Breath, camera: { position: readonly [number, number, number]; focalPx: number }, maxPx: number): Breath {
  const [x, , z] = camera.position;
  const distance = Math.hypot(x, z);
  if (distance <= 0) return drift;
  const px = (Math.hypot(drift.sideMm, drift.heightMm) / MM_PER_M) * (camera.focalPx / distance);
  return px <= maxPx ? drift : { sideMm: (drift.sideMm * maxPx) / px, heightMm: (drift.heightMm * maxPx) / px };
}
/** Breathing and answering together. The bound `camera.maxDriftPx` is in CSS px of the frame and is held by the stage, which has the camera. */
export function cameraDrift(breath: Breath, answer: Breath): Breath {
  return { sideMm: breath.sideMm + answer.sideMm, heightMm: breath.heightMm + answer.heightMm };
}

// ---------------------------------------------------------- a change of layout

export interface Rect { x: number; y: number; width: number; height: number }
export interface LayoutChange {
  startBars: MotionBars;
  /** Live: 2 beats. Film: the beats between the two cues, never less than 2. Left out: 2. */
  lengthBeats?: Beats;
  reducedMotion?: boolean;
}
export interface PartInChange {
  /** Where the part is drawn. Null: it has no place on either side. */
  rect: Rect | null;
  opacity: Share;
  /** The share of the change that has passed. */
  share: Share;
}
function changeShare(change: LayoutChange, nowBars: MotionBars): Share {
  const length = change.reducedMotion ? REDUCED_FADE_BEATS : Math.max(change.lengthBeats ?? SIZE_REFLOW_BEATS, SIZE_REFLOW_BEATS);
  return clamp01(beatsOfBars(nowBars - change.startBars) / length);
}
const mix = (a: number, b: number, way: number): number => a + (b - a) * way;

/**
 * One part across a change of layout (R05). It keeps one identity and travels
 * to its new place by `swell`. A part with no place in the new layout fades
 * out in the first half of the move, where it stood; a part that is new fades
 * in during the second half, where it will stand. Reduced motion: a 1-beat
 * fade and nothing travels: the part fades out where it was in the first
 * half and in at its new place in the second.
 */
export function layoutChange(from: Rect | null, to: Rect | null, change: LayoutChange, nowBars: MotionBars): PartInChange {
  const share = changeShare(change, nowBars);
  const out = 1 - clamp01(share * 2);
  const into = clamp01(share * 2 - 1);
  if (!from && !to) return { rect: null, opacity: 0, share };
  if (!to) return { rect: from, opacity: out, share };
  if (!from) return { rect: to, opacity: into, share };
  if (change.reducedMotion) {
    const same = from.x === to.x && from.y === to.y && from.width === to.width && from.height === to.height;
    if (same) return { rect: to, opacity: 1, share };
    return share < 0.5 ? { rect: from, opacity: out, share } : { rect: to, opacity: into, share };
  }
  const way = swell(share);
  return {
    rect: { x: mix(from.x, to.x, way), y: mix(from.y, to.y, way), width: mix(from.width, to.width, way), height: mix(from.height, to.height, way) },
    opacity: 1,
    share,
  };
}

/**
 * The camera across a change of layout (12.12): every rest value (height,
 * distance, focal length, horizon row, axis column) eases together by
 * `swell`. Reduced motion: the camera does not travel; it stands at the old
 * values for the first half of the fade and at the new for the second.
 */
export function cameraAcrossLayouts<T extends Record<string, number>>(from: T, to: T, change: LayoutChange, nowBars: MotionBars): T {
  const share = changeShare(change, nowBars);
  if (change.reducedMotion) return share < 0.5 ? from : to;
  const way = swell(share);
  const at: Record<string, number> = {};
  for (const key of Object.keys(to)) at[key] = mix(from[key] ?? to[key], to[key], way);
  return at as T;
}
/** Reduced motion only: the cross-fade from the old layout's picture to the new, 0 to 1 over 1 beat. */
export function layoutFade(change: LayoutChange, nowBars: MotionBars): Share {
  return changeShare(change, nowBars);
}

// ------------------------------------------------------- the camera as drawn

/** The parts of the staged camera the drift moves (src/core/frame.ts, WorldCamera). */
export interface DriftCamera { position: readonly [number, number, number]; yawDeg: number; pitchDeg: number }
const RADIANS = Math.PI / 180;
/** The half of a fade, where a reduced-motion change hands over (9.2). */
const HALF = 0.5;

/** Breathing and answering on the staged camera: sideways along the stage's x and in height, millimetres. */
export function cameraWithDrift<T extends DriftCamera>(camera: T, drift: Breath): T {
  if (drift.sideMm === 0 && drift.heightMm === 0) return camera;
  const [x, y, z] = camera.position;
  return { ...camera, position: [x + drift.sideMm / MM_PER_M, y + drift.heightMm / MM_PER_M, z] as const };
}

/**
 * A turned view on the staged camera (12.9): the camera goes along the level
 * arc about the stage's upright axis (the hero's), then rises or sinks on the
 * arc about the foot of that axis, never under `camera.turn.minHeightM`, and
 * the view turns with it so that it stays on the hero. Under reduced motion
 * the turned view holds until the half of its fade and is the rest view from
 * there, as the camera of a reduced move does (9.2).
 */
export function cameraTurned<T extends DriftCamera>(camera: T, view: ViewTurn): T {
  if ((view.yawDegrees === 0 && view.pitchDegrees === 0) || view.fadeToRest >= HALF) return camera;
  const [x, y, z] = camera.position;
  const yaw = view.yawDegrees * RADIANS;
  const acrossX = x * Math.cos(yaw) + z * Math.sin(yaw);
  const acrossZ = -x * Math.sin(yaw) + z * Math.cos(yaw);
  const reach = Math.hypot(acrossX, acrossZ);
  const far = Math.hypot(reach, y);
  const rise = Math.atan2(y, reach) + view.pitchDegrees * RADIANS;
  const height = Math.max(cameraNumber('turn', 'minHeightM'), far * Math.sin(rise));
  const out = reach === 0 ? 1 : Math.sqrt(Math.max(0, far * far - height * height)) / reach;
  return { ...camera, position: [acrossX * out, height, acrossZ * out] as const, yawDeg: camera.yawDeg + view.yawDegrees, pitchDeg: camera.pitchDeg + view.pitchDegrees };
}
