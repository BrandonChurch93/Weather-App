// THE CELL HANDED ON, a first form (kit/spec/MOTION.md 9.4, Map to Storm: "the cell grows in the frame; on beat 3 its glass
// clears into the Storm sculpture's detail"). The mover keeps the storm's own cell on the Map until it clears into the tower
// (src/motion/travellers.ts, `CELL_HANDED`), and the stage's ride lays the storm's bodies at their own size on the carried
// ground (src/world/stage/ride.ts, `stormBodyGrow`; `STORM_BODY`). MEASURED on main 23dad846, Desktop, before: frames 104 to
// 152 of 240 showed neither the cell nor the tower.
import { describe, expect, it } from 'vitest';
import { parseAddress } from '../src/app/address';
import type { AppConfig } from '../src/core/config';
import type { WorldObject } from '../src/core/frame';
import { moveEndBars, moveState, screenMove } from '../src/motion/moves';
import { stageMove } from '../src/motion/stageMove';
import { CELL_HANDED, GROUND_CARRIED } from '../src/motion/travellers';
import { stageFrame } from '../src/scenes';
import type { SceneValues } from '../src/scenes/contract';
import { groundRiders, stormBodyGrow, type GroundOf } from '../src/world/stage/ride';
import { GROUND_CARRY, STORM_BODY } from '../src/world/stage/settings';
import { readJson } from './helpers';

const config = readJson<AppConfig>('config/showcase.json');
const size = config.sizes.desktop;
const START_BARS = 3;
/** Frames in the move walked here: the film's rate over the move's four beats. */
const FRAMES = 240;
/** The storm in view, and a second storm elsewhere. */
const AT = { lat: 33.75, lon: -84.39 }, ELSEWHERE = { lat: 41.6, lon: -93.6 };
const RAW: Readonly<Record<string, unknown>> = { 'storm.lat': AT.lat, 'storm.lon': AT.lon, 'storm[here].lat': AT.lat, 'storm[here].lon': AT.lon, 'storm[far].lat': ELSEWHERE.lat, 'storm[far].lon': ELSEWHERE.lon };
const STORMS = ['here', 'far'];
const values = { get: (name: string) => (name in RAW ? { raw: RAW[name] } : undefined), ids: (kind: string) => (kind === 'storm' ? STORMS : []), count: (kind: string) => (kind === 'storm' ? STORMS.length : 0) } as unknown as SceneValues;
/** A ground of the test's own: the storm's point on the Map's laying, the Storm's about the origin, 8 times apart. */
const GROUND: GroundOf = () => ({ times: 8, map: [0.5, -0.25], storm: [0, 0] });
/** The least of the larger of the two vapours (the cell's, the tower's) in any frame: each is half at the middle of the clearing. */
const NEVER_UNDER = 0.45;
/** The most a vapour may change in one frame: four times its mean step over the one beat (60 frames) it changes in. */
const STEP_MOST = 4 / 60;

function staged(route: string) {
  return stageFrame({
    address: parseAddress(`/${route}`, config),
    format: { layout: 'desktop', width: size.width, height: size.height, pixelRatio: size.pixelRatio, tier: 'final', capture: true, diagnostic: null },
    motionBars: 0,
    worldMs: Date.parse(config.showcase.moment),
    place: { id: 'denver-co', latDeg: 39.7392, lonDeg: -104.9903, heightM: 1609, utcOffsetMinutes: -360 },
    values,
    config,
  });
}
function at(from: string, to: string, share: number) {
  const move = screenMove(parseAddress(`/${from}`, config).route, parseAddress(`/${to}`, config).route), end = moveEndBars(move, START_BARS);
  const a = staged(from), b = staged(to);
  return stageMove({ camera: a.camera, air: a.air, objects: [...a.objects] }, { camera: b.camera, air: b.air, objects: [...b.objects] }, moveState(move, START_BARS, START_BARS + (end - START_BARS) * share));
}
const cellOf = (objects: readonly WorldObject[], storm: string): WorldObject | undefined => objects.find((one) => one.part === CELL_HANDED.part && one.values.storm === storm);
const towerOf = (objects: readonly WorldObject[]): WorldObject | undefined => objects.find((one) => one.part === 'storm-sculpture');
const vapourOf = (object: WorldObject | undefined): number => (object ? object.arrival?.vapour ?? 1 : 0);

