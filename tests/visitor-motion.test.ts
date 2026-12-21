import { describe, expect, it } from 'vitest';
import { parseAddress } from '../src/app/address';
import { loadConfig } from '../src/core/config';
import { moveNow, moverAt, moverOfMove, moverTarget, turnedState, type Mover, type Shown } from '../src/motion/mover';
import { followVisitor } from '../src/motion/visitor';
import { ringClock } from '../src/motion/moves';
import { seatSeen } from '../src/ui/frame/clocks';
import { RING_ENTRANCE } from '../src/scenes/now/settings';

const shown = (path: string, layout: Shown['layout'] = 'desktop'): Shown => ({ address: parseAddress(path, loadConfig()), layout });
const now = shown('/now'), wind = shown('/wind'), map = shown('/map'), places = shown('/places');
// Keep ambient time deliberately stopped as if a slow card held its picture.
const bars = 4.88;
const tick = (m: Mover, to: Shown, elapsedMs: number) => followVisitor(m, to, bars, { elapsedMs });
const read = (m: Mover) => moveNow(m, bars)!;

describe('elapsed visitor motion', () => {
  it('takes a first view, direct manipulation and reduced motion at rest', () => {
    for (const [reduced, first, underFinger] of [[false, true, false], [false, false, true], [true, false, false]]) {
      const m = followVisitor(moverAt(now, reduced), map, bars, { elapsedMs: 0, first, underFinger });
      expect(m).toEqual(moverAt(map, reduced));
    }
  });

  it('uses authored easing without quantisation or changing weather time', () => {
    const start = tick(moverAt(now), wind, 135);
    const quarter = read(tick(start, wind, 240)).state;
    expect(quarter.share).toBe(0.25);
    expect(quarter.place).toBeCloseTo(0.15625);
    expect(quarter.weatherBars).toBe(bars);
    expect(tick(start, wind, 555)).toEqual(moverAt(wind));
    const complex = tick(moverAt(now), map, 0);
    expect(read(tick(complex, map, 370)).state.share).toBe(0.5);
    expect(tick(complex, map, 740)).toEqual(moverAt(map));
    expect(tick(complex, map, 100000)).toEqual(moverAt(map));
  });

  it.each([0.2, 0.8])('mirrors a reversal from the presented frame at %s', share => {
    const mid = tick(tick(moverAt(now), map, 0), map, 740 * share);
    const back = tick(mid, now, 900);
    expect(read(back).state.share).toBeCloseTo(1 - share);
    expect(turnedState(back.legs[0], bars)!.place).toBeCloseTo(read(mid).state.place);
    expect(read(tick(back, map, 901)).state.share).toBeCloseTo(share);
    expect(tick(back, now, 901 + 740 * share)).toEqual(moverAt(now));
  });

  it('supersedes unpainted destinations before sampling a delayed frame', () => {
    let m = tick(tick(moverAt(now), map, 0), map, 74);
    for (const [i, target] of [places, map, wind, places, wind].entries()) {
      m = tick(m, target, 1200 + i * 5);
      expect(m.queued).toBeNull();
      expect(m.legs).toHaveLength(1);
      expect(moverTarget(m)).toEqual(target);
      expect(read(m).from.route).toBe('now');
      expect(read(m).state.share).toBeCloseTo(0.1);
    }
    expect(tick(m, wind, 1640)).toEqual(moverAt(wind));
  });

  it('starts from the arrived side after handoff and accepts a new place', () => {
    const after = tick(tick(moverAt(now), map, 0), map, 555);
    const city = { ...places, address: { ...places.address, place: 'meridian-id' } };
    const next = tick(after, city, 560);
    expect(read(next).from.route).toBe('map');
    expect(read(next).state.share).toBeCloseTo(0.25);
    expect(tick(next, city, 1300).shown).toEqual(city);
  });

  it.each(['ipad', 'iphone'] as const)('makes room, draws glass then seats hours on %s, mirrored on reversal', layout => {
    const to = shown('/now', layout);
    const start = tick(moverAt(now), to, 0);
    const ring = (m: Mover) => ringClock(read(m).move, read(m).state);
    const at = (ms: number) => ring(tick(start, to, ms));
    expect(at(420).beat).toBeCloseTo(RING_ENTRANCE.tubeFrom);
    expect(at(840).beat).toBeCloseTo(RING_ENTRANCE.seatsFrom);
    expect(seatSeen(false, 0, at(840).share)).toBe(0);
    expect(seatSeen(false, 0, at(890).share)).toBeGreaterThan(0);
    expect(seatSeen(false, 1, at(890).share)).toBe(0);
    const mid = tick(start, to, 925);
    const back = ring(tick(mid, now, 930));
    expect(back.share).toBeCloseTo(1 - ring(mid).share);
    expect(seatSeen(true, 1, back.share)).toBeCloseTo(seatSeen(false, 1, ring(mid).share));
    expect(tick(start, to, 1260)).toEqual(moverAt(to));
  });

  it('keeps frame-stepped moves on their injected bar clock', () => {
    const film = moverOfMove(now, map, 2, { lengthBeats: 8 });
    expect(moveNow(film, 2.5)!.state.share).toBe(0.25);
    expect(moveNow(film, 4)).toBeNull();
  });
});
