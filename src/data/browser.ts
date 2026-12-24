// The readers of a browser, made from what the app hands in: its `fetch`,
// the address of its own root, its one live clock and its frame callback.
// This file names no global: the app passes them, so a test passes fakes.
// No timer is held: a wait is counted on the app's clock, one frame at a time.

import { DATA_REPO, keptADay, type DeviceReply, type Kept, type ReadAnswer, type ReadJson, type ReplyStore, type Wait } from './load';
import { shippedPictureAddress, shippedReader } from './shipped';
import type { SourceOptions } from './source';

/** As much of `fetch` as is used. */
export type Fetch = (address: string, init?: { cache: 'no-cache' }) => Promise<{ ok: boolean; status?: number; headers?: ReplyHeaders | null; json(): Promise<unknown>; arrayBuffer(): Promise<ArrayBuffer> }>;
/** As much of a reply's headers as is read: one header by its name, null where the page is not given it. */
export type ReplyHeaders = { get(name: string): string | null };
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

/**
 * The longest a host is left alone on its own word (`Retry-After`). DECIDED HERE, not in the spec: a header that
 * names a day or a year would leave the page with no weather for the whole visit on one reply's word.
 */
export const RETRY_AFTER_MOST_MS = 3600 * 1000;
/**
 * How long a reply asks to be left alone (kit/spec/DATA.md 12.2: "A `Retry-After` header is obeyed"), in
 * milliseconds; null where it does not say, or the page is not given the header. The header is a count of seconds,
 * or a date; a date is read against the reply's own `Date` header, never against the device's clock, and where the
 * page is not given that header the date says nothing. STATED, MDN, Access-Control-Expose-Headers
 * (https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Headers/Access-Control-Expose-Headers): a page on
 * another site is given a header outside the safelist only where the host names it. MEASURED Dec 16, 2026, 12:37 PM
 * MT: the weather service named X-Correlation-Id, X-Request-Id and X-Server-Id, and no other. So as the service
 * answers today a page reads no `Retry-After` from it, and this reads null there. UNKNOWN: whether it sends one.
 */
export function retryAfterMs(headers: ReplyHeaders | null | undefined): number | null {
  let said: string | null = null;
  let sent: string | null = null;
  try {
    said = headers?.get('retry-after') ?? null;
    sent = headers?.get('date') ?? null;
  } catch {
    return null;
  }
  if (typeof said !== 'string') return null;
  const text = said.trim();
  if (/^\d{1,9}$/.test(text)) return Number(text) * 1000;
  if (!/[a-z]/i.test(text) || typeof sent !== 'string') return null;
  const until = Date.parse(text);
  const from = Date.parse(sent);
  return Number.isNaN(until) || Number.isNaN(from) ? null : Math.max(0, until - from);
}
/** The hosts that asked to be left alone and have not yet been (`hostHolds`). */
export interface HostHolds {
  /** True while the address's host is left alone: no call goes to it. */
  held(address: string): boolean;
  /** A reply of the address's host asked for `ms`: the host is left alone that long from now, `RETRY_AFTER_MOST_MS` at most. The newest word stands. */
  ask(address: string, ms: number): void;
}
/**
 * A HOST THAT ASKS TO BE LEFT ALONE IS LEFT ALONE (12.2). The wait is counted on the page's clock (`wait`), from the
 * reply that asked. While it runs, a call to that host is not made and is a failed call: the tries after 5 and 30
 * seconds of that call are then not made either, a later round asks nothing of the host, and what the page holds
 * stands in as after any failed call. Another host is asked as before. Kept for the visit, never on the device.
 */
export function hostHolds(wait: Wait): HostHolds {
  const holds = new Map<string, object>();
  const hostOf = (address: string): string | null => {
    try {
      return new URL(address).host;
    } catch {
      return null;
    }
  };
  return {
    held: (address) => {
      const host = hostOf(address);
      return host !== null && holds.has(host);
    },
    ask: (address, ms) => {
      const host = hostOf(address);
      if (host === null || !Number.isFinite(ms) || ms <= 0) return;
      const hold = {};
      holds.set(host, hold);
      void wait(Math.min(ms, RETRY_AFTER_MOST_MS)).then(() => {
        if (holds.get(host) === hold) holds.delete(host);
      });
    },
  };
}