describe('Map to Storm: the cell handed on', () => {
  it('the Map stages the storm\'s cell with its place and the sculpture\'s width, and the Storm\'s slab says the same place', () => {
    const map = staged('map'), storm = staged('storm');
    const here = cellOf(map.objects, 'here')!, far = cellOf(map.objects, 'far')!, slab = storm.objects.find((one) => one.id === CELL_HANDED.slab)!;
    expect([here.values[CELL_HANDED.placeKeys[0]], here.values[CELL_HANDED.placeKeys[1]]]).toEqual([AT.lat, AT.lon]);
    expect([slab.values[CELL_HANDED.placeKeys[0]], slab.values[CELL_HANDED.placeKeys[1]]]).toEqual([AT.lat, AT.lon]);
    expect([far.values[CELL_HANDED.placeKeys[0]], far.values[CELL_HANDED.placeKeys[1]]]).toEqual([ELSEWHERE.lat, ELSEWHERE.lon]);
    const top = storm.objects.find((one) => one.part === 'storm-sculpture' && one.values.piece === 'top')!;
    expect(here.values[STORM_BODY.wideKey]).toBe(top.box[0]);
  });

  it('no frame of the move holds neither the cell nor the tower, and neither steps', () => {
    for (const [from, to] of [['map', 'storm'], ['storm', 'map']] as const) {
      let cellWas = -1, towerWas = -1, least = 1;
      for (let f = 0; f <= FRAMES; f += 1) {
        const frame = at(from, to, f / FRAMES);
        const cell = vapourOf(cellOf(frame.objects, 'here')), tower = vapourOf(towerOf(frame.objects));
        least = Math.min(least, Math.max(cell, tower));
        if (cellWas >= 0) {
          expect(Math.abs(cell - cellWas), `${from} to ${to}, frame ${f}, the cell`).toBeLessThanOrEqual(STEP_MOST);
          expect(Math.abs(tower - towerWas), `${from} to ${to}, frame ${f}, the tower`).toBeLessThanOrEqual(STEP_MOST);
        }
        cellWas = cell; towerWas = tower;
      }
      expect(least, `${from} to ${to}`).toBeGreaterThanOrEqual(NEVER_UNDER);
    }
  });

  it('the cell stands whole in vapour to the half and is gone by beat 3; going back it gathers in beat 2 and is whole from the half', () => {
    for (const share of [0.3, 0.4, 0.5]) expect(vapourOf(cellOf(at('map', 'storm', share).objects, 'here'))).toBe(1);
    expect(vapourOf(cellOf(at('map', 'storm', 0.625).objects, 'here'))).toBeGreaterThan(0);
    expect(vapourOf(cellOf(at('map', 'storm', 0.625).objects, 'here'))).toBeLessThan(1);
    for (const share of [0.75, 0.9]) expect(cellOf(at('map', 'storm', share).objects, 'here')).toBeUndefined();
    for (const share of [0.1, 0.25]) expect(cellOf(at('storm', 'map', share).objects, 'here')).toBeUndefined();
    expect(vapourOf(cellOf(at('storm', 'map', 0.375).objects, 'here'))).toBeGreaterThan(0);
    for (const share of [0.5, 0.6, 0.7]) expect(vapourOf(cellOf(at('storm', 'map', share).objects, 'here'))).toBe(1);
  });

  it('a cell of another storm leaves and arrives with the Map\'s rest, as before', () => {
    expect(vapourOf(cellOf(at('map', 'storm', 0.45).objects, 'far'))).toBeLessThan(0.25);
    for (const share of [0.5, 0.6]) expect(cellOf(at('map', 'storm', share).objects, 'far')).toBeUndefined();
    for (const share of [0.3, 0.5]) expect(cellOf(at('storm', 'map', share).objects, 'far')).toBeUndefined();
    // In another move the storm's own cell leaves with the rest too: nothing is handed on where no Storm's slab is.
    for (const share of [0.5, 0.7]) expect(cellOf(at('map', 'places', share).objects, 'here')).toBeUndefined();
  });
});

describe('Map to Storm: the storm\'s bodies keep their own size on the carried ground', () => {
  const read = (object: WorldObject, key: string): number => object.values[key] as number;

  it('every body of the Storm\'s unit stands at its rest size on the storm\'s point all the way', () => {
    for (const share of [0.55, 0.7, 0.9]) {
      const frame = at('map', 'storm', share), ride = groundRiders(frame, GROUND);
      const slab = ride(frame.objects.find((one) => one.id === GROUND_CARRIED.storm)!);
      expect(read(slab, GROUND_CARRY.growKey)).toBeLessThan(1);
      for (const one of frame.objects.filter((object) => object.unit === slab.unit && object.id !== slab.id)) {
        const ridden = ride(one);
        expect(read(ridden, GROUND_CARRY.growKey)).toBe(STORM_BODY.grow);
        for (const key of [GROUND_CARRY.xKey, GROUND_CARRY.zKey, GROUND_CARRY.fromXKey, GROUND_CARRY.fromZKey]) expect(ridden.values[key]).toBe(slab.values[key]);
      }
    }
  });

  it('the storm\'s cell goes from its own width toward the sculpture\'s by the way; another cell grows with the Map\'s slab', () => {
    let last = 1;
    for (const share of [0.1, 0.3, 0.5]) {
      const frame = at('map', 'storm', share), ride = groundRiders(frame, GROUND);
      const slab = ride(frame.objects.find((one) => one.id === GROUND_CARRIED.map)!), way = read(slab, GROUND_CARRIED.shareKey);
      const here = cellOf(frame.objects, 'here')!, grow = read(ride(here), GROUND_CARRY.growKey);
      expect(grow).toBeCloseTo(Math.pow(read(here, STORM_BODY.wideKey) / here.box[0], way), 12);
      expect(grow).toBeLessThan(last);
      last = grow;
      expect(stormBodyGrow(here, slab)).toBe(grow);
      const far = cellOf(frame.objects, 'far');
      if (far) {
        expect(stormBodyGrow(far, slab)).toBeNull();
        expect(read(ride(far), GROUND_CARRY.growKey)).toBe(read(slab, GROUND_CARRY.growKey));
      }
    }
  });
});
