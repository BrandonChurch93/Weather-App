// WHAT A FIRST VISIT SAYS WHILE THE WEATHER SERVICE IS DOWN, AND HOW SOON. Three mends meet here: no call is waited
// on longer than 10 seconds (tests/data-call-limit.test.ts), the calls of a round are spread
// (tests/data-calls-spread.test.ts), and a place one of whose calls has failed gives up its turn
// (tests/data-calls-spread-failing.test.ts). MEASURED Dec 18, 2026, 5:19 PM MT, by stand-in through `createSource`
// (no browser, no call), the 5 places of the recorded day, the page's clock moved a second at a time:
//                                  spread, turn kept      spread, turn given up
//   every call fails at once       loading until 105 s    loading until 35 s
//   no call ever answers           loading until 195 s    loading until 85 s
// and before the limit a visit whose calls never answered said loading for good (MEASURED that day, 2:00 PM MT).
// Held here, loosely, so that the words of a state may change without this going red:
//   1. every call fails: the visit still says loading at 30 seconds and no longer at 40;
//   2. no call answers: it still says loading at 80 seconds and no longer at 90;
//   3. the same with the fourth place of the list in view;
//   4. the tries are as many as before: 18 calls;
//   5. the round after, with the service well, reads the weather.
// What this does not hold: which state follows loading (it is read, not ruled, here), and what a browser does.
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { parseAddress } from '../src/app/address';
import { loadConfig } from '../src/core/config';
import { waitOn, withinLimit } from '../src/data/browser';
import { createSource } from '../src/data/source';
import { RECORDED } from './dataSet';

const config = loadConfig();
const NOW = Date.parse('2026-12-05T06:39:00Z');
const MINUTE = 60 * 1000;
const manifest = JSON.parse(readFileSync(join(RECORDED, 'manifest.json'), 'utf8')) as { files: { path: string; address: string }[]; places: { id: string; name: string; state: string; latitude: number; longitude: number }[] };
const byAddress = new Map(manifest.files.map((f) => [f.address, f.path]));
/** A clock moved by hand a second at a time, with a frame after each second. */
const world = () => {
  let seconds = 100;
  let frames: (() => void)[] = [];
  const settle = async (): Promise<void> => {
    for (let i = 0; i < 200; i += 1) await Promise.resolve();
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
/** A first visit to `asks` over a service that is down in the given way; `well()` makes it answer from the recorded day. */
const visit = (asks: string, down: 'fails' | 'never') => {
  const address = parseAddress(asks, config);
  const w = world();
  let calls = 0;
  let isWell = false;
  const service = (a: string): Promise<unknown | null> => {
    calls += 1;
    const file = byAddress.get(a);
    if (isWell) return Promise.resolve(file ? (JSON.parse(readFileSync(join(RECORDED, file), 'utf8')) as unknown) : null);
    return down === 'never' ? new Promise<unknown>(() => undefined) : Promise.resolve(null);
  };
  const source = createSource(config, address, { outside: withinLimit(service, w.clock, w.nextFrame), wait: waitOn(w.clock, w.nextFrame), livePlaces: manifest.places });
  let at = 0;
  return {
    address,
    source,
    calls: () => calls,
    well: () => (isWell = true),
    /** Moves the page's clock to `seconds` after the visit began and gives the state it says then. */
    stateAt: async (seconds: number): Promise<string | null> => {
      await w.run(seconds - at);
      at = seconds;
      return source.values(address, NOW + seconds * 1000).state;
    },
    run: w.run,
    settle: w.settle,
  };
};

describe('a first visit while the weather service is down', () => {
  for (const asks of ['/', '/?place=atlanta-ga']) {
    it(`${asks}: every call fails: loading at 30 seconds, and no longer at 40`, async () => {
      const v = visit(asks, 'fails');
      void v.source.load(v.address, NOW);
      await v.settle();
      expect(await v.stateAt(30)).toBe('loading');
      expect(await v.stateAt(40)).not.toBe('loading');
      expect(v.calls()).toBe(18);
    expect(v.source.values(v.address, NOW + 40 * 1000).get('now.temp')).toBeUndefined();
    expect(v.source.values(v.address, NOW + 40 * 1000).get('now.forecastTemp')).toBeUndefined();
    });

    it(`${asks}: no call ever answers: loading at 80 seconds, and no longer at 90`, async () => {
      const v = visit(asks, 'never');
      void v.source.load(v.address, NOW);
      await v.settle();
      expect(await v.stateAt(80)).toBe('loading');
      expect(await v.stateAt(90)).not.toBe('loading');
      expect(v.calls()).toBe(18);
    });
  }

  it('the round after, with the service well, reads the weather', async () => {
    const v = visit('/', 'fails');
    void v.source.load(v.address, NOW);
    await v.settle();
    expect(await v.stateAt(40)).not.toBe('loading');
    v.well();
    const then = NOW + 5 * MINUTE;
    v.source.values(v.address, then);
    let ended = false;
    void v.source.load(v.address, then).then(() => (ended = true));
    await v.run(5);
    expect(ended).toBe(true);
    const values = v.source.values(v.address, then);
    expect(values.get('place.name')?.text).toBe('Denver');
    expect(values.get('now.temp')?.text).toBe('36°');
  });
});
