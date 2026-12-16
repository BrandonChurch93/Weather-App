// The film page (the lead's D28, D30). It mounts the app whole, in `capture`,
// by loading the app's own entry, then puts the film's layer under and over
// the app's frame and extends `window.drawn` on this page only:
// `film()`, `filmState(frame)`, `frame(n)` for a frame of the body and
// `promptFrame(n)` for a frame of Part 0. The app does not know the film exists.

import { loadStreet } from './street/draw';
import { moveAt, moveEndBars, motionBars, pacedStart, beatsFromShare, type FilmMove } from './moves';
import { echoSize, edgeCss, featherCss } from './stage';
import { pointOnFrame, type PointerCamera } from '../motion/touch';
import type { Drawn, DrawnInfo } from '../capture/drawn';
import { loadConfig } from '../core/config';
import { filmBlock, realDataDay, recordedDays, standInsBuild } from './config';
import { createLayer } from './layer';
import { LOOK, STAGE, HOME_SCREEN, appPixelRatio, snappedPane, CUTS, FILM_PAGE, ADDRESS_NAMES_IN_THE_APP, SET_MOVE_CARRIES_THE_FRAME, FILM_SCOUT_RATIO, EVENT_CUES_IN_THE_APP, HAND_SCRIPT_IN_THE_APP, REAL_DATA_SCREEN } from './settings';
import { interfaceShown, withCaptureNames } from './names';
import { cuesForTheApp, filmEventCues, filmHand, filmHolds, type FilmEventCue, type FilmHand, type FilmHold } from './events';
import { promptClock, promptState, shotState, type PromptState, type ShotState } from './shots';
import { CUTLIST, CUTLIST_SCHEMA, FILM_FPS, FILM_FRAMES, cueFrame, timelineAt, type TimelineAt } from './timeline';

export interface FilmDescription {
  schema: 'weather-app/film 1';
  cutList: string;
  name: string;
  fps: number;
  /** The body: frames, seconds. */
  frames: number;
  seconds: number;
  page: { width: number; height: number };
  parts: { id: string; from_frame: number; to_frame: number; frames: number }[];
  shots: { shot: number; starts_on: string; part: string; from_frame: number; to_frame: number; frames: number; kind: string | null }[];
  cues: number;
  /** The cue sheet's events, holds and hours as the film hands them to the runtime, and whether it does yet. */
  events: { cues: FilmEventCue[]; holds: FilmHold[]; hand: FilmHand; handedToTheApp: { cues: boolean; hand: boolean } };
  bars: number;
  preview: { fps: number; frames: number; film_frames_per_preview_frame: number };
  prompt: { frames: number; seconds: number; textKey: 'film.promptText'; lastTypingFrame: number; madeBy: string };
  cuts: { name: string; frames: number; seconds: number; parts: string[] }[];
  realData: { shot: string; screen: string; day: string | null; recordedDays: string[]; lineShown: boolean };
}

export interface FilmDrawn extends Drawn {
  film(): FilmDescription;
  /** Where the panes' own passes lie (a folder the page can fetch) and the film frames each pane has there. */
  usePanes(base: string, frames: Record<string, number[]>): void;
  /** Draws one pane of film frame `n` alone, at its own size, for its own pass. Null if the frame has no such pane. */
  paneFrame(name: string, n: number): Promise<{ name: string; frame: number; address: string; width: number; height: number } | null>;
  filmState(frame: number): ShotState & { timeline: TimelineAt; move: FilmMove | null; motionBars: number };
  /** Draws frame n of Part 0, the prompt opening (With Prompt cut only). */
  promptFrame(n: number): Promise<void>;
  promptState(frame: number): PromptState;
  /** The words the film's layer has on the page now. */
  filmTexts(): string[];
  info(): DrawnInfo & { film: { frame: number | null; part: string | null; shot: number | null; promptFrame: number | null } };
}

const shown = () => new Promise<void>((resolve) => requestAnimationFrame(() => requestAnimationFrame(() => resolve())));

function describe(): FilmDescription {
  const clock = promptClock();
  const body = CUTLIST.parts.map((part) => part.id);
  const day = realDataDay();
  return {
    schema: 'weather-app/film 1',
    cutList: CUTLIST_SCHEMA,
    name: loadConfig().name,
    fps: FILM_FPS,
    frames: FILM_FRAMES,
    seconds: FILM_FRAMES / FILM_FPS,
    page: { ...FILM_PAGE },
    parts: CUTLIST.parts.map(({ id, from_frame, to_frame, frames }) => ({ id, from_frame, to_frame, frames })),
    shots: CUTLIST.shots.map(({ shot, starts_on, part, from_frame, to_frame, frames, kind }) => ({ shot, starts_on, part, from_frame, to_frame, frames, kind: kind ?? null })),
    cues: CUTLIST.cues.length,
    events: { cues: filmEventCues(), holds: filmHolds(), hand: filmHand(), handedToTheApp: { cues: EVENT_CUES_IN_THE_APP, hand: HAND_SCRIPT_IN_THE_APP } },
    bars: CUTLIST.bars.length,
    preview: { ...CUTLIST.preview },
    prompt: { frames: clock.frames, seconds: clock.frames / FILM_FPS, textKey: 'film.promptText', lastTypingFrame: clock.lastTypingFrame, madeBy: 'the named fallback: a plain dark prompt and build-step page (the skill makes its own frames in `npm run film -- --prompt`)' },
    cuts: [
      { name: CUTS[0], frames: clock.frames + FILM_FRAMES, seconds: (clock.frames + FILM_FRAMES) / FILM_FPS, parts: ['prompt', ...body] },
      { name: CUTS[1], frames: FILM_FRAMES, seconds: FILM_FRAMES / FILM_FPS, parts: body },
    ],
    realData: { shot: filmBlock().realDataShot, screen: REAL_DATA_SCREEN, day, recordedDays: recordedDays(), lineShown: day !== null },
  };
}

