// ONE REQUEST AT A TIME PER ADDRESS (kit/spec/DATA.md 2.4), held where the page's calls leave it: the readers
// `browserOptions` gives. Before this an address could be out more than once at a time, in two ways. MEASURED
// Dec 18, 2026, 6:02 PM MT, by stand-in through `createSource` (no browser, no call), 5 places, 700 seconds a visit:
//   1. two askers at once: with a host that took 4 seconds a call, on the Map off NOW, the data repo's forecast
//      list was out 3 times at once, and its list, the meta file at NOW and 3 pictures twice (each asker of the
//      source keeps its own count of what is out);
//   2. a call that never answers: its wait ends after 10 seconds (tests/data-call-limit.test.ts) and the call
//      stays out, and every try and every later round put one more beside it: with every third call unanswered,
//      40 to 52 addresses were out more than once, up to 9 calls at one address.
// Held here:
//   1. an address whose call is out and within its 10 seconds is not called again: the asker is given that call's
//      answer, and waits no longer than that call does;
//   2. a call past its 10 seconds is ended when its address is asked again, and not before: an answer that lands
//      meanwhile is read by no one (the browser may keep it), and the next ask is a new call;
//   3. other addresses, and an address whose call has ended, are asked as before; the list of the data repo is
//      still asked past the cache; a reader given no end asks as before;
//   4. a Live visit by stand-in: no address is out twice at once, with a slow host and with calls that never
//      answer, and the visit reads its weather as before.
// What this does not hold: that a browser ends a call when told to (STATED, MDN, AbortSignal:
// https://developer.mozilla.org/en-US/docs/Web/API/AbortSignal), and an address asked by two readers of different
// kinds at once (a reply and a status of one address). No browser was run and no call was made.
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { parseAddress } from '../src/app/address';
import { loadConfig } from '../src/core/config';
import { browserOptions, onePerAddress, outsideReader, waitOn, type Fetch } from '../src/data/browser';
import { DATA_REPO } from '../src/data/load';
import { createSource } from '../src/data/source';
import { RECORDED } from './dataSet';

const world = () => {
  let seconds = 100;
  let frames: (() => void)[] = [];
  const settle = async (): Promise<void> => {
    for (let i = 0; i < 120; i += 1) await Promise.resolve();
  };
  const clock = { seconds: () => seconds };
  const nextFrame = (step: () => void): void => void frames.push(step);
  return {
    clock,
    nextFrame,
    wait: waitOn(clock, nextFrame),
    run: async (by: number, pause = false): Promise<void> => {
      for (let done = 0; done < by; done += 1) {
        seconds += 1;
        const now = frames;
        frames = [];
        now.forEach((step) => step());
        await settle();
        // A picture is unpacked off the page's turns: a short real pause lets it land.
        if (pause) {
          await new Promise((resolve) => setTimeout(resolve, 0));
          await settle();
        }
      }
    },
    settle,
  };
};
type World = ReturnType<typeof world>;
/**
 * A host that answers each call after `takesS` seconds of the page's clock (null: never), ends a call when told to,
 * and counts what is out at each address.
 */
const host = (w: World, takesS: (address: string, n: number) => number | null, body: (address: string, n: number) => unknown | Uint8Array | null = (address, n) => ({ of: address, n })) => {
  const asked: string[] = [];
  const ended: string[] = [];
  const inits: unknown[] = [];
  const out = new Map<string, number>();
  const twice: Record<string, number> = {};
  const fetch: Fetch = (address, init) =>
    new Promise((resolve, reject) => {
      asked.push(address);
      inits.push(init);
      const n = asked.length;
      const now = (out.get(address) ?? 0) + 1;
      out.set(address, now);
      if (now > 1) twice[address] = Math.max(twice[address] ?? 0, now);
      let over = false;
      const leave = (): boolean => {
        if (over) return false;
        over = true;
        out.set(address, (out.get(address) ?? 1) - 1);
        return true;
      };
      const signal = (init as { signal?: AbortSignal } | undefined)?.signal;
      signal?.addEventListener('abort', () => {
        if (!leave()) return;
        ended.push(address);
        reject(new Error('ended'));
      });
      const land = (): void => {
        if (!leave()) return;
        const got = body(address, n);
        resolve({
          ok: got !== null,
          status: got !== null ? 200 : 404,
          json: async () => got,
          arrayBuffer: async () => (got instanceof Uint8Array ? (got.buffer.slice(got.byteOffset, got.byteOffset + got.byteLength) as ArrayBuffer) : new ArrayBuffer(0)),
        });
      };
      const takes = takesS(address, n);
      if (takes === null) return;
      if (takes <= 0) land();
      else void w.wait(takes * 1000).then(land);
    });
  return { asked, ended, inits, fetch, twice, outAt: (address: string): number => out.get(address) ?? 0 };
};
/** What a read gives once the page's turns have run: 'out' while it has not ended. */
const ended = async <T>(w: World, work: Promise<T>): Promise<T | 'out'> => {
  let value: T | 'out' = 'out';
  void work.then((got) => (value = got));
  await w.settle();
  return value;
};
const page = (w: World, fetch: Fetch) => browserOptions({ fetch, root: 'http://127.0.0.1:1/', clock: w.clock, nextFrame: w.nextFrame });
const POINT = 'https://api.weather.gov/points/39.7392,-104.9903';
const WARNINGS = 'https://api.weather.gov/alerts/active';
const LIST = `${DATA_REPO}index.json`;
const PICTURE = `${DATA_REPO}forecast/2026061818/temp-f03.png`;

