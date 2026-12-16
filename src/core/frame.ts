// THE SEAM between staging and the world (the lead's ruling D16, Dec 5, 2026).
// The world draws one frame from one plain object, a `WorldFrame`. Staging
// (src/scenes/, the build team) writes it; the world (src/world/, the quality
// team) draws it. Nothing else crosses the line. Types only: no code here.
//
// Rules of the object:
// - It is plain data: numbers, strings, booleans, null, arrays and records.
//   No three.js object, no function, no class.
// - The picture is a function of it alone. The world may keep resources by
//   object id, but nothing that reaches a pixel is carried from one frame to
//   the next (kit/05-ARCHITECTURE.md, Determinism).
// - Lengths are metres, angles are degrees, places on the frame are CSS px of
//   this frame (not of a reference frame), times are as the two clocks give
//   them (src/core/time.ts).
//
// Stage space, in which the camera and every object are placed: the origin
// lies on the resting water under the hero's axis; +x is to screen right, +y
// is up, and the camera at rest stands on +z and looks along -z. The compass
// comes in by the camera's heading alone.

import type { Layout, Level } from './config';
import type { MotionBars, WorldInstantMs } from './time';

export type Vec3 = readonly [x: number, y: number, z: number];

/** A rectangle on the frame, in CSS px, from the frame's top left corner. */
export interface FrameRect {
  x: number;
  y: number;
  width: number;
  height: number;
}

/** What the frame is drawn for. */
export interface WorldFormat {
  /** The staging in use: one of the three reference layouts (kit/spec/MOTION.md 12.1). */
  layout: Layout;
  /** CSS px of the frame. */
  width: number;
  height: number;
  /** Device pixels to a CSS px, after any cap of the level. */
  pixelRatio: number;
  /** `final` in capture, else the level the device runs at. */
  tier: 'final' | Level;
  /** True in capture: the full pixel ratio and step counts, no live cap. */
  capture: boolean;
  /** The diagnostic view asked for (`standins` and the rest), or null. */
  diagnostic: string | null;
  /**
   * The change of size the frame drawn is in (kit/spec/MOTION.md 9.3, Size to size; faults 327 and 340): the layout left, the layout
   * arrived at and the place in the move by the move's own word, 0 to 1. A set of numbers kept by a layout's name is mixed between the
   * two ends by `share`, so nothing steps in the frame where `layout`, the layout of the instant, changes. Null or absent at rest and
   * in every other move: the layout's own numbers, whole. The runtime fills it (src/capture/drawn.ts).
   */
  reflow?: { from: Layout; to: Layout; share: number; /** LAB (the ring's entrance): the beats of the move done, and its whole length in beats. */ beat?: number; beats?: number; /** LAB (D1184, the fall's two lists change hands by the move's own clock): the move's own beats run and its whole length, in plain beats of motion time of the move as it truly runs (a live move lengthened to a beat is the longer), not rescaled; `whole - ran` is the motion time left; given at every share, share 0 too. */ ran?: number; whole?: number } | null;
  /**
   * True where the frame's own layout is Glance (kit/spec/SCREENS.md line 58: smaller than any phone, the showcase, the temperature
   * and the condition, nothing else; line 59: its fallback for a frame that would get Short). Now's stage then places the showcase
   * alone: no hour ring, no week row (fault 310; the lead's word of Dec 9, 2026, 4:13 AM MT). Absent or false: the layout's whole Now.
   * The page fills it.
   */
  glance?: boolean;
  /**
   * True where the frame's own layout is Short (kit/spec/SCREENS.md line 57: the text in a left column, the screen's object in
   * the rest). Such a frame is staged by the nearest of the three and laid by Short's own framing (`shortFraming` of
   * src/scenes/camera.ts); Now stands its showcase alone, no hour ring and no week row. Absent or false: the fitted framing.
   * The page fills it from the frame's own layout (src/capture/drawn.ts).
   */
  short?: boolean;
  /**
   * Where the interface's own hour ring stands on this frame (O13, D153): the middle of the circle and the radius of
   * its centre line, CSS px of the frame, from the layout's own arithmetic. The stage stands the world's ring on it.
   * Null or absent: the frame has no such word, and the stage takes the config's `camera.ring.<layout>.seen`, scaled
   * to the frame's width, as on the three reference frames. A layout with no ring (Desktop) is null.
   */
  ring?: WorldRing | null;
  /**
   * Where the interface's week row stands on this frame (O26, agreed with the frame's builder, Dec 5, 2026): the seven day columns'
   * centres, the row the platforms' middles stand on and one platform's width, from the arithmetic that places the day words, at
   * every width. Null or absent: the frame has no such word (or the layout no week row), and the stage keeps the config's pitch.
   * The page fills it; the stage does not read it yet.
   */
  week?: WorldWeek | null;
  /**
   * Where the Places screen's cells of type stand on this frame (the lead's ruling on fault 61, agreed with the frame's builder, Dec 5,
   * 2026): one box for each cell the screen draws, in the order shown, `id` the place's id. A cell off the frame has an x outside it.
   * Null or absent off Places: the stage keeps the config's row. The page fills it; the stage stands each base clear above its cell.
   */
  places?: WorldPlaces | null;
  /**
   * How far the close view has travelled (Q47), read only with `diagnostic` `closeup` in capture on Desktop: 0 is the screen's own
   * frame, 1 the close-up, and between the camera alone travels while the small bodies the close-up leaves out arrive by `form`.
   * Null or absent: 1, the close-up as it was before the share. The page fills it from the address's `closeup=`; the film hands a
   * share for each frame, and nothing keeps a state.
   */
  closeup?: number | null;
}

