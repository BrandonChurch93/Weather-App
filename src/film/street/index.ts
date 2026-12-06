// The street, as the kit's named fallback tells it: the phone alone against
// the still plate. One pure function, `streetFrame(frame)`: frame in, what the
// street shows out. No timer, no chance.
//
//   street:open    the plate, the phone dark, held by nothing, keeping the walk's movement
//   street:drops   the first drops land on its glass, on the frame of the cue
//   street:rain    the rain is steady on the glass and the plate's light slides on the wet phone
//   street:pocket  the phone begins to rise toward the eye
//   home:phone     (the cut) one step nearer; through bar 5 its screen lights
//   return:hand    the phone sinks out of the frame; the sun breaks on the plate and the whole bow comes up in its sky
//   return:bow     the phone is down, the bow stands; the plate's push goes on through the ring-out

import { CUTLIST, barBeatAt, cueFrame, partAt, shotAt } from '../timeline';
import { APP_FRAMES, FILM_GATE_HEIGHT_MM, FILM_PAGE, PHONE_BODY_MARGIN, PHONE_PANE_HEIGHT_M } from '../settings';
import { rainShare, rainShares } from './air';
import { BOW, DROPS, GROUND_RINGS, POOLS, SCREEN_LIGHT, SHEEN, STREET, SUNBREAK } from './settings';

export { airAt, airCount, rainShare, rainShares, streetHeadingDeg, streetLean, streetSlots, type StreetStreak } from './air';

export interface StreetRect {
  x: number;
  y: number;
  width: number;
  height: number;
}

/** A drop on the glass, in shares of the pane: where it is, how big, and how far its ring has spread (1: gone). */
export interface StreetDrop {
  n: number;
  landedOn: number;
  x: number;
  y: number;
  r: number;
  ring: number;
}

/** A drop landing on the wet ground, in shares of the plate: where it is, its radius across, how flat it lies, how far through its life it is (1: gone). On stone it is a splash; the rings are in the pools. */
export interface StreetRing {
  n: number;
  landedOn: number;
  x: number;
  y: number;
  r: number;
  flat: number;
  spread: number;
}

/**
 * A ring in the standing water. The pools are read from the plate's pixels where it is drawn, so the place is a share
 * of the way through the pools' pixels (`pick`, 0 to 1); `size` is its widest radius against POOLS.radius (0.6 to 1.4).
 */
export interface StreetPoolRing {
  n: number;
  landedOn: number;
  pick: number;
  size: number;
  spread: number;
}

export interface StreetFrame {
  name: 'street';
  /** The fallback of kit/spec/FILM.md: no generated video, no walker, no hand. */
  fallback: true;
  /** The street cue or the part this frame stands in. */
  cue: string;
  /** The kept still, how far its slow push has gone (1: as made), and how soft it is behind the phone: `softness` 0 (sharp) to 1, `soft` where it is over 0. */
  plate: { file: string; scale: number; soft: boolean; softness: number };
  /** The phone of Part 1, dark: its body and glass in film px. Null where a later shot places the phone itself, or it is down. */
  phone: { body: StreetRect; pane: StreetRect } | null;
  /** The walk's movement on this frame, film px (up is negative). Later shots add it to their own phone. */
  walk: number;
  drops: StreetDrop[];
  /** Where drops land on the wet ground of the plate: a splash on stone. */
  rings: StreetRing[];
  /** The rings where drops land in the plate's standing water. */
  poolRings: StreetPoolRing[];
  /** The rain in the air: the frame its streaks are worked from (`airAt`), and the share of the steady rain born on it (`rainShare`). */
  air: { frame: number; share: number };
  /** The plate's light sliding on the wet glass: where the band's centre is across the pane (-0.5 to 1.5), or null. */
  sheen: number | null;
  /** The screen lighting through bar 5, 0 to 1. */
  screenLight: number;
  /** The sunbreak on the plate, 0 to 1 (SUNBREAK): 0 until the return, whole from `return:bow`. */
  sun: number;
  /**
   * The bow over the plate, or null before it. The whole arc comes up together: `light` is its brightness, 0 to 1,
   * the sunbreak times the bow's own rise (`thinned`: how far that rise has gone, 0 to 1).
   */
  bow: { light: number; thinned: number } | null;
  /** The stand-ins on this frame, by name. */
  standIns: string[];
  /** The words on the frame that name them. */
  label: string;
  /** How far through its stretch of the film the street is, 0 to 1. */
  share: number;
}

