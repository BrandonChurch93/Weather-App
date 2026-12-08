// The two ends of a cross-over of the sky (`WorldFrame.skyEnds`; the lead's ruling of Dec 8, 2026, 9:12 AM MT): an ADDED field
// that the sky's drawer alone reads. No value the frame carries changes by it: the switch (`SKY_CROSSES_OVER`) stays off, the
// frame's own instant, place, heading and air glide as they did, and `skyFrom` stays null. The keeper's one writer of the field
// is `moverSkyEnds` (src/motion/mover.ts); the runtime stages what it names (src/capture/drawn.ts, `skyEndsNow`).
//
// Held here: it is null on every frame of every move that is not one of `SKY_CROSS_MOVES` (each move of the table by its name,
// and each walked through the real choice of a move between two addresses), null at rest and under a reduced fade; and in a
// move of those two names it is the two states whole with the leaving share and the move's start.
import { describe, expect, it } from 'vitest';
import { parseAddress, type Address } from '../src/app/address';
import { loadConfig, type Layout } from '../src/core/config';
import * as motion from '../src/motion';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { ROOT } from './helpers';

const config = loadConfig();
/** The bar the moves start on. */
const START_BARS = 3;
/** The film's frames to a beat: every frame of a move is walked, from a beat before it to two beats past its end. */
const FRAMES_A_BEAT = config.film.fps * config.motion.liveBeatSeconds;
const address = (path: string): Address => parseAddress(`${path}${path.includes('?') ? '&' : '?'}mode=capture`, config);
const shown = (path: string, layout: Layout = 'desktop'): motion.Shown => ({ address: address(path), layout });
/** Every frame's motion time from a beat before the move to two beats past the longest end read here. */
const framesOf = (lengthBeats: number): number[] => {
  const bars: number[] = [];
  for (let frame = -FRAMES_A_BEAT; frame <= (lengthBeats + 2) * FRAMES_A_BEAT; frame += 1) bars.push(START_BARS + motion.barsOfBeats(frame / FRAMES_A_BEAT));
  return bars;
};
const moverWith = (move: motion.MoveSpec, from: motion.Shown, to: motion.Shown): motion.Mover => ({ shown: from, legs: [{ from, to, move, startedAtBars: START_BARS, film: true }], queued: null, reducedMotion: false });

