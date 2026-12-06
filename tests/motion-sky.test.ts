// The cross-over of the sky (kit/spec/MOTION.md, lines 1129 and 1130; O27, ruled by the lead at 5:21 PM MT of December 5, 2026):
// in kind to kind and place to place the frame's own instant, place, heading and air are the arriving end's from the move's first
// frame, with no glide, and the leaving end goes whole with its share of the mix (`moverSkyFrom`). Hour to hour (line 1133) keeps
// its glide. Walked here through the real stage, with the cross-over asked for by name: the switch itself
// (`SKY_CROSSES_OVER`, src/motion/settings.ts) stays off until the world draws the two skies.
import { describe, expect, it } from 'vitest';
import { parseAddress, type Address } from '../src/app/address';
import { loadConfig, type Layout } from '../src/core/config';
import * as motion from '../src/motion';
import { stageFrame } from '../src/scenes';
import type { Staged } from '../src/scenes/contract';
import { FIRST_PLACE_AT } from '../src/scenes/settings';

const config = loadConfig();
const LAYOUT: Layout = 'desktop';
/** The bar the moves start on. */
const START_BARS = 3;
/** Beats of a move read here: its first frame, each beat, and just before its end. */
const BEATS = [0, 0.5, 1, 2, 3, 3.99];
/** The words the air says of the move itself: they stay as in any move. */
const OF_THE_MOVE = ['kindFrom', 'kindTo', 'kindShare', 'timeScale'];
const CROSS = true;
const GLIDE = false;

const address = (path: string): Address => parseAddress(`${path}&mode=capture`, config);
const shown = (path: string): motion.Shown => ({ address: address(path), layout: LAYOUT });
const staged = (state: motion.Shown, motionBars: number, falls?: motion.FallWords): Staged => {
  const size = config.sizes[state.layout];
  const frame = stageFrame({
    ...(falls ? { weatherEnded: falls.weatherEnded, weatherStartedBeats: falls.weatherStartedBeats } : {}),
    address: state.address,
    format: { layout: state.layout, width: size.width, height: size.height, pixelRatio: 1, tier: 'final', capture: true, diagnostic: null },
    motionBars,
    worldMs: 0,
    place: { id: state.address.place, ...FIRST_PLACE_AT, utcOffsetMinutes: -420 },
    values: null,
    config,
  });
  return { camera: frame.camera, air: frame.air, objects: [...frame.objects] };
};
const barsAt = (beat: number) => START_BARS + motion.barsOfBeats(beat);
const frameAt = (mover: motion.Mover, beat: number, crossOver: boolean) => motion.moverStaged(mover, barsAt(beat), (state, falls) => staged(state, barsAt(beat), falls), crossOver);
/** Two instants for the two kinds, as the frame's clock reads a kind's own start: 7:42 PM and 10:00 PM of one day, in ms. */
const STARTS_MS: Record<string, number> = { rainbow: (19 * 60 + 42) * 60000, thunderstorm: 22 * 60 * 60000 };
const startOf = (state: motion.Shown): number => STARTS_MS[state.address.kind as string];

