// THE DEVICE'S STORE OF REPLIES COMES BACK AFTER THE BROWSER CLOSES IT, AND A STORE THAT NEVER ANSWERS STOPS NO VISIT.
// The store of 12.2 is IndexedDB, opened once for the life of a page. Two things a browser does to it, neither of
// which the page asked for:
//   1. It closes the connection. STATED by the IndexedDB standard: "A connection may be closed by a user agent in
//      exceptional circumstances, for example due to loss of access to the file system, a permission change, or
//      clearing of the storage key's storage", after which `transaction` throws. STATED on WebKit's tracker, bugs
//      273827 and 277615: on a phone it happens while the page is in the background, at times with no `close` told,
//      and WebKit's own word is to open the connection again and do the turn again.
//      READ before this mend: the closed connection was kept for the life of the page, so every later turn failed.
//      A page left open kept nothing more, and its next look with no connection began with nothing.
//   2. It never answers. STATED on WebKit's tracker, bug 226547: on iOS 14.6 the first `open` of a page at times
//      stayed pending for good, no handler called. MEASURED Dec 18, 2026, 1:33 PM MT with a stand-in store that
//      neither answered nor refused: the visit asked the weather service nothing (0 calls against 40).
// Held here against a stand-in for IndexedDB that closes, throws, aborts and hangs as those sources say a browser
// does. What this does not hold: any browser. No browser and no phone was run.
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { parseAddress } from '../src/app/address';
import { loadConfig } from '../src/core/config';
import { DEVICE_STORE_WAIT_MS, browserOptions, deviceReplies } from '../src/data/browser';
import { pointAddress, type Kept, type ReplyStore, type Wait } from '../src/data/load';
import { createSource } from '../src/data/source';
import { RECORDED, fromDisk } from './dataSet';

interface FakeTurn {
  objectStore: () => unknown;
  oncomplete: null | (() => void);
  onerror: null | (() => void);
  onabort: null | (() => void);
  error: Error | null;
}
interface FakeDb {
  closed: boolean;
  closes: number;
  onclose: null | (() => void);
  onversionchange: null | (() => void);
  objectStoreNames: { contains: () => boolean };
  createObjectStore: () => void;
  close: () => void;
  transaction: () => FakeTurn;
}

/**
 * As much of IndexedDB as `deviceReplies` asks of it, with what a browser may do to a page: a turn's writes land
 * together when it ends or not at all; a closed connection throws at `transaction`; the browser may close every
 * connection (telling `close` or not), abort the next turns, or leave `open` unanswered.
 */
