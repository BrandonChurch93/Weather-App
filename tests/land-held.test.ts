// THE DAY HELD (src/world/land/night.ts, heldLight; settings.ts NIGHT.held; kit/FAULTS.md 155): the land's light is set
// at a low sun (the authored moment, the sun at Denver 7.5 degrees up) and the frame's light grows many times over as the
// sun climbs; the whole land keeps a share of its light by the frame's own sun's height, so its top does not pass white
// at midday. At the authored moment nothing is held: the approved Map's frame is as it was.
import { describe, expect, it } from 'vitest';
import type { AppConfig } from '../src/core/config';
import { subsolarPoint, sunAltitudeFromSubsolar } from '../src/data/astro';
import { heldLight, nightPicture } from '../src/world/land/night';
import { NIGHT } from '../src/world/land/settings';
import { readJson } from './helpers';
import { fields, rectangle } from './land-shared';

const config = readJson<AppConfig>('config/showcase.json');
const MOMENT = Date.parse(config.showcase.moment);
const DENVER = [39.7392, -104.9903] as const;

describe('the day held by the frame\'s sun', () => {
  it('whole up to the first stop, each stop\'s own shares at its height, the last one\'s over it, never rising between', () => {
    const stops = NIGHT.held;
    expect(stops.length).toBeGreaterThan(1);
    expect(stops[0]!.slice(1)).toEqual([1, 1, 1]);
    expect(heldLight(-30)).toEqual([1, 1, 1]);
    expect(heldLight(stops[0]![0])).toEqual([1, 1, 1]);
    for (const stop of stops) heldLight(stop[0]).forEach((share, c) => expect(share).toBeCloseTo(stop[c + 1]!, 9));
    const last = stops[stops.length - 1]!;
    expect(heldLight(90)).toEqual(last.slice(1));
    let before = heldLight(0);
    for (let deg = 0; deg <= 90; deg += 0.5) {
      const now = heldLight(deg);
      for (let c = 0; c < 3; c++) { expect(now[c]!).toBeLessThanOrEqual(before[c]! + 1e-12); expect(now[c]!).toBeGreaterThan(0); }
      before = now;
    }
    // No stops: nothing is held.
    expect(heldLight(70, { ...NIGHT, held: [] })).toEqual([1, 1, 1]);
  });

  it('at the authored moment (the sun at Denver 7.5 degrees up) nothing is held: the approved frame is as it was', () => {
    const sunDeg = sunAltitudeFromSubsolar(subsolarPoint(MOMENT), DENVER[0], DENVER[1]);
    expect(sunDeg).toBeLessThan(NIGHT.held[0]![0]);
    expect(heldLight(sunDeg)).toEqual([1, 1, 1]);
    const plain = nightPicture(fields.grid, rectangle), held = nightPicture(fields.grid, rectangle);
    plain.lay(subsolarPoint(MOMENT));
    held.lay(subsolarPoint(MOMENT), [], heldLight(sunDeg));
    expect(Array.from(held.bytes)).toEqual(Array.from(plain.bytes));
  });

  it('the picture keeps the held share of each colour, the lines\' share as it was; the same share lays nothing again', () => {
    const plain = nightPicture(fields.grid, rectangle), held = nightPicture(fields.grid, rectangle);
    plain.lay(null);
    const share = heldLight(70);
    expect(held.lay(null, [], share)).toBe(true);
    expect(held.lay(null, [], share)).toBe(false);
    for (const i of [0, 777, plain.width * plain.height - 1]) {
      for (let c = 0; c < 3; c++) expect(Math.abs(held.bytes[i * 4 + c]! - plain.bytes[i * 4 + c]! * share[c]!)).toBeLessThanOrEqual(1.5);
      expect(held.bytes[i * 4 + 3]).toBe(plain.bytes[i * 4 + 3]);
    }
    // A share that differs by less than a step of the picture's lays nothing again; a whole share lays the day's own.
    expect(held.lay(null, [], [share[0] + 1e-4, share[1], share[2]])).toBe(false);
    expect(held.lay(null, [], [1, 1, 1])).toBe(true);
    expect(Array.from(held.bytes)).toEqual(Array.from(plain.bytes));
  });
});
