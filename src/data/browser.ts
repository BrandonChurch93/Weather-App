// The readers of a browser, made from what the app hands in: its `fetch`,
// the address of its own root, its one live clock and its frame callback.
// This file names no global: the app passes them, so a test passes fakes.
// No timer is held: a wait is counted on the app's clock, one frame at a time.

import { DATA_REPO, type Kept, type ReadAnswer, type ReadJson, type Wait } from './load';
import { shippedPictureAddress, shippedReader } from './shipped';
import type { SourceOptions } from './source';

/** As much of `fetch` as is used. */
export type Fetch = (address: string, init?: { cache: 'no-cache' }) => Promise<{ ok: boolean; status?: number; json(): Promise<unknown>; arrayBuffer(): Promise<ArrayBuffer> }>;
/** The data repo's `index.json` is checked again with its host on every read, never trusted from a cached copy (6.6, D47). Every other call honours the cache headers it was sent: the browser's own cache does that, and no call here turns it off (2.4). */
const recheck = (address: string): { cache: 'no-cache' } | undefined => (address === `${DATA_REPO}index.json` ? { cache: 'no-cache' } : undefined);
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

/** The first bytes of every PNG file. */
const PNG_SIGNATURE = [0x89, 0x50, 0x4e, 0x47] as const;
/**
 * Reads the bytes of a picture of the app's own origin by its path from the site's root (the map fields of a
 * recorded day). A path with no picture is absent, even where the host answers it with the app's page.
 */
export function sameOriginBytesReader(fetchOf: Fetch, root: string): (address: string) => Promise<Uint8Array | null> {
  return async (address) => {
    try {
      const reply = await fetchOf(new URL(address, root).href);
      if (!reply.ok) return null;
      const bytes = new Uint8Array(await reply.arrayBuffer());
      return PNG_SIGNATURE.every((byte, i) => bytes[i] === byte) ? bytes : null;
    } catch {
      return null;
    }
  };
}

/** Reads an address of a source. No header is added and no query is made up (2.4). A reply that is not `ok` or not JSON is a failed call. */
export function outsideReader(fetchOf: Fetch): ReadJson {
  return async (address) => {
    try {
      const reply = await fetchOf(address, recheck(address));
      return reply.ok ? await reply.json() : null;
    } catch {
      return null;
    }
  };
}

/** Reads the bytes of a picture of the data repo (FIELDS). No header is added. */
/** Reads an address of a source and gives the status with the body: POINT for the device's position, where a 404 is itself the answer (12.6). */
export function outsideAnswerReader(fetchOf: Fetch): ReadAnswer {
  return async (address) => {
    try {
      const reply = await fetchOf(address, recheck(address));
      return { status: reply.status ?? (reply.ok ? 200 : 0), body: await reply.json().catch(() => null) };
    } catch {
      return null;
    }
  };
}

export function outsideBytesReader(fetchOf: Fetch): (address: string) => Promise<Uint8Array | null> {
  return async (address) => {
    try {
      if (!address.startsWith(DATA_REPO)) return null;
      const reply = await fetchOf(address);
      return reply.ok ? new Uint8Array(await reply.arrayBuffer()) : null;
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
  /** The device's store (`window.localStorage`), or left out: nothing is kept between visits. */
  kept?: Kept | null;
}

/** The options of `createSource` for a page in a browser. */
export function browserOptions(parts: BrowserParts): Pick<SourceOptions, 'shipped' | 'sameOrigin' | 'sameOriginBytes' | 'outside' | 'wait' | 'shippedBytes' | 'outsideBytes' | 'kept' | 'answer'> {
  const live = parts.clock !== null && parts.nextFrame !== null;
  // The sets' own list is asked for here, as the page begins and beside whatever the page reads first: a path no set has reads the
  // list and no file, so the first file of the first set waits on no round trip of the list's.
  void shippedReader('').catch(() => null);
  return {
    shipped: shippedReader,
    sameOrigin: sameOriginReader(parts.fetch, parts.root),
    sameOriginBytes: sameOriginBytesReader(parts.fetch, parts.root),
    shippedBytes: shippedBytesReader(parts.fetch, parts.root),
    outside: live ? outsideReader(parts.fetch) : null,
    wait: live ? waitOn(parts.clock!, parts.nextFrame!) : undefined,
    outsideBytes: live ? outsideBytesReader(parts.fetch) : null,
    answer: live ? outsideAnswerReader(parts.fetch) : null,
    kept: live ? (parts.kept ?? null) : null,
  };
}
