// The sets that ship with the app (kit/spec/DATA.md 1.4: in Showcase mode the
// module reads only files of the app's own origin). Each file is a file of the
// site of its own, fetched when a set is first asked for, so the first paint
// carries none of them and no host but the app's own is ever called.
// `data/recorded/` is never named here: recorded days are left out of dist/.

import type { ReadJson } from './load';
import { withSubdivisions, type Places } from './places';

/** Where the shipped sets sit, as a set folder is named everywhere else. */
export const SHOWCASE_ROOT = 'data/showcase';
export const SHOWCASE_DAY = `${SHOWCASE_ROOT}/day`;
export const kindFolder = (kind: string): string => `${SHOWCASE_ROOT}/kinds/${kind}`;

// THE SETS' OWN LIST (`shippedList.ts`, written from the folders by scripts/values/shipped-pictures.mjs): the address on the app's own
// origin of every file of a shipped set, by its path from the repo's root. It is a piece of the site of its own that is literals alone,
// so the program carries no name of a set's file; it is asked for once, when the page begins (`browserOptions`, ./browser.ts).
const listed = async (): Promise<Record<string, string>> => (await import('./shippedList')).default;

/**
 * Reads one shipped file by its path from the repo's root, from the app's own origin; a file that is not shipped is absent.
 * A file asked for again is answered by its first ask (`held`, by its address), as a piece of the program was: one request a
 * file. An ask that failed is let go, so the next one asks the host again.
 */
export const shippedReader = ((held: Record<string, Promise<unknown> | undefined>): ReadJson => async (address) => {
  const at = (await listed())[address];
  if (at === undefined) return null;
  return (held[at] ??= fetch(at)
    .then((reply) => {
      if (!reply.ok) throw new Error(`${address}: ${reply.status}`);
      return reply.json();
    })
    .catch((error: unknown) => {
      held[at] = undefined;
      throw error;
    }));
})({});

/** The kinds that have a set of their own. */
export async function shippedKinds(): Promise<string[]> {
  const kinds = new Set<string>();
  for (const file of Object.keys(await listed())) {
    const found = /\/kinds\/([^/]+)\/manifest\.json$/.exec(file);
    if (found) kinds.add(found[1]!);
  }
  return [...kinds].sort();
}

// PLACES, the baked place list (section 9): one piece of the site, fetched the first time Search, Places, a recorded day's storm or Live asks for it.
const PLACES = import.meta.glob<unknown>('../../data/places/places.json', { import: 'default' });

/** The baked place list as shipped, its county subdivisions laid after its places (`withSubdivisions`), or null while the build holds none. */
export const shippedPlaces = async (): Promise<unknown | null> => {
  const load = Object.values(PLACES)[0];
  return load ? withSubdivisions(await load()) : null;
};

/** The shipped sets' towns (`shippedTowns.ts`, written by scripts/values/shipped-towns.mjs): what a shipped set asks of the place list, a piece of its own. */
export const shippedTowns = async (): Promise<Places> => (await import('./shippedTowns')).default;

// The state lines the regions of 7.5 are judged by (U.S. Census Bureau, 1 : 20,000,000): one piece of the site, fetched the first time the map's words ask for it.
const STATE_LINES = import.meta.glob<unknown>('../../pipeline/showcase/states.json', { import: 'default' });

/** The state lines as shipped, or null while the build holds none. */
export const shippedStateLines = async (): Promise<unknown | null> => {
  const load = Object.values(STATE_LINES)[0];
  return load ? load() : null;
};

// FIELDS: the `pres` and the `wind` pictures of the shipped sets and the `temp` and `cloud` pictures of step 0 (`shippedPictures.ts`), and the
// pictures the Map alone reads (`shippedSteps.ts`: the later steps' `temp`, `cloud` and forecast `rain`, and the radar's rain): two lists of addresses, each a piece of the site of its own that is literals alone (so the
// build counts it as data, tools/lib/chunks.mjs), fetched the first time one of its pictures is asked for. The first load carries neither the
// Map's own pictures nor their names. Both are written from the folders by scripts/values/shipped-pictures.mjs.
/** A picture that may be among the Map's own: a `temp`, `cloud` or `rain` picture of the forecast (a step's hour), or a rain picture of the radar. */
const LATER = /\/fields\/(forecast\/.*\/(temp|cloud|rain)-f\d+|rain\/[^/]+)\.png$/;

/** The address, on the app's own origin, of a shipped picture of a field; null when it is not shipped. */
export const shippedPictureAddress = async (address: string): Promise<string | null> => {
  const at = (await import('./shippedPictures')).default[address];
  if (at !== undefined) return at;
  if (!LATER.test(address)) return null;
  return (await import('./shippedSteps')).default[address] ?? null;
};
