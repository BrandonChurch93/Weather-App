// THE CARRY'S DOOR, a first form (kit/spec/MOTION.md 9.4, Map to Storm: "The slab under the cell becomes the Storm page's
// slab"; the lead's rulings of Dec 11, 2026, 6:00 and 6:41 PM MT): the mover keeps both slabs in the frame with no arrival
// and says the way; the stage's ride turns the way into the similarity the land's drawers lay the two bodies by.
import { describe, expect, it } from 'vitest';
import { parseAddress } from '../src/app/address';
import type { AppConfig } from '../src/core/config';
import type { WorldObject } from '../src/core/frame';
import { moveEndBars, moveState, screenMove } from '../src/motion/moves';
import { stageMove } from '../src/motion/stageMove';
import { GROUND_CARRIED } from '../src/motion/travellers';
import { stageFrame } from '../src/scenes';
import { groundCarried, ridesTheSea, type GroundOf } from '../src/world/stage/ride';
import { GROUND_CARRY } from '../src/world/stage/settings';
import { readJson } from './helpers';

const config = readJson<AppConfig>('config/showcase.json');
const size = config.sizes.desktop;
const START_BARS = 3;

function staged(route: string) {
  return stageFrame({
    address: parseAddress(`/${route}`, config),
    format: { layout: 'desktop', width: size.width, height: size.height, pixelRatio: size.pixelRatio, tier: 'final', capture: true, diagnostic: null },
    motionBars: 0,
    worldMs: Date.parse(config.showcase.moment),
    place: { id: 'denver-co', latDeg: 39.7392, lonDeg: -104.9903, heightM: 1609, utcOffsetMinutes: -360 },
    values: null,
    config,
  });
}

/** The move's frame at a share of its length, as the mover folds it. */
function at(from: string, to: string, share: number) {
  const move = screenMove(parseAddress(`/${from}`, config).route, parseAddress(`/${to}`, config).route), end = moveEndBars(move, START_BARS);
  const a = staged(from), b = staged(to);
  return stageMove({ camera: a.camera, air: a.air, objects: [...a.objects] }, { camera: b.camera, air: b.air, objects: [...b.objects] }, moveState(move, START_BARS, START_BARS + (end - START_BARS) * share));
}

const slab = (objects: readonly WorldObject[], id: string): WorldObject | undefined => objects.find((object) => object.id === id);
const GROUND: GroundOf = () => ({ times: 8, map: [0.5, -0.25], storm: [0, 0] });

describe('the carry of Map to Storm: the mover keeps both slabs, with no arrival', () => {
  it('Map to Storm: the Map\'s slab to three quarters, the Storm\'s from a quarter, both in the middle', () => {
    for (const share of [0.05, 0.2]) { const f = at('map', 'storm', share); expect(slab(f.objects, GROUND_CARRIED.map)).toBeDefined(); expect(slab(f.objects, GROUND_CARRIED.storm)).toBeUndefined(); }
    for (const share of [0.4, 0.5, 0.6]) { const f = at('map', 'storm', share); expect(slab(f.objects, GROUND_CARRIED.map)).toBeDefined(); expect(slab(f.objects, GROUND_CARRIED.storm)).toBeDefined(); }
    for (const share of [0.9, 0.97]) { const f = at('map', 'storm', share); expect(slab(f.objects, GROUND_CARRIED.map)).toBeUndefined(); expect(slab(f.objects, GROUND_CARRIED.storm)).toBeDefined(); }
  });

  it('no arrival stands on a carried slab, the way grows toward the Storm and both slabs say one way and one place', () => {
    let last = -1;
    for (const share of [0.05, 0.3, 0.5, 0.7, 0.95]) {
      const f = at('map', 'storm', share);
      const both = [slab(f.objects, GROUND_CARRIED.map), slab(f.objects, GROUND_CARRIED.storm)].filter((one): one is WorldObject => one !== undefined);
      expect(both.length).toBeGreaterThan(0);
      for (const one of both) {
        expect(one.arrival ?? null).toBeNull();
        expect(ridesTheSea(one, f)).toBe(false);
        expect(one.values[GROUND_CARRIED.shareKey]).toBe(both[0].values[GROUND_CARRIED.shareKey]);
        expect(typeof one.values[GROUND_CARRIED.latKey]).toBe('number');
        expect(typeof one.values[GROUND_CARRIED.lonKey]).toBe('number');
      }
      const way = both[0].values[GROUND_CARRIED.shareKey] as number;
      expect(way).toBeGreaterThan(last);
      last = way;
    }
  });

  it('Storm to Map is the mirror: the way falls from the Storm\'s rest to the Map\'s', () => {
    const early = at('storm', 'map', 0.1), late = at('storm', 'map', 0.9);
    expect(slab(early.objects, GROUND_CARRIED.storm)).toBeDefined();
    expect(slab(early.objects, GROUND_CARRIED.map)).toBeUndefined();
    expect(slab(late.objects, GROUND_CARRIED.map)).toBeDefined();
    expect(slab(late.objects, GROUND_CARRIED.storm)).toBeUndefined();
    expect(slab(early.objects, GROUND_CARRIED.storm)!.values[GROUND_CARRIED.shareKey] as number).toBeGreaterThan(slab(late.objects, GROUND_CARRIED.map)!.values[GROUND_CARRIED.shareKey] as number);
  });

  it('at rest and in another move no slab carries a way', () => {
    expect(slab(staged('map').objects, GROUND_CARRIED.map)!.values[GROUND_CARRIED.shareKey]).toBeUndefined();
    expect(slab(staged('storm').objects, GROUND_CARRIED.storm)!.values[GROUND_CARRIED.shareKey]).toBeUndefined();
    const other = slab(at('map', 'places', 0.2).objects, GROUND_CARRIED.map);
    expect(other?.values[GROUND_CARRIED.shareKey]).toBeUndefined();
  });
});

