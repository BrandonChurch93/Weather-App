// THE LAND'S LIGHT BETWEEN TWO ENDS (src/world/land/night.ts, `lay`, its fourth word): in a move whose sky crosses over
// the land is handed the arriving end's place under the sun and, beside it, the leaving end's with its part. Here: that
// no leaving end, a null one and a part of 0 lay the arriving end's own picture; that a whole part lays the leaving
// end's; that between the two every byte lies between the ends' and goes one way as the part falls; that the lines go
// with the light; and that the same part lays nothing again.
//
// THE DAY HELD AND THE GRAIN'S HOUR BETWEEN THE SAME TWO ENDS (src/world/land/index.ts, `heldBetween`): the frame's one
// sun changes hands in one frame of such a move, and the grain's hour by it alone fell by two thirds in that frame (the
// Map, Rain to Snow, frames 105 to 106 of 240). Here, through the keeper's own shares of that move: that the two ends
// stand far apart; that a whole part is the leaving rest's own hour and held day and a part of 0 the arriving rest's;
// that no frame takes more than 0.02 of the hour, 105 to 106 with the others; and that the drawer takes both from it.
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { parseAddress } from '../src/app/address';
import type { AppConfig } from '../src/core/config';
import type { WorldSkyEnd, WorldSkyEnds } from '../src/core/frame';
import { subsolarPoint } from '../src/data/astro';
import * as motion from '../src/motion';
import { DENVER_DEG } from '../src/scenes/map/settings';
import { heldBetween } from '../src/world/land';
import { burstHour } from '../src/world/land/burst';
import { heldLight, nightPicture } from '../src/world/land/night';
import { lightOf } from '../src/world/light/frame';
import { readJson, ROOT } from './helpers';
import { fields, rectangle } from './land-shared';

const config = readJson<AppConfig>('config/showcase.json');
const MOMENT = Date.parse(config.showcase.moment);
// The line between day and night across the land at the one end, the whole land in the day at the other.
const LEAVING = subsolarPoint(MOMENT), ARRIVING = subsolarPoint(MOMENT - 6 * 3600000);

