// LAB (Dec 14, 2026): place to place dips inside its own beat (kit/spec/MOTION.md 9.3, "Beat 2: ... the numbers cross-fade"; the lead's
// line of 11:32 AM MT on Denver to Nampa: two temperatures stood one over the other). The words that are a place's own (the hero, the
// place, the hours, the days, the readings' values) go out over the first half of beat 2 and the new place's come in over its second, so
// no two numbers stand at one place; a reading's label is the same at both places and keeps the cross. src/ui/screens/shared/move.tsx.
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { parseAddress } from '../src/app/address';
import { moveNow, moverOfMove, type MoveNow } from '../src/motion';
import { partSame, partShown } from '../src/ui/screens/shared/move';

const BEAT = 0.25; // of a bar
const CONFIG = JSON.parse(readFileSync('config/showcase.json', 'utf8'));
const at = (hash: string) => ({ address: parseAddress(hash, CONFIG), layout: 'ipad' as const });
const moveAt = (from: string, to: string, beats: number): MoveNow | null => moveNow(moverOfMove(at(from), at(to), 8), 8 + beats * BEAT);
const on = (hash: string) => parseAddress(hash, CONFIG);
const near = (x: number, y: number) => expect(Math.abs(x - y)).toBeLessThan(1e-6);
const [A, B] = ['#/?place=denver-co', '#/?place=nampa-id'];
/** The parts whose words are a place's own. */
const OWN = ['hero', 'place', 'headline', 'hour:3', 'day:2', 'reading:wind', 'fact:sunset', 'own:now-mark'];
/** Sixtieths of a beat through the bar: every frame of the live rate. */
const FRAMES = Array.from({ length: 241 }, (_, i) => i / 60);

describe('place to place: the place\'s own words dip inside beat 2', () => {
  it.each(OWN)('%s: the side left is whole through beat 1, out over the first half of beat 2; the new side comes over the second half and is whole from beat 3', (part) => {
    expect(partShown(moveAt(A, B, 0.5), on(A), part)).toBe(1);
    expect(partShown(moveAt(A, B, 0.5), on(B), part)).toBe(0);
    near(partShown(moveAt(A, B, 1.25), on(A), part), 0.5);
    expect(partShown(moveAt(A, B, 1.25), on(B), part)).toBe(0);
    expect(partShown(moveAt(A, B, 1.5), on(A), part)).toBe(0);
    expect(partShown(moveAt(A, B, 1.5), on(B), part)).toBe(0);
    expect(partShown(moveAt(A, B, 1.75), on(A), part)).toBe(0);
    near(partShown(moveAt(A, B, 1.75), on(B), part), 0.5);
    expect(partShown(moveAt(A, B, 2.25), on(B), part)).toBe(1);
    expect(partShown(moveAt(A, B, 3.5), on(B), part)).toBe(1);
  });

  it.each(OWN)('%s: on no frame of the bar are both sides there, and neither steps by more than a thirtieth a frame', (part) => {
    let before: [number, number] | null = null;
    for (const beats of FRAMES) {
      const move = moveAt(A, B, beats);
      const now: [number, number] = [partShown(move, on(A), part), partShown(move, on(B), part)];
      if (move) expect(Math.min(now[0], now[1]), `beat ${beats}`).toBe(0);
      if (before && move) for (const side of [0, 1]) expect(Math.abs(now[side] - before[side]), `beat ${beats}`).toBeLessThanOrEqual(1 / 30 + 1e-9);
      before = move ? now : null;
    }
  });

  it('whoever asks with no part\'s name keeps the cross through beat 2 (the frame\'s cross of the two sides, the shade, a screen\'s icons)', () => {
    for (const beats of [1.25, 1.5, 1.75]) {
      near(partShown(moveAt(A, B, beats), on(A)), 2 - beats);
      near(partShown(moveAt(A, B, beats), on(B)), beats - 1);
    }
  });

  it('a reading\'s label is the same at both places and keeps the cross while its value dips', () => {
    for (const part of ['reading:wind', 'fact:sunset']) {
      expect(partSame(moveAt(A, B, 1.5), on(A), part)).toEqual({ words: 'label', shown: 0.5 });
      expect(partSame(moveAt(A, B, 1.5), on(B), part)).toEqual({ words: 'label', shown: 0.5 });
      // Outside beat 2 the part is one thing again.
      expect(partSame(moveAt(A, B, 0.5), on(A), part)).toBeNull();
      expect(partSame(moveAt(A, B, 2.5), on(B), part)).toBeNull();
    }
    // The hero, the place's name and the hours are the place's own: nothing of them keeps the cross.
    for (const part of ['hero', 'place', 'hour:3', 'day:2']) expect(partSame(moveAt(A, B, 1.5), on(A), part)).toBeNull();
  });

  it('a title or a drawing (the ring, a chart) is no word of the place and keeps the cross', () => {
    for (const part of ['title', 'own:ring', 'own:chart']) near(partShown(moveAt(A, B, 1.5), on(A), part), 0.5);
  });

  it('on the Map place to place leaves the chips and the headline where they are, as before', () => {
    expect(partShown(moveAt('#/map?place=denver-co', '#/map?place=nampa-id', 1.5), on('#/map?place=denver-co'), 'headline')).toBe(1);
  });
});
