// AFTER A CHANGE OF LEVEL IN SIGHT THE CHANGES OF VIEW FROM THE PAGE IN SIGHT ARE TRIED AGAIN, AT REST
// (src/app/main.tsx, `sightMovesDue`, `trySightMove`). The moves are tried once behind the simple picture for the level
// in hand then; after "level to high" the next change of view met a program no door makes and the picture stood
// mid-move while the card made it. MEASURED Dec 29, 2026 (software drawing, 390 by 844 at 3): 3 of 3 visits before,
// "a frame in sight met a material never asked for (dress-glass-solid-full)" in the first Forecast tap; with the tries,
// the card was asked at rest 0.3 s after the level changed and the tap linked nothing.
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

describe('the changes of view tried at rest after a change of level in sight', () => {
  const due = (): string => between('const sightMovesDue = (): boolean => {', 'const trySightMove = (): void => {');
  const tried = (): string => between('const trySightMove = (): void => {', "THE MAP'S LAND IS MADE BEHIND THE SIMPLE PICTURE TOO");
  it('is a visitor\'s alone, with the 3D picture in sight, where frames ask the card first', () => {
    expect(due()).toContain('if (!visitor || !fenced || !asksFirst || !visitorFrameReady || !graphics) return false;');
    expect(due()).toContain("if (level === 'light') return false;");
  });
  it('does not try the level the canvas came in sight at: that one was tried behind the simple picture', () => {
    expect(due()).toContain('if (sightLevel === null) { sightLevel = level; sightLevels.add(level); return false; }');
    expect(due()).toContain('if (level !== sightLevel) { sightLevel = level; sightOwed = !sightLevels.has(level); }');
    expect(due()).toContain('if (!sightOwed) return false;');
  });
  it('lists the moves from the page in sight to every other tab at the same shares as behind the simple picture', () => {
    expect(due()).toContain('for (const to of pages) if (to !== here) for (const share of MOVE_SHARES)');
    expect(due()).toContain('list.push([here, to, share]);');
    expect(due()).not.toContain('for (const from of pages)');
  });
  it('tries a frame as behind the simple picture: the world stages it, the card is asked, the canvas is not drawn', () => {
    expect(tried()).toContain('whole = tryFrame(() => { live.rehearse(from, to, share); }, `move ${from}>${to}`);');
    expect(tried()).toContain('if (whole || run.tries >= MOVE_MOST_TRIES) {');
  });
  it('is once a level: the list over, nothing more is owed, nor when the level is come back to', () => {
    expect(tried()).toContain('sightOwed = false;');
    expect(tried()).toContain('sightLevels.add(run.level);');
  });
  it('runs one frame a tick ahead of the page\'s own, at rest only, no finger on the page, the card at rest and read', () => {
    const step = between('// At rest in sight after a change of level:', 'pointerFrame();\n      pictureClock!.frame();\n      const at = pictureClock!.seconds();');
    for (const word of ['visitorFrameReady', '!triedNow', 'afterOver', 'covering === null', 'readingsWait === null', 'ahead === null', 'live.moveNow() === null', '!live.moveDue()', 'visitorStill(SIGHT_MOVES_STILL_MS)', 'sightMovesDue()', '!cardBuilds()', 'readBuilt()']) expect(step).toContain(word);
    expect(step).toContain('trySightMove();');
    expect(step).not.toContain('return;\n      }\n      pointerFrame');
    expect(step).not.toMatch(/while|for \(/);
  });
  it('is not counted as the card\'s rate: a tick that tried hands no window to the level\'s rule', () => {
    expect(main).toContain('live.moveNow() !== null || cardBuilds() || sightTick)) owner.recount();');
    expect(tried()).toContain('sightTick = true;');
  });
  it('writes no clock of its own (the page\'s one clock is the wall\'s)', () => {
    expect(between('const SIGHT_MOVES_STILL_MS', "THE MAP'S LAND IS MADE BEHIND THE SIMPLE PICTURE TOO")).not.toMatch(/setTimeout|setInterval|Date\.now|performance\.now/);
  });
});