const fakeIdb = () => {
  const records = new Map<string, unknown>();
  const later = (work: () => void) => void Promise.resolve().then(work);
  const dbs: FakeDb[] = [];
  const plan = { openHangs: false, openSlow: false, openFails: false, openThrows: false, abortNext: 0, turns: 0, opens: 0, thrown: 0 };
  const slow: (() => void)[] = [];
  const makeDb = (): FakeDb => {
    const db: FakeDb = {
      closed: false,
      closes: 0,
      onclose: null,
      onversionchange: null,
      objectStoreNames: { contains: () => true },
      createObjectStore: () => undefined,
      close: () => {
        db.closed = true;
        db.closes += 1;
      },
      transaction: () => {
        if (db.closed) plan.thrown += 1;
        if (db.closed) throw Object.assign(new Error('The database connection is closing.'), { name: 'InvalidStateError' });
        plan.turns += 1;
        const staged: (() => void)[] = [];
        const store = {
          getAllKeys: () => ({
            get result() {
              return [...records.keys()];
            },
          }),
          getAll: () => ({
            get result() {
              return [...records.values()];
            },
          }),
          put: (value: unknown, key: string) => void staged.push(() => void records.set(key, value)),
          delete: (key: string) => void staged.push(() => void records.delete(key)),
        };
        const turn: FakeTurn = { objectStore: () => store, oncomplete: null, onerror: null, onabort: null, error: null };
        later(() => {
          if (plan.abortNext > 0 || db.closed) {
            if (plan.abortNext > 0) plan.abortNext -= 1;
            turn.error = Object.assign(new Error('Connection to Indexed Database server lost. Refresh the page to try again'), { name: 'UnknownError' });
            turn.onabort?.();
            return;
          }
          staged.forEach((write) => write());
          turn.oncomplete?.();
        });
        return turn;
      },
    };
    dbs.push(db);
    return db;
  };
  const factory = {
    open: () => {
      plan.opens += 1;
      // Chrome's words where a page may keep nothing (a page of no origin, site data blocked).
      if (plan.openThrows) throw Object.assign(new Error("Failed to execute 'open' on 'IDBFactory': access to the Indexed Database API is denied in this context."), { name: 'SecurityError' });
      const ask: { result: FakeDb | null; onsuccess: null | (() => void); onupgradeneeded: null | (() => void); onerror: null | (() => void); onblocked: null | (() => void); error: Error | null } = { result: null, onsuccess: null, onupgradeneeded: null, onerror: null, onblocked: null, error: null };
      if (plan.openHangs) return ask;
      (plan.openSlow ? (work: () => void) => void slow.push(work) : later)(() => {
        if (plan.openFails) {
          ask.error = Object.assign(new Error('Connection to Indexed Database server lost. Refresh the page to try again'), { name: 'UnknownError' });
          ask.onerror?.();
          return;
        }
        ask.result = makeDb();
        ask.onsuccess?.();
      });
      return ask;
    },
  };
  return {
    factory: factory as unknown as IDBFactory,
    records,
    plan,
    dbs,
    /** The browser closes every connection, as when its storage process ends: told with `close`, or not told. */
    closeAll: (told: boolean) => {
      for (const db of dbs.filter((d) => !d.closed)) {
        db.closed = true;
        if (told) db.onclose?.();
      }
    },
    /** The opens asked for while `openSlow` stood are answered now. */
    answerOpens: () => slow.splice(0).forEach((work) => work()),
    /** Another page asks each connection to give the store up. */
    versionChange: () => dbs.filter((d) => !d.closed).forEach((db) => db.onversionchange?.()),
  };
};

/** A wait that ends when the test says. */
const heldWait = () => {
  const asked: number[] = [];
  const ends: (() => void)[] = [];
  const wait: Wait = (ms) =>
    new Promise<void>((done) => {
      asked.push(ms);
      ends.push(done);
    });
  return { wait, asked, endAll: () => ends.splice(0).forEach((end) => end()), endFirst: () => ends.shift()?.() };
};
const settle = async (): Promise<void> => {
  for (let i = 0; i < 40; i += 1) await Promise.resolve();
};
/** How a promise stands now: its value, the message it failed with, or 'pending'. */
const stand = async <T,>(promise: Promise<T>): Promise<unknown> => {
  let now: unknown = 'pending';
  promise.then(
    (value) => (now = value === undefined ? 'done' : value),
    (error: unknown) => (now = 'failed: ' + (error instanceof Error ? error.message : String(error))),
  );
  await settle();
  return now;
};
const A = { 'hourly/here.json': { atMs: 7, reply: { a: 1 } } };
const B = { 'obs/KSEA.json': { atMs: 9, reply: { b: 2 } } };

