// The two clocks: live follows one injected clock, capture follows the frame number and nothing else.
import { describe, expect, it } from 'vitest';
import { createManualClock } from '../src/core/liveClock';
import { minutesOfLocalDay, motionAtFilmSeconds, parseClockTime, parseInstant, timesAtFrame, timesAtLive, type FilmBar } from '../src/core/time';
import { readJson } from './helpers';

const config = readJson<{ motion: { liveBeatSeconds: number }; film: { fps: number }; showcase: { moment: string } }>('config/showcase.json');
const map = readJson<{ bars: { t: number }[] }>('cut/MAP.json');
const bars: FilmBar[] = map.bars.slice(0, -1).map((bar, i) => ({ startSeconds: bar.t, lengthSeconds: map.bars[i + 1].t - bar.t }));
const start = parseInstant(config.showcase.moment);
const options = { fps: config.film.fps, worldStartMs: start, liveBeatSeconds: config.motion.liveBeatSeconds, bars: null };

describe('time', () => {
  it('capture: a frame gives the same times every time, in any order', () => {
    const b = timesAtFrame(500, options);
    timesAtFrame(3, options);
    expect(timesAtFrame(500, options)).toEqual(b);
    expect(b.filmSeconds).toBe(500 / config.film.fps);
    expect(b.worldMs).toBe(start + (500 / config.film.fps) * 1000);
  });
  it('live: both clocks follow the one injected clock', () => {
    const clock = createManualClock(0);
    expect(timesAtLive(clock, start, config.motion.liveBeatSeconds).motionBars).toBe(0);
    clock.set(8 * config.motion.liveBeatSeconds);
    const at = timesAtLive(clock, start, config.motion.liveBeatSeconds);
    expect(at.motionBars).toBe(2); // 2 bars are 8 beats
    expect(at.worldMs).toBe(start + 8 * config.motion.liveBeatSeconds * 1000);
  });
  it('the film: motion time is read from each bar of cut/MAP.json', () => {
    expect(motionAtFilmSeconds(bars[0].startSeconds, bars)).toBe(0);
    expect(motionAtFilmSeconds(bars[10].startSeconds, bars)).toBe(10);
    expect(motionAtFilmSeconds(bars[10].startSeconds + bars[10].lengthSeconds / 2, bars)).toBeCloseTo(10.5, 9);
  });
  it('a map whose bars differ in length: nothing leans on one bar length', () => {
    const uneven: FilmBar[] = [{ startSeconds: 0, lengthSeconds: 2 }, { startSeconds: 2, lengthSeconds: 3 }, { startSeconds: 5, lengthSeconds: 1 }];
    expect(motionAtFilmSeconds(1, uneven)).toBe(0.5);
    expect(motionAtFilmSeconds(3.5, uneven)).toBe(1.5);
    expect(motionAtFilmSeconds(5.5, uneven)).toBe(2.5);
    expect(motionAtFilmSeconds(7, uneven)).toBe(4);
  });
  it('world time as minutes of the local day', () => {
    expect(minutesOfLocalDay(start, -360)).toBe(19 * 60 + 42);
    expect(parseClockTime('19:42')).toBe(1182);
    expect(parseClockTime('24:00')).toBe(null);
  });
  it('a frame number that is not a whole number from 0 throws', () => {
    expect(() => timesAtFrame(-1, options)).toThrow();
    expect(() => timesAtFrame(1.5, options)).toThrow();
  });
});
