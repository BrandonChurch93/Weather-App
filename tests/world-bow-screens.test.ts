import { describe, expect, it } from 'vitest';
import * as motion from '../src/motion';
import { BOW_DARK, BOW_WHOLE, BOW_FRAG, bowRun, type BowRun } from '../src/world/light/bow';

// The bow on a screen change into Now and out of it (fault 168; kit/spec/MOTION.md 9.4, the ruling after 9.7, and
// the event's own test in section 11). The kind is `rainbow` at both ends, yet the screen the move comes from, or
// goes to, holds no bow: into Now the bow is brought by `bow.shoot` and in no other way, out of Now it thins from
// its end back to the cloud over the move's first 2 beats. What the events and the bow's numbers say on every
// frame is held here, with no drawn frame: the frames are drawn by the look (out/looks/world, RECIPE part 12).
const FRAME = 1 / 60 / motion.liveSecondsOfBars(1); // bars in one frame at 60 a second
const START = 3;
const screens = (from: string, to: string, more: Partial<motion.EventMove> = {}): motion.EventMove => {
  const spec = motion.screenMove(from, to);
  return { startBars: START, endBars: START + motion.barsOfBeats(spec.lengthBeats), spec, fromKind: 'rainbow', toKind: 'rainbow', reduced: false, ...more };
};
const events = (bars: number, move: motion.EventMove, reducedMotion = false) => motion.eventsOfFrame({ seed: 1, kind: 'rainbow', motionBars: bars, moves: [move], cues: null, reducedMotion });
// As the pipeline reads it: with `rainbow` at both ends the kind is not arriving, so only the event can hold the bow dark.
const shown = (bars: number, move: motion.EventMove, reducedMotion = false): BowRun => bowRun(events(bars, move, reducedMotion), false);
const OTHERS = ['map', 'tonight', 'week', 'wind', 'places'];

describe('a screen change into Now brings the bow by bow.shoot (MOTION section 11, run through the move)', () => {
  for (const from of OTHERS) {
    it(`from ${from}: no bow before the launch beat, the launch 2 beats before the end, the lit length only grows, at rest as the move ends`, () => {
      const move = screens(from, 'now');
      expect(move.spec.lengthBeats).toBeGreaterThanOrEqual(4);
      const launch = move.endBars - motion.barsOfBeats(2);
      // Nothing of the bow is lit on any frame from the move's start to the launch.
      for (let bars = move.startBars; bars < launch - FRAME / 2; bars += FRAME) expect(shown(bars, move)).toEqual(BOW_DARK);
      // On the launch beat a head and nothing lit behind it yet.
      expect(shown(launch, move)).toEqual({ lit: 0, head: 1, bright: 1 });
      let lit = 0;
      for (let bars = launch; bars < move.endBars - FRAME / 2; bars += FRAME) {
        const run = shown(bars, move);
        expect(run.lit).toBeGreaterThanOrEqual(lit);
        expect(run.lit).toBeLessThanOrEqual(1);
        lit = run.lit;
      }
      // The head reaches the end within one frame of the beat after the launch, and the bow is whole from the landing on.
      expect(shown(launch + motion.barsOfBeats(1) - FRAME, move).lit).toBeGreaterThan(0.99);
      for (let bars = launch + motion.barsOfBeats(1); bars < move.endBars + 1; bars += FRAME) expect(shown(bars, move).lit).toBe(1);
      // Back at its resting brightness within one frame of 2 beats after the launch: as the move ends.
      expect(shown(move.endBars - FRAME, move).bright).toBeLessThan(1.001);
      expect(shown(move.endBars, move)).toEqual(BOW_WHOLE);
      expect(shown(move.endBars + FRAME, move)).toEqual(BOW_WHOLE);
    });
  }

  it('the event waits from the move\'s start and is the move\'s own', () => {
    const move = screens('map', 'now');
    expect(events(move.startBars, move).filter((one) => one.name === 'bow.shoot')).toMatchObject([{ share: 0, waiting: true, by: 'move', on: 'rainbow' }]);
    expect(events(move.startBars - FRAME, move).some((one) => one.name === 'bow.shoot')).toBe(false);
    expect(events(move.endBars, move).some((one) => one.name === 'bow.shoot')).toBe(false);
  });

  it('reduced motion: no bow through the move\'s fade, then the bow fades up whole over 2 beats where it stands', () => {
    const fade = motion.reducedMove(motion.screenMove('map', 'now'));
    const move: motion.EventMove = { startBars: START, endBars: START + motion.barsOfBeats(fade.lengthBeats), spec: fade, fromKind: 'rainbow', toKind: 'rainbow', reduced: true };
    for (let bars = move.startBars; bars < move.endBars - FRAME / 2; bars += FRAME) expect(shown(bars, move, true)).toEqual(BOW_DARK);
    let bright = -1;
    for (let bars = move.endBars; bars < move.endBars + motion.barsOfBeats(2) - FRAME / 2; bars += FRAME) {
      const run = shown(bars, move, true);
      expect(run.lit).toBe(1);
      expect(run.head).toBe(0);
      expect(run.bright).toBeGreaterThan(bright);
      bright = run.bright;
    }
    expect(shown(move.endBars + motion.barsOfBeats(2), move, true)).toEqual(BOW_WHOLE);
  });
});

