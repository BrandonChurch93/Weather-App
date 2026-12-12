// The iPhone Warning sheet's drag (SCREENS R30, D20): rests at top 371, rises to top 104,
// closes when dragged down past top 500, all scaled by s.
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { parseAddress } from '../src/app/address';
import { moveNow, moverOfMove, type MoveNow } from '../src/motion';
import { sheetLeaves } from '../src/ui/frame/face';
import { frameLayout } from '../src/ui/layout/layout';
import { SHEET_SHADOW_REACH, SHORT_PANEL, holdSheet, sheetDrag, sheetFromLeft, sheetHeld, sheetHeldIn, sheetLetGo, sheetMove, sheetPlace, sheetShift, sheetTop, shortPanel } from '../src/ui/frame/sheet';
import { partShown } from '../src/ui/screens/shared/move';

const iphone = frameLayout(393, 852, { top: 54, right: 0, bottom: 22, left: 0 });
const upright = frameLayout(834, 1194);

describe('the Warning sheet on iPhone', () => {
  it('on the reference frame the three tops are 371, 104 and 500', () => {
    expect(iphone.layout).toBe('iphone');
    expect([sheetTop(iphone, 'rest'), sheetTop(iphone, 'raised'), sheetTop(iphone, 'close')]).toEqual([371, 104, 500]);
  });
  it('follows the finger one for one and never rises above top 104', () => {
    expect(sheetDrag(iphone, 371, 40)).toEqual({ top: 411, closes: false });
    expect(sheetDrag(iphone, 371, -100).top).toBe(271);
    expect(sheetDrag(iphone, 371, -400).top).toBe(104);
  });
  it('closes when let go past top 500, not at it', () => {
    expect(sheetDrag(iphone, 371, 129)).toEqual({ top: 500, closes: false });
    expect(sheetLetGo(iphone, 500)).toBe('rest');
    expect(sheetDrag(iphone, 371, 130)).toEqual({ top: 501, closes: true });
    expect(sheetLetGo(iphone, 501)).toBe('closed');
  });
  it('let go between its rests it goes to the nearer one', () => {
    expect(sheetLetGo(iphone, 200)).toBe('raised');
    expect(sheetLetGo(iphone, 300)).toBe('rest');
    expect(sheetLetGo(iphone, 104)).toBe('raised');
  });
  it('on an upright iPad (the iPhone layout at a larger scale) the tops scale by s', () => {
    expect(upright.layout).toBe('iphone');
    const s = upright.s;
    expect(sheetTop(upright, 'close') - sheetTop(upright, 'rest')).toBeCloseTo((500 - 371) * s, 6);
    expect(sheetTop(upright, 'rest') - sheetTop(upright, 'raised')).toBeCloseTo((371 - 104) * s, 6);
    expect(sheetLetGo(upright, sheetTop(upright, 'close') + 1)).toBe('closed');
  });
});

// THE SHEET ARRIVES (MOTION 8.4): in 2 beats, fast at first and slow to stop, from the foot of a phone and from the
// left edge of Desktop and iPad; what only Storm's side has goes over the first beat; leaving is the same run the other way.
const CONFIG = JSON.parse(readFileSync('config/showcase.json', 'utf8'));
const on = (hash: string) => parseAddress(hash, CONFIG);
const BEAT = 0.25; // of a bar
const moveAt = (from: string, to: string, beats: number, reducedMotion = false): MoveNow | null =>
  moveNow(moverOfMove({ address: on(from), layout: 'iphone' as const }, { address: on(to), layout: 'iphone' as const }, 8, { reducedMotion }), 8 + beats * BEAT);
const desktop = frameLayout(1408, 792);

