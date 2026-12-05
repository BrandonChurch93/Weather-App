// Named settings of src/core/: numbers a kit file gives with no config key.

/** Beats in a bar. kit/03-METHOD.md: the loop is 2 bars, 8 s live, at a beat of `motion.liveBeatSeconds` (1 s). */
export const BEATS_PER_BAR = 4;

/** The film's pages are always laid out at this size in CSS px (kit/03-METHOD.md, part 17). */
export const FILM_PAGE = { width: 1920, height: 1080 } as const;

/** Minutes in a day, for world time as minutes of the local day. */
export const MINUTES_PER_DAY = 1440;
