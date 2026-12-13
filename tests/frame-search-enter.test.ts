// kit/spec/SCREENS.md line 563: "Enter opens the lit row, or the first row when none is lit". SEEN by the Now screens'
// seat on a live page, Dec 12, 2026 (iPhone, "boise" typed, Enter: nothing opened); READ in the source: no line took
// the key. The frame presses the row named by `rowForEnter` (src/ui/frame/openFocus.ts; src/ui/frame/Frame.tsx).
import { describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { rowForEnter } from '../src/ui/frame/openFocus';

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
    expect(frame).toMatch(/event\.key === 'Enter' && store\.address\(\)\.route === 'search' && \(event\.target === field\.current \|\| event\.target === early\.current\)/);
    // The rows of the list in view, not those of the page under Search.
    expect(frame).toMatch(/querySelectorAll<HTMLElement>\('\[data-part\]\[data-group="rows"\]'\) \?\? \[\]\)\.filter\(\(row\) => row\.closest\('\[data-under\]'\) === null/);
    expect(frame).toMatch(/button\.click\(\);/);
    // Before Search is open the key still opens it (tests/keyboard-journey.mjs, "Enter in the field opens Search").
    expect(frame).toMatch(/store\.address\(\)\.route !== 'search' && \(event\.key === 'Enter' \|\| event\.key === 'ArrowDown'\)/);
  });
});
