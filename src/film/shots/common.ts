// What a shot says about one frame (the lead's D29): the app's address, the
// camera's move and the film's own layer. Every function here is pure: a
// frame number in, a state out. Nothing reads a timer.

import type { StreetFrame } from '../street';
import { CUTLIST, cueFrame } from '../timeline';
import { STAGE, APP_FRAMES, BODIES_SHOWN, FILM_GATE_HEIGHT_MM, FILM_PAGE, PHONE_BODY_MARGIN, PHONE_FRAMING, PHONE_PANE_HEIGHT_M, DRIFT_PER_BAR, type AppFrameName } from '../settings';

/** Film px on the page of 1920 by 1080. */
export interface Rect {
  x: number;
  y: number;
  width: number;
  height: number;
}

export type CameraMove = 'follow' | 'rise' | 'hold' | 'drift' | 'push' | 'widen' | 'dive' | 'close' | 'pull back' | 'narrow' | 'pull out' | 'lower';

export interface FilmCamera {
  move: CameraMove;
  /** In 35 mm terms; null where the pane is the frame and there is no film lens. */
  lensMm: number | null;
  /** From the subject, in metres; null where the pane is the frame. */
  distanceM: number | null;
  /** How far through its move the camera is, 0 to 1. */
  share: number;
  /** Where the app's frame stands on the film frame; it is larger than the frame in a close-up. Null when the app is not in the picture. */
  pane: Rect | null;
}

export type { StreetFrame } from '../street';

/**
 * A pane of the desk other than the monitor: the app's own frame at its own size for that film frame.
 * It is recorded in its own pass and laid into `rect` by frame number (the lead's ruling 2, Dec 5, 2026);
 * until its pass exists it is a labelled box.
 */
export interface FilmPane {
  name: 'ipad' | 'iphone';
  rect: Rect;
  /** The address the app is drawn at in the pane's own pass: the monitor's, at the pane's own size. */
  address: string;
  size: { width: number; height: number };
}

export interface FilmLayer {
  street: StreetFrame | null;
  /** The dark room of the desk. */
  room: boolean;
  /** The phone's box and its screen. `app`: the app's own frame is its screen. */
  phone: { body: Rect; pane: Rect; screen: 'asleep' | 'home' | 'app'; wake: number } | null;
  /**
   * The home screen's one icon in colour. Its label is `app.shortName`. `cover` (1 when not given): how much of it
   * shows; after the swell it lies whole over the app's first frames and clears, so the app comes up under it.
   */
  icon: { rect: Rect; labelKey: 'app.shortName'; glint: number; swell: number; press: number; cover?: number; cloudBreath?: number } | null;
  /** The slow sheen on the home screen's dark icons: which icon it is on (counted along the rows) and how far across. */
  sheen: { icon: number; share: number } | null;
  /** The violet glow behind the desk's monitor, 1 at its middle strength. */
  glow: number | null;
  /** The desk's surface, carried by the camera. */
  surface: Rect | null;
  /** The desk's own objects: the monitor's stand, each screen's light on the desk, the room lit by lightning (0 to 1). */
  /** `scale`: the desk's size on the frame against the desk at rest. `feet`: the small feet under the iPad and the phone. */
  desk: { stand: Rect[]; feet: Rect[]; pools: { rect: Rect; colour: string }[]; flash: number; scale: number } | null;
  /** The frosted stage round the pane that changes size, and the pane's corner in film px. */
  /** `line`: the share of the pane's line of light that is shown, 1 when not given (0 where the pane's top and foot are outside the frame). */
  /** `fall`: the soft fall at the frame's top and foot in film px, where it is not the stage's own (STAGE.feather.end). */
  stage: { corner: number; line?: number; fall?: number } | null;
  /** The stage's frost coming over the street behind the phone, 0 to 1, where the camera goes into or comes out of its screen. */
  frost: number | null;
  /** Flat boxes for devices that carry no app yet. */
  devices: FilmPane[];
  /**
   * Stand-in boxes for the film's own bodies: the walker (shoulders, head), the hand behind the phone, the thumb as a
   * point over the pane. `opacity` fades them where the camera goes into or comes out of the phone's screen.
   */
  bodies: {
    walker: Rect[];
    hand: Rect[];
    /**
     * `x`, `y`: where the film puts it. `rest`, `reach` and `on`: its place at rest, how far it has gone to the part of
     * the app it touches (0 to 1) and that part's mark (`data-touch`); with the mark on the page the film page carries
     * the thumb to the mark itself, so it rides the ring's own point of light.
     */
    thumb: { x: number; y: number; radius: number; rest: { x: number; y: number }; reach: number; on: 'ring' | 'now' | null } | null;
    opacity: number;
  } | null;
  /** The thumb, as the cue sheet names its touches. */
  touch: { kind: string; share: number; /** The press of a carried touch, 0 on its first frame to 1 pressed (TOUCH_RING). */ press?: number } | null;
  /** The real-data line: its words and its strength, 0 to 1. Null on every frame that does not show it. */
  line: { textKey: 'film.realDataLine'; text: string; opacity: number } | null;
  /** The names of the stand-ins in this frame. */
  standIns: string[];
}