/** The Places cells on the frame, CSS px of the frame from its top left. */
export interface WorldPlaces {
  cells: { id: string; x: number; y: number; width: number; height: number }[];
}

/** The week row on the frame, CSS px of the frame: the columns' centres in day order, the platforms' row and one platform's width. */
export interface WorldWeek {
  xs: number[];
  y: number;
  widthPx: number;
  /** True where the row has lost its platform icons (kit/spec/SCREENS.md R03, a short phone's third step): Now's stage stands no platform and no icon over it. The page fills it. */
  bare?: boolean;
}

/** A ring on the frame, CSS px of the frame. */
export interface WorldRing {
  x: number;
  y: number;
  radiusPx: number;
}

/** The place whose sky this is. */
export interface WorldPlace {
  /** The place's id in the address, for example `denver-co`. */
  id: string;
  /** North positive. */
  latDeg: number;
  /** East positive. */
  lonDeg: number;
  /** The ground's own height in metres (kit/spec/DATA.md 5.2). */
  heightM: number;
  /** Minutes the place's clock is ahead of UTC at this instant. */
  utcOffsetMinutes: number;
}

/**
 * The camera, as `config.camera` and kit/spec/MOTION.md 12 give it. It is
 * level unless `pitchDeg` says otherwise (the Map): the horizon is put at its
 * row by shifting the frame, never by tilting (12.1).
 */
export interface WorldCamera {
  /** Where the camera stands, in stage space: at rest `[0, heightM, distanceM]`. */
  position: Vec3;
  /** The turn of the view about the vertical from the rest view, counter-clockwise seen from above. 0 looks along -z. */
  yawDeg: number;
  /** The tilt of the view down from level. 0 on every screen but the Map. */
  pitchDeg: number;
  /** The compass direction the rest view looks toward: 0 north, 90 east (12.4). It places the sun, the moon, the stars and the wind in stage space. */
  headingDeg: number;
  /** The focal length in CSS px of this frame. */
  focalPx: number;
  /** The column where the projection's axis meets the frame, CSS px of this frame. */
  axisX: number;
  /** The row of the horizon, CSS px of this frame; null where the view has none (the Map). */
  horizonY: number | null;
  /**
   * Where the view has no horizon (the Map): the row where the projection's axis meets the frame, CSS px of this frame, the
   * frame's middle row. The scene writes it so that the fold of a move to or from a view that has a horizon can glide the
   * row between the two and not hand it over in one frame (src/motion/stageMove.ts, `cameraBetween`). Absent elsewhere.
   */
  midRowY?: number;
  /** The near and far planes, metres. */
  near: number;
  far: number;
  /** The width of the softening at the horizon, CSS px of this frame (`camera.farSoftPx`). */
  farSoftPx: number;
}

export type AirValue = number | string | boolean | null;

/**
 * The air: the kind of weather and its numbers. An open record: the named
 * fields are the ones every kind has; a kind may carry more under its own
 * names. A number that is absent is null, never a made-up zero.
 */
