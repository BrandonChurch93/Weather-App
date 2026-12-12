// The moves the film hands the app: two addresses, the bar the move starts on,
// and for a size step the beats to the next cue. Read from the cut list.
import { readFileSync } from 'node:fs';
import { beforeAll, describe, expect, it } from 'vitest';

const g = globalThis as Record<string, unknown>;
g.__FILM_BLOCK__ = JSON.parse(readFileSync('config/showcase.json', 'utf8')).film;
g.__FILM_RECORDED__ = ['20261205T0639Z'];

let moves: typeof import('../src/film/moves');
let timeline: typeof import('../src/film/timeline');
let shots: typeof import('../src/film/shots');
let common: typeof import('../src/film/shots/common');
beforeAll(async () => {
  moves = await import('../src/film/moves');
  timeline = await import('../src/film/timeline');
  shots = await import('../src/film/shots');
  common = await import('../src/film/shots/common');
});

describe('film-moves', () => {
  it('gives every frame of the body a move or null, the same when asked twice', () => {
    for (let frame = 0; frame < timeline.FILM_FRAMES; frame += 7) {
      const a = moves.moveAt(frame);
      expect(moves.moveAt(frame)).toEqual(a);
      if (a) {
        expect(a.from).not.toBe(a.to);
        expect(a.startedAtFrame).toBeLessThanOrEqual(frame);
        expect(a.startedAtBars).toBeCloseTo(moves.motionBars(a.startedAtFrame), 9);
      }
    }
  });

  it('counts motion bars from 0, upward, through the ring-out', () => {
    expect(moves.motionBars(0)).toBe(0);
    let last = -1;
    for (let frame = 0; frame < timeline.FILM_FRAMES; frame += 1) {
      const bars = moves.motionBars(frame);
      expect(bars).toBeGreaterThan(last);
      last = bars;
    }
    expect(moves.motionBars(timeline.cueFrame('return:hold'))).toBe(timeline.CUTLIST.totals.bars);
  });

  it('the widening is two size steps, each as long as the beats between its cues', () => {
    const first = moves.moveAt(timeline.cueFrame('sizes:phone') + 10);
    expect(first).toMatchObject({ what: 'size', cue: 'sizes:phone', from: '/now?size=iphone', to: '/now?size=ipad' });
    const second = moves.moveAt(timeline.cueFrame('sizes:ipad'));
    expect(second).toMatchObject({ what: 'size', cue: 'sizes:ipad', from: '/now?size=ipad', to: '/now?size=desktop' });
    for (const move of [first, second]) {
      expect(move?.lengthBeats).toBe(Math.max(2, move?.beatsToNextCue ?? 0));
      expect(move?.lengthBeats).toBeGreaterThanOrEqual(2);
    }
  });

  it('a kind change on the desk is a move that starts on its cue', () => {
    const move = moves.moveAt(timeline.cueFrame('desk:gather') + 30);
    expect(move).toMatchObject({ what: 'address', cue: 'desk:gather', startedAtFrame: timeline.cueFrame('desk:gather'), lengthBeats: null });
    expect(move?.from).toContain('kind=northern_lights');
    expect(move?.to).toContain('kind=thunderstorm');
  });

  it('a cut is no move', () => {
    for (const id of ['tour:night', 'tour:map', 'desk:dark', 'closeups:sunny', 'closeups:hurricane']) {
      expect(timeline.cue(id).cut).toBe(true);
      expect(moves.moveAt(timeline.cueFrame(id) + 5)).toBeNull();
    }
    expect(moves.moveAt(0)).toBeNull();
  });
  it('every step of the Map\'s hours is a move of its own, one beat long, from the step before, and the moves follow one another', () => {
    const play = timeline.cueFrame('tour:play');
    const end = timeline.shotAt(play).to_frame;
    expect(moves.moveAt(play - 1)).toBeNull();
    const starts: number[] = [];
    for (let frame = play; frame < end; frame += 1) {
      const move = moves.moveAt(frame)!;
      expect(move).not.toBeNull();
      expect(move.lengthBeats).toBe(moves.STEP_BEATS);
      expect(move.what).toBe('address');
      const stepOf = (address: string) => Number(new URL(address, 'http://x').searchParams.get('step') ?? 0);
      expect(stepOf(move.to) - stepOf(move.from)).toBe(1);
      expect(move.to).toBe(shots.shotState(frame).address);
      if (starts[starts.length - 1] !== move.startedAtFrame) starts.push(move.startedAtFrame);
      // The move has not ended by more than a frame before the next one starts: no hold between two steps.
      expect(moves.motionBars(frame)).toBeLessThan(moves.moveEndBars(move)! + 1 / 100);
    }
    expect(starts.length).toBe(6);
    expect(starts[0]).toBe(play);
    for (let k = 1; k < starts.length; k += 1) expect(Math.abs(starts[k]! - starts[k - 1]! - common.BEAT_FRAMES)).toBeLessThan(1);
  });
});
