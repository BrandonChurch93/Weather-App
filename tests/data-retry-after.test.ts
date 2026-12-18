// A HOST THAT ASKS TO BE LEFT ALONE IS LEFT ALONE. kit/spec/DATA.md 12.2: "A failed call is tried again once after
// 5 seconds and once more after 30 seconds (2.4), then at the address's next regular refresh. A `Retry-After`
// header is obeyed." Before this no reader read a header: a reply that asked for 2 minutes was asked again after 5
// seconds and after 30. Held here:
//   1. `retryAfterMs`: a count of seconds; a date, read against the reply's own `Date`; anything else says nothing;
//   2. `hostHolds`: the host is left alone on the page's clock, an hour at most, the newest word stands, another
//      host is asked as before;
//   3. the readers: a reply that is not `ok` and names the header holds its host; a call to a held host is not made;
//      given no holds, a reader asks as before;
//   4. with the tries of 12.2: a wait of 20 seconds skips the try at 5 seconds and the try at 35 is made; a wait of
//      2 minutes leaves both tries out;
//   5. the readers a page is given (`browserOptions`) share one hold between them.
// What this does not hold: that a browser gives the page the header. STATED by MDN (Access-Control-Expose-Headers):
// a page on another site is given it only where the host names it. MEASURED Dec 16, 2026: the weather service named
// three others and not this one. No browser was run and no call was made.
import { describe, expect, it } from 'vitest';
import { RETRY_AFTER_MOST_MS, browserOptions, hostHolds, outsideAnswerReader, outsideReader, retryAfterMs, waitOn, type Fetch } from '../src/data/browser';
import { DATA_REPO, courteous } from '../src/data/load';

const world = () => {
  let seconds = 100;
  let frames: (() => void)[] = [];
  const settle = async (): Promise<void> => {
    for (let i = 0; i < 60; i += 1) await Promise.resolve();
  };
  return {
    clock: { seconds: () => seconds },
    nextFrame: (step: () => void): void => void frames.push(step),
    waiting: () => frames.length,
    run: async (by: number, each = 1): Promise<void> => {
      for (let done = 0; done < by; done += each) {
        seconds += each;
        const now = frames;
        frames = [];
        now.forEach((step) => step());
        await settle();
      }
    },
    settle,
  };
};
const headers = (given: Record<string, string>) => ({ get: (name: string): string | null => given[name.toLowerCase()] ?? null });
const A = 'https://api.weather.gov/gridpoints/BOU/63,62/forecast/hourly';
const B = 'https://api.weather.gov/alerts/active';
const OTHER = `${DATA_REPO}index.json`;
/** A service that answers each address with what `say` gives for it, and counts. */
const service = (say: (address: string, n: number) => { status: number; retry?: string; date?: string; body?: unknown }) => {
  const asked: string[] = [];
  const fetch: Fetch = async (address) => {
    asked.push(address);
    const got = say(address, asked.length);
    const given: Record<string, string> = {};
    if (got.retry !== undefined) given['retry-after'] = got.retry;
    if (got.date !== undefined) given.date = got.date;
    return { ok: got.status >= 200 && got.status < 300, status: got.status, headers: headers(given), json: async () => got.body ?? { ok: true }, arrayBuffer: async () => new ArrayBuffer(0) };
  };
  return { asked, fetch };
};

