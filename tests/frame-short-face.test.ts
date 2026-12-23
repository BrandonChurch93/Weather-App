// A short or a very small frame has no staging of its own: the stage is the nearest of the three's, and the face
// (the glass and the icons on the canvas) is laid in the frame's own layout, as the page's type is. MEASURED before
// this (Dec 11, 2026, LIVE WINDOW at 704 by 396): the type was laid Short and the canvas face Desktop at half size,
// so the tab pill's glass stood beside its words and the hours' icons in Desktop's column.
import { describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { faceLayoutOf } from '../src/capture/drawn';
import { unstagedLayoutOf } from '../src/capture/layout';
import { controlPlaces } from '../src/ui/controls/places';
import { frameLayout, layoutOf } from '../src/ui/layout/layout';

describe('the face of a frame with no staging of its own', () => {
  it('names the frame\'s own layout for a short and for a very small frame, and none for the three', () => {
    expect(unstagedLayoutOf(704, 396)).toBe('short');
    expect(unstagedLayoutOf(852, 393)).toBe('short');
    expect(unstagedLayoutOf(300, 200)).toBe('glance');
    expect(unstagedLayoutOf(1408, 792)).toBeNull();
    expect(unstagedLayoutOf(1194, 834)).toBeNull();
    expect(unstagedLayoutOf(393, 852)).toBeNull();
  });
  it('keeps the layout the frame had inside the give of a boundary (R04), as the stage does', () => {
    // 931 by 640 is iPad's least width; 11 px under its least height the frame is Short by the rule alone and iPad still with iPad before.
    expect(layoutOf(940, 640)).toBe('short');
    expect(unstagedLayoutOf(940, 640)).toBe('short');
    expect(unstagedLayoutOf(940, 640, 'ipad')).toBeNull();
  });
  it('lays the face in the frame\'s own layout where there is one, else in the layout the frame is drawn in', () => {
    expect(faceLayoutOf({ width: 704, height: 396, layout: 'desktop', own: 'short' })).toBe('short');
    expect(faceLayoutOf({ width: 1408, height: 792, layout: 'desktop' })).toBe('desktop');
    expect(faceLayoutOf({ width: 393, height: 852, layout: 'iphone' })).toBe('iphone');
  });
  it('so the tab pill at 704 by 396 stands where Short puts it: centred at the top, not Desktop\'s at half size', () => {
    const short = controlPlaces(frameLayout(704, 396, undefined, null, faceLayoutOf({ width: 704, height: 396, layout: 'desktop', own: 'short' })), 'now', false);
    const desktop = controlPlaces(frameLayout(704, 396, undefined, null, 'desktop'), 'now', false);
    expect(short.tabPill).not.toBeNull();
    expect(short.tabPill?.centred).toBe(true);
    expect(short.tabPill?.x).toBe(352);
    expect(short.tabPill?.y).not.toBe(desktop.tabPill?.y);
    expect(short.searchField).toBeNull();
  });
  it('the page asks for the face by that layout (src/app/main.tsx, faceFor) and the runtime hands the frame\'s own (src/capture/drawn.ts)', () => {
    const page = readFileSync(new URL('../src/app/main.tsx', import.meta.url), 'utf8');
    expect(page).toMatch(/arrives\(instant\.move\) \?\? size\.own \?\? size\.layout/);
    const runtime = readFileSync(new URL('../src/capture/drawn.ts', import.meta.url), 'utf8');
    expect(runtime).toMatch(/const own = unstagedLayoutOf\(css\.width, css\.height, before\);/);
  });
});
