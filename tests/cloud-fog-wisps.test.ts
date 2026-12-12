// Fog's near wisps (kit/spec/MOTION.md 3.12, Leading: "the fog travels across the frame in at least 4 depth layers, each
// at its own speed, the near ones as thin wisps in front of the glass"; "near wisps 12% of the frame's width per beat";
// "near wisps cover no more than 15% of the sculpture"). A first form (order 278, Dec 12, 2026): thinner cards of the
// veil's own kind before the glass whose streaks go twice the veil's lengths a loop.
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { SHEET, VEIL } from '../src/world/vapour/sheet';

const text = readFileSync('src/world/vapour/sheet.ts', 'utf8');
const N = VEIL.wisps;

describe("the fog's near wisps", () => {
  it('close the loop: whole lengths a loop and whole tiles along a card', () => {
    expect(Number.isInteger(N.travel)).toBe(true); expect(Number.isInteger(N.tiles)).toBe(true);
    expect(N.travel).toBeGreaterThan(VEIL.travel);
  });

  it('go faster than the veil, each card by the ratio of the lengths a loop, and stand nearer the eye', () => {
    const way = (travel: number, long: number): number => travel * (1 - SHEET.fade) * long; // the sculpture's widths a loop
    for (const [, , long] of N.cards) for (const [, , veil] of VEIL.cards) expect(way(N.travel, long)).toBeGreaterThan(1.9 * way(VEIL.travel, veil));
    expect(N.before).toBeGreaterThan(VEIL.before);
  });

  it('are thin: each card narrower than every card of the veil, and their widths together under a third of the sculpture\'s height each', () => {
    for (const [, , , wide] of N.cards) { for (const [, , , veil] of VEIL.cards) expect(wide).toBeLessThan(veil); expect(wide).toBeLessThanOrEqual(1 / 3); }
  });

  it('give back a grey share of the horizon\'s light and no more: no lamp of their own', () => {
    for (const [, , , , , share, grey] of N.cards) { expect(grey).toBeGreaterThan(0); expect(grey).toBeLessThanOrEqual(1); expect(share).toBeGreaterThan(0); }
  });

  it('are drawn at high and in a capture alone: medium keeps the bank and one layer, low the bank', () => {
    expect(N.levelFrom.final).toBe(0); expect(N.levelFrom.high).toBe(0);
    expect(N.levelFrom.medium).toBe(N.cards.length); expect(N.levelFrom.low).toBe(N.cards.length);
  });

  it('are laid by the veil\'s own lay in the veil\'s drawer, and a lull thins the veil alone', () => {
    expect(text).toContain('[V.wisps.cards.slice(V.wisps.levelFrom[tier]), V.wisps.travel, V.wisps.tiles, V.wisps.before, arrival]');
    expect(text).toContain('[V.cards.slice(V.levelFrom[tier]), V.travel, V.card[1], V.before, k]');
  });
});
