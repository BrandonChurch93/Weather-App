// 4a. Dragging the hours (kit/spec/MOTION.md, 9.5), hover and pressed (9.6)
// and scroll (9.7). Each is a pure function of what it is handed.

import { loadConfig } from '../core/config';
import type { MotionBars } from '../core/time';
import { barsOfBeats, beatsOfBars, clamp01, type Beats, type Share } from './clock';
import { settle, spring } from './ease';
import {
  HOVER_BEATS, HOVER_RIM, HOVER_RISE, PRESSED_SINK, PRESS_RING_BEATS, RELEASE_BEATS, SCROLL_BACK_BEATS, SCROLL_PAST_EDGE,
  HALF_TURN_DEG, LARGE_ID_END, SCROLL_SCENE_SHARE, SCROLL_STOP_BEATS, SKY_HOURS_PER_BEAT, SMALL_ID_END, UNTOUCHED_IDS, UNTOUCHED_ID_START, VAPOUR_HOURS_PER_BEAT,
} from './settings';

// ------------------------------------------------------------------ the hours

/** Hours are counted on one line: the time now, the last hour the ring carries, and where the finger points. */
export interface HoursDragInput { nowHour: number; lastHour: number; fingerHour: number }
/** The time shown follows the finger one for one, never into the past and never beyond the last hour. */
export function hoursShown(input: HoursDragInput): number {
  return Math.min(Math.max(input.fingerHour, input.nowHour), input.lastHour);
}
/** The sky's hour after `beatsPassed`: toward the time shown, never faster than 4 hours per beat. */
export function skyHourToward(skyHour: number, shownHour: number, beatsPassed: Beats): number {
  const reach = SKY_HOURS_PER_BEAT * Math.max(beatsPassed, 0);
  const gap = shownHour - skyHour;
  return Math.abs(gap) <= reach ? shownHour : skyHour + Math.sign(gap) * reach;
}
/** Beats the sky takes to catch up (12 hours behind takes 3 beats). */
export function skyCatchUpBeats(skyHour: number, shownHour: number): Beats {
  return Math.abs(shownHour - skyHour) / SKY_HOURS_PER_BEAT;
}
export interface HoursRelease { fromHour: number; toHour: number; startBars: MotionBars; endBars: MotionBars }
/** Letting go: the point settles on the nearest whole hour, or on the time now when that is nearer, with `spring`, landing on the next beat. */
export function hoursRelease(shownHour: number, nowHour: number, lastHour: number, letGoAtBars: MotionBars): HoursRelease {
  const wholeHour = Math.min(Math.max(Math.round(shownHour), Math.ceil(nowHour)), Math.floor(lastHour));
  const toHour = Math.abs(shownHour - nowHour) < Math.abs(shownHour - wholeHour) || wholeHour < nowHour ? nowHour : wholeHour;
  return { fromHour: shownHour, toHour, startBars: letGoAtBars, endBars: barsOfBeats(Math.floor(beatsOfBars(letGoAtBars)) + 1) };
}
export function hoursAfterRelease(release: HoursRelease, nowBars: MotionBars): number {
  const length = release.endBars - release.startBars;
  const share = length <= 0 ? 1 : clamp01((nowBars - release.startBars) / length);
  return release.fromHour + (release.toHour - release.fromHour) * spring(share);
}
/** The way back to now: `motion.hourHoldBars` bars after the last touch. */
export function hoursReturnDue(lastTouchBars: MotionBars, nowBars: MotionBars): boolean {
  return nowBars - lastTouchBars >= loadConfig().motion.hourHoldBars;
}
/** While the finger moves faster than 2 hours per beat the sculpture stays as vapour. */
export function staysVapour(hoursPerBeat: number): boolean {
  return Math.abs(hoursPerBeat) > VAPOUR_HOURS_PER_BEAT;
}

// ----------------------------------------------------------- hover and pressed