describe('the Warning sheet on its way (MOTION 8.4)', () => {
  it('no move, another move and the reduced fade carry no sheet', () => {
    expect(sheetMove(null)).toBeNull();
    expect(sheetMove(moveAt('#/', '#/wind', 1))).toBeNull();
    expect(sheetMove(moveAt('#/map', '#/storm', 1))).toBeNull();
    expect(sheetMove(moveAt('#/storm', '#/warning', 0.5, true))).toBeNull();
  });
  it('arriving it is drawn from the first frame, comes fast at first and slow to stop, and is at rest at the end', () => {
    const ways = [0, 0.25, 0.5, 1, 1.5, 1.99].map((beats) => sheetMove(moveAt('#/storm', '#/warning', beats))!.way);
    expect(ways[0]).toBe(0);
    for (let i = 1; i < ways.length; i += 1) expect(ways[i]!).toBeGreaterThan(ways[i - 1]!);
    // Fast at first: more than half of the way in the first of the two beats, and each quarter beat shorter than the one before.
    expect(ways[3]!).toBeGreaterThan(0.5);
    expect(ways[1]! - ways[0]!).toBeGreaterThan(ways[2]! - ways[1]!);
    expect(ways[5]!).toBeGreaterThan(0.99);
    const there = sheetMove(moveAt('#/storm', '#/warning', 1))!;
    expect([there.warning.route, there.storm.route]).toEqual(['warning', 'storm']);
  });
  it('leaving is arriving run the other way: the way at a beat is the arrival\'s as far before its end', () => {
    for (const beats of [0.25, 0.5, 1, 1.5, 1.75]) {
      expect(sheetMove(moveAt('#/warning', '#/storm', beats))!.way).toBeCloseTo(sheetMove(moveAt('#/storm', '#/warning', 2 - beats))!.way, 9);
    }
    expect(sheetMove(moveAt('#/warning', '#/storm', 0))!.way).toBe(1);
  });
  it('what only Storm\'s side has goes over the first beat arriving and comes over the second leaving', () => {
    expect([0, 0.5, 1, 1.5].map((beats) => sheetMove(moveAt('#/storm', '#/warning', beats))!.goes)).toEqual([1, 0.5, 0, 0]);
    expect([0, 1, 1.5].map((beats) => sheetMove(moveAt('#/warning', '#/storm', beats))!.goes)).toEqual([0, 0, 0.5]);
  });
  it('on a phone it comes from the foot, on Desktop and iPad from the left edge, and off the frame its shadow is off it too', () => {
    const phone = { x: 0, y: 371, width: 393, height: 481 };
    expect(sheetShift(iphone, phone, 1)).toEqual({ x: 0, y: 0 });
    expect(sheetShift(iphone, phone, 0)).toEqual({ x: 0, y: 852 - 371 + SHEET_SHADOW_REACH });
    expect(sheetShift(iphone, phone, 0.5).y).toBeCloseTo((852 - 371 + SHEET_SHADOW_REACH) / 2, 9);
    const wide = { x: 44, y: 110, width: 520, height: 600 };
    expect(sheetShift(desktop, wide, 1)).toEqual({ x: 0, y: 0 });
    expect(sheetShift(desktop, wide, 0)).toEqual({ x: -(44 + 520 + SHEET_SHADOW_REACH), y: 0 });
  });
  it('on Short it is the panel at the left, from the left edge, and it leaves the storm\'s side of the frame open', () => {
    for (const [W, H] of [[852, 393], [704, 396], [560, 320], [1100, 380]] as const) {
      const frame = frameLayout(W, H, { top: 0, right: 0, bottom: 0, left: 0 });
      expect(frame.layout).toBe('short');
      expect(sheetFromLeft(frame.layout)).toBe(true);
      const box = shortPanel(frame);
      expect([box.x, box.y]).toEqual([frame.margin, SHORT_PANEL.top]);
      expect(box.y + box.height).toBe(H - frame.margin);
      expect(box.width).toBeGreaterThanOrEqual(SHORT_PANEL.least);
      expect(box.width).toBeLessThanOrEqual(SHORT_PANEL.most);
      // At least four tenths of the frame stay clear of the panel, at its right.
      expect(W - (box.x + box.width)).toBeGreaterThanOrEqual(0.4 * W);
      expect(sheetShift(frame, box, 1)).toEqual({ x: 0, y: 0 });
      expect(sheetShift(frame, box, 0)).toEqual({ x: -(box.x + box.width + SHEET_SHADOW_REACH), y: 0 });
      // No finger's hold on a panel: where a phone's sheet was left does not move it.
      expect(sheetPlace(frame, box, 1, 200)).toEqual({ x: 0, y: 0 });
    }
    expect(sheetFromLeft('iphone')).toBe(false);
    expect(sheetFromLeft('glance')).toBe(false);
  });
  it('a sheet a finger left lower leaves from there: no way back up to its rest first (8.4, Leaves)', () => {
    const phone = { x: 0, y: 371, width: 393, height: 481 };
    holdSheet(200);
    expect(sheetHeld()).toBe(200);
    // Leaving, the sheet drawn anew begins where it was held; arriving, at its rest.
    expect(sheetHeldIn(sheetMove(moveAt('#/warning', '#/storm', 0)))).toBe(200);
    expect(sheetHeldIn(sheetMove(moveAt('#/storm', '#/warning', 0)))).toBe(0);
    expect(sheetHeldIn(null)).toBe(0);
    // At the start of its way it is seen where the finger left it, at the end off the frame with its shadow, never above where it began.
    expect(sheetPlace(iphone, phone, 1, 200)).toEqual({ x: 0, y: 200 });
    expect(sheetPlace(iphone, phone, 0, 200)).toEqual({ x: 0, y: 852 - 371 + SHEET_SHADOW_REACH });
    for (const way of [0.9, 0.5, 0.1]) expect(sheetPlace(iphone, phone, way, 200).y).toBeGreaterThan(200);
    // A raised sheet (under 0) goes the longer way and ends at the same place.
    expect(sheetPlace(iphone, phone, 1, -150)).toEqual({ x: 0, y: -150 });
    expect(sheetPlace(iphone, phone, 0, -150)).toEqual({ x: 0, y: 852 - 371 + SHEET_SHADOW_REACH });
    // Desktop and iPad drag nothing.
    expect(sheetPlace(desktop, { x: 44, y: 110, width: 520, height: 600 }, 0.5, 200)).toEqual(sheetShift(desktop, { x: 44, y: 110, width: 520, height: 600 }, 0.5));
    holdSheet(Number.NaN);
    expect(sheetHeld()).toBe(0);
  });
  it('a sheet let go below its rest goes on down fast at first: three quarters of what is left in the first beat', () => {
    // Closed where it rests, it leaves as it came, run backwards: a quarter of the way in the first beat.
    holdSheet(0);
    expect(sheetMove(moveAt('#/warning', '#/storm', 1))!.way).toBeCloseTo(0.75, 9);
    // Let go low, the same instant finds it three quarters gone, and it never turns back.
    holdSheet(160);
    const ways = [0, 0.25, 0.5, 1, 1.5, 1.99].map((beats) => sheetMove(moveAt('#/warning', '#/storm', beats))!.way);
    expect(ways[0]).toBe(1);
    expect(ways[3]).toBeCloseTo(0.25, 9);
    for (let i = 1; i < ways.length; i++) expect(ways[i]).toBeLessThan(ways[i - 1]!);
    expect(ways[ways.length - 1]).toBeLessThan(0.001);
    // What only Storm's side has still comes back over the second beat, and an arriving sheet is not changed by a hold.
    expect([0, 1, 1.5].map((beats) => sheetMove(moveAt('#/warning', '#/storm', beats))!.goes)).toEqual([0, 0, 0.5]);
    expect(sheetMove(moveAt('#/storm', '#/warning', 1))!.way).toBeCloseTo(0.75, 9);
    // A raised sheet (under 0) is closed by its cross, not let go: it leaves as it came.
    holdSheet(-150);
    expect(sheetMove(moveAt('#/warning', '#/storm', 1))!.way).toBeCloseTo(0.75, 9);
    holdSheet(0);
  });
  it('a phone\'s tab pill, which the Warning\'s side has not, goes with Storm\'s parts; Desktop\'s stays', () => {
    expect(sheetLeaves(moveAt('#/storm', '#/warning', 0.5), on('#/storm'), iphone)).toEqual({ tabPill: 0.5, bottomRow: 1 });
    expect(sheetLeaves(moveAt('#/storm', '#/warning', 0.5), on('#/storm'), desktop)).toEqual({ tabPill: 1, bottomRow: 1 });
    expect(sheetLeaves(moveAt('#/storm', '#/warning', 0.5), on('#/warning'), iphone)).toEqual({ tabPill: 1, bottomRow: 1 });
    expect(sheetLeaves(null, on('#/storm'), iphone)).toEqual({ tabPill: 1, bottomRow: 1 });
  });
  it('the screens\' word: a part of the Warning\'s side asked by its name is whole through the move; the type, asked with no name, comes over the second beat', () => {
    for (const beats of [0.5, 1, 1.5]) {
      expect(partShown(moveAt('#/storm', '#/warning', beats), on('#/warning'), 'own:sheet')).toBe(1);
      expect(partShown(moveAt('#/storm', '#/warning', beats), on('#/warning'), 'own:rod-top')).toBe(1);
    }
    expect(partShown(moveAt('#/storm', '#/warning', 1), on('#/warning'))).toBe(0);
    expect(partShown(moveAt('#/storm', '#/warning', 1.5), on('#/warning'))).toBeCloseTo(0.5, 9);
  });
});