export interface ShotState {
  frame: number;
  part: string;
  shot: number;
  /** The app's address for this frame, or null when the app is not in the picture. */
  address: string | null;
  /** CSS px of the app's frame under that address. */
  appFrame: { width: number; height: number } | null;
  /** False where the film shows the world with no interface (the close-ups). */
  interface: boolean;
  /** Hours the hour ring stands ahead of now (shot 3). The touch itself is the app's; this is its name for the film. */
  hoursAhead: number;
  camera: FilmCamera;
  layer: FilmLayer;
}

export const CENTRE = { x: FILM_PAGE.width / 2, y: FILM_PAGE.height / 2 } as const;
export const WHOLE_FRAME: Rect = { x: 0, y: 0, width: FILM_PAGE.width, height: FILM_PAGE.height };

/** Frames in a bar and in a beat, from the cut list's own bars (the ring-out left out). */
export const BAR_FRAMES = CUTLIST.tail.from_frame / CUTLIST.totals.bars;
export const BEAT_FRAMES = BAR_FRAMES / 4;

export const clamp01 = (t: number) => Math.min(1, Math.max(0, t));
/** How far `frame` is from frame `a` to frame `b`, 0 to 1. */
export const share = (frame: number, a: number, b: number) => clamp01((frame - a) / (b - a));
/** The film's stand-in for the motion curve `swell`: slow, fast, slow. The motion unit's own curve takes this name's place. */
export const swell = (t: number) => {
  const u = clamp01(t);
  return u * u * (3 - 2 * u);
};
export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

/** The frame of a place in the bars, such as `43.3`. */
export function beatFrame(at: string): number {
  for (const bar of CUTLIST.bars) {
    const cell = bar.cells.find((c) => c.at === at);
    if (cell) return cell.frame;
  }
  throw new Error(`cut/CUTLIST.json has no place ${at} in its bars.`);
}

/** The slow push: 1% a bar from `fromFrame`. */
export const drift = (frame: number, fromFrame: number) => 1 + (DRIFT_PER_BAR * Math.max(0, frame - fromFrame)) / BAR_FRAMES;

/** The phone pane's height in film px, seen through `lensMm` from `distanceM`. */
export function paneHeightAt(lensMm: number, distanceM: number): number {
  const seenM = (distanceM * FILM_GATE_HEIGHT_MM) / lensMm;
  return (FILM_PAGE.height * PHONE_PANE_HEIGHT_M) / seenM;
}

/** A rect of the given size with the share `hold` of it standing on the film point `at`. */
export function placed(width: number, height: number, hold = { x: 0.5, y: 0.5 }, at: { x: number; y: number } = CENTRE): Rect {
  return { x: at.x - hold.x * width, y: at.y - hold.y * height, width, height };
}

/** The phone's pane, `height` film px tall, centred on the frame, moved down by `down` film px. */
export function phonePane(height: number, down = 0): Rect {
  const width = (height * APP_FRAMES.iphone.width) / APP_FRAMES.iphone.height;
  const rect = placed(width, height);
  return { ...rect, y: rect.y + down };
}

export function phoneBody(pane: Rect): Rect {
  const m = pane.height * PHONE_BODY_MARGIN;
  return { x: pane.x - m, y: pane.y - m, width: pane.width + 2 * m, height: pane.height + 2 * m };
}

/** An app frame of `width` by `height` CSS px, as tall as the film frame and centred. */
export function fillsHeight(width: number, height: number): Rect {
  return placed((FILM_PAGE.height * width) / height, FILM_PAGE.height);
}

/** A framing of a page: how many times the film frame's height the page stands, and the share of its height held on the frame's middle. */
export type Framing = { readonly scale: number; readonly centreY: number };

/** A page of `width` by `height` in a framing (settings: PHONE_FRAMING): centred across, `centreY` of it on the frame's middle. */
export function framed(width: number, height: number, framing: Framing): Rect {
  const tall = FILM_PAGE.height * framing.scale;
  return placed((tall * width) / height, tall, { x: 0.5, y: framing.centreY }, CENTRE);
}

/** Between two framings: the scale by its logarithm, so the move is even to the eye. */
export function framingBetween(a: Framing, b: Framing, t: number): Framing {
  return { scale: Math.exp(lerp(Math.log(a.scale), Math.log(b.scale), t)), centreY: lerp(a.centreY, b.centreY, t) };
}

/**
 * The framing through a change of size: `u` is the widening's share (0 the phone, 0.5 the iPad, 1 the desktop). The
 * phone's page stands in `phone`; the frame eases back as the pane widens and the page is as tall as the frame from
 * the iPad on, so the pane never passes the frame's sides and meets them at the desktop as before.
 */
