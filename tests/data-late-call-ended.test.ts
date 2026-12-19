// A CALL IS NOT LEFT OUT LONGER THAN 60 SECONDS. A call past its 10 seconds was ended only when its address was
// asked again (tests/data-one-per-address.test.ts), and an address no one asked again kept its call out for the
// rest of the visit: a picture whose read has failed is not asked again in the visit. MEASURED Dec 18, 2026,
// 7:07 PM MT, by stand-in through `createSource` (no browser, no call), 5 places, an hour's visit of the pages in
// turn with every third call unanswered: one picture's call stood out 3,463 seconds, another 1,075, and at the
// marks read each 5 minutes 12 to 24 calls were out, up to 19 of them to the data repo longer than a minute.
// Held here:
//   1. a call that never answers and is not asked again is ended once it has been out 60 seconds of the page's
//      clock, and not before; a reply, a picture and a status alike;
//   2. an answer that lands late, within the 60 seconds, is left to land: its call is not ended;
//   3. a call asked again within the 60 seconds is ended then, as before, and the new call has its own 60 seconds;
//   4. no frame is asked for once a call has answered or has been ended, nor where a call cannot be ended;
//   5. a Live visit by stand-in, every third call unanswered: no call is out longer than 60 seconds at any second
//      read, no address is out twice at once, and the visit reads its weather.
// What this does not hold: that a browser ends a call when told to (STATED, MDN, AbortSignal:
// https://developer.mozilla.org/en-US/docs/Web/API/AbortSignal), what a browser does with a call it holds while the
// page is hidden (no frame runs then; the call is ended at the first frame after), and the 60 itself, which is
// DATA's. No browser was run and no call was made.
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { parseAddress } from '../src/app/address';
import { loadConfig } from '../src/core/config';
import { CALL_OUT_MOST_MS, browserOptions, onePerAddress, waitOn, type Fetch } from '../src/data/browser';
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
    framesAsked: (): number => frames.length,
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
  const since = new Map<object, number>();
  const fetch: Fetch = (address, init) =>
    new Promise((resolve, reject) => {
      asked.push(address);
      inits.push(init);
      const mine = {};
      since.set(mine, w.clock.seconds());
      const n = asked.length;
      const now = (out.get(address) ?? 0) + 1;
      out.set(address, now);
      if (now > 1) twice[address] = Math.max(twice[address] ?? 0, now);
      let over = false;
      const leave = (): boolean => {
        if (over) return false;
        over = true;
        out.set(address, (out.get(address) ?? 1) - 1);
        since.delete(mine);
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
  return {
    asked,
    ended,
    inits,
    fetch,
    twice,
    outAt: (address: string): number => out.get(address) ?? 0,
    /** How long the call longest out has been out, in seconds of the page's clock; 0 with none out. */
    oldestS: (): number => Math.max(0, ...[...since.values()].map((from) => w.clock.seconds() - from)),
  };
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
const PICTURE = `${DATA_REPO}forecast/2026061818/temp-f03.png`;

afterEach(() => {
  vi.unstubAllGlobals();
});

describe('a call is not left out longer than 60 seconds: the readers a page is given', () => {
  it('the most a call is left out is 60 seconds', () => {
    expect(CALL_OUT_MOST_MS).toBe(60000);
  });

  it('a call that never answers and is not asked again is ended once it has been out 60 seconds, and not before', async () => {
    const w = world();
    const s = host(w, (_address, n) => (n === 1 ? null : 1));
    const made = page(w, s.fetch);
    const first = made.outside!(POINT);
    await w.run(10);
    expect(await ended(w, first)).toBeNull();
    await w.run(49);
    expect(s.ended).toEqual([]);
    expect(s.outAt(POINT)).toBe(1);
    await w.run(1);
    expect(s.ended).toEqual([POINT]);
    expect(s.outAt(POINT)).toBe(0);
    // Ended once: nothing more is asked of it, and no frame is asked for.
    await w.run(30);
    expect(s.ended).toEqual([POINT]);
    expect(w.framesAsked()).toBe(0);
    // Its address is asked anew, as an address whose call has ended is.
    const again = made.outside!(POINT);
    expect(s.asked).toEqual([POINT, POINT]);
    expect(s.ended).toEqual([POINT]);
    await w.run(1);
    expect(await ended(w, again)).toEqual({ of: POINT, n: 2 });
    expect(s.twice).toEqual({});
  });

  it('a picture and a status are held the same way', async () => {
    const w = world();
    const s = host(w, () => null);
    const made = page(w, s.fetch);
    const picture = made.outsideBytes!(PICTURE);
    const status = made.answer!(WARNINGS);
    await w.run(10);
    expect(await ended(w, picture)).toBeNull();
    expect(await ended(w, status)).toBeNull();
    await w.run(49);
    expect(s.ended).toEqual([]);
    await w.run(1);
    expect([...s.ended].sort()).toEqual([PICTURE, WARNINGS].sort());
    expect(s.outAt(PICTURE)).toBe(0);
    expect(s.outAt(WARNINGS)).toBe(0);
    await w.run(1);
    expect(w.framesAsked()).toBe(0);
  });

  it('an answer that lands late, within the 60 seconds, is left to land: its call is not ended, and no frame is asked for after it', async () => {
    const w = world();
    const s = host(w, () => 45);
    const made = page(w, s.fetch);
    const first = made.outside!(POINT);
    await w.run(10);
    expect(await ended(w, first)).toBeNull();
    await w.run(34);
    expect(s.outAt(POINT)).toBe(1);
    await w.run(2);
    expect(s.outAt(POINT)).toBe(0);
    expect(s.ended).toEqual([]);
    await w.run(1);
    expect(w.framesAsked()).toBe(0);
    await w.run(30);
    expect(s.ended).toEqual([]);
  });

  it('a call asked again within the 60 seconds is ended then, as before, and the new call has its own 60 seconds', async () => {
    const w = world();
    const s = host(w, () => null);
    const made = page(w, s.fetch);
    const first = made.outside!(POINT);
    await w.run(30);
    expect(await ended(w, first)).toBeNull();
    expect(s.ended).toEqual([]);
    const second = made.outside!(POINT);
    expect(s.ended).toEqual([POINT]);
    await w.run(10);
    expect(await ended(w, second)).toBeNull();
    // 60 seconds after the first call was made: the second is 30 seconds out, and stays.
    await w.run(20);
    expect(s.ended).toEqual([POINT]);
    expect(s.outAt(POINT)).toBe(1);
    await w.run(29);
    expect(s.ended).toEqual([POINT]);
    await w.run(1);
    expect(s.ended).toEqual([POINT, POINT]);
    expect(s.outAt(POINT)).toBe(0);
    expect(s.twice).toEqual({});
  });

  it('where a call cannot be ended (no AbortController), no frame is asked for past its limit, and the address is asked as before', async () => {
    vi.stubGlobal('AbortController', undefined);
    const w = world();
    const s = host(w, (_address, n) => (n === 1 ? null : 1));
    const made = page(w, s.fetch);
    const first = made.outside!(POINT);
    await w.run(10);
    expect(await ended(w, first)).toBeNull();
    await w.run(1);
    expect(w.framesAsked()).toBe(0);
    await w.run(60);
    expect(s.ended).toEqual([]);
    const second = made.outside!(POINT);
    await w.run(1);
    expect(await ended(w, second)).toEqual({ of: POINT, n: 2 });
  });

  it('the reader is told the most a call is left out: given 20 seconds, the call is ended at 20', async () => {
    const w = world();
    const ends: number[] = [];
    const read = onePerAddress<string>(
      (_address, signal) =>
        new Promise<string | null>((_resolve, reject) => {
          signal?.addEventListener('abort', () => {
            ends.push(w.clock.seconds());
            reject(new Error('ended'));
          });
        }),
      w.clock,
      w.nextFrame,
      10000,
      20000,
    );
    const from = w.clock.seconds();
    const first = read(POINT);
    await w.run(10);
    expect(await ended(w, first)).toBeNull();
    await w.run(9);
    expect(ends).toEqual([]);
    await w.run(1);
    expect(ends).toEqual([from + 20]);
    await w.run(1);
    expect(w.framesAsked()).toBe(0);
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
const TOUR = ['/', '/map', '/pressure', '/storm', '/map?layer=temperature&step=3', '/map?layer=rain&step=2', '/search'];

describe('a call is not left out longer than 60 seconds: a Live visit by stand-in', () => {
  it('the pages in turn, 5 places, every third call never answers, 400 seconds: no call is out longer than 60 seconds, no address is out twice at once, and the visit reads its weather', async () => {
    const w = world();
    const s = host(w, (_address, n) => (n % 3 === 0 ? null : 1), day);
    const made = page(w, s.fetch);
    let address = parseAddress(TOUR[0]!, config);
    const source = createSource(config, address, { outside: made.outside, outsideBytes: made.outsideBytes, answer: made.answer, wait: made.wait, livePlaces: manifest.places, places });
    let t = 0;
    let oldest = 0;
    source.onChange(() => void source.values(address, INSTANT + t * 1000));
    void source.load(address, INSTANT);
    for (t = 0; t <= 400; t += 1) {
      address = parseAddress(TOUR[Math.floor(t / 7) % TOUR.length]!, config);
      source.values(address, INSTANT + t * 1000);
      await w.run(1, true);
      oldest = Math.max(oldest, s.oldestS());
    }
    expect(oldest).toBeGreaterThan(10);
    expect(oldest).toBeLessThanOrEqual(60);
    expect(s.twice).toEqual({});
    expect(s.ended.length).toBeGreaterThan(0);
    const now = parseAddress('/', config);
    expect(source.values(now, INSTANT + 400 * 1000).get('place.name')?.text).toBe('Denver');
  }, 60000);
});
