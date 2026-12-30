// The frame interface, `window.drawn` (kit/05-ARCHITECTURE.md, The frame
// interface). `ready`, `info()` and `frame(n)` are fixed names: the recorder
// calls them. In capture nothing is drawn until one of these calls asks.

import { REVISION } from 'three';
import { version as reactVersion } from 'react';
import parts from '../../parts/PARTS.json';
import type { AppConfig, Layout, Level } from '../core/config';
import { createRandom, sealRandom, unsealRandom } from '../core/random';
import { createRenderer, type CoreRenderer } from '../core/renderer';
import { recordedClock } from './recorded';
import { minutesOfLocalDay, parseInstant, splitBars, timesAtFrame, type FilmBar, type InjectedClock, motionAtSeconds } from '../core/time';
import type { WorldFrame, WorldIcon, WorldObject, WorldPanel, WorldPlaces, WorldRing, WorldShadeBlock, WorldWeek } from '../core/frame';
import {
  breathing, cameraScrolled, cameraTurned, cueFault, cameraWithDrift, eventsForDrawers, eventsOfFrame, glyphCarry, heroMiddle, objectUnder, pointOnFrame, readingGlyphId, withGlyphCarried, handAdvance, handAt, handDrag, handHeld, handLetGo, handRead, handScripted, handToNow, legState, loopAt, timeBarAt, timeBarHeld, timeBarPlay,
  liveSecondsOfBars, moveTold, movesRemembered, viewAfterRelease, viewUnderDrag, VIEW_AT_REST,
  mapStepAlone, moveNow, moverAt, sameShown, moverFollow, moverNumber, moverOfMove, numberPlace, moverPlace, moverSkyEnds, moverSkyFrom, moverSkyNumber, moverStaged, moverStages, moverTarget, readout as motionReadout, ringClock, setReducedMotion as moverReducedMotion,
  objectTouched, scrollAt, scrollStop, touchedAt, touchHover, touchLeave, touchPress, touchRelease,
  lateMet, lateNumbers, lateStaged, lateState, type FallWords, type Late, type LateNumbers,
  FROM_BEFORE, READOUT_NAMES, type ObjectTouch, type Scroll, type ScrollState, type Touched, type EventMove, type FilmCue, type Hand, type HandRead, type HandScript, type Leg, type Pointer, type RunningEvent, type ViewTurn, type LoopFrame, type MoveNow, type Mover, type Shown, type TimeBarRead,
} from '../motion';
import {
  answering, barsOfBeats, beatsOfBars, cameraDrift, driftBounded, openingAt, openingMove, openingObjects,
  type Breath, type OpeningForm, type OpeningRead, type PointerPlace,
} from '../motion';
import { createMapHand, mapHandRead, mapViewText, moverRestated, type MapHand, type MapLens, type MapViewAt } from '../motion';
import { legHanded } from '../motion';
import { createWorld, type World } from '../world';
import { prebuildAsk, prebuildWorld } from '../world/prebuild';
import type { PipelineConfig } from '../world/pipeline';
import { createTestWorld, type TestWorld } from '../world/test';
import { openingCloud, shadeDepthAt, shadeInMove, shadeWithBlocks, stageFrame, warmHome } from '../scenes';
import { hoverRest } from '../scenes/hover';
import { mapPointOf, mapViewAsked, mapViewOf, type MapFrame } from '../scenes/map/chips';
import type { SceneValues } from '../scenes/contract';
import { FIRST_PLACE_AT } from '../scenes/settings';
import { RING_PART, ringSeen } from '../scenes/ring';
import { needleChangeDeg, needleFaded, needleFadeShare, needleHeld, needleMarkDeg, needleTapDeg, needleTapped, needleTurned, type NeedleHeld } from '../scenes/pressure/alive';
import { PLATE_PART } from '../scenes/now/settings';
import type { LayoutName } from '../ui/layout/layout';
import { FIRST_PLACE, formatAddress, parseAddress, type Address } from '../app/address';
import { utcOffsetMinutes } from '../data/zones';
import { frameLayoutOf, stagingFor, unstagedLayoutOf } from './layout';
import { addressStaged, formatSeams, moverOfLiveFrame, type FormatSeams } from './seams';
import { followVisitor } from '../motion/visitor';
import { HEAVY_VIEW, HOURS_PER_DAY, INTERFACE_VIEW, INTERFACE_VIEW_COLOUR, FACE_TURNS_AT_SHARE, MAP_BOX_ORDER, MAP_LENS_DECIMALS, MAP_SLAB, OPENING_COUNTS_AFTER_FRAMES, PROOF_PIXEL } from './settings';
import { createStill } from './still';
import { EVENT_SCREEN_ROUTES, OPENING_BLUE } from '../motion/settings';

declare const __CODE_HASH__: string;
declare const __CONFIG_HASH__: string;
declare const __APP_VERSION__: string;

export interface DrawnFormat {
  name: string;
  layout: Layout;
  /** CSS px. */
  width: number;
  height: number;
  pixelRatio: number;
  /** Pixels drawn. */
  pixelWidth: number;
  pixelHeight: number;
}

export interface DrawnInfo {
  name: string;
  mode: Address['mode'];
  frameRate: number;
  format: DrawnFormat;
  tier: 'final' | Level;
  samples: number;
  hashes: { code: string; config: string };
  versions: { app: string; three: string; react: string };
  dataMode: Address['data'];
  kind: string | null;
  place: string;
  /** World time as an instant in UTC, and as minutes of the place's day. */
  worldTime: string;
  worldTimeMinutes: number;
  /** Motion time in bars, and split into the bar and its share. */
  motionTime: number;
  motionBar: { bar: number; share: number };
  frame: number | null;
  /** How motion time is found from a frame: the film's bar map, or the live bar until the cue sheet exists. */
  barMap: 'cut' | 'live-bar';
  /** The count of stand-ins, one number, and their names. */
  standIns: number;
  standInNames: string[];
  diagnostic: string | null;
  address: string;
  /** The move the frame is in, or null: its name in the table, its two ends and the share of its time done. */
  move: { name: string; from: string; to: string; share: number } | null;
  /** The events running in the frame (MOTION M6): the kind's schedule or the film's cues, and `bow.shoot` in a move that brings the rainbow. */
  events: RunningEvent[];
  /** Those of `events` the frame's drawers were handed: an event reaches a drawer only on the kind it names (`on`). */
  eventsDrawn: RunningEvent[];
  /** The opening (MOTION 9.3, SCREENS R47 and `first-open`): what stands and how far each thing has come. Null: the screen has arrived. */
  opening: OpeningRead | null;
  /** Now's hour mark: the hour of the place's local day the point of light stands on, 0 to 24; null when the hours are not turned. The same number the stage is handed as `hourTouched`. */
  hourTouched: number | null;
  /**
   * The Map's box in degrees, for the values' view (D71): the slab's own box as the stage gives it on the object
   * `map.slab` (`values.box`), with the frame's layout. Null off the Map, and until the stage stages the box.
   */
  mapBox: { layout: Layout; west: number; south: number; east: number; north: number } | null;
  /** The real seconds one bar lasts in what was drawn last: the live bar, or the loop's own (`loop.barSeconds`) after `loopFrame`. */
  barSeconds: number;
  framesDrawn: number;
  world: object;
}

/**
 * The hours' hand (MOTION 9.5), live. Hours are on one line: `fingerHour`
 * and `lastHour` (the last hour the ring carries) count from the local
 * midnight of the time now, so an hour of tomorrow is over 24. `drag`
 * follows the finger; `letGo` settles; `toNow` is the tap on the word NOW.
 * `read` is null while the hand rests on now and was not touched.
 */
export interface HoursHand { drag(fingerHour: number, lastHour: number): void; letGo(): void; toNow(): void; read(): HandRead | null; nowHour(): number }
/** The Map's time bar (MOTION 8.2), live: `play` starts one play on the next beat. */
export interface TimeBar { play(): void; read(): TimeBarRead }
/** Turning the view (MOTION 12.9): a drag in CSS px from where it began; on release the camera goes back to rest. A finger never turns it. */
/**
 * Hover and pressed (MOTION 9.6), from the app's own state, never the browser's hover. `id` is a staged object's id
 * or a panel's name. A call takes the motion time of the frame last drawn; capture and the film name the bar themselves
 * (`atBars`), so that a frame is a function of what it was told.
 */
export interface TouchHand {
  /** The thing under the pointer, or null: none. What was hovered before goes back to rest in 1 beat. */
  hover(id: string | null, atBars?: number): void;
  /** Pressed at a point of the frame, CSS px: the thing sinks within one frame and a ring of light spreads from the point for 1 beat. */
  press(id: string, xPx: number, yPx: number, atBars?: number): void;
  /**
   * The press is lifted. `over`: the id of the thing the pointer is still over as it lifts (a mouse), or null (a finger, or a
   * pointer over nothing): that thing goes back to its hover within the frame, and every other pressed thing to rest in 1 beat.
   */
  release(atBars?: number, over?: string | null): void;
  /** What the thing stands at this frame: null at rest. */
  read(id: string): ObjectTouch | null;
  /** The staged object in front at a point of the frame, CSS px: a plate, a pillar, an icon, the sculpture, a cloud or a cell of the Map. Null: none. */
  under(xPx: number, yPx: number): string | null;
}
/** Scroll (MOTION 9.7): the panels follow the finger, the frame behind them shifts by 30% of that. Px are CSS px of the frame. */
export interface ScrollHand {
  /** The panels' travel under the finger from rest, and the range they may travel. */
  drag(px: number, minPx: number, maxPx: number): void;
  /** Let go at the finger's speed, px per beat: the panels glide and stop in up to 2 beats, past an edge by 5% at most and back in 1 beat. */
  letGo(pxPerBeat: number, atBars?: number): void;
  /** Where the panels stand this frame (`panel`) and what the frame behind is shifted by (`scene`; 0 under reduced motion). */
  read(): ScrollState;
}
export interface ViewHand {
  drag(acrossPx: number, downPx: number, pointer?: Pointer): void;
  release(): void;
  read(): ViewTurn;
  /** The pointer's place, CSS px from the frame's top left: the camera answers it (12.10). In capture only the film's cues call it. */
  point(xPx: number, yPx: number): void;
  /** The pointer has left the frame: the camera eases back. */
  pointAway(): void;
}

/** One move, as capture is told it: two addresses as `setAddress` takes them, and the bar the move starts on. */
export interface DrawnMove {
  from: string;
  to: string;
  startedAtBars: number;
  /** The move's length in beats where the film's cues give it (a size step takes the beats between its cues). Left out or null: the table's length. */
  lengthBeats?: number | null;
  /** Reduced motion: the move is a 1-beat fade. */
  reducedMotion?: boolean;
  /** The film's page alone (FILM's seam D537): a size move in which a ring arrives or leaves lasts `lengthBeats` even under the ring's written length (src/motion/moves.ts, `sizeMove`). */
  fit?: boolean;
}

export interface Drawn {
  ready: Promise<void>;
  info(): DrawnInfo;
  /** Draws film frame n and resolves when its pixels exist (one is read back after the draw) and the browser has shown it. */
  frame(n: number): Promise<void>;
  /** The motion time of film frame n in bars, as `frame(n)` stands at it. Nothing is drawn and nothing is changed (asked by the tools' builder, Dec 5, 2026). */
  barsOfFrame(n: number): number;
  /** Puts the app in any state without the film: an address, a world time (ISO instant, or null for the address's own) and a motion time in bars. */
  setAddress(address: string, worldTime: string | null, motionTime: number): Promise<void>;
  /**
   * Draws any instant of any move, without the film: the move between the two addresses (picked from what differs between them),
   * started on `startedAtBars` and exactly as long as written, at a world time (ISO instant, or null for the two addresses' own,
   * carried across the move) and a motion time in bars. A pure function of what it is told: the same call gives the same pixels.
   */
  setMove(move: DrawnMove, worldTime: string | null, motionTime: number): Promise<void>;
  /**
   * Draws frame n of the portfolio loop (kit/01-BRIEF.md, The card), a ring:
   * frame n and frame n plus the loop's frame count are the same call. It is
   * `setMove` at the instant `loopAt(n)` of src/motion/hand.ts names, at the
   * size the page has. Resolves with that instant.
   */
  loopFrame(n: number): Promise<LoopFrame>;
  /** Live: the hours' hand and the Map's time bar, for the interface's ring and bar. A jump in capture clears both. */
  hours: HoursHand;
  timeBar: TimeBar;
  /** Turning the view. Held until released, in capture too: a capture run that drags must release or call `view.drag(0, 0)`. */
  view: ViewHand;
  /** Hover and pressed on objects and panels (9.6). */
  touch: TouchHand;
  /** The panels' scroll and the frame behind them (9.7). */
  scroll: ScrollHand;
  /**
   * The Map's view under the fingers (8.2; SCREENS, Moving the map; O16), as agreed with the frame's builder (src/app/mapFingers.ts,
   * `MapHand`). Live and on the Map only: in capture, in the film and off the Map every call does nothing and `read()` is null. While
   * the hand holds a view, the stage and the interface's face are asked with the address carrying that view.
   */
  map: MapHand;
  /** Any tap or key ends the opening at once (9.3). Nothing in capture: there the address holds the opening's beat. */
  endOpening(): void;
  /**
   * The film's cues for events (M6). Not null: the natural schedule is held off and only these fire, each on its bar.
   * Null: the schedule again. Held until set again.
   */
  setCues(cues: readonly FilmCue[] | null): void;
  /** The film's hours (`hand:turn`, `hand:now`): the scripted hand, added to the address's own instant on every frame drawn. Null: none. Held until set again. */
  setHand(script: Omit<HandScript, 'nowHour'> | null): void;
  /** The numbers the motion tests need, by name, at a motion time in bars. */
  readout(name: string, motionTime: number): unknown;
  setFormat(format: { width: number; height: number; pixelRatio?: number }): Promise<void>;
  setDiagnostic(name: string | null): Promise<void>;
  /** sha256 of the drawn pixels (RGBA as the card holds them), as hex. */
  pixelHash(): Promise<string>;
}

