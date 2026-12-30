// The cover a visitor meets at the first paint (index.html, `#boot`), and the curtain over the readings.
//
// THE COVER is drawn by the document itself, before any program arrives: the field, the sun behind the glass cloud, the
// name and one polite line. The document's own short script holds its hands under `window.__boot`; this file is the
// typed way to them. A page that has no cover (a capture, a probe, the film in the page, a Showcase day: the
// document removes it before its first paint) is handed hands that do nothing.
//
// THE CURTAIN is one word on the root element, `data-readings`: `out` and the page's type is not seen (the artwork
// stands alone), `in` and it comes by a short fade, no word at rest. The rule it keeps: NO READING IS SEEN BEFORE THE
// ARTWORK IT STANDS ON. The tabs and the search field are not readings and stay (src/app/visitor.css).

/** The longest the cover waits for the forecast of the place before it leaves with what is on hand, ms. */
export const FORECAST_DEADLINE_MS = 12_000;
/** The longest the cover waits for the picture before it leaves onto the light scene, ms. */
export const GRAPHICS_DEADLINE_MS = 12_000;
/** A forecast that came late leaves the picture this long to follow it (the kind names the sculpture), ms. */
export const GRAPHICS_AFTER_FORECAST_MS = 3_000;
/** The most the work behind the picture waits for the start probe's judgement (src/app/graphics/index.ts), seconds from the first page whole. */
export const PROBE_MOST_SECONDS = 2.5;
/** A slice behind the picture that held the page this long begins the level's count of frames anew: its time is not the card's. */
export const SLICE_COUNTS_MS = 2;
/** Whatever is lacking, the cover has left by now, ms from the place's choice. */
export const COVER_MOST_MS = 16_000;
/** While the cover stands, the views one tap away are made behind it until this long after the place's choice, ms. */
export const SOON_BUDGET_MS = 6_000;
/** The readings' fade out before the page moves, ms (src/app/visitor.css holds the same figure). */
export const READINGS_OUT_MS = 170;
/**
 * Where the 3D picture is in sight a page made ready does not move the address sooner than this after the last tap, ms
 * (src/app/tabTaps.ts, `settleMs`): the taps of a fast hand come inside it and one move is made, to the tab tapped last.
 * Longer than the 150 ms between the taps of the lead's check and a tap's own few ms; the simple pictures wait
 * `READINGS_OUT_MS` at the same place.
 */
export const TAP_SETTLE_MS = 220;
/** The readings' fade in, ms (src/app/visitor.css holds the same figure). */
export const READINGS_IN_MS = 280;
/** The artwork stands alone this long before its readings come, ms. */
export const ARTWORK_ALONE_MS = 140;
/**
 * The longest the page in sight stands whole for the page a tab's tap asked for, ms (src/app/tabTaps.ts, `ahead`): a
 * card that has not built the arriving view's programs by then is waited for with the address moved, as before.
 * MEASURED Dec 28, 2026 (software drawing, 393 by 852, Map then Now): made ahead between frames the arriving view's
 * 14 programs took 30 s, where the same asking with no frame drawn took 3 s; a real card's time is UNKNOWN here.
 */
export const AHEAD_MOST_MS = 5_000;
/** After the cover begins to leave the artwork stands alone this long, ms: the cover's own fade is 550. */
export const ARTWORK_AFTER_COVER_MS = 380;
/**
 * THE COVER LEAVES ONCE THE DISPLAY KEEPS PACE. Where the page shows its simple pictures, the page made beneath the
 * cover is new to the display, and a slow drawer takes its time over the first sight of it. A display draws nothing
 * that stands wholly behind an opaque thing, so that first sight came only as the cover began to fade. MEASURED Dec
 * 28, 2026 (a software-drawn browser, a phone's window at 2x): with the cover told to leave one tick after the page
 * was made, the display gave 1 to 3 pictures in the 1.2 s that followed, so the cover's 0.55 s fade was never seen:
 * the cover stood still, then the page cut in.
 *
 * So the cover is first made a thousandth less than opaque (`thin`, a difference no eye or screen shows), which has
 * the display draw the page beneath it; the cover then waits until the ticks of the display come evenly again (this
 * many in a row no further apart than the gap below, the first ticks after the change not counted: the display is
 * still at its old pace for a tick or two), and no longer than the most. Its fade then plays over a page already
 * drawn. A display that keeps pace throughout waits five ticks.
 */
