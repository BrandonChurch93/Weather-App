// The Map's own event line (kit/spec/MOTION.md, 8.2 The map's parts, Edge of night): city-light specks on the dark
// side take turns to brighten, `twinkle`, 8 per schedule across the map; reduced motion: no `twinkle`. The line
// stands in a table of screens beside the kinds' table, and no kind's schedule moves by it.
import { describe, expect, it } from 'vitest';
import config from '../config/showcase.json';
import * as motion from '../src/motion';

const SEED = config.seed;
const SCHEDULE = 8;
const BEATS = SCHEDULE * 4;
const FRAME = 1 / 64;
const SEEDS = [SEED, ...Array.from({ length: 200 }, (_, n) => n * 7919 + 1)];
const kinds = Object.keys(config.kinds);
const on = (from: number, to: number) => (((to - from) % BEATS) + BEATS) % BEATS;
const at = (bars: number, more: Partial<motion.EventsInput> = {}) => motion.eventsOfFrame({ seed: SEED, kind: 'partly_cloudy', motionBars: bars, moves: [], cues: null, reducedMotion: false, ...more });

describe("the Map's `twinkle` (8.2)", () => {
  it('the screens stand in a table of their own: the kinds table holds the 25 kinds and no screen', () => {
    expect(Object.keys(motion.SCREEN_EVENT_LINES)).toEqual(['map', 'storm']);
    expect(Object.keys(motion.KIND_EVENT_LINES).sort()).toEqual([...kinds].sort());
    expect(motion.SCREEN_EVENT_LINES.map.map((line) => [line.name, line.timesPerSchedule])).toEqual([['twinkle', 8]]);
  });
  it('8 per schedule on every seed, each start on a whole beat, never two in one beat', () => {
    for (const seed of SEEDS) {
      const twinkles = motion.eventSchedule(seed, 'screen:map', motion.screenLinesFor('map', false));
      expect(twinkles.map((one) => one.name), `${seed}`).toEqual(Array.from({ length: 8 }, () => 'twinkle'));
      for (const one of twinkles) expect(Number.isInteger(one.startBeat)).toBe(true);
      twinkles.forEach((a, i) => twinkles.forEach((b, j) => { if (i !== j) expect(Math.min(on(a.startBeat, b.startBeat), on(b.startBeat, a.startBeat)), `${seed}`).toBeGreaterThanOrEqual(motion.motionSettings.TWINKLE_APART_BEATS); }));
    }
    expect(motion.screenLinesFor('map', true)).toEqual([]);
    expect(motion.screenLinesFor('now', false)).toEqual([]);
    expect(motion.screenLinesFor(null, false)).toEqual([]);
  });
  it("no kind's schedule changes by it: a kind's lines are the kinds table's own with a screen in view or none, and a frame's events of the kind are the same list", () => {
    for (const kind of kinds) {
      expect(motion.linesFor(kind, false)).toBe(motion.KIND_EVENT_LINES[kind]);
      for (const reduced of [false, true]) for (let b = 0; b < SCHEDULE; b += 1 / 8) {
        const plain = at(b, { kind, reducedMotion: reduced }), map = at(b, { kind, reducedMotion: reduced, screen: 'map' });
        expect(at(b, { kind, reducedMotion: reduced, screen: null })).toEqual(plain);
        // The kind's own come first and are the same, start for start; what follows is the screen's.
        expect(map.slice(0, plain.length), `${kind} ${b} ${reduced}`).toEqual(plain);
        expect(map.slice(plain.length).every((one) => one.name === 'twinkle' && !reduced), `${kind} ${b} ${reduced}`).toBe(true);
      }
    }
  });
  it('as the runtime gives it: on the Map a frame holds the twinkles, each for the kind in view, 8 starts a schedule and no beat with two; with no screen of its own none; reduced none; a move holds them off', () => {
    const found = new Set<number>();
    for (let b = 0; b < SCHEDULE; b += FRAME) {
      const plain = at(b), map = at(b, { screen: 'map' });
      const twinkles = map.slice(plain.length);
      for (const one of twinkles) { expect(one.on).toBe('partly_cloudy'); expect(one.by).toBe('schedule'); found.add(Math.round(motion.beatsOfBars(one.startBars))); }
      expect(at(b, { screen: 'map', reducedMotion: true })).toEqual(at(b, { reducedMotion: true }));
      expect(at(b, { screen: 'now' })).toEqual(plain);
    }
    expect(found.size).toBe(8);
    const starts = [...found].sort((a, b) => a - b);
    starts.forEach((beat, i) => { if (i > 0) expect(beat - starts[i - 1]!).toBeGreaterThanOrEqual(motion.motionSettings.TWINKLE_APART_BEATS); });
    // Inside a move nothing of a schedule starts (9.2): the screen's line is held off as the kind's are.
    const move: motion.EventMove = { startBars: 0, endBars: SCHEDULE, spec: motion.openingMove('first'), fromKind: null, toKind: 'partly_cloudy', reduced: false, heldFromBars: motion.FROM_BEFORE };
    for (let b = 0; b < SCHEDULE; b += 1 / 8) expect(at(b, { screen: 'map', moves: [move] }).filter((one) => one.by === 'schedule')).toEqual([]);
  });
});