/** The size an address names, as written (`iphone`, `1215x830`), or null. */
const sizeOf = (address: string): string | null => /[?&]size=([^&]*)/.exec(address)?.[1] ?? null;
/** The address at a size as written (`ipad`). */
const atSize = (address: string, size: string): string =>
  sizeOf(address) === null ? `${address}${address.includes('?') ? '&' : '?'}size=${size}` : address.replace(/([?&]size=)[^&]*/, `$1${size}`);
/** The address at a size in CSS px. */
const withSize = (address: string, width: number, height: number): string =>
  sizeOf(address) === null ? `${address}${address.includes('?') ? '&' : '?'}size=${width}x${height}` : address.replace(/([?&]size=)[^&]*/, `$1${width}x${height}`);

type AppDrawn = typeof window.drawn & {
  setMove?: (move: { from: string; to: string; startedAtBars: number; lengthBeats: number | null; fit?: boolean }, worldTime: string | null, motionTime: number) => Promise<void>;
  /** The runtime's way in for the film's events and hours (src/capture/drawn.ts on `agent/motion`). */
  setCues?: (cues: readonly { name: string; atBars: number; lengthBeats: number | null; instant?: string; startBars?: number; on?: string | null }[] | null) => void;
  setHand?: (script: { fromBars: number; landBars: number; hours: number; backBars: number | null } | null) => void;
};

