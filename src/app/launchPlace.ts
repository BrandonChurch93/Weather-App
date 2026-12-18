// Where a visitor's page opens when its address names no place (kit/spec/SCREENS.md, section 2, Addresses, `place`
// absent, and section 11, The installed app): "the current place; with location off, the place last in view; on a
// first open, Denver, Colorado". An address with no `place` reads as the first place (src/app/address.ts), so a page
// opened from a home screen, or from any address that is the site's alone, stood on Denver whatever the visitor had
// last looked at. Here the page's own address is given the place before the app reads it:
//   - the current place, where the device keeps one and the browser says it gives the position;
//   - else the place last in view: the one the device kept as in view when the app was last open, else the newest of
//     the places last opened (R31), the current place passed over;
//   - else nothing: the address stays as it is, and that is Denver, the first open.
// An address that names a place, whatever it names, is never changed. Nothing here asks the device for its position
// (R31: that happens only when the visitor asks), nothing is written on the device, and no call is made. Live only:
// never in capture, in autopilot, on the probe page or over the made day.

import { HERE, readKeptHere, type Kept } from '../data/load';
import { FIRST_PLACE, parseAddress } from './address';
import type { AppConfig } from '../core/config';

/** A place id as the address writes one. */
const PLACE_ID = /^[a-z0-9-]+$/;

/** The key the place in view is kept under on the device, written by the page each time the place in view changes (Live). */
export const KEPT_IN_VIEW = 'inview';

/** True when the address names a place itself, whatever it says: `place=` before the `#` or after the route inside it. */
export function namesPlace(href: string): boolean {
  const url = new URL(href, 'http://app.invalid/');
  if (new URLSearchParams(url.search).has('place')) return true;
  return url.hash.startsWith('#/') && url.hash.includes('?') && new URLSearchParams(url.hash.slice(url.hash.indexOf('?') + 1)).has('place');
}

/** The places last opened as the device keeps them (the key `opened`, src/app/main.tsx): ids alone, newest first. Any other text reads as none. */
export function keptOpened(text: string | null): string[] {
  try {
    const list: unknown = JSON.parse(text ?? '[]');
    return Array.isArray(list) ? list.filter((id): id is string => typeof id === 'string' && PLACE_ID.test(id)) : [];
  } catch {
    return [];
  }
}

/** What the rule reads: what the device keeps, and whether the browser says the device gives its position. */
export interface LaunchFacts {
  /** The place in view when the app was last open, or null where the device keeps none. */
  inView: string | null;
  /** The places last opened, newest first. */
  opened: readonly string[];
  /** Whether the device keeps a place at its own position. */
  hereKept: boolean;
  /** Whether the device gives its position, as the browser says without being asked for one. */
  locationOn: boolean;
}

/** The facts as a device keeps them. `openedText` is the text under the key `opened`. */
export function launchFacts(kept: Kept | null | undefined, openedText: string | null, locationOn: boolean): LaunchFacts {
  const inView = kept?.get(KEPT_IN_VIEW) ?? null;
  return { inView: inView !== null && PLACE_ID.test(inView) ? inView : null, opened: keptOpened(openedText), hereKept: readKeptHere(kept) !== null, locationOn };
}

/**
 * The place a page whose address names none opens on, or null where the address stays as it is (the first place:
 * a first open, or the first place was itself the last in view).
 */
export function launchPlace(facts: LaunchFacts): string | null {
  if (facts.locationOn && facts.hereKept) return HERE;
  const last = [...(facts.inView === null ? [] : [facts.inView]), ...facts.opened].find((id) => id !== HERE && PLACE_ID.test(id)) ?? null;
  return last === FIRST_PLACE ? null : last;
}

/** The address with the place named before the `#`. Every other word of it stays, letter for letter. */
export function withPlace(href: string, place: string): string {
  const cut = href.indexOf('#');
  const before = cut < 0 ? href : href.slice(0, cut);
  const after = cut < 0 ? '' : href.slice(cut);
  const join = !before.includes('?') ? '?' : before.endsWith('?') || before.endsWith('&') ? '' : '&';
  return `${before}${join}place=${place}${after}`;
}

/** True where the rule holds at all: a visitor's own Live page whose address names no place. */
export function opensWithoutPlace(href: string, config: AppConfig): boolean {
  if (namesPlace(href)) return false;
  const address = parseAddress(href, config);
  return address.mode === 'live' && address.data === 'live';
}

/** The address the page is given before the app reads it, or null where it stays as it is. */
export function launchHref(href: string, config: AppConfig, facts: LaunchFacts): string | null {
  if (!opensWithoutPlace(href, config)) return null;
  const to = launchPlace(facts);
  return to === null ? null : withPlace(href, to);
}

/** The page's address as the browser holds it: read, and written into the entry of the history it stands in. */
export interface LaunchHost {
  href(): string;
  replace(url: string): void;
}

/**
 * The first step, before the app reads its address: the place last in view is written into the page's own entry of the
 * history (never a new one). The browser has not yet said whether it gives the position, so the current place is not
 * read here. True when the address named no place on a visitor's Live page: the second step may still come.
 */
export function reopenAtLaunch(host: LaunchHost, config: AppConfig, kept: Kept | null | undefined, openedText: string | null): boolean {
  const href = host.href();
  if (!opensWithoutPlace(href, config)) return false;
  const to = launchHref(href, config, launchFacts(kept, openedText, false));
  if (to !== null) host.replace(to);
  return true;
}

/** The second step: the current place, once the browser says, unasked, that the device gives its position. */
export interface HereAtLaunch {
  /** The browser's word on the position has changed. */
  heard(): void;
  /** The visitor moved, or asked for the position themselves: the launch is over. */
  end(): void;
}

/**
 * `armed`: what `reopenAtLaunch` gave. `facts` is read when the browser speaks; `go` puts the current place in view in
 * the page's own entry of the history. `go` is called once at most, and never after `end`.
 */
export function createHereAtLaunch(armed: boolean, facts: () => LaunchFacts, go: () => void): HereAtLaunch {
  let waiting = armed;
  return {
    heard() {
      if (!waiting || launchPlace(facts()) !== HERE) return;
      waiting = false;
      go();
    },
    end() {
      waiting = false;
    },
  };
}
