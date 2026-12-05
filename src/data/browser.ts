// The readers of a browser, made from what the app hands in: its `fetch`,
// the address of its own root, its one live clock and its frame callback.
// This file names no global: the app passes them, so a test passes fakes.
// No timer is held: a wait is counted on the app's clock, one frame at a time.

import type { ReadJson, Wait } from './load';
import { shippedPictureAddress } from './shipped';
import type { SourceOptions } from './source';

/** As much of `fetch` as is used. */
export type Fetch = (address: string) => Promise<{ ok: boolean; json(): Promise<unknown>; arrayBuffer(): Promise<ArrayBuffer> }>;
/** The app's one live clock (src/core/time.ts, InjectedClock). */
export interface SecondsClock {
  seconds(): number;
}
/** Calls back before the next frame (the browser's `requestAnimationFrame`). */
export type NextFrame = (step: () => void) => unknown;

/** Reads a file of the app's own origin by its path from the site's root. A path with no file is absent, even where the host answers it with the app's page. */
export function sameOriginReader(fetchOf: Fetch, root: string): ReadJson {
  return async (address) => {
    try {
      const reply = await fetchOf(new URL(address, root).href);
      return reply.ok ? await reply.json() : null;
    } catch {
      return null;
    }
  };
}

/** Reads an address of a source. No header is added and no query is made up (2.4). A reply that is not `ok` or not JSON is a failed call. */
export function outsideReader(fetchOf: Fetch): ReadJson {
  return async (address) => {
    try {
      const reply = await fetchOf(address);
      return reply.ok ? await reply.json() : null;
    } catch {
      return null;
    }
  };
}

/** Reads the bytes of a shipped picture from the app's own origin; a picture that is not shipped is absent. */
export function shippedBytesReader(fetchOf: Fetch, root: string): (address: string) => Promise<Uint8Array | null> {
  return async (address) => {
    try {
      const at = await shippedPictureAddress(address);
      if (at === null) return null;
      const reply = await fetchOf(new URL(at, root).href);
      return reply.ok ? new Uint8Array(await reply.arrayBuffer()) : null;
    } catch {
      return null;
    }
  };
}

/** A wait counted on the app's clock, looked at once a frame. */
export function waitOn(clock: SecondsClock, nextFrame: NextFrame): Wait {
  return (ms) =>
    new Promise<void>((resolve) => {
      const end = clock.seconds() + ms / 1000;
      const step = () => {
        if (clock.seconds() >= end) resolve();
        else nextFrame(step);
      };
      nextFrame(step);
    });
}

export interface BrowserParts {
  fetch: Fetch;
  /** The address of the site's root: `document.baseURI`. */
  root: string;
  /** The live clock and the frame callback. Null in `capture`, which is given no clock: Live then calls nothing. */
  clock: SecondsClock | null;
  nextFrame: NextFrame | null;
}

/** The options of `createSource` for a page in a browser. */
export function browserOptions(parts: BrowserParts): Pick<SourceOptions, 'sameOrigin' | 'outside' | 'wait' | 'shippedBytes'> {
  const live = parts.clock !== null && parts.nextFrame !== null;
  return {
    sameOrigin: sameOriginReader(parts.fetch, parts.root),
    shippedBytes: shippedBytesReader(parts.fetch, parts.root),
    outside: live ? outsideReader(parts.fetch) : null,
    wait: live ? waitOn(parts.clock!, parts.nextFrame!) : undefined,
  };
}
