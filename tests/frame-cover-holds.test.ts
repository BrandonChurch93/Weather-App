// The cover stays, with the page's type and a bar that can be read, until the world's first frame is drawn (the
// lead's order of Dec 11, 2026, 4:54 PM MT; kit/01-SUBJECT.md line 119; src/app/hold.ts, `coverLeaves`): no frame is
// shown with the cover gone and the world not yet drawn on a card that cannot play the opening.
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { coverLeaves, createSlowOpening } from '../src/app/hold';
import { coverOf, PRELOADER_ID } from '../src/app/preloader';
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
  const line = /<script>([\s\S]+?)<\/script>/.exec(readFileSync(new URL('../index.html', import.meta.url), 'utf8'))![1]!;
  /** index.html's line run on a cover of the test's own; gives whether its timer took the bar away. */
  const barTaken = (taken: boolean): boolean => {
    let removed = false;
    const element = { remove: () => undefined, style: {}, firstChild: { remove: () => { removed = true; } }, querySelector: () => null } as unknown as HTMLElement;
    const timers: (() => void)[] = [];
    new Function('document', 'location', 'localStorage', 'Date', 'setTimeout', line)({ getElementById: (id: string) => (id === PRELOADER_ID ? element : null) }, { href: 'https://app.invalid/' }, { getItem: () => null }, { now: () => 0 }, (step: () => void) => { timers.push(step); });
    if (taken) coverOf(element);
    timers.forEach((step) => step());
    return removed;
  };
  it('index.html takes the bar away where no program took the cover', () => {
    expect(barTaken(false)).toBe(true);
  });
  it('and leaves it to a program that runs', () => {
    expect(barTaken(true)).toBe(false);
  });
});