async function start(): Promise<void> {
  const stage = document.getElementById('film')!;
  const under = document.getElementById('film-under')!;
  const over = document.getElementById('film-over')!;
  const appBox = document.getElementById('film-app')!;
  document.documentElement.style.cssText = 'margin:0;background:#000;';
  document.body.style.cssText = 'margin:0;background:#000;overflow:hidden;';
  stage.style.cssText = `position:absolute;left:0;top:0;width:${FILM_PAGE.width}px;height:${FILM_PAGE.height}px;overflow:hidden;background:#000;`;
  for (const element of [under, over]) element.style.cssText = 'position:absolute;inset:0;pointer-events:none;';
  appBox.style.cssText = 'position:absolute;left:0;top:0;transform-origin:0 0;visibility:hidden;';
  // No interface where the film shows the world alone: the film hides it from outside; the app is not told.
  const style = document.createElement('style');
  style.textContent = '#film-app[data-interface="off"] [data-frame="app"] > :not(canvas){visibility:hidden !important;}'
    + '#film-app [data-frame="app"] > :not(canvas){opacity:var(--film-interface,1);}';
  document.head.appendChild(style);

  // The app reads its mode and size from the address it is loaded at: the film page is always `capture`.
  const query = new URLSearchParams(window.location.search);
  query.set('mode', 'capture');
  if (!query.get('size')) query.set('size', 'desktop');
  // A `--standins` build says so in the address, the way the app's own page does: with the word the app lays its
  // flat fills under its controls (the tab pill had none in the stand-in drawer) and hands its runtime the drawer.
  if (standInsBuild()) query.set('drawer', 'standins');
  window.history.replaceState(null, '', `${window.location.pathname}?${query.toString()}`);

  // The app, whole: its own entry, the same modules a visitor's page mounts.
  await import('../app/main');
  const appReady = window.drawn.ready;

  const config = loadConfig();
  const street = await loadStreet();
  const layer = createLayer(under, over, { shortName: config.app.shortName });
  let filmFrame: number | null = null;
  let promptFrameNow: number | null = null;
  let ratioNow: number | null = null;
  let panesFrom: { base: string; frames: Record<string, number[]> } | null = null;
  // The pane as it lies on the page in the frame last shown (through a size step the app's own frame gives its shape).
  let paneShown: { x: number; y: number; width: number; height: number } | null = null;
  // The frosted stage's echo: the app's own picture of the frame, taken small. One canvas, drawn again each frame.
  const echo = document.createElement('canvas');
  const takeEcho = (): HTMLCanvasElement | null => {
    const from = appBox.querySelector('canvas');
    const pen = echo.getContext('2d');
    if (from === null || from.width === 0 || from.height === 0 || pen === null || appBox.style.visibility !== 'visible') return null;
    const { width, height } = echoSize();
    const carry = LOOK.echo?.carry;
    if (carry && paneShown) {
      // LOOK SWITCH (D1998; LAB, look-only): the stage is the page's own sky and sea carried to the frame's sides. Each
      // row of the pane stands at its own height on the frame; left of the pane's middle lies the pane's outer left
      // strip (`carry` of its width) spread to the frame's side, right of it the outer right strip.
      const past = 2 * STAGE.echo.blur;
      const rows = LOOK.echo?.rows ?? 270;
      echo.width = width;
      echo.height = rows;
      const kx = width / (FILM_PAGE.width + 2 * past);
      const ky = rows / (FILM_PAGE.height + 2 * past);
      const top = (paneShown.y + past) * ky;
      const tall = paneShown.height * ky;
      const mid = (paneShown.x + paneShown.width / 2 + past) * kx;
      const strip = Math.max(1, from.width * carry);
      pen.imageSmoothingEnabled = true;
      pen.imageSmoothingQuality = 'high';
      // The strips stand `inset` in from the canvas's own sides: in a change of size its last columns are not drawn.
      const inset = Math.ceil(from.width * 0.01);
      // D2089, 4 (LAB, look-only): the strip ended with the pane's own rows; where the pane's head or foot stands on
      // the frame's edge the blur let it fall away inside the frame and the frosted ground showed through as a band
      // of light on the frame's first and last rows. `beyond` given: each strip's first row is carried up to the
      // canvas's head and its last row down to its foot (a row under the strip's own end, so no seam stands there).
      const beyond = LOOK.echo?.beyond;
      // D2092, 4 a (LAB, look-only): the carried strip is to hold no thing of the page, the sky and the sea alone. The
      // week row's plates and the day's pictures over them are things of the world's own frame (`platforms`,
      // `small-icons`), and at the phone's size the first and the last of them stand in the outer strips: the last
      // day's picture, carried in the strip, was the band beside the pane (MEASURED, mail 580). `clear` given: the
      // app is asked where they stand on the frame drawn last (its own projection, `pointOnFrame`); the rows of a
      // strip that one of them crosses, with `clear` of its height more above and below, are left out, and take the
      // strip's own colours of the clear rows above and below them, in a straight fall from the one to the other.
      // The hour ring's marks (`hour-ring`) are NOT left out: tried (D2092, 4 a, try 2), and on frame 6236, where the
      // pane widens to the frame and no ring is seen, marks of that part still cross the left strip from its head
      // down, so the strip's head took the horizon's colour and stood as a pale band on the frame's head and left
      // side (MEASURED: rows 0 to 7 at 62 against 19.5). A part is to be left out only where it is seen.
      const clear = LOOK.echo?.clear;
      const leftOut = (high: number): [Uint8Array, Uint8Array] | null => {
        if (clear === undefined) return null;
        const seen = window.drawn.readout('frame', 0) as { camera: PointerCamera } | null;
        const format = window.drawn.info().format as { width: number; height: number };
        if (seen === null) return null;
        const marks: [Uint8Array, Uint8Array] = [new Uint8Array(high), new Uint8Array(high)];
        const within: [number, number][] = [[inset / from.width, (inset + strip) / from.width], [1 - (inset + strip) / from.width, 1 - inset / from.width]];
        for (const one of window.drawn.readout('objects', 0) as { part: string; at: { position: [number, number, number]; scale: [number, number, number] }; box: [number, number, number] }[]) {
          if (one.part !== 'platforms' && one.part !== 'small-icons') continue;
          let [x0, x1, y0, y1] = [Infinity, -Infinity, Infinity, -Infinity];
          for (const i of [-0.5, 0.5]) for (const j of [-0.5, 0.5]) for (const k of [-0.5, 0.5]) {
            const at = pointOnFrame([one.at.position[0] + i * one.box[0] * one.at.scale[0], one.at.position[1] + j * one.box[1] * one.at.scale[1], one.at.position[2] + k * one.box[2] * one.at.scale[2]], seen.camera, format.height);
            if (at === null) continue;
            [x0, x1, y0, y1] = [Math.min(x0, at.xPx / format.width), Math.max(x1, at.xPx / format.width), Math.min(y0, at.yPx / format.height), Math.max(y1, at.yPx / format.height)];
          }
          if (x0 > x1) continue;
          const [padX, padY] = [(x1 - x0) * clear, (y1 - y0) * clear];
          within.forEach(([a, b], side) => {
            if (x1 + padX < a || x0 - padX > b) return;
            for (let y = Math.max(0, Math.floor((y0 - padY) * high)); y <= Math.min(high - 1, Math.ceil((y1 + padY) * high)); y += 1) marks[side]![y] = 1;
          });
        }
        return marks;
      };
      /** The rows marked, in a picture `wide` px wide: each column takes a straight fall between the clear rows above and below the run (the mean of three of them). */
      const fillOut = (px: Uint8ClampedArray, wide: number, high: number, mark: Uint8Array): void => {
        for (let y = 0; y < high; y += 1) {
          if (mark[y] === 0) continue;
          let end = y;
          while (end + 1 < high && mark[end + 1] === 1) end += 1;
          for (let x = 0; x < wide; x += 1) for (let c = 0; c < 3; c += 1) {
            const mean = (first: number, last: number): number | null => {
              let [sum, count] = [0, 0];
              for (let k = Math.max(0, first); k <= Math.min(high - 1, last); k += 1) if (mark[k] === 0) { sum += px[(k * wide + x) * 4 + c]!; count += 1; }
              return count > 0 ? sum / count : null;
            };
            const [above, below] = [mean(y - 3, y - 1), mean(end + 1, end + 3)];
            if (above === null && below === null) continue;
            for (let k = y; k <= end; k += 1) px[(k * wide + x) * 4 + c] = above === null ? below! : below === null ? above : above + ((below - above) * (k - y + 1)) / (end - y + 2);
          }
          y = end;
        }
      };
      const calm = LOOK.echo?.calm;
      if (calm) {
        // D2024, 4 (LAB): a plate of the week's row stands in the outer strip and was spread to the frame's side as
        // a pale streak. Each strip is taken as one column, a px per row, and each row is given the middle value
        // (the median, each colour by itself) of the rows within `calm` of the pane's height above and below it:
        // the sky's and the sea's own fall along the height stays, a thing shorter than that reach does not.
        const high = Math.max(1, Math.round(tall));
        const reach = Math.max(1, Math.round((high * calm) / 2));
        const cap = LOOK.echo?.cap;
        const sides: [number, number, number][] = [[inset, 0, mid], [from.width - inset - strip, mid, width - mid]];
        const out = leftOut(high);
        for (const [side, [sx, dx, dw]] of sides.entries()) {
          const col = document.createElement('canvas');
          col.width = 1;
          col.height = high;
          const ink = col.getContext('2d', { willReadFrequently: true });
          if (ink === null) continue;
          ink.imageSmoothingEnabled = true;
          ink.imageSmoothingQuality = 'high';
          ink.drawImage(from, sx, 0, strip, from.height, 0, 0, 1, high);
          const data = ink.getImageData(0, 0, 1, high);
          if (out) fillOut(data.data, 1, high, out[side]!);
          const was = new Uint8ClampedArray(data.data);
          const pile: number[] = [];
          const middleOf = (y: number, value: (k: number) => number): number => {
            pile.length = 0;
            for (let k = Math.max(0, y - reach); k <= Math.min(high - 1, y + reach); k += 1) pile.push(value(k));
            pile.sort((p, q) => p - q);
            return pile[pile.length >> 1]!;
          };
          // `cap` given (D2037, 2 b): only a row that stands paler than its neighbourhood is evened. A row is such a
          // row where its light stands over the neighbourhood's middle light by more than `cap` steps of 255 and by
          // more than three times the neighbourhood's own middle distance from that middle (so the sea's own bands,
          // which make that distance, stay); it and the two rows each side of it take the evened value. Every other
          // row is as the strip gave it.
          let paler: Uint8Array | null = null;
          if (cap !== undefined) {
            const light = (k: number) => 0.299 * was[k * 4]! + 0.587 * was[k * 4 + 1]! + 0.114 * was[k * 4 + 2]!;
            paler = new Uint8Array(high);
            for (let y = 0; y < high; y += 1) {
              const middle = middleOf(y, light);
              const spread = middleOf(y, (k) => Math.abs(light(k) - middle));
              if (light(y) > middle + Math.max(cap, 3 * spread)) for (let k = Math.max(0, y - 2); k <= Math.min(high - 1, y + 2); k += 1) paler[k] = 1;
            }
          }
          for (let y = 0; y < high; y += 1) {
            if (paler !== null && paler[y] === 0) continue;
            for (let c = 0; c < 3; c += 1) data.data[y * 4 + c] = middleOf(y, (k) => was[k * 4 + c]!);
          }
          ink.putImageData(data, 0, 0);
          if (beyond) {
            if (top > 0) pen.drawImage(col, 0, 0, 1, 1, dx, 0, dw, top + 1);
            if (top + tall < rows) pen.drawImage(col, 0, high - 1, 1, 1, dx, top + tall - 1, dw, rows - (top + tall) + 1);
          }
          pen.drawImage(col, 0, 0, 1, high, dx, top, dw, tall);
        }
        return echo;
      }
      if (beyond) {
        for (const [sx, dx, dw] of [[inset, 0, mid], [from.width - inset - strip, mid, width - mid]] as const) {
          if (top > 0) pen.drawImage(from, sx, 0, strip, 1, dx, 0, dw, top + 1);
          if (top + tall < rows) pen.drawImage(from, sx, from.height - 1, strip, 1, dx, top + tall - 1, dw, rows - (top + tall) + 1);
        }
      }
      const out = leftOut(from.height);
      if (out) {
        // The strips as they are (no `calm`), each through a picture of its own px so that the rows left out can be filled.
        const wide = Math.max(1, Math.round(strip));
        for (const [side, [sx, dx, dw]] of ([[inset, 0, mid], [from.width - inset - strip, mid, width - mid]] as const).entries()) {
          const own = document.createElement('canvas');
          own.width = wide;
          own.height = from.height;
          const ink = own.getContext('2d', { willReadFrequently: true });
          if (ink === null) continue;
          ink.drawImage(from, sx, 0, strip, from.height, 0, 0, wide, from.height);
          const data = ink.getImageData(0, 0, wide, from.height);
          fillOut(data.data, wide, from.height, out[side]!);
          ink.putImageData(data, 0, 0);
          pen.drawImage(own, 0, 0, wide, from.height, dx, top, dw, tall);
        }
        return echo;
      }
      pen.drawImage(from, inset, 0, strip, from.height, 0, top, mid, tall);
      pen.drawImage(from, from.width - inset - strip, 0, strip, from.height, mid, top, width - mid, tall);
      return echo;
    }
    echo.width = width;
    echo.height = height;
    pen.imageSmoothingEnabled = true;
    pen.imageSmoothingQuality = 'high';
    pen.drawImage(from, 0, 0, width, height);
    return echo;
  };

  const ready = appReady.then(() => {
    const app = window.drawn;

    // The film draws the app through two calls alone (agreed with the runtime's keeper, Dec 5, 2026): a frame
    // inside or after a move is `setMove` at the film's bars, any other frame is `setAddress` at the film's bars.
    // Neither is given a world time, so on every frame, move or not, the world stands at the address's own instant
    // (the lead's ruling D50: in the film world time comes from the cue sheet, never from the frame number).
    // `frame(n)` of the app is not called anywhere in the film.
    if (typeof (app as AppDrawn).setMove !== 'function') throw new Error('The app\'s `drawn` carries no `setMove`; the film draws its moves through it (src/capture/drawn.ts).');
    const setMove = (app as AppDrawn).setMove!;
    // The cue sheet's events and the hours of the hand are handed over once, here, and held by the runtime: what an
    // event or the hour does on a frame is then a function of the bars the frame hands in, never of a clock.
    if (EVENT_CUES_IN_THE_APP) {
      const setCues = (app as AppDrawn).setCues;
      if (typeof setCues !== 'function') throw new Error('EVENT_CUES_IN_THE_APP is true and the app\'s `drawn` carries no `setCues`.');
      setCues(cuesForTheApp());
    }
    if (HAND_SCRIPT_IN_THE_APP) {
      const setHand = (app as AppDrawn).setHand;
      if (typeof setHand !== 'function') throw new Error('HAND_SCRIPT_IN_THE_APP is true and the app\'s `drawn` carries no `setHand`.');
      setHand(filmHand());
    }
    /**
     * The earliest instant each of the table's moves was seen ended, in motion bars. A move that has ended stays
     * ended, so what is drawn for a frame does not turn on which frames came before it: before the instant is known
     * the frame is drawn through the move and then, the app saying the move is over, by its address alone; after, by
     * its address alone at once.
     */
    const endSeen = new Map<string, number>();
    const moveKey = (move: FilmMove) => `${move.cue}|${move.from}|${move.to}`;
    /** The beats the app itself makes each size step, asked once (see `pacedStart`). */
    const paceSeen = new Map<string, number>();
    const moveOver = (move: FilmMove, bars: number) => moveEndBars(move) !== null ? bars >= moveEndBars(move)! : bars >= (endSeen.get(moveKey(move)) ?? Infinity);
    /** Draws the app for film frame n at an address: the film's own, or the same at a pane's own size. */
    /**
     * `fit`, where given, sets the app's pixel ratio for the frame the app has at this instant, before the frame is
     * drawn: with no size named, the address's own; inside a size move, the size the move itself gives.
     */
    const drawApp = async (
      n: number,
      address: string,
      fit: (size: { width: number; height: number } | null) => Promise<void> = async () => {},
      scout: () => Promise<void> = async () => {},
    ) => {
      const named = (one: string) => (ADDRESS_NAMES_IN_THE_APP ? withCaptureNames(one, n) : one);
      const move = moveAt(n);
      const bars = motionBars(n);
      if (!move) {
        await fit(null);
        await app.setAddress(named(address), null, bars);
        return;
      }
      // A move that is over holds nothing (Q26 of Dec 5, 2026: `setMove` puts the interface on `move.to`, so after
      // the move into the Map every later step of the hours read the hour the move arrived at). From its end on the
      // film gives the instant's address by `setAddress` alone. The end is `startedAtBars + lengthBeats / 4` where the
      // film wrote the length; where the motion table writes it, the app says so itself (`info().move` is null).
      if (moveOver(move, bars)) {
        await fit(null);
        await app.setAddress(named(address), null, bars);
        return;
      }
      const sizeMove = sizeOf(move.from) !== sizeOf(move.to);
      // A pane of its own size is in the film's move at its own size (the desk's three screens change kind together).
      const own = sizeOf(address);
      const at = (one: string) => (sizeMove || own === null ? one : atSize(one, own));
      // A size step is handed as a fitted move (src/film/moves.ts, `FilmMove.fit`).
      let asked: { from: string; to: string; startedAtBars: number; lengthBeats: number | null; fit?: boolean } =
        { from: at(move.from), to: at(move.to), startedAtBars: move.startedAtBars, lengthBeats: move.lengthBeats, ...(move.fit ? { fit: true } : {}) };
      if (sizeMove && move.lengthBeats !== null && !SET_MOVE_CARRIES_THE_FRAME) {
        // The app may still make a size step longer than the beats the cues give it (an app that does not know `fit`:
        // the ring's leaving was 6 beats for 2).
        // The film then runs it at the pace that ends it on the film's own end, so the pane arrives on the cue. The
        // app's length is asked once a move, one beat in.
        let appBeats = paceSeen.get(moveKey(move));
        if (appBeats === undefined) {
          await scout();
          await setMove({ ...asked, startedAtBars: bars - 0.25 }, null, bars);
          appBeats = beatsFromShare((app.info().move as { share?: number } | null)?.share) ?? move.lengthBeats;
          paceSeen.set(moveKey(move), appBeats);
        }
        asked = { ...asked, startedAtBars: pacedStart(move.startedAtBars, move.lengthBeats, bars, appBeats) };
      }
      // The app's own frame and its interface follow `setAddress` alone (src/app/main.tsx, measured Dec 5, 2026:
      // through a size move the frame kept the size of the last address and cut the canvas off). So that a frame
      // stays a function of its number, the film first gives the app the address of this instant (in a size move,
      // at the size the move itself gives), then asks for the move. The first calls go when the app's `setMove`
      // carries its frame and interface with it.
      if (SET_MOVE_CARRIES_THE_FRAME) {
        await fit(null);
        await setMove({ ...asked, from: named(asked.from), to: named(asked.to) }, null, bars);
        return;
      }
      // Of the draws of a frame inside a move only the last is the frame's picture. The ones before it tell the film
      // the frame the move gives and tell the app the instant's address; their pixels are thrown away. They are drawn
      // small (`scout`, FILM_SCOUT_RATIO) and the last alone at the pane's own pixels (Dec 12, 2026, MEASURED in
      // Preview 12: a frame of a size step took about 19 s in software, three whole draws).
      await scout();
      let given = address;
      let frame: { width: number; height: number } | null = null;
      if (sizeMove) {
        await setMove(asked, null, bars);
        const now = app.info().format as { width: number; height: number };
        given = withSize(address, now.width, now.height);
        frame = { width: now.width, height: now.height };
      }
      await app.setAddress(named(given), null, bars);
      // The pixel ratio follows the frame the move gives, not the address's (Dec 11, 2026: the pane was scaled by
      // the move's own height and drawn at the ratio of the address's, so from the first frame of a size step the
      // picture was resampled by up to 2% and went soft).
      await fit(frame);
      await setMove(asked, null, bars);
      if (move.lengthBeats === null && app.info().move === null) {
        // The table's move has ended by this instant: the frame is the address's own, and so is every later one.
        endSeen.set(moveKey(move), Math.min(bars, endSeen.get(moveKey(move)) ?? Infinity));
        await app.setAddress(named(address), null, bars);
      }
    };

    const showApp = async (state: ShotState, n: number) => {
      if (state.address === null || state.appFrame === null || state.camera.pane === null) {
        appBox.style.visibility = 'hidden';
        paneShown = null;
        return;
      }
      const paneHeight = state.camera.pane.height;
      const base = state.appFrame;
      // The app is drawn at the size it is shown, up to the most pixels it is drawn at (APP_PIXELS_MOST). The size is
      // the app's frame of the instant: the address's own, or inside a size step the one the move gives.
      const fit = async (size: { width: number; height: number } | null) => {
        const frame = size ?? base;
        const ratio = appPixelRatio(window.devicePixelRatio, paneHeight, frame, size !== null);
        if (ratio !== ratioNow) {
          await app.setFormat({ width: base.width, height: base.height, pixelRatio: ratio });
          ratioNow = ratio;
        }
      };
      // A draw whose pixels are thrown away is drawn small; `fit` puts the pane's own ratio back before the last.
      const scout = async () => {
        if (ratioNow !== FILM_SCOUT_RATIO) {
          await app.setFormat({ width: base.width, height: base.height, pixelRatio: FILM_SCOUT_RATIO });
          ratioNow = FILM_SCOUT_RATIO;
        }
      };
      await drawApp(n, state.address, fit, scout);
      // Through a size step the app's frame follows the move and the film reads it back: the pane keeps its centre
      // and its height on the film frame and takes the shape of the app's own frame.
      let pane = state.camera.pane;
      let size = state.appFrame;
      const format = app.info().format as { width: number; height: number };
      const stepping = format.width !== size.width || format.height !== size.height;
      if (stepping) {
        const width = (pane.height * format.width) / format.height;
        pane = { x: pane.x + (pane.width - width) / 2, y: pane.y, width, height: pane.height };
        size = { width: format.width, height: format.height };
      }
      appBox.style.width = `${size.width}px`;
      appBox.style.height = `${size.height}px`;
      paneShown = pane;
      let put = `translate(${pane.x}px,${pane.y}px) scale(${pane.height / size.height})`;
      if (stepping) {
        // Inside a size step the frame is no whole number of px and the pane's corner fell between two pixels, so the
        // whole picture was resampled and went soft from the step's first frame (Dec 11, 2026). The pane is put so
        // each pixel the app drew falls on one pixel of the film, about the same centre.
        const canvas = appBox.querySelector('canvas');
        const snap = canvas === null ? null : snappedPane(window.devicePixelRatio, pane, pane.height / size.height, { width: canvas.width, height: canvas.height }, { width: canvas.offsetWidth, height: canvas.offsetHeight });
        if (snap) {
          put = `translate(${snap.x}px,${snap.y}px) scale(${snap.scaleX},${snap.scaleY})`;
          paneShown = { x: snap.x, y: snap.y, width: size.width * snap.scaleX, height: size.height * snap.scaleY };
        }
      }
      appBox.style.transform = put;
      // The pane's corner keeps its device's roundness on the frosted stage, with a line of light round its edge.
      const frost = state.layer.stage;
      // On the phone's glass the pane has the phone's own corner (the solid's corner is drawn about the same centre).
      const onPhone = state.layer.phone !== null && state.layer.phone.screen === 'app';
      appBox.style.borderRadius = frost ? `${frost.corner / (pane.height / size.height)}px` : onPhone ? `${STAGE.corner.iphone}px` : '0';
      appBox.style.overflow = frost || onPhone ? 'hidden' : 'visible';
      // On the stage the pane has a line of light round its edge, a shadow under it and its own light round it.
      const perK = 1 / (pane.height / size.height);
      appBox.style.boxShadow = frost
        ? `0 0 0 ${perK}px ${edgeCss(frost.line ?? 1)},0 ${STAGE.shadow.down * perK}px ${STAGE.shadow.blur * perK}px ${STAGE.shadow.colour},0 0 ${STAGE.halo.blur * perK}px ${STAGE.halo.colour}`
        : 'none';
      // LAB (D1989, 4 b and d): on the stage the pane's edge is soft (STAGE.feather); the mask takes the lines too.
      const feather = frost ? featherCss(paneShown ?? pane, pane.height / size.height, frost.fall) : null;
      if (feather) {
        appBox.style.boxShadow = 'none';
        appBox.style.borderRadius = '0';
      }
      appBox.style.setProperty('-webkit-mask-image', feather ?? 'none');
      appBox.style.setProperty('mask-image', feather ?? 'none');
      appBox.style.setProperty('-webkit-mask-composite', feather ? 'source-in' : 'source-over');
      appBox.style.setProperty('mask-composite', feather ? 'intersect' : 'add');
      appBox.style.setProperty('-webkit-mask-repeat', 'no-repeat');
      appBox.style.setProperty('mask-repeat', 'no-repeat');
      appBox.dataset.interface = state.interface ? 'on' : 'off';
      // In the dive the interface leaves by degrees (INTERFACE_LEAVES) and on the way back it is let through by
      // degrees (INTERFACE_RETURNS), a stand-in for the app's `unform` and `form`.
      appBox.style.setProperty('--film-interface', String(interfaceShown(n)));
      appBox.style.visibility = 'visible';
    };

    // The home screen's icon (kit/spec/MOTION.md, 10: "The app's icon is the build's own render of its glass cloud
    // on the deep sky"): the app's own picture of the frame it arrives on (`HOME_SCREEN.iconPicture.cue`), drawn once a page,
    // before the first frame that shows the icon, and kept. A frame's picture stays a function of its number: the
    // icon's is the same frame of the app whichever film frame asks first.
    let iconPicture: HTMLCanvasElement | null = null;
    const takeIcon = async (): Promise<HTMLCanvasElement | null> => {
      if (iconPicture) return iconPicture;
      if (!HOME_SCREEN.iconPicture.on) return null;
      const at = cueFrame(HOME_SCREEN.iconPicture.cue);
      await showApp(shotState(at), at);
      const from = appBox.querySelector('canvas');
      if (from === null || from.width === 0 || from.height === 0 || appBox.style.visibility !== 'visible') return null;
      const made = document.createElement('canvas');
      made.width = from.width;
      made.height = from.height;
      const pen = made.getContext('2d');
      if (pen === null) return null;
      pen.drawImage(from, 0, 0);
      iconPicture = made;
      return made;
    };

    const film: FilmDrawn = {
      ...app,
      ready,
      film: describe,
      filmState: (frame) => ({ ...shotState(frame), timeline: timelineAt(frame), move: moveAt(frame), motionBars: motionBars(frame) }),
      promptState: (frame) => promptState(frame),
      filmTexts: () => layer.textsOnPage(),
      info: () => ({ ...app.info(), street, film: { frame: filmFrame, part: filmFrame === null ? null : timelineAt(filmFrame).part.id, shot: filmFrame === null ? null : timelineAt(filmFrame).shot.shot, promptFrame: promptFrameNow } }),
      usePanes(base, frames) {
        panesFrom = { base, frames };
      },
      async paneFrame(name, n) {
        const pane = shotState(n).layer.devices.find((device) => device.name === name);
        if (!pane) return null;
        // The pane alone: the app's own frame at the pane's own size, one drawn pixel to a CSS px, nothing of the film over it.
        under.replaceChildren();
        over.replaceChildren();
        const paneFormat = (pixelRatio: number) => app.setFormat({ width: pane.size.width, height: pane.size.height, pixelRatio });
        await paneFormat(1);
        ratioNow = null;
        let small = false;
        await drawApp(
          n,
          pane.address,
          async () => {
            if (small) await paneFormat(1);
            small = false;
          },
          async () => {
            if (!small) await paneFormat(FILM_SCOUT_RATIO);
            small = true;
          },
        );
        appBox.style.width = `${pane.size.width}px`;
        appBox.style.height = `${pane.size.height}px`;
        appBox.style.transform = 'none';
        appBox.style.borderRadius = '0';
        appBox.style.overflow = 'visible';
        appBox.style.boxShadow = 'none';
        appBox.dataset.interface = 'on';
        appBox.style.setProperty('--film-interface', '1');
        appBox.style.visibility = 'visible';
        filmFrame = n;
        promptFrameNow = null;
        await shown();
        return { name, frame: n, address: pane.address, width: pane.size.width, height: pane.size.height };
      },
      async frame(n) {
        const state = shotState(n);
        // The home screen's icon is the app's own picture of its first frame: taken before this frame's own draw, and
        // from the home screen's first frame on (not from the icon's), so every frame of it leaves the app as it found it.
        const icon = state.part === 'home' || state.layer.icon ? await takeIcon() : null;
        await showApp(state, n);
        const pictures: Record<string, HTMLImageElement> = {};
        for (const device of state.layer.devices) {
          if (!panesFrom || !panesFrom.frames[device.name]?.includes(n)) continue;
          const picture = new Image();
          picture.src = `${panesFrom.base}/${device.name}/f${String(n).padStart(6, '0')}.jpg`;
          await picture.decode();
          pictures[device.name] = picture;
        }
        // The frosted stage shows the app's own colours of this frame and a line of light on the pane's edge.
        const frosted = state.layer.stage !== null || (state.layer.frost ?? 0) > 0;
        layer.draw(state, pictures, frosted ? { echo: takeEcho(), bars: motionBars(n), pane: paneShown } : undefined, icon);
        // The ripple of a touch goes where the app says the touched control is (`info().touch`, the centre of the
        // part the screen marks); while the app marks none it stays where the film put it.
        const touched = state.layer.touch && state.address !== null && state.appFrame !== null && state.camera.pane !== null
          ? ((app.info() as { touch?: { x: number | null; y: number | null } | null }).touch ?? null) : null;
        const ripple = over.querySelector<HTMLElement>('[data-film="touch"]');
        // Before the tap the app marks no touch: the ring that closes on NOW is put on the word's own mark on the page.
        if (state.layer.touch && (state.layer.touch.kind === 'gather' || state.layer.touch.kind === 'release') && ripple && appBox.style.visibility === 'visible') {
          // Letting go of the ring's point, the film's ring stays on the point's own mark.
          const word = appBox.querySelector<HTMLElement>(`[data-touch="${state.layer.touch.kind === 'gather' ? 'now' : 'ring'}"]`);
          if (word) {
            const [w, s] = [word.getBoundingClientRect(), stage.getBoundingClientRect()];
            ripple.style.left = `${w.left + w.width / 2 - s.left - ripple.offsetWidth / 2}px`;
            ripple.style.top = `${w.top + w.height / 2 - s.top - ripple.offsetHeight / 2}px`;
            ripple.dataset.at = 'the app';
          }
        }
        if (touched && touched.x !== null && touched.y !== null && ripple && state.camera.pane && state.appFrame) {
          // The app measures on the page (src/app/main.tsx, bounding boxes), so its answer is already in film px
          // from the corner of its own frame, whatever the film's scale of the pane.
          ripple.style.left = `${state.camera.pane.x + touched.x - ripple.offsetWidth / 2}px`;
          ripple.style.top = `${state.camera.pane.y + touched.y - ripple.offsetHeight / 2}px`;
          ripple.dataset.at = 'the app';
        }
        // The thumb rides the app's own mark (`data-touch="ring"`, the ring's point of light; `data-touch="now"`):
        // from its rest to the mark's place on the page by the share the frame's state gives. With no mark on the
        // page it stays where the film put it.
        const thumb = state.layer.bodies?.thumb ?? null;
        const thumbBox = over.querySelector<HTMLElement>('[data-film="thumb"]');
        if (thumb && thumb.on && thumbBox && appBox.style.visibility === 'visible') {
          const mark = appBox.querySelector<HTMLElement>(`[data-touch="${thumb.on}"]`);
          if (mark) {
            const [m, s] = [mark.getBoundingClientRect(), stage.getBoundingClientRect()];
            const to = { x: m.left + m.width / 2 - s.left, y: m.top + m.height / 2 - s.top };
            thumbBox.style.left = `${thumb.rest.x + (to.x - thumb.rest.x) * thumb.reach - thumb.radius}px`;
            thumbBox.style.top = `${thumb.rest.y + (to.y - thumb.rest.y) * thumb.reach - thumb.radius}px`;
            thumbBox.dataset.at = 'the app';
          }
        }
        filmFrame = n;
        promptFrameNow = null;
        await shown();
      },
      async promptFrame(n) {
        const state = promptState(n);
        appBox.style.visibility = 'hidden';
        layer.drawPrompt(state);
        filmFrame = null;
        promptFrameNow = n;
        await shown();
      },
    };
    window.drawn = film;
  });
  ready.catch(() => undefined);
}

void start();
