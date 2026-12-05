// The opening (kit/spec/MOTION.md 9.3; kit/spec/SCREENS.md R47 and the state
// `first-open`) and the camera's answer to the pointer (12.10), as functions.
import { describe, expect, it } from 'vitest';
import { loadConfig } from '../src/core/config';
import * as motion from '../src/motion';

const at = (beats: number, dataAtBeats: number | null = 0, form: motion.OpeningForm = 'first', reducedMotion = false) => motion.openingAt({ form, beats, dataAtBeats, reducedMotion });
const STEP = 1 / 16;

describe('the opening, first launch: 8 beats (9.3, R47)', () => {
  it('beat 1 is the blue, with the numbers in type from the first frame when data is on hand', () => {
    for (let b = 0; b < 1; b += STEP) expect(at(b)).toMatchObject({ blue: 1, sky: 0, sculpture: 0, weather: false, numbers: true, words: false, state: 'opening', lengthBeats: 8 });
  });
  it('beats 2 to 4: the blue opens into the sky and never comes back; the cloud becomes the sculpture and is whole as beat 4 ends', () => {
    let blue = 1;
    for (let b = 1; b <= 4; b += STEP) {
      const read = at(b)!;
      expect(read.blue).toBeLessThanOrEqual(blue + 1e-12);
      expect(read.blue + read.sky).toBeCloseTo(1, 12);
      blue = read.blue;
    }
    expect(at(4)).toMatchObject({ blue: 0, sky: 1, sculpture: 1 });
    expect(at(2)!.sculpture).toBe(0);
    expect(at(3)!.sculpture).toBeCloseTo(0.5, 12);
  });
  it('the weather starts on beat 5 and not a frame before; the bow launches on beat 7', () => {
    expect(at(4 - STEP)!.weather).toBe(false);
    expect(at(4)).toMatchObject({ weather: true, weatherAtBeats: 4, bowLaunchAtBeats: 6 });
  });
  it('the interface arrives from beat 5 a quarter beat apart: condition, readings, hours, week, the tab pill last', () => {
    expect(Object.keys(at(5)!.parts)).toEqual(['condition', 'readings', 'hours', 'week', 'tab-pill']);
    for (let b = 0; b < 8; b += STEP) {
      const shares = Object.values(at(b)!.parts);
      for (let n = 1; n < shares.length; n += 1) expect(shares[n]).toBeLessThanOrEqual(shares[n - 1]);
      if (b <= 4) expect(shares.every((share) => share === 0)).toBe(true);
    }
    const starts = motion.ARRIVAL_ORDER.map((name) => { let b = 0; while (at(b)!.parts[name] === 0) b += STEP / 4; return b - STEP / 4; });
    expect(starts).toEqual([4, 4.25, 4.5, 4.75, 5]);
    expect(Object.values(at(8 - STEP / 4)!.parts).every((share) => share > 0.98)).toBe(true);
  });
  it('the screen has arrived when the 8 beats have passed', () => {
    expect(at(8 - STEP)).not.toBeNull();
    expect(at(8)).toBeNull();
    expect(at(40)).toBeNull();
  });
});

describe('first-open: the opening never waits for data (SCREENS section 5 and after R47)', () => {
  it('with no data: no numbers, nothing said for 4 beats, then the words; the cloud stays a cloud and the state holds', () => {
    for (const b of [0, 1, 3.99]) expect(at(b, null)).toMatchObject({ state: 'first-open', numbers: false, words: false, sculpture: 0, weather: false });
    for (const b of [4, 8, 100]) expect(at(b, null)).toMatchObject({ state: 'first-open', numbers: false, words: true, sculpture: 0, weather: false, blue: 0, sky: 1 });
    expect(Object.values(at(100, null)!.parts).every((share) => share === 0)).toBe(true);
  });
  it('data that comes late: the cloud turns over 2 beats from that beat, and the rest keeps its written distance', () => {
    expect(at(9.99, 10)).toMatchObject({ state: 'first-open', sculpture: 0 });
    expect(at(10, 10)).toMatchObject({ state: 'opening', numbers: true, words: false, sculpture: 0, lengthBeats: 16, weatherAtBeats: 12, bowLaunchAtBeats: 14 });
    expect(at(11, 10)!.sculpture).toBeCloseTo(0.5, 12);
    expect(at(12, 10)).toMatchObject({ sculpture: 1, weather: true });
    expect(at(16, 10)).toBeNull();
  });
  it('data inside the first two beats changes nothing of the written opening', () => {
    for (let b = 0; b < 8; b += STEP) {
      const { numbers: _a, state: _b, words: _c, ...late } = at(b, 1.5) ?? ({} as motion.OpeningRead);
      const { numbers: _d, state: _e, words: _f, ...onTime } = at(b, 0)!;
      if (b >= 1.5) expect(late).toEqual(onTime);
    }
  });
});

