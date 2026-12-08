// THE LAND THAT COMES LATE, THE STAGE'S SIDE (kit/FAULTS.md 132; the lead's order of Dec 6, 2026, 1:32 PM MT, item 7: "the late
// land rises as a whole over `LATE_OBJECTS_BEATS`, never a step inside one frame (D222). The cells and Denver's cloud ride the
// slab: they come with it, not before it."). What the stage gives the land (`comeBars`, `came`), how what stands on the land
// goes by the share the land says (`ridingAt`), and when the land may work ahead (`mayWarm`). Under reduced motion the length is
// none (the lead's word of 2:28 PM MT: "0 bars under reduced motion"). The land's own rise is the land's
// (tests/land-comes.test.ts).
import { describe, expect, it } from 'vitest';
import { parseAddress } from '../src/app/address';
import type { AppConfig } from '../src/core/config';
import type { WorldFrame, WorldObject } from '../src/core/frame';
import { BEATS_PER_BAR } from '../src/core/settings';
import { LATE_OBJECTS_BEATS } from '../src/motion/settings';
import { stageFrame } from '../src/scenes';
import { mapLandGiven, ridingAt } from '../src/scenes/map/land';
import { DENVER_DEG, LAND_AHEAD_REST_BEATS, LAND_COME_BARS_REDUCED, RIDERS_FROM_SHARE, RIDES_THE_SLAB } from '../src/scenes/map/settings';
import { RAIN } from '../src/world/weather/settings';
import { rainLandAmount, rainUniforms, updateRainUniforms } from '../src/world/weather/setup';
import { standInHere } from '../src/world/standin';
import { readJson } from './helpers';

const config = readJson<AppConfig>('config/showcase.json');
/** Shares of the land there that are tried, none to whole. */
const SHARES = Array.from({ length: 41 }, (_, k) => k / 40);

function frameOf(path: string, capture: boolean): WorldFrame {
  const size = config.sizes.desktop;
  return stageFrame({
    address: parseAddress(path, config),
    format: { layout: 'desktop', width: size.width, height: size.height, pixelRatio: size.pixelRatio, tier: capture ? 'final' : 'high', capture, diagnostic: null },
    motionBars: 0,
    worldMs: Date.parse(config.showcase.moment),
    place: { id: 'denver-co', latDeg: DENVER_DEG.lat, lonDeg: DENVER_DEG.lon, heightM: 1609, utcOffsetMinutes: -360 },
    config,
    values: null,
  });
}
const never = { file: async (): Promise<Uint8Array> => { throw new Error('not read here'); }, shipped: async (): Promise<unknown> => null };

