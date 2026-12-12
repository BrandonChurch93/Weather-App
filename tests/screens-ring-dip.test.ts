// The ring's own type in a kind move (the lead's ruling of Dec 8, 2026, 7:14 PM MT; kit/spec/MOTION.md 9.3, Kind to
// kind, names no beat for the type): the hours with their degrees (`hour:`) and the word NOW (`own:now-mark`) dip,
// centred on the move's half, where the ring's icons change. The side left goes out over the half beat before the
// half and the side arrived at comes in over the half beat after it. So two numbers of the ring never stand one
// over the other, and the word never stands at the new end's place while the icons stand at the old end's.
// Since Dec 11, 2026 the hero, the place, the days, the readings and the like dip the same way (the lead saw the hero's
// 84 over 82 midway); a title and a drawing keep their cross through the beat the vapour moves, and place to place
// keeps its cross for every part (line 1130, "the numbers cross-fade").
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { createElement, Fragment } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { parseAddress } from '../src/app/address';
import { moveNow, moverOfMove, moverSettle, type MoveNow } from '../src/motion';
import { crossOther } from '../src/ui/frame/cross';
import type { ScreenPart, ScreenProps } from '../src/ui/screens/contract';
import { inMove } from '../src/ui/screens/shared/move';

const BEAT = 0.25; // of a bar
const CONFIG = JSON.parse(readFileSync('config/showcase.json', 'utf8'));
const on = (hash: string) => parseAddress(hash, CONFIG);
const at = (hash: string) => ({ address: on(hash), layout: 'ipad' as const });
/** The move between two addresses, started on bar 8, at this many beats in. */
const moveAt = (from: string, to: string, beats: number, reducedMotion = false): MoveNow | null => moveNow(moverOfMove(at(from), at(to), 8, { reducedMotion }), 8 + beats * BEAT);
/** How much of a part of this name is there on the screen drawn for `hash`, as the screen hands it to the frame. */
function shown(move: MoveNow | null, hash: string, name: string): number {
  const part = { name, at: { x: 0, y: 0 }, content: createElement('b', null, name) } as unknown as ScreenPart;
  const markup = renderToStaticMarkup(createElement(Fragment, null, inMove({ move, address: on(hash) } as unknown as ScreenProps, [part])[0]!.content));
  const said = /data-shown="([\d.]+)"/.exec(markup);
  return said ? Number(said[1]) : 1;
}
const near = (x: number, y: number) => expect(Math.abs(x - y)).toBeLessThan(1e-3);

const [OLD, NEW] = ['#/?kind=clear_night', '#/?kind=partly_cloudy_night'];
const turn = (beats: number) => moveAt(OLD, NEW, beats);
const RING = ['hour:0', 'hour:5', 'own:now-mark'];
/**
 * Every sixteenth of a beat of the bar while the move stands: 0 to 3.9375 beats. At 4 beats the move has ended, no
 * move is handed (`moveNow`, src/motion/mover.ts) and the page draws the new end alone, so there are no two sides to ask.
 */
const INSTANTS = Array.from({ length: 64 }, (_, i) => i / 16);