const STREET_CUES = ['street:open', 'street:drops', 'street:rain', 'street:pocket'] as const;
const BAR_FRAMES = CUTLIST.tail.from_frame / CUTLIST.totals.bars;
const BEAT_FRAMES = BAR_FRAMES / 4;
const clamp01 = (t: number) => Math.min(1, Math.max(0, t));
const share = (frame: number, a: number, b: number) => clamp01((frame - a) / (b - a));
const ease = (t: number) => t * t * (3 - 2 * t);
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

/** A number from 0 up to 1 made from two whole numbers, the same every time (no chance in the film). */
export function spread(n: number, salt: number): number {
  let h = (Math.imul(n + 1, 0x9e3779b1) ^ Math.imul(salt + 7, 0x85ebca6b)) >>> 0;
  h = Math.imul(h ^ (h >>> 15), 0x2c1b3c6d) >>> 0;
  h = Math.imul(h ^ (h >>> 12), 0x297a2d39) >>> 0;
  return ((h ^ (h >>> 15)) >>> 0) / 4294967296;
}

/** The beats gone since frame 0, read from the cut list's bars; past the last bar it runs on at the mean beat. */
function beatsAt(frame: number): number {
  const bars = barBeatAt(frame).bars;
  return bars === null ? CUTLIST.totals.bars * 4 + (frame - CUTLIST.tail.from_frame) / BEAT_FRAMES : bars * 4;
}

/** The walk's movement, film px: a rise and fall on every beat, eased to rest over the bar of `STREET.walkRestsOverBarOf`. */
export function walkAt(frame: number): number {
  const rest = cueFrame(STREET.walkRestsOverBarOf);
  if (frame >= rest + BAR_FRAMES) return 0;
  const strength = 1 - ease(share(frame, rest, rest + BAR_FRAMES));
  const beat = beatsAt(frame);
  return -STREET.walkShare * FILM_PAGE.height * strength * 0.5 * (1 - Math.cos(2 * Math.PI * beat));
}

/** The frame each drop lands on, in order: `DROPS.onTheCue` on the cue's own frame, then one by one. */
export function dropLandings(): number[] {
  const first = cueFrame('street:drops');
  const steady = cueFrame('street:rain');
  const end = cueFrame('home:phone');
  const landings: number[] = [];
  for (let n = 0; n < DROPS.onTheCue; n += 1) landings.push(first);
  for (let at = first + DROPS.everyBeatsAtFirst * BEAT_FRAMES; at < steady; at += DROPS.everyBeatsAtFirst * BEAT_FRAMES) landings.push(Math.round(at));
  for (let at = steady; at < end; at += DROPS.everyBeatsSteady * BEAT_FRAMES) landings.push(Math.round(at));
  return landings;
}

const LANDINGS = dropLandings();

function dropsAt(frame: number): StreetDrop[] {
  const steady = cueFrame('street:rain');
  const drops: StreetDrop[] = [];
  LANDINGS.forEach((landedOn, n) => {
    if (landedOn > frame) return;
    const slid = (Math.max(0, frame - Math.max(landedOn, steady)) / BEAT_FRAMES) * DROPS.slidePerBeat * (0.5 + spread(n, 3));
    const y = 0.06 + 0.86 * spread(n, 2) + slid;
    if (y > 1) return;
    drops.push({
      n,
      landedOn,
      x: 0.08 + 0.84 * spread(n, 1),
      y,
      r: lerp(DROPS.radius[0], DROPS.radius[1], spread(n, 4)),
      ring: clamp01((frame - landedOn) / DROPS.ringFrames),
    });
  });
  return drops;
}

