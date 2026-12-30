// Startup: read the address, check the config, lay out the frame, make the
// one renderer and hand `window.drawn` to whoever asks.

import { flushSync } from 'react-dom';
import { LocationPicker, rememberLocation, readLocation, lookupPlace, townsAhead, watchRevocation } from './location/index';
import { locatesAtStart } from './location/start';
import { legacyPreference } from './location/preference';
import { placeSelection } from './location/selection';
import { Forecast } from '../ui/forecast';
import { LightScene } from '../ui/lightScene';
import { LightMap } from '../ui/lightMap';
import { geography as lightMapGeography } from '../ui/lightMap/raster';
import { createVisitorGraphics, forcedPictureAsked, levelFloor, simplePicturesAsked, CLIMB_FPS } from './graphics';
import { createTabTaps, nextTabPage } from './tabTaps';
import { startGraphicsLoad } from './graphicsRecovery';
import './visitor.css';
import { awayItem, awayOf, visitorWarmPlans } from './warm';
import { bootCover, evenPace, readingsCurtain, AHEAD_MOST_MS, TAP_SETTLE_MS, ARTWORK_AFTER_COVER_MS, ARTWORK_ALONE_MS, COVER_LOCATING_MOST_MS, COVER_WALK_MOST_SECONDS, handoverLeastFps, JUDGE_MOST_MS, LIGHT_LEAVES_MS, REST_BEFORE_3D_MS, QUIET_BEFORE_CARD_MS, STILL_BEFORE_HANDOVER_MS, SIMPLE_WALK_MOST_SECONDS, VIEW_BUILD_MOST_SECONDS, TRY_SHORT_SIDE_PX, FORECAST_DEADLINE_MS, PROBE_MOST_SECONDS, SLICE_COUNTS_MS, READINGS_MOST_MS, READINGS_OUT_MS, SOON_BUDGET_MS, VIEW_WALK_MOST_SECONDS } from './boot';
import { createRoot } from 'react-dom/client';
import { loadConfig, type AppConfig, type Level } from '../core/config';
import { createLiveClock, realInstantMs } from '../core/liveClock';
import { createBreath } from './breath';
import type { Drawn, DrawnInfo, Face, FaceInstant, FaceSize, Runtime } from '../capture/drawn';
type GraphicsRuntime = typeof import('./graphics/runtime');
import { minutesOfLocalDay, parseInstant } from '../core/time';
import { browserOptions } from '../data/browser';
import { HERE, type LivePlace } from '../data/load';
import { createSource } from '../data/source';
import { cameraConfig } from '../scenes/camera';
import { FIRST_PLACE_AT } from '../scenes/settings';
import { Frame, type VisitorNavigation, type VisitorTab } from '../ui/frame/Frame';
import type { ForecastPeriod } from '../data/forecastView';
import { createLitRow } from '../ui/frame/openFocus';
import { NO_INSETS, frameLayout, layoutOf, pickLayout, type FrameLayout, type Insets, type LayoutName } from '../ui/layout/layout';
import { faceOf, screenPropsOf, type IconsOf, type PanelsOf } from '../ui/frame/face';
import { reflowOf, sizeJumps, slidFace, slideOf, type RingRun, type SlideNow } from '../ui/frame/slide';
import { flowOf } from '../ui/screens/shared/reflow';
import { glassByCanvas, panelsForCanvas, type InterfacePanel, type InterfacePanels } from '../ui/frame/panels';
import { shadeBlocksOf, type ShadeBlock, type ShadeSide } from '../ui/frame/shade';
import { sheetMove } from '../ui/frame/sheet';
import { hideType, typeRuns, type TypeRun } from '../ui/frame/runs';
import { fontWordWidth } from '../ui/frame/wordWidth';
import { Shell } from '../ui/Shell';
import { typeFontReady } from '../ui/type';
import '../ui/global.css';
import { chooseWriteForm, debugShadersOf, drawerOf, frameGateOf, levelOf, warmOf, FIRST_PLACE, type Address, type Touch } from './address';
import { FRAME_GATE, FRAME_GATE_SLOW_SECONDS, HOLD_MOST_BEATS, MAP_WHEEL_PX_PER_STEP, MOVE_HALF } from './settings';
import { createFrameGate } from './frameGate';
import { createLevelRule, pickLevel, LEVEL_ONCE, LEVEL_STEPS, type LevelRead, type LevelRule } from './level';
import { createHeldClock, createOpeningHold, createSlowOpening, coverLeaves, holdsAtFrame, liveAdvance, paceCap, type HeldClock, type HoldTick } from './hold';
import { insetsInMove } from './insetsInMove';
import { writeTextSize } from './textSize';
import { holdFieldZoom } from './fieldZoom';
import { footOfSky, groundOfStops, groundOfWorld, KEPT_GROUND, stopsOfFrame } from './ground';
import { mountCover, coverWithPage, createPreloader, PRELOADER_FADE_BEATS, PRELOADER_ID } from './preloader';
import { createPointerHand, openingFor, pxPerBeat, type TouchCalls, type ViewCalls } from './pointer';
import { beatsOfBars, mapStepAlone, ringClock, type MoveNow } from '../motion';
import { LIVE_FRAME_CAP_SECONDS } from '../motion/settings';
import { ringSeen, screenIcons, screenPanels } from '../ui/screens/icons';
import type { PanelScroll, ScreenProps, Values } from '../ui/screens/contract';
import { createStore, keepingWord, windowHost, type SavedPlacesAct } from './store';
import { LAND_PART, createLandFade, landFirstInFrame, landShare, landStrengthStill, partsCanDraw, partsLacking, sceneInHand } from '../ui/frame/land';
import { lateRead, NEVER_LATE, valuesBefore, type LateRead } from '../ui/frame/late';
import { addressDrawn, stateView } from '../ui/frame/states';
import { crossOther } from '../ui/frame/cross';
import { fadeOther, REDUCED_FADE } from '../ui/frame/fade';
import { placesSeen, type PlacesSeen } from '../ui/frame/placesSeen';
import { SCREENS } from '../ui/screens/registry';
import { SHADE_BLOCKS_MOST } from '../world/shared/shade';
import { layoutNumbersAhead, seedNumbersAhead } from '../world/early';
import { fetchProgramAhead, programAheadAsked } from './ahead';
import { visitorGlassWord } from '../world/glass/word';
import { MAP_LAND_WORD, visitorMapLand3d, visitorMapLandWord } from '../scenes/map/page';
import { skyWordAsked } from '../data/skyword';
import { stagingOf } from '../scenes/staging';
import type { Camera, Material, Mesh, Object3D } from 'three';
import { askAtOnceHeld, coverFollows, createWarmPlan, programsWay, WARM_PIPELINE, frameLeftRoom, sliceDue, warmLines, warmList, warmPlans, WARM_STEP_TURN_SECONDS, type Warm, type WarmAnswer, type WarmItem, type WarmRead, type WarmStep } from './warm';
import { weekColumns, weekSeen, type PlatesOnReference, type WeekSeen } from '../ui/frame/week';
import { ringTouchPoint } from './touch';
import { createMapFingers, laidBy, MAP_LABEL, type MapHand } from './mapFingers';
import { mapViewOf, type MapView } from './mapView';
import { openingView } from '../ui/frame/opening';

/**
 * The touch of the address (`touch=<control>,<state>`, capture only), told back with the centre of the
 * touched control in CSS px of the frame, so the film can draw on it. A screen marks the control with
 * `data-touch="ring"` or `data-touch="now"`; with no part so marked, `ring` is the point of light's place on the
 * ring (the stage's formula; null on a layout with no ring) and any other control's x and y are null.
 */
export interface TouchAt extends Touch {
  x: number | null;
  y: number | null;
}
/** What `window.drawn.info()` answers in the app: the runtime's own, and the touch. */
export type AppInfo = DrawnInfo & { touch: TouchAt | null };

/** A screen's own small icons for the canvas (D126, D135): the screens' `screenIcons(props)`, beside the shared controls'. */
const SCREEN_ICONS: IconsOf = screenIcons;
/**
 * A screen's own glass panels for the canvas (D214): the screens' `screenPanels(props)`, Search's list and its lit
 * row, after the shared controls'.
 */
const SCREEN_PANELS: PanelsOf = screenPanels;
/** The key the places last opened are kept under on the device (R31). */
const KEPT_OPENED = 'opened';
/** The key the instant the app was last open is kept under: which launch the opening is (MOTION 9.3). */
const KEPT_VISITED = 'visited';
/** The preloader's own part of its list, before the world's (src/app/preloader.ts). */
const PRELOADER_PROBE = 'page:the level';
/** The bar's last entry: the frame the cover leaves onto. Met in the turn the cover goes, so a bar that is full is a page that is shown. */
const PRELOADER_FRAME = 'page:the first frame';

/** The device's store, for Live. A browser that refuses it (private mode) keeps nothing. */
const kept = {
  get: (key: string): string | null => {
    try {
    return import.meta.env.MODE === 'private' ? previewStorage.getItem(key) : window.localStorage.getItem(key);
    } catch {
      return null;
    }
  },
  set: (key: string, value: string): void => {
    try {
    if (import.meta.env.MODE === 'private') previewStorage.setItem(key, value);
    else window.localStorage.setItem(key, value);
    } catch {
      // Nothing is kept.
    }
  },
  // The two below let the kept replies be tidied (src/data/load.ts, `tidyKept`): old ones go, and they never fill the store.
  keys: (): string[] => {
    try {
    return import.meta.env.MODE === 'private' ? previewStorage.keys() : Object.keys(window.localStorage);
    } catch {
      return [];
    }
  },
  remove: (key: string): void => {
    try {
    if (import.meta.env.MODE === 'private') previewStorage.removeItem(key);
    else window.localStorage.removeItem(key);
    } catch {
      // Nothing is taken away.
    }
  },
};

/** What is not the scene: a part of the interface (a control, a panel, the dim behind Search, the review menu). */
/** A place chip of the Map, by the name the screen gives its control and its part (`chip:<place>`). */
const MAP_CHIP = '[data-control^="chip:"], [data-part^="chip:"]';
const SCENE_NOT = '[data-part], [data-control], [data-standin="search-dim"], [data-review], button, a, input, select, label';


declare global {
  interface Window {
    drawn: Drawn;
    /** A visitor's page, for a measuring tool: what draws the picture in sight and how fast (see `wxRead`). */
    __wx?: { tier: 'simple' | '3d'; level: string | null; ready: boolean; fps: number | null; programs: number; uxLog: readonly [number, string][]; lastWhy: string };
  }
}

function touchAt(touch: Touch | null, ring: () => { x: number; y: number } | null): TouchAt | null {
  if (touch === null) return null;
  const frame = document.querySelector('[data-frame="app"]');
  const control = document.querySelector(`[data-interface] [data-touch="${touch.control}"]`);
  if (frame && control) {
    const outer = frame.getBoundingClientRect();
    const box = control.getBoundingClientRect();
    return { ...touch, x: box.left - outer.left + box.width / 2, y: box.top - outer.top + box.height / 2 };
  }
  // The point of light is the picture's, not a part of the interface: its place is the stage's own formula.
  const point = touch.control === 'ring' ? ring() : null;
  return { ...touch, x: point?.x ?? null, y: point?.y ?? null };
}