describe('the ring\'s own type in a kind move', () => {
  it('two numbers of the ring never stand at once: one side is gone wherever the other is there', () => {
    for (const name of RING) for (const beats of INSTANTS) expect(Math.min(shown(turn(beats), OLD, name), shown(turn(beats), NEW, name)), `${name} at ${beats} beats`).toBe(0);
  });
  it('the word NOW, the hours and their degrees do not stand at the new end\'s place before the move\'s half, nor at the old end\'s after it', () => {
    for (const name of RING) for (const beats of INSTANTS) {
      if (beats <= 2) expect(shown(turn(beats), NEW, name), `${name}, the new end at ${beats} beats`).toBe(0);
      if (beats >= 2) expect(shown(turn(beats), OLD, name), `${name}, the old end at ${beats} beats`).toBe(0);
    }
  });
  it('the move stands from its start to its last sixteenth and not at 4 beats; the ring then draws exactly one number a place, the new end\'s, and none of the old', () => {
    for (const beats of INSTANTS) expect(turn(beats), `${beats} beats`).not.toBeNull();
    const ended = turn(4);
    expect(ended).toBeNull();
    // The page stands on the new end and on no other: the mover, settled at that instant, shows it and runs no move.
    const settled = moverSettle(moverOfMove(at(OLD), at(NEW), 8), 8 + 4 * BEAT);
    expect(settled.legs).toHaveLength(0);
    expect(settled.queued).toBeNull();
    expect(settled.shown.address).toEqual(on(NEW));
    expect(settled.shown.address.kind).not.toBe(on(OLD).kind);
    // No second side is drawn beside the one the page stands on (`crossOther`, the page's own question; src/app/main.tsx, `pageOther`): none of the old.
    expect(crossOther(ended, on(NEW))).toBeNull();
    // And the one side drawn hands the ring's type whole: one number a place, the new end's.
    for (const name of RING) expect(shown(ended, NEW, name), name).toBe(1);
  });
  it('through the move the old end is asked for beside the new only inside the cross, and at the move\'s last sixteenth the new end stands alone and whole', () => {
    for (const beats of INSTANTS) {
      const other = crossOther(turn(beats), on(NEW));
      if (beats <= 1 || beats >= 2) expect(other, `${beats} beats`).toBeNull();
      else expect(other, `${beats} beats`).toEqual(on(OLD));
    }
    for (const name of RING) expect(shown(turn(INSTANTS[INSTANTS.length - 1]!), NEW, name), name).toBe(1);
  });
  it('the dip is half a beat a side, whole before it and after it', () => {
    for (const name of RING) {
      expect(shown(turn(1), OLD, name)).toBe(1);
      expect(shown(turn(1.5), OLD, name)).toBe(1);
      near(shown(turn(1.75), OLD, name), 0.5);
      near(shown(turn(2.25), NEW, name), 0.5);
      expect(shown(turn(2.5), NEW, name)).toBe(1);
      expect(shown(turn(3), NEW, name)).toBe(1);
    }
  });
  it('nothing of it appears or goes in one frame (M11): a sixteenth of a beat moves it by an eighth at the most', () => {
    for (const name of RING) for (const side of [OLD, NEW]) for (let i = 1; i < INSTANTS.length; i++) {
      expect(Math.abs(shown(turn(INSTANTS[i]!), side, name) - shown(turn(INSTANTS[i - 1]!), side, name)), `${name} at ${INSTANTS[i]} beats`).toBeLessThanOrEqual(0.126);
    }
  });
  // Restated Dec 11, 2026 (the lead's ruling of 4:41 PM MT: the hero's two numbers stood one over the other midway, 84 over 82): the hero, the
  // place, the days, the readings and the like dip as the ring's type does; a title and a drawing keep the cross.
  it('the hero, the place, the days and the readings dip with the ring: two numbers never stand at once', () => {
    for (const name of ['hero', 'place', 'headline', 'day:2', 'reading:wind', 'fact:0', 'own:reading', 'own:readings', 'own:sentence', 'own:warning']) {
      for (const beats of INSTANTS) expect(Math.min(shown(turn(beats), OLD, name), shown(turn(beats), NEW, name)), `${name} at ${beats} beats`).toBe(0);
      expect(shown(turn(1.5), OLD, name)).toBe(1);
      near(shown(turn(1.75), OLD, name), 0.5);
      near(shown(turn(2.25), NEW, name), 0.5);
      expect(shown(turn(2.5), NEW, name)).toBe(1);
    }
  });
  it('a title and a drawing keep their cross through the beat the vapour moves', () => {
    for (const name of ['title', 'own:ring', 'own:chart', 'own:hours']) {
      near(shown(turn(1.5), OLD, name), 0.5);
      near(shown(turn(1.5), NEW, name), 0.5);
      near(shown(turn(1.75), OLD, name) + shown(turn(1.75), NEW, name), 1);
    }
  });
  it('place to place keeps its cross for the ring\'s type too (MOTION 9.3, "the numbers cross-fade")', () => {
    const swipe = (beats: number) => moveAt('#/?place=denver-co', '#/?place=nampa-id', beats);
    for (const name of RING) {
      near(shown(swipe(1.5), '#/?place=denver-co', name), 0.5);
      near(shown(swipe(1.5), '#/?place=nampa-id', name), 0.5);
    }
  });
  it('under reduced motion the ring\'s type goes and comes with the page\'s one fade', () => {
    for (const beats of [0.25, 0.5, 0.75]) for (const side of [OLD, NEW]) expect(shown(moveAt(OLD, NEW, beats, true), side, 'hour:0')).toBe(shown(moveAt(OLD, NEW, beats, true), side, 'hero'));
  });
});
