// THE MAP'S LIGHT, HANDED (the lead's ruling of Dec 6, 2026, 11:40 AM MT, item 1, and his order of 12:46 PM MT): the stage
// hands the land the place on Earth under the sun at the instant the Map shows (`MapLandGiven.underSun`,
// src/scenes/map/land.ts), from the data's sun module and no second formula. Here: that it is the data's own point for the
// frame's own instant; that a slab leaving in a move whose sky crosses over keeps the instant it left with; that at the
// showcase's moment the line between day and night lies across the land (the west in the day, the east in the night, as
// approved Desktop 09 draws it); and that the instant handed through a play of the time bar never moves faster than
// MOTION 9.5 allows (the knob's own rate: the light keeps no second limit).
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { parseAddress } from '../src/app/address';
import type { AppConfig } from '../src/core/config';
import type { WorldFrame, WorldObject, WorldSkyEnd } from '../src/core/frame';
import { subsolarPoint, sunAltitudeFromSubsolar } from '../src/data/astro';
import { DAY_SUN_ALTITUDE_DEG } from '../src/data/astro/settings';
import { MOVE_HALF } from '../src/app/settings';
import { BEATS_PER_BAR } from '../src/core/settings';
import { SKY_HOURS_PER_BEAT } from '../src/motion/settings';
import { timeBarAt, timeBarPlay, timeBarPlayBeats } from '../src/motion/hand';
import { stageFrame } from '../src/scenes';
import { mapLandGiven, mapLeftMs, mapShownMs } from '../src/scenes/map/land';
import { DENVER_DEG, UNDER_SUN_STEP_MS } from '../src/scenes/map/settings';
import { readJson, ROOT } from './helpers';

const config = readJson<AppConfig>('config/showcase.json');
const MOMENT = Date.parse(config.showcase.moment);
const HOUR_MS = 3600000;
const readers = {
  file: async (path: string): Promise<Uint8Array> => new Uint8Array(readFileSync(join(ROOT, 'public', path))),
  shipped: async (path: string): Promise<unknown> => JSON.parse(readFileSync(join(ROOT, path), 'utf8')),
};

function mapFrame(worldMs: number): WorldFrame {
  const size = config.sizes.desktop;
  return stageFrame({
    address: parseAddress('/map', config),
    format: { layout: 'desktop', width: size.width, height: size.height, pixelRatio: size.pixelRatio, tier: 'final', capture: true, diagnostic: null },
    motionBars: 0,
    worldMs,
    place: { id: 'denver-co', latDeg: DENVER_DEG.lat, lonDeg: DENVER_DEG.lon, heightM: 1609, utcOffsetMinutes: -360 },
    config,
    values: null,
  });
}
const slabOf = (frame: WorldFrame): WorldObject => frame.objects.find((one) => one.part === 'map-slab')!;

