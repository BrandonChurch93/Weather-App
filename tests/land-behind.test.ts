// THE MAP'S LAND IS MADE BEHIND THE SIMPLE PICTURE (src/app/main.tsx, `landStep`). A slab one tap away was met there
// for what needs no file alone; its body, pictures and buffers were made by the Map's first frames, in sight.
// MEASURED Dec 29, 2026 (software drawing, 390 by 844 at 3, the land's files in): the first move to the Map handed the
// card 20.2 MB of pictures before and 0.9 MB with the land made ahead; two frames of 50 and 58 ms before, none after.
// It is a visitor's alone, never waits for a file, and gives way to a tap.
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';

const main = readFileSync(new URL('../src/app/main.tsx', import.meta.url), 'utf8');
const between = (from: string, to: string): string => {
  const a = main.indexOf(from);
  expect(a).toBeGreaterThan(-1);
  const b = main.indexOf(to, a);
  expect(b).toBeGreaterThan(a);
  return main.slice(a, b);
};

describe('the land one tap away, made behind the simple picture', () => {
  it('is due only for a visitor whose frames ask first, behind the simple picture, after the tabs and the moves', () => {
    // Restated R37: the slab one tap away as before, or under `?land=3d` the Map's own slab in sight (`landHere`; tests/map-land-3d.test.ts).
    expect(main).toContain('const landDue = (): boolean => visitor && fenced && asksFirst && behindSimple() && afterOver && !movesDue() && ((!tabsMade && !landOver && landItem() !== null) || landHere() !== null);');
  });
  it('names a slab the page in sight does not draw, from the list of what is one tap away', () => {
    const item = between('const landItem = (): string | null => {', '/** True: the slab one tap away');
    expect(item).toContain("part.endsWith('-slab') && !here.has(part)");
    expect(item).toContain('awayParts().find(');
  });
  it('meets the whole door a few ms a tick, and ends on done, on a file that is not in, or when its time is over', () => {
    const step = between('const landStep = (): void => {', 'const meetArriving = (): void => {');
    expect(step).toContain("while (said === 'more' && wallMs() - from < MOVES_TICK_MS) {");
    expect(step).toContain('said = askingDoor(item);');
    expect(step).toContain('if (cardBuilds()) break;');
    expect(step).toContain('const over = wallMs() - landRun.from >= LAND_BEHIND_MOST_MS;');
    expect(step).toContain("if (said === 'more' && !over) return;");
    expect(step).toContain('landOver = true;');
    expect(step).toContain("said === 'wait' ? 'left to the Map, its files are not in,'");
  });
  it('gives way to a tap, a cover and a try, and runs only while the card is at rest and read', () => {
    expect(main).toContain('if (!tryDue && covering === null && readingsWait === null && tabTaps.waiting() === null && landDue()) {');
    const tick = between('if (!tryDue && covering === null && readingsWait === null && tabTaps.waiting() === null && landDue()) {', 'const triedNow = visitor && tryDue;');
    expect(tick).toContain('if (!cardBuilds() && readBuilt()) { graphics?.answered(); landStep(); }');
    expect(tick).toContain('queueTick(); return;');
  });
  it('holds "every tab made" until the land is made or left', () => {
    expect(main).toContain('if (afterOver && !movesDue() && !landDue()) { tabsMade = true;');
  });
  it('writes no clock of its own (the page\'s one clock is the wall\'s)', () => {
    const step = between('const LAND_BEHIND_MOST_MS = 6000;', 'const meetArriving = (): void => {');
    expect(step).not.toMatch(/setTimeout|setInterval|Date\.now|performance\.now/);
  });
});