export const COVER_EVEN_TICKS = 3;
/** The first ticks after the page is made are not counted: the display has not met the page yet. */
export const COVER_FIRST_TICKS = 2;
/** Two ticks this near each other are a display keeping pace, ms (20 a second). */
export const COVER_EVEN_GAP_MS = 50;
/** The cover leaves by now whatever the display's pace, ms from the page being made beneath it. */
export const COVER_EVEN_MOST_MS = 2_500;

/** The longest the cover stays for a device asked where it is without a prompt, before the picker is shown instead, ms. */
export const COVER_LOCATING_MOST_MS = 3_000;

/** The pace of the display, told tick by tick: whether it has kept pace long enough for the cover to leave. */
export function evenPace(fromMs: number): (nowMs: number) => boolean {
  let last = fromMs, ticks = 0, even = 0;
  return (nowMs) => {
    ticks += 1;
    even = ticks > COVER_FIRST_TICKS && nowMs - last <= COVER_EVEN_GAP_MS ? even + 1 : 0;
    last = nowMs;
    return even >= COVER_EVEN_TICKS || nowMs - fromMs >= COVER_EVEN_MOST_MS;
  };
}
/** The readings come back by now whatever the picture lacks, ms from the press. */
export const READINGS_MOST_MS = 6_000;
/** The longest a walk of the doors holds the picture at a change of view once the cover has gone, seconds. */
export const VIEW_WALK_MOST_SECONDS = 3;
/**
 * The longest a change of view in sight waits for a card that builds programs off the page (the browser's word
 * KHR_parallel_shader_compile) while the frame's tries ask it for them, seconds: the frame drawn at
 * `VIEW_WALK_MOST_SECONDS` links the rest on the page's thread. MEASURED Dec 30, 2026 (a rented Tesla T4 with nothing
 * kept by the driver, the visitor's page, Sunny to Thunderstorm): "the card was waited for 3011 ms (1 left): the frame
 * links the rest", then one task of 11.66 s with seven programs linked in it. A card without the word builds on the
 * display's own thread, and is waited for as before.
 */
export const VIEW_BUILD_MOST_SECONDS = 20;
/** The longest a walk of the doors holds the first frame behind the cover, seconds. */
export const COVER_WALK_MOST_SECONDS = 11;
/**
 * The longest the card is waited for while the simple picture stands in the 3D picture's place, seconds: nothing is
 * held back from the visitor meanwhile (the page is read and answers a finger), so the wait is a long one, and a
 * frame that would have to link its own programs on the page's thread is put off for as long.
 */
export const SIMPLE_WALK_MOST_SECONDS = 60;
/** The simple picture's fade where the 3D picture takes its place in sight, ms (src/app/visitor.css, `data-light-leaving`: 420 ms, and a tick or two). */
/** How long the first page (the simple picture and its readings) stands at rest before the 3D picture is asked for at all, ms. */
export const REST_BEFORE_3D_MS = 600;
/**
 * How long the visitor must have pressed, keyed and scrolled nothing before anything is asked of the card behind the
 * simple picture, ms (the lead's order of Dec 28, 2026, 9:56 PM MST: "no card work while the visitor is active on
 * simple pictures"). MEASURED by the lead on a rented Tesla T4 (ANGLE, OpenGL ES 3.2), the simple picture in sight
 * and the 3D one made behind it: frames of 1,150 and 1,467 ms after a tab's tap with under 150 ms of work on the
 * page's thread, and here in software drawing waits of over a second between two ticks with none: the browser's own
 * frames stop while the card builds a program, whatever the page's thread does. That cannot be made shorter from the
 * page, only put where no finger is: a walk of the tabs a tap every three seconds asks the card for nothing, and a
 * visitor who has read for this long is asked to wait for at most the one program in hand if they press again.
 */
export const QUIET_BEFORE_CARD_MS = 3_500;
/** How long nothing must have been pressed before the 3D picture takes the simple one's place in sight, ms: never in the middle of a visitor's taps. */
export const STILL_BEFORE_HANDOVER_MS = 1500;
/** The least rate, frames a second, the card must hold behind the simple picture for the 3D picture to take its place (src/app/main.tsx, `cardHolds`), on a display that ticks 60 times a second or more. */
export const HANDOVER_LEAST_FPS = 45;
/** The least that rate is ever asked to be: a display held to 30 ticks a second (a phone saving power) is held by a card that draws each of them. */
export const HANDOVER_FLOOR_FPS = 25;
/**
 * The rate the card must hold for THIS display: `HANDOVER_LEAST_FPS`, or 0.85 of the display's own ticks where it
 * ticks slower than that asks (measured over the simple picture at rest, before anything is asked of the card), never
 * under `HANDOVER_FLOOR_FPS`. `null`: the display's rate was not measured.
 */
