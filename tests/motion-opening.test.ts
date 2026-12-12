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
    // Restated by STAGE (D578): the fall also says its births began 0 beats ago, so its drawer holds nothing in the air (it was { born: 0, phase: 0.3 }).
    expect(out[2].values).toEqual({ born: 0, phase: 0.3, bornStartedBeats: 0 });
    expect(out[0]).toBe(staged[0]);
  });
  it('in the turn they arrive by form; from beat 5 the frame is the staging itself, object for object', () => {
    const mid = motion.openingObjects(staged, at(3)!);
    expect(mid.find((one) => one.id === 'hero')!.arrival).toMatchObject({ way: 'form', share: 0.5, vapour: 1, glass: 0 });
    expect(mid.find((one) => one.id === 'world.rain')!.values.born).toBe(0);
    // Restated by STAGE (D578): from beat 5 every object is the staging's own but the fall, which carries the beats since its births began (it was `toEqual(staged)`).
    const after = motion.openingObjects(staged, at(4.5)!);
    expect(after.filter((one) => one.id !== 'world.rain')).toEqual(staged.filter((one) => one.id !== 'world.rain'));
    expect(after.find((one) => one.id === 'world.rain')!.values).toEqual({ born: 1, phase: 0.3, bornStartedBeats: 0.5 });
  });
});