describe('a screen change out of Now thins the bow from its end back to the cloud over its first 2 beats', () => {
  for (const to of OTHERS) {
    it(`to ${to}: whole on the first frame, the lit length only shrinks, no head, no bow from 2 beats to the move's end`, () => {
      const move = screens('now', to);
      const gone = move.startBars + motion.barsOfBeats(2);
      expect(shown(move.startBars - FRAME, move)).toEqual(BOW_WHOLE);
      expect(shown(move.startBars, move)).toEqual(BOW_WHOLE); // no step on the move's first frame
      let lit = 1;
      for (let bars = move.startBars + FRAME; bars < gone - FRAME / 2; bars += FRAME) {
        const run = shown(bars, move);
        expect(run.lit).toBeLessThan(lit);
        expect(run.lit).toBeGreaterThan(0);
        expect(run.head).toBe(0);
        expect(run.bright).toBe(1);
        lit = run.lit;
      }
      // It comes to nothing with no step seen: under a fiftieth of its length is left on the last frame of the 2 beats.
      expect(lit).toBeLessThan(0.02);
      for (let bars = gone; bars < move.endBars - FRAME / 2; bars += FRAME) expect(shown(bars, move)).toEqual(BOW_DARK);
    });
  }

  it('it leaves as it came: the lit length is the run\'s own, turned round in time', () => {
    const out = screens('now', 'map'), back = screens('map', 'now');
    const launch = back.endBars - motion.barsOfBeats(2);
    // The run takes 1 beat of the shoot's 2; the thinning takes the 2 beats. The same curve, by the share of its way.
    for (const share of [0.1, 0.25, 0.5, 0.75, 0.9]) {
      const leaving = shown(out.startBars + motion.barsOfBeats(2) * share, out).lit;
      const coming = shown(launch + motion.barsOfBeats(1) * (1 - share), back).lit;
      expect(leaving).toBeCloseTo(coming, 9);
    }
  });

  it('only a screen change that leaves Now, and only where the bow stood', () => {
    const quiet = (move: motion.EventMove) => { for (let bars = move.startBars - 0.25; bars < move.endBars + 0.25; bars += FRAME) expect(motion.bowShootAt(move, bars)).toBeNull(); };
    quiet(screens('now', 'map', { fromKind: 'rain', toKind: 'rain' })); // no bow stood
    quiet(screens('map', 'now', { fromKind: 'rain', toKind: 'rain' })); // none comes
    quiet(screens('map', 'storm')); // neither end is Now
    quiet({ ...screens('now', 'map'), spec: motion.screenMove('now', 'search') }); // Search lies over Now: the bow stays
    quiet({ ...screens('now', 'map'), spec: motion.MOVES['kind-to-kind'] }); // a kind move with the rainbow at both ends: the bow stays
    // Search under reduced motion, opened and closed: the fade keeps the sheet's two names, and the bow stays.
    quiet({ ...screens('now', 'map'), spec: motion.reducedMove(motion.screenMove('now', 'search')), reduced: true });
    quiet({ ...screens('now', 'map'), spec: motion.reducedMove(motion.screenMove('search', 'now')), reduced: true });
    quiet({ ...screens('now', 'map'), spec: motion.screenMove('search', 'now') });
    quiet({ ...screens('now', 'map'), spec: motion.MOVES['screen-to-screen'] }); // the table's bare row names no screen
  });
});

describe('a bow that thins keeps its colours to its end', () => {
  it('the band opens from white-gold into its colours only behind a head', () => {
    expect(BOW_FRAG).toContain('float open = lit < 1.0 && uBowState.z > 0.0 ? smoothstep(0.0, 0.25, lit - u) : 1.0;');
    expect(BOW_FRAG.split('float open =').length - 1).toBe(1);
  });
});
