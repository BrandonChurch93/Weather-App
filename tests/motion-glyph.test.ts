// The reading's glyph carried from Now to its instrument and back (kit/spec/MOTION.md, 9.4, "Now to Wind, Humidity,
// Pressure or Sun"; the lead's ruling D256 i 3; src/motion/glyph.ts): one object of the move, whole on its way to the
// instrument's middle late in beat 2, clouding away early in beat 3 (D807 2), and no frame of the move with nothing in it.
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
  // Restated Dec 12, 2026 (fault row 25, D807 2; the interface's keeper): before, the glyph went over the whole of beats 1 and 2
  // and clouded over the whole of beats 3 and 4, so it lay over the leaving showcase from beat 1 and over the instrument's needle
  // to beat 3. It waits at home, goes in the last part of beat 2, stands whole at the middle at the half, and has clouded away
  // early in beat 3. The spans are the moves' table's; the shares inside them are glyph.ts's named settings.
  const LEAVES_AT = 2 * motion.GLYPH_WAITS;
  const GONE_AT = 2 + 2 * motion.GLYPH_CLOUDED_BY;
  const WAY_STEP = FASTEST / (2 * (2 - LEAVES_AT) * FRAMES_PER_BEAT);
  const PHASE_STEP = FASTEST / (2 * (GONE_AT - 2) * FRAMES_PER_BEAT);

  it('Now to each instrument: it waits at home, goes whole to the middle in the last part of beat 2, stands there whole at the half, then clouds away early in beat 3; it never steps', () => {
    expect(LEAVES_AT).toBeGreaterThanOrEqual(1);
    expect(LEAVES_AT).toBeLessThan(2);
    expect(GONE_AT).toBeGreaterThan(2);
    expect(GONE_AT).toBeLessThanOrEqual(2.5);
    for (const [instrument, code] of Object.entries(INSTRUMENTS)) {
      const states = statesOf('now', instrument);
      const wrong: string[] = [];
      let before = states[0].carry;
      expect(before).toEqual({ instrument, code, home: 'from', way: 0, phase: 1 });
      for (const { beat, carry, instrument: forming } of states.slice(1, -1)) {
        if (!carry || !before) { wrong.push(`${instrument}, beat ${beat}: no glyph`); continue; }
        if (carry.way < before.way || carry.way - before.way > WAY_STEP) wrong.push(`${instrument}, beat ${beat}: the way steps ${carry.way - before.way}`);
        if (carry.phase > before.phase || before.phase - carry.phase > PHASE_STEP) wrong.push(`${instrument}, beat ${beat}: the phase steps ${before.phase - carry.phase}`);
        if (beat <= LEAVES_AT && carry.way !== 0) wrong.push(`${instrument}, beat ${beat}: it has left home (${carry.way})`);
        if (beat <= 2 && carry.phase !== 1) wrong.push(`${instrument}, beat ${beat}: it is not whole on its way (${carry.phase})`);
        if (beat >= 2 && carry.way !== 1) wrong.push(`${instrument}, beat ${beat}: it is not at the middle (${carry.way})`);
        if (beat >= GONE_AT && carry.phase !== 0) wrong.push(`${instrument}, beat ${beat}: it still stands on the instrument (${carry.phase})`);
        // No frame with nothing in it: where nothing of the glyph stands, the instrument's vapour has begun to gather.
        if (carry.phase <= 0 && !(forming && forming.vapour > 0)) wrong.push(`${instrument}, beat ${beat}: neither the glyph nor the instrument stands`);
        before = carry;
      }
      expect(wrong).toEqual([]);
      // At the half of the move it is whole and at the middle; at the end the move carries none: the instrument's own face stands.
      expect(states[2 * FRAMES_PER_BEAT].carry).toEqual({ instrument, code, home: 'from', way: 1, phase: 1 });
      expect(states[states.length - 1].carry).toBeNull();
    }
  });

  it('an instrument to Now: the same run the other way, coming out of the instrument late in beat 2 and going home early in beat 3', () => {
    const forward = statesOf('now', 'wind');
    const states = statesOf('wind', 'now');
    expect(states[0].carry).toEqual({ instrument: 'wind', code: 'wind', home: 'to', way: 1, phase: 0 });
    let before = states[0].carry!;
    states.slice(1, -1).forEach(({ beat, carry }, n) => {
      expect(carry, `beat ${beat}`).not.toBeNull();
      expect(carry!.phase).toBeGreaterThanOrEqual(before.phase);
      expect(carry!.way).toBeLessThanOrEqual(before.way);
      expect(before.way - carry!.way).toBeLessThanOrEqual(WAY_STEP);
      if (beat <= 2) expect(carry!.way).toBe(1);
      if (beat >= 2) expect(carry!.phase).toBe(1);
      // What this frame holds is what the run from Now holds as far before its end.
      const other = forward[forward.length - 2 - n].carry!;
      expect(carry!.way).toBeCloseTo(other.way, 9);
      expect(carry!.phase).toBeCloseTo(other.phase, 9);
      before = carry!;
    });
    expect(before.way).toBe(0);
  });

  it('a move that carries no glyph gives none', () => {
    for (const [from, to] of [['now', 'week'], ['now', 'tonight'], ['wind', 'humidity'], ['now', 'map']]) {
      const move = motion.screenMove(from, to);
      expect(motion.glyphCarry(move, motion.moveState(move, START_BARS, START_BARS + 0.5, { film: true }))).toBeNull();
    }
  });

  it("the carried glyph among the frame's icons: Now's own on the first frame, at the middle at the end of its way, its id kept, grown as it goes", () => {
    // Restated Dec 12, 2026 (fault row 25, D801; the interface's keeper, a lab): before, the glyph kept its size, and at the half
    // of the move it stood alone as a speck in the frame. It grows by the square of its way to GLYPH_GROWS times its size about its own middle.
    const icon = (id: string, x: number): WorldIcon => ({ id, rect: { x, y: 300, width: 24, height: 20 }, code: 'wind', state: 'rest', phase: 1 });
    const home = icon(motion.readingGlyphId('wind'), 100);
    const face = [icon('search-field:glyph', 10), home, icon('reading:sun:glyph', 400)];
    const carry = (way: number, phase: number): motion.GlyphCarry => ({ instrument: 'wind', code: 'wind', home: 'from', way, phase });
    const middle = { xPx: 700, yPx: 400 };
    expect(motion.withGlyphCarried(face, home, middle, carry(0, 1))).toEqual(face);
    const half = motion.withGlyphCarried(face, home, middle, carry(0.5, 1));
    expect(half.map((one) => one.id)).toEqual(face.map((one) => one.id));
    const grown = 1 + (motion.GLYPH_GROWS - 1) * 0.5 * 0.5;
    expect(half[1].rect).toEqual({ x: (112 + 700) / 2 - 12 * grown, y: (310 + 400) / 2 - 10 * grown, width: 24 * grown, height: 20 * grown });
    expect([half[0], half[2]]).toEqual([face[0], face[2]]);
    // On the instrument's face, which has no such icon, it is added last.
    const there = motion.withGlyphCarried([icon('title:glyph', 50)], home, middle, carry(1, 0.25));
    expect(there).toHaveLength(2);
    expect(there[1]).toEqual({ ...home, rect: { x: 700 - 12 * motion.GLYPH_GROWS, y: 400 - 10 * motion.GLYPH_GROWS, width: 24 * motion.GLYPH_GROWS, height: 20 * motion.GLYPH_GROWS }, phase: 0.25 });
    // The middle not in view: it stays home, at its own size.
    expect(motion.withGlyphCarried(face, home, null, carry(0.5, 1))[1].rect).toEqual(home.rect);
  });

  it('a home that holds no glyph at rest: the glyph comes over the first share of its way and is whole after it', () => {
    const none: WorldIcon = { id: motion.readingGlyphId('wind'), rect: { x: 100, y: 300, width: 16, height: 16 }, code: 'wind', state: 'rest', phase: 0 };
    const carry = (way: number, phase: number): motion.GlyphCarry => ({ instrument: 'wind', code: 'wind', home: 'from', way, phase });
    const at = (way: number, phase = 1): number => motion.withGlyphCarried([none], none, { xPx: 200, yPx: 400 }, carry(way, phase))[0].phase;
    // The first frame is the face's own: nothing of the glyph stands.
    expect(at(0)).toBe(0);
    expect(at(motion.GLYPH_COMES_BY / 2)).toBeCloseTo(0.5, 9);
    expect(at(motion.GLYPH_COMES_BY)).toBe(1);
    expect(at(1)).toBe(1);
    // Clouding into the instrument is the move's own share, as it is for a glyph that stands at home.
    expect(at(1, 0.25)).toBe(0.25);
    // A glyph that stands at home (Desktop) is whole from the first frame.
    const whole = { ...none, phase: 1 };
    expect(motion.withGlyphCarried([whole], whole, { xPx: 200, yPx: 400 }, carry(0, 1))[0]).toEqual(whole);
    expect(motion.withGlyphCarried([whole], whole, { xPx: 200, yPx: 400 }, carry(0.01, 1))[0].phase).toBe(1);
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