describe('the opening\'s glass cloud as a staged object (9.3; SCREENS R47 and first-open)', () => {
  const pose = (x: number) => ({ position: [x, 1, 0], rotation: [0, 0, 0], scale: [1, 1, 1] });
  const object = (id: string, part: string, x = 0, box = [1, 1, 1]) => ({ id, part, unit: 'u', at: pose(x), box, values: { phase: 0 } } as unknown as motion.MovedObject);
  const sky = object('world.sky', 'sky');
  const cloud = object('opening.cloud', 'glass', -2, [2, 1, 1]);
  const ids = (list: readonly motion.MovedObject[]) => list.map((one) => one.id);
  describe('where the kind\'s sculpture is the cloud, the glass stays', () => {
    const staged = [sky, object('now.sculpture', 'glass', 2, [4, 2, 1]), object('now.plates', 'plate')];
    const opening = { cloud, becomes: 'now.sculpture' };
    it('before the turn the cloud stands whole and alone; with no data it stays a cloud for as long as that lasts', () => {
      for (const read of [at(0)!, at(1)!, at(2)!, at(40, null)!]) {
        const out = motion.openingObjects(staged, read, opening);
        expect(ids(out)).toEqual(['world.sky', 'opening.cloud']);
        expect(out[1]).toBe(cloud);
      }
    });
    it('through the turn one glass goes from the cloud\'s place and box to its own, with no arrival, and no second cloud is staged', () => {
      let last = -2;
      for (let b = 2 + STEP; b < 4; b += STEP) {
        const out = motion.openingObjects(staged, at(b)!, opening);
        expect(ids(out)).toEqual(['world.sky', 'now.sculpture', 'now.plates']);
        const glass = out[1];
        expect(glass.arrival).toBeUndefined();
        expect(glass.part).toBe('glass');
        expect(glass.at.position[0]).toBeGreaterThanOrEqual(last);
        expect(glass.at.position[0]).toBeLessThanOrEqual(2);
        last = glass.at.position[0];
        expect(out[2].arrival).toMatchObject({ way: 'form' });
      }
      const half = motion.openingObjects(staged, at(3)!, opening)[1];
      expect(half.at.position[0]).toBeCloseTo(0, 9);
      expect(half.box).toEqual([3, 1.5, 1]);
    });
    it('a cloud at the sculpture\'s own place and box moves nothing: every frame of the turn is the sculpture itself', () => {
      const same = { cloud: { ...staged[1], id: 'opening.cloud' }, becomes: 'now.sculpture' };
      for (let b = 2 + STEP; b < 4; b += STEP) expect(motion.openingObjects(staged, at(b)!, same)[1]).toEqual(staged[1]);
    });
    it('after the turn there is no cloud and the frame is the staging', () => {
      expect(motion.openingObjects(staged, at(4)!, opening)).toEqual(staged);
      expect(motion.openingObjects(staged, at(7)!, opening)).toEqual(staged);
    });
    it('reduced motion: nothing travels; the kind\'s own glass stands at its place from the fade\'s first frame', () => {
      const out = motion.openingObjects(staged, at(0.5, 0, 'first', true)!, opening);
      expect(ids(out)).toEqual(['world.sky', 'now.sculpture', 'now.plates']);
      expect(out[1]).toBe(staged[1]);
      expect(ids(motion.openingObjects(staged, at(9, null, 'first', true)!, opening))).toEqual(['world.sky', 'opening.cloud']);
    });
  });
  describe('where the sculpture is another thing, the cloud leaves as it arrives', () => {
    const staged = [sky, object('now.sculpture', 'sun', 2), object('now.plates', 'plate')];
    const opening = { cloud, becomes: null };
    it('no frame between them is empty: the cloud is there by unform for as long as the sculpture is not yet whole', () => {
      for (let b = 0; b < 4; b += STEP) {
        const out = motion.openingObjects(staged, at(b)!, opening);
        expect(ids(out)).toContain('opening.cloud');
        const leaving = out.find((one) => one.id === 'opening.cloud')!;
        if (b <= 2) expect(leaving.arrival).toBeUndefined();
        else {
          const share = (b - 2) / 2;
          const gone = motion.unform(share * 2);
          // Restated by STAGE (D578, OP01 (3)): the glass clouds over to OPENING_LEAVING_GLASS and the whole body thins by its opacity
          // (it was { opacity: 1, vapour: gone.vapour, glass: gone.glass }: at the half the vapour stood alone, a torn rag).
          expect(leaving.arrival).toMatchObject({ way: 'unform', weatherBorn: false, vapour: 1 });
          expect(leaving.arrival!.opacity).toBeCloseTo(gone.vapour, 12);
          expect(leaving.arrival!.glass).toBeCloseTo(motion.motionSettings.OPENING_LEAVING_GLASS + (1 - motion.motionSettings.OPENING_LEAVING_GLASS) * gone.glass, 12);
          expect(leaving.arrival!.glass).toBeGreaterThanOrEqual(motion.motionSettings.OPENING_LEAVING_GLASS);
          expect(leaving.arrival!.share).toBeCloseTo(share, 9);
          expect(leaving.at).toEqual(cloud.at);
          expect(leaving.box).toEqual(cloud.box);
          const come = motion.form(share * 2);
          expect(out.find((one) => one.id === 'now.sculpture')!.arrival).toMatchObject({ way: 'form', vapour: come.vapour, glass: come.glass });
        }
      }
      expect(ids(motion.openingObjects(staged, at(4)!, opening))).toEqual(ids(staged));
    });
    it('a `becomes` that names nothing staged is read as null', () => {
      const out = motion.openingObjects(staged, at(3)!, { cloud, becomes: 'now.gone' });
      expect(ids(out)).toEqual(['world.sky', 'now.sculpture', 'now.plates', 'opening.cloud']);
    });
    it('reduced motion: the cloud fades out as the fade runs, whole glass, and does not travel', () => {
      const out = motion.openingObjects(staged, at(0.25, 0, 'first', true)!, opening);
      expect(out.find((one) => one.id === 'opening.cloud')!.arrival).toEqual({ way: 'unform', share: 0.25, vapour: 1, glass: 1, opacity: 0.75, weatherBorn: false });
    });
  });
  it('with no cloud given the opening is as it was', () => {
    const staged = [sky, object('now.sculpture', 'glass')];
    expect(motion.openingObjects(staged, at(3)!)).toEqual(motion.openingObjects(staged, at(3)!, null));
    expect(ids(motion.openingObjects(staged, at(0)!))).toEqual(['world.sky']);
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