describe('a connection the browser closed is opened anew', () => {
  it('told with close: the next turn opens again and finds what was kept', async () => {
    const fake = fakeIdb();
    const store = deviceReplies(fake.factory)!;
    await store.put(A);
    expect(fake.plan.opens).toBe(1);
    fake.closeAll(true);
    await store.put(B);
    expect(fake.plan.opens).toBe(2);
    expect(await store.all()).toEqual({ ...A, ...B });
    expect(fake.plan.opens).toBe(2);
    // Told, the page did not so much as try the closed connection.
    expect(fake.plan.thrown).toBe(0);
  });

  it('not told: the turn that finds the connection closed opens again and is done, and the caller hears of no failure', async () => {
    const fake = fakeIdb();
    const store = deviceReplies(fake.factory)!;
    await store.put(A);
    fake.closeAll(false);
    await expect(store.put(B)).resolves.toBeUndefined();
    expect(fake.plan.opens).toBe(2);
    expect(fake.plan.thrown).toBe(1);
    expect(await store.all()).toEqual({ ...A, ...B });
    fake.closeAll(false);
    expect(await store.all()).toEqual({ ...A, ...B });
    fake.closeAll(false);
    await store.drop(['hourly/here.json']);
    expect(await store.all()).toEqual(B);
    expect(fake.plan.opens).toBe(4);
  });

  it('lost in the middle of a turn: the turn is done once more on a new connection, and its writes land once', async () => {
    const fake = fakeIdb();
    const store = deviceReplies(fake.factory)!;
    await store.put(A);
    fake.plan.abortNext = 1;
    await expect(store.put(B)).resolves.toBeUndefined();
    expect([...fake.records.keys()]).toEqual(['hourly/here.json', 'obs/KSEA.json']);
    expect(fake.plan.opens).toBe(2);
    // The connection the turn failed on is closed, not left open behind the page.
    expect(fake.dbs[0]!.closes).toBe(1);
    fake.plan.abortNext = 1;
    expect(await store.all()).toEqual({ ...A, ...B });
  });

  it('asked by another page to give the store up: it is given up, and opened again when next needed', async () => {
    const fake = fakeIdb();
    const store = deviceReplies(fake.factory)!;
    await store.put(A);
    fake.versionChange();
    expect(fake.dbs[0]!.closes).toBe(1);
    expect(await store.all()).toEqual(A);
    expect(fake.plan.opens).toBe(2);
  });

  it('many turns at once on a connection that was closed: each is done, on one new connection', async () => {
    const fake = fakeIdb();
    const store = deviceReplies(fake.factory)!;
    await store.put(A);
    fake.closeAll(false);
    await Promise.all([store.put(B), store.put({ 'grid/here.json': { atMs: 9, reply: 3 } }), store.put({ 'forecast/here.json': { atMs: 9, reply: 4 } })]);
    expect(Object.keys(await store.all()).sort()).toEqual(['forecast/here.json', 'grid/here.json', 'hourly/here.json', 'obs/KSEA.json']);
    expect(fake.plan.opens).toBe(2);
  });

  it('a store that fails every time fails the caller after two tries, keeps nothing half done, and is tried again at the next turn', async () => {
    const fake = fakeIdb();
    const store = deviceReplies(fake.factory)!;
    await store.put(A);
    fake.plan.abortNext = 2;
    await expect(store.put(B)).rejects.toThrow('Connection to Indexed Database server lost');
    expect(fake.plan.abortNext).toBe(0);
    expect([...fake.records.keys()]).toEqual(['hourly/here.json']);
    await store.put(B);
    expect(await store.all()).toEqual({ ...A, ...B });
  });

  it('a store that will not open again fails the caller, and opens when the browser lets it', async () => {
    const fake = fakeIdb();
    const store = deviceReplies(fake.factory)!;
    await store.put(A);
    fake.closeAll(false);
    fake.plan.openFails = true;
    await expect(store.all()).rejects.toThrow('Connection to Indexed Database server lost');
    await expect(store.put(B)).rejects.toThrow('Connection to Indexed Database server lost');
    fake.plan.openFails = false;
    expect(await store.all()).toEqual(A);
  });

  it('a store that works is opened once and each turn is done once', async () => {
    const fake = fakeIdb();
    const store = deviceReplies(fake.factory)!;
    await store.put(A);
    await store.put(B);
    await store.all();
    await store.drop(['obs/KSEA.json']);
    expect(await store.all()).toEqual(A);
    expect(fake.plan.opens).toBe(1);
    expect(fake.plan.turns).toBe(5);
    expect(fake.dbs[0]!.closes).toBe(0);
  });
});