export function handoverLeastFps(displayFps: number | null): number {
  if (displayFps === null || !Number.isFinite(displayFps) || displayFps <= 0) return HANDOVER_LEAST_FPS;
  return Math.max(HANDOVER_FLOOR_FPS, Math.min(HANDOVER_LEAST_FPS, 0.85 * displayFps));
}
/**
 * The longest the card is given to show that rate at one level, ms: the start probe (0.35 s) and two windows of the
 * standing rule (0.85 s each), by which the rule has stepped the level down itself if the card is under the level's
 * floor. Past it the page steps the level down (`lighten`); at the lightest the simple pictures stay for good (`judgeCard`).
 */
export const JUDGE_MOST_MS = 2500;
/** The shorter side of the canvas, in pixels, while it is out of sight and its frames are tried (`drawnSmall`, src/app/main.tsx). */
export const TRY_SHORT_SIDE_PX = 128;
export const LIGHT_LEAVES_MS = 460;

interface Hands {
  status(text: string): void;
  progress(share: number): void;
  trouble(text?: string): void;
  calm(): void;
  lift(): void;
  /** A thousandth less than opaque, so the display draws the page beneath it (`COVER_EVEN_TICKS`); a document without the hand keeps its cover whole. */
  thin?(): void;
  raise(text?: string): void;
  up(): boolean;
  started(): void;
}

export interface BootCover extends Hands {
  thin(): void;
  /** Whether the document has a cover at all. */
  readonly there: boolean;
}

const none: BootCover = {
  there: false,
  status: () => undefined, progress: () => undefined, trouble: () => undefined, calm: () => undefined,
  lift: () => undefined, thin: () => undefined, raise: () => undefined, up: () => false, started: () => undefined,
};

/** The document's cover; hands that do nothing where the page has none or `wanted` is false (and then one found is lifted). */
export function bootCover(wanted: boolean): BootCover {
  const hands = typeof window === 'undefined' ? undefined : (window as unknown as { __boot?: Hands }).__boot;
  if (!hands) return none;
  if (!wanted) {
    hands.started();
    hands.lift();
    return none;
  }
  const safe = <A extends unknown[]>(step: (...args: A) => void) => (...args: A): void => {
    try { step(...args); } catch { /* The cover is the document's: a fault in it never stops the page. */ }
  };
  return {
    there: true,
    status: safe((text) => hands.status(text)),
    progress: safe((share) => hands.progress(share)),
    trouble: safe((text) => hands.trouble(text)),
    calm: safe(() => hands.calm()),
    lift: safe(() => hands.lift()),
    thin: safe(() => hands.thin?.()),
    raise: safe((text) => hands.raise(text)),
    up: () => { try { return hands.up(); } catch { return false; } },
    started: safe(() => hands.started()),
  };
}

export interface Curtain {
  /** The readings go by their short fade. */
  out(): void;
  /** The readings are not seen, at once: under the cover, where no fade would be seen. */
  hold(): void;
  /** The readings come by their fade; the word leaves the root once it is over. */
  in(): void;
  read(): 'out' | 'in' | null;
}

/** The curtain over the readings of a visitor's page; hands that do nothing where `on` is false. */
export function readingsCurtain(on: boolean, later: (ms: number, step: () => void) => void): Curtain {
  if (!on || typeof document === 'undefined') return { out: () => undefined, hold: () => undefined, in: () => undefined, read: () => null };
  const root = document.documentElement;
  let state: 'out' | 'in' | null = null;
  let turn = 0;
  const set = (next: 'out' | 'in' | null, sudden = false): void => {
    turn++;
    state = next;
    if (next === null) { root.removeAttribute('data-readings'); root.removeAttribute('data-readings-sudden'); return; }
    root.toggleAttribute('data-readings-sudden', sudden);
    root.setAttribute('data-readings', next);
  };
  return {
    out: () => { if (state !== 'out') set('out'); },
    hold: () => set('out', true),
    in: () => {
      if (state !== 'out') return;
      set('in');
      const mine = turn;
      later(READINGS_IN_MS + 80, () => { if (turn === mine && state === 'in') set(null); });
    },
    read: () => state,
  };
}
