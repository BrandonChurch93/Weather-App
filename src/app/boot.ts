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
/** The readings' fade in, ms (src/app/visitor.css holds the same figure). */
export const READINGS_IN_MS = 280;
/** The artwork stands alone this long before its readings come, ms. */
export const ARTWORK_ALONE_MS = 140;
/** After the cover begins to leave the artwork stands alone this long, ms: the cover's own fade is 550. */
export const ARTWORK_AFTER_COVER_MS = 380;
/** The readings come back by now whatever the picture lacks, ms from the press. */
export const READINGS_MOST_MS = 6_000;
/** The longest a walk of the doors holds the picture at a change of view once the cover has gone, seconds. */
export const VIEW_WALK_MOST_SECONDS = 3;
/** The longest a walk of the doors holds the first frame behind the cover, seconds. */
export const COVER_WALK_MOST_SECONDS = 11;

interface Hands {
  status(text: string): void;
  progress(share: number): void;
  trouble(text?: string): void;
  calm(): void;
  lift(): void;
  raise(text?: string): void;
  up(): boolean;
  started(): void;
}

export interface BootCover extends Hands {
  /** Whether the document has a cover at all. */
  readonly there: boolean;
}

const none: BootCover = {
  there: false,
  status: () => undefined, progress: () => undefined, trouble: () => undefined, calm: () => undefined,
  lift: () => undefined, raise: () => undefined, up: () => false, started: () => undefined,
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
