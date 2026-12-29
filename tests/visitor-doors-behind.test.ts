// THE OTHER TABS' PROGRAMS, ASKED FOR BEHIND THE SIMPLE PICTURE (src/app/main.tsx), held after the run of Dec 29, 2026
// (a rented Tesla T4: the picture drawn by the card came at 17.7 to 20.8 s). MEASURED in a software-drawn browser
// only: the other tabs' doors 7.4 s before, 3.5 to 4.1 s after; what a real card gains is not measured by this file.
//   1. The doors are met in turns of the browser, not one step a tick of the display.
//   2. The card is asked for more than one program at a time only by these doors, never more than two, and for one
//      at a time for good on a card that holds the display while it builds. (Four until the lead's run of Dec 29,
//      2026, 3:46 AM MST: a card with part of the programs kept by its driver "held the display 1459 ms while it
//      built (asked for 4 at once)", the simple picture standing still for it.)
//   3. The fence a reading waits for is set when the asking ends, not a tick later.
//   4. The changes of view keep their pace of a tick: a chain of turns took the simple picture's frames.
//   5. No frame is drawn between two doors, nor between two frames of a change of view tried: the watch for a card
//      that stopped answering is told of each door met and each frame come back (the same run, a phone with nothing
//      kept by the driver: "the simple pictures from here on (stalled)" 12.0 s after the start probe, the card at
//      some 350 ms a program and answering all the while; the 3D picture never came).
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
  it('ask the card for two at once at the most, and only they do', () => {
    expect(main).toContain('const ASK_AT_ONCE_MOST = 2, CARD_GAP_MS = 200;');
    expect(main).toContain('let askAtOnce = 1, askCeiling = ASK_AT_ONCE_MOST');
    expect(main).toContain('const waits = unread || (fenced && left >= (left > 0 && tabsDue() ? askAtOnce : 1));');
  });
  it('hold the number at two or at a check word\'s own, and find it by the display by the word `ask=find` alone', () => {
    expect(main).toContain('const askFixed = visitor ? askAtOnceHeld(window.location.search) : null;');
    expect(main).toContain('if (askFixed !== null) askAtOnce = askCeiling = askFixed;');
    expect(main).toContain('if (askFixed === null && builtAtTick && !visitorFrameReady &&');
    expect(main).toContain('if (!builtSlow && askFixed === null) askAtOnce = Math.min(askCeiling, askAtOnce * 2);');
  });
  it('set the fence of a reading as the asking ends', () => {
    expect(main).toContain('if (fenced && !waits && unreadAny()) fenceRead();');
  });
  it('tell the watch for a card that stopped answering of each door met and each frame of a move come back', () => {
    expect(main).toContain('else { tabTicks.met += 1; graphics?.answered(); }');
    expect(main).toMatch(/graphics\?\.answered\(\);\n\s+if \(!movesInTurns\) while \(more\) \{ cardHanded \+= 1; more = tryMove\(\)/);
    // A check's word (`tries=turns`): the same watch is told before the frames of a turn.
    expect(main).toMatch(/graphics\?\.answered\(\);\n\s+const from = wallMs\(\);\n\s+let whole = true;\n\s+do \{ cardHanded \+= 1; whole = tryMove\(\) && movesDue\(\); \}/);
  });
});