export interface RuntimeOptions {
  config: AppConfig;
  canvas: HTMLCanvasElement;
  address: Address;
  /** CSS px of the frame element, and the device's pixel ratio. */
  width: number;
  height: number;
  devicePixelRatio: number;
  /** Given in live, autopilot and probe. Never in capture. */
  clock: InjectedClock | null;
  /**
   * Live: the clock motion time is read from, where it is not `clock` itself (kit/spec/MOTION.md 2.1, A page that was not being drawn:
   * the page's own, which goes on by the time between two drawn frames and by no more than the cap). World time is always read from `clock`.
   */
  motionClock?: InjectedClock | null;
  /**
   * Live, a visitor's page: the clock its quick moves are timed by (src/motion/visitor.ts), where it is not `clock` itself.
   * P13a: the page holds it while the programs of a change in sight are built, so the move plays whole from its start.
   */
  moveClock?: InjectedClock | null;
  /** Opt-in only for an interactive, non-stepped visitor. */
  visitorMotion?: boolean;
  /** The real instant at start, for Live data only. */
  realStartMs: number | null;
  /** The values of the address in view for the scenes, from the value source of src/data/. Null or left out: a scene stages from the config's own figures. */
  values?: ((address: Address, worldMs: number) => SceneValues | null) | null;
  /** The instant in a recorded day's manifest (ISO, UTC), by its id, when the value source holds it. Left out or null: the id's own instant. */
  recordedInstant?: ((id: string) => string | null) | null;
  /**
   * The interface's face for one frame: its glass panels and its icon boxes, which the canvas draws (kit/03-METHOD.md, 15; D126, D135).
   * Asked once for every frame handed to the world, in capture and live, at rest and in a move, with the address the interface stands on
   * (in a move the leaving one until `FACE_TURNS_AT_SHARE` of it, then the arriving one, D120; in a reduced fade each of the two pictures
   * with its own), the CSS px of the frame, and the instant. Pure: the same three give the same answer; it reads nothing of the runtime
   * back but what it is handed here. Left out or null: the frame's `panels` and `icons` are the stage's, empty, as before.
   * Agreed with the frame's builder, Dec 5, 2026.
   */
  face?: ((address: Address, size: FaceSize, at: FaceInstant) => Face) | null;
  /**
   * The interface's own hour ring on one frame (O13, D153; the seam's `WorldFormat.ring`): its middle and the radius of its centre
   * line, CSS px of the frame, from the layout's own arithmetic, which alone knows the window's insets. Asked for every state staged,
   * in capture and live, at rest and in a move, with the CSS px the frame is drawn at and the layout that state is staged in; null
   * where that layout has no ring (Desktop). The address is the staged state's own: in a move between two sizes each end is asked with its
   * own, so that the insets are those of its size and the start of the move is the left address staged alone (M11). Pure: the same size and
   * address give the same answer. Left out or null: the format carries no ring
   * and the stage takes the config's `camera.ring.<layout>.seen`, as before.
   */
  ring?: ((size: FaceSize, address: Address) => WorldRing | null) | null;
  /**
   * The interface's week row on one frame (O26; the seam's `WorldFormat.week`): the seven day columns' centres, the row and one platform's
   * width, from the page's own arithmetic. Asked with every staging, as `ring` is. Left out or null: the format carries no `week`.
   * Agreed with the frame's and the stage's builders, Dec 5, 2026.
   */
  week?: ((size: FaceSize, address: Address) => WorldWeek | null) | null;
  /**
   * The Places screen's cells of type on one frame (fault 61; the seam's `WorldFormat.places`): one box for each cell the screen
   * draws, from the page's own arithmetic. Asked with every staging, with the staged state's address, the CSS px of the frame and
   * the instant, as `face` is (the order the frame hands it in, src/app/main.tsx on `agent/frame`); null off Places. Left out or
   * null: the format carries no `places` and the stage keeps the config's row. Asked once at a time: a staging asked for from
   * inside the page's answer carries none.
   */
  places?: ((address: Address, size: FaceSize, at: FaceInstant) => WorldPlaces | null) | null;
  /**
   * The address the interface draws for an address asked, where the two differ (under `no-storm` the frame draws the Map for
   * `/storm`): every state the runtime stages, at rest and at both ends of a move, is staged from this one, so the stage and the
   * interface's words are of one screen. Pure. Left out or null: the address asked is staged as it stands.
   * Asked for by the frame's builder, Dec 5, 2026.
   */
  staged?: ((address: Address) => Address) | null;
  /**
   * The clock of a place at an instant, minutes east of UTC, from the value source (`utcOffsetMinutes(placeId, instantMs)`, D102, D112);
   * null for a place it cannot place yet (`here` before it is located). Left out or null: the place list's own zones answer.
   */
  utcOffsetMinutes?: ((placeId: string, instantMs: number) => number | null) | null;
  /** Live: which launch this is. `first`: the 2 bars of a first launch. `later`: 2 beats. Null or left out: no opening. Capture reads `opening=<beats>` from the address. */
  opening?: OpeningForm | null;
  /** Which drawer the world uses (src/world, `WorldDrawer`): `standins` makes no pipeline and draws every object as a flat stand-in. Left out: the pipeline. */
  drawer?: 'pipeline' | 'standins';
  /** On Search: the address of the screen underneath, from the frame's store (`underAddress()`). Left out or null: the scene stages Search on its own. */
  under?: ((address: Address) => Address | null) | null;
  /** The film's bars, once the cue sheet exists. */
  bars: readonly FilmBar[] | null;
}

export interface Runtime {
  drawn: Drawn;
  /** Live: draws at the injected clock's time. */
  drawLive(): void;
  /** A visitor's page: the live frames from here on are handed to the card and not waited for (`liveUnwaited`). */
  unwaitLive(): void;
  /**
   * Live: the times of a frame at the injected clock's time, and nothing drawn (`drawLive` is this and the draw). For
   * a visitor's page whose canvas is out of sight while the card builds its programs (src/app/main.tsx, `tryFrame`):
   * the interface over it is drawn by these times, so they go on.
   */
  passLive(): void;
  /**
   * Live: the world's heavy numbers (two noises, the large cloud's fitted meshes) are made off the page's thread for
   * the layout in hand and kept for the pipeline's first making (src/world/prebuild.ts). Resolves when they are kept,
   * or at once where they cannot be made so; never rejects. A frame drawn before it resolves makes them itself.
   */
  prebuild(): Promise<void>;
  /** Autopilot: draws the film frame the injected clock stands on. */
  drawAutopilot(): void;
  /** Live and autopilot: the store's address. Where it differs from the one shown, a move starts at the motion time of the next frame drawn. */
  follow(next: Address): void;
  setReducedMotion(reducedMotion: boolean): void;
  /** The move the last frame drawn was in, for the interface's own parts. Null when none runs. */
  moveNow(): MoveNow | null;
  /** True where the address followed is not the one headed for: the next frame's times begin a move, or take the address at once. */
  moveDue(): boolean;
  /**
   * Values that land late (O20, D222): how the page's clock has taken the values of a state, on the frame drawn last. `taken` false: the
   * page met the state without its values and their beat has not come; the world is staged without them and the interface's numbers are
   * not to show yet. From the beat they are taken up `share` runs 0 to 1 over 1 beat: the numbers cross over by it. Never late: taken, share 1.
   */
  late(address: Address): LateNumbers;
  /** The hours' hand and the Map's time bar: the same two objects as on `drawn`. */
  hours: HoursHand;
  timeBar: TimeBar;
  /** The Map's hand: the same object as on `drawn`. */
  map: MapHand;
  /** `jump` (row 568; src/ui/frame/slide.ts, `sizeJumps`): this step of layout is a jump, so nothing of the world travels in its size move. Left out: none. */
  resize(width: number, height: number, devicePixelRatio: number, jump?: boolean): void;
  /**
   * LAB (stop 00, the lead's order of Dec 11, 2026, 12:34 AM MT): where the frame drawn last lies in a frame of
   * `width` by `height` as the first frame of the step of layout to that size will have the world: the camera of the
   * state shown, staged at the size held and at the size asked with the step's own word at share 0. A level camera's
   * picture differs between the two by one scale about the axis column and the horizon's row. `x` and `y`: the old
   * frame's corner in CSS px of the new one. Null where no step of layout is in it, a move is in hand, motion is
   * reduced, no frame was drawn or the view has no horizon (the Map). Nothing is drawn and nothing is kept.
   */
  layOf(width: number, height: number): { scale: number; x: number; y: number } | null;
  /**
   * LAB (stop 00's one more turn, the lead's order of Dec 11, 2026, 9:38 AM MT: "the first stop after the step shows the
   * world over the whole window"; of 10:15 AM MT: "a TRUE frame like stop 1 was meant"): after `resize` past a boundary,
   * the size move's own first frame, drawn at once at the size held: the move is followed for this one frame as the next
   * tick will follow it and the mover is put back. No clock is read: motion time stands at the frame last drawn. False,
   * and nothing drawn, where no clock or world stands, nothing is drawn yet, motion is reduced or a move is staged.
   */
  drawStand(): boolean;
  /**
   * The level a live page draws at (kit/03-METHOD.md, part 16; fault 147, the seam granted to the frame's builder by
   * the lead, Dec 6, 2026, 7:22 PM MT): `setLevel` is its one writer, and the renderer is fitted to the level's cap
   * on pixel ratio at once. Capture is forced as ever while no level is set: there `info().tier` is `final`. A level
   * set in a capture (a builder's word, `level=low` in the capture's address; the film names none) is the tier the
   * world is handed, so a still at that level is the same bytes every time; no cap applies to a capture's pixel
   * ratio either way. `level()` reads what was set last (`high` as made).
   */
  setLevel(next: Level): void;
  level(): Level;
  /** Terminal teardown. Stop the frame loop and pending warm-up slices first. */
  dispose(): void;
  /**
   * The door behind the preloader (kit/03-METHOD.md, part 16; the seam granted to the frame's builder by the lead,
   * Dec 6, 2026, 9:09 PM MT): the world's own `warmBuffers(layout)`, one call a slice, for the layout in hand (this
   * runtime's own, with its give), and its number, how many parts are left. 0 where the view has no world.
   */
  warmBuffers(): number;
  /**
   * The world's doors one part at a time, through the runtime (the seam agreed with the world's builder, Dec 7, 2026,
   * 3:45 AM MT; these lines by the lead's order of 3:48 AM MT): `partsOf()` the parts the address draws, the reserved
   * name of the pipeline first; `warmPart(part, step?)` one call of that part's door. The frame handed to both is the
   * address AT REST, staged alone with its face, every object whole (the lead's ruling of 4:06 AM MT; kit/03-METHOD.md,
   * line 304), and the opening's first frame beside it for what the opening alone draws. No part, and 'done', where
   * the view has no world.
   */
  partsOf(): string[];
  /** The parts the objects of the address AT REST stand on (the same frame `partsOf()` reads): what a frame of the page arrived at holds once it is whole. Nothing is made or drawn. */
  restParts(): string[];
  /** The source's values changed (a forecast landed) with no frame drawn since: what `partsOf()` and the doors are handed is staged anew at their next call. */
  dataMoved(): void;
  /** The parts another screen of the address in hand draws at rest (the page's own layout, kind and place); empty where the view has no world. */
  partsAt(route: Address['route']): string[];
  /**
   * P13c: a frame of a change of WEATHER from the page in hand to `kind` (its kind-to-kind move), `share` of the move's
   * time gone (past 1: the weather arrived, at rest), staged as `rehearse` stages a change of view. False where there is
   * nothing to hand, or the page already shows that kind.
   */
  rehearseKind(kind: string, share: number): boolean;
  /**
   * A FRAME OF A CHANGE OF VIEW NOT YET ASKED FOR, handed to the world as a frame of that move would be (a live page
   * alone; src/app/main.tsx, `rehearsed`): from one screen of the address in hand to another, `share` of the move's
   * time gone. The page's own state (the mover, the motion time, the address, what the frame drawn last was) is set
   * aside for the call and put back after it, so the next frame is drawn as if this had not been. `share` past 1:
   * that far past the move's end, in its own lengths (the arrived screen at rest, with what its arrival brings).
   * False where there is nothing to hand: no world, not a live page, reduced motion (its change of view is a fade
   * of two frames at rest), or no move between the two.
   */
  rehearse(from: Address['route'], to: Address['route'], share: number): boolean;
  /**
   * P13a: a frame of the visitor's move RUNNING NOW, at `share` of it (past 1: the arrived screen at rest), staged as
   * `rehearse` stages one: nothing of the page's own state is kept from it. False where no visitor's move runs.
   */
  rehearseMove(share: number): boolean;
  warmPart(part: string, step?: 'empty' | 'fill' | 'frame', route?: Address['route']): 'done' | 'more' | 'wait';
  renderer: CoreRenderer;
}

/** The interface's answer for the canvas for one frame: rects in CSS px of the frame from its top left, back to front. */
export interface Face { panels: readonly WorldPanel[]; icons: readonly WorldIcon[]; /** The text blocks that stand on the open scene, for the soft shade (`WorldShade`); left out: the shade is as staged. */ shadeBlocks?: readonly WorldShadeBlock[] }
/** The CSS px of the frame the face is asked for, and the layout the frame is drawn in (the frame's `format.layout`: held through the give of a move between two sizes, R04). */
export interface FaceSize {
  width: number; height: number; layout: LayoutName;
  /** The frame's own layout where it has no staging of its own (short, glance; `unstagedLayoutOf`): the face is laid in it, the stage in `layout`. */
  own?: 'short' | 'glance';
}
/** The layout a frame's face is laid in: the frame's own where the stage has none for it, else the one the frame is drawn in. */
export const faceLayoutOf = (size: FaceSize): LayoutName => size.own ?? size.layout;
/**
 * The instant the face is asked at: the frame's two times, the move it is in (as `moveNow()` gives it) or null, the opening as
 * `info().opening` answers for the frame (null where none runs), and the minutes of the place's local day as `info().worldTimeMinutes` answers.
 */
export interface FaceInstant {
  motionBars: number; worldMs: number; move: MoveNow | null; opening: OpeningRead | null; worldMinutes: number;
  /**
   * The values of the address asked, as the page's clock has taken them (O20, D222; `Runtime.late`). While `taken` is false the world is
   * staged without them, so a face that draws them then is ahead of the world; from the beat they are taken up `share` runs 0 to 1 over
   * the numbers' beat. Never late (always in capture): `{ late: false, taken: true, takenAtBars: null, share: 1 }`.
   */
  late: LateNumbers;
}

const STAND_INS = (parts as { parts: { name: string; state: string }[] }).parts.filter((part) => part.state === 'stand-in');

/**
 * The parts whose door is handed another screen's rest where no frame in hand stands them (`warmElsewhere`, in the runtime), each with its screens in the order they are tried: the week's row of Now
 * (its plates and the icons over them) and the icons over This Week's pillars. A part is added by its owner, one word here; a part not named is handed the frame in hand, as before.
 */
export const WARM_ELSEWHERE: Readonly<Record<string, readonly Address['route'][]>> = { 'small-icons': ['now', 'week'], platforms: ['now'] };

/** What the canvas shows: the stage drawn through the world, the heavy test scene of Phase 0, or no world at all. */
type View = 'stage' | typeof HEAVY_VIEW | typeof INTERFACE_VIEW;

async function sha256Hex(bytes: Uint8Array): Promise<string> {
  const digest = await crypto.subtle.digest('SHA-256', bytes as unknown as ArrayBuffer);
  return Array.from(new Uint8Array(digest), (b) => b.toString(16).padStart(2, '0')).join('');
}

/** Resolves when the browser has shown the drawn frame. It changes no pixel. */
function shown(): Promise<void> {
  return new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(() => resolve())));
}

/**
 * Live: the bars motion stands on at a frame. Read from the page's own motion clock where one is given (`RuntimeOptions.motionClock`),
 * else from the clock itself, as before that member was there.
 */
export function liveMotionBarsOf(clock: InjectedClock, motionClock: InjectedClock | null | undefined, liveBeatSeconds: number): number {
  return motionAtSeconds((motionClock ?? clock).seconds(), liveBeatSeconds);
}

/**
 * The hour ring's instant at a frame of a move (the seam `SceneInput.ring`, src/scenes/contract.ts; the lead's ruling of Dec 8, 2026,
 * 1:16 PM and 1:19 PM MT): the frame's instant less the start the moves carry (`startNow`), on the start of ONE state for both ends,
 * the state whose words stand (the leaving end's up to the frame the words change hands, the arriving end's after it: the rule
 * `moverPlace` names a place by, src/motion/mover.ts). Each end's own instant would have the mover ease the mark between the two for
 * the whole move. Null with no move running: the ring stands by the frame's instant and a page at rest is asked nothing more.
 */
