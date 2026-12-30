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

  it('no pane changes size before the Map: every change of screen in bars 1 to 22 is a cut; the size steps left are each as long as the beats between their cues', () => {
    // RESTATED Dec 18, 2026 (the film seat, by the lead's word of 2:20 AM, D3470, for the lab; look only, not passed): was "the widening is two
    // size steps", `sizes:phone` (iPhone to iPad) and `sizes:ipad` (iPad to desktop). The product-first order has no
    // widening: Now is held at one size from 9.1 to the cut on 17.1, and no move of any kind is made before the Map's hours.
    for (let frame = 0; frame < timeline.cueFrame('tour:play'); frame += 1) expect(moves.moveAt(frame), `frame ${frame}`).toBeNull();
    expect(shots.shotState(timeline.cueFrame('sizes:phone')).address).toBe(shots.shotState(timeline.cueFrame('opens:arrive')).address);
    expect(shots.shotState(timeline.cueFrame('sizes:desktop') - 1).address).toBe(shots.shotState(timeline.cueFrame('opens:arrive')).address);
    // The rule the two steps were held to is held on the three size steps the film still makes.
    const first = moves.moveAt(timeline.cueFrame('closeups:desktop') + 10);
    expect(first).toMatchObject({ what: 'size', cue: 'closeups:desktop', from: '/now?kind=rainbow&size=desktop', to: '/now?kind=rainbow&size=ipad' });
    const second = moves.moveAt(timeline.cueFrame('closeups:ipad'));
    expect(second).toMatchObject({ what: 'size', cue: 'closeups:ipad', from: '/now?kind=rainbow&size=ipad', to: '/now?kind=rainbow&size=iphone' });
    const third = moves.moveAt(timeline.cueFrame('return:hand') + 10);
    expect(third).toMatchObject({ what: 'size', cue: 'return:hand', from: '/now?kind=rainbow&size=iphone', to: '/now?kind=rainbow&size=desktop' });
    for (const move of [first, second, third]) {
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
    // RESTATED Dec 18, 2026 (the film seat, by the lead's word of 2:20 AM, D3470, for the lab; look only, not passed): was `tour:night` first, a
    // cue the product-first order does not have. Every cut of bars 1 to 24 is asked now.
    for (const id of ['street:rain', 'home:phone', 'home:glint', 'opens:arrive', 'sizes:desktop', 'tour:sun', 'tour:moon', 'tour:map', 'desk:dark', 'closeups:sunny', 'closeups:hurricane']) {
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
