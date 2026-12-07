// The preloader, the page's half (fault 154; kit/03-METHOD.md lines 303, 308 and 381; the lead's rulings of Dec 6,
// 2026, 10:48 PM MT). What a visitor sees before the first frame: the ground (src/app/ground.ts) and ONE hairline.
// No word and no picture: type arrives with the first frame (SCREENS R47).
//
// The cover itself is index.html's (`#pre`): it is painted before any script of the program has loaded, by one
// inline line that reads what the device keeps. This file is what the program does with it:
// - THE BAR. Its fill is parts met over parts listed and never moves back. The list is written ahead: the level's
//   probe where one runs, the first frame's making, then the world's parts (src/app/warm.ts), one a slice.
// - THE LONGEST IT STANDS. A list that is empty, a door that throws and a door that never ends must not hold the
//   page. The probe and the warm-up are given `PRELOADER_MOST_SECONDS` of the wall between them; when they are
//   spent no further slice is begun, and the page goes on to its first frame. The parts not met are made at first
//   use, and `window.drawn.preloader()` and `window.drawn.warm()` name them. The first frame's own making is not
//   in that time: no page can show a frame that is not made.
// - THE END. The cover goes in the same turn of the display as the first frame shown. Where an opening plays the
//   cover and the opening's first frame are one colour and it goes at once; where none plays it fades over
//   `PRELOADER_FADE_BEATS`, so the first frame comes over the hour's sky. The fade is carried by the page's own
//   frames on the injected clock (no timer of the browser's: tests/no-wall-clock.test.ts).
// - index.html takes the hairline away by itself after `PRELOADER_LEFT_ALONE_SECONDS`, whatever the program does (a
//   program that failed to load never would): the ground stays, the bar does not stand for ever.

/** The cover's id in index.html. */
export const PRELOADER_ID = 'pre';
/** The most seconds of the wall the probe and the warm-up may take between them before the page goes on. */
export const PRELOADER_MOST_SECONDS = 8;
/** The fade of the cover where no opening plays, in beats: no longer than 1 (the lead's ruling). */
export const PRELOADER_FADE_BEATS = 0.5;
/** After this many seconds index.html takes the hairline away itself. The same number stands there, in milliseconds. */
export const PRELOADER_LEFT_ALONE_SECONDS = 30;

/** The cover as the preloader needs it. `coverOf` makes one of index.html's element. */
export interface PreloaderCover {
  /** The bar's fill, 0 to 1. */
  fill(share: number): void;
  /** How much of the cover is left over the page, 1 to 0: under 1 it no longer takes a finger. */
  shade(left: number): void;
  /** The cover is taken out of the page. */
  away(): void;
}

export interface PreloaderRead {
  /** The list written ahead, in order. */
  listed: readonly string[];
  /** Parts met, in the order they were met. */
  met: readonly string[];
  /** Parts of the list not met when the cover went (made at first use); those not met yet while it stands. */
  unmet: readonly string[];
  /** The bar's fill as shown: parts met over parts listed, never less than it was. 1 once the cover has gone. */
  fill: number;
  /** Seconds from the preloader's start to now, or to the cover's end once it has gone. */
  stoodSeconds: number;
  /** Whether the time for the probe and the warm-up is spent: no further slice is begun. */
  spent: boolean;
  /** Whether the cover has gone, and the fade it went by, seconds (0: at once); null while it stands. */
  ended: boolean;
  fadeSeconds: number | null;
}

export interface Preloader {
  /** The list written ahead. Given again (the world's parts, known once the runtime stands) it replaces the list; parts met stay met and the fill does not move back. */
  list(names: readonly string[]): void;
  /** A part is met: once, and only a part of the list. */
  meet(name: string): void;
  /** Whether the time for the probe and the warm-up is spent. */
  spent(): boolean;
  /** The cover goes: at once (`fadeSeconds` 0) or by a fade the page's frames carry (`frame`). Once: a second call does nothing. */
  end(fadeSeconds: number): void;
  /** One frame of the page was shown: the fade goes on by the clock, and at its end the cover is taken away. */
  frame(): void;
  read(): PreloaderRead;
}

/** The bar's fill for `met` of `listed`, never under `before`: 0 for an empty list until the end. */
export function barFill(met: number, listed: number, before: number): number {
  const share = listed > 0 ? Math.min(1, Math.max(0, met / listed)) : 0;
  return Math.max(before, share);
}

/**
 * `cover`: index.html's cover, or null where the page has none (capture, the probe page, the film in the page): the
 * preloader then keeps its count and shows nothing. `seconds`: the injected clock's, of the wall.
 */
export function createPreloader(cover: PreloaderCover | null, seconds: () => number, mostSeconds: number = PRELOADER_MOST_SECONDS): Preloader {
  const from = seconds();
  let listed: string[] = [];
  const met: string[] = [];
  let fill = 0;
  let endedAt: number | null = null;
  let fade: number | null = null;
  let gone = false;
  const away = () => { if (!gone) { gone = true; cover?.away(); } };
  const show = () => {
    fill = barFill(met.filter((name) => listed.includes(name)).length, listed.length, fill);
    cover?.fill(fill);
  };
  return {
    list(names) {
      if (endedAt !== null) return;
      listed = [...new Set(names)];
      show();
    },
    meet(name) {
      if (endedAt !== null || !listed.includes(name) || met.includes(name)) return;
      met.push(name);
      show();
    },
    spent: () => seconds() - from >= mostSeconds,
    end(fadeSeconds) {
      if (endedAt !== null) return;
      endedAt = seconds();
      fade = Math.max(0, fadeSeconds);
      fill = 1;
      cover?.fill(1);
      if (fade <= 0) away(); else cover?.shade(1 - 1e-6);
    },
    frame() {
      if (endedAt === null || fade === null || gone) return;
      const left = fade <= 0 ? 0 : 1 - (seconds() - endedAt) / fade;
      if (left <= 0) away(); else cover?.shade(left);
    },
    read: () => ({
      listed: [...listed],
      met: [...met],
      unmet: listed.filter((name) => !met.includes(name)),
      fill,
      stoodSeconds: (endedAt ?? seconds()) - from,
      spent: (endedAt ?? seconds()) - from >= mostSeconds,
      ended: endedAt !== null,
      fadeSeconds: fade,
    }),
  };
}

/**
 * index.html's cover as a `PreloaderCover`: its bar is the one `b` inside it (gone where index.html took the
 * hairline away itself). Null where the page has no cover. No timer: the fade is carried by the page's own frames.
 */
export function coverOf(element: HTMLElement | null): PreloaderCover | null {
  if (element === null) return null;
  return {
    fill(share) {
      const bar = element.querySelector('b');
      if (bar instanceof HTMLElement) bar.style.transform = `scaleX(${share.toFixed(4)})`;
    },
    shade(left) {
      element.style.pointerEvents = 'none';
      element.style.opacity = left.toFixed(4);
    },
    away: () => element.remove(),
  };
}
