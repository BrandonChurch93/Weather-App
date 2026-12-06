// The sets that ship with the app (kit/spec/DATA.md 1.4: in Showcase mode the
// module reads only files of the app's own origin). Each file is a piece of
// the site of its own, fetched when a set is first asked for, so the first
// paint carries none of them and no host but the app's own is ever called.
// `data/recorded/` is never named here: recorded days are left out of dist/.

import type { ReadJson } from './load';

/** Where the shipped sets sit, as a set folder is named everywhere else. */
export const SHOWCASE_ROOT = 'data/showcase';
export const SHOWCASE_DAY = `${SHOWCASE_ROOT}/day`;
export const kindFolder = (kind: string): string => `${SHOWCASE_ROOT}/kinds/${kind}`;

const FROM_HERE = '../../';
const SHIPPED = import.meta.glob<unknown>(['../../data/showcase/day/**/*.json', '../../data/showcase/kinds/**/*.json'], { import: 'default' });

/** Reads one shipped file by its path from the repo's root; a file that is not shipped is absent. */
export const shippedReader: ReadJson = async (address) => {
  const load = SHIPPED[`${FROM_HERE}${address}`];
  return load ? load() : null;
};

/** The kinds that have a set of their own. */
export function shippedKinds(): string[] {
  const kinds = new Set<string>();
  for (const file of Object.keys(SHIPPED)) {
    const found = /\/kinds\/([^/]+)\/manifest\.json$/.exec(file);
    if (found) kinds.add(found[1]!);
  }
  return [...kinds].sort();
}

// PLACES, the baked place list (section 9): one piece of the site, fetched the first time a storm or a search asks for it.
const PLACES = import.meta.glob<unknown>('../../data/places/places.json', { import: 'default' });

/** The baked place list as shipped, or null while the build holds none. */
export const shippedPlaces = async (): Promise<unknown | null> => {
  const load = Object.values(PLACES)[0];
  return load ? load() : null;
};

// The state lines the regions of 7.5 are judged by (U.S. Census Bureau, 1 : 20,000,000): one piece of the site, fetched the first time the map's words ask for it.
const STATE_LINES = import.meta.glob<unknown>('../../pipeline/showcase/states.json', { import: 'default' });

/** The state lines as shipped, or null while the build holds none. */
export const shippedStateLines = async (): Promise<unknown | null> => {
  const load = Object.values(STATE_LINES)[0];
  return load ? load() : null;
};

// FIELDS: the `pres` and the `wind` pictures of the shipped sets and the `temp` and `cloud` pictures of step 0: each a file of the site named by its
// address, fetched when it is first asked for. The pictures the Map alone reads (`shippedSteps.ts`) are listed in a piece of their own, so that the
// first load carries neither them nor their names.
/** A picture that may be among the Map's own: a `temp` or `cloud` picture of a later step, or a rain picture. */
const LATER = /\/fields\/(forecast\/.*\/(temp|cloud)-f\d+|rain\/[^/]+)\.png$/;
const PRES = import.meta.glob<string>(['../../data/showcase/day/fields/**/pres*.png', '../../data/showcase/kinds/*/fields/**/pres*.png', '../../data/showcase/day/fields/**/wind*.png', '../../data/showcase/kinds/*/fields/**/wind*.png', '../../data/showcase/day/fields/now/**/{temp,cloud}.png', '../../data/showcase/kinds/*/fields/now/**/{temp,cloud}.png'], { query: '?url', import: 'default' });

/** The address, on the app's own origin, of a shipped `pres` or `wind` picture; null when it is not shipped. */
export const shippedPictureAddress = async (address: string): Promise<string | null> => {
  const load = PRES[`${FROM_HERE}${address}`];
  if (load) return load();
  if (!LATER.test(address)) return null;
  return (await import('./shippedSteps')).laterPictureAddress(`${FROM_HERE}${address}`);
};
