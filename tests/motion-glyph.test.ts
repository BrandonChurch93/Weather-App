// The reading's glyph carried from Now to its instrument and back (kit/spec/MOTION.md, 9.4, "Now to Wind, Humidity,
// Pressure or Sun"; the lead's ruling D256 i 3; src/motion/glyph.ts): one object of the move, whole on its way to the
// instrument's middle in beats 1 and 2, clouding into the instrument over beats 3 and 4, and in no frame of the move gone.
import { describe, expect, it } from 'vitest';
import type { WorldIcon, WorldObject } from '../src/core/frame';
import * as motion from '../src/motion';

const FRAMES_PER_BEAT = 60;
const START_BARS = 5;
const BEATS = 4;
/** Easing at its fastest against a plain line, with room (tests/motion-stage.test.ts). */
const FASTEST = 4.2;
const INSTRUMENTS: Record<string, string> = { wind: 'wind', humidity: 'drop', pressure: 'gauge', sun: 'sunset' };

const statesOf = (from: string, to: string) => {
  const move = motion.screenMove(from, to);
  expect(move.lengthBeats).toBe(BEATS);
  return Array.from({ length: BEATS * FRAMES_PER_BEAT + 1 }, (_, f) => {
    const beat = f / FRAMES_PER_BEAT;
    const state = motion.moveState(move, START_BARS, START_BARS + beat / BEATS, { film: true });
    return { beat, carry: motion.glyphCarry(move, state), instrument: state.travels.find((one) => one.name === 'instrument')?.glass ?? null };
  });
};

describe('the glyph carried between Now and an instrument (9.4)', () => {
  it('Now to each instrument: whole to the middle by the end of beat 2, then it clouds into the instrument; it never steps and something of it stands in every frame', () => {
    for (const [instrument, code] of Object.entries(INSTRUMENTS)) {
      const states = statesOf('now', instrument);
      const wrong: string[] = [];
      let before = states[0].carry;
      expect(before).toEqual({ instrument, code, home: 'from', way: 0, phase: 1 });
      for (const { beat, carry, instrument: forming } of states.slice(1, -1)) {
        if (!carry || !before) { wrong.push(`${instrument}, beat ${beat}: no glyph`); continue; }
        if (carry.way < before.way || carry.way - before.way > FASTEST / (2 * FRAMES_PER_BEAT)) wrong.push(`${instrument}, beat ${beat}: the way steps ${carry.way - before.way}`);
        if (carry.phase > before.phase || before.phase - carry.phase > FASTEST / (2 * FRAMES_PER_BEAT)) wrong.push(`${instrument}, beat ${beat}: the phase steps ${before.phase - carry.phase}`);
        if (beat <= 2 && carry.phase !== 1) wrong.push(`${instrument}, beat ${beat}: it is not whole on its way (${carry.phase})`);
        if (beat >= 2 && carry.way !== 1) wrong.push(`${instrument}, beat ${beat}: it is not at the middle (${carry.way})`);
        // Something of it stands in every frame of the move, and by the time half of it has clouded the instrument's vapour has gathered whole.
        if (carry.phase <= 0) wrong.push(`${instrument}, beat ${beat}: it is gone before the move ends`);
        if (carry.phase <= 0.5 && forming?.vapour !== 1) wrong.push(`${instrument}, beat ${beat}: half of it is gone before the instrument's vapour has gathered (${forming?.vapour})`);
        before = carry;
      }
      expect(wrong).toEqual([]);
      // In the last frame before the end almost nothing of it stands, and at the end the move carries none: the instrument's own face stands.
      expect(before?.phase).toBeLessThan(FASTEST / (2 * FRAMES_PER_BEAT));
      expect(states[states.length - 1].carry).toBeNull();
    }
  });

  it('an instrument to Now: the same run the other way, clearing out of the instrument in beats 1 and 2 and travelling home in beats 3 and 4', () => {
    const states = statesOf('wind', 'now');
    expect(states[0].carry).toEqual({ instrument: 'wind', code: 'wind', home: 'to', way: 1, phase: 0 });
    let before = states[0].carry!;
    for (const { beat, carry } of states.slice(1, -1)) {
      expect(carry, `beat ${beat}`).not.toBeNull();
      expect(carry!.phase).toBeGreaterThanOrEqual(before.phase);
      expect(carry!.way).toBeLessThanOrEqual(before.way);
      expect(before.way - carry!.way).toBeLessThanOrEqual(FASTEST / (2 * FRAMES_PER_BEAT));
      if (beat <= 2) expect(carry!.way).toBe(1);
      if (beat >= 2) expect(carry!.phase).toBe(1);
      before = carry!;
    }
    expect(before.way).toBeLessThan(FASTEST / (2 * FRAMES_PER_BEAT));
  });

  it('a move that carries no glyph gives none', () => {
    for (const [from, to] of [['now', 'week'], ['now', 'tonight'], ['wind', 'humidity'], ['now', 'map']]) {
      const move = motion.screenMove(from, to);
      expect(motion.glyphCarry(move, motion.moveState(move, START_BARS, START_BARS + 0.5, { film: true }))).toBeNull();
    }
  });

  it("the carried glyph among the frame's icons: Now's own on the first frame, at the middle at the end of its way, its size and id kept", () => {
    const icon = (id: string, x: number): WorldIcon => ({ id, rect: { x, y: 300, width: 24, height: 20 }, code: 'wind', state: 'rest', phase: 1 });
    const home = icon(motion.readingGlyphId('wind'), 100);
    const face = [icon('search-field:glyph', 10), home, icon('reading:sun:glyph', 400)];
    const carry = (way: number, phase: number): motion.GlyphCarry => ({ instrument: 'wind', code: 'wind', home: 'from', way, phase });
    const middle = { xPx: 700, yPx: 400 };
    expect(motion.withGlyphCarried(face, home, middle, carry(0, 1))).toEqual(face);
    const half = motion.withGlyphCarried(face, home, middle, carry(0.5, 1));
    expect(half.map((one) => one.id)).toEqual(face.map((one) => one.id));
    expect(half[1].rect).toEqual({ x: (112 + 700) / 2 - 12, y: (310 + 400) / 2 - 10, width: 24, height: 20 });
    expect([half[0], half[2]]).toEqual([face[0], face[2]]);
    // On the instrument's face, which has no such icon, it is added last.
    const there = motion.withGlyphCarried([icon('title:glyph', 50)], home, middle, carry(1, 0.25));
    expect(there).toHaveLength(2);
    expect(there[1]).toEqual({ ...home, rect: { x: 688, y: 390, width: 24, height: 20 }, phase: 0.25 });
    // The middle not in view: it stays home.
    expect(motion.withGlyphCarried(face, home, null, carry(0.5, 1))[1].rect).toEqual(home.rect);
  });

  it("the instrument's middle is the middle of the box that holds its own objects", () => {
    const object = (id: string, at: readonly [number, number, number], box: readonly [number, number, number]): WorldObject => ({
      id, part: 'made-up', unit: 'wind', at: { position: at, rotation: [0, 0, 0], scale: [1, 1, 1] }, box: [box[0], box[1], box[2]], values: {},
    });
    const objects = [object('world.sky', [0, 50, 0], [100, 100, 100]), object('wind.ring', [1, 0.5, 0], [0.4, 0.2, 0.4]), object('wind.arrow', [1, 0.5, 0], [0.02, 0.6, 0.02])];
    expect(motion.heroMiddle(objects, 'wind')).toEqual([1, 0.5, 0]);
    expect(motion.heroMiddle(objects, 'sun')).toBeNull();
  });
});