export type TouchScale = 'large' | 'medium' | 'small';
export interface TouchInput {
  scale: TouchScale;
  /** The bar hover began, from the state the app sets. Null: not hovered. */
  hoverSinceBars: MotionBars | null;
  /** The bar the press began. Null: not pressed. */
  pressedSinceBars: MotionBars | null;
  /** The bar the touch was let go. Null: not let go. */
  releasedAtBars: MotionBars | null;
  /** What the object stood at when it was let go. Left out: the full hover. */
  releasedFrom?: { rise: number; rimBrightness: number };
}
export interface TouchState {
  /** Rise as a share of the object's height: up is more than 0, sunk is less. The object moves as a rigid whole. */
  rise: number;
  /** The rim's brightness as a multiple of rest: 1 at rest. */
  rimBrightness: number;
  /** The ring of light spreading from the point touched, 0 to 1 over its beat. Null: none. */
  ringOfLight: Share | null;
}
const REST: TouchState = { rise: 0, rimBrightness: 1, ringOfLight: null };

/**
 * 9.6. Hover, in half a beat: a medium object rises 3% of its height and its
 * rim brightens 15%; small things brighten only. Pressed, within one frame:
 * the object sinks 2% and a ring of light spreads for 1 beat. Release: back
 * to rest in 1 beat with `spring`. Nothing here touches the object's place in
 * its loop.
 */
export function touchState(input: TouchInput, nowBars: MotionBars): TouchState {
  const rises = input.scale === 'medium';
  if (input.releasedAtBars !== null && input.pressedSinceBars === null && input.hoverSinceBars === null) {
    const since = beatsOfBars(nowBars - input.releasedAtBars);
    if (since < 0 || since >= RELEASE_BEATS) return REST;
    const from = input.releasedFrom ?? { rise: rises ? HOVER_RISE : 0, rimBrightness: 1 + HOVER_RIM };
    const left = 1 - spring(since / RELEASE_BEATS);
    return { rise: from.rise * left, rimBrightness: 1 + (from.rimBrightness - 1) * left, ringOfLight: null };
  }
  const hover = input.hoverSinceBars === null ? 0 : settle(beatsOfBars(nowBars - input.hoverSinceBars) / HOVER_BEATS);
  let rise = rises ? HOVER_RISE * hover : 0;
  let ringOfLight: Share | null = null;
  if (input.pressedSinceBars !== null && nowBars >= input.pressedSinceBars) {
    rise -= PRESSED_SINK;
    const since = beatsOfBars(nowBars - input.pressedSinceBars);
    ringOfLight = since < PRESS_RING_BEATS ? since / PRESS_RING_BEATS : null;
  }
  return { rise, rimBrightness: 1 + HOVER_RIM * hover, ringOfLight };
}

// ---------------------------------------------------------------------- scroll

export interface ScrollState { panel: number; scene: number }
/** Panels follow the finger one for one; the scene behind moves as one rigid whole at 30% of that. Reduced motion: the scene does not move. */
export function scrollUnderFinger(fingerPx: number, reducedMotion = false): ScrollState {
  return { panel: fingerPx, scene: reducedMotion ? 0 : fingerPx * SCROLL_SCENE_SHARE };
}
export interface ScrollStop {
  fromPx: number;
  /** Where the glide ends: inside the range, or past an edge by no more than 5% of the range. */
  toPx: number;
  /** The edge it springs back to, or null if it stopped inside. */
  edgePx: number | null;
  startBars: MotionBars;
  lengthBeats: Beats;
  overshootPx: number;
}
/**
 * Let go: the panels glide and stop with `settle` in up to 2 beats. `settle`
 * leaves at twice its mean speed, so a glide of 2 beats covers the finger's
 * speed × 1 beat. At either end they pass the edge by no more than 5% and
 * `spring` back in 1 beat.
 */
