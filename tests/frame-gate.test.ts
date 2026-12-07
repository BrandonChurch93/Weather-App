// The frame gate of a live page (src/app/frameGate.ts; the lead's ruling of Dec 5, 2026, 7:17 AM MT).
import { describe, expect, it } from 'vitest';
import { frameGateOf } from '../src/app/address';
import { createFrameGate, FRAME_GATES, type FrameGate } from '../src/app/frameGate';
import { FRAME_GATE, FRAME_GATE_SLOW_SECONDS } from '../src/app/settings';

/** A card that finishes a frame `frameSeconds` after the one before it, and ticks that come when `tickAt` says. */
function run(mode: FrameGate, frameSeconds: number, ticks: readonly number[]) {
  let now = 0;
  let cardFreeAt = 0;
  const drawn: number[] = [];
  const shownAfter: number[] = [];
  let mostInFlight = 0;
  const ends: number[] = [];
  const gate = createFrameGate<number>(mode, FRAME_GATE_SLOW_SECONDS, { set: () => cardFreeAt, ended: (endsAt) => now >= endsAt, drop: () => undefined }, () => now);
  for (const at of ticks) {
    now = at;
    if (!gate.mayDraw()) continue;
    mostInFlight = Math.max(mostInFlight, ends.filter((end) => end > now).length);
    cardFreeAt = Math.max(cardFreeAt, now) + frameSeconds;
    ends.push(cardFreeAt);
    drawn.push(now);
    shownAfter.push(cardFreeAt - now);
    gate.drew();
  }
  return { drawn, shownAfter, mostInFlight, read: gate.read() };
}
const every = (seconds: number, count: number) => Array.from({ length: count }, (_, i) => i * seconds);

