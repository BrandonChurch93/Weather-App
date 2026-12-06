// What the page hands the runtime for a state staged (src/capture/seams.ts; src/capture/drawn.ts, `RuntimeOptions.staged`,
// `ring`, `week`, `places`): the address the interface draws stands in for the one asked, and the interface's own places on
// the frame go into the format only where the page hands them, each asked in the order the page hands it in.
import { describe, expect, it } from 'vitest';
import { parseAddress, type Address } from '../src/app/address';
import type { AppConfig } from '../src/core/config';
import type { FaceInstant, FaceSize } from '../src/capture/drawn';
import { addressStaged, formatSeams } from '../src/capture/seams';
import { readJson } from './helpers';

const config = readJson<AppConfig>('config/showcase.json');
const address = (path: string): Address => parseAddress(`${path}&mode=capture`, config);
const SIZE: FaceSize = { width: config.sizes.iphone.width, height: config.sizes.iphone.height, layout: 'iphone' };
const INSTANT: FaceInstant = { motionBars: 2, worldMs: Date.parse(config.showcase.moment), move: null, opening: null, worldMinutes: 0, late: { late: false, taken: true, takenAtBars: null, share: 1 } };

describe('the address the runtime stages for one asked (`RuntimeOptions.staged`)', () => {
  it('with no word from the page the address asked is staged as it stands', () => {
    const storm = address('/storm?kind=fog');
    expect(addressStaged(storm, undefined)).toBe(storm);
    expect(addressStaged(storm, null)).toBe(storm);
  });

  it('with the page\'s word, the one the interface draws is staged: the Map for Storm where there is no storm', () => {
    const drawn = (one: Address): Address => (one.route === 'storm' ? { ...one, route: 'map' } : one);
    const storm = address('/storm?kind=fog');
    expect(addressStaged(storm, drawn).route).toBe('map');
    expect(addressStaged(storm, drawn).kind).toBe(storm.kind);
    const now = address('/now?kind=fog');
    expect(addressStaged(now, drawn)).toBe(now);
  });
});

describe('the interface\'s own places on the frame, for the stage (`WorldFormat.ring`, `week`, `places`)', () => {
  it('nothing handed: the format carries none of the three, and the instant is not asked', () => {
    const seams = formatSeams({}, address('/places'), SIZE, () => { throw new Error('the instant was asked'); });
    expect(seams).toEqual({});
  });

  it('each is asked with the state\'s address and the frame\'s size, in the page\'s own order, and stands under its name', () => {
    const places = address('/places');
    const asked: unknown[][] = [];
    const seams = formatSeams({
      ring: (size, at) => { asked.push(['ring', size, at]); return { x: 1, y: 2, radiusPx: 3 }; },
      week: (size, at) => { asked.push(['week', size, at]); return { xs: [4, 5], y: 6, widthPx: 7 }; },
      places: (at, size, instant) => { asked.push(['places', at, size, instant]); return { cells: [{ id: at.place, x: 8, y: 9, width: 10, height: 11 }] }; },
    }, places, SIZE, () => INSTANT);
    expect(asked).toEqual([['ring', SIZE, places], ['week', SIZE, places], ['places', places, SIZE, INSTANT]]);
    expect(seams).toEqual({ ring: { x: 1, y: 2, radiusPx: 3 }, week: { xs: [4, 5], y: 6, widthPx: 7 }, places: { cells: [{ id: places.place, x: 8, y: 9, width: 10, height: 11 }] } });
  });

  it('a page that answers null off its screen: the name is there and null, so the stage keeps its own', () => {
    const seams = formatSeams({ week: () => null, places: () => null }, address('/now'), SIZE, () => INSTANT);
    expect(seams).toEqual({ week: null, places: null });
    expect('ring' in seams).toBe(false);
  });
});
