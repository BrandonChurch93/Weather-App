// The ring's own type in a kind move (the lead's ruling of Dec 8, 2026, 7:14 PM MT; kit/spec/MOTION.md 9.3, Kind to
// kind, names no beat for the type): the hours with their degrees (`hour:`) and the word NOW (`own:now-mark`) dip,
// centred on the move's half, where the ring's icons change. The side left goes out over the half beat before the
// half and the side arrived at comes in over the half beat after it. So two numbers of the ring never stand one
// over the other, and the word never stands at the new end's place while the icons stand at the old end's.
// Since Dec 11, 2026 the hero, the days, the readings and the like dip the same way (the lead saw the hero's
// 84 over 82 midway); a title and a drawing keep their cross through the beat the vapour moves, and place to place
// dips inside its own beat (the lead's D1819; tests/screens-place-dip.test.ts). Inside a part that dips, the words that are
// the same on both sides keep the cross: a label, the place's name, and the place's whole line and a day's name
// where the two kinds stand at one moment (the lead's fault rows of 6:10 PM MT that day).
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
/** How much of the words of that part that are the same on both sides is there (`partSame`), with the class that names them; null where the part is one thing. */
function same(move: MoveNow | null, hash: string, name: string): { words: string; shown: number; value: number; same: number; box: number } | null {
  const part = { name, at: { x: 0, y: 0 }, content: createElement('b', null, name) } as unknown as ScreenPart;
  const markup = renderToStaticMarkup(createElement(Fragment, null, inMove({ move, address: on(hash) } as unknown as ScreenProps, [part])[0]!.content));
  const said = /data-same="([\d.]+)"/.exec(markup);
  if (!said) return null;
  const read = (what: RegExp) => Number(what.exec(markup)?.[1] ?? 1);
  return { words: /class="[^"]*?(dipLabel|dipDate|dipBar|dipChip)/.exec(markup)?.[1] ?? '', shown: Number(said[1]), value: read(/--dip-value:([\d.]+)/), same: read(/--dip-same:([\d.]+)/), box: read(/opacity:([\d.]+)/) };
}
const near = (x: number, y: number) => expect(Math.abs(x - y)).toBeLessThan(1e-3);

