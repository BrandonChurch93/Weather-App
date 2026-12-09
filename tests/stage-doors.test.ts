// THE RUNTIME'S TWO LINES THAT READ THE PAGE'S ADDRESS BEFORE THE MOVER IS TOLD IT (kit/FAULTS.md 290 b and 288, way i;
// the lead's words of Dec 8, 2026, 9:33 and 9:43 PM MT: both lines are the stage's by that word, on this head alone).
// The mover learns a new state at the next drawn frame (`moverFollow`). Two readers stand before that frame:
//   `mapBox`: the Map's box in a size walk. It reads the LAYOUT the page has taken and keeps the mover's address, so a
//   move toward the Map says no box before the Map is the frame's.
//   `warmFrames`: the doors' frames. They read the WHOLE state the page follows (kind and screen with the layout), and
//   the key carries that address beside the face's, so a move's start walks the arriving kind's doors.
// Held by the text of the lines, as tests/stage-shade-move.test.ts holds the depth's: the runtime stands on a canvas.
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';

const runtime = readFileSync(new URL('../src/capture/drawn.ts', import.meta.url), 'utf8');
/** The text of one arrow function of the runtime, from its name to the line that closes it. */
function body(name: string): string {
  const from = runtime.indexOf(`  const ${name} = (`);
  expect(from, name).toBeGreaterThan(-1);
  return runtime.slice(from, runtime.indexOf('\n  };', from));
}

describe('the lines that read the page before the mover is told', () => {
  it('the Map\'s box: the page\'s layout on a live page, the mover\'s address (fault 290 b)', () => {
    const text = body('mapBox');
    expect(text.includes("const target = address.mode === 'capture' ? moverTarget(mover) : { ...moverTarget(mover), layout: shownOf(address).layout };"), 'the line of the box').toBe(true);
    expect(text).not.toMatch(/const target = moverTarget\(mover\);/);
    expect(text).not.toMatch(/: shownOf\(address\);/);
  });

  it('the doors\' frames: the whole state the page follows on a live page, and the key with it (fault 288, way i)', () => {
    const text = body('warmFrames');
    expect(text.includes("const shown = address.mode === 'capture' ? moverTarget(mover) : shownOf(address);"), 'the line of the state').toBe(true);
    expect(text).toMatch(/const key = \[built, formatAddress\(faceAddress\(\)\), formatAddress\(shown\.address\), /);
    expect(text.indexOf('const shown = ')).toBeLessThan(text.indexOf('const key = '));
    expect(text).not.toMatch(/layout: shownOf\(address\)\.layout/);
  });
});
