// kit/spec/SCREENS.md line 563: "Enter opens the lit row, or the first row when none is lit". SEEN by the Now screens'
// seat on a live page, Dec 12, 2026 (iPhone, "boise" typed, Enter: nothing opened); READ in the source: no line took
// the key. The frame presses the row named by `rowForEnter` (src/ui/frame/openFocus.ts; src/ui/frame/Frame.tsx).
import { describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { createLitRow, rowAfterKey, rowForEnter } from '../src/ui/frame/openFocus';

describe('Enter in the field of an open Search', () => {
  it('Desktop and iPad: the lit row, which is the first place\'s, also where the list asks for the device\'s place above it', () => {
    expect(rowForEnter(['own:row:0', 'own:row:1', 'own:row:2'], true)).toBe('own:row:0');
    expect(rowForEnter(['own:location', 'own:row:0', 'own:row:1'], true)).toBe('own:row:0');
  });

  it('where none is lit, the first row of the list as it stands', () => {
    expect(rowForEnter(['own:row:0', 'own:row:1'], false)).toBe('own:row:0');
    expect(rowForEnter(['own:location', 'own:row:0'], false)).toBe('own:location');
    // Desktop with no place's row: the first row, which asks for the device's place.
    expect(rowForEnter(['own:location'], true)).toBe('own:location');
  });

  it('a list with no row opens nothing', () => {
    expect(rowForEnter([], true)).toBeNull();
    expect(rowForEnter([], false)).toBeNull();
  });

  it('the frame takes the key in the field proper and in the unseen field that holds the keys while Search comes, only on Search, and presses the row', () => {
    const frame = readFileSync(new URL('../src/ui/frame/Frame.tsx', import.meta.url), 'utf8');
    expect(frame).toMatch(/const inField = store\.address\(\)\.route === 'search' && \(event\.target === field\.current \|\| event\.target === early\.current\);/);
    expect(frame).toMatch(/if \(inField && \(event\.key === 'Enter' \|\| event\.key === 'ArrowDown' \|\| event\.key === 'ArrowUp'\)\)/);
    // The rows of the list in view, not those of the page under Search.
    expect(frame).toMatch(/querySelectorAll<HTMLElement>\('\[data-part\]\[data-group="rows"\]'\) \?\? \[\]\)\.filter\(\(row\) => row\.closest\('\[data-under\]'\) === null/);
    expect(frame).toMatch(/button\.click\(\);/);
    // Before Search is open the key still opens it (tests/keyboard-journey.mjs, "Enter in the field opens Search").
    expect(frame).toMatch(/store\.address\(\)\.route !== 'search' && \(event\.key === 'Enter' \|\| event\.key === 'ArrowDown'\)/);
  });
});

// The same line 563: "Down and Up move the lit row". The focus stays in the field; the frame holds the row the keys
// have lit and the screen and the canvas's plate are drawn from it (`litRow`, src/ui/screens/contract.ts).
describe('Down and Up in the field of an open Search', () => {
  it('Desktop and iPad, where the first row is lit: Down goes to the second, Up comes back, both stop at the ends', () => {
    expect(rowAfterKey('ArrowDown', null, 3, true)).toBe(1);
    expect(rowAfterKey('ArrowDown', 1, 3, true)).toBe(2);
    expect(rowAfterKey('ArrowDown', 2, 3, true)).toBe(2);
    expect(rowAfterKey('ArrowUp', 2, 3, true)).toBe(1);
    expect(rowAfterKey('ArrowUp', null, 3, true)).toBe(0);
    expect(rowAfterKey('ArrowUp', 0, 3, true)).toBe(0);
  });

  it('where none is lit: Down lights the first, Up leaves none lit; then as above', () => {
    expect(rowAfterKey('ArrowDown', null, 2, false)).toBe(0);
    expect(rowAfterKey('ArrowUp', null, 2, false)).toBeNull();
    expect(rowAfterKey('ArrowDown', 0, 2, false)).toBe(1);
    expect(rowAfterKey('ArrowDown', 1, 2, false)).toBe(1);
    expect(rowAfterKey('ArrowUp', 1, 2, false)).toBe(0);
    expect(rowAfterKey('ArrowUp', 0, 2, false)).toBe(0);
  });

  it('a list with no place\'s row lights none, and a lit row past a list grown shorter is its last', () => {
    expect(rowAfterKey('ArrowDown', null, 0, true)).toBeNull();
    expect(rowAfterKey('ArrowDown', 2, 0, false)).toBeNull();
    expect(rowAfterKey('ArrowUp', 5, 2, true)).toBe(0);
    expect(rowAfterKey('ArrowDown', 5, 2, true)).toBe(1);
  });

  it('the lit row is one search\'s: with another text in the field the layout\'s own row is lit again', () => {
    const lit = createLitRow();
    expect(lit.read('den')).toBeNull();
    lit.set(2, 'den');
    expect(lit.read('den')).toBe(2);
    expect(lit.read('denv')).toBeNull();
    expect(lit.read('')).toBeNull();
    lit.set(null, 'den');
    expect(lit.read('den')).toBeNull();
  });

  it('the page and the canvas read one holder; Enter opens the row the keys lit; the row is not written into the address', () => {
    const frame = readFileSync(new URL('../src/ui/frame/Frame.tsx', import.meta.url), 'utf8');
    const main = readFileSync(new URL('../src/app/main.tsx', import.meta.url), 'utf8');
    const face = readFileSync(new URL('../src/ui/frame/face.ts', import.meta.url), 'utf8');
    const search = readFileSync(new URL('../src/ui/screens/search.tsx', import.meta.url), 'utf8');
    const address = readFileSync(new URL('../src/app/address.ts', import.meta.url), 'utf8');
    expect(frame).toMatch(/rowLit\.set\(rowAfterKey\(event\.key, rowLit\.read\(q\), places, wideNow\), q\);/);
    expect(frame).toMatch(/const name = lit !== null && places > 0 \? `own:row:\$\{Math\.min\(lit, places - 1\)\}` : rowForEnter\(/);
    expect(frame).toMatch(/litRow: rowLit\.read\(address\.q\)/);
    // Search left: the next one opens with its own row lit.
    expect(frame).toMatch(/if \(route !== 'search'\) rowLit\.set\(null, ''\);/);
    // Off Desktop and iPad no plate marks the row: it wears the keyboard's ring, and a capture frame's own `focus` goes first.
    expect(frame).toMatch(/<FocusShown\.Provider value=\{store\.address\(\)\.focus \?\? litRing\}>/);
    // That ring is round and stands off the row's words (D910): the row's box begins at its words.
    expect(frame).toMatch(/data-rows-round=\{wide \? undefined : ''\}/);
    const css = readFileSync(new URL('../src/ui/controls/controls.module.css', import.meta.url), 'utf8');
    expect(css).toContain("[data-rows-round] [data-part^='own:row:'] .press[data-focus]::after {\n  inset: calc(-3px * var(--s, 1)) calc(-6px * var(--s, 1));\n  border-radius: calc(12px * var(--s, 1));\n}");
    expect(main).toMatch(/const rowLit = createLitRow\(\);/);
    expect(main).toMatch(/litRow: rowLit\.read\(at\.q\),/);
    expect(main).toMatch(/rowLit=\{rowLit\}/);
    expect(face).toMatch(/address\.route === 'search' && typeof shown\.litRow === 'number' \? \{ litRow: shown\.litRow \} : null/);
    // The frame's two lines in the Search screen's file: the plate's box and the row drawn lit.
    expect(search).toMatch(/const first = boxes\.rows\[Math\.min\(props\.litRow \?\? 0, count - 1\)\];/);
    expect(search).toMatch(/const lit = i === Math\.min\(props\.litRow \?\? 0, rows\.length - 1\);/);
    expect(address).not.toMatch(/litRow/);
  });
});

// The focus stays in the field (above), so a screen reader that follows the focus hears nothing of Down and Up. READ
// Dec 13, 2026: nothing on the page told the move (no aria-activedescendant, no status). The frame says the lit row's
// own spoken words in a polite status, as the place in view is said (src/ui/screens/shared/announce.tsx). On the page
// itself: tests/keyboard-journey.mjs, "Down says the second row's own words".
describe('the row the keys have lit is said', () => {
  const frame = readFileSync(new URL('../src/ui/frame/Frame.tsx', import.meta.url), 'utf8');

  it('a polite status in Search\'s own host alone, empty until a key has lit a row, then that row\'s spoken words', () => {
    expect(frame).toMatch(/const said = typeof saidRow === 'number' \? parts\.find\(\(part\) => part\.name === `own:row:\$\{saidRow\}`\)\?\.spoken \?\? '' : '';/);
    expect(frame).toMatch(/\{saidRow === undefined \? null : <span role="status" aria-live="polite" data-said-row="" style=\{SAID_ROW\}>\{said\}<\/span>\}/);
    // One host is told the row: the screen in view, and only while it is Search. The page under Search and a screen that fades say nothing.
    expect(frame.match(/saidRow=\{/g)).toHaveLength(1);
    expect(frame).toMatch(/saidRow=\{searching \? litRowNow : undefined\} \/>/);
    // The row said is the holder's own (one search's): a letter typed empties the status with the lit row.
    expect(frame).toMatch(/const litRowNow = searching \? rowLit\.read\(address\.q\) : null;/);
  });

  it('in the page for a screen reader, not on the screen: one px, cut away, and no finger meets it', async () => {
    const { SAID_ROW } = await import('../src/ui/frame/Frame');
    expect(SAID_ROW).toEqual({ position: 'absolute', left: 0, top: 0, width: 1, height: 1, overflow: 'hidden', clipPath: 'inset(50%)', whiteSpace: 'nowrap', pointerEvents: 'none' });
  });
});
