// Search on Desktop and iPad with a short list, and the field's ring. SEEN by the lead, Dec 12, 2026, on a live page:
// under the one row "Use my location" the hours of Desktop Now stood whole right below the panel, and the field that
// took the focus wore the keyboard's heavy ring where approved 15 has a thin edge. What the page shows is MEASURED in
// a live window; here, what the frame decides.
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { listRoom, SEARCH_LIST_FULL_PX, underCut, type InterfacePanel } from '../src/ui/frame/panels';
import { RING_KEYS, ringAfter } from '../src/ui/controls/ring';

const list: InterfacePanel = { id: 'search-list', rect: { x: 1058, y: 102, width: 300, height: 56 }, radius: 22, kind: 'glass', brightness: 1, state: 'rest', phase: 1 };

describe('the screen under a short list of Search', () => {
  it('is let go by the room the full list takes: six rows, 282 px of the reference, at the frame scale', () => {
    expect(SEARCH_LIST_FULL_PX).toBe(282);
    expect(listRoom(list, 1)!.rect).toEqual({ x: 1058, y: 102, width: 300, height: 282 });
    expect(listRoom(list, 0.5)!.rect.height).toBe(141);
    // The glass keeps its own box: the panel handed in is not changed.
    expect(list.rect.height).toBe(56);
  });
  it('a list as tall as the full one, or taller, keeps its own box, and no list is no room', () => {
    const full = { ...list, rect: { ...list.rect, height: 282 } };
    expect(listRoom(full, 1)).toBe(full);
    expect(listRoom({ ...list, rect: { ...list.rect, height: 300 } }, 1)!.rect.height).toBe(300);
    expect(listRoom(null, 1)).toBeNull();
  });
  it('the cut of the page under it reaches the foot of that room, and comes with the list (its phase)', () => {
    const cut = underCut(listRoom({ ...list, phase: 0.25 }, 1))!;
    expect(cut.maskImage).toContain('rgb(0 0 0 / 0.25)');
    // The middle band of the box: from the corner radius under the top to the radius over the foot of the full room.
    expect(cut.maskPosition).toContain('1058px 124px');
    expect(cut.maskSize).toContain('300px 238px');
  });
});

describe('the ring round the search field', () => {
  it('is worn after a key that moves the focus or presses a control', () => {
    for (const key of RING_KEYS) expect(ringAfter({ type: 'keydown', key }), key).toBe(true);
    expect(RING_KEYS).toContain('Tab');
  });
  it('is not worn after a press, after a letter typed, or on a page nobody has touched (Search opened by its address)', () => {
    expect(ringAfter({ type: 'pointerdown' })).toBe(false);
    expect(ringAfter({ type: 'keydown', key: 'R' })).toBe(false);
    expect(ringAfter({ type: 'keydown', key: 'Escape' })).toBe(false);
    expect(ringAfter(null)).toBe(false);
  });
  it('the style sheet draws the ring on the pill only where the field says a key brought the focus', () => {
    const css = readFileSync(new URL('../src/ui/controls/controls.module.css', import.meta.url), 'utf8');
    expect(css).toContain('.pill[data-key-focus]:has(> .field:focus-visible) {');
    expect(css).not.toMatch(/^\.pill:has\(> \.field:focus-visible\)/m);
  });
});