export function ringInstantOf(mover: Mover, nowBars: number, worldMs: number, startNow: number, startOf: (shown: Shown) => number): number | null {
  if (mover.legs.length === 0) return null;
  let hand = mover.shown;
  for (const leg of mover.legs) {
    const state = legState(leg, nowBars);
    if (state.done || (state.move === 'reduced-fade' ? state.share > 0 : legHanded(leg, state, nowBars))) hand = leg.to;
  }
  return worldMs - startNow + startOf(hand);
}

/**
 * THE HOURS TURNED: THE RING KEEPS THE HOURS OF THE TIME NOW (kit/spec/MOTION.md 9.5: "The ring's glass does not turn and the hours
 * keep their clock positions"; "The word NOW stays at the clock position of the time now"). While the hand turns the hours, holds them
 * ahead or the sky still trails back, the frame's instant is the sky's, `skyHours` on from now, and the stage read the ring's twelve
 * hours from it: each hour's sculpture stood `skyHours` hours round the clock from its own label (MEASURED Dec 12, 2026, iPhone Now,
 * `ahead=3`, and the film's cue `hand:turn`, frame 1577: the two morning suns stood at 9 PM and 10 PM, the 8 PM rain at 11 PM). So
 * the ring's own instant (the seam `SceneInput.ring`) is the time now: the instant a move gives it (`moved`), else the frame's, less
 * the hand's hours. Null with no move and no hours turned: a page at rest is asked nothing more, as before.
 * DECIDED BY the small icons' builder, Dec 12, 2026, 1:40 AM MT (the lead on hold): one line to undo, `ringOf` below.
 */
export function ringTurnedBack(moved: number | null, worldMs: number, skyHours: number): number | null {
  if (skyHours === 0) return moved;
  return (moved ?? worldMs) - skyHours * 3600000;
}

