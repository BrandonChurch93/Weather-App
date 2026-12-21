// A CALL LEFT OUT IS ENDED BY THE DEVICE'S OWN TIMER WHERE NO FRAME RUNS. The 60 seconds a call may be out
// (tests/data-late-call-ended.test.ts) were looked at once a frame, and a page that is hidden is given no frame
// (STATED, MDN: "requestAnimationFrame() calls are paused in most browsers when running in background tabs or
// hidden <iframe>s", https://developer.mozilla.org/en-US/docs/Web/API/Window/requestAnimationFrame). MEASURED
// Dec 18, 2026, by stand-in (no browser): with no frame run, a call that never answered was still out after 600
// seconds of the page's clock, and was ended only at the first frame after.
// Here the call is also given a signal of the device's own timer (`AbortSignal.timeout`, STATED, MDN: it "returns
// an AbortSignal that will automatically abort after a specified time",
// https://developer.mozilla.org/en-US/docs/Web/API/AbortSignal/timeout_static), for the same 60 seconds.
// Held here:
//   1. no frame run: a call that never answers is ended when the device's timer says so, its asker is answered
//      (a failed call), and its address can be asked again;
//   2. the timer is asked for once a call, for `CALL_OUT_MOST_MS`, and not for an asker handed a call that is out;
//   3. a call that answered, in time or late: its timer, when it says so, ends nothing;
//   4. a call ended by the page's clock or by being asked again: its timer, later, does not end the call made after;
//   5. a device with no such timer: as before, the first frame after ends it;
//   6. the device's own timer, once, for 40 ms: the call is ended with no frame run;
//   7. a page's readers (`browserOptions`) ask the device for 60 seconds a call.
// What this does not hold: what a browser does. STATED, MDN, the same page: "The timeout is based on active rather
// than elapsed time, and will effectively be paused if the code is running in a suspended worker, or while the
// document is in a back-forward cache". STATED, Chrome's own note, a hidden page's timers are looked at once a
// second, and once a minute after 5 minutes hidden (https://developer.chrome.com/blog/timer-throttling-in-chrome-88):
// a call may so be ended up to a minute late there. UNKNOWN on a device asleep. No browser was run, no call made.
import { afterEach, describe, expect, it, vi } from 'vitest';
import { CALL_LIMIT_MS, CALL_OUT_MOST_MS, browserOptions, deviceTimer, onePerAddress, type EndedRead, type Fetch } from '../src/data/browser';

const settle = async (): Promise<void> => {
  for (let i = 0; i < 120; i += 1) await Promise.resolve();
};
/** A page's clock and frames; `hidden` true gives no frame, and the clock goes on. */
const world = () => {
  let seconds = 100;
  let frames: (() => void)[] = [];
  const w = {
    hidden: false,
    clock: { seconds: () => seconds },
    nextFrame: (step: () => void): void => void frames.push(step),
    run: async (by: number): Promise<void> => {
      for (let done = 0; done < by; done += 1) {
        seconds += 1;
        if (!w.hidden) {
          const now = frames;
          frames = [];
          now.forEach((step) => step());
        }
        await settle();
      }
    },
    framesAsked: (): number => frames.length,
  };
  return w;
};
/** The device's timer by stand-in: what was asked of it, and `ring(i)`, the device saying the time is up. */
const device = () => {
  const asked: { ms: number; ender: AbortController }[] = [];
  return {
    asked,
    timer: (ms: number): AbortSignal => {
      const ender = new AbortController();
      asked.push({ ms, ender });
      return ender.signal;
    },
    ring: (i: number): void => asked[i]!.ender.abort(),
  };
};
/** A reader whose call answers only when told to (`land`), and ends when its signal says so. */
const reader = () => {
  const calls: { address: string; signal: AbortSignal | undefined; ended: boolean; land: (value: unknown) => void }[] = [];
  const read: EndedRead<unknown> = (address, signal) =>
    new Promise((resolve) => {
      const call = { address, signal, ended: false, land: (value: unknown) => resolve(value) };
      calls.push(call);
      signal?.addEventListener('abort', () => {
        call.ended = true;
        resolve(null);
      });
    });
  return { calls, read };
};
const told = (answer: Promise<unknown>): { got: unknown } => {
  const state: { got: unknown } = { got: 'not yet' };
  void answer.then((value) => (state.got = value));
  return state;
};
const A = 'https://api.weather.gov/points/39.7392,-104.9903';

