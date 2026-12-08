// The 22 glyphs (kit/spec/MOTION.md 5; the unit `glyphs`), on numbers: all 22 are made, the lab grid holds them at
// true size, each keeps MOTION 5's limits (what moves travels 1.5 CSS px to 8% of the glyph, a light changes by no
// more than 15%), and the two whose places stand on glass panels are held out of the app's boxes.
import { describe, expect, it } from 'vitest';
import type { WorldFrame } from '../src/core/frame';
import { MOTION } from '../src/world/shared/motion';
import { GLASS_OVER_PASS } from '../src/world/glass/dress';
import { boxPasses, boxesOf, draws, piecesOf, type Moment } from '../src/world/small';
import { swingDeg, turnOf, waveOf } from '../src/world/small/motion';
import { DRAWN_CODES, FINEST_PX, GLYPH, GLYPH_LAB, GLYPH_LAB_VIEW, GLYPH_NAMES, GLYPH_TRAVEL_MOST, HELD_GLYPH_PLACES } from '../src/world/small/settings';
import { staged } from './camera-shared';

const SPAN = 0.02, PX = 30, BEATS = MOTION.loopBars * MOTION.beatsPerBar;
const at = (loop: number, reduced = false): Moment => ({ loop, px: PX, windMph: 9, reduced });
const piece = (code: string, key: string) => piecesOf(code, SPAN, 'small', PX)!.find((one) => one.key === key)!;
/** The greatest and least of a number over a loop, at 400 instants. */
const span = (of: (loop: number) => number): [number, number] => { let low = Infinity, high = -Infinity; for (let k = 0; k < 400; k++) { const v = of(k / 400); low = Math.min(low, v); high = Math.max(high, v); } return [low, high]; };