export function scrollStop(atPx: number, speedPxPerBeat: number, minPx: number, maxPx: number, letGoAtBars: MotionBars): ScrollStop {
  const lengthBeats = speedPxPerBeat === 0 ? 0 : SCROLL_STOP_BEATS;
  const aim = atPx + (speedPxPerBeat * lengthBeats) / 2;
  const most = (maxPx - minPx) * SCROLL_PAST_EDGE;
  if (aim > maxPx) return { fromPx: atPx, toPx: Math.min(aim, maxPx + most), edgePx: maxPx, startBars: letGoAtBars, lengthBeats, overshootPx: Math.min(aim - maxPx, most) };
  if (aim < minPx) return { fromPx: atPx, toPx: Math.max(aim, minPx - most), edgePx: minPx, startBars: letGoAtBars, lengthBeats, overshootPx: Math.min(minPx - aim, most) };
  return { fromPx: atPx, toPx: aim, edgePx: null, startBars: letGoAtBars, lengthBeats, overshootPx: 0 };
}
export function scrollAfterStop(stop: ScrollStop, nowBars: MotionBars, reducedMotion = false): ScrollState {
  const since = beatsOfBars(nowBars - stop.startBars);
  let panel: number;
  if (stop.lengthBeats <= 0 || since >= stop.lengthBeats) {
    const back = stop.edgePx === null ? 1 : clamp01((since - stop.lengthBeats) / SCROLL_BACK_BEATS);
    panel = stop.edgePx === null ? stop.toPx : stop.toPx + (stop.edgePx - stop.toPx) * spring(back);
  } else {
    panel = stop.fromPx + (stop.toPx - stop.fromPx) * settle(since / stop.lengthBeats);
  }
  return scrollUnderFinger(panel, reducedMotion);
}

// ------------------------------------------------- hover, pressed and scroll on a frame

/**
 * The scale of a staged object for 9.6, by its id, where the staging says nothing: a small icon over a plate
 * brightens only (small); the screen's one large sculpture brightens only (it is dragged to turn the view, R10);
 * everything else that is the screen's own (a plate, an hour sculpture, a pillar, a dome) is medium and rises.
 */
export function touchScaleOf(id: string): TouchScale {
  if (id.endsWith(SMALL_ID_END)) return 'small';
  if (id.endsWith(LARGE_ID_END)) return 'large';
  return 'medium';
}
/** One thing touched, as the app's state holds it: the object's id or a panel's name, the times of 9.6 and the point pressed. */
export interface Touched { id: string; input: TouchInput; atPx: readonly [number, number] | null }
/** What a drawer reads on a touched object beside its pose: the rim's brightness, the ring of light and the point it spreads from (CSS px of the frame). */
export interface ObjectTouch { rise: number; rimBrightness: number; ringOfLight: Share | null; atPx: readonly [number, number] | null }
const atRest = (state: TouchState): boolean => state.rise === 0 && state.rimBrightness === 1 && state.ringOfLight === null;

/** A thing's touch at `nowBars`; null at rest. A time not yet come counts as not set. */
export function touchedAt(touched: Touched, nowBars: MotionBars): ObjectTouch | null {
  const since = (bars: MotionBars | null): MotionBars | null => (bars !== null && bars <= nowBars ? bars : null);
  const state = touchState({ ...touched.input, hoverSinceBars: since(touched.input.hoverSinceBars), pressedSinceBars: since(touched.input.pressedSinceBars), releasedAtBars: since(touched.input.releasedAtBars) }, nowBars);
  return atRest(state) ? null : { ...state, atPx: touched.atPx };
}
/** The pointer comes over a thing: its hover begins, unless it is hovered already. */
export function touchHover(touched: Touched | null, id: string, atBars: MotionBars): Touched {
  if (touched && touched.id === id && touched.input.hoverSinceBars !== null) return touched;
  return { id, atPx: touched?.id === id ? touched.atPx : null, input: { scale: touchScaleOf(id), hoverSinceBars: atBars, pressedSinceBars: touched?.id === id ? touched.input.pressedSinceBars : null, releasedAtBars: null } };
}
/** A press on a thing at a point of the frame. */
export function touchPress(touched: Touched | null, id: string, atPx: readonly [number, number], atBars: MotionBars): Touched {
  const hover = touched && touched.id === id ? touched.input.hoverSinceBars : null;
  return { id, atPx, input: { scale: touchScaleOf(id), hoverSinceBars: hover, pressedSinceBars: atBars, releasedAtBars: null } };
}
/**
 * The press is lifted: under a pointer still over it the thing goes back to its hover; else it goes to rest in 1 beat from where
 * it stood. `stillOver`: the caller says the pointer is over the thing as it lifts (a mouse pressed with no hover told before): the
 * hover then counts from the press, the latest the pointer can have come over it, so a press held half a beat lifts to the full hover.
 */