describe('the cross-over of the sky (O27)', () => {
  const from = shown('/now?kind=rainbow');
  const to = shown('/now?kind=thunderstorm');
  const mover = motion.moverOfMove(from, to, START_BARS);

  it('the kinds walked are what they are taken for: a kind to kind move between two headings and two instants', () => {
    expect(motion.moveNow(mover, barsAt(1))?.move.name).toBe('kind-to-kind');
    expect(motion.skyCrosses('kind-to-kind') && motion.skyCrosses('place-to-place')).toBe(true);
    expect(motion.skyCrosses('hour-to-hour') || motion.skyCrosses('screen-to-screen')).toBe(false);
    expect(staged(from, START_BARS).camera.headingDeg).not.toBe(staged(to, START_BARS).camera.headingDeg);
    expect(startOf(from)).not.toBe(startOf(to));
  });
  it('kind to kind: the heading and the air are the arriving end\'s from the first frame; what the air says of the move, and every object, are as in any move', () => {
    for (const beat of BEATS) {
      const crossed = frameAt(mover, beat, CROSS);
      const glided = frameAt(mover, beat, GLIDE);
      const arriving = staged(to, barsAt(beat));
      expect(crossed.camera.headingDeg).toBe(arriving.camera.headingDeg);
      expect({ ...crossed.camera, headingDeg: 0 }).toEqual({ ...glided.camera, headingDeg: 0 });
      for (const key of Object.keys(arriving.air)) if (!OF_THE_MOVE.includes(key)) expect(crossed.air[key]).toEqual(arriving.air[key]);
      for (const key of OF_THE_MOVE) expect(crossed.air[key]).toEqual(glided.air[key]);
      expect(Object.keys(crossed.air).sort()).toEqual([...new Set([...Object.keys(arriving.air), ...OF_THE_MOVE])].sort());
      expect(crossed.objects).toEqual(glided.objects);
    }
    // Before the move the frame is the leaving address staged alone, and at its end the arriving one, either way.
    expect(frameAt(mover, -1, CROSS)).toEqual(staged(from, barsAt(-1)));
    expect(frameAt(mover, 4 + motion.motionSettings.FALL_AFTER_BEATS + 1, CROSS)).toEqual(staged(to, barsAt(4 + motion.motionSettings.FALL_AFTER_BEATS + 1)));
  });
  it('kind to kind: the instant is the arriving end\'s from the first frame, with no glide; the stand-in glides', () => {
    expect(motion.moverNumber(mover, barsAt(-0.01), startOf, CROSS)).toBe(startOf(from));
    for (const beat of [...BEATS, 4, 5]) expect(motion.moverNumber(mover, barsAt(beat), startOf, CROSS)).toBe(startOf(to));
    const midway = motion.moverNumber(mover, barsAt(2), startOf, GLIDE);
    expect(midway).toBeGreaterThan(Math.min(startOf(from), startOf(to)));
    expect(midway).toBeLessThan(Math.max(startOf(from), startOf(to)));
    expect(motion.moverNumber(mover, barsAt(0), startOf, GLIDE)).toBe(startOf(from));
  });
  it('the leaving end goes whole with its share: 1 on the first frame, falling by swell over the four beats, null at the end, before the move and with the switch off', () => {
    expect(motion.moverSkyFrom(mover, barsAt(-0.01), CROSS)).toBeNull();
    expect(motion.moverSkyFrom(mover, barsAt(0), CROSS)).toEqual({ from, share: 1 });
    let last = 1;
    for (const beat of BEATS) {
      const sky = motion.moverSkyFrom(mover, barsAt(beat), CROSS);
      expect(sky?.from).toBe(from);
      expect(sky?.share).toBeCloseTo(1 - motion.ease('swell', beat / 4), 9);
      expect(sky!.share).toBeLessThanOrEqual(last);
      last = sky!.share;
    }
    expect(last).toBeLessThan(0.001);
    expect(motion.moverSkyFrom(mover, barsAt(4), CROSS)).toBeNull();
    for (const beat of BEATS) expect(motion.moverSkyFrom(mover, barsAt(beat), GLIDE)).toBeNull();
  });
  it('place to place: the place is the arriving end\'s whole, its name with it, from the first frame; the stand-in glides', () => {
    const places = motion.moverOfMove(shown('/now?place=denver-co'), shown('/now?place=nampa-id'), START_BARS);
    const denver = { id: 'denver-co', latDeg: 39.7392, lonDeg: -104.9903, heightM: 1609, utcOffsetMinutes: -360 };
    const nampa = { id: 'nampa-id', latDeg: 43.5407, lonDeg: -116.5635, heightM: 767, utcOffsetMinutes: -360 };
    const of = (state: motion.Shown) => (state.address.place === 'nampa-id' ? nampa : denver);
    expect(motion.moveNow(places, barsAt(1))?.move.name).toBe('place-to-place');
    expect(motion.moverPlace(places, barsAt(-0.01), of, CROSS)).toEqual(denver);
    for (const beat of [...BEATS, 4, 5]) expect(motion.moverPlace(places, barsAt(beat), of, CROSS)).toEqual(nampa);
    expect(motion.moverSkyFrom(places, barsAt(0), CROSS)?.share).toBe(1);
    expect(motion.moverSkyFrom(places, barsAt(0), CROSS)?.from.address.place).toBe('denver-co');
    const midway = motion.moverPlace(places, barsAt(2), of, GLIDE);
    expect(midway.latDeg).toBeGreaterThan(denver.latDeg);
    expect(midway.latDeg).toBeLessThan(nampa.latDeg);
  });
  it('hour to hour keeps its glide, and hands no leaving sky', () => {
    const hours = motion.moverOfMove(shown('/now?time=06:00'), shown('/now?time=18:00'), START_BARS);
    const of = (state: motion.Shown) => state.address.time as number;
    expect(motion.moveNow(hours, barsAt(1))?.move.name).toBe('hour-to-hour');
    expect(motion.moverNumber(hours, barsAt(2), of, CROSS)).toBe(motion.moverNumber(hours, barsAt(2), of, GLIDE));
    expect(motion.moverNumber(hours, barsAt(2), of, CROSS)).toBeGreaterThan(of(shown('/now?time=06:00')));
    expect(motion.moverNumber(hours, barsAt(2), of, CROSS)).toBeLessThan(of(shown('/now?time=18:00')));
    for (const beat of BEATS) expect(motion.moverSkyFrom(hours, barsAt(beat), CROSS)).toBeNull();
  });
  it('the switch is off: the glide and the short arc stand in until the world draws the two skies', () => {
    expect(motion.motionSettings.SKY_CROSSES_OVER).toBe(false);
  });
});
