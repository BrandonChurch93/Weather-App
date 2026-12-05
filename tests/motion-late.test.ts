// Values that land late on a live page (kit/PROGRESS.md O20, ruling D222; src/motion/late.ts): the move never
// waits; what lands late is taken up on the next beat of the page's clock and arrives as a move gives it, the
// numbers crossing over in 1 beat and the objects by `form`. Nothing steps in inside one frame.
import { describe, expect, it } from 'vitest';
import type { WorldAir, WorldCamera, WorldObject } from '../src/core/frame';
import * as motion from '../src/motion';
import type { Staged } from '../src/scenes/contract';

const beat = motion.barsOfBeats(1);
const FRAME = 1 / 60 / motion.liveSecondsOfBars(1);
const camera = { position: [0, 1, 5], yawDeg: 0, pitchDeg: 0, headingDeg: 0, focalPx: 800, axisX: 0.5, horizonY: 0.5, near: 0.1, far: 100, farSoftPx: 0 } as unknown as WorldCamera;
const air = (kind: string, more: Record<string, number | string | null> = {}) => ({ kind, haze: 0.2, ...more }) as unknown as WorldAir;
const object = (id: string, part: string, values: WorldObject['values'] = {}): WorldObject =>
  ({ id, part, unit: 'now', at: { position: [0, 0, 0], rotation: [0, 0, 0], scale: [1, 1, 1] }, box: [1, 1, 1], values }) as WorldObject;
const staged = (kind: string, objects: WorldObject[], more: Record<string, number | string | null> = {}): Staged => ({ camera, air: air(kind, more), objects });

describe('the beat late values are taken up on (O20, D222)', () => {
  it('the next whole beat of the clock; a beat itself is its own', () => {
    expect(motion.nextBeat(3)).toBe(3);
    expect(motion.nextBeat(3 + beat)).toBeCloseTo(3 + beat, 12);
    expect(motion.nextBeat(3 + FRAME)).toBeCloseTo(3 + beat, 12);
    expect(motion.nextBeat(3 + beat - FRAME)).toBeCloseTo(3 + beat, 12);
  });
  it('a state never met without its values has no entry; one met without them is taken up once, on the beat after they come', () => {
    expect(motion.lateMet(undefined, true, 3.1)).toBeUndefined();
    const missing = motion.lateMet(undefined, false, 3.1);
    expect(missing).toEqual({ takenAtBars: null });
    expect(motion.lateMet(missing, false, 3.2)).toEqual({ takenAtBars: null });
    const taken = motion.lateMet(missing, true, 3 + beat + FRAME)!;
    expect(taken.takenAtBars).toBeCloseTo(3 + 2 * beat, 12);
    // Kept: a later frame does not move the beat.
    expect(motion.lateMet(taken, true, 3 + 3 * beat)).toBe(taken);
  });
  it('before that beat nothing has arrived; from it the numbers cross over in 1 beat', () => {
    const entry = { takenAtBars: 4 };
    expect(motion.lateNumbers(undefined, 9)).toEqual({ late: false, taken: true, takenAtBars: null, share: 1 });
    expect(motion.lateNumbers({ takenAtBars: null }, 9)).toMatchObject({ late: true, taken: false, share: 0 });
    expect(motion.lateNumbers(entry, 4 - FRAME)).toMatchObject({ late: true, taken: false, share: 0 });
    expect(motion.lateNumbers(entry, 4)).toMatchObject({ taken: true, share: 0 });
    expect(motion.lateNumbers(entry, 4 + beat / 2).share).toBeCloseTo(0.5, 12);
    expect(motion.lateNumbers(entry, 4 + beat).share).toBe(1);
    expect(motion.lateState({ takenAtBars: null }, 'rain', 'rain', 9)).toBeNull();
    expect(motion.lateState(entry, 'rain', 'rain', 4 - FRAME)).toBeNull();
    expect(motion.lateState(entry, 'rain', 'rain', 4)).toMatchObject({ running: true, share: 0 });
  });
});

