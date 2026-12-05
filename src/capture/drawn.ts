// The frame interface, `window.drawn` (kit/05-ARCHITECTURE.md, The frame
// interface). `ready`, `info()` and `frame(n)` are fixed names: the recorder
// calls them. In capture nothing is drawn until one of these calls asks.

import { REVISION } from 'three';
import { version as reactVersion } from 'react';
import parts from '../../parts/PARTS.json';
import type { AppConfig, Layout, Level } from '../core/config';
import { createRandom, sealRandom, unsealRandom } from '../core/random';
import { createRenderer, type CoreRenderer } from '../core/renderer';
import { minutesOfLocalDay, parseInstant, splitBars, timesAtFrame, type FilmBar, type InjectedClock, motionAtSeconds } from '../core/time';
import { createWorld, type World } from '../world';
import { createTestWorld, type TestWorld } from '../world/test';
import { stageFrame, stagingOf } from '../scenes';
import { FIRST_PLACE_AT } from '../scenes/settings';
import { layoutOf } from '../ui/layout/layout';
import { formatAddress, parseAddress, type Address } from '../app/address';
import { PLACE_UTC_OFFSET_MINUTES } from '../app/settings';
import { HEAVY_VIEW, INTERFACE_VIEW, INTERFACE_VIEW_COLOUR } from './settings';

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
  framesDrawn: number;
  world: object;
}

export interface Drawn {
  ready: Promise<void>;
  info(): DrawnInfo;
  /** Draws film frame n and resolves when it is drawn. */
  frame(n: number): Promise<void>;
  /** Puts the app in any state without the film: an address, a world time (ISO instant, or null for the address's own) and a motion time in bars. */
  setAddress(address: string, worldTime: string | null, motionTime: number): Promise<void>;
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
  /** The real instant at start, for Live data only. */
  realStartMs: number | null;
  /** The film's bars, once the cue sheet exists. */
  bars: readonly FilmBar[] | null;
}

export interface Runtime {
  drawn: Drawn;
  /** Live: draws at the injected clock's time. */
  drawLive(): void;
  /** Autopilot: draws the film frame the injected clock stands on. */
  drawAutopilot(): void;
  resize(width: number, height: number, devicePixelRatio: number): void;
  renderer: CoreRenderer;
}

const STAND_INS = (parts as { parts: { name: string; state: string }[] }).parts.filter((part) => part.state === 'stand-in');

/** The staging of the frame: the named size, else the frame's own layout rule (R03, `layoutOf`), and for a short or very small window the nearest of the three. */
function layoutFor(address: Address, width: number, height: number, config: AppConfig): Layout {
  if (address.size.name === 'desktop' || address.size.name === 'ipad' || address.size.name === 'iphone') return address.size.name;
  return stagingOf(layoutOf(width, height), width, height, config);
}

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