describe('the 22 glyphs', () => {
  it('all 22 names of MOTION 5 are made, each once', () => {
    expect(GLYPH_NAMES.length).toBe(22);
    expect(new Set(GLYPH_NAMES).size).toBe(22);
    for (const name of GLYPH_NAMES) { expect(DRAWN_CODES as readonly string[], name).toContain(name); expect(piecesOf(name, SPAN, 'small', PX)!.length, name).toBeGreaterThan(0); }
  });
  it('the lab view gives itself the 22 boxes in a grid at true size, whatever boxes the frame gives; no other view does', () => {
    const frame = staged('/', 'desktop'), lab: WorldFrame = { ...frame, format: { ...frame.format, diagnostic: GLYPH_LAB_VIEW }, icons: [{ id: 'now.hour.1.icon', rect: { x: 1120, y: 152, width: 30, height: 30 }, code: 'I12', state: 'rest', phase: 1 }] };
    const boxes = boxesOf(lab);
    expect(boxes.map((box) => box.code)).toEqual([...GLYPH_NAMES]);
    for (const box of boxes) { expect(box.rect.width).toBe(GLYPH_LAB.size); expect(box.rect.height).toBe(GLYPH_LAB.size); }
    expect(GLYPH_LAB.size).toBe(30);
    // No two boxes touch, and the grid stands inside the Desktop frame.
    expect(GLYPH_LAB.across).toBeGreaterThan(GLYPH_LAB.size); expect(GLYPH_LAB.down).toBeGreaterThan(GLYPH_LAB.size);
    expect(Math.max(...boxes.map((box) => box.rect.x + box.rect.width))).toBeLessThanOrEqual(frame.format.width);
    expect(Math.max(...boxes.map((box) => box.rect.y + box.rect.height))).toBeLessThanOrEqual(frame.format.height);
    expect(boxesOf(frame)).toEqual([]);
  });
  it('`search` and `pin` are held out of the app\'s boxes while their places stand on glass panels; every other glyph is drawn where a box is given', () => {
    for (const name of GLYPH_NAMES) expect(draws(name), name).toBe(!HELD_GLYPH_PLACES.includes(name));
  });
  it('a box that names a panel of the interface and is not held is drawn in the pass after the panels, every other in the glass pass; a frame with no such box is in the glass pass alone', () => {
    expect([...HELD_GLYPH_PLACES]).toEqual(['search', 'pin']);
    const icon = (id: string, code: string, panel?: string | null) => ({ id, rect: { x: 100, y: 100, width: 30, height: 30 }, code, state: 'rest', phase: 1, ...(panel === undefined ? {} : { panel }) });
    const frame: WorldFrame = { ...staged('/', 'desktop'), icons: [icon('a', 'search', 'search-field'), icon('b', 'wind'), icon('c', 'pin', null), icon('d', 'I07', 'row')] };
    expect(boxesOf(frame).map((box) => [box.id, box.over])).toEqual([['b', false], ['d', true]]);
    expect(boxPasses(boxesOf(frame))).toEqual(['glass', GLASS_OVER_PASS]);
    // No box on a panel (the held one is no box): the drawer is not in the later pass, so the pipeline copies nothing for it.
    const plain: WorldFrame = { ...frame, icons: [icon('a', 'search', 'search-field'), icon('b', 'wind'), icon('e', 'I07', null)] };
    expect(boxPasses(boxesOf(plain))).toEqual(['glass']);
    expect(boxPasses([])).toEqual(['glass']);
  });
  it('a glyph with an amber body keeps its lights to the hour: each light times the hour\'s share', () => {
    const sum = (code: string, ownShare?: number) => piecesOf(code, SPAN, 'small', PX)!.flatMap((one) => one.lights ? one.lights({ ...at(0.3), ...(ownShare === undefined ? {} : { ownShare }) }) : []).reduce((all, light) => all + light.amount, 0);
    expect([...GLYPH.hourHeld].sort()).toEqual(['I30', 'I31', 'I32', 'I36', 'clock', 'compass', 'gauge', 'star', 'thermometer', 'warning']);
    for (const code of GLYPH.hourHeld) { expect(sum(code), code).toBeGreaterThan(0); expect(sum(code, 0.25), code).toBeCloseTo(sum(code) * 0.25, 9); expect(sum(code, 1), code).toBeCloseTo(sum(code), 9); }
    // A pale gleam is not held: the wind's and the eye's lights are the same at every hour.
    for (const code of ['wind', 'eye']) expect(sum(code, 0.25), code).toBeCloseTo(sum(code), 9);
    // The storms' bolt behind a sun or a moon (I18, I19) is held too, the bolt's own lights alone (settings: STORM_BOLT).
    const bolt = (code: string, ownShare?: number) => piecesOf(code, SPAN, 'small', PX)!.filter((one) => one.key === 'bolt').flatMap((one) => one.lights ? one.lights({ ...at(0.3), ...(ownShare === undefined ? {} : { ownShare }) }) : []).reduce((all, light) => all + light.amount, 0);
    for (const code of ['I18', 'I19']) { expect(bolt(code), code).toBeGreaterThan(0); expect(bolt(code, 0.25), code).toBeCloseTo(bolt(code) * 0.25, 9); }
  });
  it('a swing is the kit\'s degrees held to MOTION 5: its tip travels 1.5 CSS px or more and 8% of the glyph or less', () => {
    for (const [name, kitDeg, reach] of [['compass', GLYPH.compass.swingDeg, GLYPH.compass.needle], ['umbrella', GLYPH.umbrella.swingDeg, GLYPH.umbrella.canopyY], ['leaf', GLYPH.leaf.swingDeg, GLYPH.leaf.long]] as const) for (const px of [18, 30, 48]) {
      const travel = 2 * reach * px * Math.sin((swingDeg(kitDeg, reach, px) * Math.PI) / 180);
      // Under 18.75 CSS px the two limits cannot both hold (8% of the glyph is under 1.5 px): there the 8% holds.
      if (GLYPH_TRAVEL_MOST * px >= FINEST_PX) expect(travel, `${name} at ${px}`).toBeGreaterThanOrEqual(FINEST_PX - 1e-9);
      expect(travel, `${name} at ${px}`).toBeLessThanOrEqual(GLYPH_TRAVEL_MOST * px + 1e-9);
    }
    // The poses swing by that and no more, about the rest place.
    const turn = span((loop) => piece('compass', 'compass-needle').pose(at(loop))!.turn);
    expect(((turn[1] - turn[0]) * 180) / Math.PI).toBeCloseTo(2 * swingDeg(GLYPH.compass.swingDeg, GLYPH.compass.needle, PX), 3);
    expect(span((loop) => piece('compass', 'compass-needle').pose(at(loop, true))!.turn)[0]).toBe(span((loop) => piece('compass', 'compass-needle').pose(at(loop, true))!.turn)[1]);
  });
  it('what lifts, lifts 1.5 CSS px: the thermometer\'s liquid once per 4 beats, the three plates one after another once a loop', () => {
    const top = span((loop) => piece('thermometer', 'liquid').lanes!(at(loop))[1]!.y);
    expect((top[1] - top[0]) * PX).toBeCloseTo(GLYPH.liftPx, 2);
    expect(waveOf(0.3, GLYPH.beats)).toBeCloseTo(waveOf(0.3 + GLYPH.beats / BEATS, GLYPH.beats), 9);
    const plates = GLYPH.layers.y.map((_, n) => span((loop) => piece('layers', 'layers').lanes!(at(loop))[n]!.y));
    for (const [low, high] of plates) expect((high - low) * PX).toBeCloseTo(GLYPH.liftPx, 2);
    // Never two plates off their places by more than a hair at once... the bottom one first.
    const lifted = (loop: number) => piece('layers', 'layers').lanes!(at(loop)).map((pose, n) => pose!.y - GLYPH.layers.y[n]);
    expect(lifted(GLYPH.layers.window / 2)[0]).toBeGreaterThan(lifted(GLYPH.layers.window / 2)[1]);
    expect(lifted(GLYPH.layers.window / 2 + GLYPH.layers.apart)[1]).toBeGreaterThan(lifted(GLYPH.layers.window / 2 + GLYPH.layers.apart)[2]);
    for (const loop of [0.1, 0.5, 0.9]) expect(lifted(loop).every((v) => v >= 0)).toBe(true);
    expect(piece('layers', 'layers').lanes!(at(0.3, true)).map((pose) => pose!.y)).toEqual([...GLYPH.layers.y]);
  });
  it('the hail falls in turn: one ball a beat, never two at once, each 8% of the glyph or less and 1.5 CSS px or more; one per 2 beats with the reduced-motion word', () => {
    const balls = (loop: number, reduced = false) => piece('hail', 'hail').lanes!(at(loop, reduced)).map((pose, n) => GLYPH.hail.balls[n][1] - pose!.y);
    const order: number[] = [];
    for (let beat = 0; beat < BEATS; beat++) {
      const fallen = balls((beat + GLYPH.hail.fallBeats) / BEATS);
      expect(fallen.filter((v) => v > 1e-9).length, `beat ${beat}`).toBe(1);
      order.push(fallen.findIndex((v) => v > 1e-9));
      expect(Math.max(...fallen) * PX).toBeGreaterThanOrEqual(FINEST_PX);
      expect(Math.max(...fallen)).toBeLessThanOrEqual(GLYPH_TRAVEL_MOST + 1e-9);
    }
    expect(order).toEqual(Array.from({ length: BEATS }, (_, beat) => beat % GLYPH.hail.balls.length));
    expect(turnOf(0.5 / BEATS, 3, true).index).toBe(0);
    expect(turnOf(1.5 / BEATS, 3, true).index).toBe(-1);
    expect(turnOf(2.5 / BEATS, 3, true).index).toBe(1);
    expect(balls(1.5 / BEATS, true).every((v) => v === 0)).toBe(true);
  });
  it('the crystal turns 60 degrees a loop as one piece, and is still with the reduced-motion word, when a gleam runs out along its six arms', () => {
    const crystal = piece('crystal', 'crystal');
    expect((crystal.pose(at(0.5))!.turn * 180) / Math.PI).toBeCloseTo(GLYPH.crystal.turnDeg / 2, 9);
    expect(GLYPH.crystal.turnDeg * GLYPH.crystal.arms).toBe(360);
    expect(crystal.pose(at(0.5, true))!.turn).toBe(0);
    expect(crystal.lights!(at(0.5))).toEqual([]);
    expect(crystal.lights!(at(0.5, true)).length).toBe(GLYPH.crystal.arms);
  });
  it('a light that rises and falls changes by 10%, never more than 15%, and never goes out: the star\'s core, the pin\'s, the sun\'s in `uv`, the sign\'s mark', () => {
    for (const [code, key] of [['star', 'star5'], ['pin', 'pin'], ['warning', 'mark']] as const) for (const reduced of [false, true]) {
      const [low, high] = span((loop) => piece(code, key).lights!(at(loop, reduced))[0].amount);
      expect(low, code).toBeGreaterThan(0);
      expect((high - low) / high, code).toBeCloseTo(GLYPH.change, 3);
      expect((high - low) / high, code).toBeLessThanOrEqual(0.15);
    }
    const sun = piecesOf('uv', SPAN, 'small', PX)!.find((one) => one.key !== 'shield')!, [low, high] = span((loop) => sun.lights!(at(loop))[0].amount);
    expect((high - low) / high).toBeCloseTo(GLYPH.change, 3);
    expect((high - low) / high).toBeLessThanOrEqual(0.15);
    // The sun of `uv` is still: one motion a glyph.
    expect(sun.pose(at(0.3))).toEqual(sun.pose(at(0.7)));
    // The mark's light is at its fullest twice a bar (beats 1 and 3), the others once per 4 beats.
    expect(waveOf(0.2, GLYPH.warning.beats)).toBeCloseTo(waveOf(0.2 + GLYPH.warning.beats / BEATS, GLYPH.warning.beats), 9);
  });
  it('a gleam that circles a rim comes back to its start in a loop: `search` and `clock`', () => {
    for (const [code, key] of [['search', 'search'], ['clock', 'rim']] as const) {
      const first = piece(code, key).lights!(at(0))[0], half = piece(code, key).lights!(at(0.5))[0], last = piece(code, key).lights!(at(1))[0];
      expect(last.at).toEqual(first.at);
      expect(Math.hypot(half.at[0] - first.at[0], half.at[1] - first.at[1])).toBeGreaterThan(SPAN * 0.4);
    }
  });
  it('a glyph\'s clear glass shows no image through it and holds the glyphs\' own line: one blur, one line\'s amount and one thinness for every kind', () => {
    // Point 6 (the lead's rulings of Dec 6, 2026, 11:54 and 11:59 PM MT and of Dec 7, 12:20 AM MT): a glyph is light glass and shows the sky through it, in scraps under a banded sky; and its bright line beads on a tube three pixels wide, so it is widened, not dimmed out.
    for (const code of ['wind', 'gauge', 'umbrella', 'eye', 'layers', 'search', 'clock', 'warning']) {
      // The dress the glyph's first piece (its line body) is drawn in: the joined glyph's one dress, or the piece's own.
      const first = piecesOf(code, SPAN, 'small', PX)![0], worn = first.join?.dress ?? first.dress;
      expect(worn.blur, code).toBe(GLYPH.blur);
      expect(worn.rim, code).toBe(GLYPH.rim);
      expect(worn.rimThin, code).toBe(GLYPH.rimThin);
    }
    expect(GLYPH.blur).toBe(1);
    expect(GLYPH.rim).toBeGreaterThan(0);
    // Wider than the clear glass's own line (a power under 1 widens it).
    expect(GLYPH.rimThin).toBeLessThan(1);
  });
});