describe('a store that never answers is not waited on for good', () => {
  it('the wait is 3 seconds', () => {
    expect(DEVICE_STORE_WAIT_MS).toBe(3000);
  });

  it('given a wait: a turn on a store that never opens fails when the wait ends and not before, and the next turn asks to open again', async () => {
    const fake = fakeIdb();
    fake.plan.openHangs = true;
    const held = heldWait();
    const store = deviceReplies(fake.factory, held.wait)!;
    const read = store.all();
    expect(await stand(read)).toBe('pending');
    expect(held.asked).toEqual([DEVICE_STORE_WAIT_MS]);
    held.endAll();
    expect(await stand(read)).toBe('failed: the store did not answer');
    expect(fake.plan.opens).toBe(1);
    // The browser answers from now on: the store is whole again without the page being read anew.
    fake.plan.openHangs = false;
    expect(await stand(store.put(A))).toBe('done');
    expect(fake.plan.opens).toBe(2);
    expect(await stand(store.all())).toEqual(A);
  });

  it('given no wait: the turn stays unanswered, as before', async () => {
    const fake = fakeIdb();
    fake.plan.openHangs = true;
    const store = deviceReplies(fake.factory)!;
    expect(await stand(store.all())).toBe('pending');
  });

  it('a store that answers gives its answer, and the wait ending later changes nothing', async () => {
    const fake = fakeIdb();
    const held = heldWait();
    const store = deviceReplies(fake.factory, held.wait)!;
    await store.put(A);
    const read = store.all();
    expect(await stand(read)).toEqual(A);
    held.endAll();
    await settle();
    expect(await read).toEqual(A);
    expect(await store.all()).toEqual(A);
    expect(fake.plan.opens).toBe(1);
    expect(fake.dbs[0]!.closes).toBe(0);
  });

  it('the wait of a turn long ended leaves alone a connection a later turn is still asking for', async () => {
    const fake = fakeIdb();
    const held = heldWait();
    const store = deviceReplies(fake.factory, held.wait)!;
    await store.put(A);
    fake.closeAll(true);
    fake.plan.openSlow = true;
    const write = store.put(B);
    expect(await stand(write)).toBe('pending');
    expect(fake.plan.opens).toBe(2);
    // The first turn's wait ends now, long after that turn did.
    held.endFirst();
    await settle();
    const read = store.all();
    await settle();
    expect(fake.plan.opens).toBe(2);
    fake.answerOpens();
    expect(await stand(write)).toBe('done');
    expect(await stand(read)).toEqual({ ...A, ...B });
    expect(fake.dbs.length).toBe(2);
  });

  it('the page gives its store the page\'s own clock: 3 seconds of it and no less', async () => {
    const fake = fakeIdb();
    fake.plan.openHangs = true;
    const world = globalThis as { indexedDB?: IDBFactory };
    const before = world.indexedDB;
    world.indexedDB = fake.factory;
    try {
      let seconds = 100;
      let frames: (() => void)[] = [];
      const frame = async () => {
        const due = frames;
        frames = [];
        due.forEach((step) => step());
        await settle();
      };
      const kept = { get: () => null, set: () => undefined };
      const made = browserOptions({ fetch: async () => ({ ok: false, json: async () => null, arrayBuffer: async () => new ArrayBuffer(0) }), root: 'http://127.0.0.1:1/', clock: { seconds: () => seconds }, nextFrame: (step) => void frames.push(step), kept });
      const read = made.replies!.all();
      expect(await stand(read)).toBe('pending');
      seconds = 102.9;
      await frame();
      expect(await stand(read)).toBe('pending');
      seconds = 103;
      await frame();
      expect(await stand(read)).toBe('failed: the store did not answer');
    } finally {
      if (before === undefined) delete world.indexedDB;
      else world.indexedDB = before;
    }
  });
});