export function touchRelease(touched: Touched, atBars: MotionBars, stillOver = false): Touched {
  if (touched.input.pressedSinceBars === null) return touched;
  if (touched.input.hoverSinceBars !== null) return { ...touched, input: { ...touched.input, pressedSinceBars: null } };
  if (stillOver) return { ...touched, input: { ...touched.input, hoverSinceBars: touched.input.pressedSinceBars, pressedSinceBars: null } };
  return touchLeave(touched, atBars);
}
/** The pointer leaves, or the finger lifts: back to rest in 1 beat with `spring`, from where it stood. */
export function touchLeave(touched: Touched, atBars: MotionBars): Touched {
  const stood = touchedAt(touched, atBars);
  return { ...touched, input: { scale: touched.input.scale, hoverSinceBars: null, pressedSinceBars: null, releasedAtBars: atBars, releasedFrom: { rise: stood?.rise ?? 0, rimBrightness: stood?.rimBrightness ?? 1 } } };
}

interface Posed { id: string; at: { position: readonly [number, number, number]; scale: readonly [number, number, number] }; box: readonly [number, number, number] }
/**
 * A staged object under a touch: it rises or sinks as a rigid whole by the share of its own height, and carries
 * `touch` for its drawer (the rim, the ring of light). Its place in its loop is not touched.
 */
export function objectTouched<T extends Posed>(object: T, touch: ObjectTouch | null): T {
  if (!touch) return object;
  const [x, y, z] = object.at.position;
  const height = object.box[1] * object.at.scale[1];
  return { ...object, at: { ...object.at, position: [x, y + touch.rise * height, z] as const }, touch };
}

type Vec = readonly [number, number, number];
interface Boxed { id: string; at: { position: Vec; rotation: Vec; scale: Vec }; box: Vec }
/** The camera as a pointer needs it: the frame's own (src/core/frame.ts, `WorldCamera`). */
export interface PointerCamera { position: Vec; yawDeg: number; pitchDeg: number; focalPx: number; axisX: number; horizonY: number | null; near: number }
const RAD = Math.PI / HALF_TURN_DEG;
/** A point of stage space on the frame, CSS px, and how far in front of the camera it is; null behind the near plane. The world's own projection (src/world/index.ts, `cameraOf`). */
export function pointOnFrame(point: Vec, camera: PointerCamera, heightPx: number): { xPx: number; yPx: number; depthM: number } | null {
  const [dx, dy, dz] = [point[0] - camera.position[0], point[1] - camera.position[1], point[2] - camera.position[2]];
  const [cy, sy, cp, sp] = [Math.cos(camera.yawDeg * RAD), Math.sin(camera.yawDeg * RAD), Math.cos(camera.pitchDeg * RAD), Math.sin(camera.pitchDeg * RAD)];
  const x = dx * cy - dz * sy;
  const back = dx * sy + dz * cy;
  const y = dy * cp - back * sp;
  const depthM = -(dy * sp + back * cp);
  if (depthM <= camera.near) return null;
  return { xPx: camera.axisX + (camera.focalPx * x) / depthM, yPx: (camera.horizonY ?? heightPx / 2) - (camera.focalPx * y) / depthM, depthM };
}
/**
 * The other way: the point of stage space that is seen at a point of the frame (CSS px) and lies on the plane z = `z`. Null where the
 * line of sight does not meet that plane in front of the near plane. `pointOnFrame` of what it gives is the point handed in.
 */