export function createRuntime(options: RuntimeOptions): Runtime {
  const { config, canvas, clock } = options;
  let address = options.address;
  let css = { width: options.width, height: options.height };
  let devicePixelRatio = options.devicePixelRatio;
  let level: Level = 'high';
  /** Whether `setLevel` was called: in a capture the tier is `final` until it is. */
  let levelSet = false;
  let diagnostic: string | null = address.diag;
  let frameNumber: number | null = null;
  let motionBars = 0;
  /** `camera.maxDriftPx` (12.10): breathing and answering together never move the sculpture further in the frame. */
  const MAX_DRIFT_PX = (config.camera as { maxDriftPx: number }).maxDriftPx;
  let framesDrawn = 0;

  // The layout the frame had, by the frame's own rule (R04): a live window keeps it across a resize, a move keeps the one it left.
  // A jump (`setAddress`, `frame(n)`, `setFormat`) has none: there the layout is a function of the size alone.
  let before: LayoutName | null = null;
  const layout = (): Layout => stagingFor(css.width, css.height, config, before);
  /** A state a move starts or ends in: an address, and the layout the frame has for it (the frame's own, when the address names no other size). */
  const shownOf = (asked: Address): Shown => {
    // The address the interface draws for the one asked (`RuntimeOptions.staged`): the runtime stages that one.
    const one = addressStaged(asked, options.staged);
    const width = one.size.width ?? css.width;
    const height = one.size.height ?? css.height;
    const under = one.route === 'search' ? options.under?.(one) ?? null : null;
    return { address: one, layout: width === css.width && height === css.height ? layout() : stagingFor(width, height, config), ...(under ? { under } : {}) };
  };
  // Capture draws at the full size of the frame; the live caps on pixel ratio do not apply there.
  const pixelRatio = () =>
    address.mode === 'capture' ? devicePixelRatio : Math.min(devicePixelRatio, config.tiers.budgets[layout()][level].pixelRatioCap);

  // World time at the start: the real instant in Live data, else the instant of the set in view.
  const setInstant = (of: Address) => parseInstant(of.kind ? config.kinds[of.kind].testTime : config.showcase.moment);
  /**
   * A recorded day (kit/spec/DATA.md 48): world time is the instant in its
   * manifest and nothing else; `kind` and `time` do not move it. The value
   * source hands the manifest's instant when it holds it; a recorded day's id
   * is its instant written without separators, which is read until then.
   */
  const recordedInstant = (of: Address, without: number): number | null => {
    if (of.recorded === null) return null;
    const held = options.recordedInstant ? options.recordedInstant(of.recorded) : null;
    // Refused (DATA 1.3): the source answers for the address with no manifest of the day, so it stands on the set beneath.
    const refused = !held && !!options.recordedInstant && !!options.values && options.values(of, without) !== null;
    const instant = recordedClock({ id: of.recorded, held, refused });
    return instant === null ? null : parseInstant(instant);
  };
  /**
   * The clock of a place at an instant, minutes east of UTC. The one reader of an offset in this file: every local hour and every frame's
   * `place.utcOffsetMinutes` come through it with the place and the instant they are of. The value source answers first where it is
   * handed (it alone knows `here`), then the place list's own zones (src/data/zones.ts: a written rule, never the machine's zone). A place
   * neither can place keeps the offset last held on a live page; in capture, and before any is held, it takes the first place's, so the
   * same call gives the same pixels whatever was drawn before.
   */
  let offsetHeld: number | null = null;
  const firstPlaceOffset = (instantMs: number): number => {
    const first = utcOffsetMinutes(FIRST_PLACE, instantMs);
    if (first === null) throw new Error(`The first place (${FIRST_PLACE}) has no clock in the place list.`);
    return first;
  };
  const offsetOf = (placeId: string, instantMs: number): number => {
    const read = (options.utcOffsetMinutes ? options.utcOffsetMinutes(placeId, instantMs) : null) ?? utcOffsetMinutes(placeId, instantMs);
    if (read === null) return address.mode === 'capture' ? firstPlaceOffset(instantMs) : offsetHeld ?? firstPlaceOffset(instantMs);
    offsetHeld = read;
    return read;
  };
  /** The start with no recorded day: the real instant in Live data, else the instant of the set in view, at the hour `time` names. */
  const startWithout = (of: Address): number => {
    let start = of.data === 'live' && options.realStartMs !== null ? options.realStartMs : setInstant(of);
    if (of.time !== null) {
      const local = minutesOfLocalDay(start, offsetOf(of.place, start));
      start += (of.time - local) * 60000;
    }
    return start;
  };
  const worldStartOf = (of: Address): number => {
    if (of.recorded === null) return startWithout(of);
    // A refused day's address is read as if `recorded` were not given: its `kind` and `time` are not there to be ignored.
    const without = startWithout(of);
    return recordedInstant(of, without) ?? without;
  };
  const worldStart = (): number => worldStartOf(address);
  let worldMs = worldStart();
  // What is held between frames: the state shown and the moves running (src/motion/mover.ts).
  let mover: Mover = moverAt(shownOf(address));
  // The hours' hand and the Map's time bar, live (src/motion/hand.ts). A jump in capture clears both: the hour shown is not in the address.
  let hand: Hand | null = null;
  let timeBarPlayedAt: number | null = null;
  /** World time before the hand and the time bar are added: the time now. */
  let nowMs = worldMs;
  const HOUR_MS = 3600000;
  /** Hours the world is shown from the time now: the sky's hour under the hand, and on the Map the knob of the time bar. */
  const hoursFromNow = (): number => {
    if (hand) {
      hand = handAdvance(hand, motionBars);
      // Back on now with the sky caught up: the hand rests.
      if (hand.lastTouchBars === null && !hand.dragging && hand.skyHour === hand.nowHour) hand = null;
    }
    const bar = address.route === 'map' ? timeBarAt(timeBarPlayedAt, motionBars, { reducedMotion: mover.reducedMotion }).hoursFromNow : 0;
    return (hand ? handRead(hand, motionBars).skyHoursFromNow : 0) + bar;
  };
  // The film's cues and its scripted hand, held until set again; the moves the events are told of; the turned view.
  let cues: readonly FilmCue[] | null = null;
  let handScript: Omit<HandScript, 'nowHour'> | null = null;
  let eventMoves: EventMove[] = [];
  let events: RunningEvent[] = [];
  let eventsDrawn: RunningEvent[] = [];
  let turn: ViewTurn = VIEW_AT_REST;
  let turnReleasedAt: number | null = null;
  // The pointer's answer (12.10): where the answer stood when the pointer last moved, the place it moved to, and the bar it moved on.
  const REST: Breath = { sideMm: 0, heightMm: 0 };
  let answerFrom: Breath = REST;
  let pointerPlace: PointerPlace = { across: 0, down: 0 };
  let pointerMovedAt = 0;
  const answerNow = (): Breath => answering(answerFrom, pointerPlace, beatsOfBars(Math.max(motionBars - pointerMovedAt, 0)), mover.reducedMotion);
  const pointTo = (place: PointerPlace) => {
    answerFrom = answerNow();
    pointerPlace = place;
    pointerMovedAt = motionBars;
  };
  // The opening (9.3): live it counts from the first frame a visitor has seen, not from the making of the page's clock: what the
  // page costs before its first picture is no part of the opening. The count stands at 0 until a live frame starts after
  // `OPENING_COUNTS_AFTER_FRAMES` were drawn (the first frame's own cost is paid by then). In capture the address holds its beat.
  let openingForm: OpeningForm | null = address.mode === 'capture' ? null : options.opening ?? null;
  /** The motion bar the live opening counts from, and the live frames drawn so far. */
  let openingZeroBars = 0;
  let liveFramesDrawn = 0;
  let openingDataAt: number | null = null;
  let openingWasRead = false;
  /** The opening as the events are told of it. */
  let openingTold: EventMove | null = null;
  /** Pressure's needle as last seen, for its tap when the reading changes (src/scenes/pressure/alive.ts, `needleHeld`). */
  let needleTold: NeedleHeld | null = null;
  const dataOnHand = (): boolean => address.state !== 'first-open' && (options.values ? options.values(address, worldMs) !== null : true);
  const openingRead = (): OpeningRead | null => {
    if (address.mode === 'capture') {
      return address.opening === null ? null : openingAt({ form: 'first', beats: address.opening, dataAtBeats: dataOnHand() ? 0 : null, reducedMotion: mover.reducedMotion });
    }
    if (openingForm === null) return null;
    const beats = beatsOfBars(Math.max(motionBars - openingZeroBars, 0));
    // Data on hand on the first frame the opening is read was there from the start: the turn is in time, as written. Data that comes later comes on its own beat.
    if (openingDataAt === null && dataOnHand()) openingDataAt = openingWasRead ? beats : 0;
    openingWasRead = true;
    const read = openingAt({ form: openingForm, beats, dataAtBeats: openingDataAt, reducedMotion: mover.reducedMotion });
    if (read === null) openingForm = null;
    return read;
  };
  /** The bar the opening began on: live the bar its count starts from; in capture the bar that many beats before the frame. */
  const openingStartBars = (read: OpeningRead) => (address.mode === 'capture' ? motionBars - barsOfBeats(read.beats) : openingZeroBars);
  let blueHeld: { pixels: Uint8Array; width: number; height: number } | null = null;
  const bluePicture = (width: number, height: number): Uint8Array => {
    if (!blueHeld || blueHeld.width !== width || blueHeld.height !== height) {
      const pixels = new Uint8Array(width * height * 4);
      const [red, green, blue] = OPENING_BLUE;
      for (let i = 0; i < pixels.length; i += 4) {
        pixels[i] = red;
        pixels[i + 1] = green;
        pixels[i + 2] = blue;
        pixels[i + 3] = 255;
      }
      blueHeld = { pixels, width, height };
    }
    return blueHeld.pixels;
  };
  /** Reduced motion as the page asked for it: a jump takes this, never what an earlier move was told. */
  let reducedAsked = false;
  let barSeconds = liveSecondsOfBars(1);
  /** The minutes of the local day at an instant, by the clock of the place the frame is at or on its way to. */
  const localMinutes = (instantMs: number): number => minutesOfLocalDay(instantMs, offsetOf(moverTarget(mover).address.place, instantMs));
  const scripted = (): HandRead | null => (handScript ? handScripted({ ...handScript, nowHour: localMinutes(worldStartNow()) / 60 }, motionBars) : null);
  /** The hours the address holds ahead (capture's `ahead`): through a move they glide from one state's to the next. */
  const aheadOf = (of: Address): number => (of as Address & { hoursAhead?: number }).hoursAhead ?? 0;
  const aheadNow = (): number => moverNumber(mover, motionBars, (shown) => aheadOf(shown.address));
  const held = (): HandRead | null => (aheadNow() !== 0 ? handHeld(localMinutes(worldStartNow()) / 60, aheadNow()) : null);
  /** Capture: the address's own instant, with the film's hours when it turns them, or the hours the address holds ahead. */
  const captureWorldMs = (): number => worldStartNow() + (scripted()?.skyHoursFromNow ?? aheadNow()) * HOUR_MS;
  const nowHour = (): number => localMinutes(nowMs) / 60;
  /** The world time's start through the moves running: it glides from one state's to the next and never steps. */
  const worldStartNow = (): number => moverSkyNumber(mover, motionBars, (shown) => worldStartOf(shown.address));

  const renderer = createRenderer(canvas, { ...css, pixelRatio: pixelRatio() });
  const random = createRandom(config.seed);
  // In capture `diag=heavy` shows the heavy test scene and `diag=interface` shows no world (D19). Everything else is the stage.
  const view = (): View => {
    if (address.mode !== 'capture') return 'stage';
    return import.meta.env.DEV && diagnostic === HEAVY_VIEW ? HEAVY_VIEW : diagnostic === INTERFACE_VIEW ? INTERFACE_VIEW : 'stage';
  };
  let built: View = 'stage';
  let world: World | null = null;
  let heavy: TestWorld | null = null;
  // A scene reads its random streams while it is built, and never after: the
  // streams are sealed again before a frame is drawn.
  const buildWorld = () => {
    built = view();
    if (built === INTERFACE_VIEW) return;
    unsealRandom();
    if (import.meta.env.DEV && built === HEAVY_VIEW) {
      heavy = createTestWorld({ renderer: renderer.three, config, seed: random.seed, width: css.width, height: css.height, pixelRatio: pixelRatio(), capture: address.mode === 'capture' });
    } else {
      // `drawer` (the seam's `WorldOptions.drawer`): spread, so it stands before and after the world's options hold the name.
    world = createWorld({ renderer: renderer.three, config, seed: random.seed, ...(options.drawer ? { drawer: options.drawer } : {}) });
    }
    sealRandom();
  };
  let disposed = false;
  const disposeWorld = () => {
    world?.dispose();
    heavy?.dispose();
    world = null;
    heavy = null;
  };
  buildWorld();

  const tier = (): 'final' | Level => (address.mode === 'capture' && !levelSet ? 'final' : level);

  /** One state staged at this frame's two times. */
  /** The hand as this frame reads it: the film's script, else the hand under the finger or let go, else the hours the address holds ahead. */
  const handNow = (): HandRead | null => scripted() ?? (hand ? handRead(hand, motionBars) : held());
  /** The hour touched: the hand's shown hour, in the local day (0 to 24), while the hours are turned, held ahead or coming back; else null. */
  const hourTouched = (): number | null => {
    const read = handNow();
    return read && !read.atNow ? (((read.shownHour % HOURS_PER_DAY) + HOURS_PER_DAY) % HOURS_PER_DAY) : null;
  };
  /**
   * The Map's box in degrees, read off the staged slab; the runtime holds no geography of its own. The box the frame
   * sees (`values.seen`, tests/map-seen.test.ts) where the slab gives it, the whole land's (`values.box`) where it
   * does not: on iPhone the frame sees a part of the land, and what the values say of the Map is said of that part
   * (fault 129; the lead's order of Dec 6, 2026, 12:27 PM MT).
   */
  const mapBox = (): DrawnInfo['mapBox'] => {
    // A live page: the layout the page has taken; the mover is told it only at the next drawn frame (fault 290 b). The address stays the
    // mover's, so the box is said of the Map the frame draws and of no screen a move has not reached.
    const target = address.mode === 'capture' ? moverTarget(mover) : { ...moverTarget(mover), layout: shownOf(address).layout };
    if (target.address.route !== 'map') return null;
    const slab = stageShown(target).objects.find((one) => one.id === MAP_SLAB);
    const values = slab?.values as Record<string, unknown> | undefined;
    const box = values?.seen ?? values?.box;
    if (!Array.isArray(box) || box.length !== MAP_BOX_ORDER.length || !box.every((one) => typeof one === 'number')) return null;
    const degrees = Object.fromEntries(MAP_BOX_ORDER.map((name, at) => [name, box[at] as number])) as Record<(typeof MAP_BOX_ORDER)[number], number>;
    return { layout: target.layout, ...degrees };
  };
  // The Map's hand (8.2; O16). The lens is the stage's own projection for this frame; the view goes through it as text, as an address
  // names one, with decimals enough for the slopes the hand takes.
  const mapFrame = (): MapFrame => ({ layout: layout(), width: css.width, height: css.height, ...(frameLayoutOf(css.width, css.height, before) === 'short' ? { short: true } : {}) });
  const mapLens = (): MapLens => {
    const format = mapFrame();
    return {
      width: format.width,
      height: format.height,
      pointOf: (view, latDeg, lonDeg) => mapPointOf({ config, format, address: { view: mapViewText(view, MAP_LENS_DECIMALS) } }, latDeg, lonDeg),
      held: (view) => mapViewOf(mapViewText(view, MAP_LENS_DECIMALS), format, config),
    };
  };
  const mapViewNamed = (view: string | null): MapViewAt => mapViewOf(view, mapFrame(), config);
  const mapHand = createMapHand({
    live: () => clock !== null && address.mode === 'live' && address.route === 'map',
    inMove: () => mover.legs.length > 0,
    reducedMotion: () => mover.reducedMotion,
    bars: () => motionBars,
    lens: mapLens,
    // The view the stage's camera has: with none written, the opening view's seat by the place in view (`mapViewAsked`, the stage's line, Dec 11, 2026).
    base: () => mapViewNamed(mapViewAsked(address, options.values ? options.values(address, worldMs) : null, mapFrame(), config)),
  });
  /** The address as the stage and the face are asked with it: the Map's with the hand's view, while the hand holds one. */
  const seenAddress = (one: Address): Address => {
    const view = one.route === 'map' ? mapHand.view() : null;
    return view ? { ...one, view: mapViewText(view) } : one;
  };
  /**
   * The move the interface is told of for the canvas (the face's instant). Under reduced motion (kit/spec/MOTION.md 9.2, D53) a
   * move is a fade of two whole canvases, the held one and the live one, so the live one is asked for with no move: the arrived
   * face stands on it whole and the blend alone brings it in. Told the fade, the interface stages its own arrival by the fade's
   * share (the Back pill's panel, the lit pill), and that part of the canvas is faded twice.
   */
  const moveForFace = (): MoveNow | null => {
    const move = moveNow(mover, motionBars);
    return move !== null && move.move.name === 'reduced-fade' ? null : move;
  };
  /** The Places cells are asked once at a time: a staging asked for from inside the page's answer carries none. */
  let placesAsked = false;
  /** The interface's own places on the frame for a state staged: the hour ring, the week row, the Places cells. */
  const seamsOf = (shown: Shown): FormatSeams => {
    const asked = placesAsked;
    placesAsked = true;
    try {
      return formatSeams(
        { ring: options.ring, week: options.week, places: asked ? null : options.places },
        shown.address,
        // A Short frame's seams are asked with its own layout too (the keeper's line, Dec 12, 2026): the Places cells are Short's own.
        { width: css.width, height: css.height, layout: shown.layout, ...(unstagedLayoutOf(css.width, css.height, before) === 'short' ? { own: 'short' as const } : {}) },
        () => ({ motionBars, worldMs, move: moveForFace(), opening: openingRead(), worldMinutes: minutesOfLocalDay(worldMs, offsetOf(shown.address.place, worldMs)), late: lateNumbers(lateBy.get(formatAddress(shown.address)), motionBars) }),
      );
    } finally {
      placesAsked = asked;
    }
  };
  /** What the stage is asked with for a state shown: the one input of `stageFrame`, and of the stage's `openingCloud`. */
  /** The hour ring's word in a move (`ringInstantOf`): the instant, the place's offset at it and the state's values at it; nothing at rest. */
  const ringOf = (shown: Shown): Pick<Parameters<typeof stageFrame>[0], 'ring'> => {
    const ms = ringTurnedBack(ringInstantOf(mover, motionBars, worldMs, worldStartNow(), (one) => worldStartOf(one.address)), worldMs, handNow()?.skyHoursFromNow ?? 0);
    return ms === null ? {} : { ring: { worldMs: ms, utcOffsetMinutes: offsetOf(shown.address.place, ms), values: options.values ? options.values(shown.address, ms) : null } };
  };
  /**
   * The change of size the frame is in (`WorldFormat.reflow`, src/core/frame.ts): the layout left, the layout arrived at and the place
   * in the move by its own word. Null at rest, in every other move and under reduced motion. Handed to a staging's input and to the
   * frame drawn under the same names (the lead's rulings of Dec 9, 2026, 11:06 AM and 11:41 AM MT).
   */
  /**
   * LAB (stop 00): while `drawStand` draws, the layout left. The frame it draws is the size move's first frame with its work sized by
   * the layout the world stands made for, so that no pipeline is made anew in that turn (src/world/pipeline.ts, `madeFor`: a pipeline is
   * made for a layout). MEASURED Dec 11, 2026, 10:39 AM MT on software GL: that turn took 3,195 ms with the layout arrived at; the state
   * left drawn alone took 178 ms. That the pipeline is the cost is read from the text, not measured. Null at every other frame.
   */
  let standLeft: Layout | null = null;
  /**
   * Row 568 (MEASURED Dec 13, 2026 on a visitor's own window, Now, 1194 by 834 set to 393 by 852 in one step, the page's clock held and
   * stepped: the world folded from the layout left staged on the narrower window, a third of its size in the window's top, and its ring
   * lay on the hero and its day row on the hero's line for the first 2,125 ms of the move, while the interface stood at rest by its own
   * cut, src/ui/frame/slide.ts). The layout a jump arrived at (`resize`, `jump`), or null: in the size move to it the camera and the
   * bodies are the state arrived at, staged alone, from the first frame. The move itself runs on (the interface's clocks read it), and
   * every number kept by a layout's name still mixes by its share (`reflowNow`). A step of layout that is no jump sets it back to null.
   */
  let sizeCut: Layout | null = null;
  /** Row 568: the size move in hand is a jump's (`sizeCut`), so nothing of the world travels in it. False under reduced motion and in every other move. */
  const cutNow = (): boolean => sizeCut !== null && !mover.reducedMotion && moverTarget(mover).layout === sizeCut && moveNow(mover, motionBars)?.move.name === 'size-to-size';
  const reflowNow = (): { reflow?: { from: Layout; to: Layout; share: number; beat?: number; beats?: number; ran?: number; whole?: number } } => {
    const moving = moveNow(mover, motionBars);
    if (moving === null || moving.move.name !== 'size-to-size') return {};
    // LAB (B of the gate of adf42e78; the lead's ruling of Dec 11, 2026, 8:16 AM MT): the move's first instant is the left address drawn
    // alone, so the ring's clock (`beat`, `beats`) is handed from the first share over 0, as the page lays the layout arrived at from
    // there (src/app/main.tsx, `arrives`). At share 0 the stage reads no clock and stages each end as it rests.
    // Row 568 (MEASURED Dec 13, 2026, a visitor's window, 1408 by 792 set to 393 by 852 in one step): a jump's first frame is the layout
    // arrived at, so with no clock at share 0 its ring stood whole on that frame, through the walk after it, and was gone on the next.
    // In a jump the clock is handed from share 0.
    // D1184 (RAIN's seam): `ran` and `whole` are the move's own beats run and its whole length in PLAIN BEATS OF MOTION TIME, of the move as it
    // truly runs (the live road lengthens a move by up to a beat to end on a beat, `moveEndBars`; the film's road and a way back inside a
    // slide do not), not the ring's rescaled clock and not the written length: `whole - ran` is the motion time left to the move's last
    // instant. At every share. The leg is the mover's newest running one, as `moveNow` finds it.
    const leg = [...mover.legs].reverse().find((one) => legState(one, motionBars).running);
    const whole = leg ? beatsOfBars(moving.state.endBars - leg.startedAtBars) : moving.move.lengthBeats;
    const ring = ringClock(moving.move, moving.state), clock = moving.state.share > 0 || cutNow() ? { beat: ring.beat, beats: ring.beats } : {};
    return { reflow: { from: moving.move.from as Layout, to: moving.move.to as Layout, share: moving.state.travels.find((one) => one.name === 'camera')?.place ?? moving.state.place, ...clock, ran: moving.state.share * whole, whole } };
  };
  const inputOf = (shown: Shown): Parameters<typeof stageFrame>[0] => ({
      address: seenAddress(shown.address),
      ...ringOf(shown),
      // The seam's `under` (the screen Search lies on); spread, so it stands before and after the seam's type holds the field.
      ...(shown.under ? { under: shown.under } : {}),
      // Now's hour mark (agreed with the stage's and the frame's builders): the hour of the place's local day the point of light stands on; null when the hours are not turned.
      ...{ hourTouched: hourTouched() },
      format: { layout: shown.layout, width: css.width, height: css.height, pixelRatio: pixelRatio(), tier: tier(), capture: address.mode === 'capture', diagnostic, ...(frameLayoutOf(css.width, css.height, before) === 'short' ? { short: true } : {}), ...(frameLayoutOf(css.width, css.height, before) === 'glance' ? { glance: true } : {}), ...(address.closeup !== null ? { closeup: address.closeup } : {}), ...seamsOf(shown), ...reflowNow() },
      motionBars,
      worldMs,
      place: { id: shown.address.place, ...FIRST_PLACE_AT, utcOffsetMinutes: offsetOf(shown.address.place, worldMs) },
      values: options.values ? options.values(shown.address, worldMs) : null,
      // The stage's word (src/scenes/contract.ts, `fromSource`; D591): these values are a source's, so none on a Live address is no weather known.
      fromSource: options.values !== undefined,
      config,
      // Reduced motion (law M10) as the mover holds it: the stage has reduced forms of its own (a close view's row comes as one fade), so it is told with every frame it stages (fault 117).
      reducedMotion: mover.reducedMotion,
  });
  /**
   * Values that land late (kit/PROGRESS.md O20, D222; src/motion/late.ts), on a live page only: by the address of a state, what
   * the page's clock has met of its values. A state never met without its values has no entry. In capture, on the film and while
   * the opening runs (it takes its data up on its own beat) there is none.
   */
  const lateBy = new Map<string, Late>();
  /** The bar the arrival of a state's late values is done on, once it is known (the staging names it). */
  const lateDoneBars = new Map<string, number>();
  const lateKey = (shown: Shown): string => formatAddress(shown.address);
  /** Once a live frame, before it is drawn: every state the mover holds meets its values. */
  const meetLate = () => {
    if (!options.values || openingForm !== null) {
      lateBy.clear();
      lateDoneBars.clear();
      return;
    }
    const held = [mover.shown, ...mover.legs.flatMap((leg) => [leg.from, leg.to]), moverTarget(mover)];
    // Under reduced motion a fade under way is let end first: the values are taken up on its last beat or the next after it, and fade in alone.
    const fading = mover.reducedMotion ? mover.legs.filter((leg) => leg.move.name === 'reduced-fade').map((leg) => legState(leg, motionBars).endBars) : [];
    const takeUpFrom = Math.max(motionBars, ...fading);
    const keys = new Set<string>();
    for (const shown of held) {
      const key = lateKey(shown);
      if (keys.has(key)) continue;
      keys.add(key);
      const done = lateDoneBars.get(key);
      const met = done !== undefined && motionBars >= done ? undefined : lateMet(lateBy.get(key), options.values(shown.address, worldMs) !== null, takeUpFrom);
      if (met) lateBy.set(key, met);
      else {
        lateBy.delete(key);
        lateDoneBars.delete(key);
      }
    }
    // A state the mover holds no longer is forgotten: met again, it is met as new.
    for (const key of [...lateBy.keys()]) if (!keys.has(key)) {
      lateBy.delete(key);
      lateDoneBars.delete(key);
    }
  };
  /** Where the arrival of a state's late values stands on this frame; null: it has none running (no entry, not taken up yet, or done). */
  const lateOf = (shown: Shown, input: Parameters<typeof stageFrame>[0]): { without: WorldFrame; state: NonNullable<ReturnType<typeof lateState>> } | 'missing' | null => {
    const entry = lateBy.get(lateKey(shown));
    if (!entry || input.values === null) return null;
    if (entry.takenAtBars === null || motionBars < entry.takenAtBars) return 'missing';
    const done = lateDoneBars.get(lateKey(shown));
    if (done !== undefined && motionBars >= done) return null;
    const without = stageFrame({ ...input, values: null });
    const state = lateState(entry, without.air.kind, stageFrame(input).air.kind, motionBars, mover.reducedMotion);
    if (state === null) return 'missing';
    lateDoneBars.set(lateKey(shown), state.endBars);
    return state.done ? null : { without, state };
  };
  /**
   * THE SHADE'S BOX IN A MOVE IS MEASURED ON THE REST SEAT (fault row 595; SKY's one-change lab and the lead's D1255, Dec 13, 2026).
   * A frame staged alone measures the shade's keep-out before the heroes' rise is written (src/scenes/index.ts: "the shade under the
   * type and the falls read the rest seat"); the mover's fold of a frame carries the objects with the rise on. Handed as they were,
   * the box stood up to the rise away from the rest's own while the mover staged (SKY MEASURED 1.857 px, iPhone to Desktop), and the
   * world kept what it built from it. Both callers of `shadeInMove` hand the fold's camera and its objects with the rise taken off.
   */
  const shadeSeat = (staged: { camera: WorldFrame['camera']; objects: readonly WorldFrame['objects'][number][] }): { camera: WorldFrame['camera']; objects: readonly WorldFrame['objects'][number][] } =>
    ({ camera: staged.camera, objects: hoverRest(staged.objects, motionBars) });
  const stageShown = (shown: Shown, falls?: FallWords): WorldFrame => {
    // The stage's two words of a fall that stops and starts in a move (the mover says them, src/motion/mover.ts); none at rest.
    const input = falls ? { ...inputOf(shown), weatherEnded: falls.weatherEnded, weatherStartedBeats: falls.weatherStartedBeats } : inputOf(shown);
    if (lateBy.size === 0) return stageFrame(input);
    const late = lateOf(shown, input);
    if (late === null) return stageFrame(input);
    // Met without its values and not taken up yet: the state stands as it stood without them, to the beat.
    if (late === 'missing') return stageFrame({ ...input, values: null });
    const valued = stageFrame(input);
    const staged = lateStaged(
      { camera: late.without.camera, air: late.without.air, objects: [...late.without.objects] },
      { camera: valued.camera, air: valued.air, objects: [...valued.objects] },
      late.state,
    );
    // The shade of the arrival is the shade of the instant, as in a move (src/scenes/shade.ts, `shadeInMove`): its depth from the state
    // without its values to the valued state's, by the place a number goes across one move (`numberPlace`).
    const from = late.without.shade?.depth ?? 0, to = valued.shade?.depth ?? 0;
    return { ...valued, camera: staged.camera, air: staged.air, objects: staged.objects, shade: shadeInMove(valued.shade ?? late.without.shade, valued.format, shadeSeat(staged), from + (to - from) * numberPlace(late.state)) };
  };

  /**
   * The one object the world draws this frame from, staged through the mover.
   * With no move running it is the staging of the state shown. In a move the
   * camera, the air and the objects are the two stagings folded by the move
   * (src/motion/stageMove.ts); the rest is the frame of the state arrived at.
   */
  const frameNow = (): WorldFrame => {
    // At rest the frame is the state shown, staged alone: no move runs and no fall of a move just done is still said.
    if (!moverStages(mover, motionBars)) return stageShown(mover.shown);
    const arrived = stageShown(moverTarget(mover));
    // Row 568: in the size move a jump began nothing of the world travels (`sizeCut`).
    const cut = cutNow();
    const staged = cut ? { camera: arrived.camera, air: arrived.air, objects: [...arrived.objects] } : moverStaged(mover, motionBars, (shown, falls) => {
      const frame = stageShown(shown, falls);
      return { camera: frame.camera, air: frame.air, objects: [...frame.objects] };
    });
    // The place of the frame in a move is the place of the instant (M11; `moverPlace`): the sun and the light stand by it, so the start of a
    // move between two places is the left address drawn alone, and nothing of the light steps on its first frame.
    const alone = new Map<Shown, WorldFrame>();
    const aloneOf = (shown: Shown): WorldFrame => {
      const known = alone.get(shown);
      if (known) return known;
      const frame = stageShown(shown);
      alone.set(shown, frame);
      return frame;
    };
    const placeOf = (shown: Shown): WorldFrame['place'] => aloneOf(shown).place;
    // The shade of the frame in a move is the shade of the instant (src/scenes/shade.ts, `shadeInMove`): its keep-out by the camera and the
    // glass as the mover folds them, its depth each end's at that end's own instant (the frame's less the start the mover carries) and
    // carried as a number is, so the start is the left address's own shade and nothing steps, through a night of the glide or not.
    // Where the arrived state carries none, the state shown's stands in for its blocks and its fall-off, and the depth goes to 0.
    // A state of the move that keeps the sculpture's box beside one that keeps none (Now and Places): the box crosses, it does not go at one frame (kit/FAULTS.md row 610).
    const boxes = [mover.shown, ...mover.legs.map((leg) => leg.to)].map((shown) => (aloneOf(shown).shade?.keep.length ?? 0) > 0);
    const shade = shadeInMove(arrived.shade ?? aloneOf(mover.shown).shade, arrived.format, shadeSeat(staged), moverNumber(mover, motionBars, (shown) => shadeDepthAt(inputOf(shown), worldMs - worldStartNow() + worldStartOf(shown.address))), boxes.includes(true) && boxes.includes(false));
    // The frame's layout in a move is the layout of the instant (D58, R04), as `info().layout` says it: the world sizes its work by it,
    // so the start of a move between two sizes is the left address drawn alone and its end the arrived one.
    // Beside it, through a move between two layouts: the layout left, the one arrived at and the place in the move (`WorldFormat.reflow`),
    // for every set of numbers kept by a layout's name; absent in every other move, as at rest.
    return { ...arrived, format: { ...arrived.format, layout: standLeft ?? layout(), ...reflowNow() }, place: moverPlace(mover, motionBars, placeOf), camera: staged.camera, air: staged.air, objects: staged.objects, skyFrom: skyFromNow(), skyEnds: skyEndsNow(), shade };
  };
  /**
   * The leaving end of a cross-over (O27; kit/spec/MOTION.md, lines 1129 and 1130), whole: its place, its instant, its heading and
   * its air as it stands drawn alone at this frame's two times, with its share of the mix. Null outside such a move, and while the
   * cross-over is not handed (`SKY_CROSSES_OVER`, src/motion/settings.ts).
   */
  const skyFromNow = (): WorldFrame['skyFrom'] => {
    const sky = moverSkyFrom(mover, motionBars);
    if (sky === null) return null;
    const world = worldMs;
    // The leaving end's own instant: as far past its start as the frame's instant is past the arriving end's.
    const leftMs = world - worldStartNow() + worldStartOf(sky.from.address);
    worldMs = leftMs;
    try {
      const left = stageShown(sky.from);
      return { place: left.place, worldMs: leftMs, headingDeg: left.camera.headingDeg, air: left.air, share: sky.share };
    } finally {
      worldMs = world;
    }
  };
  /**
   * The two ends of a cross-over of the sky (`WorldSkyEnds`, src/core/frame.ts), each whole as it stands drawn alone at this frame's
   * two times, at its own instant: as far past its own start as the frame's instant is past the frame's. Null outside such a move.
   */
  const skyEndsNow = (): WorldFrame['skyEnds'] => {
    const sky = moverSkyEnds(mover, motionBars);
    if (sky === null) return null;
    const world = worldMs, past = world - worldStartNow();
    const endOf = (shown: Shown) => {
      worldMs = past + worldStartOf(shown.address);
      const end = stageShown(shown);
      return { place: end.place, worldMs, headingDeg: end.camera.headingDeg, air: end.air };
    };
    try {
      return { from: endOf(sky.from), to: endOf(sky.to), share: sky.share, startBars: sky.startBars };
    } finally {
      worldMs = world;
    }
  };
  /** The moves the events are told of: those running, and those ended less than one schedule ago. */
  const tellEventsOfMoves = () => {
    for (const leg of mover.legs) {
      const state = legState(leg, motionBars);
      // Row 570: a move turned inside itself, any number of times, is one record (src/motion/events.ts, `moveTold`).
      const known = moveTold(eventMoves, leg, motionBars, mover.legs.length === 1);
      if (known) known.endBars = state.endBars;
      else eventMoves.push({ startBars: leg.startedAtBars, endBars: state.endBars, spec: leg.move, fromKind: stageShown(leg.from).air.kind, toKind: stageShown(leg.to).air.kind, reduced: leg.move.name === 'reduced-fade' });
    }
    eventMoves = movesRemembered(eventMoves, motionBars);
  };
  /** Hover and pressed (9.6): the things touched, by id. */
  const touched = new Map<string, Touched>();
  const touchHand: TouchHand = {
    hover(id, atBars = motionBars) {
      for (const [other, one] of touched) if (other !== id && one.input.hoverSinceBars !== null) touched.set(other, touchLeave(one, atBars));
      if (id !== null) touched.set(id, touchHover(touched.get(id) ?? null, id, atBars));
    },
    press(id, xPx, yPx, atBars = motionBars) {
      touched.set(id, touchPress(touched.get(id) ?? null, id, [xPx, yPx], atBars));
    },
    release(atBars = motionBars, over = null) {
      for (const [id, one] of touched) touched.set(id, touchRelease(one, atBars, id === over));
    },
    read(id) {
      const one = touched.get(id);
      return one ? touchedAt(one, motionBars) : null;
    },
    under(xPx, yPx) {
      const frame = frameNow();
      return objectUnder(frame.objects, frame.camera, css.height, xPx, yPx);
    },
  };
  /** Scroll (9.7). */
  let scroll: Scroll = null;
  const scrollHand: ScrollHand = {
    drag(px, minPx, maxPx) {
      scroll = { under: px, minPx, maxPx };
    },
    letGo(pxPerBeat, atBars = motionBars) {
      if (scroll !== null && 'under' in scroll) scroll = { stop: scrollStop(scroll.under, pxPerBeat, scroll.minPx, scroll.maxPx, atBars) };
    },
    read: () => scrollAt(scroll, motionBars, mover.reducedMotion),
  };
  /** The objects of the frame drawn last, as handed to the world: what a page proof reads beside the pixels. */
  let objectsDrawn: readonly WorldObject[] = [];
  /** The format and the camera of the frame drawn last, as handed to the world (the camera with its own life on it): the ring's page proof reads them (O13). */
  let seenDrawn: { format: WorldFrame['format']; camera: WorldFrame['camera']; place: WorldFrame['place']; air: WorldFrame['air']; worldMs: number; skyFrom: WorldFrame['skyFrom'] } | null = null;
  /** The face of the frame drawn last, as handed to the world; null when no face is given. */
  let faceDrawn: Face | null = null;
  /** The address the interface stands on at this instant: in a move the leaving one until half of it, then the arriving one (D120); a reduced fade's live picture is the arrived state's. */
  const faceAddress = (): Address => {
    const moving = moveNow(mover, motionBars);
    if (!moving) return moverTarget(mover).address;
    return moving.move.name !== 'reduced-fade' && !mapStepAlone(moving.from, moving.to) && moving.state.share < FACE_TURNS_AT_SHARE ? moving.from : moving.to;
  };
  /**
   * Now to an instrument and back (9.4; the lead's ruling D256 i 3; src/motion/glyph.ts): the reading's glyph is carried by the move, from
   * its place on Now's face at rest to the middle of the instrument's hero as this frame's camera sees it, and clouds into the instrument.
   * Asked inside `withFace`, so the face is asked a second time for Now at rest (no move), with the clock of this frame.
   */
  const glyphCarried = (frame: WorldFrame, icons: readonly WorldIcon[], size: FaceSize): readonly WorldIcon[] => {
    if (!options.face) return icons;
    const leg = [...mover.legs].reverse().find((one) => legState(one, motionBars).running);
    const carry = leg ? glyphCarry(leg.move, legState(leg, motionBars)) : null;
    if (!leg || !carry) return icons;
    const [home, instrument] = carry.home === 'from' ? [leg.from, leg.to] : [leg.to, leg.from];
    const rest = options.face(seenAddress(home.address), size, { motionBars, worldMs, move: null, opening: null, worldMinutes: localMinutes(worldMs), late: lateNumbers(lateBy.get(formatAddress(home.address)), motionBars) })
      .icons.find((one) => one.id === readingGlyphId(carry.instrument));
    if (!rest) return icons;
    const middle = heroMiddle(stageShown(instrument).objects, carry.instrument);
    return withGlyphCarried(icons, rest, middle ? pointOnFrame(middle, frame.camera, css.height) : null, carry);
  };
  /** A face is asked once at a time: a staging asked for from inside the interface's answer gets the stage's own, so the two cannot call each other without end. */
  let faceAsked = false;
  /** The frame with the interface's face on it. No face given: the frame itself, untouched. */
  const withFace = (frame: WorldFrame, held: Address | null = null): WorldFrame => {
    if (!options.face || faceAsked) return frame;
    // A held picture is the old address's, with the old place's clock; any other is the standing address's, with the clock `info()` reads.
    const of = seenAddress(held ?? faceAddress());
    const worldMinutes = held ? minutesOfLocalDay(worldMs, offsetOf(held.place, worldMs)) : localMinutes(worldMs);
    faceAsked = true;
    try {
      // LAB (stop 00): the face of the frame drawn at a step is the face of the layout arrived at, as the move's first frame has it; the
      // layout left is handed to the world alone (`standLeft`).
      // A short or a very small frame is staged by the nearest of the three; its face is its own layout's (`FaceSize.own`).
      const own = unstagedLayoutOf(css.width, css.height, before);
      const size: FaceSize = { width: css.width, height: css.height, layout: standLeft !== null ? layout() : frame.format.layout, ...(own !== null ? { own } : {}) };
      const face = options.face(of, size, { motionBars, worldMs, move: held ? moveNow(mover, motionBars) : moveForFace(), opening: openingRead(), worldMinutes, late: lateNumbers(lateBy.get(formatAddress(held ?? faceAddress())), motionBars) });
      return { ...frame, panels: face.panels, icons: held ? face.icons : glyphCarried(frame, face.icons, size), shade: shadeWithBlocks(frame.shade, face.shadeBlocks) };
    } finally {
      faceAsked = false;
    }
  };
  /**
   * The frame as drawn: the staged frame with the camera's own life on it
   * (breathing, 12.10, and a turned view, 12.9) and the events of the frame
   * beside it for the drawers that read them.
   */
  const drawnFrame = (): WorldFrame & { events: readonly RunningEvent[]; opening: { blue: number; colour: readonly [number, number, number] } | null } => {
    const staged = withFace(frameNow());
    faceDrawn = options.face ? { panels: staged.panels, icons: staged.icons } : null;
    const opening = openingRead();
    const opened = opening ? { ...staged, objects: openingObjects(staged.objects, opening, openingCloud(inputOf(moverTarget(mover)))) } : staged;
    // Hover and pressed (9.6): a touched object rises or sinks as a rigid whole and carries `touch` for its drawer.
    const frame = touched.size === 0 ? opened : { ...opened, objects: opened.objects.map((object) => (touched.has(object.id) ? objectTouched(object, touchedAt(touched.get(object.id)!, motionBars)) : object)) };
    tellEventsOfMoves();
    // The opening is a move to the events: none of the schedule inside it, and what belongs to the kind's arrival on its beats (the bow, 3.6).
    // Live it is remembered after its end as any move is, so that nothing the schedule began before it comes up half run.
    if (opening && opening.state === 'opening') {
      openingTold = { startBars: openingStartBars(opening), endBars: openingStartBars(opening) + barsOfBeats(opening.lengthBeats), spec: openingMove(opening.form), fromKind: null, toKind: frame.air.kind, reduced: mover.reducedMotion, heldFromBars: FROM_BEFORE };
    } else if (address.mode === 'capture' || (openingTold && movesRemembered([openingTold], motionBars).length === 0)) openingTold = null;
    const openingMoves: EventMove[] = openingTold ? [openingTold] : [];
    // Pressure's needle taps on arrival (MOTION 6.3, `needle.tap`; a line of the small things' builder, Dec 12, 2026; src/scenes/pressure/alive.ts): once the move that
    // brought the page has ended (the opening is one), for 2 beats, the needle passes its mark and settles back. Nothing while a move runs, with reduced motion, or in a still.
    const arrivedBars = address.route === 'pressure' && mover.legs.every((leg) => legState(leg, motionBars).done) && !mover.reducedMotion ? [...openingMoves, ...eventMoves].reduce((last, one) => (!one.reduced && one.endBars <= motionBars ? Math.max(last, one.endBars) : last), Number.NEGATIVE_INFINITY) : Number.NEGATIVE_INFINITY;
    // And when the reading changes on the page (new data, a new time shown; the same builder, the same day): from where it stands to 3 degrees past its new mark and back.
    // A change told while the arrival's tap runs takes its place. Nothing in a still (capture) or while a move runs: the new mark at once.
    // With reduced motion (the same builder, Dec 12, 2026; MOTION 6.3: "a 1-beat fade to the new angle"): no turn; the needle on the new mark comes as the one on the old mark goes.
    needleTold = needleHeld(needleTold, address.route === 'pressure' ? needleMarkDeg(frame.objects) : null, motionBars, address.mode === 'capture' || !mover.legs.every((leg) => legState(leg, motionBars).done), mover.reducedMotion);
    const changeDeg = mover.reducedMotion ? 0 : needleChangeDeg(needleTold, motionBars), fadeShare = mover.reducedMotion ? needleFadeShare(needleTold, motionBars) : null;
    const objects = fadeShare !== null && needleTold ? needleFaded(frame.objects, needleTold, motionBars) : changeDeg !== 0 ? needleTurned(frame.objects, changeDeg) : needleTapped(frame.objects, needleTapDeg(Number.isFinite(arrivedBars) ? beatsOfBars(motionBars - arrivedBars) : null, mover.reducedMotion));
    events = eventsOfFrame({ seed: config.seed, kind: frame.air.kind, motionBars, moves: [...openingMoves, ...eventMoves], cues, reducedMotion: mover.reducedMotion, screen: EVENT_SCREEN_ROUTES.includes(address.route) ? address.route : null });
    const drift = driftBounded(cameraDrift(breathing(motionBars, mover.reducedMotion), answerNow()), frame.camera, MAX_DRIFT_PX);
    // Scroll (9.7): the frame behind the panels shifts as one rigid whole; the camera stays level.
    const camera = cameraScrolled(cameraTurned(cameraWithDrift(frame.camera, drift), viewHand.read()), scrollAt(scroll, motionBars, mover.reducedMotion).scene);
    // A drawer draws an event only on the kind it names: the rest of `info().events` reaches none.
    eventsDrawn = eventsForDrawers(events, [frame.air.kind, frame.air.kindFrom, frame.air.kindTo], address.route);
    objectsDrawn = objects;
    seenDrawn = { format: frame.format, camera, place: frame.place, air: frame.air, worldMs: frame.worldMs, skyFrom: frame.skyFrom ?? null };
    // The icon's blue, for a world that lays it behind the glass (the shape agreed with the world's builder, Dec 5, 2026, 5:30 AM MT): null outside the opening.
    // Reduced motion (law M10) as the mover holds it, for the drawers that have a reduced form (`WorldFrame.reducedMotion`).
    return { ...frame, objects, camera, reducedMotion: mover.reducedMotion, events: eventsDrawn, opening: opening ? { blue: opening.blue, colour: OPENING_BLUE } : null };
  };
  /** The frames the doors are handed (`Runtime.warmPart`), each with its parts: the address at rest, whole; then the opening's first frame where one plays. Held while nothing it is made from moves. */
  let warmHeld: { key: string; frames: { frame: WorldFrame; parts: string[] }[]; elsewhere: Map<string, WorldFrame | null> } | null = null;
  const warmFrames = (): { frame: WorldFrame; parts: string[] }[] => {
    // A live page: the WHOLE address the page follows (kind and screen with the layout), which the mover is told at the next drawn frame.
    // A move's start and a step of layout walk the arriving state's doors before that frame (faults 288 i, 290 b).
    const shown = address.mode === 'capture' ? moverTarget(mover) : shownOf(address);
    const key = [built, formatAddress(faceAddress()), formatAddress(shown.address), css.width, css.height, level, worldMs, motionBars, dataOnHand()].join(' ');
    if (warmHeld?.key === key) return warmHeld.frames;
    const rest: WorldFrame = { ...withFace(stageFrame(inputOf(shown))), reducedMotion: mover.reducedMotion };
    const first = address.mode === 'capture' ? openingRead() : openingForm === null ? null : openingAt({ form: openingForm, beats: 0, dataAtBeats: dataOnHand() ? 0 : null, reducedMotion: mover.reducedMotion });
    const opened: WorldFrame[] = first ? [{ ...rest, objects: openingObjects(rest.objects, first, openingCloud(inputOf(shown))), opening: { blue: first.blue, colour: OPENING_BLUE } } as WorldFrame] : [];
    warmHeld = { key, frames: [rest, ...opened].map((frame) => ({ frame, parts: world!.partsOf(frame) })), elsewhere: new Map() };
    return warmHeld.frames;
  };
  /**
   * ELSEWHERE (the family's builder, Dec 11, 2026; STAGE's read of 10:05 PM MT). A door makes what the frame it is handed stands (src/world/index.ts, `PartDrawer.warmBuffers`), and a part the frames in
   * hand stand none of was handed the first of them all the same: on a short frame Now stands no row, and the Map and Places stand none on any frame, so the row's doors made nothing behind the cover and
   * their programs were linked inside the first move that showed the row. MEASURED on a visitor's live page (the gate on, its own clock, kind rain, 704x396, Now to This Week): 6 programs linked after
   * the tap, 5 of them the week's icons'; with this, 1 (the pillars'), and the icons' door links its 11 behind the cover. Stepped (gate off, warm whole), iPhone, the Map to Now: 3 programs at the half
   * before, none after. A part named in `WARM_ELSEWHERE` is handed, where no frame in hand stands it, the rest of the first of its screens that does, at the address in hand (kind, place, layout and all):
   * what is one tap away. Staged once and held with the frames in hand; null where none of its screens stands it either, and then the first frame in hand is handed, as before. `partsOf` is the frames'
   * in hand alone, so the lists and the bar are as they were. Its limit: the values must be on hand when the door is met (a stepped page with a held clock meets it before them and makes the plates alone).
   */
  const warmElsewhere = (part: string): WorldFrame | null => {
    const routes = WARM_ELSEWHERE[part];
    if (!routes || !warmHeld) return null;
    const held = warmHeld.elsewhere.get(part);
    if (held !== undefined) return held;
    const shown = address.mode === 'capture' ? moverTarget(mover) : shownOf(address);
    let found: WorldFrame | null = null;
    for (const route of routes) {
      if (route === shown.address.route) continue;
      const frame: WorldFrame = { ...stageFrame(inputOf({ ...shown, address: { ...shown.address, route } })), reducedMotion: mover.reducedMotion };
      if (frame.objects.some((object) => object.part === part)) { found = frame; break; }
    }
    warmHeld.elsewhere.set(part, found);
    return found;
  };
  /**
   * Whether the world laid the icon's blue itself on the frame it drew last, behind the glass, so that the opening's
   * cloud stands on it (kit/spec/SCREENS.md, R47: "the deep blue of the icon fills the frame, the glass cloud holds
   * where the icon was"). It says so in its own info, under `openingBlueDrawn`, on the world or on its pipeline;
   * while it does not, the runtime lays the blue over the whole picture and the cloud is not seen under it.
   */
  const worldLaidBlue = (): boolean => {
    const info = world!.info() as { openingBlueDrawn?: unknown; pipeline?: { openingBlueDrawn?: unknown } | null };
    return info.openingBlueDrawn === true || info.pipeline?.openingBlueDrawn === true;
  };
  /**
   * Reduced motion (D53): the fade running, or null: the newest move, when it
   * is the 1-beat fade and not done. The live picture is the state arrived
   * at, its camera at the new rest from the first frame.
   */
  const fadeNow = (): { share: number; leg: Leg } | null => {
    const last = mover.legs[mover.legs.length - 1];
    if (!last || last.move.name !== 'reduced-fade') return null;
    const state = legState(last, motionBars);
    return state.done ? null : { share: state.share, leg: last };
  };
  /** One move, told whole (capture and the film): the held frame is the old state at the bar the fade began, at its own world time. A function of the frame alone. */
  const heldFrameOfOne = (): WorldFrame => {
    const bars = motionBars;
    const world = worldMs;
    worldMs -= worldStartNow() - worldStartOf(mover.shown.address);
    motionBars = mover.legs[0].startedAtBars;
    const frame = withFace(stageShown(mover.shown), mover.shown.address);
    motionBars = bars;
    worldMs = world;
    return { ...frame, camera: cameraTurned(frame.camera, viewHand.read()), reducedMotion: mover.reducedMotion };
  };
  /**
   * Live, the picture a fade holds: the canvas as it stood on the bar the fade
   * began, with every move that ran then, a fade under way among them. So a
   * second change inside the beat of a first holds the mix the eye was on,
   * and nothing steps. It is made once, on the fade's first frame, and kept
   * to its last: the moves under it may end before it does.
   */
  let heldLive: { key: string; pixels: Uint8Array } | null = null;
  const heldLivePixels = (leg: Leg): Uint8Array => {
    const key = `${leg.startedAtBars} ${formatAddress(leg.to.address)} ${leg.to.layout} ${renderer.gl.drawingBufferWidth}x${renderer.gl.drawingBufferHeight}`;
    if (heldLive && heldLive.key === key) return heldLive.pixels;
    const now = { mover, motionBars, worldMs };
    const sinceStart = worldMs - worldStartNow();
    mover = { ...mover, legs: mover.legs.slice(0, -1), queued: null };
    // A fade over a change of the window's size: the picture before it is laid for the window as it now stands, not for
    // the one that is gone. The canvas already has the new size, and the old layout drawn into it is a squeezed picture.
    if (leg.from.layout !== leg.to.layout) mover = moverRestated(mover, (shown) => (shown.layout === leg.to.layout ? shown : { ...shown, layout: leg.to.layout }));
    motionBars = leg.startedAtBars;
    worldMs = sinceStart + worldStartNow();
    paintWorld();
    renderer.gl.finish();
    const pixels = renderer.readPixels();
    ({ mover, motionBars, worldMs } = now);
    heldLive = { key, pixels };
    return pixels;
  };
  /**
   * Reduced motion and late values (O20): the fade of the state the page is going to from its picture without its values to the
   * one with them, or null. It runs where no move's fade does; `meetLate` puts the beat it starts on after a fade under way.
   */
  let lateHolding = false;
  const lateFadeNow = (): { share: number; startedAtBars: number; key: string } | null => {
    if (lateHolding || lateBy.size === 0 || !mover.reducedMotion) return null;
    const shown = moverTarget(mover);
    const late = lateOf(shown, inputOf(shown));
    const entry = lateBy.get(lateKey(shown));
    if (late === null || late === 'missing' || late.state.move !== 'reduced-fade' || !entry || entry.takenAtBars === null) return null;
    return { share: late.state.share, startedAtBars: entry.takenAtBars, key: lateKey(shown) };
  };
  /** The picture that fade holds: the canvas on the beat the values are taken up, still without them. Made once and kept to the fade's end. */
  let heldLate: { key: string; pixels: Uint8Array } | null = null;
  const heldLatePixels = (fade: { startedAtBars: number; key: string }): Uint8Array => {
    const key = `${fade.startedAtBars} ${fade.key} ${renderer.gl.drawingBufferWidth}x${renderer.gl.drawingBufferHeight}`;
    if (heldLate && heldLate.key === key) return heldLate.pixels;
    const bars = motionBars;
    motionBars = fade.startedAtBars;
    lateHolding = true;
    try {
      paintWorld();
      renderer.gl.finish();
      heldLate = { key, pixels: renderer.readPixels() };
    } finally {
      lateHolding = false;
      motionBars = bars;
    }
    return heldLate.pixels;
  };
  const still = createStill(renderer.three);
  /** The tint's door was met (`warmPart`): once a page. */
  let tintMet = false;
  const moveInfo = (): DrawnInfo['move'] => {
    const moving = moveNow(mover, motionBars);
    return moving ? { name: moving.move.name, from: formatAddress(moving.from), to: formatAddress(moving.to), share: moving.state.share } : null;
  };

  const worldInfo = (): object => {
    if (built === INTERFACE_VIEW) return { view: built, built: false, drawn: false, says: 'The interface view: the world is neither built nor drawn; the canvas is one flat colour.' };
    if (disposed) return { view: built };
    if (import.meta.env.DEV && built === HEAVY_VIEW) return { view: built, ...heavy?.info() };
    return { view: built, ...world?.info() };
  };

  /** Which picture the still holds, so that one held through a fade is handed to it once. */
  let heldInStill: Uint8Array | null = null;
  /** The world's picture of the frame as the runtime's state now stands: the frame itself, or the mix of a fade (D53), or the blue of the opening over it. */
  const paintWorld = () => {
    const fade = fadeNow();
    const lateFade = fade ? null : lateFadeNow();
    if (fade || lateFade) {
      // The held picture first, kept as bytes; then the live one; the frame is the mix of the two at the fade's share.
      let held: Uint8Array;
      if (fade && fade.leg.film) {
        world!.draw(heldFrameOfOne());
        renderer.gl.finish();
        held = renderer.readPixels();
      } else held = fade ? heldLivePixels(fade.leg) : heldLatePixels(lateFade!);
      if (held !== heldInStill) still.hold(held, renderer.gl.drawingBufferWidth, renderer.gl.drawingBufferHeight);
      heldInStill = held;
      world!.draw(drawnFrame());
      renderer.gl.finish();
      still.fade(renderer.readPixels(), (fade ?? lateFade!).share);
      return;
    }
    // No fade runs: nothing is held any more.
    heldLive = null;
    heldInStill = null;
    if (!lateHolding) heldLate = null;
    const blue = openingRead()?.blue ?? 0;
    world!.draw(drawnFrame());
    if (blue > 0 && !worldLaidBlue()) {
      if (address.mode !== 'capture') {
        // Live: the icon's deep blue laid over the picture by the card's own blending. No picture is read back, so a live
        // frame of the opening costs the card one quad more (O17; MEASURED by the lead, Dec 5: the read back was a software frame's 7 s).
        still.tint(OPENING_BLUE, blue);
        return;
      }
      // Capture: the icon's deep blue over the picture, as one mix of two pictures (the still's shader, no blending), byte for byte as before.
      renderer.gl.finish();
      const width = renderer.gl.drawingBufferWidth;
      const height = renderer.gl.drawingBufferHeight;
      still.hold(bluePicture(width, height), width, height);
      still.fade(renderer.readPixels(), 1 - blue);
    }
  };
  // What a drawer asked for and draws nothing without (the Map's land, `World.settled` of src/world/index.ts): wait and draw again, so no frame handed out depends on when a file came.
  const settledDraw = async (): Promise<void> => { while (world?.unsettled()) { await world.settled(); draw(); } };
  /**
   * A visitor's live frames are not waited for (`liveUnwaited`): `gl.finish()` holds the page's thread until the card
   * has drawn the whole frame, every frame, so a finger pressed meanwhile is answered a frame of the card's later
   * (the lead's T4 run of Dec 28, 2026, 7:04 PM MST: 45 to 53 frames a second at rest in 3D, worst frame 167 to
   * 300 ms). The page's frame gate already keeps one frame in flight by the card's own fence (src/app/frameGate.ts).
   * A capture, a builder's page and every call that answers with a promise wait as before.
   */
  let liveUnwaited = false;
  const draw = (wait = true) => {
    if (built === INTERFACE_VIEW) {
      renderer.three.setRenderTarget(null);
      renderer.three.setClearColor(INTERFACE_VIEW_COLOUR, 1);
      renderer.three.clear(true, true, false);
    } else if (import.meta.env.DEV && built === HEAVY_VIEW) {
      heavy!.render(motionBars, localMinutes(worldMs));
    } else {
      // The `standins` view is the world's: the stand-in drawer paints its own pixels in the flat colour.
      paintWorld();
    }
    if (wait) renderer.gl.finish();
    framesDrawn += 1;
  };
  /**
   * Waits until the pixels of the frame drawn last exist, by reading one of them back: `gl.finish()` alone returns
   * before the drawing is done in software drawing, and the cost then lands in whatever reads the picture next (a
   * hash, a PNG). Called by the calls that answer with a promise, never by a live frame: on a graphics card a read
   * back each frame would hold the page for the card. It changes no pixel.
   */
  const proof = new Uint8Array(PROOF_PIXEL.bytes);
  const pixelsExist = () => {
    const gl = renderer.gl;
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    gl.readPixels(PROOF_PIXEL.x, PROOF_PIXEL.y, PROOF_PIXEL.width, PROOF_PIXEL.height, gl.RGBA, gl.UNSIGNED_BYTE, proof);
  };

  /**
   * Fits the renderer and the world to the frame as it now is. The stage's
   * world is drawn from the frame alone, whatever its size (src/world/index.ts),
   * so it is kept through a change of size or of address: only the renderer is
   * resized. The world is built again when the view changes, and the heavy
   * test scene when its size does (it is built for one size).
   */
  const fit = () => {
    const size = { width: Math.round(css.width), height: Math.round(css.height), pixelRatio: pixelRatio() };
    const was = renderer.size();
    const sized = was.width !== size.width || was.height !== size.height || was.pixelRatio !== size.pixelRatio;
    if (sized) renderer.resize(size);
    if (view() !== built || (import.meta.env.DEV && sized && built === HEAVY_VIEW)) {
      disposeWorld();
      buildWorld();
    }
  };

  /** An address given from outside. The mode belongs to the page, not to a state set from inside it. */
  const adopted = (next: string): Address => {
    // Read in the mode the page holds, as the store's `load` reads it: the names only capture reads (`ahead`, `opening`) are then read here too.
    const parsed = (parseAddress as (address: string, config: AppConfig, held?: Address['mode']) => Address)(next, config, address.mode);
    return { ...parsed, mode: address.mode, data: address.mode === 'capture' || address.mode === 'autopilot' ? 'showcase' : parsed.data, diag: address.mode === 'capture' ? parsed.diag ?? options.address.diag : null }; // Fault 112: an address names its view or has the page's own (the one it was opened with), never the view the address before it named.
  };

  const captureClock = () => ({ fps: config.film.fps, worldStartMs: worldStart(), liveBeatSeconds: config.motion.liveBeatSeconds, bars: options.bars });

  const info = (): DrawnInfo => ({
    name: config.name,
    mode: address.mode,
    frameRate: config.film.fps,
    format: {
      name: address.size.name ?? `${css.width}x${css.height}`,
      layout: layout(),
      width: css.width,
      height: css.height,
      pixelRatio: pixelRatio(),
      pixelWidth: renderer.gl.drawingBufferWidth,
      pixelHeight: renderer.gl.drawingBufferHeight,
    },
    tier: tier(),
    samples: config.tiers.final.samples,
    hashes: { code: __CODE_HASH__, config: __CONFIG_HASH__ },
    versions: { app: __APP_VERSION__, three: `r${REVISION}`, react: reactVersion },
    dataMode: address.data,
    kind: address.kind,
    place: address.place,
    worldTime: new Date(worldMs).toISOString(),
    worldTimeMinutes: localMinutes(worldMs),
    motionTime: motionBars,
    motionBar: splitBars(motionBars),
    frame: frameNumber,
    barMap: options.bars ? 'cut' : 'live-bar',
    standIns: STAND_INS.length,
    standInNames: STAND_INS.map((part) => part.name),
    diagnostic,
    address: formatAddress(address),
    move: moveInfo(),
    events,
    eventsDrawn,
    opening: openingRead(),
    hourTouched: hourTouched(),
    mapBox: mapBox(),
    barSeconds,
    framesDrawn,
    world: worldInfo(),
  });

  const hours: HoursHand = {
    drag(fingerHour, lastHour) {
      hand = handDrag(hand ?? handAt(nowHour(), lastHour, motionBars, mover.reducedMotion), fingerHour, motionBars);
    },
    letGo() {
      if (hand) hand = handLetGo(hand, motionBars);
    },
    toNow() {
      if (hand) hand = handToNow(hand, motionBars);
    },
    read: handNow,
    nowHour,
  };
  const timeBar: TimeBar = {
    play() {
      timeBarPlayedAt = timeBarPlay(motionBars);
    },
    // On the Map the hours the address holds ahead are where the knob stands.
    read: () => (timeBarPlayedAt === null && address.route === 'map' && aheadNow() !== 0 ? timeBarHeld(aheadNow()) : timeBarAt(timeBarPlayedAt, motionBars, { reducedMotion: mover.reducedMotion })),
  };

  const viewHand: ViewHand = {
    drag(acrossPx, downPx, pointer = 'mouse') {
      turn = viewUnderDrag(acrossPx, downPx, pointer);
      turnReleasedAt = null;
    },
    release() {
      if (turnReleasedAt === null) turnReleasedAt = motionBars;
    },
    read: () => (turnReleasedAt === null ? turn : viewAfterRelease(turn, turnReleasedAt, motionBars, mover.reducedMotion)),
    point(xPx, yPx) {
      pointTo({ across: (2 * xPx) / css.width - 1, down: (2 * yPx) / css.height - 1 });
    },
    pointAway() {
      pointTo({ across: 0, down: 0 });
    },
  };
  const drawn: Drawn = {
    hours,
    timeBar,
    view: viewHand,
    touch: touchHand,
    scroll: scrollHand,
    map: { drag: mapHand.drag, letGo: mapHand.letGo, nudge: mapHand.nudge, read: mapHand.read },
    endOpening() {
      openingForm = null;
    },
    setCues(next) {
      // A cue that cannot be placed is refused here, by name, and never dropped while drawing.
      for (const cue of next ?? []) {
        const fault = cueFault(cue);
        if (fault) throw new Error(`setCues: ${fault}.`);
      }
      cues = next;
    },
    setHand(script) {
      handScript = script;
    },
    ready: Promise.resolve(),
    info,
    barsOfFrame: (n) => timesAtFrame(n, captureClock()).motionBars,
    async frame(n) {
      const times = timesAtFrame(n, captureClock());
      frameNumber = n;
      motionBars = times.motionBars;
      // D50 (kit/spec/MOTION.md, M2 and the ruling in 2.1): in the film world time is held at the address's own instant on every frame; only a cue moves it.
      worldMs = worldStart();
      nowMs = worldMs;
      worldMs = captureWorldMs();
      // A film frame is a function of its number alone: no move and no layout is carried in from an earlier call.
      before = null;
      mapHand.drop();
      mover = moverAt(shownOf(address), reducedAsked);
      eventMoves = [];
      barSeconds = liveSecondsOfBars(1);
      draw();
      await settledDraw();
      pixelsExist();
      await shown();
    },
    async setAddress(next, worldTime, motionTime) {
      address = adopted(next);
      if (address.size.width !== null && address.size.height !== null) {
        css = { width: address.size.width, height: address.size.height };
        canvas.style.width = `${css.width}px`;
        canvas.style.height = `${css.height}px`;
      }
      diagnostic = address.diag;
      before = null;
      fit();
      frameNumber = null;
      motionBars = motionTime;
      // A jump: no move, and the hour shown is the address's.
      mapHand.drop();
      mover = moverAt(shownOf(address), reducedAsked);
      eventMoves = [];
      barSeconds = liveSecondsOfBars(1);
      hand = null;
      timeBarPlayedAt = null;
      // The time now is the address's own (or the move's instant between two): `hours.nowHour()` and a hand taken up after a jump start from it.
      nowMs = worldStartNow();
      worldMs = worldTime === null ? captureWorldMs() : parseInstant(worldTime);
      draw();
      await settledDraw();
      pixelsExist();
      await shown();
    },
    async setMove(move, worldTime, motionTime) {
      const from = adopted(move.from);
      address = adopted(move.to);
      diagnostic = address.diag;
      frameNumber = null;
      motionBars = motionTime;
      before = null;
      hand = null;
      timeBarPlayedAt = null;
      eventMoves = [];
      barSeconds = liveSecondsOfBars(1);
      mapHand.drop();
      mover = moverOfMove(shownOf(from), shownOf(address), move.startedAtBars, { lengthBeats: move.lengthBeats ?? undefined, reducedMotion: move.reducedMotion, fit: move.fit });
      // The frame follows the move: between two sizes it goes from one to the other as the camera does. Row 359: the frame is
      // laid and the world staged by the size as the move gives it, not rounded; the canvas alone stands in whole CSS px (`fit`).
      const wide = address.size.width === null ? css.width : moverNumber(mover, motionBars, (shown) => shown.address.size.width ?? address.size.width!);
      const high = address.size.height === null ? css.height : moverNumber(mover, motionBars, (shown) => shown.address.size.height ?? address.size.height!);
      if (wide !== css.width || high !== css.height) {
        css = { width: wide, height: high };
        canvas.style.width = `${Math.round(css.width)}px`;
        canvas.style.height = `${Math.round(css.height)}px`;
      }
      // The frame's layout through the move is the one it left until it is past the give of R04: a function of the move and the instant alone.
      before = moveNow(mover, motionBars) !== null && from.size.width !== null && from.size.height !== null ? frameLayoutOf(from.size.width, from.size.height) : null;
      // One world draws every instant of a move, a size move too: only the renderer is resized.
      fit();
      // The time now is the address's own (or the move's instant between two): `hours.nowHour()` and a hand taken up after a jump start from it.
      nowMs = worldStartNow();
      worldMs = worldTime === null ? captureWorldMs() : parseInstant(worldTime);
      draw();
      // seam (capture): a move waits as `frame(n)` and `setAddress` do (the stage's builder, by the lead's leave of Dec 6, 2026,
      // 11:40 AM MT, item 4), so no frame of a move to the Map draws a bare sea while the land's files are read. Pin: tests/map-land-settled.mjs.
      await settledDraw();
      pixelsExist();
      await shown();
    },
    // Called on the page's own object, so that the page's `setMove` (the one that carries the frame and the interface) is the one used.
    async loopFrame(this: Drawn, n) {
      const at = loopAt(n, address.size.name ?? `${css.width}x${css.height}`);
      await this.setMove(at.move, null, at.motionBars);
      barSeconds = at.barSeconds;
      frameNumber = at.frame;
      return at;
    },
    readout(name, motionTime) {
      switch (name) {
        case 'times':
          return { motionTime, ...splitBars(motionTime), loopShare: motionReadout('loop.phase', motionTime) };
        case 'world':
          return worldInfo();
        case 'standins':
          return { count: STAND_INS.length, names: STAND_INS.map((part) => part.name) };
        case 'move':
          // The move the app is in at that motion time, with its state: null when none runs.
          return moveNow(mover, motionTime);
        case 'hours':
          // The hours' hand at that motion time: null while it rests on now.
          return handScript ? handScripted({ ...handScript, nowHour: nowHour() }, motionTime) : hand ? handRead(hand, motionTime) : null;
        case 'events':
          // The events of the frame drawn last; another time is asked of the same moves and cues.
          return motionTime === motionBars ? events : eventsOfFrame({ seed: config.seed, kind: stageShown(moverTarget(mover)).air.kind, motionBars: motionTime, moves: eventMoves, cues, reducedMotion: mover.reducedMotion, screen: EVENT_SCREEN_ROUTES.includes(address.route) ? address.route : null });
        case 'view':
          return viewHand.read();
        case 'ring': {
          // O13: the ring the frame was handed (`format.ring`), and where the world's twelve hour marks stand on the frame, CSS px, by the
          // world's own projection: with the camera at rest as staged (`staged`) and with the camera of the frame drawn last (`drawn`).
          // In a move `handedDrawn` is the format of the frame handed to the world, which is the arriving state's from the first frame on: on a
          // move's first frame the marks as drawn (`drawn`) are the left state's own ring, and `handedDrawn` names the ring of the state arriving.
          const staged = frameNow();
          const marks = (objects: readonly WorldObject[], camera: WorldFrame['camera']) => objects.filter((one) => one.part === RING_PART).map((one) => {
            const at = pointOnFrame(one.at.position, camera, css.height);
            return { id: one.id, xPx: at ? at.xPx : null, yPx: at ? at.yPx : null };
          });
          // LAB RIDING (the lead's order of Dec 10, 2026, 12:10 AM MT): `seen` is the ring as the frame of this instant shows it, by the stage's one function (src/scenes/ring.ts, `ringSeen`).
          return { handed: staged.format.ring ?? null, layout: staged.format.layout, seen: ringSeen(staged), staged: marks(staged.objects, staged.camera), drawn: seenDrawn ? marks(objectsDrawn, seenDrawn.camera) : null, handedDrawn: seenDrawn ? seenDrawn.format.ring ?? null : null };
        }
        case 'week': {
          // LAB seam (fault 340; the lead's order of Dec 9, 2026, 12:29 PM MT): where the week row's seven plates stand on the frame, CSS px, by the
          // world's own projection, on the road of `ring` above: each plate's middle and its width as seen at its depth, with the frame as staged
          // at this instant (`staged`, through the mover in a move) and with the frame drawn last (`drawn`). It reads; it draws nothing.
          const staged = frameNow();
          const plates = (objects: readonly WorldObject[], camera: WorldFrame['camera']) => objects.filter((one) => one.part === PLATE_PART).map((one) => {
            const at = pointOnFrame(one.at.position, camera, css.height);
            return { id: one.id, xPx: at ? at.xPx : null, yPx: at ? at.yPx : null, widthPx: at ? (camera.focalPx * one.box[0] * one.at.scale[0]) / at.depthM : null };
          });
          return { layout: staged.format.layout, staged: plates(staged.objects, staged.camera), drawn: seenDrawn ? plates(objectsDrawn, seenDrawn.camera) : null };
        }
        case 'frame':
          // The frame drawn last as handed to the world, beside its objects: the place the sun stands by, the world time, the camera and the air.
          // In a move they are the instant's own (the place and the world time glide with the sky); null before a frame is drawn.
          // `skyFrom` is the leaving sky of a cross-over (O27), null outside one and while the cross-over is not handed.
          return seenDrawn ? { place: seenDrawn.place, worldMs: seenDrawn.worldMs, camera: seenDrawn.camera, air: seenDrawn.air, layout: seenDrawn.format.layout, skyFrom: seenDrawn.skyFrom } : null;
        case 'objects':
          // The objects of the frame drawn last, as handed to the world: where each stands, its box, its values (the place a dome
          // stands for among them), and what the mover wrote on it.
          return objectsDrawn.map((one) => ({ id: one.id, part: one.part, unit: one.unit, at: one.at, box: one.box, values: one.values ?? {}, arrival: one.arrival ?? null, touch: (one as { touch?: unknown }).touch ?? null }));
        case 'map': {
          // The Map's hand on the bar asked: its view as the address would name it, or null where the address's own stands.
          const state = mapHand.state();
          if (state === null || mapHand.view() === null) return null;
          const read = mapHandRead(state, motionTime);
          return { view: mapViewText(read.view), held: read.held, moving: read.moving, restedBeats: read.restedBeats, to: mapViewText(state.to) };
        }
        case 'data': {
          // Whether the values of the state the page is going to are on hand. They come when they are read, not on a beat of
          // the page's clock: a page stepped by hand waits for them here, so that a run is the same run every time.
          const to = moverTarget(mover).address;
          // `late` (O20): whether the page's clock met the state without its values, whether they are taken up yet (on the beat after they came),
          // the bar, and how far the numbers have crossed over (1 beat). The interface's numbers read it; with no lateness `taken` is true and `share` 1.
          return { address: formatAddress(to), onHand: options.values ? options.values(to, worldMs) !== null : true, late: lateNumbers(lateBy.get(lateKey(moverTarget(mover))), motionBars) };
        }
        case 'face':
          // The interface's face on the frame drawn last, as handed to the world; null when the page gives none.
          return faceDrawn;
        case 'timebar':
          return timeBarAt(timeBarPlayedAt, motionTime, { reducedMotion: mover.reducedMotion });
        case 'names':
          return ['times', 'world', 'standins', 'move', 'hours', 'timebar', 'events', 'view', 'ring', 'week', 'frame', 'objects', 'face', 'map', 'data', 'names', ...READOUT_NAMES];
        default:
          // Every other name is a number of the motion module (src/motion/readout.ts); a name it does not carry throws.
          return motionReadout(name, motionTime);
      }
    },
    async setFormat(format) {
      css = { width: format.width, height: format.height };
      if (format.pixelRatio !== undefined) devicePixelRatio = format.pixelRatio;
      canvas.style.width = `${css.width}px`;
      canvas.style.height = `${css.height}px`;
      before = null;
      fit();
    },
    async setDiagnostic(name) {
      diagnostic = address.mode === 'capture' ? name : null;
      fit();
    },
    pixelHash: () => sha256Hex(renderer.readPixels()),
  };

  /** The times of a live frame at the clock's time; nothing is drawn (`Runtime.passLive`). */
  const passLive = (): void => {
    if (!clock) return;
    const seconds = clock.seconds();
    frameNumber = null;
    motionBars = liveMotionBarsOf(clock, options.motionClock, config.motion.liveBeatSeconds);
    if (openingForm !== null && liveFramesDrawn <= OPENING_COUNTS_AFTER_FRAMES) openingZeroBars = motionBars;
    // The visitor's UI follows wall time even if the weather clock is capped.
    // Stepped checks and recordings retain the original beat-locked path.
    const underFinger = hand !== null && hand.dragging;
    mover = options.visitorMotion && address.mode === 'live'
      ? followVisitor(mover, shownOf(address), motionBars, { elapsedMs: (options.moveClock ?? clock).seconds() * 1000, first: liveFramesDrawn === 0, underFinger })
      : moverOfLiveFrame(mover, shownOf(address), motionBars, liveFramesDrawn === 0, { underFinger });
    liveFramesDrawn += 1;
    nowMs = worldStartNow() + seconds * 1000;
    worldMs = nowMs + hoursFromNow() * HOUR_MS;
    meetLate();
  };

  return {
    drawn,
    renderer,
    drawLive() {
      if (!clock) return;
      passLive();
      draw(!liveUnwaited);
    },
    unwaitLive() { liveUnwaited = true; },
    passLive,
    prebuild: () => prebuildWorld(prebuildAsk(config as unknown as PipelineConfig, random.seed, layout(), level)),
    drawAutopilot() {
      if (!clock) return;
      const times = timesAtFrame(Math.floor(clock.seconds() * config.film.fps), { ...captureClock(), worldStartMs: 0 });
      frameNumber = times.frame;
      motionBars = times.motionBars;
      mover = moverFollow(mover, shownOf(address), motionBars);
      // The film's world time is held (D50): the frame number moves motion time alone.
      nowMs = worldStartNow();
      worldMs = nowMs;
      draw();
    },
    follow(next) {
      // A change of place or of screen is a way back to now for the hours (9.5), and ends a play of the time bar.
      if (next.route !== address.route || next.place !== address.place) {
        if (hand) hand = handToNow(hand, motionBars);
        timeBarPlayedAt = null;
      }
      // The Map's view (8.2): left, the Map keeps the view the hand held, so the move away starts from the picture as it stood; a view
      // named anew on the Map is the hand's own written back (nothing moves) or another, which the hand goes to.
      if (address.route === 'map' && next.route !== 'map') {
        const view = mapHand.view();
        if (view) {
          const text = mapViewText(view);
          mover = moverRestated(mover, (shown) => (shown.address.route === 'map' ? { ...shown, address: { ...shown.address, view: text } } : shown));
        }
        mapHand.drop();
      } else if (address.route === 'map' && next.view !== address.view) {
        mapHand.named(mapViewNamed(next.view));
      }
      // The mode, the data mode and the view of the canvas stay the page's.
      address = { ...next, mode: address.mode };
    },
    setReducedMotion(reducedMotion) {
      reducedAsked = reducedMotion;
      mover = moverReducedMotion(mover, reducedMotion);
    },
    moveNow: () => moveNow(mover, motionBars),
    moveDue: () => !sameShown(moverTarget(mover), shownOf(address)),
    late: (one) => lateNumbers(lateBy.get(formatAddress(one)), motionBars),
    hours,
    timeBar,
    map: drawn.map,
    layOf(width, height) {
      if (seenDrawn === null || mover.reducedMotion || moverStages(mover, motionBars)) return null;
      const to = stagingFor(width, height, config, frameLayoutOf(width, height, before ?? frameLayoutOf(css.width, css.height)));
      if (to === mover.shown.layout) return null;
      const old = stageFrame(inputOf(mover.shown)).camera;
      // The state shown as the step's first frame stages it: the layout left on the size asked, the interface's own
      // places (the ring, the week row) by the frame's arithmetic at that size (`seamsOf` reads the size held).
      const held = css;
      css = { width, height };
      let asked: Parameters<typeof stageFrame>[0];
      try {
        asked = inputOf(mover.shown);
      } finally {
        css = held;
      }
      const next = stageFrame({ ...asked, format: { ...asked.format, reflow: { from: mover.shown.layout, to, share: 0 } } }).camera;
      if (old.horizonY === null || next.horizonY === null) return null;
      const scale = next.focalPx / old.focalPx;
      return { scale, x: next.axisX - old.axisX * scale, y: next.horizonY - old.horizonY * scale };
    },
    drawStand() {
      if (!clock || !world || seenDrawn === null || mover.reducedMotion || moverStages(mover, motionBars)) return false;
      if (layout() === mover.shown.layout) return false;
      // The frame is the size move's own first frame: the move is followed as the next tick will follow it (`drawLive`), at the motion
      // time of the frame last drawn (no clock is read), drawn, and the mover is put back, so the move itself starts at the first tick
      // after the walk, at that tick's motion time, as it does without this frame.
      const kept = mover;
      mover = moverFollow(mover, shownOf(address), motionBars, { underFinger: hand !== null && hand.dragging });
      // Row 568 (MEASURED Dec 13, 2026, 1:07 PM MT, a visitor's own window, 1194 by 834 set to 393 by 852 in one step, the page's clock held,
      // three reads of the frame-checks' held size stop 0: 848, 847 and 846 of 852 rows where main read 852; the day row's plates and their
      // small icons, drawn at the layout left's size on this frame and at the arrived one's on the next, reach the window's edges on rows 678
      // to 688). A jump's first frame is the layout arrived at (`sizeCut`), so its work is sized by that layout on this frame too, and the
      // pipeline made for it is made in this turn and not at the first tick after the walk.
      standLeft = cutNow() ? null : kept.shown.layout;
      try {
        draw();
      } finally {
        mover = kept;
        standLeft = null;
      }
      return true;
    },
    resize(width, height, ratio, jump = false) {
      const left = layout();
      // The window keeps the layout it had until it is past the give (R04), as the interface's frame does.
      before = frameLayoutOf(width, height, before ?? frameLayoutOf(css.width, css.height));
      css = { width, height };
      devicePixelRatio = ratio;
      // Row 568: a step of layout says whether the size move it begins is a jump's (`sizeCut`); a size inside one layout leaves it.
      if (layout() !== left) sizeCut = jump && address.mode !== 'capture' ? layout() : null;
      fit();
    },
    setLevel(next) {
      const first = !levelSet;
      levelSet = true;
      if (next === level && !(first && address.mode === 'capture')) return;
      level = next;
      fit();
    },
    level: () => level,
    dispose() {
      if (disposed) return;
      disposed = true;
      heldLive = heldLate = null;
      blueHeld = heldInStill = warmHeld = null;
      lateBy.clear();
      lateDoneBars.clear();
      touched.clear();
      try { disposeWorld(); }
      finally {
        world = heavy = null;
        try { still.dispose(); }
        finally { renderer.dispose(); }
      }
    },
    warmBuffers: () => world?.warmBuffers(layout()) ?? 0,
    partsOf: () => (world ? [...new Set(warmFrames().flatMap((one) => one.parts))] : []),
    dataMoved: () => { warmHeld = null; },
    restParts: () => (world ? [...new Set((warmFrames()[0]?.frame.objects ?? []).map((object) => object.part))] : []),
    rehearseKind: (kind, share) => {
      if (!world || !clock || built === INTERFACE_VIEW || address.mode !== 'live' || mover.reducedMotion) return false;
      const rest = shownOf(address);
      if (rest.address.kind === kind) return false;
      const next: Shown = { ...rest, address: { ...rest.address, kind } };
      const at = Math.max(share, 0);
      let begun = options.visitorMotion ? followVisitor(moverAt(rest), next, motionBars, { elapsedMs: 0, first: false, underFinger: false }) : moverOfLiveFrame(moverAt(rest), next, motionBars, false);
      const leg = begun.legs[begun.legs.length - 1];
      if (!leg) return false;
      let bars = motionBars;
      if (leg.visitor) begun = at >= 1 ? moverAt(next) : { ...begun, legs: [...begun.legs.slice(0, -1), { ...leg, visitor: { ...leg.visitor, share: at } }] };
      else {
        bars = leg.startedAtBars + at * (legState(leg, leg.startedAtBars).endBars - leg.startedAtBars);
        if (at >= 1) begun = moverOfLiveFrame(begun, next, bars, false);
      }
      const now = { mover, motionBars, address, faceDrawn, eventMoves: eventMoves.map((one) => ({ ...one })), events, eventsDrawn, openingTold, needleTold, objectsDrawn, seenDrawn };
      mover = begun; motionBars = bars; address = { ...next.address, mode: address.mode };
      try {
        world.draw(drawnFrame());
      } finally {
        ({ mover, motionBars, address, faceDrawn, eventMoves, events, eventsDrawn, openingTold, needleTold, objectsDrawn, seenDrawn } = now);
      }
      return true;
    },
    // A visitor's page (src/app/main.tsx, `soonParts`): the parts another screen of the address in hand draws at rest, so
    // the views one tap away can be made before they are asked for. Staged without a face; nothing is made or drawn.
    rehearse: (from, to, share) => {
      if (!world || !clock || built === INTERFACE_VIEW || address.mode !== 'live' || mover.reducedMotion || from === to) return false;
      const rest = shownOf(address), left: Shown = { ...rest, address: { ...rest.address, route: from } }, next: Shown = { ...rest, address: { ...rest.address, route: to } };
      const at = Math.max(share, 0);
      // The move as a live frame begins it (`passLive`), from the screen left standing at rest.
      let begun = options.visitorMotion ? followVisitor(moverAt(left), next, motionBars, { elapsedMs: 0, first: false, underFinger: false }) : moverOfLiveFrame(moverAt(left), next, motionBars, false);
      const leg = begun.legs[begun.legs.length - 1];
      if (!leg) return false;
      let bars = motionBars;
      if (leg.visitor) begun = at >= 1 ? moverAt(next) : { ...begun, legs: [...begun.legs.slice(0, -1), { ...leg, visitor: { ...leg.visitor, share: at } }] };
      else {
        bars = leg.startedAtBars + at * (legState(leg, leg.startedAtBars).endBars - leg.startedAtBars);
        // Past its end the mover is as the live frame there finds it: the move over, the arrived screen standing.
        if (at >= 1) begun = moverOfLiveFrame(begun, next, bars, false);
      }
      // All that a drawn frame leaves behind it is put back: the next frame is drawn as if this one had not been.
      const now = { mover, motionBars, address, faceDrawn, eventMoves: eventMoves.map((one) => ({ ...one })), events, eventsDrawn, openingTold, needleTold, objectsDrawn, seenDrawn };
      mover = begun; motionBars = bars; address = { ...next.address, mode: address.mode };
      try {
        world.draw(drawnFrame());
      } finally {
        ({ mover, motionBars, address, faceDrawn, eventMoves, events, eventsDrawn, openingTold, needleTold, objectsDrawn, seenDrawn } = now);
      }
      return true;
    },
    rehearseMove: (share) => {
      if (!world || !clock || built === INTERFACE_VIEW || address.mode !== 'live' || mover.reducedMotion) return false;
      const leg = mover.legs[mover.legs.length - 1];
      if (!leg || !leg.visitor) return false;
      const begun: Mover = share >= 1 ? moverAt(leg.to) : { ...mover, legs: [...mover.legs.slice(0, -1), { ...leg, visitor: { ...leg.visitor, share: Math.max(share, 0) } }] };
      const now = { mover, motionBars, address, faceDrawn, eventMoves: eventMoves.map((one) => ({ ...one })), events, eventsDrawn, openingTold, needleTold, objectsDrawn, seenDrawn };
      mover = begun;
      try {
        world.draw(drawnFrame());
      } finally {
        ({ mover, motionBars, address, faceDrawn, eventMoves, events, eventsDrawn, openingTold, needleTold, objectsDrawn, seenDrawn } = now);
      }
      return true;
    },
    partsAt: (route) => {
      if (!world) return [];
      const shown = address.mode === 'capture' ? moverTarget(mover) : shownOf(address);
      return world.partsOf({ ...stageFrame(inputOf({ ...shown, address: { ...shown.address, route } })), reducedMotion: mover.reducedMotion });
    },
    warmPart: (part, step, route) => {
      if (!world) return 'done';
      // The page's own door, met by the first call of the first list (a slice of its own, under the name the list
      // begins with): the opening's blue quad (./still.ts, `door`). Live alone: a capture lays the blue by a read back.
      if (!tintMet && address.mode !== 'capture') { tintMet = true; still.door(); return 'more'; }
      // A VIEW ONE TAP AWAY (a visitor's page, `route`): the door is handed that view's own frame at rest for the address in hand, so it
      // makes what that view wears. MEASURED Dec 28, 2026 (software drawing, 1440 by 900, after every door behind the page had answered):
      // the first Forecast visit still made 53 dresses of the small things and linked 9 programs on the tap, for a part the page's own
      // frame holds is handed the page's frame (Now's icons), and the hour ring's icons are other dresses of the same part.
      if (route !== undefined) return world.warmPart(part, { ...stageFrame(inputOf({ ...(address.mode === 'capture' ? moverTarget(mover) : shownOf(address)), address: { ...(address.mode === 'capture' ? moverTarget(mover) : shownOf(address)).address, route } })), reducedMotion: mover.reducedMotion }, step);
      const frames = warmFrames(), held = frames.find((one) => one.parts.includes(part));
      // A part the page's own frames do not draw, whose bodies are told by its screen's staged objects (src/scenes/warm.ts, `warmHome`;
      // FRAME's count D559): its door is handed that screen's frame at rest, for the state the page follows, so it makes them behind the cover.
      // A part with no home but named in `WARM_ELSEWHERE` (the family's row) is handed the rest of the first of its screens that stands it (`warmElsewhere`).
      const home = held ? null : warmHome(part);
      const shown = address.mode === 'capture' ? moverTarget(mover) : shownOf(address);
      const frame = held ? held.frame : home === null ? warmElsewhere(part) ?? frames[0]!.frame : { ...stageFrame(inputOf({ ...shown, address: { ...shown.address, route: home } })), reducedMotion: mover.reducedMotion };
      return world.warmPart(part, frame, step);
    },
  };
}

/** Sets `level` aside for the probe: the names of the three levels, heaviest first. */
export const LEVEL_NAMES: readonly Level[] = ['high', 'medium', 'low'];