// STATED by MDN (Storage access policy), of Firefox where site data is blocked: "IndexedDB: attempting to access the
// IndexedDB factory object throws a SecurityError exception." STATED on Mozilla's tracker, bug 1641521: "When
// window.indexedDB is accessed, an uncaught SecurityError is thrown". The same browser throws for localStorage, which
// the page already bears (src/app/main.tsx, `kept`). No browser was run: held against a stand-in.
describe('a browser that will not say whether it has a store', () => {
  const live = () => {
    const kept = { get: () => null, set: () => undefined };
    return { kept, parts: { fetch: async () => ({ ok: false, json: async () => null, arrayBuffer: async () => new ArrayBuffer(0) }), root: 'http://127.0.0.1:1/', clock: { seconds: () => 100 }, nextFrame: () => undefined, kept } };
  };
  /** The world with `indexedDB` read as `how` gives it, for the length of `work`. */
  const withStore = (how: PropertyDescriptor, work: () => void): void => {
    const before = Object.getOwnPropertyDescriptor(globalThis, 'indexedDB');
    Object.defineProperty(globalThis, 'indexedDB', { configurable: true, ...how });
    try {
      work();
    } finally {
      if (before === undefined) delete (globalThis as { indexedDB?: unknown }).indexedDB;
      else Object.defineProperty(globalThis, 'indexedDB', before);
    }
  };
  const insecure = (): never => {
    throw Object.assign(new Error('The operation is insecure.'), { name: 'SecurityError' });
  };

  it('throws when asked for its store: there is no store, and the page is given every other part', () => {
    withStore({ get: insecure }, () => {
      expect(deviceReplies()).toBeNull();
      const { kept, parts } = live();
      const made = browserOptions(parts);
      expect(made.replies).toBeNull();
      expect(made.kept).toBe(kept);
      expect(made.outside).not.toBeNull();
      expect(made.wait).toBeDefined();
    });
  });

  it('gives null for its store: there is no store', () => {
    withStore({ value: null, writable: true }, () => {
      expect(deviceReplies()).toBeNull();
      expect(browserOptions(live().parts).replies).toBeNull();
    });
  });

  it('gives a store: the page has it', () => {
    withStore({ value: fakeIdb().factory, writable: true }, () => {
      expect(browserOptions(live().parts).replies).not.toBeNull();
    });
  });
});

