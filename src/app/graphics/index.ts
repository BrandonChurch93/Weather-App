// Visitor-only. No world, Three, config data or clock in the startup graph.
import type { Level } from '../../core/config';
import { heavier, lighter } from '../level';

export type GraphicsFallback = 'no-webgl2' | 'software' | 'context-lost' | 'slow' | 'stalled' | 'asked';
export type GraphicsMode = Level | 'light';

// Cap the whole pass, not just DPR: even DPR 1 is eight megapixels on a 4K
// display. Layout, text, hit testing and the recording buffer are unaffected.
const budget = {
  high:   { pixels: 2_100_000, dpr: 2,    floor: 49 },
  medium: { pixels: 1_100_000, dpr: 1.35, floor: 37 },
  low:    { pixels:   520_000, dpr: 1,    floor: 25 },
};

/**
 * THE START PROBE. The level a page starts at is a guess from the device's memory and cores; the first frames the
 * card finishes say what it can draw. The first judgement is made on a short window (`PROBE_SECONDS`, at least
 * four frames), and a second like it where the first was under the level's floor: the two step the level down there
 * and then (under 22 a second, to the lightest), where the standing rule waits for two windows of 0.85 s. A step the
 * probe took is not held against the level it left: full-rate frames climb back (`CLIMB_SECONDS`). The page holds
 * its work behind the picture until the probe has judged (src/app/main.tsx).
 *
 * ONE SHORT WINDOW UNDER THE FLOOR DOES NOT STEP THE LEVEL DOWN: A SECOND ONE IS ASKED (the lead's order of Dec 29,
 * 2026, 12:12 PM MST: "a visitor should not stay on medium for the whole visit because of one slow first frame").
 * STATED by the lead's log of that day (a rented Tesla T4, a first visit, the cloud's own sculpture in the frame):
 * 16 frames drawn in 0.36 s, 12 to 17 ms apart but for one 91 ms; "level to medium" followed, and the card then held
 * 58.2 frames a second out of sight at that level. (The rate the probe counted was not in the log; it is in the
 * notes from this day on. Frames the card finishes in one tick count as one, so a hole is followed by a count that
 * runs low, and 0.35 s holds too few frames to carry both.) So a first window under the floor decides nothing,
 * however far under: the next `PROBE_SECONDS` do, and the level steps down only where they are under it too.
 * MEASURED Dec 29, 2026 (software drawing, 9 visits): the probe read 25.7 then 58.1, 31.2 then 43.7 and 36.8 then
 * 41.7 frames a second at medium (37 asked) in three of them, which one window would have stepped to low; and 9.7
 * and 15.7 in one window in two more, which went to low at once and climbed back 5 s after the picture stood.
 * A card that is too slow for the level is found one window later than before; one that hitched once is left alone.
 */
export const PROBE_SECONDS = 0.35;
/**
 * A SECOND WINDOW JUST UNDER THE FLOOR ASKS FOR A THIRD (root's order of Dec 30, 2026, 6:52 AM MST, item 5). Where the
 * probe's second window is under the level's floor by no more than `PROBE_BAND` (45 to under 49 a second at high, 33
 * to under 37 at medium), one more `PROBE_SECONDS` window is taken behind the simple picture, and the level steps down
 * only where that third window is under the floor too (by the same rule as the second: under 22 a second, to the
 * lightest). Every other case is as before, and no level change is moved into sight: a load in the band spends one
 * more window behind the simple picture. MEASURED on a rented Tesla T4 (round 38's default-map timing runs, AB39 to
 * AB48, 95 loads with a start probe): all 10 warm start steps had a second window of 45.6 to 48.4 and each climbed
 * back to high 12 to 67 s later; 8 of the 23 cold steps had 45.0 to 48.3. Not at the lightest level, where the probe
 * steps nothing down.
 */
export const PROBE_BAND = 4;
/**
 * THE CLIMB BACK. Frames at `CLIMB_FPS` or more, with no window under it between them, for so many seconds: the
 * level steps up one, where the standing rule has not left that level for good. After the probe's own step, a few
 * seconds (the lead, the same order: "a step back up to high once program building has finished and the frame rate
 * has held, say 55+ fps for a few seconds, with a guard so it cannot flap"); for a level the page never drew at,
 * ten, as before. The seconds are counted over the views a visitor passes through: before this day every arrival
 * at a view began the count anew (`reset`), and a visitor who tapped every few seconds never reached it. They
 * hold only windows the page hands in, which are none while a view changes or a program is built (`recount`,
 * `reset`), so the level climbs with the picture at rest. THE GUARD: each level is climbed to once a visit at the
 * most. A level the visit climbed to and the standing rule then left is left for good (`left`); so is one left at
 * under 12 frames a second, and one the page itself left (`lighten`). The standing rule's first step down from a
 * level the page began at is not: STATED by the lead, Dec 29, 2026, 12:47 PM MST (a rented Tesla T4, a visit made
 * before, a tablet), "started high, reached 3D at high, and stepped to medium during the walk", and stayed there.
 * Such a level is climbed back to after the ten seconds, once, and a second step down from it is for good.
 */