describe('the land\'s light mixed between the two ends of a move whose sky crosses over', () => {
  const leaving = nightPicture(fields.grid, rectangle), arriving = nightPicture(fields.grid, rectangle);
  leaving.lay(LEAVING);
  arriving.lay(ARRIVING);

  it('has two ends that differ: the test would pass on nothing otherwise', () => {
    let differ = 0;
    for (let i = 0; i < leaving.bytes.length; i++) if (leaving.bytes[i] !== arriving.bytes[i]) differ++;
    expect(differ).toBeGreaterThan(leaving.width * leaving.height);
  });

  it('with no leaving end, a null one or a part of 0 lays the arriving end\'s own picture', () => {
    const mixed = nightPicture(fields.grid, rectangle);
    expect(mixed.lay(ARRIVING, [], undefined, null)).toBe(true);
    expect(Array.from(mixed.bytes)).toEqual(Array.from(arriving.bytes));
    expect(mixed.lay(ARRIVING, [], undefined, { point: LEAVING, part: 0 })).toBe(false);
    expect(Array.from(mixed.bytes)).toEqual(Array.from(arriving.bytes));
  });

  it('with a whole part lays the leaving end\'s picture, its lines with it, within a step of a byte', () => {
    const mixed = nightPicture(fields.grid, rectangle);
    expect(mixed.lay(ARRIVING, [], undefined, { point: LEAVING, part: 1 })).toBe(true);
    let far = 0;
    for (let i = 0; i < mixed.bytes.length; i++) far = Math.max(far, Math.abs(mixed.bytes[i]! - leaving.bytes[i]!));
    expect(far).toBeLessThanOrEqual(1);
    // And back to none: the arriving end's own, byte for byte.
    expect(mixed.lay(ARRIVING, [], undefined, null)).toBe(true);
    expect(Array.from(mixed.bytes)).toEqual(Array.from(arriving.bytes));
  });

  it('between the ends keeps every byte between the two ends\' and moves it one way as the part falls', () => {
    const mixed = nightPicture(fields.grid, rectangle);
    let before: Uint8Array | null = null;
    for (const part of [1, 0.875, 0.75, 0.625, 0.5, 0.375, 0.25, 0.125, 0]) {
      mixed.lay(ARRIVING, [], undefined, { point: LEAVING, part });
      for (let i = 0; i < mixed.bytes.length; i++) {
        const a = leaving.bytes[i]!, b = arriving.bytes[i]!, now = mixed.bytes[i]!;
        expect(now).toBeGreaterThanOrEqual(Math.min(a, b) - 1);
        expect(now).toBeLessThanOrEqual(Math.max(a, b) + 1);
        if (before) expect((now - before[i]!) * Math.sign(b - a)).toBeGreaterThanOrEqual(0);
      }
      before = mixed.bytes.slice();
    }
    expect(Array.from(mixed.bytes)).toEqual(Array.from(arriving.bytes));
  });

  it('at a half part stands at the middle of the two ends, within a byte', () => {
    const mixed = nightPicture(fields.grid, rectangle);
    mixed.lay(ARRIVING, [], undefined, { point: LEAVING, part: 0.5 });
    let far = 0;
    for (let i = 0; i < mixed.bytes.length; i++) far = Math.max(far, Math.abs(mixed.bytes[i]! - (leaving.bytes[i]! + arriving.bytes[i]!) / 2));
    expect(far).toBeLessThanOrEqual(1);
  });

  it('lays nothing again for the same part and place, nor for a part that differs by less than a step', () => {
    const mixed = nightPicture(fields.grid, rectangle);
    expect(mixed.lay(ARRIVING, [], undefined, { point: LEAVING, part: 0.5 })).toBe(true);
    expect(mixed.lay(ARRIVING, [], undefined, { point: LEAVING, part: 0.5 })).toBe(false);
    expect(mixed.lay(ARRIVING, [], undefined, { point: LEAVING, part: 0.5 + 1e-4 })).toBe(false);
    expect(mixed.lay(ARRIVING, [], undefined, { point: LEAVING, part: 0.25 })).toBe(true);
    // Another leaving place at the same part lays again.
    expect(mixed.lay(ARRIVING, [], undefined, { point: subsolarPoint(MOMENT + 3600000), part: 0.25 })).toBe(true);
  });
});