// Restated Dec 11, 2026 (the lead's ruling of 7:01 PM MT, "a word whose text is the same before and after stands"): the new end was
// partly_cloudy_night, which stands at clear_night's own moment (config/showcase.json), where the hours' words and the word NOW are the
// same on both sides and now keep the cross. The ring's whole dip is pinned between two moments: stars stands three hours later.
const [OLD, NEW] = ['#/?kind=clear_night', '#/?kind=stars'];
/** Two kinds that stand at one moment. */
const ONE = ['#/?kind=clear_night', '#/?kind=partly_cloudy_night'] as const;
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
  // Restated again Dec 11, 2026 (the lead's fault rows of 6:10 PM MT): 'place' left this list. Between two kinds that stand at one moment
  // its line is the same on both sides and crosses whole, and between two moments its name keeps the cross; a line further down says so.
  it('the hero, the days and the readings dip with the ring: two numbers never stand at once', () => {
    for (const name of ['hero', 'headline', 'day:2', 'reading:wind', 'fact:0', 'own:reading', 'own:readings', 'own:sentence', 'own:warning']) {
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
  // The lead's ruling D1819 (Dec 14, 2026, 11:56 AM MT; tests/screens-place-dip.test.ts): place to place dips inside its own beat. These two lines said the cross before.
  it('place to place dips the ring\'s type inside beat 2: neither side at the half (the lead\'s D1819, in the beat MOTION 9.3 names for the numbers)', () => {
    const swipe = (beats: number) => moveAt('#/?place=denver-co', '#/?place=nampa-id', beats);
    for (const name of RING) {
      near(shown(swipe(1.25), '#/?place=denver-co', name), 0.5);
      near(shown(swipe(1.5), '#/?place=denver-co', name), 0);
      near(shown(swipe(1.5), '#/?place=nampa-id', name), 0);
      near(shown(swipe(1.75), '#/?place=nampa-id', name), 0.5);
    }
  });
  it('place to place: of every part that dips in a change of kind one side alone is there, and only a reading\'s label is marked the same', () => {
    const [a, b] = ['#/?place=denver-co', '#/?place=nampa-id'];
    for (const name of ['hero', 'place', 'headline', 'day:2', 'reading:wind', 'fact:0', 'own:reading', 'own:readings', 'own:sentence', 'own:warning', 'hour:3']) for (const beats of [1.25, 1.5, 1.75]) {
      expect(Math.min(shown(moveAt(a, b, beats), a, name), shown(moveAt(a, b, beats), b, name)), name).toBe(0);
      // D1819: the label stands, drawn by the side left until the beat's half and by the side arrived at from it; with no values told only the copy's own labels are known.
      const side = beats < 1.5 ? a : b;
      if (/^(reading:|fact:)/.test(name) && beats !== 1.5) expect(same(moveAt(a, b, beats), side, name), name).toMatchObject({ words: 'dipLabel', same: 1, box: 1 });
      else if (beats !== 1.5) expect(same(moveAt(a, b, beats), side, name), name).toBeNull();
    }
  });
  it('a reading\'s and a fact\'s label keep the cross while the value dips; the box stands at the greater share and the type\'s sheet brings each down to its own', () => {
    for (const name of ['reading:wind', 'reading:humidity', 'fact:0']) for (const [a, b] of [ONE, ['#/?kind=smoke', '#/?kind=snow']] as const) {
      for (const beats of INSTANTS) {
        const move = moveAt(a, b, beats);
        const [old, come] = [same(move, a, name), same(move, b, name)];
        const [oldValue, comeValue] = [shown(move, a, name), shown(move, b, name)];
        // The labels cross: where either side says them, the two sum to one.
        if (old || come) near((old?.shown ?? oldValue) + (come?.shown ?? comeValue), 1);
        for (const [side, value] of [[old, oldValue], [come, comeValue]] as const) {
          if (!side) continue;
          expect(side.words).toBe('dipLabel');
          near(side.box, Math.max(side.shown, value));
          near(side.box * side.value, value);
          near(side.box * side.same, side.shown);
        }
      }
      // At the move's half no value stands and the new side's label stands whole.
      const half = moveAt(a, b, 2);
      expect(shown(half, a, name)).toBe(0);
      expect(shown(half, b, name)).toBe(0);
      near(same(half, b, name)!.shown, 1);
      near(same(moveAt(a, b, 1.5), a, name)!.shown, 0.5);
      near(same(moveAt(a, b, 1.5), b, name)!.shown, 0.5);
    }
  });
  it('where the two kinds stand at one moment the place\'s line crosses whole and a day\'s name keeps the cross; at two moments the name of the place keeps it, its date dips, and a day dips whole', () => {
    // config/showcase.json: clear_night and partly_cloudy_night stand on June 19 at 04:00 UTC; smoke and sunny on June 18 at 19:00 UTC; snow on January 15.
    for (const [a, b] of [ONE, ['#/?kind=smoke', '#/?kind=sunny']] as const) {
      for (const beats of [1.25, 1.5, 1.75]) {
        near(shown(moveAt(a, b, beats), a, 'place') + shown(moveAt(a, b, beats), b, 'place'), 1);
        expect(same(moveAt(a, b, beats), a, 'place')).toBeNull();
        expect(same(moveAt(a, b, beats), a, 'day:2')!.words).toBe('dipLabel');
        near(same(moveAt(a, b, beats), a, 'day:2')!.shown + same(moveAt(a, b, beats), b, 'day:2')!.shown, 1);
      }
      expect(shown(moveAt(a, b, 2), b, 'place')).toBe(1);
    }
    const [a, b] = ['#/?kind=smoke', '#/?kind=snow'];
    for (const beats of [1.25, 1.5, 1.75]) {
      expect(same(moveAt(a, b, beats), a, 'place')!.words).toBe('dipDate');
      near(same(moveAt(a, b, beats), a, 'place')!.shown + same(moveAt(a, b, beats), b, 'place')!.shown, 1);
      expect(same(moveAt(a, b, beats), a, 'day:2')).toBeNull();
    }
    for (const beats of INSTANTS) expect(Math.min(shown(moveAt(a, b, beats), a, 'place'), shown(moveAt(a, b, beats), b, 'place')), `the date at ${beats} beats`).toBe(0);
    for (const beats of INSTANTS) expect(Math.min(shown(moveAt(a, b, beats), a, 'day:2'), shown(moveAt(a, b, beats), b, 'day:2')), `the day at ${beats} beats`).toBe(0);
    near(same(moveAt(a, b, 2), b, 'place')!.shown, 1);
  });
  // The lead's ruling of Dec 11, 2026, 7:01 PM MT: "a word whose text is the same before and after stands; only changed words dip".
  it('at one moment an hour\'s word keeps the cross while its degrees dip and the word NOW crosses whole; at two moments the hour and the word dip whole', () => {
    // config/showcase.json: clear_night and partly_cloudy_night stand at one moment; stars stands three hours later.
    const [a, b, later] = ['#/?kind=clear_night', '#/?kind=partly_cloudy_night', '#/?kind=stars'];
    for (const beats of [1.25, 1.5, 1.75]) {
      for (const name of ['hour:0', 'hour:5']) {
        expect(same(moveAt(a, b, beats), a, name)!.words).toBe('dipLabel');
        near(same(moveAt(a, b, beats), a, name)!.shown + same(moveAt(a, b, beats), b, name)!.shown, 1);
        expect(same(moveAt(a, later, beats), a, name)).toBeNull();
      }
      near(shown(moveAt(a, b, beats), a, 'own:now-mark') + shown(moveAt(a, b, beats), b, 'own:now-mark'), 1);
      expect(same(moveAt(a, b, beats), a, 'own:now-mark')).toBeNull();
    }
    for (const beats of INSTANTS) {
      // The degrees never stand twice, at one moment or at two; at two moments neither does the word NOW.
      for (const to of [b, later]) for (const name of ['hour:0', 'hour:5']) expect(Math.min(shown(moveAt(a, to, beats), a, name), shown(moveAt(a, to, beats), to, name)), `${name} at ${beats} beats`).toBe(0);
      expect(Math.min(shown(moveAt(a, later, beats), a, 'own:now-mark'), shown(moveAt(a, later, beats), later, 'own:now-mark')), `NOW at ${beats} beats`).toBe(0);
    }
    near(same(moveAt(a, b, 2), b, 'hour:0')!.shown, 1);
    expect(shown(moveAt(a, b, 2), b, 'own:now-mark')).toBe(1);
  });
  it('between two moments the hours dip whole, and the hero, the headline and a reading page\'s value dip whole always: no word of theirs is marked as the same', () => {
    for (const name of ['hero', 'headline', 'hour:0', 'hour:5', 'own:now-mark', 'own:reading', 'own:sentence', 'own:warning']) for (const beats of INSTANTS) expect(same(turn(beats), beats < 2 ? OLD : NEW, name), `${name} at ${beats} beats`).toBeNull();
  });
  it('under reduced motion the ring\'s type goes and comes with the page\'s one fade', () => {
    for (const beats of [0.25, 0.5, 0.75]) for (const side of [OLD, NEW]) expect(shown(moveAt(OLD, NEW, beats, true), side, 'hour:0')).toBe(shown(moveAt(OLD, NEW, beats, true), side, 'hero'));
    // At one moment too: the page's one fade takes every word, and none is marked as the same.
    for (const beats of [0.25, 0.5, 0.75]) for (const side of ONE) for (const name of ['hour:0', 'own:now-mark', 'place', 'reading:wind', 'day:2']) {
      expect(shown(moveAt(ONE[0], ONE[1], beats, true), side, name)).toBe(shown(moveAt(ONE[0], ONE[1], beats, true), side, 'hero'));
      expect(same(moveAt(ONE[0], ONE[1], beats, true), side, name)).toBeNull();
    }
  });
});

// The Map in a change of kind (fault 452, MEASURED on main 31467572 on Desktop from rain to snow: the date, the stamp's hour, the bar's
// hours and the town's degrees and note all changed between two stills one 32nd of the bar apart, at the half). The frame draws one
// side of the Map at a time, so nothing crosses: the parts whose words change dip, and what is the same on both sides stands whole.
describe('the Map\'s type in a kind move', () => {
  const [A, B] = ['#/map?kind=rain', '#/map?kind=snow'];
  const ONE_MAP = ['#/map?kind=rain', '#/map?kind=fog'] as const;
  const DIPS = ['headline', 'place', 'time-bar', 'chip:denver'];
  const STANDS = ['layer-row', 'own:legend', 'own:storm-pointer:a'];
  it('the frame draws one side at a time, and no word of a part that dips is there on both', () => {
    for (const beats of INSTANTS) {
      const move = moveAt(A, B, beats);
      expect(crossOther(move, on(A)), `at ${beats} beats`).toBeNull();
      expect(crossOther(move, on(B)), `at ${beats} beats`).toBeNull();
      for (const name of DIPS) expect(Math.min(shown(move, A, name), shown(move, B, name)), `${name} at ${beats} beats`).toBe(0);
      for (const name of STANDS) for (const side of [A, B]) expect(shown(move, side, name), `${name} at ${beats} beats`).toBe(1);
    }
  });
  it('the side left is whole to the middle of the vapour\'s beat and gone at the half; the side arrived at comes over the half beat after it', () => {
    for (const name of DIPS) {
      for (const beats of [0, 1, 1.5]) expect(shown(moveAt(A, B, beats), A, name)).toBe(1);
      expect(shown(moveAt(A, B, 1.75), A, name)).toBeGreaterThan(0);
      expect(shown(moveAt(A, B, 1.75), A, name)).toBeLessThan(1);
      expect(shown(moveAt(A, B, 2), B, name)).toBe(0);
      expect(shown(moveAt(A, B, 2.25), B, name)).toBeGreaterThan(0);
      expect(shown(moveAt(A, B, 2.25), B, name)).toBeLessThan(1);
      for (const beats of [2.5, 3, 3.9375]) expect(shown(moveAt(A, B, beats), B, name)).toBe(1);
    }
  });
  it('inside a part that dips, what is the same on both sides stands whole: the view\'s name, the bar but its hours, a town\'s name', () => {
    for (const [side, beats] of [[A, 1.75], [B, 2.25]] as const) {
      const move = moveAt(A, B, beats);
      for (const [name, words] of [['place', 'dipDate'], ['time-bar', 'dipBar'], ['chip:denver', 'dipChip']] as const) {
        const one = same(move, side, name)!;
        expect(one.words).toBe(words);
        expect(one.shown).toBe(1);
        expect(one.same).toBe(1);
        expect(one.box).toBe(1);
        expect(one.value).toBeGreaterThan(0);
        expect(one.value).toBeLessThan(1);
      }
      // Between two moments the stamp's hour changes: the headline's part dips whole.
      expect(same(move, side, 'headline')).toBeNull();
      expect(shown(move, side, 'headline')).toBeLessThan(1);
    }
  });
  it('where the two kinds stand at one moment the date and the bar\'s hours stand, and the stamp stands while the headline under it dips', () => {
    for (const beats of INSTANTS) for (const side of ONE_MAP) for (const name of ['place', 'time-bar']) expect(shown(moveAt(ONE_MAP[0], ONE_MAP[1], beats), side, name), `${name} at ${beats} beats`).toBe(1);
    const move = moveAt(ONE_MAP[0], ONE_MAP[1], 1.75);
    expect(same(move, ONE_MAP[0], 'headline')!.words).toBe('dipLabel');
    expect(same(move, ONE_MAP[0], 'headline')!.same).toBe(1);
    expect(same(move, ONE_MAP[0], 'chip:denver')!.words).toBe('dipChip');
    expect(same(move, ONE_MAP[0], 'place')).toBeNull();
  });
  it('under reduced motion the same parts go over the first half of the one fade and come over the second; a change of place on the Map moves no word', () => {
    for (const name of DIPS) {
      expect(shown(moveAt(A, B, 0.25, true), A, name)).toBeGreaterThan(0);
      expect(shown(moveAt(A, B, 0.25, true), A, name)).toBeLessThan(1);
      expect(shown(moveAt(A, B, 0.5, true), A, name)).toBe(0);
      expect(shown(moveAt(A, B, 0.5, true), B, name)).toBe(0);
      expect(shown(moveAt(A, B, 0.75, true), B, name)).toBeGreaterThan(0);
    }
    for (const name of STANDS) for (const beats of [0.25, 0.5, 0.75]) expect(shown(moveAt(A, B, beats, true), A, name)).toBe(1);
    const [here, there] = ['#/map?place=denver-co', '#/map?place=nampa-id'];
    for (const beats of [0.5, 1.5, 2.5]) for (const name of [...DIPS, ...STANDS]) for (const side of [here, there]) expect(shown(moveAt(here, there, beats), side, name), `${name} at ${beats} beats`).toBe(1);
  });
});
