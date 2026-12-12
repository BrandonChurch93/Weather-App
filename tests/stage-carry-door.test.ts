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
import { groundCarried, groundRiders, laidOnGround, ridesTheSea, type GroundOf } from '../src/world/stage/ride';
import { carriedBy, carryInto, carryTop } from '../src/world/land/cross';
import { GROUND_CARRY, STORM_BODY } from '../src/world/stage/settings';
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
  it('Map to Storm: both slabs are in the frame all the way of the move', () => {
    for (const share of [0.05, 0.2]) { const f = at('map', 'storm', share); expect(slab(f.objects, GROUND_CARRIED.map)).toBeDefined(); expect(slab(f.objects, GROUND_CARRIED.storm)).toBeDefined(); }
    for (const share of [0.4, 0.5, 0.6]) { const f = at('map', 'storm', share); expect(slab(f.objects, GROUND_CARRIED.map)).toBeDefined(); expect(slab(f.objects, GROUND_CARRIED.storm)).toBeDefined(); }
    for (const share of [0.9, 0.97]) { const f = at('map', 'storm', share); expect(slab(f.objects, GROUND_CARRIED.map)).toBeDefined(); expect(slab(f.objects, GROUND_CARRIED.storm)).toBeDefined(); }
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
    expect(slab(early.objects, GROUND_CARRIED.map)).toBeDefined();
    expect(slab(late.objects, GROUND_CARRIED.map)).toBeDefined();
    expect(slab(late.objects, GROUND_CARRIED.storm)).toBeDefined();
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

describe('the carry of Map to Storm: the top\'s pictures go with the body', () => {
  // The glass reads a slab's top by the stage's metres (`uSlabTopUv`). READ on the first frames of this door (Dec 11, 2026,
  // 7:20 PM MT): the body grew and the country's lines stood still under it. A carried point reads the texel it read at rest.
  const REST = [0.31, -0.02, 0, 0.04, 0.72, 0, 0.5, 0.45, 1]; // column-major, as three's Matrix3.elements
  const uvAt = (m: readonly number[], x: number, z: number): [number, number] => [m[0]! * x + m[3]! * z + m[6]!, m[1]! * x + m[4]! * z + m[7]!];

  it('a point carried by the body reads where it read at rest, and the rest comes back when the carry ends', () => {
    const uv = { elements: [...REST] };
    for (const way of [0.1, 0.5, 0.9]) {
      const slab = groundCarried({ id: 'map.slab', part: 'map-slab', values: { [GROUND_CARRIED.shareKey]: way, [GROUND_CARRIED.latKey]: 33.7, [GROUND_CARRIED.lonKey]: -84.4 } } as unknown as WorldObject, GROUND);
      const carried = carriedBy(slab)!;
      carryTop(uv, carried);
      for (const [x, z] of [[0.5, -0.25], [1.2, 0.3], [-0.7, 0.9]] as const) {
        const model = [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, x, 0, z, 1];
        carryInto(model, carried);
        const now = uvAt(uv.elements, model[12]!, model[14]!), rest = uvAt(REST, x, z);
        expect(now[0]).toBeCloseTo(rest[0], 9);
        expect(now[1]).toBeCloseTo(rest[1], 9);
      }
    }
    carryTop(uv, null);
    expect(uv.elements).toEqual(REST);
  });

  it('a top never carried is never written', () => {
    const uv = { elements: [...REST] };
    carryTop(uv, null);
    expect(uv.elements).toEqual(REST);
    carryTop(null, null);
  });
});

describe('the carry of Map to Storm: what stands on a carried slab rides it', () => {
  const KEYS = [GROUND_CARRY.growKey, GROUND_CARRY.xKey, GROUND_CARRY.zKey, GROUND_CARRY.fromXKey, GROUND_CARRY.fromZKey];

  it('the Storm\'s bodies take their slab\'s five numbers, the Map\'s take the Map\'s, and at rest nothing is written', () => {
    const f = at('map', 'storm', 0.6);
    const ride = groundRiders(f, GROUND);
    const stormSlab = ride(slab(f.objects, GROUND_CARRIED.storm)!), mapSlab = ride(slab(f.objects, GROUND_CARRIED.map)!);
    const tower = f.objects.find((one) => one.unit === stormSlab.unit && one.part === 'storm-sculpture');
    expect(tower).toBeDefined();
    const ridden = ride(tower!);
    // The Storm's bodies keep their own size (`STORM_BODY`, tests/stage-cell-handed.test.ts): the slab's point, not its growth.
    for (const key of KEYS) expect(ridden.values[key]).toBe(key === GROUND_CARRY.growKey ? STORM_BODY.grow : stormSlab.values[key]);
    const other = f.objects.find((one) => one.unit === mapSlab.unit && one.id !== GROUND_CARRIED.map);
    if (other) for (const key of KEYS) expect(ride(other).values[key]).toBe(mapSlab.values[key]);
    const rest = staged('storm');
    const still = groundRiders(rest, GROUND);
    for (const one of rest.objects) expect(still(one)).toBe(one);
  });

  it('a body laid on the ground stands on the cell\'s point at its own size', () => {
    const f = at('map', 'storm', 0.6);
    const ride = groundRiders(f, GROUND);
    const stormSlab = ride(slab(f.objects, GROUND_CARRIED.storm)!);
    const tower = ride(f.objects.find((one) => one.part === 'storm-sculpture')!);
    const model = [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0.2, 0, 1];
    const laid = laidOnGround(model, tower)!;
    expect(laid.grow).toBe(STORM_BODY.grow);
    expect(model[0]).toBe(laid.grow);
    expect(model[12]).toBeCloseTo(stormSlab.values[GROUND_CARRY.xKey] as number, 12);
    expect(model[14]).toBeCloseTo(stormSlab.values[GROUND_CARRY.zKey] as number, 12);
    expect(model[13]).toBeCloseTo(0.2 * laid.grow, 12);
    const plain = [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1];
    expect(laidOnGround(plain, staged('storm').objects[0])).toBeNull();
    expect(plain[0]).toBe(1);
  });
});