export function pointOfFrame(xPx: number, yPx: number, camera: PointerCamera, heightPx: number, z: number): Vec | null {
  const [cy, sy, cp, sp] = [Math.cos(camera.yawDeg * RAD), Math.sin(camera.yawDeg * RAD), Math.cos(camera.pitchDeg * RAD), Math.sin(camera.pitchDeg * RAD)];
  // In the camera's own axes the point is (u, v, 1) times its depth; each of its stage coordinates is that depth times a fixed number.
  const u = (xPx - camera.axisX) / camera.focalPx, v = ((camera.horizonY ?? heightPx / 2) - yPx) / camera.focalPx;
  const back = -(v * sp + cp), dy = v * cp - sp;
  const perDepth: Vec = [u * cy + back * sy, dy, -u * sy + back * cy];
  if (perDepth[2] === 0) return null;
  const depthM = (z - camera.position[2]) / perDepth[2];
  if (!(depthM > camera.near)) return null;
  return [camera.position[0] + perDepth[0] * depthM, camera.position[1] + perDepth[1] * depthM, z];
}
/** The eight corners of an object's box in stage space: its size by its scale, turned about x, y and z in that order, about its centre. */
function cornersOf(object: Boxed): Vec[] {
  const [rx, ry, rz] = [object.at.rotation[0] * RAD, object.at.rotation[1] * RAD, object.at.rotation[2] * RAD];
  const corners: Vec[] = [];
  for (const i of [-0.5, 0.5]) for (const j of [-0.5, 0.5]) for (const k of [-0.5, 0.5]) {
    let [x, y, z] = [i * object.box[0] * object.at.scale[0], j * object.box[1] * object.at.scale[1], k * object.box[2] * object.at.scale[2]];
    [y, z] = [y * Math.cos(rx) - z * Math.sin(rx), y * Math.sin(rx) + z * Math.cos(rx)];
    [x, z] = [x * Math.cos(ry) + z * Math.sin(ry), -x * Math.sin(ry) + z * Math.cos(ry)];
    [x, y] = [x * Math.cos(rz) - y * Math.sin(rz), x * Math.sin(rz) + y * Math.cos(rz)];
    corners.push([object.at.position[0] + x, object.at.position[1] + y, object.at.position[2] + z]);
  }
  return corners;
}
/**
 * The staged object under a point of the frame (9.6): the one in front among those whose box, as the frame sees it,
 * holds the point; of two at one distance the smaller. The sky, the water, the falling weather and the Map's slab are
 * not such objects. Null: none.
 */
export function objectUnder(objects: readonly Boxed[], camera: PointerCamera, heightPx: number, xPx: number, yPx: number): string | null {
  let found: { id: string; depthM: number; areaPx: number } | null = null;
  for (const object of objects) {
    if (object.id.startsWith(UNTOUCHED_ID_START) || UNTOUCHED_IDS.includes(object.id) || object.box.some((side) => side <= 0)) continue;
    const centre = pointOnFrame(object.at.position, camera, heightPx);
    const seen = cornersOf(object).map((corner) => pointOnFrame(corner, camera, heightPx));
    if (!centre || seen.some((one) => one === null)) continue;
    const xs = seen.map((one) => one!.xPx);
    const ys = seen.map((one) => one!.yPx);
    const [x0, x1, y0, y1] = [Math.min(...xs), Math.max(...xs), Math.min(...ys), Math.max(...ys)];
    if (xPx < x0 || xPx > x1 || yPx < y0 || yPx > y1) continue;
    const areaPx = (x1 - x0) * (y1 - y0);
    if (!found || centre.depthM < found.depthM || (centre.depthM === found.depthM && areaPx < found.areaPx)) found = { id: object.id, depthM: centre.depthM, areaPx };
  }
  return found ? found.id : null;
}

/** The scroll as the app's state holds it: under the finger, or let go and gliding to its stop. */
export type Scroll = { under: number; minPx: number; maxPx: number } | { stop: ScrollStop } | null;
export function scrollAt(scroll: Scroll, nowBars: MotionBars, reducedMotion = false): ScrollState {
  if (scroll === null) return scrollUnderFinger(0, reducedMotion);
  return 'stop' in scroll ? scrollAfterStop(scroll.stop, nowBars, reducedMotion) : scrollUnderFinger(scroll.under, reducedMotion);
}
/** The frame shifted behind the panels (9.7): the camera stays level and does not tilt, the horizon's row moves with the scene. A view with no horizon (the Map) is not shifted. */
export function cameraScrolled<T extends { horizonY: number | null }>(camera: T, scenePx: number): T {
  return scenePx === 0 || camera.horizonY === null ? camera : { ...camera, horizonY: camera.horizonY + scenePx };
}
