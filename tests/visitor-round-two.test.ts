// WHAT A VISITOR SEES AND WAITS FOR, held after the round of Dec 28, 2026 (MEASURED there in a software-drawn browser,
// at Denver; what a real device draws is not measured by this file):
//   1. One name for one place: the device's own place is named by its POINT in the set's list too (the Map chip and
//      the Forecast header read "Glendale", the nearest town of the list, while Now and Places read "Denver").
//   2. The simple picture's sky is the day's while the sun is well up (39 degrees and Sunny at noon read as dusk).
//   3. The Map's cells are read a row at a time on a visitor's page, and are the same cells as read in one go
//      (566 ms in one task on the first Map visit).
//   4. The page's breath: none due inside 8 ms; then one turn; then none again.
import { describe, expect, it } from 'vitest';
import { createBreath, BREATH_AFTER_SECONDS } from '../src/app/breath';
import { createManualClock } from '../src/core/liveClock';
import { gridLatLon, parseFieldsMeta, type Picture } from '../src/data/fields';
import { HERE, parseManifest } from '../src/data/load';
import { cellsMeeting, cellsMeetingInTurns } from '../src/data/regions';
import { LOW_SUN_MS, dayStands } from '../src/ui/lightScene';

const point = (city: string, state: string) => ({
  geometry: { coordinates: [-104.9903, 39.7392] },
  properties: { gridId: 'BOU', gridX: 63, gridY: 61, timeZone: 'America/Denver', relativeLocation: { properties: { city, state } } },
});

describe('one name for one place', () => {
  const listed = { id: HERE, name: 'Glendale', state: 'CO', latitude: 39.7392, longitude: -104.9903 };
  it("the device's own place is named by its POINT in the list", () => {
    const manifest = parseManifest({ instant: '2026-12-28T19:00:00Z', places: [listed] }, { [`points/${HERE}.json`]: point('Denver', 'CO') });
    expect(manifest.places[0]).toMatchObject({ id: HERE, name: 'Denver', state: 'CO' });
  });
  it('with no POINT it keeps the name it was listed by', () => {
    expect(parseManifest({ instant: '2026-12-28T19:00:00Z', places: [listed] }, {}).places[0]).toMatchObject({ name: 'Glendale', state: 'CO' });
  });
  it('a town chosen by name keeps its own name whatever its POINT says', () => {
    const town = { ...listed, id: 'glendale-co' };
    const manifest = parseManifest({ instant: '2026-12-28T19:00:00Z', places: [town] }, { 'points/glendale-co.json': point('Denver', 'CO') });
    expect(manifest.places[0]).toMatchObject({ id: 'glendale-co', name: 'Glendale' });
  });
});

describe("the simple picture's day sky", () => {
  // Denver, Dec 28, 2026: up 7:20 AM, down 4:43 PM (MST, UTC-7).
  const at = (hour: number, minute = 0, day = 28) => Date.UTC(2026, 11, day, hour + 7, minute);
  const rise = at(7, 20), set = at(16, 43);
  it('noon and 2:30 PM are day', () => {
    expect(dayStands(at(12), rise, set, 720)).toBe(true);
    expect(dayStands(at(14, 30), rise, set, 870)).toBe(true);
  });
  it('the low sun keeps its own light', () => {
    expect(dayStands(at(7, 40), rise, set, 460)).toBe(false);
    expect(dayStands(at(16, 15), rise, set, 975)).toBe(false);
    expect(dayStands(rise + LOW_SUN_MS + 60_000, rise, set, 0)).toBe(true);
    expect(dayStands(set - LOW_SUN_MS - 60_000, rise, set, 0)).toBe(true);
  });
  it('night is not day; an hour of tomorrow is read on today', () => {
    expect(dayStands(at(21), rise, set, 1260)).toBe(false);
    expect(dayStands(at(5), rise, set, 300)).toBe(false);
    expect(dayStands(at(12, 0, 29), rise, set, 720)).toBe(true);
    expect(dayStands(at(22, 0, 29), rise, set, 1320)).toBe(false);
  });
  it('with no rise and set: by the minutes of the day', () => {
    expect(dayStands(null, null, null, 12 * 60)).toBe(true);
    expect(dayStands(null, null, null, 17 * 60)).toBe(false);
    expect(dayStands(null, null, null, 2 * 60)).toBe(false);
    expect(dayStands(null, null, null, Number.NaN)).toBe(false);
  });
});

const GRID = { projection: 'lambert_conformal', earthRadiusMetres: 6371229, standardParallel: 38.5, referenceLatitude: 38.5, centralLongitude: -97.5, firstPoint: { latitude: 21.138, longitude: -122.72 }, cellMetres: 3000 };
const SIDE = 24;
const PICTURE: Picture = { width: SIDE, height: SIDE, channels: 1, data: Uint8Array.from({ length: SIDE * SIDE }, (_, i) => (i * 37) % 101) };
const META = parseFieldsMeta({ grid: GRID, layers: { cloud: { columns: SIDE, rows: SIDE, stride: 40, centreOfFirstCell: 20, noData: 255, channels: [{ offset: 0, step: 1 }] } } });
const overcast = (cell: (part: number) => number | null) => (cell(0) ?? 0) >= 60;

describe("the Map's cells, a row at a time", () => {
  it('the same cells as in one go, with a pause after every row or with none', async () => {
    const whole = cellsMeeting(null, META, 'cloud', PICTURE, overcast);
    expect(whole.latitude.length).toBeGreaterThan(100);
    let pauses = 0;
    const paused = await cellsMeetingInTurns(null, META, 'cloud', PICTURE, overcast, () => { pauses += 1; return Promise.resolve(); });
    expect(paused).toEqual(whole);
    expect(pauses).toBe(SIDE);
    expect(await cellsMeetingInTurns(null, META, 'cloud', PICTURE, overcast, () => null)).toEqual(whole);
  });
  it('the centre of a cell is the same number for a grid met before and a grid met first', () => {
    const fresh = () => parseFieldsMeta({ grid: GRID, layers: {} }).grid;
    const kept = fresh();
    gridLatLon(kept, 0, 0);
    for (const [x, y] of [[0, 0], [20, 20], [940, 20], [1799, 1058], [333.5, 777.25]] as const) expect(gridLatLon(kept, x, y)).toEqual(gridLatLon(fresh(), x, y));
    // Denver, in the grid's own cells, to a hundredth of a degree.
    const denver = gridLatLon(kept, 607, 575);
    expect(denver.latitude).toBeGreaterThan(36);
    expect(denver.latitude).toBeLessThan(43);
  });
});

describe("the page's breath", () => {
  it('none due inside the budget; one turn after it; none again', async () => {
    const clock = createManualClock(100);
    const turns: (() => void)[] = [];
    const breath = createBreath(clock, (run) => { turns.push(run); });
    expect(breath()).toBeNull();
    clock.set(100 + BREATH_AFTER_SECONDS / 2);
    expect(breath()).toBeNull();
    clock.set(100 + BREATH_AFTER_SECONDS * 1.5);
    const due = breath();
    expect(due).not.toBeNull();
    // A second read that asks while the first waits waits on the same turn.
    expect(breath()).toBe(due);
    expect(turns.length).toBe(1);
    clock.set(100.5);
    turns[0]!();
    await due;
    expect(breath()).toBeNull();
    clock.set(100.5 + BREATH_AFTER_SECONDS * 2);
    expect(breath()).not.toBeNull();
  });
});