describe('the two ends of a cross-over of the sky (WorldFrame.skyEnds)', () => {
  const CROSS = motion.motionSettings.SKY_CROSS_MOVES;

  it('the moves that cross are the two the kit names, and the switch stays off', () => {
    expect([...CROSS].sort()).toEqual(['kind-to-kind', 'place-to-place']);
    expect(motion.motionSettings.SKY_CROSSES_OVER).toBe(false);
  });

  it('null on every frame of every move of the table that is not one of the two, whatever states it runs between', () => {
    const others = Object.keys(motion.MOVES).filter((name) => !CROSS.includes(name));
    expect(others.length).toBe(Object.keys(motion.MOVES).length - 2);
    expect(others.length).toBeGreaterThan(10);
    // The two states are a kind apart and a place apart, so nothing but the move's name can keep the field null.
    const from = shown('/now?kind=rainbow&place=denver-co'), to = shown('/now?kind=thunderstorm&place=nampa-id');
    let frames = 0;
    for (const name of others) {
      const move = motion.MOVES[name as keyof typeof motion.MOVES];
      for (const bars of framesOf(move.lengthBeats)) {
        expect(motion.moverSkyEnds(moverWith(move, from, to), bars), `${name} at ${bars}`).toBeNull();
        frames += 1;
      }
    }
    expect(frames).toBeGreaterThan(others.length * 3 * FRAMES_A_BEAT);
  });

  it('null on every frame of the moves the app itself chooses between two addresses that are not a kind or a place apart', () => {
    const pairs: [string, motion.Shown, motion.Shown][] = [
      ['screen-to-screen', shown('/now'), shown('/map')],
      ['screen-to-screen', shown('/now?kind=snow'), shown('/tonight?kind=snow')],
      ['hour-to-hour', shown('/now?time=06:00'), shown('/now?time=18:00')],
      ['size-to-size', shown('/now', 'desktop'), shown('/now', 'iphone')],
    ];
    for (const [name, from, to] of pairs) {
      const mover = motion.moverOfMove(from, to, START_BARS);
      const move = motion.moveNow(mover, START_BARS + motion.barsOfBeats(0.5))?.move;
      expect(CROSS.includes(move!.name), `${name}: ${move?.name}`).toBe(false);
      for (const bars of framesOf(move!.lengthBeats)) expect(motion.moverSkyEnds(mover, bars), `${name} at ${bars}`).toBeNull();
    }
  });

  it('null under a reduced fade, in a change of kind and of place alike, and null at rest', () => {
    for (const [from, to] of [[shown('/now?kind=rainbow'), shown('/now?kind=thunderstorm')], [shown('/now?place=denver-co'), shown('/now?place=nampa-id')]]) {
      const reduced = motion.moverOfMove(from!, to!, START_BARS, { reducedMotion: true });
      expect(motion.moveNow(reduced, START_BARS + motion.barsOfBeats(0.5))?.move.name).toBe('reduced-fade');
      for (const bars of framesOf(4)) expect(motion.moverSkyEnds(reduced, bars)).toBeNull();
      for (const bars of framesOf(4)) expect(motion.moverSkyEnds(motion.moverAt(from!, false), bars)).toBeNull();
    }
  });

  it('in a change of kind and of place: the two states whole on every frame of the running move, the leaving share 1 on the first frame and never up, the move\'s start; null before it and at its end', () => {
    for (const [name, from, to] of [['kind-to-kind', shown('/now?kind=rainbow'), shown('/now?kind=thunderstorm')], ['place-to-place', shown('/now?place=denver-co'), shown('/now?place=nampa-id')]] as const) {
      const mover = motion.moverOfMove(from, to, START_BARS);
      const move = motion.moveNow(mover, START_BARS + motion.barsOfBeats(0.5))!.move;
      expect(move.name).toBe(name);
      const end = motion.moveEndBars(move, START_BARS);
      let last = 1, inside = 0;
      for (const bars of framesOf(move.lengthBeats)) {
        const ends = motion.moverSkyEnds(mover, bars);
        if (bars < START_BARS || bars >= end) { expect(ends, `${name} at ${bars}`).toBeNull(); continue; }
        expect(ends!.from).toBe(from);
        expect(ends!.to).toBe(to);
        expect(ends!.startBars).toBe(START_BARS);
        expect(ends!.share).toBeLessThanOrEqual(last);
        expect(ends!.share).toBeGreaterThanOrEqual(0);
        if (bars === START_BARS) expect(ends!.share).toBe(1);
        last = ends!.share;
        inside += 1;
      }
      expect(inside).toBe(move.lengthBeats * FRAMES_A_BEAT);
      expect(last).toBeLessThan(0.001);
      // The leaving sky of the switch is its own word and is not moved by this one: off, it stays null on the same frames.
      for (const bars of framesOf(move.lengthBeats)) expect(motion.moverSkyFrom(mover, bars)).toBeNull();
      expect(motion.moverSkyFrom(mover, START_BARS, true)).toEqual({ from, share: 1 });
    }
  });

  it('the runtime has one writer of the field and stages what the keeper names; nothing of the stage reads it', () => {
    const read = (path: string): string => readFileSync(join(ROOT, path), 'utf8');
    const runtime = read('src/capture/drawn.ts');
    expect(runtime.split('skyEnds:').length - 1).toBe(1);
    expect(runtime).toContain('skyEnds: skyEndsNow()');
    expect(runtime).toContain('const sky = moverSkyEnds(mover, motionBars);\n    if (sky === null) return null;');
    for (const file of ['src/scenes/index.ts', 'src/scenes/contract.ts', 'src/motion/stageMove.ts']) expect(read(file), file).not.toContain('skyEnds');
  });
});
