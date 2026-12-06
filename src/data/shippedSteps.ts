// The pictures the Map alone reads, kept out of the first load: of the showcase day the `temp` and `cloud` pictures of
// steps 1 to 24 (what a chip shows at a step, 7.6) and the two `rain` pictures its rain headline is judged on (3.11).
// This list is itself a piece of the site, fetched the first time one of its pictures is asked for; the two rain
// pictures stay files of their own, as every other picture is.
const STEPS = import.meta.glob<string>('../../data/showcase/day/fields/forecast/**/{temp,cloud}-f{09,[12][0-9],3[0-2]}.png', { query: '?url', import: 'default' });
const RAIN = import.meta.glob<string>('../../data/showcase/day/fields/rain/{20260619-004500,20260619-014000}.png', { query: '?url&no-inline', import: 'default' });

/** The address of a later step's `temp` or `cloud` picture or of a rain picture, by its place from this file; null when it is not shipped. */
export const laterPictureAddress = async (from: string): Promise<string | null> => {
  const load = STEPS[from] ?? RAIN[from];
  return load ? load() : null;
};