function start(): void {
  const rootElement = document.getElementById('root');
  if (!rootElement) throw new Error('The page has no #root.');
  const root = createRoot(rootElement);

  let config: AppConfig;
  try {
    config = loadConfig();
  } catch (error) {
    const failed = Promise.reject(error);
    failed.catch(() => undefined);
    window.drawn = { ready: failed } as unknown as Drawn;
    document.getElementById(PRELOADER_ID)?.remove();
    root.render(<Shell width={null} height={null} onCanvas={() => undefined} note={String((error as Error).message)} />);
    throw error;
  }

  // Where the page opens (src/app/launchPlace.ts): a visitor's Live page whose address names no place is given the
  // place last in view before the app reads its address, in the address's own entry of the history. The position is
  // not asked for, and the browser has not yet said whether it gives one: the current place comes below, when it does.

  // R07: which form the app writes is chosen once, here, from the path the page was loaded at.
  const loadedAt = window.location.pathname;
  // The simple pictures asked for in the address (`?graphics=light`, ./graphics/index.ts): read once, where the page
  // was opened, and kept in every address the app writes (the place chosen rewrites the address before the canvas
  // is asked, and dropped the word: MEASURED, the canvas was asked all the same).
  // The check's word for the 3D picture (`?graphics=force`) is kept the same way: it was dropped too, and a check
  // that opened with it and a place given by the device measured the simple pictures.
  const simpleAsked = simplePicturesAsked(window.location.href);
  const graphicsWord = simpleAsked ? 'light' : forcedPictureAsked(window.location.href) ? 'force' : null;
  const store = createStore(config, graphicsWord ? keepingWord(windowHost(), 'graphics', graphicsWord) : windowHost(), chooseWriteForm(loadedAt), loadedAt);
  /** The address the page was loaded at: the mode and the data mode never change after this. */
const address: Address = store.address();
  const frameGateOn = (frameGateOf(window.location.href) ?? FRAME_GATE) !== 'off';
  const visitor = address.mode === 'live' && address.data === 'live' && frameGateOn;
  // THE VISITOR'S CHANGES OF VIEW ARE THE QUICK ONES (Brandon's word, relayed by the lead Dec 28, 2026, 11:55 PM MST:
  // the quick motion, 0.42 s and 0.74 s, is the page's way in place of the film's 4 beats; see `visitorMotion` where
  // the runtime is made). `moves=film` in the address keeps the film's move on a visitor's page, to compare the two.
  // A capture and the film in the page are no visitor's page: their moves are the film's, as ever.
  const quickMoves = visitor && !/[?&]moves=film(?:&|#|$)/.test(window.location.search);
  /** How many programs the card is asked for at once behind the simple picture, held: two, or a check's word's own (`ask=N`, src/app/warm.ts, `askAtOnceHeld`), read here for the same reason; null (`ask=find`, and no visitor's page): found by the display's ticks (`askAtOnce`). */
  const askFixed = visitor ? askAtOnceHeld(window.location.search) : null;
  // Read here, with the other checks' words: the page's address is rewritten before the first page stands (./store.ts).
  const programAhead = visitor && programAheadAsked(window.location.search);
  // A check's word, `?words=late`: the Forecast's and the Map's words are not drawn beneath the cover (`wordsAhead`), so
  // a check can read the cover's wait and a tab's first coming with and without them. No word: as before.
  const wordsLate = visitor && /[?&]words=late(?:&|$)/.test(window.location.search);
  // Two more checks' words on the same drawing, for a check to tell its strengths apart on a card of its own (nothing
  // a visitor meets): `?words=faint`, the words stand a hundredth less than whole and never whole (as they stood until
  // Dec 29, 2026); `?words=both`, they stand so first and whole after, each its own few ticks. No word: whole.
  const wordsFaint = visitor && /[?&]words=faint(?:&|$)/.test(window.location.search);
  const wordsBoth = visitor && /[?&]words=both(?:&|$)/.test(window.location.search);
  // The glass's word (../world/glass/word.ts: `share` on a visitor's page, `?glass=light` a check's, `?glass=own` none): written once here, on a visitor's page alone, before any glass is made. A capture and the film: nothing is written.
  const glassWordNow = visitor ? visitorGlassWord(window.location.search) : null;
  if (glassWordNow) (globalThis as { __glassWord?: string }).__glassWord = glassWordNow;
  // THE MAP'S LAND IS THE PAGE'S OWN (../scenes/map/page.ts; the lead's order of Dec 30, 2026: "One map only on phone
  // Map"): written once here, on a visitor's page alone, before any frame is staged. The page's flat map (`lightMap`)
  // is the one map at every level, and the canvas stages the sky and the sea under it. `?land=slab`, a check's word,
  // writes nothing: the 3D land is staged under the flat map as before. A capture and the film: nothing is written.
  const mapLandWordNow = visitor ? visitorMapLandWord(window.location.search) : null;
  if (mapLandWordNow) (globalThis as Record<string, unknown>)[MAP_LAND_WORD] = mapLandWordNow;
  // `?land=3d` (../scenes/map/page.ts, `visitorMapLand3d`; a check's word, R37): no word is written, as with `land=slab`,
  // and where the 3D picture is in sight the Map is the world's own land under the Map's screen, not the flat map.
  const mapLand3d = visitor && visitorMapLand3d(window.location.search);
  // A check's word for the sky now (`?sky=cloudy`; ../data/skyword.ts): written once here, on a visitor's page alone, before any value is made.
  const skyWordNow = visitor ? skyWordAsked(window.location.search) : null;
  if (skyWordNow) (globalThis as { __skyWord?: string }).__skyWord = skyWordNow;
  const preloaderRuns = address.mode === 'live' && frameGateOn && !visitor;
  const lastVisit = !visitor && address.mode === 'live' ? kept.get(KEPT_VISITED) : null;
  const opening = !visitor && address.mode === 'live'
    ? openingFor(lastVisit === null ? null : Number(lastVisit), realInstantMs()) : null;
  const size = () => store.address().size;
  const isSized = () => size().width !== null && size().height !== null;
  const sized = isSized();
  // Inside a move between two sizes the frame is the size the runtime drew (`info().format`), not either end's.
  // There the interface lays out by that width, coming from the layout the move left (D58).
  let between: { width: number; height: number; cameFrom: LayoutName } | null = null;
  const frameWidth = () => between?.width ?? (isSized() ? size().width! : window.innerWidth);
  const frameHeight = () => between?.height ?? (isSized() ? size().height! : window.innerHeight);
  // The insets: from the size preset under `size=`, from the device for a visitor (SCREENS.md 2, The frame).
  const insets = (): Insets => {
    const name = size().name;
    if (name !== null && name in config.sizes) return config.sizes[name as keyof typeof config.sizes].insets;
    if (isSized()) return NO_INSETS;
    device ??= deviceInsets();
    return device;
  };
  let device: Insets | null = null;
  /**
   * The insets of an address asked: its own size preset's, else the store's. A frame the runtime stages is asked
   * with the staged state's address while the store may stand on another (in a move between two sizes `setMove`
   * holds the store on the arriving one while the picture is drawn), and the page then draws the leaving address
   * with the leaving size's insets: the face handed to the canvas takes the same.
   */
  const insetsOf = (at: Readonly<Address>): Insets => {
    const name = at.size.name;
    return name !== null && name in config.sizes ? config.sizes[name as keyof typeof config.sizes].insets : insets();
  };
  /** The insets a size has by itself, with nothing of the store: its preset's, none for a size given in px, the device's with no size. */
  const ownInsets = (at: Readonly<Address>): Insets => {
    const name = at.size.name;
    if (name !== null && name in config.sizes) return config.sizes[name as keyof typeof config.sizes].insets;
    return at.size.width !== null && at.size.height !== null ? NO_INSETS : insets();
  };
  /**
   * The insets of a frame `width` by `height` px that stands on `at`: inside a move between two sizes the insets of
   * the instant (src/app/insetsInMove.ts), the same for both ends of the move and for the page, so nothing steps at
   * the move's half; anywhere else the address's own, as before.
   */
  const insetsAt = (at: Readonly<Address>, width: number, height: number, moving: MoveNow | null = seenRuntime() ? seenRuntime()!.moveNow() : null): Insets => {
    if (moving !== null) {
      const a = moving.from.size;
      const b = moving.to.size;
      if (a.width !== null && a.height !== null && b.width !== null && b.height !== null && (a.width !== b.width || a.height !== b.height)) {
        return insetsInMove({ width: a.width, height: a.height, insets: ownInsets(moving.from) }, { width: b.width, height: b.height, insets: ownInsets(moving.to) }, width, height);
      }
    }
    return insetsOf(at);
  };
  /**
   * The week row's platforms on each layout's reference picture (O26), from the config's own camera: the row of their top
   * faces (the horizon row plus the camera's height seen at the plates' distance, the row MOTION 2.5 reads off the pictures) as a rise over the day
   * words' boxes, and one platform's width. The layout scales both to the frame it lays out (`weekSeen`).
   */
  const platesOnReference = (() => {
    const camera = cameraConfig(config);
    const of = (layout: 'desktop' | 'ipad' | 'iphone'): PlatesOnReference | null => {
      const size = config.sizes[layout];
      const columns = weekColumns(frameLayout(size.width, size.height, size.insets));
      if (columns === null) return null;
      const perMetre = camera.focalPx[layout] / camera.plates[layout].distanceM;
      return { rise: columns.top - (camera.now[layout].horizonY + camera.now[layout].heightM * perMetre), width: camera.plates[layout].widthM * perMetre };
    };
    return { desktop: of('desktop'), ipad: of('ipad'), iphone: of('iphone') };
  })();
  /** The week row for the stage on a frame staged (`WorldFormat.week`, O26): the layout's own, with the staged state's own insets as `ring`. */
  const weekFor = (size: FaceSize, at: Readonly<Address>): WeekSeen | null => {
    const frame = frameLayout(size.width, size.height, insetsAt(at, size.width, size.height), null, size.layout);
    return frame.layout === 'desktop' || frame.layout === 'ipad' || frame.layout === 'iphone' ? weekSeen(frame, platesOnReference[frame.layout]) : null;
  };
  const worldMinutes = (): number => {
    const now = store.address();
    if (now.time !== null) return now.time;
    const instant = now.data === 'showcase' ? parseInstant(config.showcase.moment) : startedMs;
    // The place's own clock from the values (D102); a place the list cannot place keeps the first place's own
    // clock at that instant, read from the same list, as the runtime does (src/capture/drawn.ts, D112).
    const offset = source.utcOffsetMinutes(now.place, instant) ?? source.utcOffsetMinutes(FIRST_PLACE, instant);
    if (offset === null) throw new Error(`The first place (${FIRST_PLACE}) has no clock in the place list.`);
    return minutesOfLocalDay(instant, offset);
  };
  const startedMs = address.mode === 'capture' || address.mode === 'autopilot' ? parseInstant(config.showcase.moment) : realInstantMs();
  // The device's text size (R44): read once, and again when the window changes (a zoom, a new setting). Never in capture.
  writeTextSize(document.documentElement, address.mode === 'capture');
  if (address.mode !== 'capture') window.addEventListener('resize', () => writeTextSize(document.documentElement, false));
  // A phone's field (src/app/fieldZoom.ts): on iOS the browser does not draw the page larger when Search takes the keyboard. Never in capture.
  holdFieldZoom(document, navigator, address.mode === 'capture');
  // The device's reduced motion setting: read once, and again when it changes. Never in capture.
  const reducedQuery = address.mode === 'capture' ? null : window.matchMedia('(prefers-reduced-motion: reduce)');
  let reducedMotion = reducedQuery !== null && reducedQuery.matches;

  let resolveReady: () => void = () => undefined;
  let rejectReady: (error: unknown) => void = () => undefined;
  const ready = new Promise<void>((resolve, reject) => {
    resolveReady = resolve;
    rejectReady = reject;
  });
  ready.catch(() => undefined);
  // Until the renderer exists the object holds `ready` alone.
  window.drawn = { ready } as unknown as Drawn;

  let runtime: Runtime | null = null;
  /** The times of the frame last drawn: what a screen reads as `props.time`. Null until the picture has drawn one. */
  let frameTime: { motionBars: number; worldMinutes: number } | null = null;
  /**
   * WHAT THE PICTURE SAYS OF ITSELF IS ASKED ONCE A FRAME. A visitor's frame at rest asked `drawn.info()` four to
   * seven times between the draw and the interface laid by it (the frame's times, the land's share, the Map's box,
   * the layout, the opening), and each asking builds the whole answer again, the world's included. MEASURED Dec 29,
   * 2026 (software drawing with the draw calls left out, 820 by 1180 at 2, the page thread's profile over 450
   * frames at rest): 306 ms of 4,056 ms of ticks. Between the frame's draw and the end of the interface's laying
   * nothing changes what it answers (one turn of the page's thread, and the picture is drawn only by the tick), so a
   * visitor's frame holds the first answer for that stretch and lets it go with it. Nowhere else, and never in capture.
   */
  let infoHeld: { of: Runtime; info: ReturnType<Runtime['drawn']['info']> } | null = null;
  const infoOf = (live: Runtime): ReturnType<Runtime['drawn']['info']> => (infoHeld !== null && infoHeld.of === live ? infoHeld.info : live.drawn.info());
  const takeTime = (live: Runtime): boolean => {
    const info = infoOf(live);
    const next = { motionBars: info.motionTime, worldMinutes: info.worldTimeMinutes };
    const moved = frameTime === null || frameTime.motionBars !== next.motionBars || frameTime.worldMinutes !== next.worldMinutes;
    frameTime = next;
    return moved;
  };
  /**
   * The chips follow the land (src/ui/frame/land.ts; fault 128): how much of what stands on the Map's land the
   * interface draws, from the land's share on the frame drawn last. Live, the chips come by the type's fade from
   * the frame the land is whole; in capture a frame is its address and its time alone, so they are whole or not there.
   */
  const landFade = createLandFade();
  // Before a live page has shown a frame nothing says the land is there: nothing that stands on it is drawn.
  let landNow = address.mode === 'capture' ? 1 : 0;
  const takeLand = (live: Runtime): boolean => {
    const info = infoOf(live);
    // Live, the opening's first frames on the Map leave the land out (the icon's blue): nothing stands on it there.
    const share = landShare(info, address.mode !== 'capture' && ((info as { opening?: unknown }).opening ?? null) !== null && shownAddress().route === 'map');
    const next = address.mode === 'capture' ? landStrengthStill(share) : landFade.read(share, beatsOfBars(info.motionTime));
    const moved = next !== landNow;
    landNow = next;
    return moved;
  };
  /**
   * The address the interface draws (D120): the one the picture drawn last stands on. Live, a move's first half
   * stands on the address it leaves and its second on the one it arrives at, as capture's `setMove` does, so the
   * leaving screen is seen leaving; and a newer address waits for its own frame, so page and picture change
   * together. Null until a frame is drawn, and always in capture, where the store is set to the address drawn.
   */
  let shown: Address | null = null;
  /** The Map's view in the picture drawn last, as the address would name it; null off the Map and where the address's own stands. */
  let shownView: string | null = null;
  /**
   * A VISITOR'S 3D PICTURE IS MADE BEHIND THE SIMPLE ONE (the lead's review of Dec 28, 2026, 6:18 PM MST, fault 1:
   * "tab Now is lit but the Map page is on screen ... with NO land drawn"). While the canvas is out of sight the
   * artwork in sight is the simple picture, which changes with the address at once; the frames behind it stand
   * still while the card is asked for programs, and what they stood on is not what the visitor sees. So the
   * interface is laid by them only once the canvas is in sight: until then, and after a card that was let go
   * (`releaseVisitorGraphics`), it is laid as where there is no canvas at all: by the address, with no move.
   * MEASURED Dec 28, 2026 (software drawing named as a card, 820 by 1180, the taps Forecast, Map, Places, Now, Map,
   * Now four seconds apart): the Places page stood under a lit Now tab four seconds after the tap, and once the card
   * was let go the Map's headline, layers, legend, time bar and chips stood under a lit Now tab for good.
   */
  let visitorFrameReady = false;
  const unseenBehind = (): boolean => visitor && !visitorFrameReady;
  /** The simple picture stands in sight, the cover gone, and the 3D one is made behind it at its own size. */
  const behindSimple = (): boolean => visitor && sceneShown && covering === null && !visitorFrameReady && !handingOver && !drawnSmall;
  const seenRuntime = (): Runtime | null => (unseenBehind() ? null : runtime);
  const shownSeen = (): Address | null => (unseenBehind() ? null : shown);
  const timeSeen = (): { motionBars: number; worldMinutes: number } | null => (unseenBehind() ? null : frameTime);
  const takeShown = (live: Runtime): void => {
    const moving = live.moveNow();
    shown = moving !== null && !mapStepAlone(moving.from, moving.to) && moving.state.share < MOVE_HALF ? moving.from : store.address();
    const hand = (window.drawn as { map?: MapHand } | undefined)?.map ?? (live as { map?: MapHand }).map ?? null;
    shownView = shown.route === 'map' && hand ? (hand.read()?.view ?? null) : null;
  };
  const shownAddress = (): Readonly<Address> => shownSeen() ?? store.address();
  /**
   * The address the interface is laid by: the one shown, and on the Map with the view the picture drawn last
   * stands on (src/app/mapFingers.ts `laidBy`). The address itself takes the view only once the hand has rested,
   * so through a zoom or a drag the cities' chips would stand where they stood while the land moves under them.
   * The values and the lateness are still asked by the address shown.
   */
  const laidAddress = (): Readonly<Address> => laidBy(shownAddress(), unseenBehind() ? null : shownView);
  let note: string | null = null;
  let noPicture: string | null = null;

  // The value source of src/data/: the showcase day, a kind's set, a recorded day and Live through one object.
  // `values` answers at once and never waits: until a set has arrived every value is absent and the state is `loading`.
  const liveClock = address.mode === 'capture' ? null : createLiveClock();
  // The visitor forecast stays uncovered. Showcase alone may mount a cover
  // while its first scene warms; the page handles input once the cover leaves.
  /** The visit's own write (the instant and the hour's sky), where the page is a visitor's. */
  let keepVisit: (() => void) | null = null;
  /** Set once the page is held under the cover: how much of a fading cover is left, null when it is gone (below, `unseen`). */
  let coverFade: ((left: number | null) => void) | null = null;
  const coverPlain = preloaderRuns ? mountCover(document, opening, kept.get(KEPT_GROUND)) : null;
  const cover = coverPlain === null ? null : coverWithPage(coverPlain, () => coverFade);
  const preloader = createPreloader(cover, () => liveClock?.seconds() ?? 0);
  // An error nobody caught before the first frame: the cover goes, so what the page has to say is seen.
  /** Set once the page can be held under the cover: shows the page whole again (below, `coverStays`). */
  let coverLeft: (() => void) | null = null;
  /**
   * True while the page is held with its type in sight over the cover (below, `unseen`: the root wears `data-held`).
   * The frame lays the tab pill's flat stand-in whole the while (D756, D782); `heldMoved` has the frame that changed
   * it draw the interface again in its own turn of the display.
   */
  let heldTyped = false;
  // The controls can appear above the cover before the first scene is shown.
  // Only a presented scene may treat input as a request to skip its opening.
  let scenePresented = !preloaderRuns;
  let heldMoved = false;
  /** How much of the cover the held page's type stands over: 1 while it stands whole, less as it fades (`coverFade`). */
  let heldShare = 1;
  // Forecasts and visit persistence outlive any one graphics runtime.
  const appEvents = new AbortController();
  window.addEventListener('error', () => { preloader.end(0); coverLeft?.(); }, { signal: appEvents.signal });
  // The picture's own clock, made with the runtime: it stands still while the page holds its opening (src/app/hold.ts). The one above never does.
  let pictureClock: HeldClock | null = null;
  /** P13a: the clock a visitor's moves are timed by: the wall's, held while a change of weather in sight is tried (`holdMove`). */
  let moveClock: HeldClock | null = null;
  // The page's own calls answered 400 or more, for a check's note (`refusedNote`, below, where the notes begin): the
  // weather service's among them, whose answers the browser's own list of requests gives no status for.
  const refusedEarly: string[] = [];
  let refusedNote = (word: string): void => { if (refusedEarly.length < 20) refusedEarly.push(word); };
const source = createSource(config, address, {
  visitor,
    ...browserOptions({
      fetch: (at, init) => fetch(at, init).then((reply) => { if (visitor && reply.status >= 400) refusedNote(`a request came back ${reply.status}: ${at}`); return reply; }),
      root: document.baseURI,
      clock: liveClock,
    nextFrame: liveClock ? (step) => appFrame(step) : null,
      // The device's store (the saved places, and what Live keeps per place): never in capture.
      kept: liveClock ? kept : undefined,
    }),
    // A visitor's page reads the Map's fields a row at a time, with a turn of the page between (src/app/breath.ts).
    breath: visitor && liveClock ? createBreath(liveClock) : null,
    // The places last opened, for the empty field of Search (R31); never in capture, where a frame is its address alone.
    opened: liveClock ? () => store.opened() : undefined,
    // Live: the browser's own word on its connection, read at each `values()` (DATA 12.1, `offline`); never in capture.
    online: liveClock && address.data === 'live' ? () => navigator.onLine !== false : undefined,
  });
  const worldMs = (): number => (address.data === 'live' && liveClock ? startedMs + liveClock.seconds() * 1000 : startedMs);

  // The places last opened are kept on the device in Live; in Showcase they last while the app is open.
  if (liveClock && address.data === 'live') {
    try {
      const list: unknown = JSON.parse(kept.get(KEPT_OPENED) ?? '[]');
      if (Array.isArray(list)) store.seedOpened(list.filter((id): id is string => typeof id === 'string' && /^[a-z0-9-]+$/.test(id)));
    } catch {
      // Nothing was kept.
    }
    let written = JSON.stringify(store.opened());
    store.subscribe(() => {
      const now = JSON.stringify(store.opened());
      if (now === written) return;
      written = now;
      kept.set(KEPT_OPENED, now);
    });
  }

  // "Use my location": Live only. `here` opens Now on the device's place; any other answer is a state on the values.
  let pickerEpoch = 0;
  let choosing = visitor;
  const requestedPlace = visitor ? new URL(window.location.href).searchParams.get('place') : null;
  const savedPlace = visitor && !requestedPlace ? readLocation() : null;
  const legacyId = visitor && !requestedPlace && !savedPlace ? legacyPreference() : null;
  let restoringLocation = Boolean(savedPlace || legacyId);
  // A first place that is not kept on the device is found through the towns' file (the device's answer and its
  // town's name, a link's place, an older visit's, the picker's search): it is asked for now, not when that answer
  // comes (./location/lookup.ts, `townsAhead`). A kept place asks nothing of it.
  if (visitor && !savedPlace) townsAhead();
  let locationGeneration = 0;
  let currentPlace: LivePlace | undefined;
  let disposed = false;
  const appFrames = new Set<number>();
  function appFrame(step: FrameRequestCallback): number {
    if (disposed) return 0;
    const frame = requestAnimationFrame((at) => {
      appFrames.delete(frame);
      if (!disposed) step(at);
    });
    appFrames.add(frame);
    return frame;
  }
  function disposeApp(): void {
    if (disposed) return;
    disposed = true;
    releaseVisitorGraphics();
    stopWatchingDevice?.();
    keepVisit?.();
    unsubscribeRoute();
    followGraphicsRoute = undefined;
    appEvents.abort();
    for (const frame of appFrames) cancelAnimationFrame(frame);
    appFrames.clear();
  }
  window.addEventListener('pagehide', (event) => {
    if (!event.persisted) disposeApp();
  }, { signal: appEvents.signal });
  let cleanupRuntime: (() => void) | undefined;
  let stopGraphicsLoad: (() => void) | undefined;
  let graphics: ReturnType<typeof createVisitorGraphics> | undefined;
  // The canvas can be detached and reattached (even the same node) while
  // the renderer is downloading. Only its current mount may accept a result.
  let canvasMount: { canvas: HTMLCanvasElement } | undefined;
  // Keep the lightweight view in front until a real frame has completed.
  const needsLightScene = () => !visitorFrameReady || graphics?.mode() === 'light';

  // THE COVER AND THE CURTAIN (src/app/boot.ts; index.html, `#boot`). The cover stands from the first paint until
  // the place's forecast, the picture's programs and textures and its first frames are all in hand, then leaves by
  // its fade onto the artwork alone; the readings come after it. At a change of view the readings go first, the
  // picture is held until what the arriving view draws is made, the artwork arrives, and only then its readings.
  const firstCover = bootCover(visitor);
  firstCover.started();
  const curtain = readingsCurtain(visitor, (ms, step) => after(ms, step));
  /** The place whose first scene the cover waits for, since when, and when its forecast was first seen; null: it waits for none. */
  let covering: { id: string; from: number; forecastAt: number | null } | null = null;
  /** The condition's word last written to the log. */
  let conditionNoted = '';
  /** Whether a scene of a place has been shown: from then on the cover is not raised again and the curtain keeps the order. */
  let sceneShown = false;
  /** What draws the artwork: not known yet, the light scene for good, or the canvas. */
  let graphicsState: 'pending' | 'light' | 'webgl' = 'pending';
  /** The canvas since its doors were last walked: whether a walk is on, the frames drawn and those the card finished. */
  const steady = { walking: false, drawn: 0, completed: 0 };
  /** Frames drawn the card has not finished yet, and how many of them were drawn before the counts were last begun anew: their ends are not counted. */
  const owed = { out: 0, stale: 0 };
  /** The frame makes what it draws (`directOf`, below): no door is walked before a frame, so a frame links only its own programs. */
  let direct = false;
  /** The counts of the artwork begin anew: a frame drawn before now is not one of the page arrived at. */
  const steadyAnew = (): void => { owed.stale = owed.out; steady.drawn = steady.completed = 0; };
  /** The longest a walk holds the picture, seconds: behind the cover; while the simple picture stands in its place (nothing is held from the visitor); at a change of view in sight. */
  const walkMost = (): number => (covering ? COVER_WALK_MOST_SECONDS : !visitorFrameReady ? SIMPLE_WALK_MOST_SECONDS : VIEW_WALK_MOST_SECONDS);
  /** The readings wait for their artwork: since when, since when it has stood, and the least it stands alone. */
  let readingsWait: { from: number; stoodAt: number | null; alone: number } | null = null;
  /** The cover still stands over the page made beneath it, waiting for the display's pace (`revealScene`). */
  let coverWaitsPace = false;
  /**
   * THE WORDS OF THE FORECAST AND OF THE MAP ARE DRAWN ONCE BENEATH THE COVER (`wordsAhead`). A display draws a kind
   * of thing slowly the first time it meets it: MEASURED Dec 29, 2026 (software drawing, draws of the 3D picture
   * left out, a phone's window at 3x, the quick moves): the first coming of the Forecast's words left 233 to 450 ms
   * between two ticks of the display and the Map's 350 to 367 ms, with nothing of 50 ms or more on the page's
   * thread; their second coming left 0 to 100 ms; and words first drawn at 4 thousandths of their strength left
   * their next coming as quick as a second one. The lead's Tesla T4 gave a frame of 333 ms at the simple Forecast's
   * first coming with no long task. So while the cover is a thousandth less than opaque and waits for the display's
   * pace (`revealScene`, ./boot.ts `evenPace`), the two pages' words stand beneath it too, inert and unread; they
   * stand until the display keeps pace WITH them (`aheadPaced`, the cover's own judge of the pace and its own most,
   * ./boot.ts) and are taken away before the pace is judged on the page alone, so the cover waits for the page it
   * will show. The Map stands there with its land and its towns and no weather asked. What a visitor's own card
   * gains is UNKNOWN.
   *
   * THEY STAND WHOLE, NOT A HUNDREDTH LESS. A page that comes in sight comes by the curtain's fade and then stands
   * whole, and the display draws the two differently (a group drawn apart and laid in; then each thing straight onto
   * the picture). MEASURED Dec 29, 2026 (software drawing, draws of the 3D picture left out, a phone's window at 3x,
   * the first coming of the Map with the 3D picture in sight, gaps between two ticks of the display with nothing of
   * 50 ms or more on the page's thread): the gap at the fade's end, 1.1 to 1.2 s after the tap, was 104 to 125 ms
   * in 12 runs of 12 with the words a hundredth less than whole, and 0 to 77 ms in 10 runs of 10 with them whole.
   * Beneath a cover a thousandth less than opaque no strength of theirs moves a pixel by one step of 255.
   *
   * THEY STAND UNTIL THE DISPLAY KEEPS PACE WITH THEM, NOT A COUNT OF TICKS. MEASURED the same day and way, the
   * words whole and given their time by a check's own build: the gap at the fade's start (0.8 s after the tap) was
   * 253 to 288 ms where they had stood 2 ticks (3 runs), 184 to 235 ms after 4 (3 runs), 76 to 200 ms after 8 (3
   * runs) and 77 to 135 ms after 14 (3 runs); a page really visited in the simple tier left 72 to 81 ms. A drawing
   * taken away before the display had done with it gave little. That rig's display takes 3.5 s and more over the
   * three pages and never keeps pace beneath the cover, so there the cover's most ends the stand: 4 or 5 ticks, the
   * gap at the fade's start 243 to 379 ms (4 runs), the cover's fade 4.2 to 4.7 s after the page's start where it
   * had been 4.1 to 4.6 s. What a display that keeps pace gains is UNKNOWN. Checks' words: `?words=faint`,
   * `?words=both`, `?words=late`.
   */
  let wordsAhead = false;
  /** The words drawn ahead stand a hundredth less than whole (a check's words alone: `?words=faint`, `?words=both`). */
  let wordsAheadFaint = false;
  /**
   * THE MOST THE WORDS DRAWN AHEAD STAND BENEATH THE COVER, ms from the page's making: the most they stood until Dec 29,
   * 2026 (then with a count of 4 ticks beside it). With the display's pace their only end (round 34) they stood to the
   * cover's own most where the display did not keep pace with them, and the cover with them. STATED by the lead's
   * measure of round 34 on a rented Tesla T4 (return visits, one run each, ms to the Forecast tab taking a finger):
   * tablet 2,291 and desktop 1,887, where round 33 (the count of ticks) gave 1,734 and 1,435; the phones 1,944 and
   * 1,563, where it gave 2,044 and 1,781. They stand whole, and until the display keeps pace with them, as round 34
   * has it, but no longer than this: a display that keeps pace is not held one tick longer than in round 34, and a
   * slow one no longer than in round 33. What the T4 gives with it is UNKNOWN until it is measured there.
   */
  const WORDS_AHEAD_MOST_MS = 800;
  // The taps on the tabs (./tabTaps.ts): the readings leave, then the page moves; the last tap in the wait is the one kept.
  const tabTaps = createTabTaps({
    route: () => store.address().route,
    go: (page) => { store.nav.go(page); },
    shown: () => sceneShown,
    alive: () => !disposed && !!currentPlace,
    leave: () => { readingsLeave(); },
    render: () => { render(); },
    after: (ms, step) => { after(ms, step); },
    outMs: READINGS_OUT_MS,
    // The 3D picture in sight: the page tapped is made ready behind it (`visitorAhead`, set where the runtime begins).
    ahead: (page) => visitorAhead?.(page) ?? null,
    now: () => wallMs(),
    mostMs: AHEAD_MOST_MS,
    // The film's move from page to page is some seconds long and one begun is gone through, so the taps of a fast
    // hand are let come first (`TAP_SETTLE_MS` after the last). The quick moves take a new tab at any share: no wait.
    settleMs: quickMoves ? 0 : TAP_SETTLE_MS,
  });
  /**
   * THE 3D PICTURE IS MADE WHILE THE VISITOR IS STILL (the lead's review of Dec 28, 2026, 7:04 PM MST, a rented Tesla
   * T4: "the default link's hand-over to 3D lands in the middle of the visitor's first taps: phone Places 929 ms
   * response, 17 fps, one 1,167 ms frame ... defer it until the visitor has been still for a moment, and never start
   * it during a transition"). When the visitor last pressed anything (a tab, a key, the page), ms of the live clock.
   * Behind the simple picture nothing is asked of the card and no frame is tried or drawn through a change of view
   * and for `QUIET_BEFORE_CARD_MS` after a press, a key or a scroll (the lead's order of 9:56 PM MST: "no card work
   * while the visitor is active on simple pictures"; 600 ms before, which put the card's work between the taps of a
   * walk), and the two pictures change places only after `STILL_BEFORE_HANDOVER_MS` with nothing pressed.
   */
  let pressedAt: number | null = null;
  const pressed = (): void => { pressedAt = wallMs(); };
  const visitorStill = (ms: number): boolean => tabTaps.waiting() === null && (pressedAt === null || wallMs() - pressedAt >= ms);
  if (visitor) {
    document.addEventListener('pointerdown', pressed, { signal: appEvents.signal, capture: true, passive: true });
    document.addEventListener('keydown', pressed, { signal: appEvents.signal, capture: true, passive: true });
    // A page being scrolled or dragged is the visitor's as much as one being tapped.
    for (const kind of ['wheel', 'touchmove', 'scroll'] as const) document.addEventListener(kind, pressed, { signal: appEvents.signal, capture: true, passive: true });
  }
  /** The light scene leaves by a fade where the canvas takes its place in sight. */
  let lightLeaving = false;
  /** The simple picture's readings are leaving for the 3D picture to take its place (`completeVisitorFrame`). */
  let handingOver = false;
  /**
   * The canvas is out of sight (the cover or the simple picture stands in its place) and its frames are being tried
   * for the programs they need (`tryFrame`): it is drawn SMALL meanwhile. A try draws for real whatever needed no new
   * program, again at each try, and a frame not seen is as well drawn in few pixels: MEASURED Dec 28, 2026, software
   * drawing, Denver on a clear night at 1440x900, a frame took the card 2.6 to 5.3 s at its own size, so five tries
   * took 17 s. It takes its own size in the tick that draws the frame the visitor is to see.
   */
  let drawnSmall = false;
  /**
   * FOR A MEASURING TOOL (the lead's ask of Dec 28, 2026, 6:18 PM MST): `window.__wx`, read at any time. `tier` is what
   * draws the picture IN SIGHT ('simple' until the 3D canvas has taken the simple picture's place); `ready` is that
   * the 3D canvas is the one in sight; `fps` is the frames the card FINISHED in the last second at the picture's own
   * size (null while the simple picture stands or the canvas is drawn small out of sight); `programs` is the count
   * of shader programs the card holds. Nothing a visitor sees.
   */
  const wxDone: number[] = [];
  const wxRead = (): NonNullable<Window['__wx']> => {
    const ready = visitorFrameReady && graphicsState === 'webgl', now = wallMs();
    while (wxDone.length > 0 && now - wxDone[0]! > 1000) wxDone.shift();
    // `uxLog`: the page's own notes, [ms of the page's clock, words] each, the same list `window.uxLog()` gives;
    // `lastWhy`: the words of the newest one (the lead's run of 9:16 PM MST read both here and found neither).
    // Read by name; neither is listed with the five above, so a tool that writes the whole of `__wx` down at every
    // sample does not write the notes down each time.
    const read = { tier: ready ? '3d' : 'simple', level: graphics?.mode() ?? null, ready, fps: ready ? wxDone.length : null, programs: runtime?.renderer.three.info.programs?.length ?? 0 } as NonNullable<Window['__wx']>;
    Object.defineProperty(read, 'uxLog', { enumerable: false, value: uxNotes });
    Object.defineProperty(read, 'lastWhy', { enumerable: false, value: uxNotes.length > 0 ? uxNotes[uxNotes.length - 1]![1] : '' });
    return read;
  };
  if (typeof window !== 'undefined') Object.defineProperty(window, '__wx', { configurable: true, get: wxRead });
  /** The canvas owes a change of size for a new level: taken in the tick that draws the next frame. */
  let resizeDue = false;
  /** Told by the page: what the canvas is about to draw may have changed, so its doors are walked before the next frame. */
  let visitorMeet: (() => void) | undefined;
  /**
   * THE PAGE TAPPED IS MADE READY BEHIND THE ONE IN SIGHT (the lead's review of Dec 28, 2026, 7:53 PM MST, a rented
   * Tesla T4: "the page in between is empty ... the old picture is not being held"). Where the 3D picture is the one
   * in sight, a tap on a tab asks the card for the programs of that tab's view while the page in sight goes on being
   * drawn, readings and all; the address moves once the card has built them (src/app/tabTaps.ts, `ahead`), and the
   * view's own move begins on a frame that waits for nothing. Before this the readings left at the tap, the address
   * moved 170 ms later, and the picture then stood still and wordless while the card built the arriving view.
   * Given the page tapped: begins, and answers whether it is ready. Null where nothing is made ahead (no 3D picture in sight).
   */
  let visitorAhead: ((page: string) => (() => boolean) | null) | undefined;
  /** The share of the first list met, 0 to 1, for the cover's bar. */
  let visitorWarmShare: (() => number) | undefined;
  let watching = false;
  const pageKeyOf = (at: Readonly<Address>): string => `${at.route === 'search' ? store.underAddress().route : at.route}|${at.place ?? ''}`;
  let pageKey: string | null = null;
  const forecastIn = (id: string): boolean => {
    const at = store.address();
    if (at.place !== id) return false;
    try { return source.values({ ...at, route: 'now' }, realInstantMs()).state !== 'loading'; } catch { return true; }
  };
  /**
   * Whether the picture in sight stands on the page of the address: always where the simple picture is the one in
   * sight (it is laid by the address); in 3D once the frame drawn last is laid by it (`takeShown`: past the half of
   * the move there). The readings are never let in before that, however long it takes (`watch`): they are laid by
   * the picture's page, and would be the words of the page left over a picture on its way out.
   * MEASURED Dec 28, 2026 (software drawing, 3D asked for by name, 720 by 450, the taps Forecast, Map, Places, Now,
   * Map, Now 2.5 s apart on a card that draws under one frame a second): eight seconds after the last tap the Map's
   * headline and time bar came in over a picture a fifth of the way from the Map to Now, by `READINGS_MOST_MS` alone.
   */
  const pictureOnPage = (): boolean => {
    if (unseenBehind() || !runtime || !graphics || graphics.mode() === 'light') return true;
    return shown !== null && pageKeyOf(shown) === pageKeyOf(store.address());
  };
  /**
   * NO TYPE OVER AN EMPTY SCENE (the lead's order of Dec 28, 2026, 5:21 PM MST, item B: "Gate every label on its
   * artwork actually being drawn"). The readings wait for their artwork whole and at rest (`artworkStands`), and at
   * most `READINGS_MOST_MS`; past that they come in over a 3D picture only where it stands on their page and the
   * card has finished one frame of it that held every body of the page (`steady`, counted from frames `frameWhole`
   * passed). A page whose artwork never comes keeps its readings out until the card is let go for the simple
   * pictures (./graphics/index.ts, a card that stopped answering), where they come in at once.
   */
  const pictureDrawnOnce = (): boolean => {
    if (unseenBehind() || !runtime || !graphics || graphics.mode() === 'light') return true;
    return pictureOnPage() && !steady.walking && steady.drawn >= 1 && steady.completed >= 1;
  };
  /** Whether the artwork of the view stands: the light scene at once; the canvas once its doors are walked, its move is (nearly) over and the card has finished frames of it. */
  const artworkStands = (whole: boolean): boolean => {
    if (graphicsState === 'light') return true;
    const live = runtime;
    // The readings have left for the 3D picture to take the simple one's place: they wait for it.
    if (handingOver) return false;
    // The simple picture stands in the 3D picture's place until the card has made it (`needsLightScene`): it is the artwork meanwhile.
    if (graphicsState === 'pending') return true;
    if (!graphics || graphics.mode() === 'light') return true;
    if (!live || !visitorFrameReady) return true;
    if (steady.walking) return false;
    // The picture drawn last stands on another page than the address (its move there has not come half way, or has not begun while the card is asked for the page's programs): not this page's artwork.
    if (!pictureOnPage()) return false;
    // The frame made what it drew: one such frame finished by the card is the picture whole. After a walk: two drawn, and the card's word on them.
    if (direct ? steady.drawn < 1 || steady.completed < 1 : steady.drawn < 2 || steady.completed < (whole ? 3 : 2)) return false;
    const moving = live.moveNow();
    // The readings come with the bodies of the page arrived at: from the half of the move, where the picture changes hands (`takeShown`).
    if (moving !== null && (whole || moving.state.share < MOVE_HALF)) return false;
    return sceneInHand(live.drawn.info());
  };
  // The waits of a visitor's page are counted in ticks of the display against the one live clock: src/ holds no browser
  // timer and no other clock (tests/no-wall-clock). A capture page is given neither; a page not shown waits till it is seen.
  const uxWall = visitor ? createLiveClock() : null;
  const wallMs = (): number => (uxWall === null ? 0 : uxWall.seconds() * 1000);
  /** A check's readout (tools/ux-measure.mjs): what a visitor's page did and when, ms of the live clock; each door's calls and seconds. */
  const uxNotes: [number, string][] = [];
  const uxNote = (word: string): void => { if (uxWall !== null && uxNotes.length < 2000) uxNotes.push([Math.round(wallMs()), word]); };
  // A check reads the notes on a page that shows its simple pictures too (`window.drawn.visitor` exists only with the 3D picture).
  if (visitor) (window as unknown as { uxLog?: () => readonly [number, string][] }).uxLog = () => uxNotes;
  // A CHECK'S NOTE OF EVERY REQUEST THAT CAME BACK REFUSED (the lead's ask of Dec 30, 2026: one "Failed to load
  // resource: 404" on the console of a return visit on a rented Tesla T4, the file UNKNOWN): the status and the address
  // the browser gives for each of the page's requests answered 400 or more, as the page's own word. Nothing a visitor
  // sees, and nothing is ruled by it. A browser that gives no status for a request says nothing of it here.
  // The page's own calls (above, the source's `fetch`) are noted with the status their reply gives, the weather
  // service's too; the browser's list adds what the page asks for by other ways (its scripts, pictures and files).
  // Each address and status is noted once.
  if (visitor) {
    const noted = new Set<string>();
    refusedNote = (word: string): void => { if (!noted.has(word)) { noted.add(word); uxNote(word); } };
    for (const word of refusedEarly.splice(0)) refusedNote(word);
  }
  if (visitor && typeof PerformanceObserver !== 'undefined' && (PerformanceObserver.supportedEntryTypes ?? []).includes('resource')) {
    try {
      new PerformanceObserver((list) => {
        for (const entry of list.getEntries()) {
          const status = (entry as PerformanceEntry & { responseStatus?: number }).responseStatus;
          if (typeof status === 'number' && status >= 400) refusedNote(`a request came back ${status}: ${entry.name}`);
        }
      }).observe({ type: 'resource', buffered: true });
    } catch { /* No note. */ }
  }
  const uxDoors = new Map<string, { calls: number; waits: number; seconds: number; longest: number }>();
  function after(ms: number, step: () => void): void {
    const due = wallMs() + ms;
    const wait = (): void => { if (uxWall === null || wallMs() >= due) step(); else appFrame(wait); };
    appFrame(wait);
  }
  function watch(): void {
    if (watching || disposed || (!covering && !readingsWait)) return;
    watching = true;
    appFrame(() => {
      watching = false;
      settleCover();
      watch();
    });
  }
  function settleCover(): void {
    if (disposed) return;
    const now = wallMs();
    if (covering) {
      const elapsed = now - covering.from;
      const forecast = forecastIn(covering.id);
      if (forecast && covering.forecastAt === null) { covering.forecastAt = now; uxNote("forecast in"); }
      const stands = artworkStands(true);
      firstCover.progress(Math.min(0.96, 0.12 + (forecast ? 0.22 : 0) + (graphicsState !== 'webgl' ? 0.6 : 0.1 + 0.46 * (visitorWarmShare?.() ?? 0)) + (stands ? 0.1 : 0)));
      if (forecast) firstCover.status('Bringing the sky into view…');
      // THE SIMPLE PICTURE FIRST, ON EVERY MACHINE: the cover waits for the place's forecast and for nothing else. Where
      // the 3D picture already stands it is what the cover leaves on; where it does not, the simple picture is, with
      // its readings, and the 3D picture takes its place by a fade once the card has made it (`completeVisitorFrame`).
      // MEASURED Dec 28, 2026 (software drawing, Denver at dusk, 3D asked for by name): the cover stood 13.3 s for the
      // picture and the readings came 28.6 s after the place was chosen.
      if (forecast || elapsed >= FORECAST_DEADLINE_MS) revealScene();
      return;
    }
    if (readingsWait) {
      // The cover still stands over the page (it waits for the display's pace, `revealScene`): the readings' wait has not begun.
      if (coverWaitsPace) return;
      const elapsed = now - readingsWait.from;
      const stands = tabTaps.waiting() === null && (!currentPlace || forecastIn(currentPlace.id) || elapsed >= READINGS_MOST_MS / 2) && artworkStands(false);
      if (stands) readingsWait.stoodAt ??= now; else readingsWait.stoodAt = null;
      if ((readingsWait.stoodAt !== null && now - readingsWait.stoodAt >= readingsWait.alone && elapsed >= READINGS_OUT_MS) || (elapsed >= READINGS_MOST_MS && tabTaps.waiting() === null && pictureDrawnOnce())) {
        readingsWait = null;
        uxNote('readings in');
        curtain.in();
        lightMapSoon();
      }
    }
  }
  /** Where the simple pictures are shown, the map's land is read while the visitor rests: its page then opens without waiting on it. */
  let lightMapAsked = false;
  function lightMapSoon(): void {
    if (lightMapAsked || graphicsState !== 'light') return;
    lightMapAsked = true;
    const idle = (window as unknown as { requestIdleCallback?: (step: () => void, options?: { timeout: number }) => void }).requestIdleCallback;
    const ask = () => { if (!disposed) void lightMapGeography().catch(() => undefined); };
    if (idle) idle(ask, { timeout: 3000 }); else after(900, ask);
  }
  /** The cover is asked to stand for the place chosen: its forecast and its picture are waited for behind it. */
  function coverPlace(place: LivePlace): void {
    if (!visitor || sceneShown) return;
    covering = { id: place.id, from: wallMs(), forecastAt: null };
    uxNote('place chosen');
    // The Map's land is asked for behind the cover, so that it is there for the Map drawn ahead (`wordsAhead`) and
    // for the first tap on the Map: about 400 KB that the Map's page would ask at that tap (`lightMapSoon` asked it
    // once the readings were in).
    void lightMapGeography().catch(() => undefined);
    curtain.hold();
    // The device's own place takes its name from its forecast point, which has not answered yet: the nearest town
    // of the list may be another name ("Glendale" at Denver), so the cover names no town for it.
    firstCover.raise(place.name && !place.isCurrent ? `Reading the sky over ${place.name}…` : 'Reading the sky…');
    firstCover.progress(0.12);
    watch();
  }
  /** The longest the check's note of the tabs looks for a tab that takes a finger after the cover's fade (`revealScene`), ms. */
  const TAB_LOOKS_MOST_MS = 5000;
  /** The cover leaves onto the artwork alone; its readings follow. */
  function revealScene(): void {
    uxNote(`cover leaves (${graphicsState}${visitorFrameReady ? ', canvas' : ', simple picture'})`);
    covering = null;
    sceneShown = true;
    pageKey = pageKeyOf(store.address());
    firstCover.progress(1);
    curtain.hold();
    readingsWait = { from: wallMs(), stoodAt: null, alone: ARTWORK_AFTER_COVER_MS };
    render();
    // The 3D picture stands by the card's own word on its frames (`artworkStands`): one tick of the display with the
    // page under the cover as it will be seen, then the fade.
    if (visitorFrameReady && graphicsState === 'webgl') {
      appFrame(() => { firstCover.lift(); });
      after(400, () => firstCover.lift());
      watch();
      return;
    }
    // The simple pictures have no such word: the cover leaves once the display keeps pace with the page beneath it
    // (./boot.ts, `evenPace`), and the readings' wait is counted from then.
    const madeAt = wallMs();
    let paced = evenPace(madeAt), aheadTicks = 0;
    /** The display's pace with the words drawn ahead beneath the cover: they stand until it is even again. */
    let aheadPaced = evenPace(madeAt);
    // A CHECK'S NOTE OF THE WAIT ITSELF (nothing a visitor sees, and nothing the wait is ruled by): the display's
    // ticks under the cover, the longest wait between two of them, and what the page's own thread was held for
    // meanwhile, where the browser counts its tasks of 50 ms or more (not Safari). A long wait between two ticks
    // with no such task in it was not the page's work: the browser's own drawing of the page, or a check's tool
    // holding the display for a picture of it (MEASURED from the lead's logs of a rented Tesla T4, Dec 29, 2026:
    // the fade 943 and 944 ms after the words ahead were taken away in two runs, 89 ms in a third).
    const waited = { ticks: 0, last: madeAt, longest: 0, tasks: 0, taskMs: 0, counted: false };
    let takeWaitTasks = (): void => undefined, endWaitTasks = (): void => undefined;
    if (typeof PerformanceObserver !== 'undefined' && (PerformanceObserver.supportedEntryTypes ?? []).includes('longtask')) {
      const count = (entries: PerformanceEntry[]): void => { for (const entry of entries) { waited.tasks += 1; waited.taskMs += entry.duration; } };
      try {
        const tasks = new PerformanceObserver((list) => count(list.getEntries()));
        tasks.observe({ entryTypes: ['longtask'] });
        waited.counted = true;
        takeWaitTasks = () => count(tasks.takeRecords());
        endWaitTasks = () => tasks.disconnect();
      } catch { /* No count: the note says so. */ }
    }
    const leave = (): void => {
      { const now = wallMs(); waited.ticks += 1; waited.longest = Math.max(waited.longest, now - waited.last); waited.last = now; }
      if (covering) endWaitTasks();
      // A cover raised anew meanwhile (another place chosen) is not this wait's to lift.
      if (covering) { coverWaitsPace = false; if (wordsAhead) { wordsAhead = false; render(); } return; }
      // The words drawn ahead stand until the display keeps pace with them (it has drawn them) and no longer than
      // `WORDS_AHEAD_MOST_MS`, and are then taken away: the pace is judged anew on the page alone (the cover's most is
      // still counted from the page's making), so the cover fades over the page it shows.
      if (wordsAhead && (aheadTicks += 1) > 0 && (aheadPaced(wallMs()) || wallMs() - madeAt >= WORDS_AHEAD_MOST_MS)) {
        // A check's word (`?words=both`): a hundredth less than whole first, then whole, each until the pace is even.
        if (wordsBoth && wordsAheadFaint) {
          wordsAheadFaint = false;
          uxNote(`words ahead stood ${aheadTicks} ticks a hundredth less than whole`);
          aheadTicks = 0;
          aheadPaced = evenPace(wallMs());
          render();
          appFrame(leave);
          return;
        }
        wordsAhead = false;
        uxNote(`words ahead stood ${aheadTicks} ticks in ${Math.round(wallMs() - madeAt)} ms`);
        render();
        paced = evenPace(madeAt);
        appFrame(leave);
        return;
      }
      if (wordsAhead || !paced(wallMs())) { appFrame(leave); return; }
      uxNote('cover fades');
      takeWaitTasks();
      endWaitTasks();
      uxNote(`cover's wait: ${waited.ticks} ticks of the display in ${Math.round(wallMs() - madeAt)} ms, the longest ${Math.round(waited.longest)} ms apart; the page's thread ${waited.counted ? `held ${Math.round(waited.taskMs)} ms in ${waited.tasks} tasks of 50 ms or more` : 'not counted'}`);
      coverWaitsPace = false;
      // Whatever wait the readings are in (a place's name may have come meanwhile), it is counted from the fade.
      if (readingsWait) { readingsWait.from = wallMs(); readingsWait.stoodAt = null; readingsWait.alone = Math.max(readingsWait.alone, ARTWORK_AFTER_COVER_MS); }
      firstCover.lift();
      // A CHECK'S NOTE OF WHEN A TAB TAKES A FINGER (nothing a visitor sees, and nothing is ruled by it): the cover
      // takes no finger from its lift (index.html, `#boot[data-lift]`), and the tabs are no readings, so the
      // curtain does not hold them. One look at each tick of the display from the fade: what stands under the
      // middle of the Forecast tab. MEASURED Dec 29, 2026 (software drawing, 820 by 1180 at 2, return visits, a
      // look every 8 ms by the check's own tool): the tab took the finger at the first tick of the display after
      // the fade began, 156 to 190 ms after it, 4 of 4 runs, and before the readings came in. A check's tool that
      // asks from outside the page counts its own turns on top: this note is the page's own word.
      const fadedAt = wallMs();
      let looks = 0;
      const tabTakes = (): void => {
        if (disposed || covering) return;
        looks += 1;
        const tab = document.querySelector<HTMLElement>('[data-visitor-nav] [data-control="tab:forecast"]');
        const box = tab?.getBoundingClientRect();
        const under = tab && box && box.width > 0 && box.height > 0 ? document.elementFromPoint(box.left + box.width / 2, box.top + box.height / 2) : null;
        if (tab && under && (under === tab || tab.contains(under))) { uxNote(`the Forecast tab takes a finger: ${Math.round(wallMs() - fadedAt)} ms after the cover's fade began (tick ${looks} of the display after it)`); return; }
        if (wallMs() - fadedAt < TAB_LOOKS_MOST_MS) appFrame(tabTakes);
        else uxNote(`the Forecast tab took no finger in ${TAB_LOOKS_MOST_MS} ms after the cover's fade began (${looks} looks): ${tab ? 'something stands over it' : 'no tab on the page'}`);
      };
      appFrame(tabTakes);
    };
    coverWaitsPace = true;
    firstCover.thin();
    wordsAhead = true;
    if (wordsLate) wordsAhead = false;
    wordsAheadFaint = wordsFaint || wordsBoth;
    render();
    appFrame(leave);
    watch();
  }
  /** The cover leaves onto the place picker (a first visit, or a place that could not be restored). */
  let pickerShown = false;
  function revealPicker(): void {
    if (!visitor || sceneShown) return;
    // A place that could not be kept (its lookup failed, the device's answer was withdrawn): the cover waits for it no longer.
    covering = null;
    if (pickerShown) { firstCover.lift(); return; }
    pickerShown = true;
    // The picker's own lifts are for the picker: once a place's page has been made beneath the cover (`revealScene`),
    // the cover is that page's to lift, at the display's pace.
    const mine = (): boolean => !disposed && !covering && !sceneShown;
    const lift = () => { if (mine()) appFrame(() => appFrame(() => { if (mine()) firstCover.lift(); })); };
    // A device that answers where it is without a prompt (leave given on an earlier visit) is waited for behind the
    // cover: lifted for the picker at once, the cover came back a moment later for the place (MEASURED: lifted at
    // 0.22 s, raised again at 0.33 s). The picker is shown after all if the answer is slow or does not come.
    const lettered = Promise.race([typeFontReady().catch(() => undefined), new Promise<void>((resolve) => after(1200, resolve))]);
    const asked = locatesAtStart(new URL(window.location.href).searchParams.get('place')).catch(() => false);
    void asked.then((waits) => { if (waits && mine()) { firstCover.status('Finding your location…'); firstCover.progress(0.06); } });
    void Promise.all([lettered, asked]).then(([, waits]) => { if (waits) after(COVER_LOCATING_MOST_MS, lift); else lift(); });
    after(2000, () => { void asked.then((waits) => { if (!waits && mine()) firstCover.lift(); }); });
    // The 3D picture's program is not asked for here: the first page is the simple picture's on every machine, and the
    // program (1.1 MB, 388 kB packed) is fetched once that page stands and rests (`requestGraphics`).
  }
  /** The readings go and wait for the artwork of the page arrived at. */
  function readingsLeave(): void {
    if (!visitor || !sceneShown) return;
    curtain.out();
    const now = wallMs();
    if (readingsWait) readingsWait.stoodAt = null;
    else readingsWait = { from: now, stoodAt: null, alone: ARTWORK_ALONE_MS };
    watch();
  }
  /**
   * THE CARD IS JUDGED BEHIND THE SIMPLE PICTURE (the lead's order of Dec 28, 2026, 5:21 PM MST: "if the device cannot
   * hold a steady frame rate ... stay on or fall back to simple pictures"). Before the 3D picture is shown its frames
   * are drawn at their own size out of sight, and the card's finished frames give its rate (./graphics/index.ts, the
   * start probe and the standing rule, which step the level down). The picture takes the simple one's place only at
   * a level the card holds at `HANDOVER_LEAST_FPS`; a card that has not shown that within `JUDGE_MOST_MS` of drawing
   * at a level keeps the simple pictures for good (`judgeCard`). MEASURED by the lead on a rented Tesla T4 (the page
   * before this, a night sky): 11.8 to 38.9 frames a second at rest in 3D, 58 to 60 with the simple pictures.
   * `graphics=force` (a check's word) is shown whatever the rate.
   */
  /** The display's own rate, ticks a second, over the simple picture at rest before the card was asked for anything. `null`: not measured. */
  let displayFps: number | null = null;
  const cardHolds = (owner: ReturnType<typeof createVisitorGraphics>): boolean => {
    if (graphicsWord === 'force') return true;
    const read = owner.read();
    return read.judged && read.rate !== null && read.rate >= handoverLeastFps(displayFps);
  };
  /** Since when the card has drawn frames of the picture's own size out of sight, to be judged by. */
  let judgedFrom: number | null = null;
  /**
   * EVERY TAB IS MADE BEFORE THE 3D PICTURE TAKES THE SIMPLE ONE'S PLACE (the lead's round 13 of Dec 28, 2026, 9:56 PM
   * MST, a rented Tesla T4: in 3D, "desktop default first Forecast tap ... one 1,466.6 ms frame; long tasks only
   * [1,106,106]", and a desktop at rest in 3D at 26 frames a second with the next tab being made behind it). The
   * card's first use of a program stops the browser's own frames for as long as it takes, whatever the page's thread
   * does, so it is spent where no picture of the card's is in sight and no finger on the page: behind the simple
   * picture, the visitor still (`QUIET_BEFORE_CARD_MS`), the second list holds the view of every other tab, and the
   * two pictures change places once it is over (or `SIMPLE_WALK_MOST_SECONDS` of it have been spent). True: it is.
   */
  let tabsMade = false;
  /** Since when that list has been walked behind the simple picture; null before. */
  let tabsFrom: number | null = null;
  function judgeCard(): void {
    const owner = graphics;
    if (!owner || visitorFrameReady || handingOver || drawnSmall || judgedFrom === null || graphicsWord === 'force' || owner.mode() === 'light') return;
    if (document.hidden) { judgedFrom = wallMs(); return; }
    if (wallMs() - judgedFrom < JUDGE_MOST_MS || cardHolds(owner)) return;
    const least = Math.round(handoverLeastFps(displayFps)), rate = owner.read().rate, was = owner.mode();
    if (owner.lighten()) {
      // A lighter level is tried, as where the rule steps down: its programs are asked for first, out of sight.
      const mode = owner.mode();
      uxNote(`the card did not hold ${least} frames a second at ${was} (${rate === null ? 'no rate' : rate.toFixed(1)}): ${mode} is tried`);
      judgedFrom = null;
      if (runtime && mode !== 'light') { runtime.setLevel(mode); resizeDue = true; visitorMeet?.(); }
      return;
    }
    uxNote(`the card did not hold ${least} frames a second at ${was} (${rate === null ? 'no rate' : rate.toFixed(1)}): the simple pictures stay`);
    judgedFrom = null;
    owner.leave('slow');
  }
  function lightLeaves(): void {
    if (lightLeaving || disposed) return;
    lightLeaving = true;
    document.documentElement.setAttribute('data-light-leaving', '');
    after(LIGHT_LEAVES_MS, () => {
      lightLeaving = false;
      document.documentElement.removeAttribute('data-light-leaving');
      if (!disposed) render();
    });
  }
  function completeVisitorFrame(seconds: number) {
    if (disposed || !graphics || graphics.mode() === 'light') return;
    const owner = graphics;
    // A frame drawn small (out of sight, `drawnSmall`) says nothing of the card's rate at the picture's own size.
    const changed = drawnSmall ? false : owner.completed(seconds);
    // A slow or lost context can synchronously release the runtime here.
    if (disposed || graphics !== owner) return;
    const mode = owner.mode();
    if (changed && runtime && mode !== 'light') {
      // The level's programs are made first, with the picture drawn last still in sight; the canvas takes its new
      // size in the tick that draws the next frame (`resizeDue`), so a change of level is never a black frame.
      const step = owner.read().step;
      uxNote(`level to ${mode}${step === null ? '' : step.by === 'climb' ? ` (the card held ${CLIMB_FPS} frames a second or more at ${step.from}, ${step.rate.toFixed(1)} at the last; the seconds asked are over)` : ` (${step.by === 'probe' ? `the start probe: ${owner.read().probeRates.map((one) => one.toFixed(1)).join(' then ')}` : `the standing rule: ${step.rate.toFixed(1)}`} frames a second at ${step.from}, ${levelFloor(step.from)} asked)`}`);
      runtime.setLevel(mode);
      resizeDue = true;
      visitorMeet?.();
    }
    if (owed.out > 0) owed.out -= 1;
    if (owed.stale > 0) owed.stale -= 1; else steady.completed += 1;
    if (!drawnSmall) { wxDone.push(wallMs()); if (wxDone.length > 240) wxDone.shift(); }
    if (steady.completed > 0 && steady.completed <= 3) uxNote(`frame ${steady.completed} finished by the card (${mode})`);
    // The canvas comes in sight on a frame that held the whole page (`frameWhole`), finished by the card; under the cover, not before the place's forecast is in it.
    // And where the simple picture stands in sight: not before the card has shown, on frames of the picture's own size
    // drawn behind it, that it holds `HANDOVER_LEAST_FPS` (`cardHolds`), and the scene is at rest with every file in hand.
    // `?land=3d` (R37): nor on a frame whose land is the small first body (`landFirstInFrame`; the Map's own slab in sight, `landHere`).
    if (!visitorFrameReady && !handingOver && !drawnSmall && mode !== 'light' && !steady.walking && steady.drawn > 0 && steady.completed > 0 && (!covering || forecastIn(covering.id)) && !(mapLand3d && runtime !== null && landFirstInFrame(runtime.drawn.info())) && (!sceneShown || covering !== null || (cardHolds(owner) && runtime !== null && runtime.moveNow() === null && sceneInHand(runtime.drawn.info()) && readingsWait === null && tabsMade && visitorStill(STILL_BEFORE_HANDOVER_MS)))) {
      const show = (): void => {
        visitorFrameReady = true;
        uxNote('canvas in sight');
        // In sight (the cover has gone, or never stood for this): the light scene leaves by a fade, not a cut.
        if (sceneShown && !covering) lightLeaves();
        render();
      };
      if (sceneShown && !covering) {
        // The simple picture stands in sight. As at a change of view: the readings go first, the two pictures change
        // places alone, and the readings come back once the fade is over and the 3D picture stands.
        const read = readingsWait === null && !coverWaitsPace;
        if (readingsWait) { readingsWait.stoodAt = null; readingsWait.alone = Math.max(readingsWait.alone, LIGHT_LEAVES_MS); }
        else readingsWait = { from: wallMs(), stoodAt: null, alone: LIGHT_LEAVES_MS };
        watch();
        if (read) {
          handingOver = true;
          uxNote(`simple picture hands over: readings out (the card held ${owner.read().rate?.toFixed(1) ?? 'no rate'} frames a second at ${mode} out of sight; ${Math.round(handoverLeastFps(displayFps))} asked)`);
          curtain.out();
          after(READINGS_OUT_MS, () => {
            handingOver = false;
            if (disposed || graphics !== owner || owner.mode() === 'light') return;
            show();
          });
          return;
        }
      }
      show();
    }
  }
  function startVisitorCanvas(canvas: HTMLCanvasElement) {
    if (disposed) return false;
    uxNote('canvas asked');
    graphics = createVisitorGraphics(canvas, visitorFallback, simpleAsked);
    resetVisitorGraphics();
    graphicsState = graphics.mode() !== 'light' ? 'webgl' : 'light';
    uxNote(`graphics ${graphics.mode()}`);
    return graphics.mode() !== 'light';
  }
function resetVisitorGraphics() {
    visitorFrameReady = false;
    drawnSmall = false;
    judgedFrom = null;
    tabsMade = false; tabsFrom = null;
    canvasGlass = false;
    graphics?.reset();
  }
  function releaseVisitorGraphics() {
    canvasMount = undefined;
    stopGraphicsLoad?.();
    stopGraphicsLoad = undefined;
    const owner = graphics;
    graphics = undefined;
    const previous = runtime;
    runtime = null;
    // What the last frame stood on goes with it: the interface is laid by the address from here (`unseenBehind`).
    shown = null;
    shownView = null;
    frameTime = null;
    landNow = 0;
  const cleanup = cleanupRuntime;
  cleanupRuntime = undefined;
  try {
    cleanup?.();
  } finally {
    try {
      previous?.dispose();
    } finally {
      try {
        owner?.dispose();
      } finally {
        window.drawn = { ready } as unknown as Drawn;
        panelScroll = null;
        visitorFrameReady = false;
      }
    }
  }
  }
  function visitorRatio(width: number, height: number, dpr: number) {
    // Out of sight (`drawnSmall`): the canvas is drawn small, its shorter side `TRY_SHORT_SIDE_PX` pixels.
    if (drawnSmall) return Math.min(graphics?.ratio(width, height, dpr) ?? dpr, TRY_SHORT_SIDE_PX / Math.max(1, Math.min(width, height)));
    return graphics?.ratio(width, height, dpr) ?? dpr;
  }
  function visitorFallback(why?: unknown) {
    if (disposed) return;
    // A check's readout: the page lets its own context go here (`dispose`), which a watcher of the canvas reads as a
    // context lost by the card. The note says which it was: the card's ('context-lost'), or the page's own verdict.
    { const read = graphics?.read(); uxNote(`the simple pictures from here on (${typeof why === 'string' ? why : why instanceof Error ? `the program failed: ${why.message}` : 'no word'}): the 3D picture was ${visitorFrameReady ? 'in sight' : 'out of sight'}${read ? `, ${read.rate === null ? 'no rate' : `${read.rate.toFixed(1)} frames a second`} at the last count, ${read.changes} changes of level` : ''}`); }
    graphicsState = 'light';
    steady.walking = false;
    canvasGlass = false;
    noPicture = null;
    releaseVisitorGraphics();
    render();
  }
  let forecastPreview: ForecastPeriod | null = null;
  function setForecastPreview(period: ForecastPeriod | null) {
    if (disposed || forecastPreview === period) return;
    forecastPreview = period;
    render();
  }
  function adoptLocation(place: LivePlace) {
    locationGeneration++;
    restoringLocation = false;
    currentPlace = place;
    watchSelectedLocation();
    source.selectPlace(place);
    source.values({ ...store.address(), place: place.id }, realInstantMs());
    forecastPreview = null;
    choosing = false;
    coverPlace(place);
  }

  function restoreLocation(place: LivePlace) {
    adoptLocation(place);
    if (store.address().place !== place.id) {
      store.nav.set({ place: place.id }, 'replace');
    } else {
      showRoute();
    }
  }

  function selectLocation(place: LivePlace) {
    if (disposed || !visitor) return;
    adoptLocation(place);
    // Only an explicit choice should change where a bare link opens.
    rememberLocation(place);
    store.nav.go('now', { place: place.id });
    render();
  }
  if (visitor) {
    const choosePlace = placeSelection({
      lookup: lookupPlace,
      select: selectLocation,
      requestDevice: () => store.nav.askLocation(),
      retry: () => store.nav.askLocation(),
      isCurrent: () => {
        const generation = locationGeneration, epoch = pickerEpoch, href = window.location.href;
        return () => !disposed && generation === locationGeneration && epoch === pickerEpoch &&
          href === window.location.href;
      },
    });
    store.onSelectPlace(id => {
      if (!disposed) void choosePlace(id);
    });
  }
  store.onAskLocation(() => {
    if (!visitor) return;
    choosing = true;
    render();
  });

  // The saved places' three acts (DATA 9.4): the value source's store carries each out and tells through
  // `onChange`; never in capture. Until the source has the call, an act changes nothing.
  store.onSavedPlaces((act) => {
    if (!liveClock) return;
    const carry = (source as { savedPlaces?: (act: SavedPlacesAct) => boolean }).savedPlaces;
    if (carry?.call(source, act)) render();
  });

  /**
   * The values of the frame, asked with the Map's view (D71): the box in degrees and the layout's name, from the
   * runtime's `info().mapBox`. The source takes the third argument from its next build; until then it reads two.
   */
  const valuesNow = () => {
    const at = shownAddress();
    const box = seenRuntime() ? (infoOf(seenRuntime()!) as { mapBox?: unknown }).mapBox : null;
    const ask = source.values as (address: Readonly<Address>, worldMs: number, view?: MapView | null) => ReturnType<typeof source.values>;
    return ask.call(source, at, worldMs(), mapViewOf(at.route, box));
  };

  /**
   * The panels' scroll as a screen is handed it (MOTION 9.7): the runtime's own, with the finger's speed turned
   * from px a second into px a beat by the bar drawn last. Null until the picture exists.
   */
  let panelScroll: PanelScroll | null = null;

  // Who draws the panels' glass (METHOD part 15): the canvas, or the page's own fill (the named fallback) where the
  // stand-in drawer draws the picture and where no picture can be drawn at all.
  let canvasGlass = glassByCanvas(drawerOf(window.location.href) === 'standins' ? 'standins' : 'pipeline');
  /**
   * Whether a visitor's Map is the page's own flat map (`lightMap`): where the canvas draws no glass, as ever, but
   * under `?land=3d` (`mapLand3d`) not while the 3D picture is in sight, where the Map's screen stands over the world's
   * own land and nothing else is laid over it.
   */
  function mapIsPages(): boolean {
    return !canvasGlass && !(mapLand3d && visitorFrameReady);
  }
  /**
   * A step of layout on a live page (the lead's ruling of Dec 8, 2026, 11:50 AM MT): from the step to the first frame
   * of the new layout no frame is drawn and the canvas's buffer, sized anew, is empty. The last frame's own sky stands in the
   * world's place meanwhile and the page lays the panels' fill itself (the named fallback), as where no canvas draws.
   */
  let skyStands = false;

  /** The other side of a move whose numbers cross: what the frame and the canvas draw it from. */
  type OtherSide = { address: Readonly<Address>; values: Values };
  /** The row of Search the keys have lit (src/ui/frame/openFocus.ts): one holder for the page and for the canvas's face, which draws its plate. */
  const rowLit = createLitRow();
  /** The interface for the canvas from one frame's own facts: the page's screen is drawn from the same. */
  /** The props of the screen the canvas's face is drawn from, on one frame's own facts. */
  const facePropsOf = (frame: FrameLayout, at: Readonly<Address>, values: Values, motionBars: number, minutes: number, moving: MoveNow | null, openingRead: unknown): ScreenProps =>
    screenPropsOf({
      frame,
      address: at,
      nav: store.nav,
      values,
      motionBars,
      worldMinutes: minutes,
      reducedMotion,
      moving,
      opening: openingView(openingRead),
      hours: runtime ? runtime.hours : null,
      timeBar: runtime ? runtime.timeBar : null,
      touch: runtime ? runtime.drawn.touch : null,
      scroll: panelScroll,
      litRow: rowLit.read(at.q),
    });
  /** The props of the other side of a cross on the same frame: no hand, no touch, no scroll. */
  const otherPropsOf = (frame: FrameLayout, other: OtherSide, motionBars: number, minutes: number, moving: MoveNow | null, openingRead: unknown): ScreenProps =>
    screenPropsOf({ frame, address: other.address, nav: store.nav, values: other.values, motionBars, worldMinutes: minutes, reducedMotion, moving, opening: openingView(openingRead), hours: null, timeBar: null, touch: null, scroll: null });
  /**
   * A step of layout's slide (fault 305; src/ui/frame/slide.ts), live alone: the layout a size left, kept from the
   * step until the size-to-size move it begins is over. Through the walk before that move the pose is the move's
   * first, so nothing jumps when the move begins. Capture never sets it.
   */
  let slideFrom: LayoutName | null = null;
  let slideBegun = false;
  /**
   * Under reduced motion a visitor's step of layout is a 1-beat fade (kit/spec/MOTION.md, 12.12): the interface of the layout arrived at
   * comes by the fade's own share, as the canvas does, where before it stood whole in the step's one frame. `sizeFadeAsked`: the frames laid
   * since the step, or null when none is in hand; a step whose fade has not begun after `SIZE_FADE_WAIT` frames shows the interface whole.
   */
  let sizeFadeAsked: number | null = null;
  let sizeFadeBegun = false;
  const SIZE_FADE_WAIT = 12;
  const sizeFade = (moving: MoveNow | null): number | null => {
    if (sizeFadeAsked === null) return null;
    if (moving !== null && moving.move.name === REDUCED_FADE && !moving.state.done) {
      sizeFadeBegun = true;
      return Math.min(1, Math.max(0, moving.state.share));
    }
    sizeFadeAsked += 1;
    if (sizeFadeBegun || sizeFadeAsked > SIZE_FADE_WAIT) {
      sizeFadeAsked = null;
      return null;
    }
    return 0;
  };
  /** The scale of the frame drawn last on the live road (`faceNow`), and of the frame the slide left: the day words' gap to their plates is carried in its px. */
  let scaleDrawn: number | null = null;
  let slideScale: number | null = null;
  /**
   * The live road's rest left (MOTION 12.12; the table's row "Size to size"): the frame the slide left, in its own layout at its own size.
   * A visitor's window is at the size it arrives at from the step on, so the frame of the instant is the rest arrived at.
   */
  let slideRest: FrameLayout | null = null;
  /**
   * From where the parts stand: the way the slide has come (`slideWay`, its pose now). `slideOld` is the move that stood
   * at the step: the slide's own is the next one.
   * LAB (the lead's ruling of Dec 10, 2026, 11:37 AM MT): ONE CLOCK. A step that turns back inside a slide is mirrored by the
   * mover alone (src/motion/mover.ts, `startLeg`: the move back starts at the mirror of the instant it turned at), so the
   * slide reads that move's place and share as they are; it keeps no way come and no share turned at of its own.
   */
  let slideWay = 0;
  let slideOld: unknown = null;
  /**
   * LAB (capture's road): the layout a move between two layouts arrives at, while that move stands and no live step
   * began a slide. There (`setMove`: capture, the film) the frame is laid in that layout from the move's first instant
   * and the slide is the move's and the instant's alone: nothing a frame before left is read.
   * LAB (step 2, the lead's ruling of Dec 9, 2026, 7:29 PM MT): share 0 lays the layout LEFT, whole and unposed, so the
   * move's first instant is the rest it leaves, to the pixel; the layout arrived at is laid from the first share over 0.
   */
  /**
   * LAB (the lead's ruling of Dec 9, 2026, 10:41 PM MT): between iPhone and Desktop the mover holds the window at the size left through the
   * room's step. There the frame is laid as a visitor's drag lays it, by the window's width of the instant (src/capture/layout.ts,
   * `layoutOfInstant`): the layout left while the window stands, each next layout only once the width is past its own boundary. No layout
   * is laid in a window narrower than its own smallest width, so that pair is not staged in the layout arrived at.
   */
  const byWindow = (from: string, to: string): boolean => (from === 'iphone' && to === 'desktop') || (from === 'desktop' && to === 'iphone');
  const arrives = (moving: MoveNow | null): LayoutName | undefined =>
    slideFrom === null && moving !== null && moving.move.name === 'size-to-size' && moving.state.share > 0 && !byWindow(moving.move.from, moving.move.to) ? (moving.move.to as LayoutName) : undefined;
  /** LAB W: the week row's plates as the world stages them in this frame: their middles across and their row, CSS px (the stage's readout `week`), and each layout's rise of that row. */
  const weekNow = (): Pick<SlideNow, 'week' | 'weekY' | 'rise'> => {
    const plates = seenRuntime() ? (seenRuntime()!.drawn.readout('week', 0) as { staged: { xPx: number | null; yPx: number | null }[] }).staged : [];
    const rows = plates.map((plate) => plate.yPx).filter((y): y is number => y !== null), across = plates.map((plate) => plate.xPx).filter((x): x is number => x !== null);
    return { week: plates.length === 7 && across.length === 7 ? across : null, weekY: rows.length === 7 ? rows.reduce((sum, y) => sum + y, 0) / 7 : null, rise: { desktop: platesOnReference.desktop?.rise ?? null, ipad: platesOnReference.ipad?.rise ?? null, iphone: platesOnReference.iphone?.rise ?? null } };
  };
  /** LAB (the same ruling): the ring's own run on that pair (src/ui/frame/slide.ts, `RingRun`), from the move's first share over 0; null on every other move and at rest. */
  const ringRun = (moving: MoveNow | null): RingRun | null => {
    if (moving === null || moving.move.name !== 'size-to-size' || !(moving.state.share > 0) || !byWindow(moving.move.from, moving.move.to)) return null;
    // LAB (G4 on this pair): the two sizes at their rests, for the tab pill's two parts.
    const rest = (name: string): FrameLayout => { const size = config.sizes[name as 'desktop' | 'ipad' | 'iphone']; return frameLayout(size.width, size.height, size.insets); };
    return { up: moving.move.to === 'desktop', share: ringClock(moving.move, moving.state).share, ...weekNow(), restLeft: rest(moving.move.from), restTo: rest(moving.move.to) };
  };
  /** The word the parts travel by (LAB R): the mover's `parts` traveller where the move has one (the room's step of a move that brings or takes the ring). */
  const partsPlace = (moving: MoveNow): number => moving.state.travels.find((one) => one.name === 'parts')?.place ?? moving.state.place;
  const slideNow = (moving: MoveNow | null): SlideNow | null => {
    const staged = arrives(moving) !== undefined;
    if (slideFrom === null && !staged) return null;
    const runs = moving !== null && moving.move.name === 'size-to-size' && (staged || moving.move !== slideOld);
    // LAB (one clock; MEASURED Dec 10, 2026, 11:46 AM MT: without this the one frame laid at a step that turns back stood at way 0 and a reading
    // stepped 266 px for it): the step's own frame, laid before the mover's move back stands. The move that stood at the step is still the
    // mover's; where the step turns back on it (it was running to the layout left, from the layout laid now) this frame reads it by the mover's
    // own rule (src/motion/mover.ts, `startLeg`): 1 less its place and its share. Nothing is kept: from the mover's next frame its move is read as it is.
    const turns = !staged && !runs && moving !== null && moving.move === slideOld && moving.move.name === 'size-to-size' && moving.state.share < 1
      && moving.move.to === slideFrom && runtime !== null && runtime.drawn.info().format.layout === moving.move.from;
    if (!staged) {
      if (!runs && slideBegun) return null;
      slideBegun = runs;
      slideWay = runs ? partsPlace(moving) : turns ? 1 - partsPlace(moving!) : 0;
    }
    const way = staged ? partsPlace(moving!) : slideWay;
    // LAB A1b: the ring as the world stages it in this frame: the middle of its twelve hour marks and their mean reach, CSS px.
    const read = seenRuntime() ? (seenRuntime()!.drawn.readout('ring', 0) as { staged: { id: string; xPx: number | null; yPx: number | null }[]; seen: { x: number; y: number; radiusPx: number } | null }) : null;
    const marks = read ? read.staged.filter((mark) => mark.xPx !== null && mark.id.includes('.hour.')) : [];
    const x = marks.reduce((sum, mark) => sum + mark.xPx!, 0) / marks.length, y = marks.reduce((sum, mark) => sum + mark.yPx!, 0) / marks.length;
    const ring = marks.length === 12 ? { x, y, r: marks.reduce((sum, mark) => sum + Math.hypot(mark.xPx! - x, mark.yPx! - y), 0) / 12 } : null;
    // LAB RIDING: the ring as the frame of this instant shows it, by the stage's one function (the readout `ring`, `seen`): the seat the hour words ride between iPhone and iPad.
    const seen = read ? read.seen : null;
    const seat = seen ? { x: seen.x, y: seen.y, r: seen.radiusPx } : null;
    // The scale of the frame left: capture's is the size's own reference frame, the live road's the frame drawn before the step.
    const sizeLeft = staged ? config.sizes[moving!.move.from as 'desktop' | 'ipad' | 'iphone'] : null;
    // LAB (step 2): the scale of the frame arrived at, at its own size (capture's road alone: the live road has no size it arrives at before it is there).
    const sizeTo = staged ? config.sizes[moving!.move.to as 'desktop' | 'ipad' | 'iphone'] : null;
    // The live road (first form of MOTION 12.12 for a visitor's own window): the rest left is the frame drawn before the step, the rest arrived at the
    // frame of this instant. Where the window grows both scales are handed and the step takes the film's road; where it narrows the scales are
    // not (row 444: the layout left cannot be shown in the narrower window) and the two rests serve the tab pill's two parts alone (slide.ts, the cut).
    const layoutNow = !staged && seenRuntime() ? (infoOf(seenRuntime()!).format.layout as LayoutName) : null;
    const liveTo = layoutNow && slideRest && slideFrom !== null && !byWindow(slideFrom, layoutNow) ? frameLayout(frameWidth(), frameHeight(), insetsAt(store.address(), frameWidth(), frameHeight()), null, layoutNow) : null;
    const restLeft = sizeLeft ? frameLayout(sizeLeft.width, sizeLeft.height, sizeLeft.insets) : liveTo ? slideRest : null, restTo = sizeTo ? frameLayout(sizeTo.width, sizeTo.height, sizeTo.insets) : liveTo;
    const scaleTo = staged ? (restTo ? restTo.s : null) : liveTo && restLeft && liveTo.W > restLeft.W ? liveTo.s : null;
    // The scale of the frame left: capture's is the size's own reference frame; the live road's is its rest left where the window grows, else the frame drawn before the step.
    const scaleLeft = sizeLeft ? frameLayout(sizeLeft.width, sizeLeft.height, sizeLeft.insets).s : staged ? null : scaleTo !== null && restLeft ? restLeft.s : slideScale;
    return { from: staged ? (moving!.move.from as LayoutName) : slideFrom!, way, share: runs ? ringClock(moving.move, moving.state).share : turns ? 1 - moving!.state.share : 0, ring, seat, ...weekNow(), scaleLeft, scaleTo, restLeft, restTo, live: !staged };
  };
  /**
   * The share of the film's way back on a frame: the lesser of the address the frame is staged at and the one last
   * given by `setAddress` (`uiGiven`). Inside a move the runtime stages the move's own two sides, which the film writes
   * without `ui=` (src/film/main.ts, `asked`) and which `setMove` loads into the store; the film gives the share by
   * `setAddress` on the same frame just before. Without this the glass stood whole on the film's page from the cue on
   * (measured Dec 11, 2026, film frame 5897).
   */
  let uiGiven = store.address().uiShare;
  const uiShareOf = (at: Readonly<Address>): number => Math.min(at.uiShare, uiGiven);
  const faceWith = (frame: FrameLayout, at: Readonly<Address>, under: Readonly<Address> | null, values: Values, motionBars: number, minutes: number, moving: MoveNow | null, openingRead: unknown, other: OtherSide | null = null): InterfacePanels => {
    const props = facePropsOf(frame, at, values, motionBars, minutes, moving, openingRead);
    // LAB (D2714): in a step of layout the Add pill's glass is handed the change of size its word is drawn with (Frame.tsx, `reflow`), so the
    // two stand on one seat at every share; no other glass and no icon reads it.
    const now = slideNow(moving);
    const reflow = at.route === 'now' ? reflowOf(now, frame, values) : null;
    const flowed = reflow && flowOf({ frame, reflow }, 'place') ? { ...props, reflow } : null;
    const face = faceOf(props, under, fontWordWidth(frame.layout), SCREEN_ICONS, flowed ? (of) => SCREEN_PANELS(of === props ? flowed : of) : SCREEN_PANELS, other ? otherPropsOf(frame, other, motionBars, minutes, moving, openingRead) : null);
    // A step of layout's slide: the glass and the icons in the poses the page's parts have (src/ui/frame/slide.ts).
    const slide = slideOf(props, (of) => SCREENS[of.address.route].parts(of), now, ringRun(moving));
    // LAB (step 2): the glass of the tab pill as a layout forms it at its own size.
    const pillOf = (rest: FrameLayout, layout: LayoutName): InterfacePanel[] => faceOf({ ...props, frame: rest }, null, fontWordWidth(layout), null).panels.filter((panel) => panel.id.startsWith('tab-pill'));
    const posed = slide ? slidFace(face, slide, SCREEN_ICONS, pillOf, flowed ? 'place:add' : undefined) : face;
    // The film's way back to the interface (`ui=<share>`, src/app/address.ts): the glass and the icons on it arrive by `form`, each phase under the share.
    const share = uiShareOf(at);
    return share < 1 ? { ...posed, panels: posed.panels.map((panel) => ({ ...panel, phase: panel.phase * share })), icons: posed.icons.map((icon) => ({ ...icon, phase: icon.phase * share })) } : posed;
  };
  /**
   * The type blocks of the same frame for the scene's soft shade (src/ui/frame/shade.ts; SCREENS 8): the parts of the
   * screen drawn and of the other side of a cross, against the panels handed with them.
   */
  const shadeFor = (frame: FrameLayout, at: Readonly<Address>, values: Values, motionBars: number, minutes: number, moving: MoveNow | null, openingRead: unknown, other: OtherSide | null, panels: readonly InterfacePanel[]): ShadeBlock[] => {
    // The Warning sheet's move (src/ui/frame/sheet.ts): on Storm's side the shade is told which parts the Warning's side has too.
    const sheet = sheetMove(moving);
    const stays = sheet ? new Set(SCREENS.warning.parts(facePropsOf(frame, sheet.warning, values, motionBars, minutes, moving, openingRead)).map((part) => part.name)) : null;
    const side = (props: ScreenProps): ShadeSide => ({ props, parts: SCREENS[props.address.route].parts(props), ...(stays && props.address.route === 'storm' ? { stays } : {}) });
    const props = facePropsOf(frame, at, values, motionBars, minutes, moving, openingRead);
    // LAB (row 358): in a step of layout's slide the blocks ride the same poses as the page's parts and the glass (`faceWith`).
    // LAB (the lead's ruling of Dec 10, 2026, 10:30 AM MT, 2): on the legs that take tree 37's road (slide.ts, `cut`) the shade is handed what tree 37 hands it: no slide, the blocks as they rest.
    const slide = slideOf(props, (of) => SCREENS[of.address.route].parts(of), slideNow(moving), ringRun(moving));
    const blocks = shadeBlocksOf(side(props), other ? side(otherPropsOf(frame, other, motionBars, minutes, moving, openingRead)) : null, panels, SHADE_BLOCKS_MOST, slide?.cut ? null : slide);
    // Under `ui=<share>` the dark under the type comes with the type (the film fades the type itself).
    const share = uiShareOf(at);
    return share < 1 ? blocks.map((block) => ({ ...block, share: (block.share ?? 1) * share })) : blocks;
  };
  /**
   * The other side of a move whose numbers cross (src/ui/frame/cross.ts; MOTION 9, Place to place, beat 2), beside
   * the address `at` the interface stands on: its address and its values at the same instant. Null outside the cross.
   */
  const otherSide = (moving: MoveNow | null, at: Readonly<Address>, atMs: number): OtherSide | null => {
    const address = crossOther(moving, at);
    return address ? { address, values: source.values(address, atMs) } : null;
  };
  /**
   * The other side the page draws beside the address it stands on: the numbers' cross's, or in a reduced fade the
   * fade's other end (src/ui/frame/fade.ts, Q41). The canvas is not handed the fade's: there the runtime blends
   * two pictures, each one side's.
   */
  const pageOther = (moving: MoveNow | null, at: Readonly<Address>, atMs: number): OtherSide | null => {
    const crossed = otherSide(moving, at, atMs);
    if (crossed) return crossed;
    const address = fadeOther(moving, at);
    return address ? { address, values: source.values(address, atMs) } : null;
  };
  /**
   * Numbers that land late (O20, D222): how the page's clock has taken the values of the state in view, on the frame
   * drawn last (the runtime's `late(address)`).
   */
  const lateNow = (): LateRead => {
    // Without the renderer there is no frame loop to finish a live-data fade.
    // Show incoming conditions immediately instead of freezing on the prior state.
    // Nor with one whose picture is not in sight: its clock stands while the card is asked for programs.
    const live = seenRuntime();
    if (!live) return NEVER_LATE;
    const late = lateRead(live.late(shownAddress()));
    // Row 573 (the data's line, Dec 13, 2026; src/data/fadeLive.ts): a changed answer of the state in view crosses from the one that stood.
    const fade = late.taken && late.share >= 1 ? source.fading(shownAddress(), worldMs()) : null;
    return fade ? { taken: true, share: fade.share, before: fade.before } : late;
  };
  /**
   * The interface for the canvas, for the frame drawn last (D126, D135): the shared controls' panels and icons and
   * the screen's own icons, from the same address, values, move and opening the page's screen is drawn with.
   */
  const faceNow = (): InterfacePanels => {
    const now = laidAddress();
    const frame = frameLayout(frameWidth(), frameHeight(), insetsAt(store.address(), frameWidth(), frameHeight()), between?.cameFrom ?? null, arrives(runtime ? runtime.moveNow() : null));
    scaleDrawn = frame.s;
    return faceWith(frame, now, now.route === 'search' ? store.underAddress() : null, lateNow().taken ? valuesNow() : valuesBefore(valuesNow()), frameTime ? frameTime.motionBars : 0, frameTime ? frameTime.worldMinutes : worldMinutes(), runtime ? runtime.moveNow() : null, runtime ? (runtime.drawn.info() as { opening?: unknown }).opening : null, otherSide(runtime ? runtime.moveNow() : null, now, worldMs()));
  };
  /** The type blocks of the same frame (`shadeFor`), for a ground the page lays itself: a step of layout's (src/app/ground.ts). */
  const shadeNow = (): ShadeBlock[] => {
    const now = laidAddress();
    const frame = frameLayout(frameWidth(), frameHeight(), insetsAt(store.address(), frameWidth(), frameHeight()), between?.cameFrom ?? null, arrives(runtime ? runtime.moveNow() : null));
    return shadeFor(frame, now, lateNow().taken ? valuesNow() : valuesBefore(valuesNow()), frameTime ? frameTime.motionBars : 0, frameTime ? frameTime.worldMinutes : worldMinutes(), runtime ? runtime.moveNow() : null, runtime ? (runtime.drawn.info() as { opening?: unknown }).opening : null, otherSide(runtime ? runtime.moveNow() : null, now, worldMs()), faceNow().panels);
  };
  /**
   * The same for a frame the runtime stages (`RuntimeOptions.face`, D153): from what the runtime asks with alone,
   * so a frame's panels and icons are its address and its time and nothing of the frame before. The screen under
   * Search is the store's. It asks the values without the Map's view: the view is read off a staged frame, and a
   * frame cannot wait on itself.
   */
  const faceFor = (at: Readonly<Address>, size: FaceSize, instant: FaceInstant): Face => {
    // LAB (capture's road): inside a move between two layouts the face is the arriving layout's, slid from the one left.
    // A short or a very small frame: the face is laid in the frame's own layout, as the page's type is (the stage has none for it).
    const frame = frameLayout(size.width, size.height, insetsAt(at, size.width, size.height, instant.move), null, arrives(instant.move) ?? size.own ?? size.layout);
    const under = at.route === 'search' ? store.underAddress() : null;
    // Numbers that land late (O20): until the page's clock has taken the state's values the frame is staged without
    // them, so its icons are the screen's without them (the runtime's `instant.late`).
    const taken = lateRead(instant.late).taken;
    const stated = source.values(at, instant.worldMs);
    const values = taken ? stated : valuesBefore(stated);
    const other = otherSide(instant.move, at, instant.worldMs);
    const { panels, icons } = faceWith(frame, at, under, values, instant.motionBars, instant.worldMinutes, instant.move, instant.opening, other);
    // The type blocks ride beside the panels and the icons (the lead's order of 5:49 AM MT, Dec 6, 2026): the stage
    // reads `Face.shadeBlocks` and makes the shade from it (`shadeWithBlocks`, src/capture/drawn.ts).
    const shadeBlocks = shadeFor(frame, at, values, instant.motionBars, instant.worldMinutes, instant.move, instant.opening, other, panels);
  if (visitor) {
    const external = at.route === 'tonight' || at.route === 'week' || (at.route === 'map' && mapIsPages());
    if (external) return { panels: [], icons: [], shadeBlocks: [] };
    return { panels: panelsForCanvas(panels.filter(panel => !/^(?:was:)?tab-pill(?::|$)/.test(panel.id))), icons, shadeBlocks };
  }
  return { panels: panelsForCanvas(panels), icons, shadeBlocks };
  };
  /**
   * The cells of Places for the stage on a frame staged (`WorldFormat.places`, D256 i 2; the seam agreed with the
   * stage's builder): the screen's own `cell:<id>` parts, from the same frame, address and values as `faceFor`.
   */
  const placesFor = (at: Readonly<Address>, size: FaceSize, instant: FaceInstant): PlacesSeen | null => {
    if (at.route !== 'places') return null;
    // A Short frame hands its own cells (the keeper's line, Dec 12, 2026): their middles are the staging's, their top row is Short's, and the stage stands the bases clear over that row.
    const frame = frameLayout(size.width, size.height, insetsAt(at, size.width, size.height, instant.move), null, size.own === 'short' ? 'short' : size.layout);
    const taken = lateRead(instant.late).taken;
    const stated = source.values(at, instant.worldMs);
    const props = screenPropsOf({ frame, address: at, nav: store.nav, values: taken ? stated : valuesBefore(stated), motionBars: instant.motionBars, worldMinutes: instant.worldMinutes, reducedMotion, moving: instant.move, opening: openingView(instant.opening), hours: null, timeBar: null, touch: null, scroll: null });
    return placesSeen(props, SCREENS.places.parts);
  };

  // The route, not the last click, owns selection (including Back/Forward).
  // Keep a single Forecast mounted across hourly and daily history entries.
  // Navigation and weather must work even when the graphics runtime never starts.
  let followGraphicsRoute: (() => void) | undefined;
  function showRoute() {
    if (disposed) return;
    const now = store.address();
    if (visitor) {
      // Search, Places, Map and history change the address directly. Resolve
      // the new point before loading: identical labels can span forecast grids.
      if (currentPlace && now.place !== currentPlace.id && !choosing) {
        const generation = ++locationGeneration;
        const id = now.place;
        forecastPreview = null;
        const resolved = id && id !== 'here' ? lookupPlace(id) : Promise.resolve(null);
        void resolved.catch(() => null).then(place => {
          if (disposed || generation !== locationGeneration || choosing || store.address().place !== id) return;
          if (!place || place.id !== id) {
            // History cannot grant location access or reconstruct a GPS fix.
            choosing = true;
            render();
            return;
          }
            restoreLocation(place);
        });
        return;
      }
      if (now.route !== 'tonight' && now.route !== 'week') forecastPreview = null;
      // A change of page or place: the readings wait for the artwork of the one arrived at (src/app/boot.ts).
      const key = pageKeyOf(now);
      if (sceneShown && key !== pageKey) {
        pageKey = key;
        steadyAnew();
        readingsLeave();
      }
      render();
      // The picture drawn last stays in sight while the arriving view is made: the light scene does not cut in.
      graphics?.reset();
    }
    followGraphicsRoute?.();
    if (visitor) visitorMeet?.();
    void source.load(now);
    if (!visitor) render();
  }
  const unsubscribeRoute = store.subscribe(showRoute);

  const visitorNavigationForFrame = (): { navigation: VisitorNavigation; forecast?: React.ReactNode; lightMap?: React.ReactNode; ahead?: React.ReactNode } => {
    const at = store.address();
    const values = valuesNow();
    // THE CONDITION'S WORD, FOR THE LOG ALONE, A LINE A CHANGE. Every layout shows the one value `now.condition`
    // (src/data/values.ts: the first station of the place's ladder whose record is fresh and whose sky is known, else
    // the forecast's hour; the screen's value does not carry which). SEEN Dec 29, 2026, 5:36 PM MST: one machine read
    // "Clear" while two read "Mostly cloudy" minutes apart. MEASURED 6:01 PM MST, Denver: the nearest station's record
    // of 4:45 PM read Clear while the forecast's hours read Mostly Cloudy, and with the stations' replies held 6 s the
    // page read "Mostly cloudy" at 2.9 s (the forecast in) and "Clear" at 6.5 s: the word is the forecast's until a
    // station's record is in, and again once that record is 90 minutes old.
    const condition = values.get('now.condition');
    const conditionKey = condition?.text ? `${condition.text}|${String(condition.raw)}` : '';
    if (conditionKey !== conditionNoted) {
      conditionNoted = conditionKey;
      if (condition?.text) uxNote(`the condition now reads "${condition.text}" (${String(condition.raw)})`);
    }
    const forecast = at.route === 'tonight' || at.route === 'week';
    // THE TAB LIT IS THE TAB TAPPED, FROM THE TAP (the lead's order of Dec 28, 2026, 7:53 PM MST: "the tapped tab
    // lights at the tap (within one frame)"; it takes the place of the order of 6:18 PM, "the tab highlight never
    // runs ahead of the page", under which the pill stood a page behind the address through every 3D move). The
    // pill is the one drawn before, moved at the tap: no new look. With no tap waiting it is the tab of the address.
    const selected: VisitorTab = tabTaps.lit(at.route);
    const onTab = (tab: VisitorTab): void => { pressed(); tabTaps.tap(tab); };
  const place = currentPlace;
  const width = frameWidth(), height = frameHeight();
  const frame = frameLayout(width, height, insetsAt(at, width, height),
    between?.cameFrom ?? null, arrives(seenRuntime() ? seenRuntime()!.moveNow() : null));
    return {
      navigation: {
        selected, onTab,
        forecast: forecast && !!place && !choosing,
        lightMap: at.route === 'map' && !choosing && mapIsPages(),
      },
      forecast: forecast && place && !choosing ? (
        <Forecast key={place.id}
          data={at.place === place.id ? values.forecast : undefined}
              place={(at.place === place.id ? values.get('place.name')?.text : undefined) ?? (place.isCurrent ? undefined : place.name ?? undefined)}
          status={at.place === place.id ? values.forecastStatus : 'Loading forecast'}
              frame={frame}
          initialMode={at.route === 'week' ? 'daily' : 'hourly'}
          onNow={() => onTab('now')}
          onMode={mode => {
            const active = store.address();
            const page = mode === 'daily' ? 'week' : 'tonight';
            if (!disposed && active.place === place.id &&
          (active.route === 'tonight' || active.route === 'week') && active.route !== page)
              store.nav.go(page);
          }}
          onPreview={(period, mode) => {
            if (disposed || store.address().place !== place.id ||
            store.address().route !== (mode === 'daily' ? 'week' : 'tonight')) return;
            setForecastPreview(period);
          }} />
      ) : undefined,
      ahead: wordsAhead && place && !choosing && at.place === place.id ? (
        <div data-words-ahead={wordsAheadFaint ? 'faint' : ''} inert aria-hidden="true" style={{ display: 'contents' }}>
          {at.route !== 'tonight' && at.route !== 'week' && values.forecast
            ? <Forecast key={'ahead:' + place.id} data={values.forecast} place={values.get('place.name')?.text ?? place.name ?? undefined} status={values.forecastStatus} frame={frame} onNow={() => undefined} />
            : null}
          {at.route !== 'map' && mapIsPages()
            ? <LightMap ahead address={at} values={values} nav={store.nav} frame={frame} state={stateView(at, values)} />
            : null}
        </div>
      ) : undefined,
      // The Map's own page (its land with its words) stands by the address, as the Forecast's does: both leave and
      // come under the readings' curtain (src/app/visitor.css), so the land is never cut away from under its words.
      lightMap: at.route === 'map' && !choosing && mapIsPages()
          ? <LightMap address={at} values={values} nav={store.nav} frame={frame} state={stateView(at, values)} />
        : undefined,
    };
  };

  const render = () => {
    const epoch = pickerEpoch;
    const locationOverlay = visitor && choosing;
  const picker = locationOverlay ? (
      <LocationPicker
          key={epoch}
          clock={liveClock!}
          autoStart={!currentPlace && !restoringLocation}
          initialId={currentPlace ? null : new URL(window.location.href).searchParams.get('place')}
      onSelect={(place, restore) => {
        if (!choosing || epoch !== pickerEpoch) return;
        if (restore) restoreLocation(place);
        else selectLocation(place);
      }}
          onClose={currentPlace ? () => {
            if (epoch !== pickerEpoch) return;
            pickerEpoch++;
            choosing = false;
            render();
          } : undefined}
      />
  ) : null;
  if (locationOverlay && !currentPlace) {
    root.render(picker);
    if (!restoringLocation) revealPicker();
    return;
  }
    const visitorFrame = visitor ? visitorNavigationForFrame() : undefined;
    const visitorForecast = Boolean(visitorFrame?.forecast);
    root.render(
    <>
      <div style={{ display: 'contents' }} inert={locationOverlay}>
      <Shell width={isSized() ? frameWidth() : null} height={isSized() ? frameHeight() : null} onCanvas={onCanvas} canvasRests={visitor && graphicsState === 'light'} note={note ?? (address.mode === 'probe' || !store.address().ui ? noPicture : null)}>
        {visitor && (needsLightScene() || lightLeaving) && (
          <LightScene {...facePropsOf(
            frameLayout(frameWidth(), frameHeight(),
              insetsAt(store.address(), frameWidth(), frameHeight()),
              arrives(seenRuntime() ? seenRuntime()!.moveNow() : null),
              seenRuntime() ? (infoOf(seenRuntime()!).format.layout as LayoutName) : undefined),
            shownAddress().route === 'search' ? store.underAddress() : (shownSeen() === null ? shownAddress() : laidAddress()),
            source.values(shownAddress().route === 'search' ? store.underAddress() : shownAddress(), worldMs()),
            timeSeen()?.motionBars ?? 0, timeSeen()?.worldMinutes ?? worldMinutes(),
            seenRuntime()?.moveNow() ?? null,
            seenRuntime() ? (infoOf(seenRuntime()!) as { opening?: unknown }).opening : null,
          )} forecast={!!visitorForecast} />
        )}
        {address.mode === 'probe' || !store.address().ui ? null : (
          <>
          <Frame
            W={frameWidth()}
            H={frameHeight()}
            insets={insetsAt(store.address(), frameWidth(), frameHeight())}
            store={store}
            rowLit={rowLit}
          values={valuesNow()}
            visitorNavigation={visitorFrame?.navigation}
            worldMinutes={timeSeen()?.worldMinutes ?? worldMinutes()}
            motionBars={timeSeen()?.motionBars ?? 0}
            reducedMotion={reducedMotion}
            canvasGlass={canvasGlass && !skyStands}
            noPicture={noPicture}
            layoutFrom={address.mode === 'capture' && isSized() ? (between?.cameFrom ?? null) : undefined}
            layoutAs={arrives(seenRuntime() ? seenRuntime()!.moveNow() : null)}
            moving={seenRuntime() ? seenRuntime()!.moveNow() : null}
            sizeFade={sizeFade(seenRuntime() ? seenRuntime()!.moveNow() : null)}
            shown={shownSeen() === null ? null : laidAddress()}
            opening={seenRuntime() ? openingView((infoOf(seenRuntime()!) as { opening?: unknown }).opening) : null}
            coverStands={heldTyped ? heldShare : 0}
            scenePresented={scenePresented}
            slide={slideNow(seenRuntime() ? seenRuntime()!.moveNow() : null)}
            ringRun={ringRun(seenRuntime() ? seenRuntime()!.moveNow() : null)}
            hours={seenRuntime() ? seenRuntime()!.hours : null}
            timeBar={seenRuntime() ? seenRuntime()!.timeBar : null}
            touch={seenRuntime() ? seenRuntime()!.drawn.touch : null}
            scroll={panelScroll}
            late={lateNow()}
            land={unseenBehind() ? 0 : landNow}
            other={pageOther(seenRuntime() ? seenRuntime()!.moveNow() : null, shownAddress(), worldMs())}
            bars={config.sizes.iphone.insets}
            kinds={Object.keys(config.kinds)}
            recordedDays={[]}
          />
        {visitorForecast && visitorFrame?.forecast}
        {visitorFrame?.lightMap}
        {visitorFrame?.ahead}
          </>
        )}
    </Shell>
    </div>
    {picker}
    </>,
    );
  };
  // A set that arrives or changes draws the interface again.
  source.onChange(render);
  // What arrived may name another sculpture: its doors are walked before the frame that draws it.
  if (visitor) source.onChange(() => { runtime?.dataMoved(); visitorMeet?.(); if (covering || readingsWait) settleCover(); });
  // Keep the device permission listener scoped to the current choice. A
  // permission change must never displace a manual location selected later.
  let stopWatchingDevice: (() => void) | undefined;
  function watchSelectedLocation() {
    stopWatchingDevice?.();
    stopWatchingDevice = undefined;
    if (!visitor || currentPlace?.id !== HERE) return;
    stopWatchingDevice = watchRevocation(() => {
      if (currentPlace?.id !== HERE) return;
      stopWatchingDevice?.();
      stopWatchingDevice = undefined;
    currentPlace = undefined;
      forecastPreview = null;
      visitorFrameReady = false;
      pickerEpoch++;
      choosing = true;
      render();
    });
  }
  // So does the browser's word that the connection went or came back (the value source reads it at the next `values()`).
  if (liveClock && address.data === 'live') {
  function connectionChanged() {
    if (visitor && currentPlace && navigator.onLine) {
    void source.load(store.address()).then(() => {
      if (!disposed) render();
    });
    }
    render();
  }
  window.addEventListener('online', connectionChanged);
  window.addEventListener('offline', connectionChanged);
  }
  if (!sized) {
    window.addEventListener('resize', () => {
      device = null;
      render();
    });
  }

  // Which launch this is (MOTION 9.3): the instant the app was last open is kept on the device and written again
  // each time the page is left, so a return within 30 minutes has no opening. Only the app as a visitor has it.
  if (address.mode === 'live') {
    // Keep the page and its controls in sync with the mounted cover.
    const visited = () => {
      kept.set(KEPT_VISITED, String(realInstantMs()));
      const ground = runtime ? groundOfWorld((runtime.drawn.info() as { world?: unknown }).world, FIRST_PLACE_AT.heightM) : null;
      if (ground !== null) kept.set(KEPT_GROUND, ground);
    };
    keepVisit = visited;
    visited();
    window.addEventListener('pagehide', visited, { signal: appEvents.signal });
    document.addEventListener('visibilitychange', () => {
      if (document.visibilityState === 'hidden') visited();
    }, { signal: appEvents.signal });
  }
  {
    // No frame is drawn out of sight: the time a page spent there is not the card's (`judgeCard`).
    document.addEventListener('visibilitychange', () => { if (judgedFrom !== null) judgedFrom = wallMs(); }, { signal: appEvents.signal });
  }

  const onCanvas = (canvas: HTMLCanvasElement | null) => {
    if (disposed) return;
    // A ref can detach and reattach the very same element during a download.
    // Only this particular attachment may start a renderer or report a failure.
    if (visitor) releaseVisitorGraphics();
    else canvasMount = undefined;
    if (!canvas || runtime) return;
    const mount = canvasMount = { canvas };
    // The first animation callback still runs before paint. Give the visible
    // Showcase opening a frame of its own before requesting the WebGL graph.
    // Live forecasts and deterministic capture must not depend on a display tick.
    if (preloaderRuns && !document.hidden) {
      requestAnimationFrame(() => requestAnimationFrame(() => requestGraphics(mount)));
    } else {
      requestGraphics(mount);
    }
  }

  function requestGraphics(mount: { canvas: HTMLCanvasElement }) {
    const current = () => !disposed && canvasMount === mount;
    if (!current()) return;
    const load = () => import('./graphics/runtime');
    const make = (module: Awaited<ReturnType<typeof load>>) => initializeCanvas(mount.canvas, module);
    // A visitor's renderer is made over frames of the page: the card's first askings one a frame (`prime`), the
    // renderer in the frame after the last, so none waits behind another in one task with the page deaf to a finger.
    // THE CARD IS ASKED AHEAD FOR WHAT THE RENDERER ASKS OF IT (`prime`, a call a display tick) WHILE THE PROGRAM IS ON
    // ITS WAY, not after it has come: the asking needs the canvas alone. It was begun when the program was in hand,
    // so the program then stood by for those ticks (eight and one more: some 150 ms on a display of 60 ticks a
    // second, and MEASURED Dec 29, 2026 on a software-drawn browser, whose display gave 24 to 39, most of the 230 to
    // 340 ms between "program asked" and "program in hand"). `primeFrom` begins it once the canvas has answered;
    // the program is put to work a tick after whichever of the two ends later, as before.
    let primingOf: typeof graphics = undefined;
    let primedThen: (() => void) | null = null;
    const primeFrom = (owner: NonNullable<typeof graphics>): void => {
      primingOf = owner;
      const step = (): void => {
        if (!current() || graphics !== owner) { if (primingOf === owner) primingOf = undefined; return; }
        if (owner.prime()) { appFrame(step); return; }
        if (primingOf === owner) primingOf = undefined;
        const then = primedThen;
        primedThen = null;
        then?.();
      };
      step();
    };
    const ready = (module: Awaited<ReturnType<typeof load>>) => {
      if (!visitor || !graphics || graphics.mode() === 'light') { make(module); return; }
      uxNote('program read');
      const owner = graphics;
      primedThen = () => { appFrame(() => { if (current() && graphics === owner) make(module); }); };
      if (primingOf !== owner) primeFrom(owner);
    };
    if (visitor) {
      // THE CANVAS IS ASKED BEFORE THE PROGRAM IS. Whether this machine can draw the 3D picture is the canvas's own
      // answer (./graphics/index.ts, a few lines), and it does not need the program that draws it (1.1 MB, 388 kB
      // packed). A machine that cannot (a software drawer, no WebGL2) is told so at once, never fetches or reads
      // that program, and shows its simple pictures as soon as the forecast is in; one that can starts the fetch
      // with its level already known. MEASURED Dec 28, 2026 (a software-drawn browser, Denver, a local copy): the
      // cover began to leave at 1.5 to 1.9 s with the program fetched first, its page was made beneath the cover at 0.6 to 1.0 s with the canvas asked first.
      // (Since Dec 29, 2026 the program's files are fetched, and not read, once the first page stands: ./ahead.ts. A
      // machine that cannot draw the 3D picture is so sent them once and still never reads them.)
      // AND NEITHER IS ASKED BEFORE THE FIRST PAGE STANDS (the lead's order of Dec 28, 2026, 5:21 PM MST: "nothing 3D
      // may block the first usable page"). The simple picture is the first page on every machine; the canvas, the
      // program and all the card is asked for come after it, once the page has stood at rest for `REST_BEFORE_3D_MS`
      // (cover gone, readings in, no tab pressed). MEASURED on a rented Tesla T4 by the lead (the page before this):
      // the Forecast tab could be reached 5.9 to 19.8 s after the load with the 3D picture and 1.4 to 2.7 s without.
      let restedFrom: number | null = null, restTicks = 0;
      // THE WORLD'S NUMBERS THAT ASK FOR THE SEED ALONE ARE BEGUN WHEN THE FIRST PAGE IS IN SIGHT (src/world/early.ts):
      // a worker's work, none of the page's thread's, and no part of the 3D program is loaded for it. The first 3D
      // frame waited 2.2 to 2.4 s for them after the program was in hand (the lead's T4, Dec 29, 2026); begun here
      // they are made while the page rests before the canvas is asked. Not on a page told to keep the simple picture.
      let seedAsked = graphicsWord === 'light';
      const begin = (): void => {
        if (!current()) return;
        if (!seedAsked && sceneShown && !covering && !coverWaitsPace && !document.hidden) {
          seedAsked = true; seedNumbersAhead(config.seed); uxNote('world numbers of the seed asked off the page');
          // AND THE TWO THAT ASK FOR THE LAYOUT (the large cloud's fit, the rain's lists), which the first 3D frame's
          // programs waited 0.7 to 1.0 s for after the program was in hand (src/world/early.ts). The layout is the one
          // the 3D picture will stage this window in (src/capture/layout.ts, `stagingFor`, no layout before it); where
          // the window is another by then, these are left and the program asks its own, as before.
          const wide = frameWidth(), high = frameHeight(), staged = stagingOf(pickLayout(wide, high, null), wide, high, config);
          const blocks = config as unknown as Parameters<typeof layoutNumbersAhead>[1]['config'];
          layoutNumbersAhead(config.seed, { layout: staged, config: { camera: blocks.camera, world: blocks.world, motion: blocks.motion } });
          uxNote(`world numbers of the layout asked off the page (${staged})`);
          // AND THE PROGRAM'S FILES, fetched and not run, where a check's word asks for it (./ahead.ts, `?program=ahead`): the program is asked for when the canvas has answered, with the word or without.
          const ahead = !programAhead ? 0 : fetchProgramAhead(document, (navigator as { connection?: { saveData?: boolean; effectiveType?: string } }).connection);
          if (ahead > 0) uxNote(`program's files asked of the browser ahead (${ahead}, not run)`);
        }
        const rests = sceneShown && !covering && !coverWaitsPace && readingsWait === null && tabTaps.waiting() === null && !document.hidden;
        if (!rests) { restedFrom = null; restTicks = 0; } else { restedFrom ??= wallMs(); restTicks += 1; }
        if (restedFrom === null || wallMs() - restedFrom < REST_BEFORE_3D_MS || !visitorStill(QUIET_BEFORE_CARD_MS)) { appFrame(begin); return; }
        // The display's own rate over that rest: what the card will be asked to hold (`cardHolds`).
        if (restTicks > 4) displayFps = (restTicks - 1) / ((wallMs() - restedFrom) / 1000);
        uxNote(`display ${displayFps === null ? 'not measured' : `${displayFps.toFixed(1)} ticks a second`}: the card must hold ${Math.round(handoverLeastFps(displayFps))}`);
        if (!startVisitorCanvas(mount.canvas)) { render(); lightMapSoon(); return; }
        uxNote('program asked');
        stopGraphicsLoad = startGraphicsLoad(load, current, ready, visitorFallback);
        // From the next tick: the canvas's own answer was this task's.
        const owner = graphics;
        if (owner && owner.mode() !== 'light') appFrame(() => { if (current() && graphics === owner && primingOf !== owner) primeFrom(owner); });
      };
      begin();
      return;
    }
    uxNote('program asked');
    void load().then(module => {
      if (current()) ready(module);
    }).catch(error => {
      if (!current()) return;
      preloader.end(0);
      coverLeft?.();
      rejectReady(error);
      console.error('Could not load the weather graphics runtime', error);
    });
  }

  const initializeCanvas = (
    canvas: HTMLCanvasElement,
    { createRuntime, NoWebGL2Error }: GraphicsRuntime,
  ) => {
    // A visitor's canvas has answered already (`requestGraphics`): the program is put to work only on one that draws.
    if (visitor && (!graphics || graphics.mode() === 'light')) return;
    uxNote('program in hand');
    try {
      const capture = address.mode === 'capture';
      // Motion time goes on by the time between two drawn frames, and by no more than the cap (MOTION 2.1). A page
      // told `gate=off` is a page whose time a check steps: there the step is the check's, and motion is the clock.
      const wall = capture ? null : createLiveClock();
      const stepped = (frameGateOf(window.location.href) ?? FRAME_GATE) === 'off';
      pictureClock = wall === null ? null : createHeldClock(wall, stepped || address.mode === 'autopilot' ? undefined : liveAdvance, paceCap);
      moveClock = wall === null || !visitor ? null : createHeldClock(wall);
      runtime = createRuntime({
        config,
        canvas,
        // A VISITOR'S PROGRAM IS MADE AFTER THE FIRST PAGE STANDS, so the address the page was opened on is no longer
        // the one in view: the place has been chosen since (the device's own, `place=here`; a town picked; a place
        // kept from a visit before), and a tab may have been tapped on the simple page. Handed the address of the
        // load, the picture stood at the place the address named then (none: the showcase town, whose values a live
        // page does not hold) until the next change of address: sky and sea and nothing on them. MEASURED by the
        // lead on a rented Tesla T4, Dec 29, 2026 (the page before this, `place=here`): the first 3D frames held "2
        // objects ... built sky water", every tab was "made" behind the simple picture with 25 programs, and the
        // other 44 to 49 were linked in sight on the visitor's first taps. A capture, the film and every other page
        // make the program at once: the address of the load is theirs, as before.
        address: visitor ? store.address() : address,
        width: frameWidth(),
        height: frameHeight(),
        // A visitor's canvas is made out of sight, behind the simple picture, and its first frames are drawn small
        // (`drawnSmall`): it is made small too, so the card is never asked for the window's whole size twice over
        // before a frame of it is seen (MEASURED Dec 28, 2026, software drawing, 820 by 1180 at 2: the sizing was
        // 190 ms of the 465 ms task that makes the renderer). The first tick gives it the size it is to draw at.
        devicePixelRatio: visitor && !capture ? Math.min(window.devicePixelRatio, TRY_SHORT_SIDE_PX / Math.max(1, Math.min(frameWidth(), frameHeight()))) : window.devicePixelRatio,
        clock: wall,
        motionClock: pictureClock,
        moveClock,
        // THE QUICK MOVES ARE A VISITOR'S (Brandon's word, Dec 28, 2026: see `quickMoves`). The moves written for a
        // visitor (src/motion/visitor.ts: 0.42 s, or 0.74 s to and from the Map and the Forecast, by the wall clock)
        // take the place of the film's move of 4 beats of 1 s on a visitor's page; `moves=film` keeps the film's.
        // A capture and the film in the page pass false here, so not one of their frames is another.
        visitorMotion: quickMoves,
        realStartMs: !capture && address.data === 'live' ? realInstantMs() : null,
        values: (at, ms) => source.scene(at, ms),
        bars: null,
        // Which launch this is (never in capture, where the address holds the opening's beat); the screen under Search.
    opening: capture || visitor ? null : opening,
        under: (at) => (at.route === 'search' ? store.underAddress() : null),
        // The address the interface draws for the one asked (src/ui/frame/states.ts, `addressDrawn`; the runtime's
        // `RuntimeOptions.staged`): under `no-storm` a Storm or Warning address is the Map's, whole (SCREENS 5), so
        // the stage stands the Map where the frame draws the Map's type, and never a tower with no storm (fault 151).
        staged: (at) => addressDrawn(at, source.values(at, worldMs())),
        // The interface's panels and icons for a frame staged (D153; the runtime's `RuntimeOptions.face`).
        face: (at, size, instant) => faceFor(at, size, instant),
        // The interface's own hour ring on the frame staged, from the layout's arithmetic and this window's insets (O13, D153; the runtime's `RuntimeOptions.ring`).
        ring: (size, at) => ringSeen(frameLayout(size.width, size.height, insetsAt(at, size.width, size.height), null, size.layout)),
        // The week row's day columns and its platforms' row on the frame staged (O26; the seam's `WorldFormat.week`). The runtime's option is the keeper's to write: until it reads this, the word goes unread and nothing changes.
        ...({ week: (size: FaceSize, at: Readonly<Address>) => weekFor(size, at) } as object),
        // The cells of Places on the frame staged (D256 i 2; the seam's `WorldFormat.places`): the keeper's option to write, as `week`.
        ...({ places: (at: Readonly<Address>, size: FaceSize, instant: FaceInstant) => placesFor(at, size, instant) } as object),
        // The clock of a place at an instant, from the values (D102, D112): the scene's sun, moon and hours stand by it.
        utcOffsetMinutes: (placeId, instantMs) => source.utcOffsetMinutes(placeId, instantMs),
        // A recorded day's instant, in the manifest's own word (agreed between the values' owner and the keeper).
        recordedInstant: (id) => source.recordedInstant(id),
        // `drawer=standins` in a capture address: the stand-in drawer. No other page can ask for it.
        ...(capture && drawerOf(window.location.href) === 'standins' ? { drawer: 'standins' as const } : {}),
      });
    } catch (error) {
      // No WebGL2: the page says so where the picture would stand, in its own type (Frame's `noPicture`); the plain
      // block is for any other fault and for the probe's report.
      if (visitor && error instanceof NoWebGL2Error) {
        visitorFallback();
        return;
      } else if (error instanceof NoWebGL2Error) {
        noPicture = 'This browser cannot draw the picture.';
        // The renderer's subscription below is never installed on this path.
        // Keep search results and weather in sync with the fallback UI too.
        if (address.mode === 'live') store.subscribe(() => {
          void source.load(store.address());
          render();
        });
      }
      else note = String((error as Error).message);
      canvasGlass = false;
      rejectReady(error);
      preloader.end(0);
      render();
      return;
    }
  const live = runtime;
  // A visitor's canvas was made small (above): the first tick gives it the size it is to draw at.
  if (visitor) resizeDue = true;
  // The forecast and its location controls outlive a failed 3D renderer.
  // Bind all outstanding graphics work to this instance, not to the page.
  const runtimeOwner = graphics;
  let runtimeClosed = false;
  const ownsRuntime = () => !runtimeClosed && !disposed && runtime === live
    && (!visitor || (!!runtimeOwner && graphics === runtimeOwner));
  const runtimeEvents = new AbortController();
  const runtimeFrames = new Set<number>();
  const runtimeTurns = new Set<MessageChannel>();
  const warmWaiters = new Set<() => void>();
  const closeTurn = (channel: MessageChannel) => {
    runtimeTurns.delete(channel);
    channel.port1.onmessage = null;
    channel.port1.close();
    channel.port2.close();
  };
  const runtimeFrame = (step: FrameRequestCallback) => {
    if (!ownsRuntime()) return;
    const frame = requestAnimationFrame(at => {
      runtimeFrames.delete(frame);
      if (ownsRuntime()) step(at);
    });
    runtimeFrames.add(frame);
  };
  cleanupRuntime = () => {
    if (runtimeClosed) return;
    runtimeClosed = true;
    runtimeEvents.abort();
    for (const id of runtimeFrames) cancelAnimationFrame(id);
    runtimeFrames.clear();
    for (const channel of runtimeTurns) closeTurn(channel);
    for (const settle of warmWaiters) settle();
    warmWaiters.clear();
  };
    panelScroll = {
      drag: (px, minPx, maxPx) => live.drawn.scroll.drag(px, minPx, maxPx),
      letGo: (pxPerSecond) => live.drawn.scroll.letGo(pxPerBeat(pxPerSecond, live.drawn.info().barSeconds)),
      read: () => live.drawn.scroll.read(),
    };
    // A broken program is told in capture, where the checks read the console, and at `debug=shaders`. A live
    // page does not wait on three's read of each program's link status (D114).
    live.renderer.checkShaders(address.mode === 'capture' || debugShadersOf(window.location.href));
    window.drawn = {
      // The hours' hand and the time bar on the page, for a test and the film; the runtime's own `drawn` gives the same two and wins.
      ...({ hours: live.hours, timeBar: live.timeBar } as object),
      // The shared controls as panels and icons, for the canvas: the frame's own answer for the frame drawn,
      // with the widths of its words from the font. A test compares it with the boxes on the page.
      ...({
        interfacePanels: (): InterfacePanels => faceNow(),
      } as object),
      // For the judge of SCREENS 8 (the lead's rulings of 11:40 AM MT, Dec 6, 2026; src/ui/frame/runs.ts): each run of
      // type on the page with the tight box of its glyphs and the glass panel it stands on, read off the frame drawn
      // last; and type hidden for the ground's still, the glyphs gone and their shadow kept. Read the runs first.
      ...({
        typeRuns: (): TypeRun[] => {
          const frame = document.querySelector('[data-frame="app"]');
          return frame === null ? [] : typeRuns(frame, faceNow().panels.filter((panel) => panel.kind === 'glass' && panel.phase > 0).map((panel) => ({ id: panel.id, rect: panel.rect })));
        },
        typeHidden: (hidden: boolean): void => hideType(document, hidden),
      } as object),
      // Reduced motion told by a check or the film in capture (law M10), where the device's own word is not read: the frame drawn next carries it.
      ...({ setReducedMotion: (reducedMotion: boolean) => live.setReducedMotion(reducedMotion) } as object),
      ...live.drawn,
      ready,
      info: (): DrawnInfo => {
        const own = live.drawn.info();
        const told: AppInfo = {
          ...own,
          touch: touchAt(store.address().touch, () => ringTouchPoint(config, { format: own.format, nowHour: live.hours.nowHour(), shownHour: live.hours.read()?.shownHour ?? null })),
        };
        return told;
      },
      // The interface follows the address the film sets, then the picture is drawn.
      async setAddress(next, worldTime, motionTime) {
        between = null;
        store.load(next);
        uiGiven = store.address().uiShare;
        // Capture purity: the values of the address are held before the frame is drawn.
        await source.load(store.address());
        await live.drawn.setAddress(next, worldTime, motionTime);
        takeTime(live);
        takeLand(live);
        flushSync(render);
      },
      // Any instant of a move: the picture is drawn, then the interface stands on the address the move
      // leaves until its half and on the one it arrives at from there, with the move in `props.move`.
      // Where the move's numbers cross (place to place, beat 2; src/ui/frame/cross.ts) the other side is drawn
      // too, from the same source, so the two sets of words can cross and neither is cut at the half.
      async setMove(move, worldTime, motionTime) {
        store.load(move.from);
        const left = isSized() ? { width: size().width!, height: size().height! } : null;
        await source.load(store.address());
        store.load(move.to);
        await source.load(store.address());
        await live.drawn.setMove(move, worldTime, motionTime);
        const moving = live.moveNow();
        if (moving !== null && !mapStepAlone(moving.from, moving.to) && moving.state.share < MOVE_HALF) store.load(move.from);
        const drawn = live.drawn.info().format;
        between = isSized() && left !== null ? { width: drawn.width, height: drawn.height, cameFrom: layoutOf(left.width, left.height) } : null;
        takeTime(live);
        takeLand(live);
        flushSync(render);
      },
      // In capture the frame's time is what a screen reads: the interface is drawn again for frame n.
      async frame(n) {
        between = null;
        await live.drawn.frame(n);
        takeTime(live);
        takeLand(live);
        flushSync(render);
      },
    };

    // The address is the one holder of state. Live and autopilot: a change of it (a tap, a link, the
    // review menu) starts its move at the motion time of the frame it lands on (MOTION 9, M11).
    let sizeKey = `${frameWidth()}x${frameHeight()}`;
    /** What a step of layout does on a live page; written where the tick's own counts are (below). */
    let layoutStep: (sky: string | null) => void = () => undefined;
    /** What a change of the address does while the cover holds (row 511); written beside `layoutStep` (below). */
    let addressUnderCover: () => void = () => undefined;
    /** The sky over the world's place (`skyStands`), or null: the canvas seen again and the frame's own ground. */
    const skyOver = (sky: string | null): void => {
      skyStands = sky !== null;
      canvas.style.visibility = skyStands ? 'hidden' : '';
      const frame = canvas.parentElement ?? canvas;
      frame.style.backgroundImage = sky ?? '';
      // The type that names a thing the canvas draws is not shown while the canvas is not (Frame.module.css, `data-sky`).
      frame.toggleAttribute('data-sky', skyStands);
    };
    /** LAB (stop 00): how long the frame drawn at the last step of layout held the page, ms of the wall; null before one. */
    let standMs: number | null = null;
    Object.assign(window.drawn as object, { standMs: () => standMs });
    /** The live road's slide, for a test to see: the layout left and the rest left's size, or null where no slide stands. */
    Object.assign(window.drawn as object, { slideRead: () => (slideFrom === null ? null : { from: slideFrom, rest: slideRest ? [slideRest.W, slideRest.H, slideRest.layout] : null }) });
    /** A live page takes a size. Past a layout's boundary (R04's give is the runtime's) it is a step of layout. */
    const sizeTo = (width: number, height: number): void => {
      const was = live.drawn.info().format.layout;
      // The frame drawn last as a ground (src/app/ground.ts), read before the size is taken and the buffer emptied:
      // once, at a size that steps the layout by the runtime's own rule (R04), and not while a ground already stands.
      const stops = !skyStands && pickLayout(width, height, was) !== was ? stopsOfFrame(canvas, footOfSky((live.drawn.info() as { world?: unknown }).world)) : null;
      // A step of layout: the interface slides from the layout left (`slideNow`), where motion is not reduced.
      if (!reducedMotion && pickLayout(width, height, was) !== was) {
        slideOld = live.moveNow()?.move;
        if (slideFrom === null) slideScale = scaleDrawn;
        // The rest left is read off the canvas itself, at every step (a step that turns back leaves the size it turned at): by this turn the
        // window is at its new size, and a frame laid since reads that size.
        const left = live.drawn.info().format as { width: number; height: number };
        slideRest = frameLayout(left.width, left.height, insetsAt(store.address(), left.width, left.height, null), null, was as LayoutName);
        slideFrom = was;
        slideBegun = false;
      }
      // Under reduced motion the step is a fade: the interface arrived at comes by its share (`sizeFade`).
      if (reducedMotion && pickLayout(width, height, was) !== was) {
        sizeFadeAsked = 0;
        sizeFadeBegun = false;
      }
      // Row 568: a step of layout that is a jump (slide.ts, `sizeJumps`): the world is told, and nothing of it travels in the size move.
      const stood = live.drawn.info().format as { width: number; height: number };
      const jump = !reducedMotion && pickLayout(width, height, was) !== was && sizeJumps(was as LayoutName, stood, { width, height });
      const dpr = visitor ? visitorRatio(width, height, window.devicePixelRatio) : window.devicePixelRatio;
      live.resize(width, height, dpr, jump);
      // LAB (stop 00's one more turn, the lead's order of Dec 11, 2026, 9:38 AM MT: "the first stop after the step shows
      // the world over the whole window"): at a step of layout taken at rest one frame is drawn at the size taken, in this
      // turn, before the walk of the doors: the size move's own first frame (`drawStand`). The canvas stays seen through
      // the walk and the interface is laid on that frame. No sky stands
      // then. Where no such frame is drawn (a move in hand, reduced motion, a sky that stands) the sky stands as before.
      const from = liveClock!.seconds();
      const drew = stops !== null && live.drawStand();
      if (drew) {
        standMs = (liveClock!.seconds() - from) * 1000;
        // The frame drawn stood in the move for its one frame; the mover is back at rest, and the slide is to begin with the move itself.
        slideBegun = false;
        flushSync(render);
      }
      // The ground is laid under the type of the layout arrived at: its blocks, by the frame's own arithmetic at the new size.
      if (live.drawn.info().format.layout !== was) layoutStep(drew ? null : stops && groundOfStops(stops, shadeNow(), frameHeight()));
    };
    if (reducedQuery !== null) {
      live.setReducedMotion(reducedMotion);
      reducedQuery.addEventListener('change', () => {
        reducedMotion = reducedQuery.matches;
    live.setReducedMotion(reducedMotion);
    render();
  }, { signal: runtimeEvents.signal });
    }
    followGraphicsRoute = () => {
      const now = store.address();
      if (address.mode !== 'capture') {
        // A size the review menu sets: the canvas takes the frame's new size.
        const key = `${frameWidth()}x${frameHeight()}`;
        if (key !== sizeKey && isSized()) {
          sizeKey = key;
          sizeTo(frameWidth(), frameHeight());
        }
        live.follow(now);
        addressUnderCover();
      }
    };
    // The words are drawn in the font before a frame is taken. In capture a missing font is an
    // error; a live visitor gets the fallback family instead of a blank page.
    // The warm-up (src/app/warm.ts; kit/03-METHOD.md, part 16): two lists written ahead, one met before the first
    // frame and one behind the live page, a slice a call of the world's door through the runtime's `warmPart()`.
    // `window.drawn.warm()` is the readout: the first list's slices, each with its part and time, the longest, any
    // door heard; `after`, the second list's; `frames`, the frames drawn since and those of them that left room.
    const registered = warmList(live.drawn.info().world);
    /** A visitor's page: the parts the four tabs draw for the weather in hand, in the tabs' order. */
    const soonParts = (): string[] => {
      const out: string[] = [];
      for (const route of ['now', 'tonight', 'week', 'map', 'places'] as const) {
        try { for (const part of live.partsAt(route)) if (!out.includes(part)) out.push(part); } catch { /* A screen that cannot be staged yet is met at its first use. */ }
      }
      return out;
    };
    /**
     * A visitor's page: the parts the NEXT TAB's view draws, as `part@route` (src/app/warm.ts, `awayItem`). The next
     * tab alone (the lead's order of Dec 28, 2026, 7:53 PM MST: "narrow the idle prewarm to the next tab only"): the
     * one after the tab in sight in the bar's order, Now after Places. Every view one tap away was made behind the
     * page at rest before (MEASURED by the lead on a rented Tesla T4: 62 to 70 programs after a walk of the tabs); a
     * tab tapped that was not made ahead is made behind the page in sight, which stays whole meanwhile (`visitorAhead`).
     */
    const awayParts = (): string[] => {
      const out: string[] = [], here = store.address().route;
      // Behind the simple picture: every other tab, in the bar's order from the next (`tabsMade`), and last the tab
      // in sight: its doors ask for more than its frame drew, and a tap back to it asked for those with the picture
      // in sight (MEASURED Dec 28, 2026, software drawing, 390 by 844 at 3: Forecast then Now, "now is made ready
      // behind the page in sight", 12 programs asked for at the tap).
      const tabs = visitor && sceneShown && !visitorFrameReady ? 3 : 1;
      let route = nextTabPage(here);
      for (let at = 0; at < tabs; at += 1, route = nextTabPage(route)) {
        try { for (const part of live.partsAt(route)) out.push(awayItem(part, route)); } catch { /* As `soonParts`. */ }
      }
      if (tabs > 1) { try { for (const part of live.partsAt(here)) out.push(awayItem(part, here)); } catch { /* As `soonParts`. */ } }
      return out;
    };
    // THE CARD LINKS OFF THE PAGE'S THREAD (KHR_parallel_shader_compile; `kicks`, set where a visitor's page begins).
    // A door links a program by a draw of no triangle, and that draw waits for the card. Here such a draw ASKS for
    // the program instead (three's `compile`: both texts handed over, the link begun, nothing waited for), the card
    // builds it on its own threads, and the page goes on: the cover moves, a finger is answered. The walk is over when
    // the card says each is built (`linked`). A draw that covers anything, and a draw whose programs stand already
    // (so its buffers go to the card as before), is the door's own, untouched.
    const three = live.renderer.three;
    let kicks = false;
    // THE CARD HAS NO SUCH WORD ('ask'; src/app/warm.ts, `programsWay`): the doors ask all the same, and a fence set
    // after each asking stands for the card's word. The card does what it is asked in order, so a fence that has
    // passed says every program asked for before it is built; reading a fence waits for nothing. Until then nothing
    // is drawn by those programs (a draw would hold the page's thread for the card), and the next door is not asked
    // (`doorOf`), so the card is handed one part's programs at a time and the display is drawn between them.
    let fenced = false;
    /** The card builds programs off the page (`VIEW_BUILD_MOST_SECONDS`). */
    let offPage = false;
    /** The frame asks the card for its programs before it draws ('card' and 'ask'; `tryFrame`, below). */
    let asksFirst = false;
    const fences: { fence: WebGLSync; upTo: number }[] = [];
    /** 'ask': every program made up to this one (three numbers them as it makes them) is built, by the word of a fence passed. */
    let builtUpTo = -1;
    /**
     * The programs a drawn frame linked itself (it drew by them, so they are built): no fence was ever set after
     * them, and a try that met one waited for a fence that was not coming. MEASURED Dec 28, 2026, software drawing,
     * Map then Now: "the card was waited for 3007 ms (0 left)", the whole of `VIEW_WALK_MOST_SECONDS`, for a program
     * the Map's last frame had linked; the lead's T4 run of 7:04 PM MST shows the same 3 s on a Now tap.
     */
    const frameBuilt = new Set<number>();
    const mostProgram = (): number => (three.info.programs ?? []).reduce((most, one) => Math.max(most, one.id), -1);
    const fencesLeft = (): number => {
      const card = live.renderer.gl;
      for (let at = fences.length - 1; at >= 0; at -= 1) {
        let passed = true;
        try { passed = card.isContextLost() || card.getSyncParameter(fences[at].fence, card.SYNC_STATUS) === card.SIGNALED; } catch { passed = true; }
        if (passed) { builtUpTo = Math.max(builtUpTo, fences[at].upTo); try { card.deleteSync(fences[at].fence); } catch { /* A lost context holds no fence. */ } fences.splice(at, 1); }
      }
      return fences.length;
    };
    const setFence = (): void => {
      const card = live.renderer.gl;
      const upTo = (three.info.programs ?? []).reduce((most, one) => Math.max(most, one.id), -1);
      try { const fence = card.fenceSync(card.SYNC_GPU_COMMANDS_COMPLETE, 0); card.flush(); if (fence) fences.push({ fence, upTo }); else builtUpTo = Math.max(builtUpTo, upTo); } catch { builtUpTo = Math.max(builtUpTo, upTo); /* No fence: the programs are linked at their first use. */ }
    };
    const kicked = { asked: 0, drawn: 0 };
    /** Who asked for each program (a door, a try of the frame, a frame): read by the measuring tool, shown to no one. */
    const askedBy = new Map<number, string>();
    /** The programs asked for since the display last ticked, with who asked: for a check's note of a held display (`builtFor`). A door met in a turn of the browser asks between two ticks. */
    const askedSince: string[] = [];
    /**
     * A program's name for a check's note. One with no name of its own is told by its material's kind and the length
     * of its two texts in thousands of characters: on a first visit to a card that had never built them four such
     * took 3.5 to 4.4 s each and the note said "unnamed" of all four (the lead's run of Dec 29, 2026, 10:46 AM MST,
     * a rented Tesla T4). A NAME GIVEN TO THE MATERIAL WOULD BE WRITTEN INTO THE PROGRAM'S TEXT (three's
     * `#define SHADER_NAME`), and the card would build every one anew; so nothing is named. The texts are read
     * from what the page handed over, not from the card. Nothing a visitor sees.
     */
    const programNames = new Map<number, string>();
    const programName = (program: { id: number; name: string; type?: string; vertexShader?: WebGLShader; fragmentShader?: WebGLShader }): string => {
      if (program.name) return program.name;
      let name = programNames.get(program.id);
      if (name === undefined) {
        const card = live.renderer.gl;
        const length = (shader: WebGLShader | undefined): number => { try { return shader ? card.getShaderSource(shader)?.length ?? 0 : 0; } catch { return 0; } };
        name = `unnamed ${program.type ?? ''} ${Math.round(length(program.vertexShader) / 1000)}k+${Math.round(length(program.fragmentShader) / 1000)}k`.replace(/ +/g, ' ');
        programNames.set(program.id, name);
      }
      return name;
    };
    const tellAskedBy = (who: string): void => {
      for (const one of three.info.programs ?? []) {
        if (askedBy.has(one.id)) continue;
        askedBy.set(one.id, who);
        if (askedSince.length < 6) askedSince.push(`${programName(one)} for ${who}`);
      }
    };
    const programsOf = (material: Material): { id: number; isReady(): boolean }[] => {
      const held = three.properties.get(material) as { currentProgram?: { id: number; isReady(): boolean }; programs?: Map<string, { id: number; isReady(): boolean }> };
      return [...(held.programs?.values() ?? []), ...(held.currentProgram ? [held.currentProgram] : [])];
    };
    const drawsNothing = (scene: Object3D): boolean => {
      let any = false, none = true;
      scene.traverse((one) => {
        const mesh = one as Mesh;
        if (!mesh.geometry || !mesh.material) return;
        any = true;
        if (!one.visible || mesh.geometry.drawRange.count !== 0) none = false;
      });
      return any && none;
    };
    /** The programs of what a draw of `scene` would show are asked of the card: what is hidden, on another layer or wears a material not shown is left out, as the draw leaves it out. */
    const askSeen = (scene: Object3D, camera: Camera): Set<Material> => {
      const put: [Mesh, Mesh['material']][] = [];
      const walk = (one: Object3D, seen: boolean): void => {
        const shown = seen && one.visible;
        const mesh = one as Mesh & { isPoints?: boolean; isLine?: boolean; isSprite?: boolean };
        const material = mesh.material;
        if (material && (mesh.isMesh || mesh.isPoints || mesh.isLine || mesh.isSprite)) {
          const worn = shown && one.layers.test(camera.layers) && (Array.isArray(material) || material.visible);
          if (!worn) { put.push([mesh, material]); (mesh as { material: unknown }).material = undefined; }
        }
        for (const child of one.children) walk(child, shown);
      };
      walk(scene, true);
      try { return three.compile(scene, camera) as unknown as Set<Material>; } finally { for (const [mesh, material] of put) mesh.material = material; }
    };
    /** One call of a door: the part's own, or (`part@route`) the part's handed the frame of a view one tap away. */
    const meetDoor = (listed: string, step?: WarmStep): WarmAnswer => {
      const { part, route } = awayOf(listed);
      return route === null ? live.warmPart(part, step) : live.warmPart(part, step, route as Address['route']);
    };
    const askingDoor = (part: string, step?: WarmStep): WarmAnswer => {
      const real = three.render;
      three.render = (scene: Object3D, camera: Camera): void => {
        // 'ask': no draw of a door links on the page's thread, whatever it draws; it is asked for, and drawn only when nothing is waited for.
        if (!fenced && !drawsNothing(scene)) return real.call(three, scene, camera);
        const before = three.info.programs?.length ?? 0;
        if (fenced) {
          askSeen(scene, camera);
          if ((three.info.programs?.length ?? 0) > before) setFence();
          else if (unlinked() === 0) { kicked.drawn += 1; return real.call(three, scene, camera); }
          kicked.asked += 1;
          return;
        }
        const made = three.compile(scene, camera) as unknown as Set<Material>;
        if ([...made].every((material) => programsOf(material).every((program) => program.isReady()))) { kicked.drawn += 1; return real.call(three, scene, camera); }
        kicked.asked += 1;
      };
      try { return meetDoor(part, step); } finally { three.render = real; }
    };
    /** The fence the next read of built programs waits for (`readBuilt`); null when none stands. */
    let readFence: WebGLSync | null = null, readFenceAt = 0;
    /** How often the card was handed something to draw (a frame, a try, a door's own work): a fence set before is behind none of it. */
    let cardHanded = 0;
    /**
     * THE READ'S FENCE IS SET BEHIND THE ASKING ITSELF. `readBuilt` set it once the card had said the programs were
     * built, and came back a tick of the display later to see it ended: a tick of every program made, with the card
     * at rest (the lead's run of Dec 29, 2026, 2:09 AM MST, a rented Tesla T4: "3D arrives later", 17.7 to 20.8 s;
     * its log: "frame asked for: 29 programs in 28 tries, 2663 ms", some 95 ms a program). A fence set as the last
     * thing of an asking is behind all the card was handed by it, and stands for the read while nothing more is
     * handed over (`cardHanded`).
     */
    const fenceRead = (): void => {
      const card = live.renderer.gl;
      try {
        if (readFence !== null) { card.deleteSync(readFence); readFence = null; }
        if (card.isContextLost()) return;
        readFence = card.fenceSync(card.SYNC_GPU_COMMANDS_COMPLETE, 0); readFenceAt = cardHanded; card.flush();
      } catch { readFence = null; /* No fence: `readBuilt` sets its own, as before. */ }
    };
    /**
     * THE CARD IS ASKED FOR MORE THAN ONE PROGRAM AT A TIME BY THE OTHER TABS' DOORS, WHERE IT BUILDS THEM WITHOUT
     * HOLDING THE DISPLAY (the lead's run of Dec 29, 2026, 2:09 AM MST, a rented Tesla T4: "3D arrives later"; its
     * order: "use parallel shader compile where the browser has it"). A door was not met while the card was at what
     * the door before it had asked for, so a card that builds several programs side by side was handed them one by
     * one. Behind the simple picture, the start probe over, the doors go on until `askAtOnce` programs are with the
     * card. It begins at 1 and doubles, up to `ASK_AT_ONCE_MOST`, each time the card ends a building with the display
     * ticking on; a wait of over `CARD_GAP_MS` between two ticks while it built, not the page's own work, halves it
     * for good (`askCeiling`): the same log, a phone with nothing kept by the driver, held the display some 300 ms
     * for every program, and such a card is asked for one at a time, as before.
     */
    const ASK_AT_ONCE_MOST = 2, CARD_GAP_MS = 200;
    let askAtOnce = 1, askCeiling = ASK_AT_ONCE_MOST, builtAtTick = false, builtSlow = false, askedMost = 1;
    // The number is held (`askFixed`, read where the page starts: two, or a check's word's own); the finding below is `ask=find` alone.
    if (askFixed !== null) askAtOnce = askCeiling = askFixed;
    /** The page's own work in turns of the browser since the last tick, ms (`chain`): a wait between two ticks it explains is not the card's. */
    let chainMs = 0;
    /** The programs the card has not said are built; none where it links on the page's thread. */
    const unlinked = (): number => (kicks ? (fenced ? fencesLeft() : 0) + (three.info.programs ?? []).filter((program) => !(program as unknown as { isReady(): boolean }).isReady()).length : 0);
    /**
     * Whose programs the card was at when the display last ticked, for a check's note of a held display (the lead's
     * run of Dec 29, 2026, 9:15 AM MST, a rented Tesla T4: two loads with holds of 1.65 to 1.75 s, "cause UNKNOWN ...
     * worth one probe"): the doors that asked for the programs not yet built, by their names. Nothing a visitor sees.
     */
    let builtFor = '';
    const buildingFor = (): string => {
      const whose: string[] = [];
      for (const program of three.info.programs ?? []) {
        if ((program as unknown as { isReady(): boolean }).isReady()) continue;
        const who = `${programName(program)} for ${askedBy.get(program.id) ?? 'a door'}`;
        if (!whose.includes(who)) whose.push(who);
      }
      return whose.slice(0, 4).join(', ');
    };
    const doorOf = (part: string, step?: WarmStep): WarmAnswer => {
      if (!visitor) return live.warmPart(part, step);
      // 'ask': a door is not asked while the card is still at what the door before it asked for; the list asks again after a tick of the display.
      const left = fenced ? unlinked() : 0;
      const unread = fenced && left === 0 && !readBuilt();
      // The other tabs' doors behind the simple picture: until `askAtOnce` programs are with the card. Every other door: one at a time.
      const waits = unread || (fenced && left >= (left > 0 && tabsDue() ? askAtOnce : 1));
      if (!waits && left > 0) askedMost = Math.max(askedMost, left + 1);
      if (!waits) cardHanded += 1;
      const from = wallMs(), said = waits ? 'wait' : kicks ? askingDoor(part, step) : meetDoor(part, step), took = (wallMs() - from) / 1000;
      const door = uxDoors.get(part) ?? { calls: 0, waits: 0, seconds: 0, longest: 0 };
      tellAskedBy(part);
      door.calls += 1; if (said === 'wait') door.waits += 1; door.seconds += took; door.longest = Math.max(door.longest, took);
      uxDoors.set(part, door);
      if (fenced && !waits && unreadAny()) fenceRead();
      return said;
    };
    const listOf = (items: readonly WarmItem[]): Warm => createWarmPlan(items, doorOf, () => liveClock?.seconds() ?? 0);
    /** Empty until `writeWarm`: what the first frame draws is asked for when the page is about to meet it. */
    let warm = { cover: listOf([]), after: listOf([]) };
    const warmFrames = { drawn: 0, room: 0, starved: 0 };
    /** The plan the lists were written by last (`writeWarm`); null before. In the readout as `plan`. */
    let warmPlan: 'whole' | 'first' | 'live' | null = null;
    /** What the first list in hand was written for: the parts its address draws (`writeWarm`). */
    let warmFor: readonly string[] = [];
    /** How often the lists were written (`writeWarm`): once at the cover, once more a step of layout and a change of the address under the cover. In the readout as `writes`. */
    let warmWrites = 0;
    Object.assign(window.drawn as object, { warm: (): WarmRead & { after: WarmRead; frames: typeof warmFrames; plan: typeof warmPlan; writes: number } => ({ ...warm.cover.read(), after: warm.after.read(), frames: { ...warmFrames }, plan: warmPlan, writes: warmWrites }) });
    /** How long the first frame's draw held the page, seconds of the wall; null before it. Behind the cover every program it needs was made a slice at a time (fault 169). */
    let firstDrawSeconds: number | null = null;
    /**
     // Release the Showcase controls with the cover.
     * empty, and those filled behind the live page. A capture, a builder's stepped page and the film in the page:
     * what the frame in hand draws, the rest at first use. `warm=whole` in the address, and the probe page: every
     * part whole before the first frame.
     * One plan on every card (the lead's D536, Dec 11, 2026, 5:09 PM MT, which withdraws the list by the probe's cut:
     * kit/03-METHOD.md lines 303 and 304: everything the card will ever need is made behind the preloader, and the
     * four counts do not rise after it). No door splits its work yet (src/world/index.ts, `warmPart`), so the other
     * parts are met WHOLE behind the cover: measured Dec 11, 2026 on a machine that draws in software, plain address
     * at 1356 by 848: the cover stood 28.9 s, the first frame's own parts met by about 16 s.
     */
    const writeWarm = (): void => {
      if (disposed || (visitor && !graphics)) return;
      warmPlan = warmOf(window.location.href) ?? (address.mode === 'probe' ? 'whole' : preloaderRuns ? 'live' : 'first');
      warmFor = live.partsOf();
      warmWrites += 1;
      // A visitor's page: what the arriving view draws, whole, before its frame; then the views one tap away (the
      // four tabs, for the weather in hand), behind the cover while its budget lasts and behind the page after it.
      const plans = visitor && warmPlan === 'first' ? visitorWarmPlans(registered, warmFor, soonParts(), fenced ? 'ask' : direct ? 'frame' : kicks ? 'card' : 'doors', awayParts(), sceneShown && !visitorFrameReady && mapLandWordNow === null) : warmPlans(registered, warmFor, warmPlan);
      warm = { cover: listOf(plans.cover), after: listOf(plans.after) };
      preloader.list([...preloaderOwn, ...warm.cover.read().listed, ...preloaderLast]);
    };
    /** One turn of the browser: the page can answer a finger between two slices. Not a tick of the display: a slice does not wait for one. */
  const turn = (step: () => void): void => {
    if (!ownsRuntime()) return;
    const channel = new MessageChannel();
    runtimeTurns.add(channel);
    channel.port1.onmessage = () => {
      closeTurn(channel);
      if (ownsRuntime()) step();
    };
      channel.port2.postMessage(null);
    };
    /**
     * A tick of the display, then a turn: what the page wrote last is painted before `step` runs. A page not shown has
     * no tick, and a builder's stepped page (`gate=off`) has only its script's: a turn alone.
     */
    const painted = (step: () => void): void => { if (frameGateOn && document.visibilityState === 'visible') runtimeFrame(() => turn(step)); else turn(step); };
    /**
     * The first list is walked: `walking`, and the tick draws no frame. `stepWalk`: the walk began at a step of layout
     * (`layoutStep`, below), so it takes slices in one turn until `WARM_STEP_TURN_SECONDS` are used, the first of
     * them in the step's own turn: a walk that makes nothing is over before that frame's tick.
     */
    let walking = false, stepWalk = false;
    /** When a visitor's page first stood whole and at rest (wall ms), and whether the start probe is over: the second list waits for it. */
    let restFrom: number | null = null, probeOver = false;
    /**
     * The first list of the warm-up as it stands (a step of layout writes it again under a walk in hand), one slice a
     * turn of the browser; resolves when it is over. The bar is painted before a slice begins wherever its word moved,
     * and a door that says "wait" is asked again after a tick of the display: the card builds meanwhile.
     */
  const warmUp = (): Promise<void> => new Promise((resolve) => {
    if (!ownsRuntime()) return resolve();
    const settle = (): void => {
      if (!warmWaiters.delete(settle)) return;
      walking = stepWalk = false;
      resolve();
    };
    warmWaiters.add(settle);
    walking = true;
      const now = () => liveClock?.seconds() ?? 0;
      // A visitor's walk never holds the picture for ever: a door that waits on a file is left to its first use.
      const began = now(), most = walkMost();
      const one = () => {
      for (const until = now() + (stepWalk ? WARM_STEP_TURN_SECONDS : 0); ;) {
        if (!ownsRuntime()) return settle();
        if (visitor && now() - began >= most) return settle();
        const slice = warm.cover.slice();
        if (slice === null || !ownsRuntime()) return settle();
          if (slice.said === 'done' && slice.heard === null) preloader.meet(slice.part);
          if (slice.said === 'wait' || now() >= until) return (slice.said === 'wait' || preloader.moved() ? painted : turn)(one);
        }
      };
      if (stepWalk) one(); else (preloader.moved() ? painted : turn)(one);
    });
    /** The first list, written and met: before `ready` in capture, behind the cover on a visitor's page. */
  const warmFirst = (): Promise<void> => {
    if (disposed || (visitor && !graphics)) return Promise.resolve();
    writeWarm();
    return warmUp();
  };
    // In capture the first list is met before `ready`: no frame is asked for until every part the address draws has been.
    // A builder's stepped page (`gate=off`) too, and its cover is gone by then: the script that steps it waits for
    // `ready` on a held clock, where no step has come to walk the list by.
    let steppedMet: () => void = () => undefined;
    const stepped = address.mode === 'live' && !frameGateOn ? new Promise<void>((resolve) => { steppedMet = resolve; }) : undefined;
  Promise.all([typeFontReady(), visitor ? Promise.resolve() : source.load(address)]).then(() => (address.mode === 'capture' ? warmFirst() : stepped)).then(resolveReady, (error) => (address.mode === 'capture' ? rejectReady(error) : resolveReady()));

    // R07: loaded at `/`, real paths are written only after a route path was seen to answer with the app.
    if (address.mode === 'live' && loadedAt === '/') {
      fetch('/sources', { method: 'HEAD' })
        .then((reply) => {
          if (reply.ok && (reply.headers.get('content-type') ?? '').includes('text/html')) store.setForm('path');
        })
        .catch(() => undefined);
    }

    // The level (src/app/level.ts; fault 147). A word of the address names one for good, or the one a page starts
    // at; it is handed to the runtime in every mode, and in capture the runtime forces its own whatever it is handed.
    const levelWord = levelOf(window.location.href);
  if (levelWord !== null) live.setLevel(levelWord.level);
    else if (visitor && graphics) {
      const mode = graphics.mode();
      if (mode !== 'light') live.setLevel(mode);
    }
    // The preloader's list, written ahead: the level's probe where one runs, then the warm-up's first list (the
    // world's parts until `writeWarm` knows their order). `window.drawn.preloader()` is its readout; `coverMet`
    // says whether every part of the first list was met AND the world says so (`info().world.warmReady`). Named
    // apart: `met` (the preloader's: a door said "done"), `threw` (a door threw: never warm, not in `met`, `coverMet`
    // false) and `gaveUp` (a door that never said "done"); the two last stand in `unmet` when the cover has gone.
    const preloaderOwn = preloaderRuns && levelWord === null ? [PRELOADER_PROBE] : [];
    const preloaderLast = preloaderRuns ? [PRELOADER_FRAME] : [];
    preloader.list([...preloaderOwn, ...registered, ...preloaderLast]);
    Object.assign(window.drawn as object, {
      preloader: () => {
        const now = warm.cover.read();
        return { ...preloader.read(), firstDrawSeconds, threw: now.threw, gaveUp: now.gaveUp, coverMet: now.ended && now.leftAtEnd + now.threw.length === 0 && (live.drawn.info().world as { warmReady?: unknown } | null)?.warmReady === true };
      },
    });
    const floors = config.tiers.floorFps;
    let levelRule: LevelRule = createLevelRule(live.level(), floors, levelWord !== null ? 'word' : 'forced', null, false);
    // What the page draws at and how it came by it; `drawnAt` is the tier of the frame drawn last (`final` in capture).
    // `counts`: the card's own counter (three's `info`), what is alive now: a step of level must leave each as it was.
    Object.assign(window.drawn as object, {
      level: () => {
        const made = live.renderer.three.info;
        return { ...levelRule.read(), runtime: live.level(), drawnAt: live.drawn.info().tier, stepsOn: levelSteps(), counts: { programs: made.programs?.length ?? 0, geometries: made.memory.geometries, textures: made.memory.textures } };
      },
    });
    // A page whose address names its level (a builder's word) can be stepped by hand: `window.drawn.stepLevel`,
    // the forced step of tests/level-probe.mjs; the rule then stands at that level and steps no more. A page with
    // no word has no such hand, and capture has none.
    if (levelWord !== null && address.mode !== 'capture') {
      Object.assign(window.drawn as object, {
        stepLevel: (to: Level) => {
          live.setLevel(to);
          levelRule = createLevelRule(to, floors, 'word', null, false);
        },
      });
    }
    /** Whether this page steps its level by the rule: a live page does (`LEVEL_STEPS`), from the probe's pick or from a builder's word (`level=from-high`); a level named for good (`level=high`) never. */
    const levelSteps = (): boolean => !visitor && address.mode === 'live' && (levelWord !== null ? levelWord.steps : LEVEL_STEPS);
    if (address.mode === 'capture') return; // Nothing is drawn until asked.
    let pointerFrame: () => void = () => undefined;
    /** After a frame: the Map's view goes into the address once it has rested (src/app/mapFingers.ts). */
    let mapRested: () => void = () => undefined;

    // The pointer on the stage and the opening's end (src/app/pointer.ts): the runtime's calls are read off
    // `drawn` as they stand: `view.drag` and `view.release` are on main; `view.point`, `view.pointAway` and
    // `endOpening` are called once the runtime has them (`agent/motion` `7a77ace`).
    {
      const calls = live.drawn as unknown as Partial<{ view: Partial<ViewCalls>; endOpening(): void }>;
      const touch: TouchCalls = live.drawn.touch;
      const frameElement = canvas.parentElement ?? canvas;
      // The Map's view (O16): the fingers are the frame's, the hand and its motion the runtime's (`Runtime.map`,
      // also `window.drawn.map`; read at each call, so nothing happens until the runtime has it). The page's
      // `window.drawn` is asked first: it holds the runtime's own `drawn.map` once that exists, and a check in a
      // page can stand its own hand there to read what the fingers tell.
      const mapHand = (): MapHand | null => (window.drawn as { map?: MapHand }).map ?? (live as { map?: MapHand }).map ?? null;
      const mapFingers = createMapFingers(mapHand);
      const onScene = (target: unknown): boolean => target instanceof Element && target.closest(SCENE_NOT) === null;
      // The Map is the screen shown, no move runs and the runtime has the hand.
      const mapOn = (): boolean => shownAddress().route === 'map' && live.moveNow() === null && mapHand() !== null;
      store.onMapView(() => mapFingers.unwritten());
      let mapTouch = false;
      mapRested = () => {
        // While the map takes the fingers the browser takes none of them for its own scroll or zoom on the frame:
        // set before a touch begins, since a touch reads it where it lands.
        const takes = shownAddress().route === 'map' && mapHand() !== null;
        if (takes !== mapTouch) {
          mapTouch = takes;
          frameElement.style.touchAction = takes ? 'none' : '';
        }
        const view = mapFingers.rested();
        if (view !== null && store.address().route === 'map' && view !== store.address().view) store.nav.set({ view }, 'replace');
      };
      const hand = createPointerHand({
        map: { on: mapOn, fingers: mapFingers },
        view: () => {
          const view = calls.view;
          return view && view.drag && view.release ? (view as ViewCalls) : null;
        },
        // The scene: not a part of the interface (a control, a panel, the dim behind Search, the review menu).
        onScene,
        scenePresented: () => scenePresented,
        frame: () => frameElement.getBoundingClientRect(),
        opening: () => scenePresented && ((live.drawn.info() as { opening?: unknown }).opening ?? null) !== null,
        endOpening: () => calls.endOpening?.(),
        // Hover and pressed (MOTION 9.6): a panel by its `data-part`, else the staged object in front. A control inside
        // a part that has glass of its own on the canvas names it with `data-glass-of` (the "Add" pill after the place's name).
        touch: () => touch,
        partOf: (target) => {
          const held = target instanceof Element ? target.closest<HTMLElement>('[data-glass-of], [data-part]') : null;
          return held?.dataset.glassOf ?? held?.dataset.part ?? null;
        },
        // A place chip of the Map (D264): a press on it that travels past the slop is the map's drag.
        onMapChip: (target) => target instanceof Element && target.closest(MAP_CHIP) !== null,
      });
      // The click of a press the map took from a chip is not the chip's: stopped before a control hears it.
      window.addEventListener('click', (event) => {
        if (!hand.clickTaken()) return;
        event.stopPropagation();
        event.preventDefault();
      }, { capture: true, signal: runtimeEvents.signal });
      pointerFrame = hand.frame;
      frameElement.addEventListener('pointerdown', hand.down, { signal: runtimeEvents.signal });
      frameElement.addEventListener('pointermove', hand.move, { signal: runtimeEvents.signal });
      frameElement.addEventListener('pointerleave', hand.leave, { signal: runtimeEvents.signal });
      // A drag that leaves the frame goes on, and ends wherever the pointer lifts.
      window.addEventListener('pointermove', (event) => {
        if (hand.pressed() && !(event.target instanceof Node && frameElement.contains(event.target))) hand.move(event);
      }, { signal: runtimeEvents.signal });
      window.addEventListener('pointerup', hand.up, { signal: runtimeEvents.signal });
      window.addEventListener('pointercancel', hand.up, { signal: runtimeEvents.signal });
      window.addEventListener('keydown', hand.key, { capture: true, signal: runtimeEvents.signal });
      // The wheel and a double tap on the Map's scene zoom about the point; the page does nothing else with them.
      const at = (event: MouseEvent) => {
        const box = frameElement.getBoundingClientRect();
        return { x: event.clientX - box.left, y: event.clientY - box.top };
      };
      frameElement.addEventListener('wheel', (event) => {
        // Over a city's chip too: the chips are the map's own labels, and a wheel that stops on one would stop the zoom wherever a city stands.
        if (!mapOn() || !(onScene(event.target) || (event.target instanceof Element && event.target.closest(MAP_LABEL) !== null))) return;
        event.preventDefault();
        const point = at(event);
        // Lines and pages (`deltaMode` 1 and 2) as the wheel's own notches.
        mapFingers.wheel(event.deltaMode === 0 ? event.deltaY : Math.sign(event.deltaY) * MAP_WHEEL_PX_PER_STEP, point.x, point.y);
      }, { passive: false, signal: runtimeEvents.signal });
      frameElement.addEventListener('dblclick', (event) => {
        if (!mapOn() || !onScene(event.target)) return;
        event.preventDefault();
        const point = at(event);
        mapFingers.doubleTap(point.x, point.y);
      }, { signal: runtimeEvents.signal });
      // The + and - keys zoom on the Map wherever the focus is, outside a field that takes text; the arrow keys pan
      // when the map itself has the focus (the element marked `data-map-focus`, the screen's to give).
      window.addEventListener('keydown', (event) => {
    if (!scenePresented || !mapOn() || event.defaultPrevented || event.ctrlKey || event.metaKey || event.altKey) return;
        const target = event.target instanceof Element ? event.target : null;
        if (target !== null && target.closest('input, textarea, select, [contenteditable]') !== null) return;
        const arrow = event.key.startsWith('Arrow');
        if (arrow && (target === null || target.closest('[data-map-focus]') === null)) return;
        if (mapFingers.key(event.key)) event.preventDefault();
      });
    }

    if (!sized) {
    window.addEventListener('resize', () => {
      if (ownsRuntime()) sizeTo(window.innerWidth, window.innerHeight);
    }, { signal: runtimeEvents.signal });
    }

    /** The probe of the level (src/app/levelProbe.ts): the test scene, off the page, before the first frame; the runtime takes the level picked. */
    const probeLevel = async (): Promise<void> => {
      if (!ownsRuntime()) return;
      // Keep Three out of the forecast path. If the optional chunk is unavailable,
      // retain the current level and let diagnostic mode continue warming up.
      const probe = await import('./levelProbe').catch(() => null);
      if (!ownsRuntime() || probe === null) return;
      const { runLevelProbe } = probe;
      let hidden = document.visibilityState !== 'visible';
      const seen = () => { if (document.visibilityState !== 'visible') hidden = true; };
      document.addEventListener('visibilitychange', seen, { signal: runtimeEvents.signal });
      const found = await runLevelProbe(live.renderer, config.tiers.probeFrames, floors, () => liveClock!.seconds(), (step) => runtimeFrame(step), () => {
        const was = hidden;
        hidden = false;
        return was;
      }, runtimeEvents.signal).finally(() => document.removeEventListener('visibilitychange', seen));
      if (!ownsRuntime() || found === null) return;
      const picked = pickLevel(found, floors);
      live.setLevel(picked);
      levelRule = createLevelRule(picked, floors, 'probe', found, levelSteps(), LEVEL_ONCE);
    };
    if (address.mode === 'probe') {
      // The probe page says the level a live page would start at, and draws its frames at it.
      void (levelWord !== null ? Promise.resolve() : probeLevel()).then(async () => {
        if (runtimeEvents.signal.aborted || disposed) return;
        await warmFirst();
        if (runtimeEvents.signal.aborted || disposed) return;
        runProbe(live, config, levelRule.read(), warm.cover.read(), runtimeFrame, runtimeEvents.signal, (text) => {
          if (runtimeEvents.signal.aborted || disposed) return;
          note = text;
          render();
        });
      });
      return;
    }
    // The frame gate (src/app/frameGate.ts): the word is read once, where the page was opened.
    const gl = live.renderer.gl;
    const gate = createFrameGate<WebGLSync | null>(
      frameGateOf(window.location.href) ?? FRAME_GATE,
      FRAME_GATE_SLOW_SECONDS,
      {
        set: () => {
          const fence = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
          gl.flush();
          return fence;
        },
        // A lost context ends no fence: the gate does not hold the page for it.
      ended: (fence) => {
        if (fence === null || gl.isContextLost()) return true;
        if (gl.getSyncParameter(fence, gl.SYNC_STATUS) !== gl.SIGNALED) return false;
        if (visitor) completeVisitorFrame(liveClock!.seconds());
        return true;
      },
        drop: (fence) => gl.deleteSync(fence),
      },
      // The gate counts in the wall's seconds: the picture's own clock stands still in a hold.
      () => liveClock!.seconds(),
    );
    // The opening holds for the scene in view (src/app/hold.ts; fault 128 B). Never under `gate=off`, where every tick
    // draws, and never in autopilot, whose time is the film's.
    const hold = createOpeningHold(HOLD_MOST_BEATS * config.motion.liveBeatSeconds, () => liveClock!.seconds(), visitor || gate.read().mode === 'off' || address.mode === 'autopilot');
    /**
     * The page is not seen while it is held. A visitor's page keeps ITS TYPE in sight over the cover's ground the
     * while (kit/03-METHOD.md line 381: "the page, its type and the preloader"; SCREENS R47: the place and the
     * temperature stand in type from the first frame when data is on hand): the root stands over the cover and its
     * parts alone are seen (Frame.module.css, `[data-held]`).
     * WHAT IS READ TAKES A FINGER AND THE FOCUS. The root was made inert the while. MEASURED by the data's keeper,
     * Dec 12, 2026, 4:40 PM MT, in a browser that draws in software at 667 by 375: the type stood from 1.0 s and the
     * root was held and inert until 30.5 and 35.4 s, so a press on a row of Search or on a tab fell on the cover and
     * did nothing for half a minute. Now a control whose word is read answers (one that has not arrived in the
     * opening is inert until it is seen: src/ui/frame/opening.ts, `unseenInOpening`): the address changes, the type is the
     * new screen's (`shown` is null before the first frame), and the world's first frame is that screen's with no
     * move (src/capture/drawn.ts, `moverOfLiveFrame` on the first live frame).
     */
    let hiddenAsked = false;
    /**
     * On a visitor's page the cover stays, with the page's type over it and its bar, from the first paint until the
     * frame it leaves onto (src/app/hold.ts, `coverLeaves`): where no opening plays, the first frame shown; where one
     * plays, the second frame if the card draws at speed, and where the slow card ended the opening
     * (`createSlowOpening`) the world's own first frame after it. So it never leaves onto type alone on the opening's
     * flat colour with no world (kit/01-SUBJECT.md line 119: "the first paint holds the sea, the sky, the type and the
     * sculpture of the kind in view, behind a truthful opening and never a spinner").
     */
    let coverStays = preloaderRuns && cover !== null;
    coverLeft = () => { if (coverStays) { coverStays = false; unseen(hiddenAsked); } };
    /**
     * The cover fades (a return visit, no opening): the type stays over it and the world comes in over it under the
     * type, by the share of the cover that has gone. MEASURED Dec 12, 2026, LIVE WINDOW 1408 by 792, a return visit:
     * the root went back under the cover the instant it began to fade, so the type that had stood for 33 s was nearly
     * unseen for a frame and then came back (row 498).
     */
    let coverFades = false;
    coverFade = (left) => {
      coverFades = left !== null;
      const world = rootElement.querySelector('canvas');
      if (world) { world.style.visibility = coverFades ? 'visible' : ''; world.style.opacity = left === null ? '' : (1 - left).toFixed(4); }
      heldShare = left ?? 1;
      heldMoved = true;
      unseen(hiddenAsked);
    };
    const unseen = (asked: boolean) => {
      hiddenAsked = asked;
      const hidden = asked || coverStays || coverFades;
      const presentationChanged = scenePresented !== !hidden;
      scenePresented = !hidden;
      rootElement.style.visibility = hidden ? 'hidden' : '';
      const typed = hidden && preloaderRuns;
      if (typed !== heldTyped || presentationChanged) { heldTyped = typed; heldMoved = true; render(); }
      rootElement.toggleAttribute('data-held', typed);
      rootElement.style.position = typed ? 'relative' : '';
      rootElement.style.zIndex = typed ? '100000' : '';
    };
    const letGo = () => { pictureClock!.release(); unseen(false); levelRule.starts(liveClock!.seconds()); };
    // A tap or a key ends the opening at once (MOTION 9.3): it ends the hold too.
    const acted = () => { if (scenePresented && hold.held()) { hold.end(); letGo(); } };
    window.addEventListener('pointerdown', acted, { capture: true, signal: runtimeEvents.signal });
    window.addEventListener('keydown', acted, { capture: true, signal: runtimeEvents.signal });
    Object.assign(window.drawn as object, { frameGate: () => gate.read(), openingHold: () => ({ ...hold.read(), behindSeconds: pictureClock!.behindSeconds() }) });
    const drawOne = () => {
      if (address.mode === 'autopilot') live.drawAutopilot();
      else live.drawLive();
    };
    const openingRuns = () => ((live.drawn.info() as { opening?: unknown }).opening ?? null) !== null;
    const holdTick: HoldTick = { clock: pictureClock!, hold, draw: drawOne, lacking: () => partsLacking(live.drawn.info()), openingRuns, unseen, letGo };
    /** A card that cannot play the opening ends it (src/app/hold.ts, `createSlowOpening`). `window.drawn.openingCut()` says whether this page did. */
    const slowOpening = createSlowOpening(LIVE_FRAME_CAP_SECONDS);
    Object.assign(window.drawn as object, { openingCut: () => slowOpening.cut() });
    /** The picture's clock just before the frame shown last was drawn; null before the first. */
    let shownAt: number | null = null;
    /** The frames the level's rule has counted, of those the gate has seen ended. */
    let levelCounted = 0;
    /** For the slices behind the live page: when the tick before began, the ticks held back since the frame drawn last, and whether the second list is over. */
    let tickBefore: number | null = null, heldTicks = 0, afterOver = false, starved = 0;
    let tickQueued = false;
    let tickPaused = false;
    /** A visitor's page: the doors are due a walk before the next frame; what the last walk was written for. */
    let meetDue = false, metKey: string | null = null;
    /**
     * The doors of what the page is about to draw are walked with no frame drawn, so the picture drawn last stays in
     * sight and no program is linked, no texture filled, inside a frame the visitor sees. Then, while the cover still
     * stands and its budget lasts, the views one tap away. A list already walked is not walked again.
     */
    /** Whether the frame drawn last held every part the objects of the address at rest stand on. */
    const frameWhole = (): boolean => {
      const last = (live.drawn.info().world as { last?: { builtParts: string[]; standInParts: string[] } | null } | null)?.last;
      if (!last) return true;
      return live.restParts().every((part) => last.builtParts.includes(part) || last.standInParts.includes(part));
    };
    // THE FRAME ASKS FIRST ('card' and 'ask'; src/app/warm.ts, `programsWay`). A draw by a program the card has not
    // built holds the page's thread until it has (three reads the program's uniforms at its first use, and that read
    // waits). MEASURED Dec 28, 2026, software drawing, Denver on a clear night, the frame linking its own: every ms of
    // the 6.2 s and 2.6 s the first two frames held the page was that one read (`getProgramParameter`), 34 times; and
    // the forecast, answered meanwhile, was not taken in until the first was over (8.2 s after the place was chosen).
    // So the frame is TRIED before it is drawn (`tryFrame`): it runs as it will, and each of its draws first ASKS the
    // card for the programs of what the draw would show (`askSeen`: three's `compile`, nothing waited for). A draw
    // that needed nothing new is drawn, as ever. The first draw into a target of the page's own that asked for
    // something ends the try there (nothing later in the frame may be drawn out of order: a part draws some of its
    // pictures once and keeps them); the frame is tried again when the card says those are built, and so on until a
    // try asks for nothing. The canvas itself is never drawn to in a try, so no part-made picture is shown: its draws
    // ask and go on. Then the frame is drawn, and links nothing. Exactly the programs the frame draws by are made, and
    // the page's thread waits for none of them.
    /** What a try throws to end the frame where the card must build first. Never seen outside `tryFrame`. */
    const TRY_ENDS = new Error('the card builds first');
    let tryDue = false, tryFrom = 0, tries = 0, triesAsked = 0;
    /** The ticks of the display the tries of a frame spent with the card building, and with built programs not yet read: told in the frame's note. */
    const tryTicks = { builds: 0, reads: 0 };
    /** The same of the other tabs' doors behind the simple picture, and the ticks that met a door. */
    const tabTicks = { builds: 0, reads: 0, met: 0 };
    /** A change of view runs behind the simple picture: no frame of it is tried or drawn. */
    let movedUnseen = false;
    /**
     * THE ARRIVING VIEW'S DOORS, BEFORE ITS MOVE BEGINS (the lead's order of Dec 28, 2026: "hold the previous view
     * whole until the next is ready, then swap"; "first visit to each tab still costs 0.5 to 2 s with a dip"). A try
     * runs the frame at the time the picture stands at, which at a tap is still the view being left: it found nothing
     * to ask for, and the frames of the move then linked the arriving view's programs themselves, each holding the
     * page (MEASURED Dec 28, 2026, software drawing, 3D forced: 2 programs linked by frames on the first Map visit, 9
     * on the first Places visit, none of them asked for ahead). So in sight the arriving view's parts are met first,
     * each by its door for that view's frame at rest (`part@route`, as the second list meets the views one tap away),
     * asked of the card and waited for with the picture standing; then the frame is tried and the move begins. Parts
     * the second list met at rest answer at once. The land's slabs are left to their own read-ahead, as in the lists.
     */
    let arriving: Warm | null = null, arrivingFrom = 0, arrivingBefore = 0;
    /** A check's readout: one call of a door that held the page's thread 30 ms or more, with the part's name (100 at most). */
    let heavySlices = 0;
    const heavySlice = (where: string, slice: { part: string; said: string } | null, ms: number): void => {
      if (!visitor || slice === null || ms < 30 || heavySlices >= 100) return;
      heavySlices += 1;
      uxNote(`${where}: ${slice.part} held the page's thread ${Math.round(ms)} ms (${slice.said})`);
    };
    const ARRIVING_TICK_MS = 4;
    /** The most of the second list in a frame behind the simple picture, ms of the wall (the turn of the list, below). */
    const BEHIND_SLICES_MS = 6;
    const arrivingList = (): Warm | null => {
      const route = store.address().route;
      let parts: string[] = [];
      try { parts = live.partsOf(); } catch { return null; }
      const items = parts.filter((part) => part !== WARM_PIPELINE && registered.includes(part) && !part.endsWith('-slab')).map((part): WarmItem => ({ part: awayItem(part, route), step: 'frame' }));
      return items.length > 0 ? listOf(items) : null;
    };
    /**
     * The page a tab's tap waits for (`visitorAhead`): its view's doors, each handed that view's frame at rest, walked
     * a few ms at a time in turns of their own between the frames of the page in sight (a turn gives way to the
     * display and to the visitor's hand); while the card builds what a door asked for, the next is asked after the
     * frame that follows. Null list once every door has answered.
     */
    let ahead: { route: string; list: Warm | null; from: number; before: number; turning: boolean } | null = null;
    const aheadSlices = (): void => {
      if (ahead !== null) ahead.turning = false;
      if (!ownsRuntime() || ahead === null || ahead.list === null || tabTaps.waiting() === null || cardBuilds()) return;
      const from = wallMs();
      let slice = ahead.list.slice();
      heavySlice('the tab tapped made behind the page', slice, wallMs() - from);
      while (slice !== null && slice.said !== 'wait' && !cardBuilds() && wallMs() - from < ARRIVING_TICK_MS) { const at = wallMs(); slice = ahead.list.slice(); heavySlice('the tab tapped made behind the page', slice, wallMs() - at); }
      if (slice === null) {
        ahead.list = null;
        uxNote(`${ahead.route} made ready behind the page in sight: asked the card for ${(live.renderer.three.info.programs?.length ?? 0) - ahead.before} in ${Math.round(wallMs() - ahead.from)} ms`);
      }
      // A slice that held the page is not a slow card (as the second list's).
      if (wallMs() - from >= SLICE_COUNTS_MS) graphics?.reset();
      if (ahead.list !== null && !cardBuilds()) { ahead.turning = true; turn(aheadSlices); }
    };
    /**
     * The world's heavy numbers are made off the page's thread before the first try (src/world/prebuild.ts): the try
     * that first makes the world took the page's thread 3 s with the first page already in sight (MEASURED Dec 28,
     * 2026, dev build, this sandbox). Until they are kept the tries wait and the page goes on as it stands.
     */
    let prebuilt: 'no' | 'asked' | 'kept' = 'no';
    let prebuiltFrom = 0;
    /** Since when the tick has stood for the visitor's presses behind the simple picture; null when it does not. */
    let stoodFrom: number | null = null;
    /** The calls of the world's pipeline door made ahead of the first try (two, once a runtime). */
    let pipelineAsks = 0, pipelineWaits = 0;
    /** The waits of over 100 ms between two ticks that were noted (a check's readout; no more than 80 a runtime). */
    let longTicks = 0, tickAway = false;
    /** The ticks in a row held for programs to be read (`readBuilt`); after 600 the frame reads them itself, as before. */
    let readHeld = 0;
    /** The longest the tries wait for them: after it the world makes them itself, as before. */
    const PREBUILD_MOST_MS = 15000;
    /** The card is still building what it was asked for. */
    const cardBuilds = (): boolean => unlinked() > 0;
    /**
     * A program's first use reads its uniforms from the card, and that read waits for everything the card was handed
     * before it: behind a frame's draws on a slow card that was seconds (MEASURED Dec 28, 2026, software drawing: 1.9 s
     * for one read, the program built long before). So each program is read once here, when the card has just said it
     * is at rest.
     */
    const read = new WeakSet<object>();
    /**
     * True: every program is read. Each read is a question the page's thread waits on the card for (MEASURED Dec 28,
     * 2026, software drawing, 820 by 1180 at 2: 22 to 35 ms of each of a dozen 50 to 98 ms tasks, read and try in one
     * tick), so a tick reads for `ARRIVING_TICK_MS` and no longer, and the frame is tried in a tick after the last.
     */
    /** Out of sight a call reads for this long, ms: the programs the doors asked for several at a time are read together once the card is at rest. */
    const UNSEEN_READ_MS = 12;
    const unreadAny = (): boolean => (three.info.programs ?? []).some((program) => !read.has(program));
    const readBuilt = (): boolean => {
      // NOT WHILE A FRAME IS WITH THE CARD: the read waits for all of that frame's draws. MEASURED Dec 28, 2026 (software
      // drawing, 820 by 1180, 3D in sight, the Now tab tapped): "stars-star@now held the page's thread 2144 ms (wait)"
      // with one frame in flight, all of it in `getProgramParameter`. The tick holds the next frame until the card is
      // free and the programs are read (below), so the wait is the picture's, standing, and the page goes on.
      // NOR WHILE THE CARD IS AT ANYTHING ELSE: a door's own draw into a target is no frame of the gate's, and the read
      // waited for that as well (MEASURED the same day, the rule above in: "partly-cloudy-night-crescent@now held the
      // page's thread 654 ms (wait)"). A fence is set behind all the card was handed, and the programs are read once it
      // has ended, with nothing handed over meanwhile (the tick holds its frame, a door says 'wait').
      const card = live.renderer.gl;
      const drop = (): void => { if (readFence !== null) { try { card.deleteSync(readFence); } catch { /* A lost context holds no fence. */ } readFence = null; } };
      if (!unreadAny()) { drop(); return true; }
      if (gate.read().inFlight > 0) { drop(); return false; }
      if (!card.isContextLost()) {
        try {
          // A fence set before the card was handed anything more says nothing of that: a new one is set behind it.
          if (readFence !== null && readFenceAt !== cardHanded) drop();
          if (readFence === null) { readFence = card.fenceSync(card.SYNC_GPU_COMMANDS_COMPLETE, 0); readFenceAt = cardHanded; card.flush(); if (readFence !== null) return false; }
          else if (card.getSyncParameter(readFence, card.SYNC_STATUS) !== card.SIGNALED) return false;
          drop();
        } catch { readFence = null; /* No fence: read as before. */ }
      }
      const from = wallMs();
      let building = false;
      for (const program of three.info.programs ?? []) {
        if (read.has(program)) continue;
        // P13b: no program is read before the card says it is built (COMPLETION_STATUS, `isReady`): the read would wait for its link.
        if (!(program as unknown as { isReady(): boolean }).isReady()) { building = true; continue; }
        if (wallMs() - from >= (visitorFrameReady ? ARRIVING_TICK_MS : UNSEEN_READ_MS)) return false;
        read.add(program);
        try { const one = program as unknown as { getUniforms(): unknown; getAttributes(): unknown }; one.getUniforms(); one.getAttributes(); } catch { /* A program that did not link says so at its first draw. */ }
      }
      return !building && wallMs() - from < ARRIVING_TICK_MS;
    };
    /** One try of the frame in hand. True: it asked the card for nothing, so the frame can be drawn. */
    const tryFrame = (draw: () => void = drawOne, who: string | null = null): boolean => {
      const render = three.render, clear = three.clear, into = three.getRenderTarget();
      const count = (): number => three.info.programs?.length ?? 0;
      /** A program the card was asked for and has not said is built: a draw by it would hold the page for the card. */
      const waits = (worn: Set<Material>): boolean => {
        for (const material of worn) for (const program of programsOf(material)) if ((fenced && program.id > builtUpTo && !frameBuilt.has(program.id)) || !program.isReady()) return true;
        return false;
      };
      if (fenced) {
        // A program made with no fence set after it (not by a try's asking, nor by a frame drawn) is waited for by a
        // fence of its own: with none standing, no word of it would ever come, and the try waited out the walk's
        // whole time (MEASURED Dec 28, 2026, software drawing, Map then Now: "the card was waited for 3068 ms (0 left)"
        // twice, the picture standing still mid-move with its readings out).
        if (fencesLeft() === 0 && (three.info.programs ?? []).some((one) => one.id > builtUpTo && !frameBuilt.has(one.id))) setFence();
      }
      let asked = 0, whole = true;
      three.render = (scene: Object3D, camera: Camera): void => {
        const before = count();
        const worn = askSeen(scene, camera);
        const now = count() - before;
        asked += now;
        if (now === 0 && !waits(worn)) {
          // Nothing of this draw is new or waited for: into a target of the page's own it is drawn, as ever. The canvas is never drawn to in a try.
          if (three.getRenderTarget() !== null) render.call(three, scene, camera);
          return;
        }
        // ALL OF A FRAME'S MISSING PROGRAMS AT ONCE (P13b; root's order of Dec 30, 2026, 1:55 PM MT). The try no longer
        // ends at the first draw into a target that asked: it goes on to the end of the frame, every draw asking the card
        // for what it shows, so the card builds them side by side. A draw that asked, or wears a program the card has not
        // said is built, is not drawn; the others are, as before (the canvas never). MEASURED Dec 30, 2026 (a rented Tesla
        // T4 with nothing kept by the driver, the visitor's page, Denver to Thunderstorm, the page before this): 8 programs
        // in 7 tries and 16.8 to 17.5 s of standing picture; four of a body's vapour asked at once and polled were built
        // in 7.2 s, where one at a time took 11.4 s.
        whole = false;
      };
      three.clear = (color?: boolean, depth?: boolean, stencil?: boolean): void => { if (three.getRenderTarget() !== null) clear.call(three, color, depth, stencil); };
      try { draw(); } catch (error) { if (error !== TRY_ENDS) throw error; } finally { three.render = render; three.clear = clear; three.setRenderTarget(into); }
      if (asked > 0 && fenced) { setFence(); fenceRead(); }
      tellAskedBy(who ?? `try ${tries + 1}`);
      if (who === null) triesAsked += asked;
      return whole;
    };
    /**
     * THE CHANGES OF VIEW ARE TRIED BEHIND THE SIMPLE PICTURE TOO (the lead's run of Dec 28, 2026, 11:04 PM MST, a
     * rented Tesla T4: programs "still built in sight during the walk", 29 to 48 on a phone, 30 to 75 on a desktop,
     * and one task of 11.5 s at the sixth of six quick taps). A try asks for the frame at the tap and the doors for
     * the arriving view at rest; what a body wears BETWEEN the two (forming, leaving, half lit) is another program,
     * first met by a frame of the move, which links it on the page's thread with the picture in sight. MEASURED
     * Dec 28, 2026 (software drawing, 390 by 844 at 3, the default link): 47 to 50 programs at the change of
     * pictures, 22 to 25 more made in sight by Forecast, Map, Places, Now, Map, Now.
     * So, once the other tabs are made and before the pictures change places: frames of each change of view between
     * two tabs, at `MOVE_SHARES` of its time (past 1: the arrived page at rest, just after), are handed to the world as a try is (`Runtime.rehearse`): the card is
     * asked for what each would draw, nothing is drawn to the canvas, and no frame of the page's own is drawn between
     * them (nobody sees the canvas). One a tick; the card is waited for after each asking, as after a try's.
     */
    const MOVE_SHARES: readonly number[] = [0.04, 0.12, 0.2, 0.28, 0.36, 0.44, 0.5, 0.56, 0.64, 0.72, 0.8, 0.88, 0.96, 1.01, 1.25];
    /** A frame of a move is tried this often at the most (each try can end at a target of the page's own). */
    const MOVE_MOST_TRIES = 6;
    /** The most of them in a tick, ms of the wall: the next frame is not begun after it. */
    const MOVES_TICK_MS = 10;
    /**
     * A FRAME IN SIGHT THAT MEETS A MATERIAL NEVER ASKED FOR IS NOT DRAWN: IT IS TRIED. The changes of view are tried
     * once, behind the simple picture, for the level, the weather and the hours in hand then (`movesDue`). What a
     * frame of a move wears after any of those changed was first met by that frame, which linked it on the page's
     * thread with the picture in sight. MEASURED Dec 29, 2026 (software drawing, 390 by 844 at 3, a walk of the tabs):
     * "level to high" after 33 to 54 s, and at the next coming of the Forecast "frame 1 drawn in 32 ms, programs 52
     * to 53", the sea's image of a solid glass body that the level before did not draw; 2 of 2 walks with a change of
     * level, and none of 14 taps before it. The same on the page published before (round 28).
     * So each draw of a frame in sight is looked at first (`neverAsked`: a walk of what it would show, one look in the
     * card's own table for each; no word is written and no key made). Where one wears a material with no program, the
     * card is asked for what the draw shows (`askSeen`); where that made a program, the
     * frame ends there as a try does (`TRY_ENDS`: into a target of the page's own; the canvas is drawn as ever), the
     * picture drawn last stands, and the frame is tried from the next tick (`tryDue`): the card links off the page's
     * thread, and the frame is drawn when nothing is waited for. The frame after a try is not looked at, so a
     * material the try could not ask for is linked by its frame, as before, and nothing is tried twice over.
     * MEASURED with it (the same walk, the level changed with the Now in sight, then the Forecast): the program came
     * by the card ("try 1"), no frame in sight made one (55 to 56 by the try), the picture stood 107 ms between two
     * ticks with no task of 50 ms or more on the page's thread, and a change of view drew 106 to 115 frames in 2 s as
     * before it. What the wait is on a visitor's own machine: UNKNOWN.
     */
    const neverAsked = (scene: Object3D, camera: Camera): Material | null => {
      let found: Material | null = null;
      const walk = (one: Object3D): void => {
        if (found !== null || !one.visible) return;
        const mesh = one as Mesh & { isPoints?: boolean; isLine?: boolean; isSprite?: boolean };
        const material = mesh.material;
        if (material && (mesh.isMesh || mesh.isPoints || mesh.isLine || mesh.isSprite) && one.layers.test(camera.layers)) {
          for (const each of Array.isArray(material) ? material : [material]) {
            // P13b: a program asked for and not yet built (`isReady`) is met as one never asked for: a draw by it would wait for its link.
            const held = three.properties.get(each) as { currentProgram?: { isReady(): boolean } };
            if (each.visible && (held.currentProgram === undefined || !held.currentProgram.isReady())) { found = each; return; }
          }
        }
        for (const child of one.children) walk(child);
      };
      walk(scene);
      return found;
    };
    /** The frames in sight that ended so, for the notes; and whether the tick's frame comes from a try (it is not looked at). */
    let metUnasked = 0;
    /** Draws the frame in hand. False: a draw of it wore a material never asked for; nothing reached the canvas, and the frame is to be tried. */
    const drawLooked = (): boolean => {
      const render = three.render, into = three.getRenderTarget();
      let met: Material | null = null;
      three.render = (scene: Object3D, camera: Camera): void => {
        if (three.getRenderTarget() !== null) {
          const fresh = neverAsked(scene, camera);
          if (fresh !== null) {
            // A material made anew is most often another dress of a text the card has (a body part-way in a move, the
            // mark's swell): the card's own key says so, and the draw goes on. MEASURED Dec 29, 2026 (software drawing):
            // ended at every material without a program, a change of view drew 63 frames in 2 s where it drew 109.
            const before = three.info.programs?.length ?? 0;
            const worn = askSeen(scene, camera);
            if ((three.info.programs?.length ?? 0) > before) { met = fresh; throw TRY_ENDS; }
            // P13b: nor is a draw drawn that wears a program the card has not said is built: it would wait for the link.
            if ([...worn].some((material) => programsOf(material).some((program) => !program.isReady()))) { met = fresh; throw TRY_ENDS; }
          }
        }
        render.call(three, scene, camera);
      };
      try { drawOne(); return true; } catch (error) {
        if (error !== TRY_ENDS) throw error;
        three.setRenderTarget(into);
        metUnasked += 1;
        if (metUnasked <= 12) uxNote(`a frame in sight met a material never asked for (${(met as Material | null)?.name || 'no name'}): the card is asked, the picture stands`);
        return false;
      } finally { three.render = render; }
    };
    /**
     * THE MOVE PLAYS WHOLE FROM ITS START (P13a; root's order of Dec 30, 2026, 1:55 PM MT). A visitor's moves run by the
     * wall's clock (src/motion/visitor.ts), so a change of weather begun by a try ran on while its picture stood for the
     * card. MEASURED Dec 30, 2026 (a rented Tesla T4 with nothing kept by the driver, the visitor's page, Denver to
     * Thunderstorm, the page before this): the picture stood 16.8 s and the storm came at rest, without its move. So a
     * change of weather or place in sight (`weatherMove`) is timed by a clock of its own (`moveClock`), held at the
     * instant its move began while its frame is tried; and the frames of that move at `MOVE_SHARES` of it are tried too
     * (`legRun`): a sweep asks the card for all they wear, side by side with what the frame asked (off the page; with
     * fences, one frame at a time), the card is waited for, and the frames that asked are tried again. Only then does
     * the clock go on, from the move's start. A change of view keeps the wall's clock, as before.
     */
    let moveHeld = false, moveHeldFrom = 0;
    /** The running move's frames: those left in this sweep, those to try again once the card is at rest, the sweeps made. */
    let legRun: { key: string; left: number[]; again: number[]; sweeps: number; waits: boolean; asked: number; from: number } | null = null;
    /** The moves whose frames were tried: their two ends, the level and the size. */
    const legsTried = new Set<string>();
    /** A change of weather or of place: the moves `holdMove` holds. */
    const weatherMove = (): boolean => { const name = live.moveNow()?.move.name; return name === 'kind-to-kind' || name === 'place-to-place'; };
    const holdMove = (at: number): void => {
      if (moveHeld || moveClock === null || !quickMoves) return;
      moveClock.hold(at);
      moveHeld = true; moveHeldFrom = wallMs();
    };
    const releaseMove = (why: string): void => {
      legRun = null;
      if (!moveHeld) return;
      moveClock?.release();
      moveHeld = false;
      uxNote(`the move's clock held ${Math.round(wallMs() - moveHeldFrom)} ms (${why})`);
    };
    /** The running move's frames are owed a sweep, once a move. */
    const legStart = (): void => {
      const now = live.moveNow();
      if (legRun !== null || !moveHeld || now === null || !weatherMove()) return;
      const key = `${JSON.stringify(now.from)}>${JSON.stringify(now.to)}|${now.move.name}|${graphics?.mode() ?? ''}|${frameWidth()}x${frameHeight()}`;
      if (legsTried.has(key)) return;
      const left = MOVE_SHARES.filter((one) => one > now.state.share && one <= 1.01);
      if (left.length === 0) { legsTried.add(key); return; }
      legRun = { key, left, again: [], sweeps: 1, waits: false, asked: 0, from: wallMs() };
    };
    /** A few ms of the sweep, each frame tried as the frame is; off the page the card is not waited for between them. */
    const legTries = (): void => {
      const run = legRun!;
      const from = wallMs();
      while (run.left.length > 0 && wallMs() - from < MOVES_TICK_MS) {
        const share = run.left.shift()!, before = three.info.programs?.length ?? 0;
        let whole = true;
        try { whole = tryFrame(() => { live.rehearseMove(share); }, `the move at ${share}`); } catch { whole = true; }
        run.asked += (three.info.programs?.length ?? 0) - before;
        if (!whole) { run.again.push(share); if (!offPage) break; }
      }
      if (run.left.length > 0 && (offPage || run.again.length === 0)) return;
      if (run.again.length > 0 && run.sweeps < MOVE_MOST_TRIES) {
        if (run.left.length === 0) run.sweeps += 1;
        run.left = [...run.again, ...run.left]; run.again = []; run.waits = true;
        return;
      }
      legsTried.add(run.key);
      legRun = null;
      uxNote(`the move's frames tried before it plays: the card asked for ${run.asked} in ${Math.round(wallMs() - run.from)} ms, ${run.sweeps} sweeps`);
    };
    /** The frames to try, the one in hand, and what they are for (the address less its screen, the level, the size); null before the list is written. */
    let moves: { list: (readonly [Address['route'], Address['route'], number])[]; at: number; tries: number; asked: number; from: number; key: string } | null = null;
    /** The moves tried whole on this page: `key from>to@share`. */
    const movesTried = new Set<string>();
    const movesKey = (): string => `${JSON.stringify({ ...store.address(), route: null })}|${graphics?.mode() ?? ''}|${frameWidth()}x${frameHeight()}`;
    /** True: the other tabs' doors (the second list) are still to be met behind the simple picture, the start probe over, with no frame drawn between them. */
    const tabsDue = (): boolean => visitor && fenced && asksFirst && behindSimple() && probeOver && !afterOver && !tabsMade && !steady.walking;
    /** True: the changes of view are still to be tried before the pictures change places. Writes the list at its first call for a page. */
    const movesDue = (): boolean => {
      if (!visitor || !fenced || !asksFirst || !behindSimple() || !afterOver || tabsMade) return false;
      const key = movesKey();
      if (moves === null || moves.key !== key) {
        // Every tab's page in the bar's order from the one in sight; the moves from the page in sight first.
        const here = store.address().route as Address['route'], pages: Address['route'][] = [here];
        for (let at = 0; at < 3; at += 1) pages.push(nextTabPage(pages[pages.length - 1]) as Address['route']);
        const list: (readonly [Address['route'], Address['route'], number])[] = [];
        for (const from of pages) for (const to of pages) if (from !== to) for (const share of MOVE_SHARES) if (!movesTried.has(`${key} ${from}>${to}@${share}`)) list.push([from, to, share]);
        moves = { list, at: 0, tries: 0, asked: 0, from: wallMs(), key };
      }
      return moves.at < moves.list.length;
    };
    /** One frame of the list is tried; the card builds what it asked for before the next. True: it was whole (nothing asked, nothing waited for). */
    const tryMove = (): boolean => {
      const run = moves!, [from, to, share] = run.list[run.at];
      const began = wallMs(), before = three.info.programs?.length ?? 0;
      let whole = true;
      // A frame that cannot be staged is left: the move makes its own, as before.
      try { whole = tryFrame(() => { live.rehearse(from, to, share); }, `move ${from}>${to}`); } catch { whole = true; }
      run.asked += (three.info.programs?.length ?? 0) - before;
      run.tries += 1;
      const asked = (three.info.programs?.length ?? 0) - before;
      if (asked > 0) uxNote(`a change of view tried behind the simple picture: ${from}>${to}@${share} asked the card for ${asked}`);
      if (whole || run.tries >= MOVE_MOST_TRIES) { movesTried.add(`${run.key} ${from}>${to}@${share}`); run.at += 1; run.tries = 0; }
      heavySlice('a change of view tried behind the simple picture', { part: `${from}>${to}@${share}`, said: whole ? 'whole' : 'asked' }, wallMs() - began);
      if (run.at >= run.list.length) {
        uxNote(`every change of view tried behind the simple picture: ${run.list.length} frames, the card asked for ${run.asked}, ${Math.round(wallMs() - run.from)} ms (${three.info.programs?.length ?? 0} programs)`);
        // The frames held meanwhile are not a slow card.
        steadyAnew();
        graphics?.reset();
        if (judgedFrom !== null) judgedFrom = wallMs();
      }
      return whole;
    };
    /**
     * AFTER A CHANGE OF LEVEL IN SIGHT, THE CHANGES OF VIEW FROM THE PAGE IN SIGHT ARE TRIED AGAIN, AT REST. The moves
     * are tried once behind the simple picture, for the level in hand then (`movesDue`); the doors of the other tabs are
     * met again at rest for a new level (`meetArriving`, the second list), and what a body wears between two views, or
     * in the sea's image, is not a door's: it was first met by a frame of the next change of view, which stood while
     * the card made it (`drawLooked`). MEASURED Dec 29, 2026 (software drawing, 390 by 844 at 3, the page published
     * as round 33): "level to high" with the Now in sight, then the Forecast, 3 of 3 visits: "a frame in sight met a
     * material never asked for (dress-glass-solid-full): the card is asked, the picture stands", 390 ms into the
     * move, 60 to 61 programs; with the level changed on the Forecast itself, none. STATED by the lead the same day (a
     * rented Tesla T4): the display stood 450 and 517 ms in the first Forecast tap of two visits.
     * So with the canvas in sight, the page at rest, no finger on it and the second list over: the frames of each move
     * from the page in sight to another tab, at `MOVE_SHARES`, are tried as behind the simple picture (`rehearse`:
     * nothing is drawn to the canvas, and all a frame leaves is put back), ONE A TICK, ahead of the page's own frame,
     * which is drawn in the same tick as ever. The card makes what a try asked for off the page's thread while the
     * picture stands at rest, not mid-move. A tap ends it; it begins again from the page arrived at. The level a visit
     * came in sight at is not tried again. The ticks it runs in are not the card's rate (`recount`).
     * ONCE A CHANGE OF LEVEL, FROM ONE PAGE, not from every page come to after it. MEASURED the same day (the same
     * build, tried from all four pages, 181 and 226 frames): a try took 7.0 and 7.3 ms of the page's thread, the tick
     * with it 10.8 and 11.5 ms (15 and 18 of them over 16.7 ms, 0 and 3 over 33, the worst 88), and of the 180 frames
     * at "high" one asked the card for anything: now>tonight@0.56, the program above. The 45 from the page of the
     * change hold it and every other tab's arrival; what the other pages' leaving bodies wear mid-move is left to
     * the look (`drawLooked`), as before. With it, 3 of 3 visits (a phone twice, one tapped 0.3 s after the change;
     * a tablet): "the card asked for 1" at rest 0.3 s after the level changed, and the first Forecast tap linked
     * nothing (no "met a material never asked for"); a desktop that began at "low" was asked for 1 the same way at
     * its step to "medium". A level come back to is not tried twice.
     * What the card's wait is at rest on a visitor's own machine: UNKNOWN.
     */
    const SIGHT_MOVES_STILL_MS = 600;
    let sightLevel: string | null = null, sightOwed = false, sightTick = false;
    /** The moves tried in sight (`level from>to@share`), and the levels whose list is over (the one the canvas came in sight at among them). */
    const sightTried = new Set<string>(), sightLevels = new Set<string>();
    let sightMoves: { list: (readonly [Address['route'], Address['route'], number])[]; at: number; tries: number; asked: number; from: number; level: string; here: Address['route'] } | null = null;
    const sightMovesDue = (): boolean => {
      if (!visitor || !fenced || !asksFirst || !visitorFrameReady || !graphics) return false;
      const level = graphics.mode();
      if (level === 'light') return false;
      // The level the canvas came in sight at: its moves were tried behind the simple picture.
      if (sightLevel === null) { sightLevel = level; sightLevels.add(level); return false; }
      // A level come back to, its moves tried already, owes nothing.
      if (level !== sightLevel) { sightLevel = level; sightOwed = !sightLevels.has(level); }
      if (!sightOwed) return false;
      const here = store.address().route as Address['route'];
      if (sightMoves === null || sightMoves.level !== level || sightMoves.here !== here) {
        const pages: Address['route'][] = [here];
        for (let at = 0; at < 3; at += 1) pages.push(nextTabPage(pages[pages.length - 1]) as Address['route']);
        const list: (readonly [Address['route'], Address['route'], number])[] = [];
        for (const to of pages) if (to !== here) for (const share of MOVE_SHARES) if (!sightTried.has(`${level} ${here}>${to}@${share}`)) list.push([here, to, share]);
        sightMoves = { list, at: 0, tries: 0, asked: 0, from: wallMs(), level, here };
      }
      return sightMoves.at < sightMoves.list.length;
    };
    const trySightMove = (): void => {
      const run = sightMoves!, [from, to, share] = run.list[run.at];
      const began = wallMs(), before = three.info.programs?.length ?? 0;
      let whole = true;
      try { whole = tryFrame(() => { live.rehearse(from, to, share); }, `move ${from}>${to}`); } catch { whole = true; }
      const asked = (three.info.programs?.length ?? 0) - before;
      run.asked += asked;
      run.tries += 1;
      sightTick = true;
      if (asked > 0) uxNote(`a change of view tried behind the page in sight: ${from}>${to}@${share} asked the card for ${asked}`);
      if (whole || run.tries >= MOVE_MOST_TRIES) { sightTried.add(`${run.level} ${from}>${to}@${share}`); run.at += 1; run.tries = 0; }
      heavySlice('a change of view tried behind the page in sight', { part: `${from}>${to}@${share}`, said: whole ? 'whole' : 'asked' }, wallMs() - began);
      if (run.at >= run.list.length) {
        // Once a change of level, from the page it ended on (see above): the moves from the other pages are left to their own frames.
        sightOwed = false;
        sightLevels.add(run.level);
        uxNote(`the changes of view from ${run.here} tried behind the page in sight (${run.level}): ${run.list.length} frames, the card asked for ${run.asked}, ${Math.round(wallMs() - run.from)} ms (${three.info.programs?.length ?? 0} programs)`);
      }
    };
    /**
     * THE WEATHER'S MOVES, WARMED BEHIND THE PAGE IN SIGHT (P13c; root's order of Dec 30, 2026, 1:55 PM MT). What a body
     * wears part-way through a change of weather is met by no door and no change of view: MEASURED Dec 30, 2026 (a
     * rented Tesla T4 with nothing kept by the driver, the visitor's page, Denver to Thunderstorm): four of a body's
     * vapour, 15.8 s of the page's thread in R37, 16.8 to 17.5 s of standing picture in P12. So where the card builds
     * off the page (KHR_parallel_shader_compile, `offPage`; without it nothing here runs), once the cover has handed over,
     * the second list is over and the page is at rest with no finger on it, the frames of the change from the page in
     * sight to each other weather (`WARM_KINDS`, at `MOVE_SHARES` up to the arrived page) are tried as a change of view
     * is in sight (`trySightMove`): ONE A TICK, ahead of the page's own frame, nothing drawn to the canvas, the card
     * polled (COMPLETION_STATUS) and not waited for, and no try while it builds. A tap ends it; it goes on from the page
     * arrived at. Not met here: what a change of SIZE wears (another layout's targets and lists).
     */
    const WARM_KINDS: readonly string[] = ['sunny', 'partly_cloudy', 'cloudy', 'rain', 'showers', 'rainbow', 'heavy_rain', 'thunderstorm', 'snow', 'blizzard', 'ice', 'fog', 'haze', 'smoke', 'dust', 'windy', 'hot', 'cold', 'clear_night', 'stars', 'full_moon', 'northern_lights', 'partly_cloudy_night'];
    const kindsTried = new Set<string>();
    let kindsRun: { list: (readonly [string, number])[]; at: number; tries: number; asked: number; from: number; key: string; notes: number } | null = null;
    const kindsKey = (): string => `${JSON.stringify(store.address())}|${graphics?.mode() ?? ''}|${frameWidth()}x${frameHeight()}`;
    /** True: frames of a change of weather from the page in sight are still to be tried. Writes the list for a page at its first call. */
    const kindsDue = (): boolean => {
      if (!visitor || !fenced || !asksFirst || !offPage || !quickMoves || !visitorFrameReady || !afterOver || !graphics || graphics.mode() === 'light') return false;
      const key = kindsKey();
      if (kindsRun === null || kindsRun.key !== key) {
        const here = store.address().kind;
        const list: (readonly [string, number])[] = [];
        for (const kind of WARM_KINDS) if (kind !== here) for (const share of MOVE_SHARES) if (share <= 1.01 && !kindsTried.has(`${key} ${kind}@${share}`)) list.push([kind, share]);
        kindsRun = { list, at: 0, tries: 0, asked: 0, from: wallMs(), key, notes: 0 };
      }
      return kindsRun.at < kindsRun.list.length;
    };
    const tryKindMove = (): void => {
      const run = kindsRun!, [kind, share] = run.list[run.at]!;
      const began = wallMs(), before = three.info.programs?.length ?? 0;
      let whole = true;
      try { whole = tryFrame(() => { live.rehearseKind(kind, share); }, `weather ${kind}`); } catch { whole = true; }
      const asked = (three.info.programs?.length ?? 0) - before;
      run.asked += asked;
      run.tries += 1;
      sightTick = true;
      if (whole || run.tries >= MOVE_MOST_TRIES) {
        kindsTried.add(`${run.key} ${kind}@${share}`); run.at += 1; run.tries = 0;
        const next = run.list[run.at];
        if (next === undefined || next[0] !== kind) uxNote(`weather warmed behind the page in sight: ${kind} (${Math.round(wallMs() - run.from)} ms, the card asked for ${run.asked} so far, ${three.info.programs?.length ?? 0} programs)`);
      }
      heavySlice('a change of weather tried behind the page in sight', { part: `${kind}@${share}`, said: whole ? 'whole' : 'asked' }, wallMs() - began);
      if (run.at >= run.list.length) uxNote(`the weather's moves from the page in sight warmed behind it: ${run.list.length} frames, the card asked for ${run.asked}, ${Math.round(wallMs() - run.from)} ms`);
    };
    /**
     * THE MAP'S LAND IS MADE BEHIND THE SIMPLE PICTURE TOO. A tab one tap away is made there by asking the card for
     * its programs (`visitorWarmPlans`, 'ask'), and a slab one tap away was met for what needs no file alone
     * (`'empty'`): the land's body, its lighter bodies, its pictures and its buffers were made by the Map's first
     * frames, in sight. MEASURED Dec 29, 2026 (software drawing, 390 by 844 at 3, the land's files in): the first move
     * to the Map handed the card 20.2 MB of pictures in 6 calls and 21.4 MB of buffers, and two of its frames took
     * 50 and 58 ms of the page's thread; with the land made here, 0.9 MB in 4 calls and 15.3 MB, no frame of 50 ms
     * (the worst 46), for 346 calls of the door and 759 ms of work in 1108 ms before the pictures change places (the
     * longest call 18 ms). The longest wait of the display in that move is not the land's and did not change. So once
     * the tabs are made and the moves tried, and before the pictures change places, the slab's whole door is met for the view
     * it stands in (the world's seam, `PartDrawer.warmBuffers`, no step named: the land's own order, a counted piece a
     * call), a few ms of it a tick and only while the card is at rest and read. It is never waited for: files that are
     * not in (`'wait'`) leave the land to the Map's own frames as before, and so does `LAND_BEHIND_MOST_MS`.
     */
    const LAND_BEHIND_MOST_MS = 6000;
    let landOver = false, landOf: { key: string | null; item: string | null } = { key: null, item: null };
    let landRun: { from: number; calls: number; work: number; longest: number; before: number } | null = null;
    /** The slab of a view one tap away, as the second list names it (`part@route`); null where none is, or the page in sight draws it. */
    const landItem = (): string | null => {
      if (landOf.key !== metKey) landRun = null; // another page in sight: the count begins again with it
      if (landOf.key !== metKey || metKey === null) {
        const here = new Set(live.partsOf());
        landOf = { key: metKey, item: awayParts().find((listed) => { const { part, route } = awayOf(listed); return route !== null && part.endsWith('-slab') && !here.has(part); }) ?? null };
      }
      return landOf.item;
    };
    /**
     * `?land=3d` (R37): THE MAP'S OWN SLAB IN SIGHT BEHIND THE SIMPLE PICTURE. Its frames show the land's small first
     * body until the country's own is built, a few slices a frame, so a page on the Map when the pictures changed places
     * would show the first body and the country's own after it. Under the word it is met by its whole door here, as the
     * slab one tap away is, while the land in the frame drawn last is the first body (`landFirstInFrame`); and the 3D
     * picture does not take the simple one's place while it is (`completeVisitorFrame`). The default and `land=slab`:
     * none (their Map lays the page's own flat map over the slab or draws none).
     */
    let landHereOver = false;
    const landHere = (): string | null => (mapLand3d && !landHereOver && store.address().route === 'map' && landFirstInFrame(infoOf(live)) ? awayItem(LAND_PART, 'map') : null);
    /** True: the slab one tap away, or under `?land=3d` the Map's own in sight, is still to be made before the pictures change places. */
    const landDue = (): boolean => visitor && fenced && asksFirst && behindSimple() && afterOver && !movesDue() && ((!tabsMade && !landOver && landItem() !== null) || landHere() !== null);
    /** A few ms of the slab's door; ends the making where the door says done, waits for its files, or the time is over. */
    const landStep = (): void => {
      const here = landHere();
      const item = here ?? landItem();
      if (item === null) return;
      const from = wallMs();
      landRun ??= { from, calls: 0, work: 0, longest: 0, before: three.info.programs?.length ?? 0 };
      let said: WarmAnswer = 'more';
      while (said === 'more' && wallMs() - from < MOVES_TICK_MS) {
        const at = wallMs();
        cardHanded += 1;
        try { said = askingDoor(item); } catch { said = 'done'; }
        const took = wallMs() - at;
        landRun.calls += 1; landRun.work += took; landRun.longest = Math.max(landRun.longest, took);
        if (cardBuilds()) break;
      }
      const over = wallMs() - landRun.from >= LAND_BEHIND_MOST_MS;
      if (said === 'more' && !over) return;
      if (here !== null) landHereOver = true; else landOver = true;
      const programs = three.info.programs?.length ?? 0;
      uxNote(`the Map's land ${said === 'done' ? 'made' : said === 'wait' ? 'left to the Map, its files are not in,' : 'not all made'} behind the simple picture: ${landRun.calls} calls of its door, ${Math.round(landRun.work)} ms of work in ${Math.round(wallMs() - landRun.from)} ms, the longest ${Math.round(landRun.longest)} ms (programs ${landRun.before} to ${programs})`);
      landRun = null;
      steadyAnew(); graphics?.reset(); if (judgedFrom !== null) judgedFrom = wallMs();
    };
    const meetArriving = (): void => {
      const key = `${live.partsOf().join(' ')}|${graphics?.mode() ?? ''}|${frameWidth()}x${frameHeight()}`;
      if (key === metKey) return;
      metKey = key;
      writeWarm();
      afterOver = false;
      if (!visitorFrameReady) { tabsMade = false; tabsFrom = null; tabTicks.builds = tabTicks.reads = tabTicks.met = 0; }
      if (asksFirst) {
        tryDue = true; tryFrom = wallMs(); tries = 0; triesAsked = 0; tryTicks.builds = tryTicks.reads = 0;
        legRun = null;
        arriving = fenced && visitorFrameReady ? arrivingList() : null;
        arrivingFrom = wallMs(); arrivingBefore = live.renderer.three.info.programs?.length ?? 0;
        if (!visitorFrameReady && !drawnSmall) { drawnSmall = true; resizeDue = true; }
      }
      if (direct) {
        // THE FRAME MAKES WHAT IT DRAWS: no door before it, so it links the programs of this view and weather alone
        // (MEASURED Dec 28, 2026, software drawing, Denver sunny: 34 programs, where the doors made 69 and the frame
        // ten more). What else a part can ever wear is made behind the page at rest (the second list).
        uxNote(`${asksFirst ? 'frame asks for its own' : 'frame makes its own'} (${live.renderer.three.info.programs?.length ?? 0} programs): ${live.partsOf().join(' ')}`);
        steady.walking = false;
        steadyAnew();
        return;
      }
      steady.walking = true;
      uxNote(`walk begins (${live.renderer.three.info.programs?.length ?? 0} programs): ${warm.cover.read().listed.join(' ')}`);
      const ended = (): void => {
        if (!ownsRuntime()) return;
        uxNote(`walk over, ${live.renderer.three.info.programs?.length ?? 0} programs (${warm.cover.read().done}/${warm.cover.read().listed.length} arriving, ${warm.after.read().done}/${warm.after.read().listed.length} soon)`);
        steady.walking = false;
        steadyAnew();
        graphics?.reset();
        // What changed while the doors were walked is met before the next frame.
        if (meetDue) queueTick();
      };
      const began = wallMs(), most = walkMost() * 1000;
      /** The walk asked the card for its programs: the picture is held until the card has built them, or the walk's time is up. */
      const linked = (): Promise<void> => new Promise((resolve) => {
        if (!kicks) return resolve();
        walking = true;
        const look = (): void => {
          if (!ownsRuntime()) return resolve();
          const left = unlinked();
          if (left === 0 || wallMs() - began >= most) { uxNote(`card built its programs (${left} left of ${three.info.programs?.length ?? 0})`); walking = false; return resolve(); }
          runtimeFrame(look);
        };
        look();
      });
      void warmUp().then(linked).then(() => {
        if (!ownsRuntime() || !covering) return ended();
        // Behind the cover: the views one tap away, a slice a turn, until the budget is spent.
        walking = true;
        const from = covering.from;
        const one = (): void => {
          if (!ownsRuntime()) return;
          if (afterOver || meetDue || !covering || wallMs() - from >= SOON_BUDGET_MS) { walking = false; return ended(); }
          const slice = warm.after.slice();
          if (slice === null) { afterOver = true; walking = false; return ended(); }
          (slice.said === 'wait' ? painted : turn)(one);
        };
        turn(one);
      });
    };
    // A CHECK'S READOUT OF THE PICTURE IN SIGHT (the lead's run of Dec 28, 2026, 9:16 PM MST, a rented Tesla T4: a
    // desktop at rest in 3D drew 30 frames a second at the high level and at the low one alike, with 24 tasks of
    // over 50 ms in 6 s). For every 2 s the canvas is in sight, one note: the ticks of the display and how many came
    // late, the frames drawn, what a tick and a draw took of the page's thread, the ticks the gate held back and what
    // the card took for a frame. It says which of the two, the page's thread or the card, bounds the rate. Nothing seen.
    const rest = { from: -1, ticks: 0, late: 0, gap: 0, tickMs: 0, tickWorst: 0, over: 0, drawn: 0, drawMs: 0, drawWorst: 0, held: 0, busy: 0, notes: 0 };
    // The browser's own count of tasks of 50 ms or more on the page's thread, where it keeps one (not Safari): a task
    // outside the ticks (a slice of a view made ahead, the interface drawn again) is in it too.
    const longTasks = { count: 0, ms: 0, worst: 0 };
    /** The same, since the tick before: a long wait between two ticks with none of them in it was not the page's thread (the card, or the browser's own drawing of the page). Null: the browser keeps no count. */
    let tasksSinceTick: { ms: number; worst: number } | null = null;
    let takeTasks = (): void => undefined;
    if (visitor && typeof PerformanceObserver !== 'undefined' && (PerformanceObserver.supportedEntryTypes ?? []).includes('longtask')) {
      const since = tasksSinceTick = { ms: 0, worst: 0 };
      const count = (entries: PerformanceEntry[]): void => {
        for (const entry of entries) { longTasks.count += 1; longTasks.ms += entry.duration; longTasks.worst = Math.max(longTasks.worst, entry.duration); since.ms += entry.duration; since.worst = Math.max(since.worst, entry.duration); }
      };
      const watch = new PerformanceObserver((list) => count(list.getEntries()));
      watch.observe({ entryTypes: ['longtask'] });
      takeTasks = () => count(watch.takeRecords());
      runtimeEvents.signal.addEventListener('abort', () => watch.disconnect());
    }
    const restTicked = (ms: number): void => {
      if (!visitor || !visitorFrameReady || runtime !== live) { rest.from = -1; return; }
      const now = wallMs();
      if (rest.from >= 0) {
        rest.tickMs += ms; rest.tickWorst = Math.max(rest.tickWorst, ms); if (ms >= 50) rest.over += 1;
        if (now - rest.from < 2000) return;
        if (rest.notes < 60) {
          rest.notes += 1;
          const read = gate.read(), ticks = Math.max(rest.ticks, 1), drawn = Math.max(rest.drawn, 1);
          uxNote(`${Math.round(now - rest.from)} ms in sight (${graphics?.mode() ?? 'no level'}, ${rest.busy === 0 ? 'at rest' : `${rest.busy} ticks in a change of view or a build`}): ${rest.ticks} ticks, ${rest.late} late (longest wait ${Math.round(rest.gap * 1000)} ms); ${rest.drawn} frames drawn; the page's thread: a tick ${(rest.tickMs / ticks).toFixed(1)} ms (worst ${Math.round(rest.tickWorst)}, ${rest.over} of 50 ms or more), a draw ${(rest.drawMs / drawn).toFixed(1)} ms (worst ${Math.round(rest.drawWorst)}); ${rest.held} ticks held by the gate (the card took ${read.tookSeconds === null ? '?' : Math.round(read.tookSeconds * 1000)} ms for a frame, ${read.inFlight} in flight); the next tab's list ${afterOver ? 'over' : 'not over'}, ${live.renderer.three.info.programs?.length ?? 0} programs; tasks of 50 ms or more: ${longTasks.count}, ${Math.round(longTasks.ms)} ms, worst ${Math.round(longTasks.worst)}`);
        }
      }
      Object.assign(longTasks, { count: 0, ms: 0, worst: 0 });
      Object.assign(rest, { from: now, ticks: 0, late: 0, gap: 0, tickMs: 0, tickWorst: 0, over: 0, drawn: 0, drawMs: 0, drawWorst: 0, held: 0, busy: 0 });
    };
    /**
     * BEHIND THE SIMPLE PICTURE THE OTHER TABS' DOORS DO NOT WAIT FOR TICKS OF THE DISPLAY (the lead's run of Dec 29,
     * 2026, 2:09 AM MST, a rented Tesla T4: "3D arrives later"). A step of the doors is `BEHIND_SLICES_MS` of the
     * page's thread; one a tick, the 66 steps of a clear night's other tabs were over a second of ticks with the
     * card asked for nothing meanwhile. A step whose last door did not wait for the card is followed by the next in
     * a turn of the browser (`turn`: a finger, and the simple picture's own frame, are answered between two of them);
     * one that waits ends the chain, and the tick after begins it again.
     */
    let chained = false;
    const chain = (step: () => boolean, due: () => boolean): void => {
      if (chained) return;
      chained = true;
      turn(() => {
        chained = false;
        if (disposed || runtime !== live || document.hidden || !due()) return;
        const from = wallMs();
        const more = step();
        chainMs += wallMs() - from;
        if (more && !runtimeEvents.signal.aborted && !disposed) chain(step, due);
      });
    };
    const tabsTurnDue = (): boolean => !tryDue && covering === null && readingsWait === null && tabTaps.waiting() === null && live.moveNow() === null && tabsDue();
    /** The other tabs' doors, `BEHIND_SLICES_MS` of them. True: the list is not over and its last door did not wait for the card. */
    const tabsStep = (): boolean => {
      const from = wallMs();
      tabsFrom ??= from;
      let more = false;
      if (from - tabsFrom >= SIMPLE_WALK_MOST_SECONDS * 1000) {
        tabsMade = true;
        uxNote(`the other tabs were made for ${Math.round(from - tabsFrom)} ms behind the simple picture and are not all made: ${live.renderer.three.info.programs?.length ?? 0} programs`);
      } else {
        let slice = warm.after.slice();
        heavySlice('the other tabs made behind the simple picture', slice, wallMs() - from);
        // A door met: the card had ended all it was asked for before. No frame says so here (`answered`).
        if (slice !== null && slice.said === 'wait') { if (cardBuilds()) tabTicks.builds += 1; else tabTicks.reads += 1; } else { tabTicks.met += 1; graphics?.answered(); }
        while (slice !== null && slice.said !== 'wait' && wallMs() - from < BEHIND_SLICES_MS) {
          const at = wallMs();
          slice = warm.after.slice();
          heavySlice('the other tabs made behind the simple picture', slice, wallMs() - at);
        }
        afterOver = slice === null;
        more = slice !== null && slice.said !== 'wait';
        if (afterOver) uxNote(`the other tabs' doors met behind the simple picture: ${live.renderer.three.info.programs?.length ?? 0} programs, ${Math.round(wallMs() - tabsFrom)} ms (steps: ${tabTicks.builds} the card built, ${tabTicks.reads} read, ${tabTicks.met} met a door; the card asked for ${askedMost} at once at the most)`);
      }
      // The frames held meanwhile are not a slow card.
      if (afterOver || tabsMade) { steadyAnew(); graphics?.reset(); if (judgedFrom !== null) judgedFrom = wallMs(); }
      return more;
    };
    const queueTick = () => {
      if (!ownsRuntime() || tickQueued) return;
      if (visitor && document.hidden) { tickPaused = true; tickAway = true; return; }
      tickPaused = false;
      tickQueued = true;
      runtimeFrame(() => {
        tickQueued = false;
        const from = visitor ? wallMs() : 0;
        tick();
        if (visitor) restTicked(wallMs() - from);
      });
    };
    const tick = () => {
      if (!ownsRuntime()) return;
      if (visitor && document.hidden) { tickPaused = true; tickAway = true; return; }
      const began = liveClock!.seconds(), sinceTick = tickBefore === null ? 0 : began - tickBefore;
      tickBefore = began;
      if (visitor && visitorFrameReady && rest.from >= 0) {
        rest.ticks += 1; if (sinceTick > 0.025) rest.late += 1; rest.gap = Math.max(rest.gap, sinceTick);
        if (tabTaps.waiting() !== null || readingsWait !== null || live.moveNow() !== null || cardBuilds()) rest.busy += 1;
      }
      // A check's readout: a wait of over 100 ms between two ticks of the display, with its time, among the notes of
      // what the page was at (the lead's run of Dec 28, 2026, 7:53 PM MST, a rented Tesla T4: "one 850 ms frame" at rest).
      if (tickAway) tickAway = false; // the page was not shown: that wait is not the page's
      else if (visitor && sinceTick > 0.1 && longTicks < 80) { longTicks += 1; takeTasks(); uxNote(`${Math.round(sinceTick * 1000)} ms between two ticks (${visitorFrameReady ? 'canvas in sight' : handingOver ? 'handing over' : 'canvas out of sight'}${tryDue ? ', a try due' : ''}${cardBuilds() ? `, the card builds ${unlinked()}` : ''}${builtFor === '' ? '' : `, the card was at ${builtFor}`}${askedSince.length === 0 ? '' : `, asked since the last tick: ${askedSince.join(', ')}`}; ${tasksSinceTick === null ? 'the page\'s thread not counted' : `${Math.round(tasksSinceTick.ms)} ms of it in tasks of 50 ms or more on the page's thread, worst ${Math.round(tasksSinceTick.worst)}`}; ${gate.read().inFlight} frames with the card, ${live.renderer.three.info.programs?.length ?? 0} programs)`); }
      if (visitor && fenced) {
        // How many programs the card is asked for at once (`askAtOnce`): by whether the display ticked on while it built.
        const builds = cardBuilds();
        if (tasksSinceTick !== null) takeTasks();
        if (askFixed === null && builtAtTick && !visitorFrameReady && sinceTick * 1000 - Math.max(tasksSinceTick?.ms ?? 0, chainMs) > CARD_GAP_MS) {
          builtSlow = true;
          if (askCeiling > 1 || askAtOnce > 1) uxNote(`the card held the display ${Math.round(sinceTick * 1000)} ms while it built (asked for ${askAtOnce} at once): ${Math.max(1, askAtOnce >> 1)} at once from here`);
          askCeiling = Math.max(1, askAtOnce >> 1); askAtOnce = askCeiling;
        }
        if (builtAtTick && !builds) { if (!builtSlow && askFixed === null) askAtOnce = Math.min(askCeiling, askAtOnce * 2); builtSlow = false; }
        builtAtTick = builds;
        builtFor = builds && kicks ? buildingFor() : '';
      }
      chainMs = 0;
      askedSince.length = 0;
      if (tasksSinceTick !== null) { takeTasks(); tasksSinceTick.ms = 0; tasksSinceTick.worst = 0; }
      // Held back: nothing is drawn and no time is read; the next tick asks again.
    const may = gate.mayDraw();
    if (disposed || runtime !== live) return;
    // Programs the card has built and the page has not read: no frame is handed over until the one with the card is
    // finished and they are read (`readBuilt`), a few ms of them a tick. The picture stands for those ticks.
    if (visitor && fenced && !walking && !tryDue && !cardBuilds() && unreadAny() && !readBuilt()) { readHeld += 1; if (readHeld < 600) { heldTicks += 1; queueTick(); return; } }
    else readHeld = 0;
    if (visitor) {
      const owner = graphics;
      // A walk of the doors draws no frame: the watch for a card that stopped answering is not run against it.
      if (owner && (walking || tryDue)) owner.reset();
      // Nor is its time the card's rate at a level (`judgeCard`): the tries after a tap behind the simple picture ran
      // past `JUDGE_MOST_MS` with no frame drawn, and the first frame after them stepped the level down "with no rate".
      if ((walking || tryDue) && judgedFrom !== null) judgedFrom = wallMs();
      // IN SIGHT THE CARD IS JUDGED AT REST ONLY (the lead's run of Dec 28, 2026, 7:53 PM MST, a rented Tesla T4:
      // "tablet and desktop step high -> medium -> low during the walk", and at the low level a desktop at rest then
      // drew 30 frames a second). The frames of a change of view, and those drawn while the card builds programs
      // asked behind the page, say nothing of the rate the card holds the picture at; and a step of level in a change
      // of view asked the card for the new level's programs with the picture standing mid-move and its readings out.
      else if (owner && visitorFrameReady && (tabTaps.waiting() !== null || readingsWait !== null || live.moveNow() !== null || cardBuilds() || sightTick)) owner.recount();
      // Nor behind the simple picture while the other tabs are made (`tabsMade`): the card's rate is counted after them.
      else if (owner && behindSimple() && probeOver && !tabsMade) owner.recount();
      sightTick = false;
      // P13a: the move's clock is held only while a stand in sight is under way.
      if (moveHeld && (!tryDue || !visitorFrameReady)) releaseMove(tryDue ? 'out of sight' : 'no stand');
      if (!owner || !owner.active(began) || graphics !== owner || runtime !== live) return;
      // Behind the simple picture, the visitor at a tab or just off one (`visitorStill`): the page is theirs. Nothing
      // is walked, tried or drawn, the time stood is not the card's (`judgeCard`) nor a try's.
      if (!visitorFrameReady && !handingOver && sceneShown && !covering && (readingsWait !== null || !visitorStill(QUIET_BEFORE_CARD_MS))) {
        owner.reset();
        if (judgedFrom !== null) judgedFrom = wallMs();
        stoodFrom ??= wallMs();
        heldTicks += 1; queueTick(); return;
      }
      if (stoodFrom !== null) { const stood = wallMs() - stoodFrom; tryFrom += stood; prebuiltFrom += stood; if (tabsFrom !== null) tabsFrom += stood; stoodFrom = null; }
      if (meetDue && !walking) { meetDue = false; meetArriving(); }
    }
      // The level's rule counts the frames the card has finished (the gate's fences seen ended at this tick), not
      // the ticks that drew: on a card that lags, ticks go on drawing for a while and say nothing of its rate.
      const ended = gate.ended();
      if (visitor) levelCounted = ended;
      for (; levelCounted < ended; levelCounted += 1) {
        const to = levelRule.drew(liveClock!.seconds());
        if (to !== null) live.setLevel(to);
      }
      // A walk of the first list at a step of layout: no frame either, so motion time stands (MOTION 2.1, line 111).
      if (!may || walking) {
        if (!may) rest.held += 1;
        heldTicks += 1;
        queueTick();
        return;
      }
      // The page holds its opening: nothing is drawn and its clock stands, until what the frame lacked can draw.
      if (hold.held()) {
        if (hold.waits(partsCanDraw(live.drawn.info(), hold.read().lacking))) {
          queueTick();
          return;
        }
        letGo();
      }
      if (visitor && resizeDue) {
        resizeDue = false;
        const width = frameWidth(), height = frameHeight();
        live.resize(width, height, visitorRatio(width, height, window.devicePixelRatio), false);
      }
      // OUT OF SIGHT NO MOVE IS DRAWN (the lead's run of Dec 28, 2026, 8:38 PM MST, a rented Tesla T4, the default
      // link: "a 6,075 ms long task on the last Now tap", and 920 to 1,267 ms ones at other taps, the simple picture
      // in sight throughout). A try asks the card for what the frame in hand draws; a frame drawn after it, further
      // into a change of view, draws the arriving page's bodies, which no try had asked for, and links their programs
      // on the page's thread. MEASURED the same day (software drawing, 393 by 852 at 2, the same walk): "frame 1 drawn
      // in 8334 ms, programs 25 to 44", one task of 8339 ms, the frame before it tried at 0.49 of the move with 5
      // objects and this one drawn at 0.54 with 36. Nobody sees a move behind the simple picture: its times pass
      // (`passLive`), nothing is tried or drawn, and the page arrived at is tried anew once the move is over.
      // NOR THE FRAME A MOVE BEGINS ON (`moveDue`: the address followed is not yet the one headed for). A move begins
      // at the times of the next frame, so the tick after a tap drew the move's first frame before this rule saw a
      // move: MEASURED Dec 28, 2026 (the same walk, the build of 00c4786): "frame 0 drawn in 155 ms ... move
      // "screen-to-screen" 0.02" out of sight at the last tap, in a task of 721 ms.
      if (visitor && asksFirst && !visitorFrameReady && !handingOver && sceneShown && !covering && (live.moveNow() !== null || live.moveDue())) {
        if (!movedUnseen) { movedUnseen = true; uxNote('a change of view out of sight is not drawn: its times pass'); }
        graphics?.reset();
        if (judgedFrom !== null) judgedFrom = wallMs();
        // The move's own length (some 5 s of motion time from one page to the next) is not waited out either: the
        // clock is taken on through it by steps of the kit's cap, a few ms of them a tick.
        pointerFrame(); pictureClock!.frame();
        const from = wallMs();
        do { pictureClock!.pass(LIVE_FRAME_CAP_SECONDS); live.passLive(); } while (live.moveNow() !== null && wallMs() - from < ARRIVING_TICK_MS);
        takeShown(live); takeTime(live); takeLand(live);
        const heldWent = heldMoved;
        heldMoved = false;
        if (heldWent) flushSync(render);
        heldTicks += 1; queueTick(); return;
      }
      if (movedUnseen) {
        movedUnseen = false;
        if (visitor && asksFirst && !visitorFrameReady && !handingOver) { tryDue = true; tryFrom = wallMs(); tries = 0; triesAsked = 0; tryTicks.builds = tryTicks.reads = 0; steadyAnew(); }
      }
      if (!tryDue && covering === null && readingsWait === null && tabTaps.waiting() === null && live.moveNow() === null && tabsDue()) {
        // No frame of the page's own while the other tabs' doors are met (`tabsStep`, `chain`): nobody sees the
        // canvas, the picture's times pass, and the doors go on in turns of the browser until one waits for the card.
        pointerFrame(); pictureClock!.frame(); live.passLive();
        if (!chained && tabsStep()) chain(tabsStep, tabsTurnDue);
        if (runtimeEvents.signal.aborted || disposed) return;
        takeShown(live); takeTime(live); takeLand(live);
        const heldWent = heldMoved;
        heldMoved = false;
        if (heldWent) flushSync(render);
        heldTicks += 1; queueTick(); return;
      }
      if (!tryDue && covering === null && readingsWait === null && tabTaps.waiting() === null && movesDue()) {
        // No frame of the page's own while the moves are tried (`tryMove`): the picture's times pass, and the card is
        // handed nothing while it builds or is read.
        pointerFrame(); pictureClock!.frame(); live.passLive();
        if (tabsFrom !== null && wallMs() - tabsFrom >= SIMPLE_WALK_MOST_SECONDS * 1000) {
          tabsMade = true;
          uxNote(`the changes of view were tried for ${Math.round(wallMs() - tabsFrom)} ms behind the simple picture and are not all tried: ${moves!.at} of ${moves!.list.length} frames, ${live.renderer.three.info.programs?.length ?? 0} programs`);
          steadyAnew(); graphics?.reset(); if (judgedFrom !== null) judgedFrom = wallMs();
        } else if (!cardBuilds() && readBuilt()) {
          // A few ms of them a tick: a frame that asks for nothing is some 13 ms of the page's thread (MEASURED Dec 28,
          // 2026, software drawing, 390 by 844 at 3: 188 tries, 2.4 s of work in 4.2 s of ticks), so a frame a tick
          // left a third of the time unused. The next is tried at once while nothing was asked of the card.
          // NOT IN TURNS OF THE BROWSER, as the other tabs' doors are (`chain`): MEASURED Dec 29, 2026 (software
          // drawing, 820 by 1180 at 2): the 180 frames in 4.0 to 4.1 s against 4.8 s, and the simple picture in sight
          // drawn 28.5 times a second meanwhile against 37. A frame here is the world's whole staging, not a door.
          // And on a card of its own, MEASURED by the lead the same day (a rented Tesla T4, a tablet, a check's
          // word `tries=turns`): the 3D in sight after 14.7 and 14.1 s in turns against 13.95 and 13.9 s a tick at
          // a time. The word and its way are taken out.
          const from = wallMs();
          let more = true;
          // The card is at rest and read: it answered what the frame before asked of it (`answered`; no frame is drawn here either).
          graphics?.answered();
          while (more) { cardHanded += 1; more = tryMove() && movesDue() && wallMs() - from < MOVES_TICK_MS; }
        }
        if (runtimeEvents.signal.aborted || disposed) return;
        takeShown(live); takeTime(live); takeLand(live);
        const heldWent = heldMoved;
        heldMoved = false;
        if (heldWent) flushSync(render);
        heldTicks += 1; queueTick(); return;
      }
      if (!tryDue && covering === null && readingsWait === null && tabTaps.waiting() === null && landDue()) {
        // No frame of the page's own while the slab one tap away is made (`landStep`), as while the moves are tried.
        pointerFrame(); pictureClock!.frame(); live.passLive();
        if (!cardBuilds() && readBuilt()) { graphics?.answered(); landStep(); }
        if (runtimeEvents.signal.aborted || disposed) return;
        takeShown(live); takeTime(live); takeLand(live);
        const heldWent = heldMoved;
        heldMoved = false;
        if (heldWent) flushSync(render);
        heldTicks += 1; queueTick(); return;
      }
      const triedNow = visitor && tryDue;
      /**
       * The tries ended in this tick with the walk's time up: the frame links the rest, and is not looked at. A frame
       * whose tries ended WHOLE is looked at (`drawLooked`): MEASURED Dec 30, 2026 (a rented Tesla T4 with nothing kept by
       * the driver, the visitor's page, Denver to Thunderstorm): "frame asked for: 3 programs in 3 tries, 324 ms", then
       * "frame 1 drawn in 15792 ms, programs 53 to 57 ... move kind-to-kind 0.38", four of a body's vapour linked on the
       * page's thread that no try had met.
       */
      let triedLate = false;
      if (visitor && tryDue) {
        const late = wallMs() - tryFrom >= (offPage && visitorFrameReady && !covering ? VIEW_BUILD_MOST_SECONDS : walkMost()) * 1000;
        // In sight (a change of view, the readings out): no frame while the card is at what the try before asked
        // for, and motion time stands, so the view's move begins on the frame that is drawn.
        const unseen = !visitorFrameReady;
        const builds = cardBuilds();
        if (late || unseen) releaseMove(late ? 'the walk\'s time up' : 'out of sight');
        if (!late && !unseen && legRun !== null && !legRun.waits && (offPage || !builds)) {
          // P13a: a sweep of the running move's frames asks the card while it builds what the frame asked.
          legTries();
          if (runtimeEvents.signal.aborted || disposed) return;
          heldTicks += 1; queueTick(); return;
        }
        if (builds && !late && !unseen) { heldTicks += 1; queueTick(); return; }
        if (late || unseen) arriving = null;
        else if (arriving !== null) {
          // The card is at rest: the next doors of the arriving view, a few ms of them, until one asks the card for something.
          const from = wallMs();
          let slice = arriving.slice();
          heavySlice('the arriving view met', slice, wallMs() - from);
          while (slice !== null && slice.said !== 'wait' && !cardBuilds() && wallMs() - from < ARRIVING_TICK_MS) { const at = wallMs(); slice = arriving.slice(); heavySlice('the arriving view met', slice, wallMs() - at); }
          if (slice === null) {
            arriving = null;
            const asked = (live.renderer.three.info.programs?.length ?? 0) - arrivingBefore;
            if (asked > 0) uxNote(`arriving view met: asked the card for ${asked} in ${Math.round(wallMs() - arrivingFrom)} ms`);
          }
          if (arriving !== null || cardBuilds()) { heldTicks += 1; queueTick(); return; }
        }
        if (!late && !unseen && legRun !== null) {
          // P13a: the card at rest after a sweep that asked: once its programs are read, the frames that asked are tried again.
          if (!readBuilt()) { tryTicks.reads += 1; heldTicks += 1; queueTick(); return; }
          legRun.waits = false;
          heldTicks += 1; queueTick(); return;
        }
        let whole = late;
        if (unseen && asksFirst && prebuilt !== 'kept') {
          if (prebuilt === 'no') {
            prebuilt = 'asked';
            const from = prebuiltFrom = wallMs();
            uxNote('world numbers asked off the page');
            void live.prebuild().then(() => { prebuilt = 'kept'; tryFrom = wallMs(); uxNote(`world numbers kept (${Math.round(wallMs() - from)} ms)`); });
          }
          if (wallMs() - prebuiltFrom >= PREBUILD_MOST_MS) { prebuilt = 'kept'; tryFrom = wallMs(); uxNote('world numbers waited for too long: the page makes them'); }
          pointerFrame(); pictureClock!.frame(); live.passLive();
          // Out of sight the interface is not laid by these (`unseenBehind`): they are kept for the frame that comes in sight.
          takeShown(live); takeTime(live); takeLand(live);
          const heldWent = heldMoved;
          heldMoved = false;
          if (heldWent) flushSync(render);
          heldTicks += 1; queueTick(); return;
        }
        if (unseen && asksFirst && !late && pipelineAsks < 2) {
          // The world's pipeline is made in a tick of its own, by its own door, before the first try draws through
          // it: MEASURED Dec 28, 2026 (software drawing, 820 by 1180 at 2), its making was 134 to 165 ms of the first
          // try's one 198 to 238 ms task. The door draws nothing that is seen and asks the card as a try does.
          // Two calls of the door, a tick each: the first is spent by the page's own door (the opening's blue quad,
          // src/capture/drawn.ts, `tintMet`), the second makes the pipeline.
          const from = wallMs();
          let said = 'threw';
          try { said = doorOf(WARM_PIPELINE, 'frame'); } catch { /* The first try makes it, as before. */ }
          // 'wait': the card is at what the call before asked for (the quad's program); the door is asked again in a tick, for a second at the most.
          if (said === 'wait') { pipelineWaits += 1; if (pipelineWaits > 60) pipelineAsks = 2; }
          else pipelineAsks = said === 'more' ? pipelineAsks + 1 : 2;
          if (pipelineAsks === 2) uxNote(`pipeline's door ahead of the first try (${said}, ${Math.round(wallMs() - from)} ms, ${pipelineWaits} waits)`);
          if (runtimeEvents.signal.aborted || disposed) return;
          pointerFrame(); pictureClock!.frame(); live.passLive();
          takeShown(live); takeTime(live); takeLand(live);
          const heldWent = heldMoved;
          heldMoved = false;
          if (heldWent) flushSync(render);
          heldTicks += 1; queueTick(); return;
        }
        if (!late) {
          // Out of sight (the cover, or the simple picture, stands in the canvas's place): the interface over it is
          // drawn by the picture's times, so those go on through the tries: with the try (it takes the times of a
          // frame), or alone while the card builds (`passLive`: nothing is handed to a card at work). What the frame
          // draws by then stands at rest.
          if (unseen) { pointerFrame(); pictureClock!.frame(); }
          if (builds) { tryTicks.builds += 1; live.passLive(); }
          else if (!readBuilt()) { tryTicks.reads += 1; whole = false; }
          else {
            const from = wallMs(), before = live.renderer.three.info.programs?.length ?? 0;
            cardHanded += 1;
            const movedAt = moveClock?.seconds() ?? 0;
            whole = tryFrame();
            if (runtimeEvents.signal.aborted || disposed) return;
            // P13a: a change of weather or place in sight stands at the instant its move began, and its frames are owed a sweep.
            if (!unseen && weatherMove()) { holdMove(movedAt); legStart(); } else if (moveHeld) releaseMove('not a change of weather');
            const asked = (live.renderer.three.info.programs?.length ?? 0) - before;
            if (asked > 0) { tries += 1; if (tries <= 3 || wallMs() - from >= 50) uxNote(`try ${tries}: asked the card for ${asked} in ${Math.round(wallMs() - from)} ms`); }
          }
        }
        if (!whole) {
          if (unseen) {
            takeShown(live); takeTime(live); takeLand(live);
            const heldWent = heldMoved;
            heldMoved = false;
            if (heldWent) flushSync(render);
          }
          heldTicks += 1; queueTick(); return;
        }
        if (!late && !unseen && legRun !== null) { heldTicks += 1; queueTick(); return; }
        tryDue = false;
        triedLate = late;
        releaseMove(late ? 'the walk\'s time up' : 'the frame tried whole');
        uxNote(late ? `the card was waited for ${Math.round(wallMs() - tryFrom)} ms (${unlinked()} left): the frame links the rest` : `frame asked for: ${triesAsked} programs in ${tries} tries, ${Math.round(wallMs() - tryFrom)} ms (ticks: ${tryTicks.builds} the card built, ${tryTicks.reads} read)`);
      }
      // The frame the visitor is to see (the place's forecast is in it, and nothing is left to ask the card for): at its own size.
      if (visitor && drawnSmall && (!covering || forecastIn(covering.id))) {
        drawnSmall = false;
        const width = frameWidth(), height = frameHeight();
        const from = wallMs();
        live.resize(width, height, visitorRatio(width, height, window.devicePixelRatio), false);
        steadyAnew();
        graphics?.reset();
        judgedFrom = wallMs();
        uxNote(`canvas takes its own size (${Math.round(wallMs() - from)} ms)`);
        // The size in a tick of its own, the frame in the next: MEASURED Dec 28, 2026 (software drawing, 393 by 852
        // at 2, the default link), the two were one task of 721 to 732 ms. Out of sight only (`drawnSmall`).
        if (!visitorFrameReady) { heldTicks += 1; queueTick(); return; }
      }
      // At rest in sight after a change of level: one frame of a change of view from here is tried, ahead of the page's own (`sightMovesDue`).
      if (visitor && visitorFrameReady && !triedNow && afterOver && covering === null && readingsWait === null && ahead === null && live.moveNow() === null && !live.moveDue() && visitorStill(SIGHT_MOVES_STILL_MS) && sightMovesDue() && !cardBuilds() && readBuilt()) {
        trySightMove();
        if (runtimeEvents.signal.aborted || disposed) return;
      }
      // P13c: then the changes of weather from the page in sight (`kindsDue`), one a tick, the card at rest and read.
      if (visitor && visitorFrameReady && !triedNow && !sightTick && afterOver && covering === null && readingsWait === null && ahead === null && live.moveNow() === null && !live.moveDue() && visitorStill(SIGHT_MOVES_STILL_MS) && !sightMovesDue() && kindsDue() && !cardBuilds() && readBuilt()) {
        tryKindMove();
        if (runtimeEvents.signal.aborted || disposed) return;
      }
      pointerFrame();
      pictureClock!.frame();
      const at = pictureClock!.seconds();
      const drawFrom = visitor ? wallMs() : 0, programsBefore = visitor ? live.renderer.three.info.programs?.length ?? 0 : 0;
      const mostBefore = visitor && fenced ? mostProgram() : -1;
      if (visitor && fenced && asksFirst && visitorFrameReady && (!triedNow || !triedLate)) {
        if (!drawLooked()) {
          cardHanded += 1;
          tryDue = true; tryFrom = wallMs(); tries = 0; triesAsked = 0; tryTicks.builds = tryTicks.reads = 0; arriving = null;
          if (weatherMove()) holdMove(moveClock?.seconds() ?? 0);
          heldTicks += 1; queueTick(); return;
        }
      } else drawOne();
      cardHanded += 1;
      if (visitor && fenced) for (const one of three.info.programs ?? []) if (one.id > mostBefore) frameBuilt.add(one.id);
      if (runtimeEvents.signal.aborted || disposed) return;
      if (visitor) { owed.out += 1; if (behindSimple() && probeOver && !tabsMade && judgedFrom !== null) judgedFrom = wallMs(); judgeCard(); }
      if (runtimeEvents.signal.aborted || disposed || runtime !== live) return;
      // A frame that does not yet hold every body of the page arrived at (the mover is told the address a frame late,
      // the interface's boxes one more) is not its artwork: the counts begin after it.
      // Asked only while something waits on the answer: the rest frame is staged for it.
      if (visitor && (covering || readingsWait || !visitorFrameReady) && !frameWhole()) steadyAnew(); else steady.drawn += 1;
      // A frame that linked programs held the page, not the card: the watch for a card that stopped answering, and its rate, begin anew.
      if (visitor && wallMs() - drawFrom >= 250) graphics?.reset();
      if (visitor) { const took = Math.round(wallMs() - drawFrom), programs = live.renderer.three.info.programs?.length ?? 0; rest.drawn += 1; rest.drawMs += wallMs() - drawFrom; rest.drawWorst = Math.max(rest.drawWorst, wallMs() - drawFrom); if (uxNotes.length < 60 || took >= 50 || programs !== programsBefore) { const last = (live.drawn.info().world as { last?: { objects: number; builtParts: string[]; calls: number } | null } | null)?.last; uxNote(`frame ${steady.drawn} drawn in ${took} ms, programs ${programsBefore} to ${programs}; ${last?.objects} objects, ${last?.calls} calls, move ${JSON.stringify(live.moveNow()?.move.name ?? null)} ${live.moveNow()?.state.share.toFixed(2) ?? ''}; built ${last?.builtParts.join(" ")}`); } }
      firstDrawSeconds ??= liveClock!.seconds() - began;
      // While the opening runs the page looks at each frame it drew (src/app/hold.ts, `holdsAtFrame`). One that holds a
      // part which cannot draw yet is not shown: the picture before it is drawn again in its place, the clock stands
      // there, and the page waits.
      if (holdsAtFrame(holdTick, at, shownAt)) {
        gate.drew();
        queueTick();
        return;
      }
      const first = shownAt === null;
      // What this frame drew: the opening, or the world whole. Read before the slow card's rule may end the opening.
      const drewOpening = opening !== null && openingRuns();
      if (drewOpening && slowOpening.shown(liveClock!.seconds())) (live.drawn as unknown as Partial<{ endOpening(): void }>).endOpening?.();
      // The cover leaves onto this frame or stays (src/app/hold.ts, `coverLeaves`). Where no opening plays, by a fade
      // the frames carry; over an opening at once (one colour); after the slow card's cut at once too, onto the
      // world's own frame: a card that slow carries no fade. A builder's stepped page (`gate=off`) has no cover to keep.
      if (!coverStays) {
        if (first) preloader.end(opening === null && frameGateOn ? PRELOADER_FADE_BEATS * config.motion.liveBeatSeconds : 0);
      } else if (coverLeaves(first, drewOpening, slowOpening.slow())) {
        coverStays = false;
        preloader.meet(PRELOADER_FRAME);
        preloader.end(opening === null ? PRELOADER_FADE_BEATS * config.motion.liveBeatSeconds : 0);
        unseen(hiddenAsked);
      }
      if (first) keepVisit?.();
      if (runtimeEvents.signal.aborted || disposed) return;
      preloader.frame();
      if (runtimeEvents.signal.aborted || disposed) return;
      shownAt = at;
      // The first frame of a new layout: the sky that stood for the world goes in the same turn of the display.
      const skyWent = skyStands;
      if (skyWent) skyOver(null);
      // The store's time follows the injected clock: the interface is drawn again when the frame's times moved,
      // inside the same animation frame as the picture, so the two are shown together. Left to React's own
      // task the interface reached the page one picture late, which on a slow card is seconds (D110, D114).
      takeShown(live);
      // The slide of a step of layout is over with its move: the frame drawn stands in no move.
      const slideOver = slideFrom !== null && live.moveNow() === null;
      if (slideOver) slideFrom = null;
      mapRested();
      // The picture's word on itself, asked once for the frame's times, the land and the interface laid by them (`infoOf`).
      if (visitor) infoHeld = { of: live, info: live.drawn.info() };
      try {
        const timeMoved = takeTime(live);
        const heldWent = heldMoved;
        heldMoved = false;
        const landMoved = takeLand(live);
        // A frame out of sight (the card is judged behind the simple picture): the interface is not laid by its times (`unseenBehind`).
        if ((!unseenBehind() && (landMoved || timeMoved)) || skyWent || slideOver || heldWent) flushSync(render);
      } finally { infoHeld = null; }
      gate.drew();
      // Behind the live page: one slice of the second list after a frame that left room, in a turn of its own, so
      // the frame is handed over first. Never two a frame.
      warmFrames.drawn += 1;
      const room = frameLeftRoom(liveClock!.seconds() - began, sinceTick, heldTicks);
      if (room) warmFrames.room += 1;
      // A visitor's second list waits for the first page whole (cover gone, canvas in sight, readings in) and stands
      // still through a change of view: a slice may link a program, and nothing but the view asked for is made then.
      const behind = behindSimple();
      if (behind && !tabsMade) {
        if (afterOver && !movesDue() && !landDue()) { tabsMade = true; uxNote(`every tab made behind the simple picture: ${live.renderer.three.info.programs?.length ?? 0} programs${tabsFrom === null ? '' : `, ${Math.round(wallMs() - tabsFrom)} ms`}`); }
        else if (tabsFrom !== null && wallMs() - tabsFrom >= SIMPLE_WALK_MOST_SECONDS * 1000) { tabsMade = true; uxNote(`the other tabs were made for ${Math.round(wallMs() - tabsFrom)} ms behind the simple picture and are not all made: ${live.renderer.three.info.programs?.length ?? 0} programs`); }
      }
      const visitorBusy = visitor && (covering !== null || readingsWait !== null || tabTaps.waiting() !== null || (!visitorFrameReady && !(behind && !tabsMade)) || steady.walking || live.moveNow() !== null);
      // THE START PROBE FIRST (src/app/graphics/index.ts): the card's first frames are judged with nothing made behind
      // them, so a slice's time is not read as a slow card and the list makes programs for the level the page keeps.
      // A card that never gives a judgement (every frame over a quarter second) is waited on `PROBE_MOST_SECONDS`.
      if (visitor && !visitorBusy && graphics && !afterOver) {
        restFrom ??= wallMs();
        if (!probeOver && (graphics.judged() || wallMs() - restFrom >= PROBE_MOST_SECONDS * 1000)) { probeOver = true; uxNote(`probe over (${graphics.mode()}${graphics.judged() ? '' : ', not judged'})${graphics.judged() ? `: ${graphics.read().probeRates.map((one) => one.toFixed(1)).join(' then ')} frames a second in its ${graphics.read().probeRates.length === 2 ? 'two windows' : 'window'}` : ''}`); }
      }
      if (!afterOver && !visitorBusy && (!visitor || !graphics || probeOver)) {
        // A page at rest whose frames leave no room is given a slice all the same, so the list ends on every machine.
        // A visitor's page at rest: a slice after every frame, roomy or not (the list is what a tap would otherwise wait for).
        if (visitor || sliceDue(room, live.moveNow() === null && !openingRuns(), starved)) {
          if (!room) warmFrames.starved += 1;
          starved = 0;
          turn(() => {
            if (!ownsRuntime()) return;
            const from = wallMs();
            if (behindSimple()) tabsFrom ??= from;
            let slice = warm.after.slice();
            heavySlice(visitorFrameReady ? 'the next tab made ahead at rest' : 'the other tabs made behind the simple picture', slice, wallMs() - from);
            // BEHIND THE SIMPLE PICTURE, A FEW MS OF THE LIST A FRAME, NOT ONE CALL: nobody sees the canvas, and a door's
            // call is short (MEASURED Dec 28, 2026, software drawing, 390 by 844 at 3: `hour-ring@now` 126 calls in
            // 73 ms of work, `hour-sculptures@tonight` 78 in 81 ms, a frame of the display each: over 7 s of the
            // 15 s the tabs took were frames waited for). Until a door waits for the card, or the list ends.
            while (visitor && behindSimple() && slice !== null && slice.said !== 'wait' && wallMs() - from < BEHIND_SLICES_MS) {
              const at = wallMs();
              slice = warm.after.slice();
              heavySlice('the other tabs made behind the simple picture', slice, wallMs() - at);
            }
            afterOver = slice === null;
            // A slice that held the page is not a slow card: the frame after it begins the count anew (`completed`),
            // so the level does not step down for the work done behind the picture.
            if (visitor && wallMs() - from >= SLICE_COUNTS_MS) graphics?.reset();
          });
        } else starved += 1;
      }
      // A tab was tapped (`visitorAhead`): its view's doors, after the frame of the page in sight is handed over.
      if (visitor && ahead !== null) {
        if (tabTaps.waiting() === null) ahead = null;
        else if (ahead.list !== null && !ahead.turning) { ahead.turning = true; turn(aheadSlices); }
      }
      heldTicks = 0;
      queueTick();
    };
    // A step of layout (the lead's rulings of Dec 7, 2026, 2:15 and 2:24 PM MT): the two lists are written again for
    // the new layout, 'pipeline' first as `partsOf` orders it, the old second list dropped, and the first is walked
    // with no frame drawn. A walk in hand goes on, on the new list. After it the level's rule is told a start of drawing.
    // The sky given stands in the world's place until the tick's next frame is shown (`skyStands`, above): the canvas
    // is not seen, the frame's element takes the sky as its ground, and the interface is drawn again with the page's fill.
    layoutStep = (sky) => {
      if (!ownsRuntime()) return;
      if (visitor) { resetVisitorGraphics(); steadyAnew(); meetDue = true; return; }
      if (sky !== null && !skyStands) { skyOver(sky); render(); }
      writeWarm();
      afterOver = false;
      if (walking) return;
      stepWalk = true;
      void warmUp().then(() => { if (ownsRuntime()) levelRule.starts(liveClock!.seconds()); });
    };
    // The address changed while the cover holds (row 511; src/app/warm.ts, `coverFollows`): the lists are written
    // again for it, so what its first frame draws is met WHOLE behind the cover, and the first is walked with no
    // frame drawn. A walk in hand goes on, on the new list. What was met stays met; the bar never goes back.
    addressUnderCover = () => {
      if (!ownsRuntime() || visitor) return;
      if (!coverFollows(coverStays && !preloader.read().ended, warmPlan, warmFor, live.partsOf())) return;
      writeWarm();
      afterOver = false;
      if (!walking) void warmUp();
    };
    // A tab shown again is a start of drawing: its first seconds are not counted.
    document.addEventListener('visibilitychange', () => {
      if (!ownsRuntime() || document.visibilityState !== 'visible') return;
      levelRule.starts(liveClock!.seconds());
      if (visitor && tickPaused) queueTick();
    }, { signal: runtimeEvents.signal });
    // A live page whose address names no level is probed before its first frame. Not the film in the page
    // (autopilot), which draws at the level it always did, and never under `gate=off`: that page's clock is a
    // builder's, stepped by a script, and a probe would spend its steps.
    if (visitor) {
      // Nothing is drawn that was not made first: the doors of what the first frame draws are walked before it.
      visitorMeet = () => { if (ownsRuntime()) meetDue = true; };
      visitorAhead = (page) => {
        // Only where the 3D picture is the one in sight, and the card is asked ahead of a frame ('ask', on every card unless a check names another way).
        if (!ownsRuntime() || !visitorFrameReady || !fenced || !graphics || graphics.mode() === 'light') return null;
        if (ahead === null || ahead.route !== page) {
          let parts: string[] = [];
          try { parts = live.partsAt(page as Address['route']); } catch { /* A view that cannot be staged yet is met at the change of view (`meetArriving`). */ }
          const items = parts.filter((part) => part !== WARM_PIPELINE && registered.includes(part) && !part.endsWith('-slab')).map((part): WarmItem => ({ part: awayItem(part, page), step: 'frame' }));
          // `?land=3d` (R37): the Map's own land is made whole here, behind the page in sight, by its whole door (no step
          // named, as `landStep` meets it behind the simple picture): its body, its lighter bodies, its pictures, its towns
          // and its programs. Left to the Map's first frames, its small first body stood in sight with the readings in and
          // the country's own came after them (MEASURED R37, software drawing, 1440 by 900: the first body at the readings,
          // the country's own 174 slices later). Already made: the door says done at once. Files not in: the wait is
          // `AHEAD_MOST_MS` at the most, as for every tap.
          if (mapLand3d && page === 'map' && parts.includes(LAND_PART) && registered.includes(LAND_PART)) items.push({ part: awayItem(LAND_PART, page) });
          ahead = { route: page, list: items.length > 0 ? listOf(items) : null, from: wallMs(), before: live.renderer.three.info.programs?.length ?? 0, turning: ahead?.turning ?? false };
          uxNote(`tab tapped: ${page} is made ready behind the page in sight (${items.length} doors)`);
          if (ahead.list !== null && !ahead.turning) { ahead.turning = true; turn(aheadSlices); }
        }
        const mine = ahead;
        return () => !ownsRuntime() || !visitorFrameReady || ahead !== mine || (mine.list === null && !cardBuilds());
      };
      // The live frames are handed to the card and not waited for (src/capture/drawn.ts, `liveUnwaited`); `finish=wait` in the address is a check's word for the way before, to compare the two on one card.
      if (!/[?&]finish=wait(?:&|#|$)/.test(window.location.search)) live.unwaitLive();
      offPage = three.extensions.has('KHR_parallel_shader_compile');
      const way = programsWay(offPage, window.location.search);
      direct = way === 'frame' || way === 'ask';
      kicks = way === 'card' || way === 'ask';
      fenced = way === 'ask';
      asksFirst = kicks;
      // A program linked once is never linked again on this page: a view come back to finds its programs standing (src/core/renderer.ts).
      const keptPrograms = live.renderer.keepPrograms?.() ?? (() => 0);
      uxNote(`programs: ${way === 'frame' ? 'each frame links its own' : way === 'card' ? 'asked of the card ahead, built off the page' : way === 'ask' ? 'each frame asks the card for its own before it draws, a fence after each asking' : 'doors first'}`);
      visitorWarmShare = () => { const read = warm.cover.read(); return read.listed.length === 0 ? 0 : read.done / read.listed.length; };
      // The readout of a visitor's page for a check (tools/ux-measure.mjs): the walk, the frames, the card's rate and level.
      Object.assign(window.drawn as object, { visitor: () => ({ ...steady, way: fenced ? 'ask' : kicks ? 'card' : direct ? 'frame' : 'doors', kicked: { ...kicked }, unlinked: unlinked(), programsMade: three.info.programs?.length ?? 0, keptPrograms: keptPrograms(), programKeys: () => { tellAskedBy('frame'); return (three.info.programs ?? []).map((one) => [one.id, programName(one), askedBy.get(one.id) ?? '', (one.program as unknown as { drawnBy?: number }).drawnBy ?? null, one.cacheKey]); }, log: uxNotes, doors: [...uxDoors].map(([part, d]) => ({ part, ...d })), programs: (live.drawn.info() as { pipeline?: { programs?: number } }).pipeline?.programs ?? null, walkingNow: walking, meetDue, metKey, graphics: graphics?.read() ?? null, level: graphics?.mode() ?? null, covering: covering !== null, sceneShown, curtain: curtain.read(), frameReady: visitorFrameReady, lacking: partsLacking(live.drawn.info()) }) });
      meetDue = true;
      queueTick();
    } else if (address.mode === 'live' && levelWord === null && gate.read().mode !== 'off') {
      // While the probe runs the picture's clock stands and the page is not shown (as where the opening holds on
      // its first frame): the opening loses no beat to the probe. A probe that fails leaves the level as made.
      pictureClock!.hold(pictureClock!.seconds());
      unseen(true);
      // The warm-up's first list follows the probe, behind the same hold: the first frame finds what it draws met.
    void probeLevel().catch(() => undefined).then(() => {
      if (!ownsRuntime()) return;
      preloader.meet(PRELOADER_PROBE);
      return warmFirst();
    }).then(() => {
      if (!ownsRuntime()) return;
      pictureClock!.release();
        unseen(false);
        queueTick();
      });
    } else {
      if (levelWord !== null) levelRule = createLevelRule(levelWord.level, floors, 'word', null, levelSteps());
      if (address.mode === 'live' && gate.read().mode !== 'off') {
        // A live page whose address names its level: no probe, the warm-up's first list alone behind the hold.
        pictureClock!.hold(pictureClock!.seconds());
        unseen(true);
    void warmFirst().then(() => {
      if (!ownsRuntime()) return;
      pictureClock!.release();
          unseen(false);
          queueTick();
        });
      } else {
        // A builder's stepped page (`gate=off`) and the film in the page: what the frame in hand draws, then the first tick.
    void warmFirst().then(() => {
      if (!ownsRuntime()) return;
      if (!frameGateOn) preloader.end(0);
          steppedMet();
          queueTick();
        });
      }
    }
  };

  // The location picker can be the only mounted view. Restoring a saved city
  // must not wait for the canvas that the selection itself creates.
  async function loadStartupLocation() {
    if (!restoringLocation || currentPlace || disposed) return;
    const generation = locationGeneration;
    const place = savedPlace ?? (legacyId ? await lookupPlace(legacyId).catch(() => null) : null);
    if (disposed || generation !== locationGeneration || currentPlace || !choosing) return;
    restoringLocation = false;
    if (place) {
      // Restoring a place is not a new selection: preserve the tab in the URL.
      restoreLocation(place);
    }
    else render();
  }
  render();
  if (visitor) void loadStartupLocation();
}

/** The parts the device covers, read from the safe area the browser reports. */

function deviceInsets(): Insets {
  const probe = document.createElement('div');
  probe.style.cssText =
    'position:fixed;visibility:hidden;pointer-events:none;padding:env(safe-area-inset-top,0px) env(safe-area-inset-right,0px) env(safe-area-inset-bottom,0px) env(safe-area-inset-left,0px)';
  document.body.appendChild(probe);
  const style = getComputedStyle(probe);
  const read = (value: string) => Number.parseFloat(value) || 0;
  const found = { top: read(style.paddingTop), right: read(style.paddingRight), bottom: read(style.paddingBottom), left: read(style.paddingLeft) };
  probe.remove();
  return found;
}

/** Draws `tiers.probeFrames` frames and ends in plain text that can be copied. */
function runProbe(runtime: Runtime, config: AppConfig, level: LevelRead, warm: WarmRead,
  schedule: (step: FrameRequestCallback) => void, signal: AbortSignal, report: (text: string) => void): void {
  const clock = createLiveClock();
  const times: number[] = [];
  let before = clock.seconds();
  const step = () => {
    runtime.drawLive();
    const now = clock.seconds();
    times.push(now - before);
    before = now;
    if (times.length < config.tiers.probeFrames) {
    if (!signal.aborted) schedule(step);
      return;
    }
    const sorted = [...times].sort((a, b) => a - b);
    const middle = sorted[Math.floor(sorted.length / 2)];
    const worst = sorted[sorted.length - 1];
    const info = runtime.drawn.info();
    const gl = runtime.renderer.gl;
    const names = gl.getExtension('WEBGL_debug_renderer_info');
    const card = names ? String(gl.getParameter(names.UNMASKED_RENDERER_WEBGL)) : String(gl.getParameter(gl.RENDERER));
    report(
      [
        `${config.name} probe`,
        `graphics: ${card}`,
        `frame: ${info.format.width}x${info.format.height} at ${info.format.pixelRatio} (${info.format.layout})`,
        `level: ${info.tier}${level.probe ? ` (picked by ${level.probe.frames} frames of the test scene in ${level.probe.seconds.toFixed(2)} s, ${level.probe.rate.toFixed(1)} a second${level.probe.cut ? ', cut at its longest time' : ''})` : level.by === 'word' ? ' (named by the address)' : ''}`,
        `frames: ${times.length}`,
        `frames a second, middle: ${(1 / middle).toFixed(1)}`,
        `frames a second, worst: ${(1 / worst).toFixed(1)}`,
        ...warmLines(warm),
        `stand-ins: ${info.standIns}`,
        `code: ${info.hashes.code.slice(0, 12)}`,
      ].join('\n'),
    );
  };
  if (!signal.aborted) schedule(step);
}

start();
import { previewStorage } from './previewStorage';
