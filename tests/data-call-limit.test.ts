// NO CALL TO A SOURCE IS WAITED ON LONGER THAN 10 SECONDS. kit/spec/DATA.md 12.6 names the limit for POINT ("no
// answer in 10 seconds"); 12.2 says what follows a failed call (one try after 5 seconds, one after 30, then the
// address's next regular refresh). Before this no call had a limit. MEASURED Dec 18, 2026, 2:00 PM MT, by stand-in
// (no browser): a first visit whose calls never ended stayed `loading` for good and asked nothing again, also after
// the service was well again. Held here:
//   1. `withinLimit`: an answer inside the limit is given as it came; none by the limit is a failed call; an answer
//      that lands after the limit is discarded; a reader that throws is a failed call; no frame is asked for once a
//      call has ended;
//   2. the readers a page is given (`browserOptions`) stand under the limit, and capture is given none, as before;
//   3. with the tries of 12.2 a call that never answers ends 65 seconds after it began: 3 tries, and no more;
//   4. a first visit whose calls never answer: the round ends, and the next round asks again and reads the weather
//      once the service answers. A call of that first round that answers late changes nothing.
// What this does not hold: what a browser does with the call that was left out (no browser was run), and the
// pictures of the data repo, which have no limit.
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { parseAddress } from '../src/app/address';
import { loadConfig } from '../src/core/config';
import { CALL_LIMIT_MS, browserOptions, waitOn, withinLimit } from '../src/data/browser';
import { RETRY_WAITS_MS, courteous } from '../src/data/load';
import { createSource } from '../src/data/source';
import { RECORDED } from './dataSet';

/** A clock moved by hand, and the frames asked of it: `run` moves the clock on a second at a time and calls each frame's step. */
const world = () => {
  let seconds = 100;
  let frames: (() => void)[] = [];
  let asked = 0;
  const settle = async (): Promise<void> => {
    for (let i = 0; i < 60; i += 1) await Promise.resolve();
  };
  return {
    clock: { seconds: () => seconds },
    nextFrame: (step: () => void): void => {
      asked += 1;
      frames.push(step);
    },
    framesAsked: () => asked,
    waiting: () => frames.length,
    /** Moves the clock on by `by` seconds, in steps of `each`, a frame after each step. */
    run: async (by: number, each = 1): Promise<void> => {
      for (let done = 0; done < by; done += each) {
        seconds += each;
        const now = frames;
        frames = [];
        now.forEach((step) => step());
        await settle();
      }
    },
    /** A frame with the clock where it stands. */
    frame: async (): Promise<void> => {
      const now = frames;
      frames = [];
      now.forEach((step) => step());
      await settle();
    },
    settle,
  };
};
const state = <T>(work: Promise<T>): { ended: boolean; value: T | undefined } => {
  const s: { ended: boolean; value: T | undefined } = { ended: false, value: undefined };
  void work.then((value) => {
    s.ended = true;
    s.value = value;
  });
  return s;
};

