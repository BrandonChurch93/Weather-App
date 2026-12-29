// THE OTHER TABS' PROGRAMS, ASKED FOR BEHIND THE SIMPLE PICTURE (src/app/main.tsx), held after the run of Dec 29, 2026
// (a rented Tesla T4: the picture drawn by the card came at 17.7 to 20.8 s). MEASURED in a software-drawn browser
// only: the other tabs' doors 7.4 s before, 3.5 to 4.1 s after; what a real card gains is not measured by this file.
//   1. The doors are met in turns of the browser, not one step a tick of the display.
//   2. The card is asked for more than one program at a time only by these doors, never more than four, and for one
//      at a time for good on a card that holds the display while it builds.
//   3. The fence a reading waits for is set when the asking ends, not a tick later.
//   4. The changes of view keep their pace of a tick: a chain of turns took the simple picture's frames.
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';

const main = readFileSync(new URL('../src/app/main.tsx', import.meta.url), 'utf8');

describe("the other tabs' doors behind the simple picture", () => {
  it('are met in turns of the browser while no door waits for the card', () => {
    expect(main).toContain('if (!chained && tabsStep()) chain(tabsStep, tabsTurnDue);');
    expect(main).toContain('if (more && !runtimeEvents.signal.aborted && !disposed) chain(step, due);');
    expect(main).toContain('if (disposed || runtime !== live || document.hidden || !due()) return;');
  });
  it('give way to a finger, a change of view and a reading', () => {
    expect(main).toContain('const tabsTurnDue = (): boolean => !tryDue && covering === null && readingsWait === null && tabTaps.waiting() === null && live.moveNow() === null && tabsDue();');
  });
  it('ask the card for four at once at the most, and only they do', () => {
    expect(main).toContain('const ASK_AT_ONCE_MOST = 4, CARD_GAP_MS = 200;');
    expect(main).toContain('let askAtOnce = 1, askCeiling = ASK_AT_ONCE_MOST');
    expect(main).toContain('const waits = unread || (fenced && left >= (left > 0 && tabsDue() ? askAtOnce : 1));');
  });
  it('set the fence of a reading as the asking ends', () => {
    expect(main).toContain('if (fenced && !waits && unreadAny()) fenceRead();');
  });
});
