// The words of Tonight's hours in a move between Now and Tonight (src/ui/screens/shared/move.tsx, `tonightHourWordsShown`): the hour
// sculptures travel to their places over the whole bar and come down through the place their words stand at, so the words come
// after the hours have landed and go before they leave (the lead's ruling of Dec 9, 2026: no icon over type that is still seen).
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { parseAddress } from '../src/app/address';
import { moveNow, moverOfMove, type MoveNow } from '../src/motion';
import { partShown, TONIGHT_HOUR_PARTS, TONIGHT_HOUR_WORDS_BEATS, tonightHourWordsShown } from '../src/ui/screens/shared/move';

const BEAT = 0.25; // of a bar
const BAR_BEATS = 4;
const CONFIG = JSON.parse(readFileSync('config/showcase.json', 'utf8'));
const on = (hash: string) => parseAddress(hash, CONFIG);
const moveAt = (from: string, to: string, beats: number, reducedMotion = false): MoveNow | null =>
  moveNow(moverOfMove({ address: on(from), layout: 'ipad' as const }, { address: on(to), layout: 'ipad' as const }, 8, { reducedMotion }), 8 + beats * BEAT);
const near = (x: number | null, y: number) => expect(Math.abs((x ?? NaN) - y)).toBeLessThan(1e-6);

describe("the words of Tonight's hours in a move between Now and Tonight", () => {
  it('coming, they are not there until the last half beat and whole at the end; the rest of the screen comes over its two beats', () => {
    expect(TONIGHT_HOUR_WORDS_BEATS).toBe(0.5);
    const from = BAR_BEATS - TONIGHT_HOUR_WORDS_BEATS;
    for (const beats of [0, 1, 2, 2.5, 3, from]) expect(tonightHourWordsShown(moveAt('#/', '#/tonight', beats), on('#/tonight')), `beat ${beats}`).toBe(0);
    near(tonightHourWordsShown(moveAt('#/', '#/tonight', from + TONIGHT_HOUR_WORDS_BEATS / 2), on('#/tonight')), 1 / 2);
    near(tonightHourWordsShown(moveAt('#/', '#/tonight', BAR_BEATS - 1e-9), on('#/tonight')), 1);
    // An hour's part wears it; the title keeps the screen's own share.
    for (const beats of [2.5, 3, 3.5, 3.75]) {
      near(partShown(moveAt('#/', '#/tonight', beats), on('#/tonight'), 'hour:3'), tonightHourWordsShown(moveAt('#/', '#/tonight', beats), on('#/tonight')) ?? NaN);
      expect(partShown(moveAt('#/', '#/tonight', beats), on('#/tonight'), 'title')).toBeGreaterThan(partShown(moveAt('#/', '#/tonight', beats), on('#/tonight'), 'hour:3'));
    }
    expect(TONIGHT_HOUR_PARTS.test('hour:0')).toBe(true);
    expect(TONIGHT_HOUR_PARTS.test('hour:12')).toBe(true);
    expect(TONIGHT_HOUR_PARTS.test('hour:3:icon')).toBe(false);
    expect(TONIGHT_HOUR_PARTS.test('own:travel')).toBe(false);
  });

  it('going, they are gone at half a beat, before the hours leave their places', () => {
    expect(tonightHourWordsShown(moveAt('#/tonight', '#/', 0), on('#/tonight'))).toBe(1);
    near(tonightHourWordsShown(moveAt('#/tonight', '#/', TONIGHT_HOUR_WORDS_BEATS / 2), on('#/tonight')), 1 / 2);
    for (const beats of [TONIGHT_HOUR_WORDS_BEATS, 1, 2, 3]) expect(tonightHourWordsShown(moveAt('#/tonight', '#/', beats), on('#/tonight')), `beat ${beats}`).toBe(0);
  });

  it('Now\'s own hours are not these, nor any other move, nor the fade under reduced motion, nor rest', () => {
    expect(tonightHourWordsShown(moveAt('#/', '#/tonight', 3), on('#/'))).toBeNull();
    expect(tonightHourWordsShown(moveAt('#/tonight', '#/wind', 1), on('#/tonight'))).toBeNull();
    expect(tonightHourWordsShown(moveAt('#/week', '#/tonight', 3), on('#/tonight'))).toBeNull();
    expect(tonightHourWordsShown(moveAt('#/', '#/tonight', 0.5, true), on('#/tonight'))).toBeNull();
    expect(tonightHourWordsShown(null, on('#/tonight'))).toBeNull();
    expect(partShown(null, on('#/tonight'), 'hour:3')).toBe(1);
  });
});