describe('no call to a source is waited on longer than 10 seconds', () => {
  it('the limit is the 10 seconds the spec names', () => {
    expect(CALL_LIMIT_MS).toBe(10000);
  });

  it('an answer inside the limit is given as it came, and no frame is asked for after it', async () => {
    const w = world();
    let give: (value: unknown) => void = () => undefined;
    const read = withinLimit(() => new Promise<unknown>((done) => (give = done)), w.clock, w.nextFrame);
    const call = state(read('https://api.weather.gov/a'));
    await w.run(9);
    expect(call.ended).toBe(false);
    give({ a: 1 });
    await w.settle();
    expect(call).toEqual({ ended: true, value: { a: 1 } });
    const asked = w.framesAsked();
    await w.run(30);
    expect(w.framesAsked()).toBe(asked);
    expect(w.waiting()).toBe(0);
  });

  it('an answer that is there at once asks for no frame at all past the first', async () => {
    const w = world();
    const read = withinLimit(async () => 7, w.clock, w.nextFrame);
    expect(await read('https://api.weather.gov/a')).toBe(7);
    await w.run(3);
    expect(w.framesAsked()).toBe(1);
  });

  it('no answer by the limit is a failed call, and not before it', async () => {
    const w = world();
    const read = withinLimit(() => new Promise<unknown>(() => undefined), w.clock, w.nextFrame);
    const call = state(read('https://api.weather.gov/a'));
    await w.run(9.75, 0.25);
    expect(call.ended).toBe(false);
    await w.run(0.25, 0.25);
    expect(call).toEqual({ ended: true, value: null });
    expect(w.waiting()).toBe(0);
  });

  it('a clock that stands still ends no call', async () => {
    const w = world();
    const read = withinLimit(() => new Promise<unknown>(() => undefined), w.clock, w.nextFrame);
    const call = state(read('https://api.weather.gov/a'));
    for (let i = 0; i < 200; i += 1) await w.frame();
    expect(call.ended).toBe(false);
    expect(w.waiting()).toBe(1);
  });

  it('an answer that lands after the limit is discarded', async () => {
    const w = world();
    let give: (value: unknown) => void = () => undefined;
    let fail: (why: unknown) => void = () => undefined;
    const read = withinLimit((address: string) => new Promise<unknown>((done, refuse) => (address.endsWith('/a') ? (give = done) : (fail = refuse))), w.clock, w.nextFrame);
    const a = state(read('https://api.weather.gov/a'));
    const b = state(read('https://api.weather.gov/b'));
    await w.run(10);
    expect(a).toEqual({ ended: true, value: null });
    expect(b).toEqual({ ended: true, value: null });
    give({ late: true });
    fail(new Error('late'));
    await w.run(5);
    expect(a.value).toBeNull();
    expect(b.value).toBeNull();
  });

  it('a reader that fails, or throws as it is called, is a failed call', async () => {
    const w = world();
    expect(await withinLimit(async () => Promise.reject(new Error('no')), w.clock, w.nextFrame)('https://api.weather.gov/a')).toBeNull();
    const thrower = (): Promise<unknown> => {
      throw new Error('no');
    };
    expect(await withinLimit(thrower, w.clock, w.nextFrame)('https://api.weather.gov/a')).toBeNull();
    expect(w.waiting()).toBeLessThanOrEqual(1);
  });

  it('each call has its own limit', async () => {
    const w = world();
    const read = withinLimit(() => new Promise<unknown>(() => undefined), w.clock, w.nextFrame);
    const first = state(read('https://api.weather.gov/a'));
    await w.run(6);
    const second = state(read('https://api.weather.gov/b'));
    await w.run(4);
    expect(first.ended).toBe(true);
    expect(second.ended).toBe(false);
    await w.run(6);
    expect(second.ended).toBe(true);
  });

  it('the readers a page is given stand under the limit; capture is given none', async () => {
    const w = world();
    let calls = 0;
    const fetch = (): Promise<never> => {
      calls += 1;
      return new Promise<never>(() => undefined);
    };
    const made = browserOptions({ fetch, root: 'http://127.0.0.1:1/', clock: w.clock, nextFrame: w.nextFrame });
    const outside = state(made.outside!('https://api.weather.gov/points/39.7392,-104.9903'));
    const answer = state(made.answer!('https://api.weather.gov/points/39.7392,-104.9903'));
    await w.run(9);
    expect([outside.ended, answer.ended]).toEqual([false, false]);
    await w.run(1);
    expect(outside).toEqual({ ended: true, value: null });
    expect(answer).toEqual({ ended: true, value: null });
    expect(calls).toBeGreaterThanOrEqual(2);
    const capture = browserOptions({ fetch, root: 'http://127.0.0.1:1/', clock: null, nextFrame: null });
    expect(capture.outside).toBeNull();
    expect(capture.answer).toBeNull();
    expect(capture.wait).toBeUndefined();
  });

  it('with the tries of 12.2 a call that never answers ends 65 seconds after it began, with 3 tries', async () => {
    const w = world();
    let tries = 0;
    const never = (): Promise<unknown> => {
      tries += 1;
      return new Promise<unknown>(() => undefined);
    };
    const ask = courteous(withinLimit(never, w.clock, w.nextFrame), waitOn(w.clock, w.nextFrame));
    const call = state(ask('https://api.weather.gov/points/39.7392,-104.9903'));
    const most = (3 * CALL_LIMIT_MS + RETRY_WAITS_MS.reduce((a, b) => a + b, 0)) / 1000;
    expect(most).toBe(65);
    await w.run(most - 1);
    expect(call.ended).toBe(false);
    await w.run(2);
    expect(call).toEqual({ ended: true, value: null });
    expect(tries).toBe(3);
    await w.run(120);
    expect(tries).toBe(3);
    expect(w.waiting()).toBe(0);
  });

  describe('a visit', () => {
    const config = loadConfig();
    const address = parseAddress('/', config);
    const NOW = Date.parse('2026-12-05T06:39:00Z');
    const MINUTE = 60 * 1000;
    const manifest = JSON.parse(readFileSync(join(RECORDED, 'manifest.json'), 'utf8')) as { files: { path: string; address: string }[]; places: { id: string; name: string; state: string; latitude: number; longitude: number }[] };
    const byAddress = new Map(manifest.files.map((f) => [f.address, f.path]));
    const denver = manifest.places.filter((p) => p.id === 'denver-co');
    const answers = async (a: string): Promise<unknown | null> => {
      const file = byAddress.get(a);
      return file ? (JSON.parse(readFileSync(join(RECORDED, file), 'utf8')) as unknown) : null;
    };

    it('a first visit whose calls never answer: the round ends, and the next asks again and reads the weather', async () => {
      const w = world();
      let well = false;
      const asked: string[] = [];
      const late: ((value: unknown) => void)[] = [];
      const service = (a: string): Promise<unknown | null> => {
        asked.push(a);
        return well ? answers(a) : new Promise<unknown>((done) => late.push(done));
      };
      const source = createSource(config, address, { outside: withinLimit(service, w.clock, w.nextFrame), wait: waitOn(w.clock, w.nextFrame), livePlaces: denver });
      const round = state(source.load(address, NOW));
      await w.run(5);
      expect(round.ended).toBe(false);
      expect(source.values(address, NOW).state).toBe('loading');
      await w.run(64);
      // The round has ended: 65 seconds at the latest for each call that was begun.
      expect(round.ended).toBe(true);
    expect(source.values(address, NOW + 70 * 1000).get('now.temp')).toBeUndefined();
    expect(source.values(address, NOW + 70 * 1000).get('now.forecastTemp')).toBeUndefined();
      const first = asked.length;
      expect(first).toBeGreaterThanOrEqual(2);
      // The service is well. The calls left out answer late, with nonsense: read by no one.
      well = true;
      late.forEach((give) => give({ properties: { temperature: { value: 99 } } }));
      await w.settle();
      const then = NOW + 5 * MINUTE;
      source.values(address, then);
      const next = state(source.load(address, then));
      await w.run(3);
      expect(next.ended).toBe(true);
      expect(asked.length).toBeGreaterThan(first);
      const v = source.values(address, then);
      expect(v.get('now.temp')?.text).toBe('36°');
      expect(v.get('place.name')?.text).toBe('Denver');
    });
  });
});