describe('the day held and the grain\'s hour between the two ends (the Map, Rain to Snow)', () => {
  // The two rests as the page stages them over Denver: Rain at 1:00 PM on June 18, Snow at 7:10 AM on January 15.
  // Only that they stand far apart is asked of them (the first test).
  const RAIN_MS = Date.parse('2026-06-18T19:00:00Z'), SNOW_MS = Date.parse('2026-01-15T14:10:00Z');
  const place = { id: 'denver-co', latDeg: DENVER_DEG.lat, lonDeg: DENVER_DEG.lon, heightM: 1609, utcOffsetMinutes: -360 };
  const end = (worldMs: number): WorldSkyEnd => ({ place, worldMs, headingDeg: 0, air: {} as WorldSkyEnd['air'] });
  const ends: WorldSkyEnds = { from: end(RAIN_MS), to: end(SNOW_MS), share: 1, startBars: 0 };
  // Each rest's own sun as a frame at rest hands it to the drawer (the pipeline's `lightOf` of the frame).
  const degOf = (worldMs: number): number => (Math.asin(lightOf({ worldMs, place, camera: { headingDeg: 0 } }).sunDirection[1]) * 180) / Math.PI;
  const rainDeg = degOf(RAIN_MS), snowDeg = degOf(SNOW_MS);
  // The leaving sky's share on every frame of the move, from the keeper's own mover: frame 0 is the move's first.
  const START_BARS = 3, FRAMES_A_BEAT = config.film.fps * config.motion.liveBeatSeconds;
  const shown = (path: string): motion.Shown => ({ address: parseAddress(`${path}&mode=capture`, config), layout: 'desktop' });
  const mover = motion.moverOfMove(shown('/map?kind=rain'), shown('/map?kind=snow'), START_BARS);
  const shares: number[] = [];
  for (let frame = 0; frame < 240; frame++) shares.push(motion.moverSkyEnds(mover, START_BARS + motion.barsOfBeats(frame / FRAMES_A_BEAT))?.share ?? 0);

  it('has two ends that stand far apart, and a move that is the real one: the test would pass on nothing otherwise', () => {
    expect(rainDeg).toBeGreaterThan(45);
    expect(snowDeg).toBeLessThan(5);
    expect(burstHour(rainDeg) - burstHour(snowDeg)).toBeGreaterThan(0.5);
    expect(heldLight(snowDeg)[2]).toBeGreaterThan(heldLight(rainDeg)[2] + 0.1);
    expect(motion.moveNow(mover, START_BARS + motion.barsOfBeats(0.5))?.move.name).toBe('kind-to-kind');
    expect(shares[0]).toBe(1);
    expect(shares[105]!).toBeGreaterThan(0.59);
    expect(shares[106]!).toBeLessThan(0.59);
    expect(shares[239]!).toBeGreaterThan(0);
    expect(shares[239]!).toBeLessThan(0.001);
  });

  it('at a whole part is the leaving rest\'s own hour and held day, at a part of 0 the arriving rest\'s', () => {
    // A whole part comes back through one sum (`to + (from - to)`): the rest's own number within the last place of a float.
    const whole = heldBetween(ends, 1), none = heldBetween(ends, 0);
    expect(whole.hour).toBeCloseTo(burstHour(rainDeg), 12);
    for (let c = 0; c < 3; c++) expect(whole.held[c]!).toBeCloseTo(heldLight(rainDeg)[c]!, 12);
    expect(none).toEqual({ held: heldLight(snowDeg), hour: burstHour(snowDeg) });
  });

  it('takes no more than 0.02 of the hour in any frame of the move, 105 to 106 with the others, and never rises', () => {
    let largest = 0, before = heldBetween(ends, shares[0]!);
    for (let frame = 1; frame < 240; frame++) {
      const now = heldBetween(ends, shares[frame]!);
      expect(before.hour - now.hour, `frame ${frame - 1} to ${frame}`).toBeGreaterThanOrEqual(0);
      expect(before.hour - now.hour, `frame ${frame - 1} to ${frame}`).toBeLessThanOrEqual(0.02);
      for (let c = 0; c < 3; c++) expect(Math.abs(before.held[c]! - now.held[c]!), `frame ${frame - 1} to ${frame}, colour ${c}`).toBeLessThanOrEqual(0.02);
      largest = Math.max(largest, before.hour - now.hour);
      before = now;
    }
    expect(largest).toBeGreaterThan(0);
    const at = (frame: number): number => heldBetween(ends, shares[frame]!).hour;
    expect(at(105) - at(106)).toBeGreaterThan(0);
    expect(at(105) - at(106)).toBeLessThanOrEqual(0.02);
    // By the frame's one sun alone the same two frames stand the two ends apart.
    expect(burstHour(rainDeg) - burstHour(snowDeg)).toBeGreaterThan(25 * (at(105) - at(106)));
  });

  it('is what the drawer takes in a cross-over: the grain is lit by that hour, not by the frame\'s one sun', () => {
    const drawer = readFileSync(join(ROOT, 'src/world/land/index.ts'), 'utf8');
    expect(drawer).toContain('if (ends && held) ({ held, hour } = heldBetween(ends, left?.part ?? 0, nightSet));');
    expect(drawer).toContain(' * hour * ');
    expect(drawer).not.toContain('* burstHour(sunDeg)');
  });
});