describe('the frame gate', () => {
  it('is `auto` by the ruling, and the three names are the whole list', () => {
    expect(FRAME_GATE).toBe('auto');
    expect(FRAME_GATES).toEqual(['off', 'wait', 'auto']);
    // More than two frames of a 60 Hz display, fewer than three.
    expect(FRAME_GATE_SLOW_SECONDS).toBeGreaterThan(2 / 60);
    expect(FRAME_GATE_SLOW_SECONDS).toBeLessThan(3 / 60);
  });

  it('`off` draws at every tick, however slow the card', () => {
    const got = run('off', 4, every(1 / 60, 120));
    expect(got.drawn.length).toBe(120);
    expect(got.read).toEqual({ mode: 'off', inFlight: 0, tookSeconds: null, held: 0 });
  });

  it('`wait` on a slow card: one frame in flight, each shown one frame time after its tick', () => {
    const got = run('wait', 0.5, every(1 / 60, 600));
    expect(got.mostInFlight).toBe(0);
    expect(Math.max(...got.shownAfter)).toBeCloseTo(0.5, 9);
    // About one frame every half second over ten seconds, none lost to the gate but the ticks between.
    expect(got.drawn.length).toBeGreaterThanOrEqual(19);
    expect(got.drawn.length).toBeLessThanOrEqual(20);
  });

  it('`auto` on a slow card: no frame queues, from the first; it holds as `wait` does', () => {
    const got = run('auto', 0.5, every(1 / 60, 600));
    // Until one frame has been measured `auto` is `wait`: the second frame is drawn when the first has ended.
    expect(got.drawn[0]).toBe(0);
    expect(got.drawn[1]).toBeCloseTo(0.5, 9);
    expect(Math.max(...got.shownAfter)).toBeCloseTo(0.5, 9);
    expect(got.mostInFlight).toBe(0);
    expect(got.read.tookSeconds).toBeGreaterThan(FRAME_GATE_SLOW_SECONDS);
    expect(got.read.held).toBeGreaterThan(500);
  });

  it('`auto`, until one frame has been measured, acts as `wait`: no second frame while the first is in flight', () => {
    // The gate's start (the lead's order of Dec 7, 2026, 8:33 AM MT). At the second tick no frame has been measured
    // and the first frame's fence, set at the end of its own long draw, has stood a few ms: neither of `auto`'s two
    // reasons to hold could be true there on any card, so two heavy frames were in flight at once at the start.
    let now = 0;
    let endsAt = 0;
    const gate = createFrameGate<number>('auto', FRAME_GATE_SLOW_SECONDS, { set: () => endsAt, ended: (at) => now >= at, drop: () => undefined }, () => now);
    const tick = (at: number, frameSeconds: number): boolean => {
      now = at;
      if (!gate.mayDraw()) return false;
      endsAt = now + frameSeconds;
      gate.drew();
      return true;
    };
    expect(tick(0, 6)).toBe(true); // the first frame: six seconds on the card
    expect(tick(0.004, 6)).toBe(false); // the next tick, at once after it: held, where it drew before
    expect(gate.read()).toEqual({ mode: 'auto', inFlight: 1, tookSeconds: null, held: 1 });
    expect(tick(0.02, 6)).toBe(false);
    expect(tick(5.99, 6)).toBe(false);
    expect(gate.read().inFlight).toBe(1);
    expect(tick(6, 0.004)).toBe(true); // the first is seen ended: the second frame is drawn at that tick
    expect(gate.read().tookSeconds).toBeCloseTo(6, 6);
    // On a card that keeps up the first frame has ended by the next tick: nothing is held, at the start or after.
    const quick = run('auto', 0.004, every(1 / 60, 4));
    expect(quick.drawn).toEqual(every(1 / 60, 4));
    expect(quick.read.held).toBe(0);
  });

  it('`auto` on a card that keeps up holds no tick back', () => {
    for (const frameSeconds of [0.004, 0.012, 1 / 60]) {
      const got = run('auto', frameSeconds, every(1 / 60, 600));
      expect(got.drawn.length).toBe(600);
      expect(got.read.held).toBe(0);
    }
  });

  it('`auto` keeps nine tenths of the rate of a card that needs between one and two display frames, where `wait` gives three quarters', () => {
    const auto = run('auto', 0.025, every(1 / 60, 600));
    const wait = run('wait', 0.025, every(1 / 60, 600));
    // Ten seconds of a 25 ms card: 400 frames are all it can draw. `auto` holds a tick only to keep the queue short.
    expect(auto.drawn.length).toBeGreaterThanOrEqual(360);
    expect(auto.drawn.length).toBeLessThanOrEqual(401);
    expect(Math.max(...auto.shownAfter)).toBeLessThan(0.1);
    expect(wait.drawn.length).toBe(300);
  });

  it('`auto` lets go again when the card keeps up again', () => {
    let now = 0;
    let endsAt = 0;
    const gate = createFrameGate<number>('auto', FRAME_GATE_SLOW_SECONDS, { set: () => endsAt, ended: (at) => now >= at, drop: () => undefined }, () => now);
    const tick = (at: number, frameSeconds: number): boolean => {
      now = at;
      if (!gate.mayDraw()) return false;
      endsAt = now + frameSeconds;
      gate.drew();
      return true;
    };
    expect(tick(0, 3)).toBe(true); // a first frame that compiles for three seconds
    expect(tick(0.016, 0.004)).toBe(false); // not measured yet: as `wait`
    expect(tick(3, 0.004)).toBe(true); // the first is seen ended: slow, so the gate holds from here
    expect(tick(3.001, 0.004)).toBe(false);
    expect(tick(3.016, 0.004)).toBe(true); // that one took 16 ms: the gate lets go
    expect(tick(3.017, 0.004)).toBe(true);
    expect(gate.read().tookSeconds).toBeCloseTo(0.016, 6);
  });

  it('reads `gate=` where a page was opened, and nothing else', () => {
    expect(frameGateOf('http://host.test/index.html?gate=off#/')).toBe('off');
    expect(frameGateOf('http://host.test/index.html#/map?gate=wait')).toBe('wait');
    expect(frameGateOf('http://host.test/index.html?gate=auto')).toBe('auto');
    expect(frameGateOf('http://host.test/index.html?gate=fast')).toBeNull();
    expect(frameGateOf('http://host.test/index.html')).toBeNull();
  });
});
