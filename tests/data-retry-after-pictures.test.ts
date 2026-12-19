// A HOST THAT ASKS TO BE LEFT ALONE IS NOT ASKED FOR A PICTURE EITHER. tests/data-retry-after.test.ts holds the two
// readers of replies. src/data/README.md said of a host left alone that "no call goes to that host meanwhile", and
// the reader of the data repo's pictures knew of no hold: READ Dec 18, 2026, and MEASURED red below on the files as
// they stood. The data repo's lists and its pictures are of one host. Held here:
//   1. a list of the data repo that is refused with a `Retry-After`: no picture is asked of that host until the
//      wait is over, by the readers a page is given (`browserOptions`);
//   2. a picture that is refused with a `Retry-After`: no list and no picture is asked meanwhile;
//   3. the weather service is asked as before while the data repo is left alone, and the other way about;
//   4. a picture refused with no `Retry-After` holds nothing; a reader given no holds asks as before.
// What this does not hold: that a browser gives the page the header (see tests/data-retry-after.test.ts). No
// browser was run and no call was made.
import { describe, expect, it } from 'vitest';
import { browserOptions, hostHolds, outsideBytesReader, outsideReader, waitOn, type Fetch } from '../src/data/browser';
import { DATA_REPO } from '../src/data/load';

const world = () => {
  let seconds = 100;
  let frames: (() => void)[] = [];
  const settle = async (): Promise<void> => {
    for (let i = 0; i < 60; i += 1) await Promise.resolve();
  };
  return {
    clock: { seconds: () => seconds },
    nextFrame: (step: () => void): void => void frames.push(step),
    run: async (by: number): Promise<void> => {
      for (let done = 0; done < by; done += 1) {
        seconds += 1;
        const now = frames;
        frames = [];
        now.forEach((step) => step());
        await settle();
      }
    },
    settle,
  };
};
const LIST = `${DATA_REPO}index.json`;
const PICTURE = `${DATA_REPO}forecast/2026061818/temp-f03.png`;
const OTHER_PICTURE = `${DATA_REPO}now/temp.png`;
const SERVICE = 'https://api.weather.gov/alerts/active';
const bytes = [1, 2, 3];
/** A host that answers each address with what `say` gives for it, and counts. */
const hosts = (say: (address: string, n: number) => { status: number; retry?: string }) => {
  const asked: string[] = [];
  const fetch: Fetch = async (address) => {
    asked.push(address);
    const got = say(address, asked.length);
    return {
      ok: got.status >= 200 && got.status < 300,
      status: got.status,
      headers: { get: (name: string): string | null => (name.toLowerCase() === 'retry-after' ? (got.retry ?? null) : null) },
      json: async () => ({ of: address }),
      arrayBuffer: async () => new Uint8Array(bytes).buffer as ArrayBuffer,
    };
  };
  return { asked, fetch };
};
/** What a read gives once the page's turns have run: 'out' while it has not ended. */
const ended = async <T>(w: ReturnType<typeof world>, work: Promise<T>): Promise<T | 'out'> => {
  let value: T | 'out' = 'out';
  void work.then((got) => (value = got));
  await w.settle();
  return value;
};

describe('a host that asks to be left alone is not asked for a picture either', () => {
  it('a list refused with a Retry-After: no picture is asked of that host until the wait is over', async () => {
    const w = world();
    const s = hosts((address, n) => (address === LIST && n === 1 ? { status: 429, retry: '120' } : { status: 200 }));
    const made = browserOptions({ fetch: s.fetch, root: 'http://127.0.0.1:1/', clock: w.clock, nextFrame: w.nextFrame });
    expect(await ended(w, made.outside!(LIST))).toBeNull();
    expect(s.asked).toEqual([LIST]);
    // A picture of the same host: not asked, and ended at once.
    expect(await ended(w, made.outsideBytes!(PICTURE))).toBeNull();
    expect(s.asked).toEqual([LIST]);
    await w.run(119);
    expect(await ended(w, made.outsideBytes!(PICTURE))).toBeNull();
    expect(s.asked).toEqual([LIST]);
    await w.run(2);
    expect([...((await ended(w, made.outsideBytes!(PICTURE))) as Uint8Array)]).toEqual(bytes);
    expect(s.asked).toEqual([LIST, PICTURE]);
  });

  it('a picture refused with a Retry-After: no list and no picture is asked meanwhile, and the weather service is', async () => {
    const w = world();
    const s = hosts((address, n) => (address === PICTURE && n === 1 ? { status: 503, retry: '30' } : { status: 200 }));
    const made = browserOptions({ fetch: s.fetch, root: 'http://127.0.0.1:1/', clock: w.clock, nextFrame: w.nextFrame });
    expect(await ended(w, made.outsideBytes!(PICTURE))).toBeNull();
    expect(await ended(w, made.outsideBytes!(OTHER_PICTURE))).toBeNull();
    expect(await ended(w, made.outside!(LIST))).toBeNull();
    expect(s.asked).toEqual([PICTURE]);
    // Another host is asked as before.
    expect(await ended(w, made.outside!(SERVICE))).toEqual({ of: SERVICE });
    expect(s.asked).toEqual([PICTURE, SERVICE]);
    await w.run(31);
    expect(await ended(w, made.outside!(LIST))).toEqual({ of: LIST });
    expect([...((await ended(w, made.outsideBytes!(OTHER_PICTURE))) as Uint8Array)]).toEqual(bytes);
    expect(s.asked).toEqual([PICTURE, SERVICE, LIST, OTHER_PICTURE]);
  });

  it('the weather service left alone: the data repo\'s pictures are asked as before', async () => {
    const w = world();
    const s = hosts((address, n) => (address === SERVICE && n === 1 ? { status: 503, retry: '60' } : { status: 200 }));
    const made = browserOptions({ fetch: s.fetch, root: 'http://127.0.0.1:1/', clock: w.clock, nextFrame: w.nextFrame });
    expect(await ended(w, made.outside!(SERVICE))).toBeNull();
    expect([...((await ended(w, made.outsideBytes!(PICTURE))) as Uint8Array)]).toEqual(bytes);
    expect(await ended(w, made.outside!(SERVICE))).toBeNull();
    expect(s.asked).toEqual([SERVICE, PICTURE]);
  });

  it('a picture refused with no Retry-After holds nothing', async () => {
    const w = world();
    const s = hosts((address, n) => (address === PICTURE && n === 1 ? { status: 404 } : { status: 200 }));
    const holds = hostHolds(waitOn(w.clock, w.nextFrame));
    const read = outsideBytesReader(s.fetch, holds);
    expect(await read(PICTURE)).toBeNull();
    expect(holds.held(PICTURE)).toBe(false);
    expect([...((await read(PICTURE)) as Uint8Array)]).toEqual(bytes);
    expect(await outsideReader(s.fetch, holds)(LIST)).toEqual({ of: LIST });
    expect(s.asked).toEqual([PICTURE, PICTURE, LIST]);
  });

  it('a reader given no holds asks as before, and an address off the data repo is never asked', async () => {
    const s = hosts((address, n) => (address === PICTURE && n === 1 ? { status: 429, retry: '120' } : { status: 200 }));
    const read = outsideBytesReader(s.fetch);
    expect(await read(PICTURE)).toBeNull();
    expect([...((await read(PICTURE)) as Uint8Array)]).toEqual(bytes);
    expect(await read('https://api.weather.gov/x.png')).toBeNull();
    expect(s.asked).toEqual([PICTURE, PICTURE]);
  });
});
