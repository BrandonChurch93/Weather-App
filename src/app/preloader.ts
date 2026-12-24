// Only a live Showcase visit mounts this cover. The visitor forecast and
// capture path never wait behind it. Use the opening blue for either opening;
// otherwise restore a validated sky gradient or fall back to the navy ground.
// Report real warm-up progress in slices of at most 50 ms. Eight seconds is a
// performance target, not a deadline for revealing an unfinished frame. Fade
// over half a beat on the app clock, without a CSS transition.
import { GROUND_OPENING, isSkyGround } from './ground';
export const PRELOADER_ID = 'pre';
/** The hold a card is judged by, seconds of the wall: the probe and the warm-up's first list between them (kit/03-METHOD.md, part 16, steps 1 and 2). Read, never a cut. */
export const PRELOADER_MOST_SECONDS = 8;
/** The fade of the cover where no opening plays, in beats: no longer than 1 (the lead's ruling). */
export const PRELOADER_FADE_BEATS = 0.5;
// The live Showcase cover is mounted by the app, not by the document.
export const PRELOADER_LEFT_ALONE_SECONDS = 30;

// Leave 30 seconds alone before judging a slow start.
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
  /** Whether the cover stood longer than `PRELOADER_MOST_SECONDS`. */
  late: boolean;
  /** Whether the cover has gone, and the fade it went by, seconds (0: at once); null while it stands. */
  ended: boolean;
  fadeSeconds: number | null;
}

export interface Preloader {
  /** The list written ahead. Given again (the world's parts, known once the runtime stands) it replaces the list; parts met stay met and the fill does not move back. */
  list(names: readonly string[]): void;
  /** A part is met: once, and only a part of the list. */
  meet(name: string): void;
  /** Whether the bar's word moved since this was asked last: the page then paints before its next slice. Never where there is no cover. */
  moved(): boolean;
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
 // Only the current cover may receive progress and fade updates.
 */
export function createPreloader(cover: PreloaderCover | null, seconds: () => number, mostSeconds: number = PRELOADER_MOST_SECONDS): Preloader {
  const from = seconds();
  let listed: string[] = [];
  const met: string[] = [];
  let fill = 0;
  let endedAt: number | null = null;
  let fade: number | null = null;
  let gone = false;
  /** The fill when `moved` was asked last. */
  let asked = 0;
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
    moved() {
      const was = asked;
      asked = fill;
      return cover !== null && !gone && fill !== was;
    },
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
      late: (endedAt ?? seconds()) - from > mostSeconds,
      ended: endedAt !== null,
      fadeSeconds: fade,
    }),
  };
}

/**
 * A cover whose fade the page may take for itself (row 498, Dec 12, 2026). While `page()` answers null the cover
 * fades as it always did. Once it answers a function the cover stands whole and the page is told how much of it is
 * left, 1 to 0, and null when it is taken away: the page brings its world in over the cover with its type still on
 * top, so the type is never under a cover that has just begun to go.
 */
export function coverWithPage(cover: PreloaderCover, page: () => ((left: number | null) => void) | null): PreloaderCover {
  return {
    fill: cover.fill,
    shade(left) {
      const told = page();
      if (told) told(left); else cover.shade(left);
    },
    away() {
      page()?.(null);
      cover.away();
    },
  };
}

/**
  * Make the cover only after the app has selected a Showcase opening.
 */
export function mountCover(
  document: Document,
  opening: 'first' | 'later' | null,
  storedGround: string | null,
): PreloaderCover | null {
  const early = document.getElementById?.(PRELOADER_ID);
  const element = early ?? document.createElement('div');
  element.id = PRELOADER_ID;
  element.style.cssText = 'position:fixed;inset:0;z-index:99999';
  element.style.background = opening ? GROUND_OPENING : isSkyGround(storedGround) ? storedGround : '#0b1626';
  const existingBar = early?.querySelector('b');
  const bar = existingBar ?? document.createElement('b');
  bar.style.cssText = 'position:absolute;left:50%;width:120px;height:1px;margin-left:-60px;bottom:10%;background:white;transform-origin:left;transform:scaleX(0)';
  if (!existingBar) element.appendChild(bar);
  if (!early) document.body.appendChild(element);
  return coverOf(element);
}

export function coverOf(element: HTMLElement | null): PreloaderCover | null {
  if (element === null) return null;
  // Adapt the mounted elements to the clock-driven progress and fade.
  return {
    fill(share) {
      const bar = element.querySelector<HTMLElement>('b');
      if (bar) bar.style.transform = `scaleX(${share.toFixed(4)})`;
    },
    shade(left) {
      element.style.pointerEvents = 'none';
      element.style.opacity = left.toFixed(4);
    },
    away: () => element.remove(),
  };
}
