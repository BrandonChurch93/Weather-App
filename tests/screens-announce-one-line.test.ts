// One line at a time (the lead's D1958 item 5, Dec 14, 2026: "one line at a time, the old line removed in the frame the new one is
// written, under full and reduced motion, pinned by a test"). In a move between two places the frame draws both sides, each with a
// polite status of its own; the side out of reach said the place being left after the other had said the place arrived at
// (MEASURED on keeper/place-dip 2eedd4e82, iPhone, reduced motion, Denver to Nampa: "Now showing Denver." and "Now showing Nampa."
// both in the page for 54 frames). Held here: the rule (`heard`), walked as the frame draws a move, and that the status asks the
// page whether it is out of reach where the frame puts the other side.
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { heard, type InView } from '../src/ui/screens/shared/announce';

const DENVER: InView = { place: 'Denver', warning: null };
const NAMPA: InView = { place: 'Nampa', warning: null };
const NONE: InView = { place: null, warning: null };

/** A status as the page holds it: what it holds, and whether a screen reader hears it. */
interface Status { held: string; unheard: boolean }
/** The page: what was last in view and its statuses. `draw`: a status is handed a view, as its effect runs. */
function page() {
  let last = NONE;
  const lines: string[] = [];
  const draw = (status: Status, view: InView): void => {
    const next = heard(last, view, status.unheard);
    last = next.last;
    if (next.words !== null) status.held = next.words;
    if (next.words) lines.push(next.words);
  };
  return { draw, lines, last: () => last };
}
const holding = (...statuses: Status[]): string[] => statuses.map((one) => one.held).filter((held) => held !== '');

describe('the rule', () => {
  it('a status out of reach holds nothing and does not change what was last in view', () => {
    expect(heard(DENVER, NAMPA, true)).toEqual({ last: DENVER, words: '' });
    expect(heard(NONE, DENVER, true)).toEqual({ last: NONE, words: '' });
  });
  it('a status that is heard says the change once and keeps what it holds when nothing is new', () => {
    expect(heard(DENVER, NAMPA, false)).toEqual({ last: NAMPA, words: 'Now showing Nampa.' });
    expect(heard(NAMPA, NAMPA, false)).toEqual({ last: NAMPA, words: null });
    expect(heard(NONE, DENVER, false)).toEqual({ last: DENVER, words: null });
    expect(heard(DENVER, NONE, false)).toEqual({ last: DENVER, words: null });
  });
});

// The frame stands on the side left until the words change hands and on the side arrived at from there; the other side is drawn
// under it, out of reach, from the move's first frame to its last (src/ui/frame/fade.ts for the reduced fade, src/ui/frame/cross.ts
// for full motion). Either status's effect may run first.
describe.each([['the frame\'s own side first', true], ['the other side first', false]] as const)('a move from Denver to Nampa, %s', (_word, ownFirst) => {
  const walk = () => {
    const at = page(), own: Status = { held: '', unheard: false }, other: Status = { held: '', unheard: true };
    const seen: string[][] = [];
    const step = (ownView: InView, otherView: InView | null): void => {
      const turns: (() => void)[] = [() => at.draw(own, ownView), () => { if (otherView) at.draw(other, otherView); }];
      for (const turn of ownFirst ? turns : turns.reverse()) turn();
      seen.push(holding(own, ...(otherView ? [other] : [])));
    };
    step(DENVER, null); // at rest on Denver: the first view of the page load
    step(DENVER, NAMPA); // the move starts: the other side is drawn
    step(NAMPA, DENVER); // the words change hands
    step(NAMPA, null); // the move is over: the other side is gone
    return { at, own, other, seen };
  };

  it('never two lines in the page, and none before the words change hands', () => {
    const { seen } = walk();
    for (const lines of seen) expect(lines.length).toBeLessThanOrEqual(1);
    expect(seen[0]).toEqual([]);
    expect(seen[1]).toEqual([]);
  });
  it('the place arrived at is said once, by the side that is heard, in the step the words change hands', () => {
    const { at, own, other, seen } = walk();
    expect(at.lines).toEqual(['Now showing Nampa.']);
    expect(seen[2]).toEqual(['Now showing Nampa.']);
    expect(own.held).toBe('Now showing Nampa.');
    expect(other.held).toBe('');
    expect(at.last()).toEqual(NAMPA);
  });
  it('the way back puts the new line in the place of the old one: one status, one line', () => {
    const { at, own, other } = walk();
    at.draw(other, DENVER);
    expect(holding(own, other)).toEqual(['Now showing Nampa.']);
    at.draw(own, DENVER);
    at.draw(other, NAMPA);
    expect(holding(own, other)).toEqual(['Now showing Denver.']);
    expect(at.lines).toEqual(['Now showing Nampa.', 'Now showing Denver.']);
  });
});

describe('the status asks the page', () => {
  const announce = readFileSync('src/ui/screens/shared/announce.tsx', 'utf8');
  const frame = readFileSync('src/ui/frame/Frame.tsx', 'utf8');
  it('whether it stands under a part no screen reader hears', () => {
    expect(announce).toContain('const UNHEARD = \'[aria-hidden="true"]\';');
    expect(announce).toContain('status.current?.closest(UNHEARD) != null');
  });
  it('and the frame draws a move\'s other side, and the screen as it stood, as such parts', () => {
    for (const mark of ['data-move-other=', 'data-late-before=']) {
      const line = frame.split('\n').find((one) => one.includes(mark));
      expect(line, mark).toBeDefined();
      expect(line, mark).toContain('aria-hidden="true"');
    }
  });
});