afterEach(() => {
  vi.unstubAllGlobals();
});

describe('one request at a time per address: the readers a page is given', () => {
  it('an address whose call is out is not called again, and each asker is given that call\'s answer', async () => {
    const w = world();
    const s = host(w, () => 4);
    const made = page(w, s.fetch);
    const first = made.outside!(POINT);
    await w.run(2);
    const second = made.outside!(POINT);
    const third = made.outside!(POINT);
    expect(s.asked).toEqual([POINT]);
    expect(await ended(w, second)).toBe('out');
    await w.run(3);
    expect(await ended(w, first)).toEqual({ of: POINT, n: 1 });
    expect(await ended(w, second)).toEqual({ of: POINT, n: 1 });
    expect(await ended(w, third)).toEqual({ of: POINT, n: 1 });
    expect(s.asked).toEqual([POINT]);
    expect(s.ended).toEqual([]);
    // Its call has ended: the address is asked anew.
    const again = made.outside!(POINT);
    expect(s.asked).toEqual([POINT, POINT]);
    await w.run(5);
    expect(await ended(w, again)).toEqual({ of: POINT, n: 2 });
    expect(s.twice).toEqual({});
  });

  it('a picture and a status are held the same way; another address is its own call', async () => {
    const w = world();
    const s = host(w, () => 3, (address, n) => (address.endsWith('.png') ? new Uint8Array([n, 2, 3]) : { of: address, n }));
    const made = page(w, s.fetch);
    const pictures = [made.outsideBytes!(PICTURE), made.outsideBytes!(PICTURE)];
    const statuses = [made.answer!(POINT), made.answer!(POINT)];
    const other = made.outside!(WARNINGS);
    expect(s.asked).toEqual([PICTURE, POINT, WARNINGS]);
    await w.run(4);
    for (const picture of pictures) expect([...((await ended(w, picture)) as Uint8Array)]).toEqual([1, 2, 3]);
    for (const status of statuses) expect(await ended(w, status)).toEqual({ status: 200, body: { of: POINT, n: 2 } });
    expect(await ended(w, other)).toEqual({ of: WARNINGS, n: 3 });
    expect(s.asked).toEqual([PICTURE, POINT, WARNINGS]);
    expect(s.twice).toEqual({});
  });

  it('an asker that joins a call waits no longer than that call does', async () => {
    const w = world();
    const s = host(w, () => null);
    const made = page(w, s.fetch);
    const first = made.outside!(POINT);
    await w.run(8);
    const second = made.outside!(POINT);
    await w.run(1);
    expect(await ended(w, first)).toBe('out');
    expect(await ended(w, second)).toBe('out');
    await w.run(1);
    expect(await ended(w, first)).toBeNull();
    expect(await ended(w, second)).toBeNull();
    expect(s.asked).toEqual([POINT]);
  });

  it('a call past its 10 seconds is ended when its address is asked again, and not before', async () => {
    const w = world();
    const s = host(w, (_address, n) => (n === 3 ? 1 : null));
    const made = page(w, s.fetch);
    const first = made.outside!(POINT);
    await w.run(10);
    expect(await ended(w, first)).toBeNull();
    // Left out: nothing has asked for the address since.
    await w.run(20);
    expect(s.ended).toEqual([]);
    expect(s.outAt(POINT)).toBe(1);
    // Asked again: the old call is ended and one new call is made.
    const second = made.outside!(POINT);
    expect(s.ended).toEqual([POINT]);
    expect(s.asked).toEqual([POINT, POINT]);
    expect(s.outAt(POINT)).toBe(1);
    await w.run(10);
    expect(await ended(w, second)).toBeNull();
    const third = made.outside!(POINT);
    expect(s.ended).toEqual([POINT, POINT]);
    await w.run(1);
    expect(await ended(w, third)).toEqual({ of: POINT, n: 3 });
    expect(s.outAt(POINT)).toBe(0);
    expect(s.twice).toEqual({});
  });

  it('an answer that lands after the limit and before the next ask is used once, then a new call starts', async () => {
    const w = world();
    const s = host(w, (_address, n) => (n === 1 ? 12 : 1));
    const made = page(w, s.fetch);
    const first = made.outside!(POINT);
    await w.run(10);
    expect(await ended(w, first)).toBeNull();
    await w.run(3);
    expect(s.outAt(POINT)).toBe(0);
    expect(s.ended).toEqual([]);
    expect(await ended(w, first)).toBeNull();
    const second = made.outside!(POINT);
    expect(await ended(w, second)).toEqual({ of: POINT, n: 1 });
    expect(s.asked).toEqual([POINT]);
    expect(s.ended).toEqual([]);
    const third = made.outside!(POINT);
    expect(s.asked).toEqual([POINT, POINT]);
    await w.run(1);
    expect(await ended(w, third)).toEqual({ of: POINT, n: 2 });
  });

  it('expires an unclaimed late success 60 seconds from the original start, not its arrival', async () => {
    const w = world();
    const s = host(w, (_address, n) => n === 1 ? 12 : 1, (_address, n) => ({ n }));
    const ask = page(w, s.fetch).outside!;
    const first = ask('expiry');
    await w.run(12);
    expect(await ended(w, first)).toBeNull();
    await w.run(48);
    const fresh = ask('expiry');
    expect(await ended(w, fresh)).toBe('out');
    await w.run(1);
    expect(await ended(w, fresh)).toEqual({ n: 2 });
  });

  it('never holds a late null for the next asker', async () => {
    const w = world();
    let calls = 0;
    const ask = onePerAddress<string>(async () => {
      const n = ++calls;
      await w.wait(n === 1 ? 12_000 : 1_000);
      return n === 1 ? null : 'fresh';
    }, w.clock, w.nextFrame);
    const first = ask('late-null');
    await w.run(12);
    expect(await ended(w, first)).toBeNull();
    const fresh = ask('late-null');
    expect(await ended(w, fresh)).toBe('out');
    await w.run(1);
    expect(await ended(w, fresh)).toBe('fresh');
    expect(calls).toBe(2);
  });

  it('ignores an expired request that resolves after its replacement despite abort', async () => {
    const w = world();
    let calls = 0;
    const ask = onePerAddress<string>(async () => {
      const n = ++calls;
      await w.wait(n === 1 ? 75_000 : 12_000);
      return n === 1 ? 'expired' : 'replacement';
    }, w.clock, w.nextFrame);
    const first = ask('retry');
    await w.run(60);
    expect(await ended(w, first)).toBeNull();
    const next = ask('retry');
    await w.run(15);
    expect(await ended(w, next)).toBeNull();
    expect(await ended(w, ask('retry'))).toBe('replacement');
    expect(calls).toBe(2);
  });

  it('the list of the data repo is still asked past the cache, and no other address is', async () => {
    const w = world();
    const s = host(w, () => 0);
    const made = page(w, s.fetch);
    await ended(w, made.outside!(LIST));
    await ended(w, made.outside!(POINT));
    await ended(w, made.outsideBytes!(PICTURE));
    const cache = s.inits.map((init) => (init as { cache?: string } | undefined)?.cache);
    expect(cache).toEqual(['no-cache', undefined, undefined]);
    // Each call is given its end and nothing else.
    for (const init of s.inits) expect(Object.keys(init as object).filter((key) => key !== 'cache')).toEqual(['signal']);
  });

  it('a reader given no end asks as before', async () => {
    const w = world();
    const s = host(w, () => 0);
    const read = outsideReader(s.fetch);
    await read(LIST);
    await read(POINT);
    expect(s.inits).toEqual([{ cache: 'no-cache' }, undefined]);
  });

  it('a reader that throws or fails is a failed call, and its address is asked anew', async () => {
    const w = world();
    let n = 0;
    const read = onePerAddress<string>(
      (address) => {
        n += 1;
        if (n === 1) throw new Error('down');
        return n === 2 ? Promise.reject(new Error('down')) : Promise.resolve(`${address} ${n}`);
      },
      w.clock,
      w.nextFrame,
    );
    expect(await ended(w, read(POINT))).toBeNull();
    expect(await ended(w, read(POINT))).toBeNull();
    expect(await ended(w, read(POINT))).toBe(`${POINT} 3`);
  });

  it('where a call cannot be ended (no AbortController), a call past its limit is left out and the address is asked as before', async () => {
    vi.stubGlobal('AbortController', undefined);
    const w = world();
    const s = host(w, (_address, n) => (n === 1 ? null : 1));
    const made = page(w, s.fetch);
    const first = made.outside!(POINT);
    await w.run(10);
    expect(await ended(w, first)).toBeNull();
    const second = made.outside!(POINT);
    await w.run(1);
    expect(await ended(w, second)).toEqual({ of: POINT, n: 2 });
    expect(s.ended).toEqual([]);
  });
});

