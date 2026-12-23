// The cover stays, with the page's type and a bar that can be read, until the world's first frame is drawn (the
// lead's order of Dec 11, 2026, 4:54 PM MT; kit/01-SUBJECT.md line 119; src/app/hold.ts, `coverLeaves`): no frame is
// shown with the cover gone and the world not yet drawn on a card that cannot play the opening.
import { describe, expect, it, vi } from 'vitest';
import { coverLeaves, createSlowOpening } from '../src/app/hold';
import { createPreloader } from '../src/app/preloader';
import { LIVE_FRAME_CAP_SECONDS } from '../src/motion/settings';

/** A launch with an opening, frame by frame, as src/app/main.tsx's tick runs it. Gives each frame: what it drew and whether the cover stood over it. */
function launch(walls: number[]): { drewOpening: boolean; cover: boolean }[] {
  const slow = createSlowOpening(LIVE_FRAME_CAP_SECONDS);
  let opening = true, cover = true;
  return walls.map((wall, i) => {
    const drewOpening = opening;
    if (drewOpening && slow.shown(wall)) opening = false;
    if (cover && coverLeaves(i === 0, drewOpening, slow.slow())) cover = false;
    return { drewOpening, cover };
  });
}

describe('the cover and the world\'s first frame', () => {
  it('a slow card: no frame of the opening is shown with the cover gone, and the cover leaves onto the world\'s first frame', () => {
    for (const period of [0.6, 2.4, 5, 12]) {
      const frames = launch(Array.from({ length: 8 }, (_, i) => i * period));
      expect(frames.filter((frame) => frame.drewOpening && !frame.cover)).toEqual([]);
      const world = frames.findIndex((frame) => !frame.drewOpening);
      expect(world).toBe(3);
      expect(frames[world]!.cover).toBe(false);
    }
  });
  it('a card at speed: the cover leaves at the second frame and the opening plays', () => {
    for (const rate of [120, 60, 30, 20, 10]) {
      const frames = launch(Array.from({ length: 600 }, (_, i) => i / rate));
      expect(frames[0]).toEqual({ drewOpening: true, cover: true });
      expect(frames[1]).toEqual({ drewOpening: true, cover: false });
      expect(frames.every((frame) => frame.drewOpening)).toBe(true);
    }
  });
  it('one long frame at the start, then frames at speed: the cover leaves at the first frame that came at speed', () => {
    const frames = launch([0, 3, 3 + 1 / 60, 3 + 2 / 60]);
    expect(frames.map((frame) => frame.cover)).toEqual([true, true, false, false]);
  });
  it('where no opening plays the cover leaves onto the first frame', () => {
    expect(coverLeaves(true, false, false)).toBe(true);
    expect(coverLeaves(false, false, true)).toBe(true);
  });
});

describe('the bar while the program runs', () => {
  function held() {
    let now = 0;
    const cover = { fill: vi.fn(), shade: vi.fn(), away: vi.fn() };
    const preloader = createPreloader(cover, () => now);
    return {
      cover, preloader,
      at(seconds: number) { now = seconds; preloader.frame(); },
    };
  }

  it('marks a slow opening late without exposing an unfinished frame', () => {
    const { cover, preloader, at } = held();
    at(7.99);
    expect(preloader.read().late).toBe(false);
    at(8.01);
    expect(preloader.read()).toMatchObject({ late: true, ended: false });
    at(31);
    expect(preloader.read().ended).toBe(false);
    expect(cover.shade).not.toHaveBeenCalled();
    expect(cover.away).not.toHaveBeenCalled();
  });

  it('takes the cover away immediately and only once for a zero fade', () => {
    const { cover, preloader, at } = held();
    preloader.end(0);
    expect(preloader.read()).toMatchObject({ ended: true, fadeSeconds: 0 });
    expect(cover.away).toHaveBeenCalledTimes(1);
    preloader.end(0);
    at(1);
    expect(cover.away).toHaveBeenCalledTimes(1);
  });

  it('starts a requested fade now, then follows the frame clock to one removal', () => {
    const { cover, preloader, at } = held();
    at(2);
    preloader.end(0.5);
    expect(preloader.read()).toMatchObject({ ended: true, fadeSeconds: 0.5 });
    expect(cover.shade).toHaveBeenLastCalledWith(1 - 1e-6);
    expect(cover.away).not.toHaveBeenCalled();
    at(2.25);
    expect(cover.shade).toHaveBeenLastCalledWith(0.5);
    expect(cover.away).not.toHaveBeenCalled();
    at(2.5);
    expect(cover.away).toHaveBeenCalledTimes(1);
    at(3);
    expect(cover.away).toHaveBeenCalledTimes(1);
    expect(preloader.read().fadeSeconds).toBe(0.5);
  });
});