describe('a host that asks to be left alone is left alone', () => {
  it('retryAfterMs: a count of seconds', () => {
    expect(retryAfterMs(headers({ 'retry-after': '120' }))).toBe(120000);
    expect(retryAfterMs(headers({ 'retry-after': ' 5 ' }))).toBe(5000);
    expect(retryAfterMs(headers({ 'retry-after': '0' }))).toBe(0);
  });

  it('retryAfterMs: a date is read against the reply\'s own Date, and says nothing without it', () => {
    const date = 'Fri, 18 Dec 2026 22:00:00 GMT';
    expect(retryAfterMs(headers({ 'retry-after': 'Fri, 18 Dec 2026 22:02:00 GMT', date }))).toBe(120000);
    // A date that has passed asks for no wait.
    expect(retryAfterMs(headers({ 'retry-after': 'Fri, 18 Dec 2026 21:00:00 GMT', date }))).toBe(0);
    expect(retryAfterMs(headers({ 'retry-after': 'Fri, 18 Dec 2026 22:02:00 GMT' }))).toBeNull();
    expect(retryAfterMs(headers({ 'retry-after': 'Fri, 18 Dec 2026 22:02:00 GMT', date: 'not a date' }))).toBeNull();
  });

  it('retryAfterMs: anything else says nothing', () => {
    const date = 'Fri, 18 Dec 2026 22:00:00 GMT';
    for (const said of ['', ' ', 'soon', '-5', '1.5', '5s', '1e3', '99999999999', '+5', '5 5']) {
      expect(retryAfterMs(headers({ 'retry-after': said })), said).toBeNull();
      expect(retryAfterMs(headers({ 'retry-after': said, date })), said).toBeNull();
    }
    expect(retryAfterMs(headers({}))).toBeNull();
    expect(retryAfterMs(null)).toBeNull();
    expect(retryAfterMs(undefined)).toBeNull();
    const throws = {
      get: (): string | null => {
        throw new Error('no');
      },
    };
    expect(retryAfterMs(throws)).toBeNull();
  });

  it('hostHolds: the host is left alone on the page\'s clock, and another host is not', async () => {
    const w = world();
    const holds = hostHolds(waitOn(w.clock, w.nextFrame));
    expect(holds.held(A)).toBe(false);
    holds.ask(A, 20000);
    expect(holds.held(A)).toBe(true);
    expect(holds.held(B)).toBe(true);
    expect(holds.held(OTHER)).toBe(false);
    await w.run(19);
    expect(holds.held(B)).toBe(true);
    await w.run(1);
    expect(holds.held(A)).toBe(false);
    expect(holds.held(B)).toBe(false);
    // No wait asked, or text that is no address: nothing is held.
    holds.ask(A, 0);
    holds.ask(A, Number.NaN);
    holds.ask('x', 5000);
    expect(holds.held(A)).toBe(false);
    expect(holds.held('x')).toBe(false);
  });

  it('hostHolds: an hour at most, and the newest word stands', async () => {
    const w = world();
    const holds = hostHolds(waitOn(w.clock, w.nextFrame));
    expect(RETRY_AFTER_MOST_MS).toBe(3600000);
    holds.ask(A, 7 * 24 * 3600 * 1000);
    await w.run(3599, 59);
    expect(holds.held(A)).toBe(true);
    await w.run(60, 30);
    expect(holds.held(A)).toBe(false);
    // A longer word after a shorter one: the first wait ending does not end the second.
    holds.ask(A, 10000);
    await w.run(5);
    holds.ask(A, 60000);
    await w.run(10);
    expect(holds.held(A)).toBe(true);
    await w.run(50);
    expect(holds.held(A)).toBe(false);
    // A shorter word after a longer one stands too.
    holds.ask(A, 60000);
    holds.ask(A, 5000);
    await w.run(5);
    expect(holds.held(A)).toBe(false);
  });

  it('the reader: a reply that is not ok and names the header holds its host; a call to a held host is not made', async () => {
    const w = world();
    const s = service((address, n) => (address === A && n === 1 ? { status: 503, retry: '20' } : { status: 200, body: { of: address } }));
    const read = outsideReader(s.fetch, hostHolds(waitOn(w.clock, w.nextFrame)));
    expect(await read(A)).toBeNull();
    expect(s.asked).toEqual([A]);
    // The same host, this address and another: not made. Another host: made.
    expect(await read(A)).toBeNull();
    expect(await read(B)).toBeNull();
    expect(await read(OTHER)).toEqual({ of: OTHER });
    expect(s.asked).toEqual([A, OTHER]);
    await w.run(19);
    expect(await read(B)).toBeNull();
    expect(s.asked).toEqual([A, OTHER]);
    await w.run(1);
    expect(await read(A)).toEqual({ of: A });
    expect(await read(B)).toEqual({ of: B });
    expect(s.asked).toEqual([A, OTHER, A, B]);
  });

  it('the reader: a failed reply that names no wait, and an ok reply that names one, hold nothing', async () => {
    const w = world();
    const s = service((_, n) => (n === 1 ? { status: 503 } : n === 2 ? { status: 500, retry: 'soon' } : { status: 200, retry: '600', body: { n } }));
    const read = outsideReader(s.fetch, hostHolds(waitOn(w.clock, w.nextFrame)));
    expect(await read(A)).toBeNull();
    expect(await read(A)).toBeNull();
    expect(await read(A)).toEqual({ n: 3 });
    expect(await read(A)).toEqual({ n: 4 });
    expect(s.asked.length).toBe(4);
  });

  it('the reader given no holds asks as before, whatever a reply names', async () => {
    const s = service(() => ({ status: 503, retry: '600' }));
    const read = outsideReader(s.fetch);
    expect(await read(A)).toBeNull();
    expect(await read(A)).toBeNull();
    expect(s.asked.length).toBe(2);
    const answer = outsideAnswerReader(s.fetch);
    expect((await answer(A))?.status).toBe(503);
    expect((await answer(A))?.status).toBe(503);
    expect(s.asked.length).toBe(4);
  });

  it('the reader of POINT for the device: the status is given as before, and the host is held', async () => {
    const w = world();
    const s = service((_, n) => (n === 1 ? { status: 429, retry: '30' } : { status: 404, body: { title: 'Data Unavailable For Requested Point' } }));
    const holds = hostHolds(waitOn(w.clock, w.nextFrame));
    const answer = outsideAnswerReader(s.fetch, holds);
    expect((await answer(A))?.status).toBe(429);
    expect(await answer(A)).toBeNull();
    expect(s.asked.length).toBe(1);
    await w.run(30);
    // A 404 is itself the answer (12.6), and it holds nothing.
    expect((await answer(A))?.status).toBe(404);
    expect((await answer(A))?.status).toBe(404);
    expect(s.asked.length).toBe(3);
  });

  it('with the tries of 12.2: a wait of 20 seconds leaves the try at 5 seconds out, and the try at 35 is made', async () => {
    const w = world();
    const s = service((_, n) => (n === 1 ? { status: 503, retry: '20' } : { status: 200, body: { n } }));
    const wait = waitOn(w.clock, w.nextFrame);
    const ask = courteous(outsideReader(s.fetch, hostHolds(wait)), wait);
    let got: unknown = 'out';
    void ask(A).then((value) => (got = value));
    await w.run(6);
    expect(s.asked.length).toBe(1);
    expect(got).toBe('out');
    await w.run(28);
    expect(s.asked.length).toBe(1);
    await w.run(2);
    expect(s.asked.length).toBe(2);
    expect(got).toEqual({ n: 2 });
  });

  it('with the tries of 12.2: a wait of 3 seconds changes nothing, the try at 5 seconds is made', async () => {
    const w = world();
    const s = service((_, n) => (n === 1 ? { status: 503, retry: '3' } : { status: 200, body: { n } }));
    const wait = waitOn(w.clock, w.nextFrame);
    const ask = courteous(outsideReader(s.fetch, hostHolds(wait)), wait);
    let got: unknown = 'out';
    void ask(A).then((value) => (got = value));
    await w.run(4);
    expect(s.asked.length).toBe(1);
    await w.run(2);
    expect(got).toEqual({ n: 2 });
  });

  it('with the tries of 12.2: a wait of 2 minutes leaves both tries out, and the call after it is made', async () => {
    const w = world();
    const s = service((_, n) => (n === 1 ? { status: 429, retry: '120' } : { status: 200, body: { n } }));
    const wait = waitOn(w.clock, w.nextFrame);
    const read = outsideReader(s.fetch, hostHolds(wait));
    let got: unknown = 'out';
    void courteous(read, wait)(A).then((value) => (got = value));
    await w.run(40);
    expect(got).toBeNull();
    expect(s.asked.length).toBe(1);
    // A later round inside the two minutes asks nothing of the host; one after them asks.
    expect(await read(B)).toBeNull();
    expect(s.asked.length).toBe(1);
    // The two minutes are counted from the reply that asked, which landed inside the first second of the run.
    await w.run(79);
    expect(await read(B)).toBeNull();
    expect(s.asked.length).toBe(1);
    await w.run(2);
    expect(await read(B)).toEqual({ n: 2 });
  });

  it('the readers a page is given share one hold, under the limit of a call', async () => {
    const w = world();
    let refused = false;
    const s = service((address) => {
      if (address !== A || refused) return { status: 200, body: { of: address } };
      refused = true;
      return { status: 503, retry: '15' };
    });
    const made = browserOptions({ fetch: s.fetch, root: 'http://127.0.0.1:1/', clock: w.clock, nextFrame: w.nextFrame });
    const service1 = (): number => s.asked.filter((a) => a === A || a === B).length;
    expect(await made.outside!(A)).toBeNull();
    expect(service1()).toBe(1);
    // The other reader, another address of the same host: not made, and ended at once (it is not waited on).
    let answer: unknown = 'out';
    void made.answer!(B).then((value) => (answer = value));
    await w.settle();
    expect(answer).toBeNull();
    expect(service1()).toBe(1);
    await w.run(15);
    expect(await made.outside!(A)).toEqual({ of: A });
    expect((await made.answer!(B))?.status).toBe(200);
    expect(service1()).toBe(3);
  });
});
