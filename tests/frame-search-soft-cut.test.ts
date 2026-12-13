// Under a short list of Search on Desktop and iPad (src/ui/frame/panels.ts): the screen underneath is let go whole
// under the list's own box and down the room the full list takes, thinning only over the room's last 24 px, the
// page's words by the mask (`underCut` with `fadeTo`) and the canvas's icons by the same number (`listLetGo`).
import { describe, expect, it } from 'vitest';
import { letGoAt, listClear, listLetGo, listRoom, SEARCH_LIST_CLEAR_PX, SEARCH_LIST_LET_GO_POWER, SEARCH_LIST_TAIL_PX, underCut, type InterfacePanel } from '../src/ui/frame/panels';

const short: InterfacePanel = { id: 'search-list', rect: { x: 1058, y: 102, width: 300, height: 58 }, radius: 22, kind: 'glass', brightness: 1, state: 'rest', phase: 1 };
const full: InterfacePanel = { ...short, rect: { ...short.rect, height: 282 } };
const layers = (value: string): string[] => {
  const out: string[] = [];
  let depth = 0, from = 0;
  for (let i = 0; i < value.length; i += 1) {
    if (value[i] === '(') depth += 1;
    else if (value[i] === ')') depth -= 1;
    else if (value[i] === ',' && depth === 0) { out.push(value.slice(from, i).trim()); from = i + 1; }
  }
  return [...out, value.slice(from).trim()];
};

describe('the cut of the screen underneath, under a short list', () => {
  it('lets everything go under the list\'s own box and down the room but its tail, less over the tail, nothing below it or above it', () => {
    expect(SEARCH_LIST_CLEAR_PX).toBe(12);
    expect(SEARCH_LIST_TAIL_PX).toBe(24);
    // The room under the short list is 224 px: whole for 200, thinning over the last 24.
    expect(listClear(short, 1)).toBe(200);
    expect(listClear(full, 1)).toBe(0);
    expect(listClear(null, 1)).toBe(0);
    expect(listLetGo(short, 1, 101)).toBe(0);
    expect(listLetGo(short, 1, 102)).toBe(1);
    expect(listLetGo(short, 1, 160)).toBe(1);
    expect(listLetGo(short, 1, 172)).toBe(1);
    expect(listLetGo(short, 1, 278)).toBe(1);
    expect(listLetGo(short, 1, 360)).toBe(1);
    // Half way down the tail seven eighths are still let go: the share cubed is kept.
    expect(SEARCH_LIST_LET_GO_POWER).toBe(3);
    expect(listLetGo(short, 1, 372)).toBeCloseTo(0.875, 6);
    expect(listLetGo(short, 1, 384)).toBe(0);
    expect(listLetGo(short, 1, 500)).toBe(0);
    expect(listLetGo(null, 1, 200)).toBe(0);
    expect(letGoAt(0)).toBe(1);
    expect(letGoAt(1)).toBe(0);
    // No row of Desktop Now's hours (36 px apart from 150) is kept at part strength: each is gone whole (D644).
    for (const y of [168, 204, 240, 276, 312, 348]) expect(1 - listLetGo(short, 1, y)).toBe(0);
    // At half the frame's scale the room, the clear band and the tail are half as tall.
    const half: InterfacePanel = { ...short, rect: { x: 529, y: 51, width: 150, height: 29 } };
    expect(listLetGo(half, 0.5, 86)).toBe(1);
    expect(listLetGo(half, 0.5, 139)).toBe(1);
    expect(listClear(half, 0.5)).toBe(100);
    expect(listLetGo(half, 0.5, 186)).toBeCloseTo(0.875, 6);
  });
  it('under a full list nothing thins: the room is the list\'s own box', () => {
    for (const y of [102, 200, 383]) expect(listLetGo(full, 1, y)).toBe(1);
    expect(listLetGo(full, 1, 384)).toBe(0);
    const room = listRoom(full, 1)!;
    expect(underCut(full, room.rect.y + room.rect.height, 12)).toEqual(underCut(full));
  });
  it('the mask thins over the room\'s tail by the same curve, and the box\'s lower corners are square there', () => {
    const room = listRoom(short, 1)!;
    const cut = underCut(short, room.rect.y + room.rect.height, listClear(short, 1))!;
    for (const key of ['maskImage', 'maskPosition', 'maskSize', 'maskComposite'] as const) expect(layers(cut[key]), key).toHaveLength(9);
    expect(layers(cut.maskImage)[8]).toBe('linear-gradient(to bottom, rgb(0 0 0 / 1) 200px, rgb(0 0 0 / 0.992) 204.8px, rgb(0 0 0 / 0.936) 209.6px, rgb(0 0 0 / 0.784) 214.4px, rgb(0 0 0 / 0.488) 219.2px, rgb(0 0 0 / 0.271) 221.6px, transparent 224px)');
    expect(layers(cut.maskPosition)[8]).toBe('1058px 160px');
    expect(layers(cut.maskSize)[8]).toBe('300px 224px');
    // The mask's stops and the icons' number are one curve: at each stop the ink is what `listLetGo` says there.
    for (const [y, ink] of [[160 + 204.8, 0.992], [160 + 209.6, 0.936], [160 + 214.4, 0.784], [160 + 219.2, 0.488], [160 + 221.6, 0.271]] as const) expect(listLetGo(short, 1, y)).toBeCloseTo(ink, 6);
    // The two lower corners are flat fills, the two upper ones stay round.
    expect(layers(cut.maskImage).filter((one) => one.startsWith('radial-gradient'))).toHaveLength(2);
    // It comes with the list.
    expect(layers(underCut({ ...short, phase: 0.25 }, 384, 200)!.maskImage)[8]).toContain('rgb(0 0 0 / 0.25) 200px, rgb(0 0 0 / 0.248) 204.8px');
  });
  it('with no height to thin to, or one over the foot, the cut is the box alone', () => {
    expect(underCut(short, null)).toEqual(underCut(short));
    expect(underCut(short, 150, 12)).toEqual(underCut(short));
  });
});