const config = loadConfig();
const INSTANT = Date.parse(config.showcase.moment);
const manifest = JSON.parse(readFileSync(join(RECORDED, 'manifest.json'), 'utf8')) as { files: { path: string; address: string }[]; places: { id: string; name: string; state: string; latitude: number; longitude: number }[] };
const byAddress = new Map(manifest.files.map((f) => [f.address, f.path]));
const FIELDS = join(RECORDED, '..', '..', 'showcase', 'day', 'fields');
const { authored: _mark, ...warnings } = JSON.parse(readFileSync(join(RECORDED, '..', '..', 'showcase', 'day', 'alerts.json'), 'utf8')) as Record<string, unknown>;
/** The recorded day for the weather service, the showcase day's fields as plain replies for the data repo. */
const day = (address: string): unknown | Uint8Array | null => {
  if (address.startsWith(DATA_REPO)) {
    const file = join(FIELDS, address.slice(DATA_REPO.length));
    if (!existsSync(file)) return null;
    if (file.endsWith('.png')) return new Uint8Array(readFileSync(file));
    const { authored: _hand, ...rest } = JSON.parse(readFileSync(file, 'utf8')) as Record<string, unknown>;
    return rest;
  }
  if (address.includes('/alerts/')) return warnings;
  const file = byAddress.get(address);
  return file ? (JSON.parse(readFileSync(join(RECORDED, file), 'utf8')) as unknown) : null;
};
const places = async (): Promise<unknown> => JSON.parse(readFileSync(join(__dirname, '..', 'data/places/places.json'), 'utf8')) as unknown;
/** A Live visit of `seconds` to `asks`, 5 places, over a host of the given pace; a second of the page's clock at a time. */
const visit = async (asks: string, seconds: number, takesS: (address: string, n: number) => number | null) => {
  const w = world();
  const s = host(w, takesS, day);
  const made = page(w, s.fetch);
  const address = parseAddress(asks, config);
  const source = createSource(config, address, { outside: made.outside, outsideBytes: made.outsideBytes, answer: made.answer, wait: made.wait, livePlaces: manifest.places, places });
  let t = 0;
  source.onChange(() => void source.values(address, INSTANT + t * 1000));
  void source.load(address, INSTANT);
  for (t = 0; t <= seconds; t += 1) {
    source.values(address, INSTANT + t * 1000);
    await w.run(1, true);
  }
  return { s, values: source.values(address, INSTANT + seconds * 1000) };
};

describe('one request at a time per address: a Live visit by stand-in', () => {
  it('a host that takes 4 seconds a call, the Map off NOW, 650 seconds: no address is out twice at once, and the Map reads its numbers', async () => {
    const v = await visit('/map?layer=temperature&step=3', 650, () => 4);
    expect(v.s.twice).toEqual({});
    expect(v.s.ended).toEqual([]);
    expect(v.values.get('place.name')?.text).toBe('Denver');
    for (const id of ['city[phoenix-az].temp', 'city[denver-co].temp']) expect(v.values.get(id as never)?.text).toMatch(/^-?\d+°$/);
    expect(v.s.asked.filter((a) => a === `${DATA_REPO}forecast/2026061818/meta.json`).length).toBeGreaterThan(0);
  }, 60000);

  it('every third call never answers, 200 seconds: no address is out twice at once, and calls past their limit are ended as their addresses are asked again', async () => {
    const v = await visit('/', 200, (_address, n) => (n % 3 === 0 ? null : 1));
    expect(v.s.twice).toEqual({});
    expect(v.s.ended.length).toBeGreaterThan(0);
    for (const address of new Set(v.s.asked)) expect(v.s.outAt(address)).toBeLessThanOrEqual(1);
  }, 60000);
});