describe('the move late values arrive by', () => {
  it('one kind at both ends: two beats, the objects by `form` and `unform`, the numbers in the first beat, the weather never stopped', () => {
    const move = motion.lateMove('rain', 'rain');
    expect(move.lengthBeats).toBe(motion.motionSettings.FORM_BEATS);
    expect(move.travels.find((one) => one.name === 'new-rest')).toMatchObject({ word: 'form', fromBeat: 0, toBeat: 2 });
    expect(move.travels.find((one) => one.name === 'old-rest')).toMatchObject({ word: 'unform', fromBeat: 0, toBeat: 2 });
    expect(move.travels.find((one) => one.name === 'numbers')).toMatchObject({ fromBeat: 0, toBeat: 1 });
    expect(move.oldWeatherEndsBeat).toBeNull();
    expect(move.newWeatherStartsBeat).toBeNull();
    const state = motion.lateState({ takenAtBars: 4 }, 'rain', 'rain', 4 + 2 * beat)!;
    expect(state.done).toBe(true);
    expect(state.endBars).toBeCloseTo(4 + 2 * beat, 12);
  });
  it("another kind with the values: the kind's own move; under reduced motion the fade", () => {
    expect(motion.lateMove('sunny', 'rain')).toMatchObject({ name: 'kind-to-kind', lengthBeats: motion.MOVES['kind-to-kind'].lengthBeats, from: 'sunny', to: 'rain' });
    expect(motion.lateMove('rain', 'rain', true).name).toBe('reduced-fade');
    expect(motion.lateMove('sunny', 'rain', true).name).toBe('reduced-fade');
  });
});

describe('the staging while late values arrive: nothing steps in inside one frame', () => {
  const without = staged('rain', [object('sky', 'sky'), object('icon', 'small-icons', { code: null, index: 0 }), object('gauge', 'gauge', { level: 0 })], { wind: 0 });
  const valued = staged('rain', [object('sky', 'sky'), object('icon', 'small-icons', { code: 'rain', index: 0 }), object('gauge', 'gauge', { level: 10 }), object('extra', 'plate')], { wind: 8 });
  const at = (bars: number) => motion.lateStaged(without, valued, motion.lateState({ takenAtBars: 4 }, 'rain', 'rain', bars)!);
  const by = (bars: number, id: string) => at(bars).objects.find((one) => one.id === id);
  it('on the beat itself the frame is the one without the values, and at the end the one with them', () => {
    expect(at(4).objects.map((one) => one.id)).toEqual(['sky', 'icon', 'gauge']);
    expect(by(4, 'icon')!.values.code).toBeNull();
    expect(by(4, 'icon')!.arrival).toMatchObject({ way: 'cloud', glass: 1 });
    expect(by(4, 'gauge')!.values.level).toBe(0);
    expect(at(4).air.wind).toBe(0);
    expect(at(4 + 2 * beat)).toBe(valued);
  });
  it('an object only the valued state holds arrives by `form` over the two beats', () => {
    expect(by(4, 'extra')).toBeUndefined();
    expect(by(4 + FRAME, 'extra')!.arrival).toMatchObject({ way: 'form' });
    expect(by(4 + beat, 'extra')!.arrival!.share).toBeCloseTo(0.5, 12);
    let before = 0;
    for (let b = 4 + FRAME; b < 4 + 2 * beat; b += FRAME) {
      const share = by(b, 'extra')!.arrival!.share;
      expect(share).toBeGreaterThanOrEqual(before);
      expect(share - before).toBeLessThan(0.05);
      before = share;
    }
  });
  it('a word changes hands under the cloud: the glass is gone on the frame the code changes, and no frame steps', () => {
    let glassBefore = 1;
    let codeBefore: unknown = null;
    let changes = 0;
    for (let b = 4; b < 4 + 2 * beat; b += FRAME) {
      const icon = by(b, 'icon')!;
      const glass = icon.arrival ? icon.arrival.glass : 1;
      if (icon.values.code !== codeBefore) {
        changes += 1;
        // The frame the word changes on, and the frame before it, are all but wholly clouded.
        expect(glass).toBeLessThan(0.02);
        expect(glassBefore).toBeLessThan(0.02);
      }
      expect(Math.abs(glass - glassBefore)).toBeLessThan(0.12);
      glassBefore = glass;
      codeBefore = icon.values.code;
    }
    expect(changes).toBe(1);
    expect(codeBefore).toBe('rain');
    // An object the values do not change is handed through untouched.
    expect(by(4 + beat / 2, 'sky')!.arrival).toBeUndefined();
  });
  it('a number eases across and never steps: the gauge and the air', () => {
    let before = 0;
    for (let b = 4; b < 4 + 2 * beat; b += FRAME) {
      const level = by(b, 'gauge')!.values.level as number;
      expect(level).toBeGreaterThanOrEqual(before);
      expect(level - before).toBeLessThan(1);
      before = level;
    }
    expect(at(4 + beat).air.wind as number).toBeGreaterThan(0);
    expect(at(4 + beat).air.wind as number).toBeLessThan(8);
    expect(at(4 + beat).air.kind).toBe('rain');
  });
});