afterEach(() => {
  vi.unstubAllGlobals();
});

describe('a call left out is ended by the device timer where no frame runs', () => {
  it('no frame run: the call is ended when the device says so, its asker is answered, its address is asked again', async () => {
    const [w, d, r] = [world(), device(), reader()];
    const ask = onePerAddress(r.read, w.clock, w.nextFrame, CALL_LIMIT_MS, CALL_OUT_MOST_MS, d.timer);
    w.hidden = true;
    const first = told(ask(A));
    await w.run(600);
    // No frame: neither the 10 seconds nor the 60 are seen by the page.
    expect(r.calls.length).toBe(1);
    expect(r.calls[0]!.ended).toBe(false);
    expect(first.got).toBe('not yet');
    d.ring(0);
    await settle();
    expect(r.calls[0]!.ended).toBe(true);
    expect(first.got).toBeNull();
    // The address is free: asked again, a new call, and the one before it is not ended twice.
    const second = told(ask(A));
    await settle();
    expect(r.calls.length).toBe(2);
    expect(r.calls[1]!.ended).toBe(false);
    r.calls[1]!.land({ ok: 1 });
    await settle();
    expect(second.got).toEqual({ ok: 1 });
    // Seen again: the frames left from before ask for no more.
    w.hidden = false;
    await w.run(2);
    expect(w.framesAsked()).toBe(0);
  });

  it('the timer is asked for once a call, for the 60 seconds, and not for an asker handed a call that is out', async () => {
    const [w, d, r] = [world(), device(), reader()];
    const ask = onePerAddress(r.read, w.clock, w.nextFrame, CALL_LIMIT_MS, CALL_OUT_MOST_MS, d.timer);
    void ask(A);
    void ask(A);
    void ask(`${A}/other`);
    await w.run(3);
    expect(r.calls.length).toBe(2);
    expect(d.asked.map((one) => one.ms)).toEqual([CALL_OUT_MOST_MS, CALL_OUT_MOST_MS]);
    expect(CALL_OUT_MOST_MS).toBe(60000);
  });

  it('a late answer expires on the device clock even while the page is hidden', async () => {
    const [w, d, r] = [world(), device(), reader()];
    const ask = onePerAddress(r.read, w.clock, w.nextFrame, CALL_LIMIT_MS, CALL_OUT_MOST_MS, d.timer);
    const first = told(ask(A));
    await w.run(10);
    expect(first.got).toBeNull();
    w.hidden = true;
    const frames = w.framesAsked();
    r.calls[0]!.land('old');
    await settle();
    d.ring(0);
    await settle();
    expect(w.framesAsked()).toBe(frames);
    w.hidden = false;
    const second = told(ask(A));
    expect(r.calls).toHaveLength(2);
    r.calls[1]!.land('fresh');
    await settle();
    expect(second.got).toBe('fresh');
  });

  it('an old device timer cannot drop a newer saved answer for the same address', async () => {
    const [w, d, r] = [world(), device(), reader()];
    const ask = onePerAddress(r.read, w.clock, w.nextFrame, CALL_LIMIT_MS, CALL_OUT_MOST_MS, d.timer);
    const first = told(ask(A));
    await w.run(10);
    expect(first.got).toBeNull();
    r.calls[0]!.land('old');
    await settle();
    expect(await ask(A)).toBe('old');
    const next = told(ask(A));
    await w.run(10);
    expect(next.got).toBeNull();
    r.calls[1]!.land('new');
    await settle();
    d.ring(0);
    await settle();
    expect(await ask(A)).toBe('new');
    expect(r.calls).toHaveLength(2);
  });

  it('a call that answered, in time or late: its timer ends nothing', async () => {
    for (const afterS of [2, 30]) {
      const [w, d, r] = [world(), device(), reader()];
      const ask = onePerAddress(r.read, w.clock, w.nextFrame, CALL_LIMIT_MS, CALL_OUT_MOST_MS, d.timer);
      const first = told(ask(A));
      await w.run(afterS);
      r.calls[0]!.land({ at: afterS });
      await w.run(1);
      expect(first.got, `${afterS}`).toEqual(afterS < 10 ? { at: afterS } : null);
      d.ring(0);
      await w.run(1);
      expect(r.calls[0]!.ended, `${afterS}`).toBe(false);
      expect(r.calls[0]!.signal?.aborted, `${afterS}`).toBe(false);
      expect(r.calls.length).toBe(1);
      expect(w.framesAsked(), `${afterS}`).toBe(0);
    }
  });

  it('a call ended by the page clock, or by being asked again: its timer, later, does not end the call made after', async () => {
    const [w, d, r] = [world(), device(), reader()];
    const ask = onePerAddress(r.read, w.clock, w.nextFrame, CALL_LIMIT_MS, CALL_OUT_MOST_MS, d.timer);
    void ask(A);
    await w.run(61);
    expect(r.calls[0]!.ended).toBe(true); // the page's clock, as before
    void ask(A);
    await w.run(12);
    void ask(A); // asked again past its 10 seconds: the second call is ended, a third made
    await settle();
    expect(r.calls.map((call) => call.ended)).toEqual([true, true, false]);
    d.ring(0);
    d.ring(1);
    await w.run(1);
    expect(r.calls.map((call) => call.ended)).toEqual([true, true, false]);
    expect(r.calls[2]!.signal?.aborted).toBe(false);
    d.ring(2);
    await settle();
    expect(r.calls[2]!.ended).toBe(true);
  });

  it('a device with no such timer: as before, the first frame after ends it', async () => {
    const [w, r] = [world(), reader()];
    const ask = onePerAddress(r.read, w.clock, w.nextFrame, CALL_LIMIT_MS, CALL_OUT_MOST_MS, () => null);
    w.hidden = true;
    const first = told(ask(A));
    await w.run(600);
    expect(r.calls[0]!.ended).toBe(false);
    w.hidden = false;
    await w.run(2);
    expect(first.got).toBeNull();
    expect(r.calls[0]!.ended).toBe(true);
  });

  it('the device timer itself, 40 ms: the call is ended with no frame run; and a device without it gives none', async () => {
    const [w, r] = [world(), reader()];
    w.hidden = true;
    const ask = onePerAddress(r.read, w.clock, w.nextFrame, CALL_LIMIT_MS, 40);
    const first = told(ask(A));
    await settle();
    expect(r.calls[0]!.ended).toBe(false);
    await new Promise((resolve) => setTimeout(resolve, 400));
    await settle();
    expect(r.calls[0]!.ended).toBe(true);
    expect(first.got).toBeNull();
    const signal = deviceTimer(40);
    expect(signal).not.toBeNull();
    expect(signal!.aborted).toBe(false);
    vi.stubGlobal('AbortSignal', {});
    expect(deviceTimer(40)).toBeNull();
  });

  it('a page asks the device for 60 seconds a call: a reply, a picture and a status', async () => {
    const asked: number[] = [];
    const real = AbortSignal;
    vi.stubGlobal('AbortSignal', { timeout: (ms: number) => (asked.push(ms), real.timeout(ms)) });
    const w = world();
    const fetch: Fetch = () => new Promise(() => undefined);
    const page = browserOptions({ fetch, root: 'http://127.0.0.1:1/', clock: w.clock, nextFrame: w.nextFrame });
    void page.outside!(A);
    void page.outsideBytes!('https://api.weather.gov/picture.png');
    void page.answer!(A);
    await settle();
    expect(asked).toEqual([60000, 60000, 60000]);
  });
});
