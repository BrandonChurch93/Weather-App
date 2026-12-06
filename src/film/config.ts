// The film's own values of config/showcase.json. The app's bundle leaves the
// `film` block out (vite.config.ts, BUILD_ONLY_BLOCKS), so `npm run film` hands
// it to the film page as two constants; tests set the same two from the files.

export interface FilmBlock {
  fps: number;
  promptText: string;
  realDataLine: string;
  realDataShot: string;
  realDataDay: string | null;
  parts: string[];
  bodySeconds: number;
}

declare const __FILM_BLOCK__: FilmBlock | undefined;
declare const __FILM_RECORDED__: string[] | undefined;
declare const __FILM_STAND_INS__: boolean | undefined;

/** The `film` block of config/showcase.json. */
export function filmBlock(): FilmBlock {
  if (typeof __FILM_BLOCK__ === 'undefined') {
    throw new Error('The film block of config/showcase.json was not handed in. Serve and build the film page with `npm run film` (it hands the block in).');
  }
  return __FILM_BLOCK__;
}

/** The names of the folders of data/recorded/, sorted. */
export function recordedDays(): string[] {
  return typeof __FILM_RECORDED__ === 'undefined' ? [] : [...__FILM_RECORDED__].sort();
}

/**
 * The recorded day the shot `film.realDataShot` plays: `film.realDataDay` when the config names one that is
 * on disk, else the latest folder of data/recorded/, else none (and then the film draws no real-data line).
 */
export function realDataDay(): string | null {
  const days = recordedDays();
  const named = filmBlock().realDataDay;
  if (named !== null && days.includes(named)) return named;
  return days.length > 0 ? days[days.length - 1] : null;
}

/**
 * True on a page built with `npm run film -- --standins` (a preview's choice, never the final's): the tool swaps the
 * world's pipeline for the stand-in drawer at build time, and the page must say so in its address (`drawer=standins`)
 * for the app to lay its own flat fills under its controls (the frame's builder, Dec 5, 2026, 6:44 PM MT).
 */
export function standInsBuild(): boolean {
  return typeof __FILM_STAND_INS__ !== 'undefined' && __FILM_STAND_INS__ === true;
}