/** The sunbreak on the plate, 0 to 1: it comes while the phone is lowered (SUNBREAK), and stays. */
export function sunAt(frame: number): number {
  return ease(share(frame, cueFrame(SUNBREAK.fromCue), cueFrame(SUNBREAK.toCue)));
}

/** How far the rain has thinned, 0 (steady) to 1 (the least it comes to, on the last frame): read from the one share (`rainShare`). */
export function thinnedAt(frame: number): number {
  return Math.min(Math.max((1 - rainShare(frame)) / (1 - rainShares().last), 0), 1);
}

/**
 * The bow's light: the sunbreak times the bow's own rise, from `BOW.inFullRain` of its most on `BOW.wholeFromCue`
 * to its most on `BOW.wholeOnCue`. Its two cues are its own: the rain's course does not move it. `thinned` is how
 * far that rise has gone, 0 to 1.
 */
export function bowAt(frame: number): { light: number; thinned: number } {
  const thinned = ease(share(frame, cueFrame(BOW.wholeFromCue), cueFrame(BOW.wholeOnCue)));
  return { light: sunAt(frame) * lerp(BOW.inFullRain, 1, thinned), thinned };
}

const PLACE_FRAMES = BEAT_FRAMES / GROUND_RINGS.placesPerBeat;
const RING_LIFE_FRAMES = GROUND_RINGS.lifeBeats * BEAT_FRAMES;

/** The rings alive on a frame: every place whose drop has landed within a ring's life, if the place holds one. */
export function ringsAt(frame: number): StreetRing[] {
  const rings: StreetRing[] = [];
  const g = GROUND_RINGS.ground;
  const first = Math.max(0, Math.ceil((frame - RING_LIFE_FRAMES) / PLACE_FRAMES));
  for (let n = first; n * PLACE_FRAMES <= frame; n += 1) {
    const landedOn = Math.round(n * PLACE_FRAMES);
    if (landedOn > frame || frame - landedOn >= RING_LIFE_FRAMES) continue;
    if (spread(n, 21) >= rainShare(landedOn)) continue;
    const near = spread(n, 23);
    rings.push({
      n,
      landedOn,
      x: lerp(g.left, g.right, spread(n, 22)),
      y: lerp(g.top, g.bottom, near),
      r: lerp(GROUND_RINGS.radius[0], GROUND_RINGS.radius[1], near) * (0.6 + 0.8 * spread(n, 24)),
      flat: lerp(GROUND_RINGS.flat[0], GROUND_RINGS.flat[1], near),
      spread: (frame - landedOn) / RING_LIFE_FRAMES,
    });
  }
  return rings;
}

const POOL_PLACE_FRAMES = BEAT_FRAMES / POOLS.placesPerBeat;

/** The rings alive in the standing water on a frame: the same rain, the same life and the same thinning as the ground's places. */
export function poolRingsAt(frame: number): StreetPoolRing[] {
  const rings: StreetPoolRing[] = [];
  const first = Math.max(0, Math.ceil((frame - RING_LIFE_FRAMES) / POOL_PLACE_FRAMES));
  for (let n = first; n * POOL_PLACE_FRAMES <= frame; n += 1) {
    const landedOn = Math.round(n * POOL_PLACE_FRAMES);
    if (landedOn > frame || frame - landedOn >= RING_LIFE_FRAMES) continue;
    if (spread(n, 31) >= rainShare(landedOn)) continue;
    rings.push({ n, landedOn, pick: spread(n, 32), size: 0.6 + 0.8 * spread(n, 33), spread: (frame - landedOn) / RING_LIFE_FRAMES });
  }
  return rings;
}