export const CLIMB_FPS = 55;
export const CLIMB_SECONDS = { afterProbe: 4, other: 10 };
/** The rate a level is left under (the start probe and the standing rule). */
export const levelFloor = (level: Level): number => budget[level].floor;

/**
 * `handheld` (a phone or a tablet: a coarse pointer and no hover): the picture is drawn in no more pixels than the
 * middle level's, whatever the level (the lead's orders of Dec 28, 2026, 5:21 and 6:18 PM MST: "cap device pixel
 * ratio on phones and tablets"). A phone's display counts three pixels a point and a tablet's two, and its card is a
 * fraction of a desktop's: at the heavy level a 393 by 852 phone was drawn in 1.34 million pixels and an 820 by 1180
 * tablet in 2.1 million; capped they are 0.61 and 1.1 million. Type, layout and the simple pictures are not the canvas's.
 */
export function visitorRatio(level: Level, width: number, height: number, dpr: number, handheld = false): number {
  const w = Math.max(1, width), h = Math.max(1, height);
  const { pixels, dpr: cap } = handheld && level === 'high' ? budget.medium : budget[level];
  return Math.min(dpr > 0 ? dpr : 1, cap, 4096 / Math.max(w, h), Math.sqrt(pixels / (w * h)));
}

/** What three's renderer asks the card for as it is made (WebGLExtensions `init`), then at its first target and its first program. */
const FIRST_ASKED = ['EXT_color_buffer_float', 'WEBGL_clip_cull_distance', 'OES_texture_float_linear', 'EXT_color_buffer_half_float', 'WEBGL_multisampled_render_to_texture', 'WEBGL_render_shared_exponent', 'EXT_texture_filter_anisotropic', 'KHR_parallel_shader_compile'] as const;

// Request the actual canvas once. The runtime reuses this context, so the
// options match core/renderer. Live layout transitions also read the old frame.
function acquire(canvas: HTMLCanvasElement, forced: boolean): WebGL2RenderingContext | null {
  try {
    return canvas.getContext('webgl2', {
      alpha: false, antialias: false, depth: true, stencil: false, premultipliedAlpha: true,
      preserveDrawingBuffer: true, powerPreference: 'high-performance', failIfMajorPerformanceCaveat: !forced,
    });
  } catch { return null; }
}

function software(gl: WebGL2RenderingContext): boolean {
  try {
    const debug = gl.getExtension('WEBGL_debug_renderer_info');
    const name = gl.getParameter(debug?.UNMASKED_RENDERER_WEBGL ?? gl.RENDERER);
    return /swiftshader|llvmpipe|softpipe|software|lavapipe|swrast|basic render driver|warp rasterizer/i.test(name);
  } catch { return false; } // Masked GPU names: rely on completed frames.
}