describe('the opening on later launches (2 beats) and under reduced motion (a fade of 1 beat)', () => {
  it('later: beat 1 the sky and the sculpture, beat 2 the weather and the interface', () => {
    expect(at(0, 0, 'later')).toMatchObject({ blue: 1, sculpture: 0, weather: false, lengthBeats: 2 });
    expect(at(1, 0, 'later')).toMatchObject({ blue: 0, sculpture: 1, weather: true, bowLaunchAtBeats: 1 });
    expect(at(1.5, 0, 'later')!.parts).toEqual({ condition: 0.5, readings: 0.5, hours: 0.5, week: 0.5, 'tab-pill': 0.5 });
    expect(at(2, 0, 'later')).toBeNull();
  });
  it('reduced: one straight fade from the blue over 1 beat, everything whole under it, and no travel', () => {
    expect(at(0, 0, 'first', true)).toMatchObject({ blue: 1, lengthBeats: 1 });
    expect(at(0.5, 0, 'first', true)).toMatchObject({ blue: 0.5, weather: true, numbers: true });
    expect(at(1, 0, 'first', true)).toBeNull();
    expect(at(5, null, 'first', true)).toMatchObject({ state: 'first-open', blue: 0, words: true, sculpture: 0 });
  });
});

describe('what the opening does to a staged frame', () => {
  const object = (id: string, values: Record<string, number> = {}) => ({ id, part: id, values } as unknown as motion.MovedObject);
  const staged = [object('world.sky'), object('world.water'), object('world.rain', { born: 1, phase: 0.3 }), object('hero'), object('now.plates')];
  it('before the turn: the sky and the water stand, nothing is born, the sculpture and the screen things are not there', () => {
    const out = motion.openingObjects(staged, at(1.5)!);
    expect(out.map((one) => one.id)).toEqual(['world.sky', 'world.water', 'world.rain']);
    expect(out[2].values).toEqual({ born: 0, phase: 0.3 });
    expect(out[0]).toBe(staged[0]);
  });
  it('in the turn they arrive by form; from beat 5 the frame is the staging itself, object for object', () => {
    const mid = motion.openingObjects(staged, at(3)!);
    expect(mid.find((one) => one.id === 'hero')!.arrival).toMatchObject({ way: 'form', share: 0.5, vapour: 1, glass: 0 });
    expect(mid.find((one) => one.id === 'world.rain')!.values.born).toBe(0);
    expect(motion.openingObjects(staged, at(4)!)).toEqual(staged);
  });
});

describe('the camera answers the pointer (12.10)', () => {
  const camera = loadConfig().camera as { answer: { sideMm: number; heightMm: number }; breathe: { sideMm: number; heightMm: number }; maxDriftPx: number };
  it('the answer for the frame\'s edges is camera.answer either way, and it is there after 2 beats by settle', () => {
    expect(motion.answerFor({ across: 1, down: -1 })).toEqual({ sideMm: camera.answer.sideMm, heightMm: camera.answer.heightMm });
    const rest = { sideMm: 0, heightMm: 0 };
    let last = 0;
    for (let b = 0; b <= 2; b += STEP) {
      const now = motion.answering(rest, { across: 1, down: 0 }, b).sideMm;
      expect(now).toBeGreaterThanOrEqual(last);
      last = now;
    }
    expect(last).toBeCloseTo(camera.answer.sideMm, 9);
    expect(motion.answering(rest, { across: 1, down: 1 }, 2, true)).toEqual(rest);
  });
  it('the bound: breathing and answering together never move the sculpture more than camera.maxDriftPx', () => {
    const drift = motion.cameraDrift({ sideMm: camera.breathe.sideMm, heightMm: camera.breathe.heightMm }, motion.answerFor({ across: 1, down: -1 }));
    for (const focalPx of [800, 2000, 6000]) for (const distance of [0.6, 1.2, 3]) {
      const view = { position: [0, 0.3, distance] as const, focalPx };
      const held = motion.driftBounded(drift, view, camera.maxDriftPx);
      const px = (Math.hypot(held.sideMm, held.heightMm) / 1000) * (focalPx / distance);
      expect(px).toBeLessThanOrEqual(camera.maxDriftPx + 1e-9);
      expect(held.sideMm * drift.heightMm).toBeCloseTo(held.heightMm * drift.sideMm, 12);
    }
  });
});