/** A reader of a source that ends its call when `signal` says so; given none, it reads as a plain reader does. */
export type EndedRead<T> = (address: string, signal?: AbortSignal) => Promise<T | null>;
/**
 * What `fetch` is given, with the call's end beside it. `Fetch` names the cache alone, so that a stand-in written
 * for it stands as it is; the page's own `fetch` is handed the whole of it (src/app/main.tsx passes it on) and ends
 * the call when told to. A stand-in that reads no `signal` leaves its call out, as before.
 */
const withEnd = (init: { cache: 'no-cache' } | undefined, signal: AbortSignal | undefined): { cache: 'no-cache' } | undefined =>
  signal ? ({ ...init, signal } as unknown as { cache: 'no-cache' }) : init;

/**
 * Reads an address of a source. No header is added and no query is made up (2.4). A reply that is not `ok` or not JSON is a failed call.
 * Given `holds`: a reply that is not `ok` and names a `Retry-After` leaves its host alone that long, and a call to a host left alone is not made.
 */
export function outsideReader(fetchOf: Fetch, holds?: HostHolds): EndedRead<unknown> {
  return async (address, signal) => {
    try {
      if (holds?.held(address)) return null;
      const reply = await fetchOf(address, withEnd(recheck(address), signal));
      if (reply.ok) return await reply.json();
      const ms = holds ? retryAfterMs(reply.headers) : null;
      if (ms !== null) holds?.ask(address, ms);
      return null;
    } catch {
      return null;
    }
  };
}

/** Reads an address of a source and gives the status with the body: POINT for the device's position, where a 404 is itself the answer (12.6). */
export function outsideAnswerReader(fetchOf: Fetch, holds?: HostHolds): EndedRead<NonNullable<Awaited<ReturnType<ReadAnswer>>>> {
  return async (address, signal) => {
    try {
      if (holds?.held(address)) return null;
      const reply = await fetchOf(address, withEnd(recheck(address), signal));
      const ms = holds && !reply.ok ? retryAfterMs(reply.headers) : null;
      if (ms !== null) holds?.ask(address, ms);
      return { status: reply.status ?? (reply.ok ? 200 : 0), body: await reply.json().catch(() => null) };
    } catch {
      return null;
    }
  };
}

/**
 * Reads the bytes of a picture of the data repo (FIELDS). No header is added.
 * Given `holds`, as the readers of replies are: a picture is not asked of a host that is left alone, and a reply
 * that is not `ok` and names a `Retry-After` leaves its host alone that long.
 */