export interface WorldAir {
  /** One of the 25 kinds (`kinds` in the config). */
  kind: string;
  /** The direction the wind comes from, compass degrees. */
  windFromDeg: number | null;
  windMph: number | null;
  gustMph: number | null;
  /** Rain rate in mm per hour. */
  rateMmH: number | null;
  /** The word of snow's strength (`kinds.<kind>.snowWord`), for the kinds that carry one. */
  snowWord: string | null;
  /** Sky cover, percent. */
  cloudCoverPct: number | null;
  /** Visibility in metres. */
  visibilityM: number | null;
  /** Air temperature in degrees Fahrenheit. */
  temperatureF: number | null;
  /** Relative humidity, percent. */
  humidityPct: number | null;
  [name: string]: AirValue;
}

export type ObjectValue = number | string | boolean | null | readonly number[];

/** Where an object stands. */
export interface WorldPose {
  /** The centre of the object's box, in stage space, metres. */
  position: Vec3;
  /** Turns about x, y and z, degrees, applied in that order. */
  rotation: Vec3;
  /** The object's scale along x, y and z. 1 is its true size. */
  scale: Vec3;
}

/** How much of an object is here while it arrives or leaves in a move (kit/spec/MOTION.md 9.1, 9.2). Absent: the object is whole. */
export interface WorldArrival {
  /** `form` arriving, `unform` leaving, `cloud` one object changing under vapour (kind to kind), `fade` under reduced motion. */
  way: 'form' | 'unform' | 'cloud' | 'fade';
  /** The share of its way done, 0 to 1. */
  share: number;
  /** How far the vapour stands in the object's outline, 0 to 1. */
  vapour: number;
  /** How far the glass is clear, from its core outward, 0 to 1. */
  glass: number;
  /** 1 but in a fade. */
  opacity: number;
  /** Whether the object's own weather is being born. What is in the air finishes its fall. */
  weatherBorn: boolean;
  /**
   * LAB (the lead's D2023 (4), look-only): the beats of motion time since this body's glass began to clear: under 0 before
   * it, 0 on that instant, then the beats since. Handed only where the mover knows it (today the first hour gathered from
   * the showcase, Now to Tonight); unset elsewhere, and with no arrival the body cleared long since.
   */
  clearBeats?: number;
  /** LAB (the ring's entrance): the staging's own word for this move; the mover hands the object on as staged. */
  own?: boolean;
}

/** One thing the world draws. */
export interface WorldObject {
  /** One name for one thing for as long as it is on screen, for example `now.sculpture` or `now.plate.3`. */
  id: string;
  /** A part name of parts/PARTS.json. A part with no built drawer is drawn by the stand-in drawer. */
  part: string;
  /** The unit it belongs to (`units` in the config). */
  unit: string;
  at: WorldPose;
  /** The object's box at scale 1: width (x), height (y) and depth (z) in metres. A drawer may draw inside it or ignore it; the stand-in drawer draws it. */
  box: Vec3;
  /** What the part needs to draw itself, by the part's own names: a phase, a count, a code, a share. */
  values: Readonly<Record<string, ObjectValue>>;
  /** Set only during a move. The object's size never changes with it: rigid glass never grows from nothing. */
  arrival?: WorldArrival;
}

/** A panel of the interface: its glass is drawn by the canvas (kit/03-METHOD.md, 15; kit/sheets/interface.md 4.1). */
export interface WorldPanel {
  id: string;
  /** CSS px of the frame, from its top left. */
  rect: FrameRect;
  /** Corner radius, CSS px. */
  radius: number;
  /** `glass`: a glass panel. `dim`: a flat layer that darkens what lies behind it (behind Search on Desktop and iPad, the whole frame). */
  kind: 'glass' | 'dim';
  /** For `dim` only: the share of brightness kept, 0 to 1 (0.72 behind Search). 1 on a glass panel. */
  brightness: number;
  /** Its state, by the interface's own names (rest, hover, pressed, chosen), as `WorldIcon.state` (D24). */
  state: string;
  /** 0 to 1: how much of the panel has arrived. */
  phase: number;
}

/** An icon box of the small family, drawn by the canvas at the place the interface gives (kit/sheets/interface.md 8). */
export interface WorldIcon {
  id: string;
  rect: FrameRect;
  /** The icon's code: `I01` to `I39`, or a glyph's name. */
  code: string;
  /** Its state, by the interface's own names (rest, pressed, chosen and so on). */
  state: string;
  /** 0 to 1: how much of the icon has arrived. */
  phase: number;
  /** The id of the panel (`WorldPanel.id`) the icon stands on; null or absent when it stands on none. */
  panel?: string | null;
}