describe('the land that comes late, the stage\'s side', () => {
  const map = frameOf('/map', false);
  const cloud = map.objects.find((object) => object.id === 'map.cloud.denver')!;
  // A cell stands only where the day's values hold a storm; here one is made of the cloud's box under the cells' part.
  const riders: WorldObject[] = [cloud, { ...cloud, id: 'map.cell.0', part: 'storm-cells' }];

  it('Denver\'s cloud and the cells are the Map\'s own and of the parts that ride', () => {
    expect(cloud).toBeDefined();
    for (const object of riders) {
      expect(object.unit, object.id).toBe(RIDES_THE_SLAB.unit);
      expect(RIDES_THE_SLAB.parts as readonly string[], object.id).toContain(object.part);
    }
  });

  it('gives the land the motion\'s own length for late objects, in bars, and none under reduced motion', () => {
    const given = mapLandGiven(config, never);
    expect(given.comeBars).toBe(LATE_OBJECTS_BEATS / BEATS_PER_BAR);
    expect(given.comeBars).toBeGreaterThan(0);
    // The land says what is there in a frame under reduced motion: from then the length is none, read by the land in the next frame it draws.
    given.came(0, { ...map, reducedMotion: true });
    expect(given.comeBars).toBe(LAND_COME_BARS_REDUCED);
    expect(LAND_COME_BARS_REDUCED).toBe(0);
    // And a frame drawn says it too, with no land in it.
    const other = mapLandGiven(config, never);
    other.ahead({ ...frameOf('/now', false), reducedMotion: true });
    expect(other.comeBars).toBe(0);
    other.ahead(frameOf('/now', false));
    expect(other.comeBars).toBe(LATE_OBJECTS_BEATS / BEATS_PER_BAR);
  });

  it('a whole land leaves every object as staged, the same object', () => {
    for (const object of map.objects) expect(ridingAt(object, 1), object.id).toBe(object);
  });

  it('with no land there a rider is not seen, and it comes without a step as the land does: never further here than the land', () => {
    for (const object of riders) {
      expect(standInHere(ridingAt(object, 0)), object.id).toBe(0);
      let before = 0;
      for (const share of SHARES) {
        const here = standInHere(ridingAt(object, share)) / standInHere(object);
        expect(here, `${object.id} at ${share}`).toBeGreaterThanOrEqual(before);
        expect(here, `${object.id} at ${share}`).toBeLessThanOrEqual(1);
        // No step: between two shares a 40th apart it grows by no more than its steepest slope allows (twice a share, `form`'s two
        // halves, over the part of the rise it forms in).
        expect(here - before, `${object.id} at ${share}`).toBeLessThanOrEqual(2 / (1 - RIDERS_FROM_SHARE) / 40 + 1e-9);
        before = here;
      }
      expect(before, object.id).toBe(1);
    }
  });

  it('a rider is not drawn while the land at its place is under the water: nothing of it under the named share (the lead, 4:31 PM MT)', () => {
    expect(RIDERS_FROM_SHARE).toBe(0.55); // the pin: the made value
    for (const object of riders) {
      for (const share of SHARES.filter((one) => one <= RIDERS_FROM_SHARE)) expect(standInHere(ridingAt(object, share)), `${object.id} at ${share}`).toBe(0);
      expect(standInHere(ridingAt(object, RIDERS_FROM_SHARE + 0.05)), object.id).toBeGreaterThan(0);
    }
  });

  it('what does not stand on the land is not touched: the slab itself, and the same parts on another unit', () => {
    const slab = map.objects.find((object) => object.id === 'map.slab')!;
    expect(ridingAt(slab, 0.3)).toBe(slab);
    const elsewhere: WorldObject = { ...riders[0]!, unit: 'storm' };
    expect(ridingAt(elsewhere, 0.3)).toBe(elsewhere);
  });

  it('a rider already arriving or leaving keeps its own way and is never further here than the land', () => {
    const own = { way: 'unform' as const, share: 0.25, vapour: 1, glass: 0.5, opacity: 1, weatherBorn: false };
    const leaving: WorldObject = { ...riders[0]!, arrival: own };
    for (const share of SHARES) {
      const ridden = ridingAt(leaving, share);
      if (share >= 1) { expect(ridden).toBe(leaving); continue; }
      expect(ridden.arrival!.way).toBe('unform');
      expect(ridden.arrival!.share).toBe(own.share);
      expect(ridden.arrival!.vapour).toBeLessThanOrEqual(own.vapour);
      expect(ridden.arrival!.glass).toBeLessThanOrEqual(own.glass);
      expect(standInHere(ridden)).toBeLessThanOrEqual(standInHere(ridingAt(riders[0]!, share)) + 1e-9);
    }
  });

  it('the share the land says holds while the slab is in the frames, and is 1 again after a frame with no slab', () => {
    const given = mapLandGiven(config, never);
    expect(given.cameShare()).toBe(1);
    given.came(0.775, map);
    expect(given.cameShare()).toBe(0.775);
    expect(given.riding(riders[0]!).arrival!.share).toBeCloseTo(0.5, 12); // half way from the riders' share to whole
    // The frame is drawn. The frame after it is staged by this share (the Map's fall, kit/FAULTS.md 146; the lead's ruling 1 of
    // Dec 6, 2026, 6:46 PM MT), so it stays while the slab is there.
    given.ahead(map);
    expect(given.cameShare()).toBe(0.775);
    given.ahead(frameOf('/now', false)); // the Map is left
    expect(given.cameShare()).toBe(1);
    expect(given.riding(riders[0]!)).toBe(riders[0]);
  });

  it('the land\'s word goes on to the rain of the frame\'s own objects (kit/FAULTS.md 132)', () => {
    const given = mapLandGiven(config, never);
    const u = rainUniforms({ shutterS: 1 / 60, minDrawPx: 2, focalPx: 1000 });
    // A frame of the Map that holds a boxed rain (the rain hears the land only where it has one: a rain that states its gap).
    const rain = { ...cloud, id: 'map.rain', part: 'rain', values: { [RAIN.box.states]: 1 } } as WorldObject;
    const wet: WorldFrame = { ...map, objects: [...map.objects, rain] };
    updateRainUniforms(u, { visibilityM: 9000, windFromDeg: null, windMph: null, headingDeg: null, objects: wet.objects });
    expect(u.uLand.value).toBe(1);
    given.came(0.9, wet);
    expect(u.uLand.value).toBeCloseTo(rainLandAmount(0.9), 12);
    given.came(0, wet);
    expect(u.uLand.value).toBe(0);
    // Another frame's objects are not this rain's: the word changes nothing there.
    given.came(1, { ...wet, objects: [...wet.objects] });
    expect(u.uLand.value).toBe(0);
  });

  it('the land may work ahead only once the read ahead has begun, only in a frame at rest, never on a capture page', () => {
    const now = frameOf('/now', false);
    const moving: WorldFrame = { ...now, objects: now.objects.map((object, k) => (k === 0 ? { ...object, arrival: { way: 'form' as const, share: 0.5, vapour: 0.5, glass: 0.5, opacity: 1, weatherBorn: false } } : object)) };
    const given = mapLandGiven(config, { ...never, file: async () => new Uint8Array() });
    expect(given.mayWarm(now)).toBe(false);
    // Two frames at rest, the named rest apart by the motion's time: the read ahead has begun.
    given.ahead(now);
    given.ahead({ ...now, motionBars: now.motionBars + LAND_AHEAD_REST_BEATS / BEATS_PER_BAR });
    expect(given.aheadInfo().begun).toBe(true);
    expect(given.mayWarm(now)).toBe(true);
    expect(given.mayWarm(moving)).toBe(false);
    expect(given.mayWarm(frameOf('/now', true))).toBe(false);
  });
});