export function outsideBytesReader(fetchOf: Fetch, holds?: HostHolds): EndedRead<Uint8Array> {
  return async (address, signal) => {
    try {
      if (!address.startsWith(DATA_REPO)) return null;
      if (holds?.held(address)) return null;
      const reply = await (signal ? fetchOf(address, withEnd(undefined, signal)) : fetchOf(address));
      if (reply.ok) return new Uint8Array(await reply.arrayBuffer());
      const ms = holds ? retryAfterMs(reply.headers) : null;
      if (ms !== null) holds?.ask(address, ms);
      return null;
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

/**
 * THE LONGEST ONE CALL TO A SOURCE IS WAITED ON. kit/spec/DATA.md 12.6 names it for POINT: "no answer in 10 seconds"
 * is a failed call. Before this no call had a limit: `fetch` is given none, and a call that neither answered nor
 * failed held its round open for as long as the browser left it out. MEASURED Dec 18, 2026, 2:00 PM MT, by stand-in
 * (no browser): a first visit whose calls never ended stayed `loading` for good and asked nothing again, also after
 * the service was well; a later visit showed its kept weather and asked nothing again.
 * THE PICTURES OF THE DATA REPO STAND UNDER IT TOO (DECIDED BY DATA, Dec 18, 2026; the spec names no limit for them).
 * MEASURED that day, 5:26 PM MT, by stand-in: with a picture's call that never ended, the Map's hours of that layer
 * showed no number at any city for the 61 minutes read, also after the host was well, because the layer's read
 * never ended and is not begun twice. With the limit the read ends, and a later round reads the layer again.
 * MEASURED as stored, the showcase day's fields: the largest picture is 84,767 bytes; the largest reply of the
 * weather service that stands under the same limit is 273,500 bytes.
 */
export const CALL_LIMIT_MS = 10 * 1000;
/**
 * A reader that waits on each call no longer than `ms` of the app's clock, looked at once a frame as every wait is
 * (`waitOn`): a call with no answer by then is a failed call (null), and the tries of 12.2 follow as after any
 * failed call. AN ANSWER THAT LANDS AFTER THE LIMIT IS DISCARDED: the call has failed, and what it brings late is
 * read by no one. The call itself is not ended here: `onePerAddress` ends it when its address is asked again, or
 * once it has been out `CALL_OUT_MOST_MS`.
 * No frame is asked for once a call has ended.
 */
export function withinLimit<T>(read: (address: string) => Promise<T | null>, clock: SecondsClock, nextFrame: NextFrame, ms: number = CALL_LIMIT_MS): (address: string) => Promise<T | null> {
  return (address) =>
    new Promise<T | null>((resolve) => {
      let over = false;
      const end = (value: T | null): void => {
        if (over) return;
        over = true;
        resolve(value);
      };
      const until = clock.seconds() + ms / 1000;
      const step = (): void => {
        if (over) return;
        if (clock.seconds() >= until) end(null);
        else nextFrame(step);
      };
      try {
        read(address).then(end, () => end(null));
      } catch {
        end(null);
      }
      if (!over) nextFrame(step);
    });
}

/**
 * THE LONGEST A CALL IS LEFT OUT. A call past its limit whose address no one asks for again was left out for the
 * rest of the visit: a picture whose read has failed is not asked again in the visit. MEASURED Dec 18, 2026,
 * 7:07 PM MT, by stand-in (no browser), 5 places, an hour's visit with every third call unanswered: one picture's
 * call stood out 3,463 seconds, and up to 19 calls to the data repo were out longer than a minute at once. STATED,
 * the Fetch standard names no limit of its own for a call (https://fetch.spec.whatwg.org/), and Chromium's source
 * allows 6 connections a host for HTTP/1.1
 * (https://chromium.googlesource.com/chromium/src/+/refs/tags/141.0.7382.1/net/socket/client_socket_pool_manager.cc).
 * 60 seconds is the shortest limit a browser sets itself that DATA has read (STATED, Apple,
 * https://developer.apple.com/documentation/foundation/urlsessionconfiguration/timeoutintervalforrequest), and
 * leaves an answer 50 seconds past its limit to land where the browser keeps it. DECIDED BY DATA.
 */
export const CALL_OUT_MOST_MS = 60 * 1000;

/** A signal of the device's own timer that says so after `ms`, or null where the device has none. */
export type DeviceTimer = (ms: number) => AbortSignal | null;
/**
 * THE DEVICE'S OWN TIMER FOR A CALL LEFT OUT. The 60 seconds are looked at once a frame, and a hidden page is given
 * no frame (STATED, MDN: "requestAnimationFrame() calls are paused in most browsers when running in background
 * tabs or hidden <iframe>s", https://developer.mozilla.org/en-US/docs/Web/API/Window/requestAnimationFrame).
 * MEASURED Dec 18, 2026, by stand-in (no browser): with no frame run a call that never answered was still out
 * after 600 seconds of the page's clock. `AbortSignal.timeout` needs no frame (STATED, MDN,
 * https://developer.mozilla.org/en-US/docs/Web/API/AbortSignal/timeout_static). It is the one timer of the device
 * in src/: it ends a call and nothing else, moves nothing drawn, and a `capture` page, which calls nothing, never
 * asks for it.
 */
export const deviceTimer: DeviceTimer = (ms) => {
  try {
    return typeof AbortSignal !== 'undefined' && typeof AbortSignal.timeout === 'function' ? AbortSignal.timeout(ms) : null;
  } catch {
    return null;
  }
};

/**
 * ONE REQUEST AT A TIME PER ADDRESS (kit/spec/DATA.md 2.4), over a reader that waits no longer than `ms` on a call
 * (`withinLimit`). Each asker of the source keeps its own count of what is out (`courteous`, src/data/load.ts), and
 * a call past its limit stayed out while every try and every later round put one more beside it. MEASURED Dec 18,
 * 2026, 6:02 PM MT, by stand-in (no browser): with a host that took 4 seconds a call an address of the data repo
 * was out 3 times at once; with every third call unanswered, up to 9 calls were out at one address. Here:
 *   - an address whose call is out and within its limit is not called again: the asker is given that call's
 *     answer, and so waits no longer than that call does;
 *   - a call past its limit is left out until its address is asked again or it has been out `mostMs` of the app's
 *     clock (`CALL_OUT_MOST_MS`), whichever is first, and is ended then (`AbortController`); asked again, before
 *     the new call is made. DECIDED BY DATA: not ended at the limit, because RECKONED an answer that lands late
 *     is kept by the browser where its headers allow, and the try after it is then answered from there.
 *   - where no frame runs (a hidden page) the page's clock is not looked at: the call is ended by the device's own
 *     timer (`timer`, `deviceTimer`) after the same `mostMs`, where the device has one.
 * Where the device has no `AbortController` a late call cannot be ended, and the address is asked as before.
 * No frame is asked for once a call has answered or has been ended, nor for a call that cannot be ended.
 * Kept for the visit, by address, for this one reader: a reply and a status of one address are two readers.
 */
export function onePerAddress<T>(
  read: EndedRead<T>,
  clock: SecondsClock,
  nextFrame: NextFrame,
  ms: number = CALL_LIMIT_MS,
  mostMs: number = CALL_OUT_MOST_MS,
  timer: DeviceTimer = deviceTimer,
): (address: string) => Promise<T | null> {
  type Call = { answer: Promise<T | null>; late: boolean; end: () => void };
  const out = new Map<string, Call>();
  const ready = new Map<string, { value: T; until: number; call: Call }>();
  return (address) => {
    const saved = ready.get(address);
    if (saved) {
      ready.delete(address);
      if (clock.seconds() < saved.until) return Promise.resolve(saved.value);
    }
    const had = out.get(address);
    if (had && !had.late) return had.answer;
    had?.end();
    const ender = typeof AbortController === 'function' ? new AbortController() : null;
    const call: Call = { answer: Promise.resolve(null), late: false, end: () => ender?.abort() };
    out.set(address, call);
    const gone = (): void => {
      if (out.get(address) === call) out.delete(address);
    };
    // The device's own timer beside the page's clock: whichever says so first ends the call, and only this call.
    if (ender)
      timer(mostMs)?.addEventListener(
        'abort',
        () => {
          if (ready.get(address)?.call === call) ready.delete(address);
          if (out.get(address) !== call) return;
          out.delete(address);
          call.end();
        },
        { once: true },
      );
    const until = clock.seconds() + mostMs / 1000;
    const watch = (): void => {
      if (out.get(address) !== call) return;
      if (clock.seconds() < until) {
        nextFrame(watch);
        return;
      }
      out.delete(address);
      call.end();
    };
    let asked: Promise<T | null>;
    try {
      asked = read(address, ender?.signal);
    } catch {
      asked = Promise.resolve(null);
    }
    const whole = asked.then(
      (value) => {
        if (call.late && out.get(address) === call && value !== null && clock.seconds() < until) {
          ready.set(address, { value, until, call });
        }
        gone();
        return value;
      },
      () => {
        gone();
        return null;
      },
    );
    call.answer = withinLimit(() => whole, clock, nextFrame, ms)(address).then((value) => {
      // Still listed once its wait is over: the call itself has not ended, and is past its limit.
      if (out.get(address) === call) {
        call.late = true;
        if (ender) nextFrame(watch);
      }
      return value;
    });
    return call.answer;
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

/**
 * The longest the page waits on the device's store for one turn, where it is given a wait. A store that has not
 * answered by then has failed, as one that refuses has (12.2: the visit begins with nothing and asks as a first visit
 * does). MEASURED Dec 18, 2026, 1:33 PM MT with a stand-in: a store that neither answered nor refused left the visit
 * asking nothing at all. STATED on WebKit's tracker, bug 226547: on iOS 14.6 the first `open` of a page at times
 * stayed pending for good with no handler called.
 */
export const DEVICE_STORE_WAIT_MS = 3000;

/**
 * The browser's IndexedDB, or none. A browser set to keep no site data throws when it is asked for its store
 * (STATED by MDN of Firefox: "attempting to access the IndexedDB factory object throws a SecurityError exception"),
 * as it does for `localStorage`: the page then keeps nothing and goes on.
 */
function browserStore(): IDBFactory | undefined {
  try {
    if (import.meta.env.MODE === 'private') return undefined;
    return (globalThis as { indexedDB?: IDBFactory | null }).indexedDB ?? undefined;
  } catch {
    return undefined;
  }
}

/**
 * The device's store of replies (12.2) in a browser: IndexedDB, one record per file of a set. Null where the
 * browser gives none (a private window of some). Opened at the first use; a failure is the caller's to bear.
 *
 * A connection the browser has closed is not kept: the next turn opens anew, and a turn that fails is tried once
 * more on a new connection before the caller hears of it (every turn here may be done twice with the same end).
 * STATED by the IndexedDB standard: a connection closed by the browser ("loss of access to the file system, a
 * permission change, or clearing of the storage key's storage") is told by `close`, and `transaction` on it throws.
 * STATED on WebKit's tracker, bugs 273827 and 277615: on a phone the connection is lost while the page is in the
 * background, at times with no `close`, and WebKit's own word is to open again and do the turn again. No browser
 * was run: the tests hold this against a stand-in.
 *
 * Given a `wait`, no turn is waited on longer than `DEVICE_STORE_WAIT_MS`.
 */
export function deviceReplies(factory: IDBFactory | undefined = browserStore(), wait?: Wait): ReplyStore | null {
  if (!factory) return null;
  const NAME = 'weather-replies';
  const STORE = 'replies';
  let opened: Promise<IDBDatabase> | null = null;
  /** The connections that have opened: one still asked for when a wait ends is asked for anew. */
  const answered = new WeakSet<Promise<IDBDatabase>>();
  const lose = (mine: Promise<IDBDatabase>): void => {
    if (opened === mine) opened = null;
  };
  const open = (): Promise<IDBDatabase> => {
    if (opened !== null) return opened;
    const mine: Promise<IDBDatabase> = new Promise<IDBDatabase>((resolve, reject) => {
      const ask = factory.open(NAME, 1);
      ask.onupgradeneeded = () => {
        if (!ask.result.objectStoreNames.contains(STORE)) ask.result.createObjectStore(STORE);
      };
      ask.onsuccess = () => {
        const db = ask.result;
        db.onclose = () => lose(mine);
        // Another page asks this one to give the store up: it is given up, and opened anew when next needed.
        db.onversionchange = () => {
          lose(mine);
          db.close();
        };
        answered.add(mine);
        resolve(db);
      };
      ask.onerror = () => reject(ask.error ?? new Error('the store did not open'));
      ask.onblocked = () => reject(new Error('the store is held by another page'));
    }).catch((error: unknown) => {
      lose(mine);
      throw error;
    });
    opened = mine;
    return mine;
  };
  const once = async <T>(mode: IDBTransactionMode, work: (store: IDBObjectStore) => () => T): Promise<T> => {
    const mine = open();
    const db = await mine;
    try {
      return await new Promise<T>((resolve, reject) => {
        const turn = db.transaction(STORE, mode);
        const result = work(turn.objectStore(STORE));
        turn.oncomplete = () => resolve(result());
        turn.onerror = () => reject(turn.error ?? new Error('the store failed'));
        turn.onabort = () => reject(turn.error ?? new Error('the store gave up'));
      });
    } catch (error) {
      lose(mine);
      try {
        db.close();
      } catch {
        // Closed already.
      }
      throw error;
    }
  };
  const within = <T>(mode: IDBTransactionMode, work: (store: IDBObjectStore) => () => T): Promise<T> => {
    const done = once(mode, work).catch(() => once(mode, work));
    if (wait === undefined) return done;
    return new Promise<T>((resolve, reject) => {
      let ended = false;
      const end = (): void => {
        ended = true;
      };
      done.then(end, end);
      done.then(resolve, reject);
      // The wait of a turn that has ended changes nothing: a connection a later turn is asking for is left to it.
      const late = (): void => {
        if (ended) return;
        if (opened !== null && !answered.has(opened)) opened = null;
        reject(new Error('the store did not answer'));
      };
      void wait(DEVICE_STORE_WAIT_MS).then(late, late);
    });
  };
  return {
    all: () =>
      within('readonly', (store) => {
        const keys = store.getAllKeys();
        const values = store.getAll();
        return () => Object.fromEntries((keys.result as IDBValidKey[]).map((key, i) => [String(key), (values.result as DeviceReply[])[i]!]));
      }),
    put: (replies) =>
      within('readwrite', (store) => {
        for (const [file, entry] of Object.entries(replies)) store.put(entry, file);
        return () => undefined;
      }),
    drop: (files) =>
      within('readwrite', (store) => {
        for (const file of files) store.delete(file);
        return () => undefined;
      }),
  };
}

/** The site's own worker, a file at the site's root (public/sw.js). */
export const SHELL_WORKER = 'sw.js';
/** The address this program was read from: in a build a file of `assets/`, one folder under the site's own. */
const OWN_SCRIPT: string = import.meta.url;
/** The most files of one page the browser is asked to remember the names of (its own default is 250). */
export const SHELL_FILES_MOST = 2000;

/** What `keepShell` needs of a page: the browser's workers, the names of the files the page has read, and its `load`. */
export interface ShellHost {
  workers: {
    readonly controller: { postMessage(message: unknown): void } | null;
    register(address: string, options: { scope: string }): Promise<unknown>;
    addEventListener(type: 'controllerchange', listener: () => void, options: { once: true }): void;
  };
  /** The address of every file the page has read so far. */
  read(): string[];
  /** Runs `then` once the page itself has loaded: the worker never competes with the first picture. */
  loaded(then: () => void): void;
  /** Listen for a connection returning until registration succeeds. */
  onOnline?(then: () => void): () => void;
  /** Hands on the address of each file the page reads from now on, as its read ends. */
  watch(then: (files: string[]) => void): void;
}

/** The page's own host, or null where the browser has no workers (an old browser, a page not served over https, a test). */
export function pageShellHost(): ShellHost | null {
  if (import.meta.env.MODE === 'private') return null;
  const page = globalThis as { navigator?: Navigator; performance?: Performance; document?: Document; addEventListener?: Window['addEventListener']; removeEventListener?: Window['removeEventListener']; PerformanceObserver?: typeof PerformanceObserver };
  // A page inside a sandboxed frame has no origin of its own, and the browser refuses the very read of its workers
  // (it throws). Such a page keeps no shell and opens as it did before there was a worker.
  let workers: ServiceWorkerContainer | undefined;
  try {
    workers = page.navigator?.serviceWorker;
  } catch {
    return null;
  }
  if (!workers || !page.document) return null;
  try {
    page.performance?.setResourceTimingBufferSize?.(SHELL_FILES_MOST);
  } catch {
    // The browser's own count is used.
  }
  return {
    workers,
    read: () => (page.performance?.getEntriesByType?.('resource') ?? []).map((entry) => entry.name),
    loaded: (then) => {
      if (page.document!.readyState === 'complete') then();
      else page.addEventListener?.('load', () => then(), { once: true });
    },
    onOnline: (then) => {
      page.addEventListener?.('online', then);
      return () => page.removeEventListener?.('online', then);
    },
    watch: (then) => {
      try {
        if (page.PerformanceObserver) new page.PerformanceObserver((list) => then(list.getEntries().map((entry) => entry.name))).observe({ type: 'resource' });
      } catch {
        // A browser that cannot watch keeps what the page had read when the worker took it over.
      }
    },
  };
}

/**
 * The shell is kept on the device (kit/spec/SCREENS.md, section 11: the shell "opens with no connection"). The site's worker
 * is registered once the page has loaded. On the first visit the page was read before the worker stood, so the page names
 * the files it read, and each whose read ends later, and the worker keeps each; on every later visit every file of the
 * site passes the worker, which keeps it.
 * Never in capture and never on the development server (`browserOptions`), never from a page inside a sandboxed frame
 * (`pageShellHost`), and never with a scope outside the folder the program itself was read from.
 */
export function keepShell(root: string, host: ShellHost | null = pageShellHost(), script: string = OWN_SCRIPT): void {
  if (!host) return;
  const site = new URL('./', root).href;
  // The worker's scope is the site's own folder and never a folder above it that other sites share: where the page's
  // address gives another folder than the one this program was read from, no worker is registered.
  if (/^https?:/.test(script) && new URL('../', script).href !== site) return;
  const { workers } = host;
  if (!workers.controller) {
    const own = (names: string[]): string[] => names.filter((name) => name.startsWith(site));
    workers.addEventListener('controllerchange', () => {
      workers.controller?.postMessage({ type: 'keep', files: [site, ...own(host.read())] });
      // A file whose read began before the worker took the page over and ended after it is on neither list: each read
      // that ends from now on is named too (the worker reads again only what it does not hold).
      host.watch((names) => {
        const files = own(names);
        if (files.length > 0) workers.controller?.postMessage({ type: 'keep', files });
      });
    }, { once: true });
  }
  host.loaded(() => {
    // The page may finish loading just as the connection drops. Listen before trying:
    // a reconnect can precede the failed reply. Never run two registrations together.
    const address = new URL(SHELL_WORKER, site).href;
    let pending = false;
    let reconnected = false;
    const register = async (): Promise<void> => {
      pending = true;
      reconnected = false;
      try {
        await workers.register(address, { scope: site });
      } catch {
        pending = false;
        if (reconnected) void register();
        return;
      }
      stop?.();
    };
    const stop = host.onOnline?.(() => {
      if (pending) reconnected = true;
      else void register();
    });
    void register();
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
export function browserOptions(parts: BrowserParts): Pick<SourceOptions, 'shipped' | 'sameOrigin' | 'sameOriginBytes' | 'outside' | 'wait' | 'shippedBytes' | 'outsideBytes' | 'kept' | 'answer' | 'replies'> {
  const live = parts.clock !== null && parts.nextFrame !== null;
  // The sets' own list is asked for here, as the page begins and beside whatever the page reads first: a path no set has reads the
  // list and no file, so the first file of the first set waits on no round trip of the list's.
  void shippedReader('').catch(() => null);
  // The shell is kept where the weather is: on a visitor's own page, never in capture and never on the development server.
  if (live && parts.kept && import.meta.env.PROD) keepShell(parts.root);
  // A host that asks to be left alone is left alone, by the two readers of replies and the reader of pictures (`hostHolds`, 12.2).
  const holds = live ? hostHolds(waitOn(parts.clock!, parts.nextFrame!)) : undefined;
  return {
    shipped: shippedReader,
    sameOrigin: sameOriginReader(parts.fetch, parts.root),
    sameOriginBytes: sameOriginBytesReader(parts.fetch, parts.root),
    shippedBytes: shippedBytesReader(parts.fetch, parts.root),
    // No call to a source is waited on longer than `CALL_LIMIT_MS` of the page's own clock (`withinLimit`): the
    // weather service's replies, the data repo's lists, and its pictures. And no address is out twice at once
    // (`onePerAddress`, 2.4).
    outside: live ? onePerAddress(outsideReader(parts.fetch, holds), parts.clock!, parts.nextFrame!) : null,
    wait: live ? waitOn(parts.clock!, parts.nextFrame!) : undefined,
    outsideBytes: live ? onePerAddress(outsideBytesReader(parts.fetch, holds), parts.clock!, parts.nextFrame!) : null,
    answer: live ? onePerAddress(outsideAnswerReader(parts.fetch, holds), parts.clock!, parts.nextFrame!) : null,
    kept: live ? (parts.kept ?? null) : null,
    // The device keeps replies only where it keeps the places (a page given no store keeps nothing), and never in capture.
    // The page's store keeps a forecast a day and a station's record 12 hours (`keptADay`, 12.1).
    // No turn of the store is waited on longer than `DEVICE_STORE_WAIT_MS` of the page's own clock.
    replies: live && parts.kept ? keptADay(deviceReplies(undefined, waitOn(parts.clock!, parts.nextFrame!))) : null,
  };
}