/** The phone of Part 1: its glass in film px, seen through the street's lens. */
function streetPhone(frame: number): { body: StreetRect; pane: StreetRect } {
  const rise = ease(share(frame, cueFrame('street:pocket'), cueFrame('home:phone')));
  const distance = lerp(STREET.distanceM, STREET.rise.toDistanceM, rise);
  const seenM = (distance * FILM_GATE_HEIGHT_MM) / STREET.lensMm;
  const height = (FILM_PAGE.height * PHONE_PANE_HEIGHT_M) / seenM;
  const width = (height * APP_FRAMES.iphone.width) / APP_FRAMES.iphone.height;
  const pane = {
    x: lerp(STREET.centre.x, STREET.rise.toCentre.x, rise) * FILM_PAGE.width - width / 2,
    y: lerp(STREET.centre.y, STREET.rise.toCentre.y, rise) * FILM_PAGE.height - height / 2 + walkAt(frame),
    width,
    height,
  };
  const m = height * PHONE_BODY_MARGIN;
  return { pane, body: { x: pane.x - m, y: pane.y - m, width: width + 2 * m, height: height + 2 * m } };
}

/**
 * What the street shows on a film frame. It is seen in the part `street`, soft behind the phone from
 * `home:phone` to `sizes:phone`, and again from `closeups:iphone` to the last frame.
 */
export function streetFrame(frame: number, soft: boolean | number = false): StreetFrame {
  const softness = typeof soft === 'number' ? Math.min(Math.max(soft, 0), 1) : soft ? 1 : 0;
  const inStreet = frame < cueFrame('home:phone');
  const early = frame < cueFrame('sizes:phone');
  const from = early ? 0 : cueFrame('closeups:iphone');
  const to = early ? cueFrame('sizes:phone') : shotAt(frame).to_frame;
  let cue: string = partAt(frame).id;
  if (inStreet) for (const id of STREET_CUES) if (cueFrame(id) <= frame) cue = id;

  // The push starts again where the street comes back, so the last look at it opens as the first did.
  const pushedBars = (frame - from) / BAR_FRAMES;
  const raining = inStreet && frame >= cueFrame('street:rain');
  const bars = barBeatAt(frame).bars ?? 0;
  const sun = sunAt(frame);
  const bow = frame >= cueFrame(BOW.fromCue) ? bowAt(frame) : null;
  const screenLight = inStreet ? 0 : early ? ease(share(frame, cueFrame(SCREEN_LIGHT.fromCue), cueFrame(SCREEN_LIGHT.toCue))) : 1;
  const drops = inStreet ? dropsAt(frame) : [];
  const rings = ringsAt(frame);
  const poolRings = poolRingsAt(frame);

  const standIns = ['phone solid'];
  if (drops.length > 0) standIns.push('drops');
  if (rings.length > 0) standIns.push('ground rings');
  if (rainShare(frame) > 0) standIns.push('rain in the air');
  if (raining) standIns.push('light on the wet glass');
  if (!inStreet && early && screenLight < 1) standIns.push('screen light');
  if (bow) standIns.push('bow arcs');
  if (frame >= cueFrame(SUNBREAK.toCue)) standIns.shift();

  return {
    name: 'street',
    fallback: true,
    cue,
    plate: { file: STREET.plate, scale: 1 + STREET.platePushPerBar * pushedBars, soft: softness > 0, softness },
    phone: inStreet ? streetPhone(frame) : null,
    walk: walkAt(frame),
    drops,
    rings,
    poolRings,
    air: { frame, share: rainShare(frame) },
    sheen: raining ? ((bars / SHEEN.everyBars) % 1) * 2 - 0.5 : null,
    screenLight,
    sun,
    bow,
    standIns,
    label: `Stand-ins: ${standIns.join(', ')}`,
    share: share(frame, from, to - 1),
  };
}