export function createRuntime(options: RuntimeOptions): Runtime {
  const { config, canvas, clock } = options;
  let address = options.address;
  let css = { width: options.width, height: options.height };
  let devicePixelRatio = options.devicePixelRatio;
  let level: Level = 'high';
  let diagnostic: string | null = address.diag;
  let frameNumber: number | null = null;
  let motionBars = 0;
  let framesDrawn = 0;

  const layout = () => layoutFor(address, css.width, css.height, config);
  // Capture draws at the full size of the frame; the live caps on pixel ratio do not apply there.
  const pixelRatio = () =>
    address.mode === 'capture' ? devicePixelRatio : Math.min(devicePixelRatio, config.tiers.budgets[layout()][level].pixelRatioCap);

  // World time at the start: the real instant in Live data, else the instant of the set in view.
  const setInstant = () => parseInstant(address.kind ? config.kinds[address.kind].testTime : config.showcase.moment);
  const worldStart = (): number => {
    let start = address.data === 'live' && options.realStartMs !== null ? options.realStartMs : setInstant();
    if (address.time !== null) {
      const local = minutesOfLocalDay(start, PLACE_UTC_OFFSET_MINUTES);
      start += (address.time - local) * 60000;
    }
    return start;
  };
  let worldMs = worldStart();

  const renderer = createRenderer(canvas, { ...css, pixelRatio: pixelRatio() });
  const random = createRandom(config.seed);
  // In capture `diag=heavy` shows the heavy test scene and `diag=interface` shows no world (D19). Everything else is the stage.
  const view = (): View => {
    if (address.mode !== 'capture') return 'stage';
    return diagnostic === HEAVY_VIEW ? HEAVY_VIEW : diagnostic === INTERFACE_VIEW ? INTERFACE_VIEW : 'stage';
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
    if (built === HEAVY_VIEW) {
      heavy = createTestWorld({ renderer: renderer.three, config, seed: random.seed, width: css.width, height: css.height, pixelRatio: pixelRatio(), capture: address.mode === 'capture' });
    } else {
      world = createWorld({ renderer: renderer.three, config, seed: random.seed });
    }
    sealRandom();
  };
  const disposeWorld = () => {
    world?.dispose();
    heavy?.dispose();
    world = null;
    heavy = null;
  };
  buildWorld();

  const tier = (): 'final' | Level => (address.mode === 'capture' ? 'final' : level);

  /** The one object the world draws this frame from. */
  const frameNow = () =>
    stageFrame({
      address,
      format: { layout: layout(), width: css.width, height: css.height, pixelRatio: pixelRatio(), tier: tier(), capture: address.mode === 'capture', diagnostic },
      motionBars,
      worldMs,
      place: { id: address.place, ...FIRST_PLACE_AT, utcOffsetMinutes: PLACE_UTC_OFFSET_MINUTES },
      values: null,
      config,
    });

  const worldInfo = (): object => {
    if (built === INTERFACE_VIEW) return { view: built, built: false, drawn: false, says: 'The interface view: the world is neither built nor drawn; the canvas is one flat colour.' };
    if (built === HEAVY_VIEW) return { view: built, ...heavy!.info() };
    return { view: built, ...world!.info() };
  };

  const draw = () => {
    if (built === INTERFACE_VIEW) {
      renderer.three.setRenderTarget(null);
      renderer.three.setClearColor(INTERFACE_VIEW_COLOUR, 1);
      renderer.three.clear(true, true, false);
    } else if (built === HEAVY_VIEW) {
      heavy!.render(motionBars, minutesOfLocalDay(worldMs, PLACE_UTC_OFFSET_MINUTES));
    } else {
      // The `standins` view is the world's: the stand-in drawer paints its own pixels in the flat colour.
      world!.draw(frameNow());
    }
    renderer.gl.finish();
    framesDrawn += 1;
  };

  const rebuild = () => {
    renderer.resize({ ...css, pixelRatio: pixelRatio() });
    disposeWorld();
    buildWorld();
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
    worldTimeMinutes: minutesOfLocalDay(worldMs, PLACE_UTC_OFFSET_MINUTES),
    motionTime: motionBars,
    motionBar: splitBars(motionBars),
    frame: frameNumber,
    barMap: options.bars ? 'cut' : 'live-bar',
    standIns: STAND_INS.length,
    standInNames: STAND_INS.map((part) => part.name),
    diagnostic,
    address: formatAddress(address),
    framesDrawn,
    world: worldInfo(),
  });

  const drawn: Drawn = {
    ready: Promise.resolve(),
    info,
    async frame(n) {
      const times = timesAtFrame(n, captureClock());
      frameNumber = n;
      motionBars = times.motionBars;
      worldMs = times.worldMs;
      draw();
      await shown();
    },
    async setAddress(next, worldTime, motionTime) {
      const parsed = parseAddress(next, config);
      // The mode belongs to the page, not to a state set from inside it.
      address = { ...parsed, mode: address.mode, data: address.mode === 'capture' || address.mode === 'autopilot' ? 'showcase' : parsed.data, diag: address.mode === 'capture' ? parsed.diag ?? diagnostic : null };
      if (address.size.width !== null && address.size.height !== null) {
        css = { width: address.size.width, height: address.size.height };
        canvas.style.width = `${css.width}px`;
        canvas.style.height = `${css.height}px`;
      }
      diagnostic = address.diag;
      rebuild();
      frameNumber = null;
      motionBars = motionTime;
      worldMs = worldTime === null ? worldStart() : parseInstant(worldTime);
      draw();
      await shown();
    },
    readout(name, motionTime) {
      const loopBars = 2;
      switch (name) {
        case 'times':
          return { motionTime, ...splitBars(motionTime), loopShare: (((motionTime / loopBars) % 1) + 1) % 1 };
        case 'world':
          return worldInfo();
        case 'standins':
          return { count: STAND_INS.length, names: STAND_INS.map((part) => part.name) };
        default:
          throw new Error(`No readout named "${name}". The readouts are: times, world, standins.`);
      }
    },
    async setFormat(format) {
      css = { width: format.width, height: format.height };
      if (format.pixelRatio !== undefined) devicePixelRatio = format.pixelRatio;
      canvas.style.width = `${css.width}px`;
      canvas.style.height = `${css.height}px`;
      rebuild();
    },
    async setDiagnostic(name) {
      diagnostic = address.mode === 'capture' ? name : null;
      if (view() !== built) rebuild();
    },
    pixelHash: () => sha256Hex(renderer.readPixels()),
  };

  return {
    drawn,
    renderer,
    drawLive() {
      if (!clock) return;
      const seconds = clock.seconds();
      frameNumber = null;
      motionBars = motionAtSeconds(seconds, config.motion.liveBeatSeconds);
      worldMs = worldStart() + seconds * 1000;
      draw();
    },
    drawAutopilot() {
      if (!clock) return;
      const times = timesAtFrame(Math.floor(clock.seconds() * config.film.fps), captureClock());
      frameNumber = times.frame;
      motionBars = times.motionBars;
      worldMs = times.worldMs;
      draw();
    },
    resize(width, height, ratio) {
      css = { width, height };
      devicePixelRatio = ratio;
      rebuild();
    },
  };
}

/** Sets `level` aside for the probe: the names of the three levels, heaviest first. */
export const LEVEL_NAMES: readonly Level[] = ['high', 'medium', 'low'];