describe('the carry of Map to Storm: the ride\'s five numbers', () => {
  const body = (part: string, way: number): WorldObject => ({ id: part, part, unit: 'map', at: { position: [0, 0, 0], rotation: [0, 0, 0], scale: [1, 1, 1] }, box: [1, 0.1, 1], values: { [GROUND_CARRIED.shareKey]: way, [GROUND_CARRIED.latKey]: 33.7, [GROUND_CARRIED.lonKey]: -84.4 } } as unknown as WorldObject);
  const read = (object: WorldObject, key: string): number => object.values[key] as number;

  it('the two bodies keep the ratio `times` and one point in every frame, and each rests at its own end', () => {
    for (const way of [0, 0.25, 0.5, 0.75, 1]) {
      const map = groundCarried(body('map-slab', way), GROUND), storm = groundCarried(body(GROUND_CARRY.stormPart, way), GROUND);
      expect(read(map, GROUND_CARRY.growKey) / read(storm, GROUND_CARRY.growKey)).toBeCloseTo(8, 9);
      expect(read(map, GROUND_CARRY.xKey)).toBe(read(storm, GROUND_CARRY.xKey));
      expect(read(map, GROUND_CARRY.zKey)).toBe(read(storm, GROUND_CARRY.zKey));
      expect([read(map, GROUND_CARRY.fromXKey), read(map, GROUND_CARRY.fromZKey)]).toEqual([0.5, -0.25]);
      expect([read(storm, GROUND_CARRY.fromXKey), read(storm, GROUND_CARRY.fromZKey)]).toEqual([0, 0]);
    }
    const mapRest = groundCarried(body('map-slab', 0), GROUND), stormRest = groundCarried(body(GROUND_CARRY.stormPart, 1), GROUND);
    expect(read(mapRest, GROUND_CARRY.growKey)).toBe(1);
    expect([read(mapRest, GROUND_CARRY.xKey), read(mapRest, GROUND_CARRY.zKey)]).toEqual([0.5, -0.25]);
    expect(read(stormRest, GROUND_CARRY.growKey)).toBe(1);
    expect([read(stormRest, GROUND_CARRY.xKey), read(stormRest, GROUND_CARRY.zKey)]).toEqual([0, 0]);
  });

  it('with no way on it, or no ground in yet, the slab is handed on as it is', () => {
    const plain = { ...body('map-slab', 0.5), values: {} } as WorldObject;
    expect(groundCarried(plain, GROUND)).toBe(plain);
    const waiting = body('map-slab', 0.5);
    expect(groundCarried(waiting, () => null)).toBe(waiting);
  });
});