/**
 * One text block of the interface, for the soft shade (kit/spec/SCREENS.md 8, the second of the three means): a block of type that
 * stands on the open scene, not on a glass panel. The frame's builder gives them (kit/03-METHOD.md, 15), as it gives the panels.
 */
export interface WorldShadeBlock {
  /** CSS px of the frame, from its top left. */
  rect: FrameRect;
  /**
   * The largest relative luminance the ground may have under the block's ink for 4.5 to 1 (SCREENS 8: 0.183 under white type, 0.141
   * under 85% white, 0.115 under 76%, 0.109 under 74%, 0.099 under #9ad6ff). Carried for the drawers and for the proof; the field
   * (`src/world/shared/shade.ts`) does not read it.
   */
  limit: number;
  /**
   * How much of the block stands, 0 to 1: the share its type is seen at while it arrives, leaves or crosses with another side in a
   * move. The field under it is this share of the depth, so the shade comes and goes with the type and never at one frame. Left
   * out: 1, the block whole.
   */
  share?: number;
  /**
   * The names of the interface's parts whose type the block shades, joined by ` + ` where blocks were made one (`tab-pill`: the
   * switch's three words). For the judge's sheets, which say which block shades which type; the field and the drawers do not read it.
   */
  name?: string;
}

/**
 * The soft shade of one frame (SCREENS 8; the lead's ruling of 4:20 AM MT, Dec 6, 2026): where a bright kind stands behind type, the
 * scene itself darkens that zone in its own colour, with a fall-off so wide that no edge is seen. This is the word alone: the one
 * field every drawer reads it through is `softShadeField` of `src/world/shared/shade.ts` (in script, `shadeFieldAt`) (the share of its own brightness a drawer gives
 * up at a pixel, 0 to `depth`). Type wins over the ring and the plates; the sculpture wins over type.
 */
export interface WorldShade {
  /** The text blocks. Empty until the interface gives them: the field is then 0 everywhere. */
  blocks: readonly WorldShadeBlock[];
  /** What is never dimmed: the seen box of the screen's sculpture, CSS px of the frame. The field is 0 inside each. */
  keep: readonly FrameRect[];
  /** The fall-off's width, CSS px of the frame: the field falls from whole to none over it outside a block; a keep-out's own fall is this or the gap to the nearest block, the less of the two. */
  fallPx: number;
  /** The field inside a block, 0 to 1: 0 by night and in a kind that is not bright behind type. */
  depth: number;
  /**
   * How much of the kept box's sculpture is here, 0 to 1, while it arrives or leaves in a move (its arrival's share). The field
   * crosses by it between its form round the box and its form with no box, so the box never comes or goes at one frame. Left
   * out: 1, the sculpture whole.
   */
  keepShare?: number;
}

/** Everything the world needs for one frame. */
export interface WorldFrame {
  format: WorldFormat;
  /** Motion time: whole bars plus a share of a bar. Every moving thing reads it. */
  motionBars: MotionBars;
  /** World time: an instant in ms since the Unix epoch, UTC. It places the sun, the moon and the stars. */
  worldMs: WorldInstantMs;
  place: WorldPlace;
  /** The unit in view, and the scene that staged it (they differ only while a unit has no scene of its own). */
  unit: string;
  stagedBy: string;
  camera: WorldCamera;
  air: WorldAir;
  objects: readonly WorldObject[];
  /** Back to front: a later panel lies on an earlier one (the inner pill on the tab pill, the dim over the screen under Search). Empty until the interface gives them. */
  panels: readonly WorldPanel[];
  icons: readonly WorldIcon[];
  /**
   * True when the device asks for reduced motion (law M10, kit/spec/MOTION.md 2.5): a drawer then draws its reduced
   * form. False in `capture` unless the page was told (`window.drawn.setReducedMotion(true)`).
   */
  reducedMotion: boolean;
  /**
   * The opening's blue in this frame (the runtime's, src/capture/drawn.ts; kit/spec/MOTION.md 9.3): how much of the icon's
   * deep blue stands (1 the whole frame, 0 none) and the colour as bytes. Absent or null where no opening runs. The stage's
   * drawer lays it behind the glass (src/world/stage/opening.ts), so the opening's cloud stands on it.
   */
  opening?: { blue: number; colour: readonly [number, number, number] } | null;
  /** The events running in this frame (the runtime's, `src/motion/events.ts`); absent where the runtime gives none. No drawer has to read it. */
  events?: readonly WorldEvent[];
  /**
   * The leaving sky of a move in which the sky crosses over (O27, the lead's ruling of Dec 5, 2026; kit/spec/MOTION.md lines 1129 and
   * 1130): null or absent outside such a move. See `WorldSkyFrom`.
   */
  skyFrom?: WorldSkyFrom | null;
  /**
   * The two ends of a move in which the sky crosses over (`WorldSkyEnds`): null or absent at rest, in every other move and under a
   * reduced fade. The frame's own `worldMs`, `place`, `camera.headingDeg` and `air` glide as they do without it; the sky alone reads it.
   */
  skyEnds?: WorldSkyEnds | null;
  /** The soft shade behind the type (`WorldShade`). Null or absent: no shade. No drawer reads it yet. */
  shade?: WorldShade | null;
}