export function framingThroughSizes(u: number, phone: Framing): Framing {
  return framingBetween(phone, PHONE_FRAMING.whole, swell(clamp01(u * 2)));
}

/** The fall at the frame's top and foot through a change of size, film px (settings: STAGE.feather.steps). */
export function stepFall(step: keyof typeof STAGE.feather.steps, frame: number): number {
  const [cue, from, to] = STAGE.feather.steps[step];
  const at = cueFrame(cue);
  const ramp = STAGE.feather.stepRamp;
  return STAGE.feather.endInStep * swell(share(frame, at + from - ramp, at + from)) * (1 - swell(share(frame, at + to, at + to + ramp)));
}

/** An address of the app: a route and its queries, in the order given. */
export function addressOf(route: string, query: Record<string, string | number | null>): string {
  const parts = Object.entries(query)
    .filter(([, value]) => value !== null)
    .map(([name, value]) => `${name}=${encodeURIComponent(String(value))}`);
  return `/${route}${parts.length > 0 ? `?${parts.join('&')}` : ''}`;
}

export const sizeOf = (name: AppFrameName) => ({ width: APP_FRAMES[name].width, height: APP_FRAMES[name].height });

/**
 * The pane between phone, iPad and desktop size: `u` 0 is the phone, 0.5 the iPad, 1 the desktop.
 * The app's frame element resizes for real: the address carries the size of that frame.
 */
export function widening(u: number): { size: string; width: number; height: number } {
  const t = clamp01(u);
  if (t === 0) return { size: 'iphone', ...sizeOf('iphone') };
  if (t === 0.5) return { size: 'ipad', ...sizeOf('ipad') };
  if (t === 1) return { size: 'desktop', ...sizeOf('desktop') };
  const [a, b, leg] = t < 0.5 ? [APP_FRAMES.iphone, APP_FRAMES.ipad, t * 2] : [APP_FRAMES.ipad, APP_FRAMES.desktop, (t - 0.5) * 2];
  const width = Math.round(lerp(a.width, b.width, leg));
  const height = Math.round(lerp(a.height, b.height, leg));
  return { size: `${width}x${height}`, width, height };
}

/**
 * A move's landing (LAB, the lead's word of Dec 18, 2026, 10:32 AM MT; look only): the way from 0 to `way` over the
 * share `s` (0 to 1), leaving at the speed `from` and the acceleration `gathering` it is handed and arriving at the
 * speed `to` with no acceleration left (speeds per whole share, the acceleration per whole share squared). A fifth
 * degree curve (https://en.wikipedia.org/wiki/Hermite_interpolation), so the speed and its change are both unbroken
 * where it takes a move over and where it hands it on.
 */
export function landing(s: number, way: number, from: number, gathering: number, to: number): number {
  const u = clamp01(s);
  const [u2, u3, u4, u5] = [u ** 2, u ** 3, u ** 4, u ** 5];
  return from * (u - 6 * u3 + 8 * u4 - 3 * u5) + gathering * (0.5 * u2 - 1.5 * u3 + 1.5 * u4 - 0.5 * u5) + to * (-4 * u3 + 7 * u4 - 3 * u5) + way * (10 * u3 - 15 * u4 + 6 * u5);
}

export function emptyLayer(): FilmLayer {
  return { street: null, room: false, phone: null, icon: null, sheen: null, glow: null, surface: null, desk: null, stage: null, frost: null, devices: [], bodies: null, touch: null, line: null, standIns: [] };
}

export function state(frame: number, part: string, shot: number, rest: Partial<Omit<ShotState, 'frame' | 'part' | 'shot' | 'camera' | 'layer'>> & { camera: FilmCamera; layer: FilmLayer }): ShotState {
  const made: ShotState = { frame, part, shot, address: null, appFrame: null, interface: true, hoursAhead: 0, ...rest };
  // FILM's fallback has no walker, no hand and no thumb (D256 b): with the switch off no frame's state holds them.
  return BODIES_SHOWN ? made : withoutBodies(made);
}

/** The names of the bodies' stand-ins in a frame's state. */
export const BODY_STAND_INS: readonly string[] = ['walker box', 'hand box', 'thumb point'];

/** The same state with no walker, no hand and no thumb, and none of their names. */
export function withoutBodies(made: ShotState): ShotState {
  return { ...made, layer: { ...made.layer, bodies: null, standIns: made.layer.standIns.filter((name) => !BODY_STAND_INS.includes(name)) } };
}

/** The last cue of `ids` on or before `frame`. */
export function lastCue(frame: number, ids: readonly string[]): string {
  let found = ids[0];
  for (const id of ids) if (cueFrame(id) <= frame) found = id;
  return found;
}

/** What of the app inside the film is a stand-in: no longer its screens (they are the app's own, from join 19 on), only what its own info names. */
export const APP_STAND_IN = 'the app\'s own stand-ins (named in its info)';