describe('what a visitor has of it', () => {
  const manifest = JSON.parse(readFileSync(join(RECORDED, 'manifest.json'), 'utf8')) as { files: { path: string; address: string }[]; places: { id: string; name: string; state: string; latitude: number; longitude: number }[] };
  const fileOf = new Map(manifest.files.map((f) => [f.address, f.path]));
  const read = (address: string): unknown | null => {
    const file = fileOf.get(address);
    return file ? (JSON.parse(readFileSync(join(RECORDED, file), 'utf8')) as unknown) : null;
  };
  const town = (id: string) => manifest.places.find((p) => p.id === id)!;
  const SEATTLE_POINT = pointAddress(town('seattle-wa').latitude, town('seattle-wa').longitude);
  /** The device near Seattle; not the town's own address. */
  const P1: [number, number] = [47.61, -122.33];
  const NOW = Date.parse('2026-12-05T06:39:00Z');
  const MINUTE = 60 * 1000;
  const config = loadConfig();
  const address = parseAddress('/?mode=live&place=here', config);
  const repo = (file: string) => fromDisk(join(__dirname, '..', file));
  const wait = async (): Promise<void> => undefined;
  const textStore = (): Kept => {
    const text = new Map<string, string>();
    return { get: (key) => text.get(key) ?? null, set: (key, value) => void text.set(key, value), keys: () => [...text.keys()], remove: (key) => void text.delete(key) };
  };
  /** One visit; `ended` is false where the visit was still waiting a quarter of a second on. */
  const visit = async (kept: Kept, replies: ReplyStore, how: 'all' | 'none', min: number) => {
    const now = NOW + min * MINUTE;
    let calls = 0;
    const service = async (asked: string): Promise<unknown | null> => {
      calls += 1;
      return how === 'none' ? null : read(asked === pointAddress(P1[0], P1[1]) ? SEATTLE_POINT : asked);
    };
    const answer = async (): Promise<{ status: number; body: unknown | null }> => {
      if (how === 'none') throw new Error('no connection');
      return { status: 200, body: read(SEATTLE_POINT) };
    };
    const source = createSource(config, address, { outside: service, wait, kept, replies, firstPlace: town('nampa-id'), sameOrigin: repo, position: async () => ({ latitude: P1[0], longitude: P1[1] }), answer });
    const work = (async () => {
      await source.load(address, now);
      await source.locate(now);
      await source.load(address, now);
      for (let i = 0; i < 80; i += 1) await Promise.resolve();
      source.values(address, now);
      await source.load(address, now);
      await new Promise((done) => setTimeout(done, 20));
      return true;
    })();
    const ended = await Promise.race([work, new Promise<boolean>((done) => setTimeout(() => done(false), 250))]);
    return { ended, calls, values: source.values(address, now) };
  };

  it('the browser closed the store while the page was in the background: what the page reads after is kept, and is there with no connection', async () => {
    const fake = fakeIdb();
    const store = deviceReplies(fake.factory)!;
    const kept = textStore();
    const first = await visit(kept, store, 'all', 0);
    expect(first.values.get('now.temp')?.text).toBe('48°');
    /** The files kept, by the time each was kept at. Nampa is the place of a first visit, asked once and not again. */
    const keptAt = (ms: number) => [...fake.records.entries()].filter(([, record]) => (record as { atMs: number }).atMs === ms).length;
    expect(fake.records.size).toBe(26);
    expect(keptAt(NOW)).toBe(26);
    fake.closeAll(false);
    // The same store, as a page left open has, an hour on: the round's replies are kept, each in place of the older one.
    const second = await visit(kept, store, 'all', 60);
    expect(second.ended).toBe(true);
    expect(fake.records.size).toBe(26);
    expect(keptAt(NOW + 60 * MINUTE)).toBe(13);
    expect((fake.records.get('hourly/here.json') as { atMs: number }).atMs).toBe(NOW + 60 * MINUTE);
    fake.closeAll(false);
    // And 11 hours after the first visit, with no connection, the page is whole from them.
    const dark = await visit(kept, store, 'none', 11 * 60);
    expect(dark.values.get('now.temp')?.text).toBe('46°');
    expect(dark.values.get('place.name')?.text).toBe('Seattle');
  });

  it('a store that never answers: with the wait the visit asks and shows the weather; with none it asks nothing', async () => {
    const hung = fakeIdb();
    hung.plan.openHangs = true;
    const bounded = await visit(textStore(), deviceReplies(hung.factory, wait)!, 'all', 0);
    expect(bounded.ended).toBe(true);
    expect(bounded.calls).toBeGreaterThan(0);
    expect(bounded.values.get('now.temp')?.text).toBe('48°');
    const unbounded = await visit(textStore(), deviceReplies(hung.factory)!, 'all', 0);
    expect(unbounded.ended).toBe(false);
    expect(unbounded.calls).toBe(0);
  });

  it('a browser that throws when its store is opened: each turn fails after two tries, and the visit asks and shows the weather', async () => {
    const fake = fakeIdb();
    fake.plan.openThrows = true;
    const store = deviceReplies(fake.factory)!;
    await expect(store.all()).rejects.toThrow('denied in this context');
    await expect(store.put(A)).rejects.toThrow('denied in this context');
    await expect(store.drop(['hourly/here.json'])).rejects.toThrow('denied in this context');
    expect(fake.plan.opens).toBe(6);
    const refused = await visit(textStore(), deviceReplies(fake.factory, wait)!, 'all', 0);
    expect(refused.ended).toBe(true);
    expect(refused.calls).toBeGreaterThan(0);
    expect(refused.values.get('now.temp')?.text).toBe('48°');
    // The browser lets the page keep again (the setting changed): the same store keeps from then on.
    fake.plan.openThrows = false;
    await store.put(A);
    expect(await store.all()).toEqual(A);
  });
});