/**
 * Two skies in one frame (O27). In a change of kind or of place the sky crosses over with no travel of the sun and no turn of the
 * camera drawn: the frame's own `worldMs`, `place`, `camera.headingDeg` and `air` are the ARRIVING end's from the move's first frame,
 * with no glide, and this is the LEAVING end whole. `share` is the leaving sky's part of the mix: 1 on the move's first frame and 0
 * at its end. The runtime's keeper fills it; the stage passes it through untouched; the world draws the sky twice and mixes by
 * `share`. A stand-in need not read it.
 */
export interface WorldSkyFrom {
  place: WorldPlace;
  /** The leaving end's instant, ms since the Unix epoch, UTC. */
  worldMs: WorldInstantMs;
  /** The compass direction the leaving end's rest view looks toward (`WorldCamera.headingDeg`). */
  headingDeg: number;
  air: WorldAir;
  /** The leaving sky's part of the mix, 1 to 0. */
  share: number;
}

/** One end of a cross-over of the sky, whole as it stands staged alone at the frame's two times: an end is a rest. */
export interface WorldSkyEnd {
  place: WorldPlace;
  /** The end's own instant, ms since the Unix epoch, UTC: as far past its own start as the frame's instant is past the frame's. */
  worldMs: WorldInstantMs;
  /** The compass direction the end's rest view looks toward (`WorldCamera.headingDeg`). */
  headingDeg: number;
  air: WorldAir;
}

/**
 * Two skies in one frame, with no value the frame carries changed (the lead's ruling of Dec 8, 2026, 9:12 AM MT). In a change of
 * kind or of place (the moves of `SKY_CROSS_MOVES`, src/motion/settings.ts) the sky's drawer draws the two ends' skies and mixes
 * them, with no travel of the sun and no turn of the camera drawn in the sky, while every other drawer goes on reading the frame's
 * own gliding instant, place, heading and air. The runtime's keeper fills it on every frame of such a move that is running.
 */
export interface WorldSkyEnds {
  /** The leaving end. */
  from: WorldSkyEnd;
  /** The arriving end. */
  to: WorldSkyEnd;
  /** The leaving sky's part of the mix: 1 on the move's first frame, 0 at its end. */
  share: number;
  /** The motion time the move began at, in bars: what the sky keeps of the leaving end through the move is kept for it. */
  startBars: MotionBars;
}

/** One event running in a frame, as the runtime hands it to the world. */
export interface WorldEvent {
  /** The kit's name: `gust`, `drip`, `sunbreak`, `bow.shoot`, or a cue name of the film. */
  name: string;
  /** 0 to 1 of the event's own length. */
  share: number;
  startBars: MotionBars;
  /** 1, or 0.5 under reduced motion. */
  strength: number;
  /** Where it comes from: the natural schedule, a cue of the film, or a move. */
  by: 'schedule' | 'cue' | 'move';
  /** True when reduced motion turns `bow.shoot` into a fade. */
  fade: boolean;
  /** True for an event of arrival that a cue holds off: it has not begun. */
  waiting?: boolean;
  /** True where `bow.shoot` is the bow leaving: its share is how far the bow has thinned from its end back to the cloud. */
  leaving?: boolean;
}