describe('the Map\'s light: the place under the sun the stage hands the land', () => {
  const frame = mapFrame(MOMENT), slab = slabOf(frame);

  it('is the data\'s own point for the instant the frame shows', () => {
    expect(slab).toBeDefined();
    expect(slab.unit).toBe(frame.unit);
    const given = mapLandGiven(config, readers);
    expect(mapShownMs(frame, slab)).toBe(MOMENT);
    expect(given.underSun(frame, slab)).toEqual(subsolarPoint(MOMENT));
    // The knob six hours ahead: the frame's instant holds it, and the point is that instant's.
    const later = mapFrame(MOMENT + 6 * HOUR_MS);
    expect(given.underSun(later, slabOf(later))).toEqual(subsolarPoint(MOMENT + 6 * HOUR_MS));
    expect(given.underSun(later, slabOf(later)).lonDeg).not.toBeCloseTo(subsolarPoint(MOMENT).lonDeg, 0);
  });

  it('steps by the named step and no coarser: two instants inside one step give one point, the next step another', () => {
    const given = mapLandGiven(config, readers);
    const base = Math.floor(MOMENT / UNDER_SUN_STEP_MS) * UNDER_SUN_STEP_MS;
    const a = mapFrame(base), b = mapFrame(base + UNDER_SUN_STEP_MS - 1), c = mapFrame(base + UNDER_SUN_STEP_MS);
    const first = given.underSun(a, slabOf(a));
    expect(given.underSun(b, slabOf(b))).toBe(first);
    expect(given.underSun(c, slabOf(c))).toEqual(subsolarPoint(base + UNDER_SUN_STEP_MS));
    expect(given.underSun(c, slabOf(c))).not.toEqual(first);
    // A step moves the place by far less than a tenth of a degree.
    expect(Math.abs(given.underSun(c, slabOf(c)).lonDeg - first.lonDeg)).toBeLessThan(0.1);
  });

  it('keeps the instant the Map left with for a slab that is leaving while the sky crosses over', () => {
    const arrived = MOMENT + 9 * HOUR_MS;
    const skyFrom: NonNullable<WorldFrame['skyFrom']> = { place: frame.place, worldMs: MOMENT, headingDeg: frame.camera.headingDeg, air: frame.air, share: 0.5 };
    const leaving: WorldObject = { ...slab, arrival: { way: 'unform', share: 0.5, vapour: 0.5, glass: 0.5, opacity: 1, weatherBorn: false } };
    const crossing: WorldFrame = { ...frame, worldMs: arrived, unit: 'now', skyFrom };
    expect(mapShownMs(crossing, leaving)).toBe(MOMENT);
    // Under reduced motion the object bears no `unform`: the view arrived at is not the slab's own, and that tells it.
    expect(mapShownMs(crossing, { ...slab, arrival: { way: 'fade', share: 0.5, vapour: 1, glass: 1, opacity: 0.5, weatherBorn: false } })).toBe(MOMENT);
    // A slab ARRIVING in such a move shows the frame's own instant (the arriving end's is the Map's).
    const coming: WorldFrame = { ...frame, worldMs: arrived, skyFrom: { ...skyFrom, worldMs: MOMENT - 3 * HOUR_MS } };
    expect(mapShownMs(coming, { ...slab, arrival: { way: 'form', share: 0.5, vapour: 0.5, glass: 0.5, opacity: 1, weatherBorn: false } })).toBe(arrived);
    // With no sky crossing over there is one instant, the frame's.
    expect(mapShownMs({ ...frame, worldMs: arrived, unit: 'now' }, leaving)).toBe(arrived);
  });

  it('at the showcase\'s moment has the line between day and night across the land: the Pacific coast in the day, the Atlantic coast in the night', () => {
    const point = mapLandGiven(config, readers).underSun(frame, slab);
    const seattle = sunAltitudeFromSubsolar(point, 47.61, -122.33), denver = sunAltitudeFromSubsolar(point, DENVER_DEG.lat, DENVER_DEG.lon), newYork = sunAltitudeFromSubsolar(point, 40.71, -74.01);
    expect(seattle).toBeGreaterThan(DAY_SUN_ALTITUDE_DEG);
    expect(denver).toBeGreaterThan(DAY_SUN_ALTITUDE_DEG);
    expect(newYork).toBeLessThan(DAY_SUN_ALTITUDE_DEG);
    expect(seattle).toBeGreaterThan(denver);
  });

  it('follows the knob no faster than MOTION 9.5 allows through a whole play of the time bar', () => {
    // A frame every sixtieth of a beat through the play and two beats past it: the hours the knob stands ahead are what
    // the page adds to the time now (src/capture/drawn.ts), and the frame's instant is what `mapShownMs` hands on.
    const playedAt = timeBarPlay(3), beats = timeBarPlayBeats() + 2, perBeat = 60;
    let fastest = 0, before = MOMENT;
    for (let step = 0; step <= beats * perBeat; step++) {
      const bars = playedAt + step / perBeat / BEATS_PER_BAR;
      const shown = mapShownMs({ ...frame, worldMs: MOMENT + timeBarAt(playedAt, bars).hoursFromNow * HOUR_MS, motionBars: bars }, slab);
      if (step > 0) fastest = Math.max(fastest, (Math.abs(shown - before) / HOUR_MS) * perBeat);
      before = shown;
    }
    expect(fastest).toBeGreaterThan(0);
    expect(fastest).toBeLessThanOrEqual(SKY_HOURS_PER_BEAT + 1e-6);
  });

  it('with the two ends of a cross-over handed shows the arriving end\'s instant, and the leaving end\'s by the leaving sky\'s own share', () => {
    const given = mapLandGiven(config, readers), left = MOMENT, arrived = MOMENT + 9 * HOUR_MS;
    const end = (worldMs: number): WorldSkyEnd => ({ place: frame.place, worldMs, headingDeg: frame.camera.headingDeg, air: frame.air });
    // The frame's own instant glides between the ends as the keeper has it; the land does not read it there.
    const at = (share: number): WorldFrame => ({ ...frame, worldMs: left + (1 - share) * (arrived - left), skyEnds: { from: end(left), to: end(arrived), share, startBars: 0 } });
    const stepOf = (ms: number): number => Math.floor(ms / UNDER_SUN_STEP_MS) * UNDER_SUN_STEP_MS;
    for (const share of [1, 0.8, 0.59, 0.3, 0]) {
      expect(mapShownMs(at(share), slab)).toBe(arrived);
      expect(given.underSun(at(share), slab)).toEqual(subsolarPoint(stepOf(arrived)));
    }
    // The leaving end's part is the leaving sky's own share: whole at the move's first frame, half at its half, none at its last.
    expect(mapLeftMs(at(1))).toEqual({ ms: left, part: 1 });
    for (const share of [0.68, 0.59, MOVE_HALF, 0.3]) {
      expect(mapLeftMs(at(share))!.ms).toBe(left);
      expect(mapLeftMs(at(share))!.part).toBeCloseTo(share, 12);
      expect(given.underSunLeft(at(share))!.point).toEqual(subsolarPoint(stepOf(left)));
      expect(given.underSunLeft(at(share))!.part).toBeCloseTo(share, 12);
    }
    expect(mapLeftMs(at(0))).toBeNull();
    expect(given.underSunLeft(at(0))).toBeNull();
    // Outside a cross-over there is no leaving end, and the frame's own instant stands as before.
    expect(mapLeftMs(frame)).toBeNull();
    expect(given.underSunLeft(frame)).toBeNull();
    expect(mapShownMs(frame, slab)).toBe(MOMENT);
    // Through a move of 240 frames the part never rises and no frame takes more than a two hundredth of it.
    let before = 1, largest = 0;
    for (let step = 0; step <= 240; step++) {
      const part = mapLeftMs(at(1 - step / 240))?.part ?? 0;
      expect(part).toBeLessThanOrEqual(before);
      largest = Math.max(largest, before - part);
      before = part;
    }
    expect(before).toBe(0);
    expect(largest).toBeGreaterThan(0);
    expect(largest).toBeLessThan(0.005);
  });
});