/** Whether the address asks for the simple pictures (`?graphics=light`, before or after the `#`). */
export function simplePicturesAsked(href: string): boolean {
  return /[?&]graphics=light(?:&|#|$)/.test(href);
}

/** Whether the address asks for the 3D picture whatever the machine (`?graphics=force`, a check's own word). */
export function forcedPictureAsked(href: string): boolean {
  return /[?&]graphics=force(?:&|#|$)/.test(href);
}

/** Call before importing the runtime. Initial failure is returned by mode();
 * the callback is for later failures only. Stop scheduling work and dispose
 * the runtime before calling dispose(). A retry must use a new canvas. */
export function createVisitorGraphics(canvas: HTMLCanvasElement, onFallback: (reason: GraphicsFallback) => void, simpleAsked = false) {
  const doc = canvas.ownerDocument;
  // A check's own word (`graphics=force` in the address): draw the 3D picture on a machine that draws in software,
  // and never leave it for being slow. For measuring the warm-up and the page moves where no GPU exists.
  const href = doc.defaultView?.location?.href ?? '';
  const forced = forcedPictureAsked(href);
  // The other word (`graphics=light`): the simple pictures on any machine. The canvas is not asked at all, so the 3D
  // picture and its program have no part in the page: a visit that lags with it and not without it lags in the 3D.
  const simple = simpleAsked || simplePicturesAsked(href);
  const gl = simple ? null : acquire(canvas, forced);
  const device = doc.defaultView?.navigator as (Navigator & { deviceMemory?: number }) | undefined;
  const memory = device?.deviceMemory ?? Infinity;
  const cores = device?.hardwareConcurrency || Infinity;
  let handheld = false;
  try { handheld = doc.defaultView?.matchMedia?.('(pointer: coarse) and (hover: none)').matches === true; } catch { /* No media queries: not held in a hand, as far as the page can tell. */ }
  let level: Level = memory <= 2 || cores <= 2 ? 'low' : memory <= 4 || cores <= 4 ? 'medium' : 'high';
  let reason: GraphicsFallback | null = simple ? 'asked' : !gl ? 'no-webgl2' : gl.isContextLost() ? 'context-lost' : !forced && software(gl) ? 'software' : null;
  // A canvas that will not be drawn on gives its context back at once: a software drawer holds a whole drawing
  // surface for it otherwise, beneath the simple pictures, for as long as the page is open.
  if (reason === 'software') { try { gl?.getExtension('WEBGL_lose_context')?.loseContext(); } catch { /* It is not ours to keep either way. */ } }
  let disposed = false;
  let primed = 0;
  let last: number | null = null;
  let waitingSince: number | null = null;
  let gaps: number[] = [];
  let elapsed = 0, under = 0, over = 0, changes = 0;
  let rate: number | null = null;
  let longFrames = 0, measured = 0;
  let probing = true, judged = false, probeStep: Level | null = null;
  /** The rates of the start probe's windows, in order: one, or two where the first was under the floor, or three where the second was just under it (`PROBE_BAND`). */
  const probeRates: number[] = [];
  /** The last change of level the frames made, for a check's notes: from which level, at what rate, by which rule. */
  let step: { from: Level; rate: number; by: 'probe' | 'rule' | 'climb' } | null = null;
  const left = new Set<Level>();
  /** The levels this visit climbed to (`CLIMB_SECONDS`, the guard). */
  const climbed = new Set<Level>();
  const mode = (): GraphicsMode => reason || disposed ? 'light' : level;
  /** The window in hand is dropped, with the count of windows under the floor. The seconds of full-rate frames are kept (`CLIMB_SECONDS`). */
  function reset() {
    last = rate = waitingSince = null;
    gaps = [];
    elapsed = under = 0;
  }
  /** As `reset`, and the full-rate seconds too: the level changed, or the page was out of sight. */
  function anew() {
    reset();
    over = 0;
  }
  function fallback(why: GraphicsFallback) {
    if (reason || disposed) return;
    reason = why;
    onFallback(why);
  }
  // Don't revive a stale world over a newer place or route on restoration.
  const lost = () => fallback('context-lost');
  if (!reason) {
    canvas.addEventListener('webglcontextlost', lost);
    doc.addEventListener('visibilitychange', anew);
  }

  // Check at warm-up slice and fence boundaries. Use the live wall clock,
  // not the motion clock (which can be held waiting for the very same GPU).
  // No extra timers, readPixels, finish() or second animation loop.
  function active(nowSeconds: number): boolean {
    if (mode() === 'light') return false;
    if (gl?.isContextLost()) fallback('context-lost');
    else if (!doc.hidden) {
      waitingSince ??= nowSeconds;
      if (!forced && nowSeconds - waitingSince >= (last === null ? 12 : 4)) fallback('stalled');
    }
    return mode() !== 'light';
  }

  // Pass only completed frames (not animation ticks). The first completion
  // establishes a baseline. Trim the largest interval in each independent
  // window so a single shader stall cannot permanently lower a tier.
  function completed(nowSeconds: number): boolean {
    if (mode() === 'light' || doc.hidden || !Number.isFinite(nowSeconds)) return false;
    if (last !== null && nowSeconds <= last) return false;
    const start = last;
    last = waitingSince = nowSeconds;
    if (start === null) return false;
    const dt = nowSeconds - start;
    measured++;
    if (dt > 0.05) longFrames++;
    gaps.push(dt);
    elapsed += dt;
    if (gaps.length < 4 || (elapsed < (probing ? PROBE_SECONDS : 0.85) && gaps.length < 256)) return false;
    const first = probing;
    const sampled = elapsed - Math.max(...gaps);
    rate = (gaps.length - 1) / sampled;
    gaps = [];
    elapsed = 0;
    const short = rate < budget[level].floor;
    if (first) {
      probeRates.push(rate);
      // The probe's first window under the floor decides nothing, however far under: a second is asked (above).
      if (short && probeRates.length < 2) return false;
      // A second window just under the floor decides nothing either: a third is asked (`PROBE_BAND`, above).
      if (short && probeRates.length === 2 && level !== 'low' && rate >= budget[level].floor - PROBE_BAND) return false;
    }
    probing = false;
    judged = true;
    under = short ? (first ? 1 : under + 1) : 0;
    over = rate >= CLIMB_FPS ? over + sampled : 0;
    const up = heavier(level);
    let next: Level | null = level;
    if (under >= 2 || rate < 12 || (first && under >= 1 && level !== 'low')) {
      next = level !== 'low' && rate < 22 ? 'low' : lighter(level);
      // The probe's own step is not for good, nor the standing rule's first from a level the page began at (the guard, above).
      if (first && under < 2 && rate >= 12) probeStep = level; else if (rate < 12 || climbed.has(level)) left.add(level);
    } else if (up && !left.has(up) && over >= (probeStep === up ? CLIMB_SECONDS.afterProbe : CLIMB_SECONDS.other)) next = up;
    if (next === null) {
      if (forced) return false;
      fallback('slow');
      return false;
    }
    if (level === next) return false;
    step = { from: level, rate, by: next === up ? 'climb' : first ? 'probe' : 'rule' };
    if (next === up) climbed.add(next);
    level = next;
    changes++;
    anew();
    return true;
  }
  return {
    mode, level: () => level, reset, active, completed,
    /**
     * The frames drawn now are not the card's rate at rest (a change of view; programs being built behind the page):
     * the window in hand is dropped and the next begins at the next frame finished. Unlike `reset`, the watch for a
     * card that stopped answering goes on from the last frame it finished (`active`).
     */
    recount: () => { last = null; gaps = []; elapsed = 0; },
    /**
     * The card answered with something that is no frame: a program it had been asked for is built and read, or a
     * frame handed to it as a try came back, behind the simple picture, where no frame is drawn between two of them.
     * The watch for a card that stopped answering (`active`) begins anew from here. STATED by the lead's log of
     * Dec 29, 2026, 3:46 AM MST (a rented Tesla T4, a phone with nothing kept by the driver): "the simple pictures
     * from here on (stalled)" 12.0 s after the start probe, 51 of 72 programs built, the card at some 350 ms a
     * program and answering all the while; the 3D picture never came. Before that day a frame was drawn between two
     * doors and each one finished said as much.
     */
    answered: () => { waitingSince = null; },
    /**
     * The card is asked ahead for what the renderer asks of it (three's own list of extensions, WebGLExtensions
     * `init`, and the two its first target and first program ask for), one a call, in turns of the page's own before
     * the renderer is made: MEASURED Dec 28, 2026 (software drawing, 820 by 1180 at 2), the first of them was 195 to
     * 224 ms of the one 396 to 465 ms task that made the renderer, and one more was 21 to 32 ms of the task that made
     * the world's pipeline; asked again each is nothing. Nothing is drawn or changed by it. True: there is one more to ask.
     */
    prime: (): boolean => {
      if (!gl || reason || disposed || primed >= FIRST_ASKED.length) return false;
      try { gl.getExtension(FIRST_ASKED[primed]); } catch { /* The renderer asks again itself. */ }
      primed += 1;
      return primed < FIRST_ASKED.length;
    },
    /** The page's own verdict (src/app/main.tsx, `judgeCard`): the simple pictures from here on, as for any later failure. Never under `graphics=force`. */
    leave: (why: GraphicsFallback) => { if (!forced) fallback(why); },
    /** The page's own step down, for good (`judgeCard`: a level the card draws above its floor and under the rate the page asks before it shows the picture). False at the lightest level, and under `graphics=force`. */
    lighten: (): boolean => {
      const next = lighter(level);
      if (forced || reason || disposed || next === null) return false;
      left.add(level);
      level = next;
      changes++;
      anew();
      return true;
    },
    /** Whether the first frames have been judged (the start probe): true for good after the first window, and where nothing is drawn by the card. */
    judged: () => judged || mode() === 'light',
    ratio: (width: number, height: number, dpr: number) => visitorRatio(level, width, height, dpr, handheld),
    read: () => ({ mode: mode(), reason, rate, changes, measured, longFrames, judged, probeStep, probeRates: [...probeRates], step, handheld }),
    dispose() {
      if (disposed) return;
      disposed = true;
      canvas.removeEventListener('webglcontextlost', lost);
      doc.removeEventListener('visibilitychange', reset);
      try {
        if (gl && !gl.isContextLost()) gl.getExtension('WEBGL_lose_context')?.loseContext();
      } catch { /* Context already gone or extension disabled. */ }
    },
  };
}

export type VisitorGraphics = ReturnType<typeof createVisitorGraphics>;
