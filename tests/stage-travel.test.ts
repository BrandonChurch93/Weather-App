// WHAT TRAVELS FROM NOW TO THE MAP (kit/spec/MOTION.md 9.4, line 1146: "The slab rises out of the sea as a rigid whole. The
// showcase sculpture is seen smaller and smaller and becomes the map's cloud over the place now on screen."; kit/FAULTS.md
// 164; the lead's order of Dec 6, 2026, 11:28 PM MT). The move named the two travellers and the table of which objects a
// traveller is (src/motion/travellers.ts) had no row for either, so the two screens' rests crossed over: the sculpture
// unformed, a frame stood with no cloud over the rain, and the slab and the Map's cloud formed after it.
// Held here, on real frames (`stageFrame`) folded by the mover's own `stageMove`: no frame of the move is without the one
// cloud; the slab rises through the whole move and stands at its place only at the end; going back is the same table the
// other way; and a Map that stages no cloud has no pair.
import { beforeEach, describe, expect, it } from 'vitest';
import { parseAddress } from '../src/app/address';
import type { AppConfig } from '../src/core/config';
import type { WorldFrame, WorldObject } from '../src/core/frame';
import { BEATS_PER_BAR } from '../src/core/settings';
import { moveEndBars, moveState, screenMove } from '../src/motion/moves';
import { UNDER_SEA_M } from '../src/motion/settings';
import { changedHands, stageMove, type MovedObject } from '../src/motion/stageMove';
import { CARRIED, OF_THE_SEA } from '../src/motion/travellers';
import { stageFrame } from '../src/scenes';
import type { Staged } from '../src/scenes/contract';
import { FALL_WHOLE, hearFall } from '../src/scenes/map/fall';
import { FIRST_PLACE_AT } from '../src/scenes/settings';
import { readJson } from './helpers';

const config = readJson<AppConfig>('config/showcase.json');
const LAYOUTS = ['desktop', 'ipad', 'iphone'] as const;
const NOW = '/?kind=rainbow', MAP = '/map?kind=rainbow';
const SCULPTURE = 'now.sculpture', CLOUD = 'map.cloud.denver', SLAB = 'map.slab';
// A live frame's step: a sixtieth of a second, in bars (a beat is the config's second).
const FRAME_BARS = 1 / 60 / config.motion.liveBeatSeconds / BEATS_PER_BAR;
// The move begins a quarter of a beat past a beat, as a press does that is not on the beat (it is lengthened to end on one).
const START_BARS = 3 + 0.25 / BEATS_PER_BAR;
const NEAR = 1e-9;

const staged = (address: string, bars: number, layout: (typeof LAYOUTS)[number]): WorldFrame => {
  const parsed = parseAddress(address, config);
  return stageFrame({
    address: parsed,
    format: { layout, width: config.sizes[layout].width, height: config.sizes[layout].height, pixelRatio: 1, tier: 'high', capture: false, diagnostic: null },
    motionBars: bars,
    worldMs: Date.parse(config.showcase.moment),
    place: { id: parsed.place, ...FIRST_PLACE_AT, utcOffsetMinutes: -360 },
    values: null,
    config,
  });
};
const asStaged = (frame: WorldFrame): Staged => ({ camera: frame.camera, air: frame.air, objects: [...frame.objects] });
/** Every frame of the move between two addresses, from its first to the one before its end, with the move's share. */
function framesOf(fromAddress: string, toAddress: string, layout: (typeof LAYOUTS)[number]): { share: number; late: boolean; objects: MovedObject[] }[] {
  const move = screenMove(parseAddress(fromAddress, config).route, parseAddress(toAddress, config).route);
  const end = moveEndBars(move, START_BARS);
  const frames: { share: number; late: boolean; objects: MovedObject[] }[] = [];
  for (let bars = START_BARS; bars < end - NEAR; bars += FRAME_BARS) {
    const state = moveState(move, START_BARS, bars);
    frames.push({ share: state.share, late: changedHands(state), objects: stageMove(asStaged(staged(fromAddress, bars, layout)), asStaged(staged(toAddress, bars, layout)), state).objects });
  }
  return frames;
}
const clouds = (objects: readonly WorldObject[]): WorldObject[] => objects.filter((one) => one.id === SCULPTURE || one.id === CLOUD);
const far = (a: readonly number[], b: readonly number[]): number => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);

beforeEach(() => hearFall(FALL_WHOLE));

describe('what travels from Now to the Map', () => {
  it('the table names the two travellers of the move, each once, by the names the stage gives', () => {
    const names = screenMove('now', 'map').travels.map((one) => one.name);
    expect(names).toContain('showcase-to-map-cloud');
    expect(names).toContain('slab-rises');
    expect(CARRIED.filter((pair) => pair.traveller === 'showcase-to-map-cloud')).toEqual([{ traveller: 'showcase-to-map-cloud', one: SCULPTURE, other: CLOUD }]);
    expect(OF_THE_SEA.filter((thing) => thing.traveller === 'slab-rises')).toEqual([{ traveller: 'slab-rises', id: SLAB, beneath: null }]);
    for (const layout of LAYOUTS) {
      expect(staged(NOW, 0, layout).objects.filter((one) => one.id === SCULPTURE).length, layout).toBe(1);
      const map = staged(MAP, 0, layout).objects;
      expect(map.filter((one) => one.id === CLOUD).length, layout).toBe(1);
      expect(map.filter((one) => one.id === SLAB).length, layout).toBe(1);
    }
  });

  it('no frame of the move is without the cloud, and none holds two: one glass cloud, whole on every frame, with one change of part, where the words change hands', () => {
    for (const layout of LAYOUTS) {
      const from = staged(NOW, START_BARS, layout).objects.find((one) => one.id === SCULPTURE)!;
      const to = staged(MAP, START_BARS, layout).objects.find((one) => one.id === CLOUD)!;
      expect(from.part).not.toBe(to.part);
      const frames = framesOf(NOW, MAP, layout);
      expect(frames.length).toBeGreaterThan(200);
      let left = far(from.at.position, to.at.position) + NEAR, handed = 0, wasCloud = false, rose = 0;
      for (const frame of frames) {
        const one = clouds(frame.objects);
        expect(one.length, `${layout} at ${frame.share}`).toBe(1);
        const cloud = one[0] as MovedObject;
        // It bears the old screen's name and part until the move's words change hands, and the new screen's from there.
        expect(cloud.id, `${layout} at ${frame.share}`).toBe(frame.late ? CLOUD : SCULPTURE);
        expect(cloud.part, `${layout} at ${frame.share}`).toBe(frame.late ? to.part : from.part);
        if (cloud.id === CLOUD && !wasCloud) handed += 1;
        wasCloud = cloud.id === CLOUD;
        // It only comes nearer its place on the Map.
        const now = far(cloud.at.position, to.at.position);
        expect(now, `${layout} at ${frame.share}`).toBeLessThanOrEqual(left + NEAR);
        left = now;
        // Whole all the way: as the sculpture it says no arrival; as the Map's cloud it arrives (the lead's order of Dec 7, 2026,
        // 12:22 AM MT: `form`, its share 0 on the frame the part changes, rising to 1 at the end) with its glass, its vapour
        // and its opacity whole on every frame, so nothing of it is ever taken away.
        if (!frame.late) expect(cloud.arrival, `${layout} at ${frame.share}`).toBeUndefined();
        else {
          expect(cloud.arrival, `${layout} at ${frame.share}`).toEqual({ way: 'form', share: expect.any(Number), vapour: 1, glass: 1, opacity: 1, weatherBorn: true });
          expect(cloud.arrival!.share, `${layout} at ${frame.share}`).toBeGreaterThanOrEqual(rose);
          expect(cloud.arrival!.share).toBeLessThan(1);
          rose = cloud.arrival!.share;
        }
      }
      expect(handed, layout).toBe(1);
      // The arrival begins at nothing on the frame of the change (within a frame's step) and has all but ended on the last.
      const first = frames.find((frame) => frame.late)!, last = frames.at(-1)!;
      const span = 1 - first.share, step = frames[1].share - frames[0].share;
      expect((clouds(first.objects)[0] as MovedObject).arrival!.share).toBeLessThan(step / span + NEAR);
      expect((clouds(last.objects)[0] as MovedObject).arrival!.share).toBeGreaterThan(1 - 2 * step / span);
      expect((clouds(last.objects)[0] as MovedObject).arrival!.share).toBeCloseTo((last.share - first.share) / span, 2);
      expect(clouds(frames[0].objects)[0].id).toBe(SCULPTURE);
      expect(clouds(frames.at(-1)!.objects)[0].id).toBe(CLOUD);
      // No step where the part changes: the place and the box go on.
      const change = frames.findIndex((frame) => frame.late);
      expect(change).toBeGreaterThan(0);
      expect(far(clouds(frames[change - 1].objects)[0].at.position, clouds(frames[change].objects)[0].at.position)).toBeLessThan(far(from.at.position, to.at.position) * 0.05);
      expect(far(clouds(frames[change - 1].objects)[0].box, clouds(frames[change].objects)[0].box)).toBeLessThan(far(from.box, to.box) * 0.05 + NEAR);
    }
  });

  it('the slab rises through the whole move as a rigid whole: under the sea at the start, higher on every frame, at its place only at the end', () => {
    for (const layout of LAYOUTS) {
      const whole = staged(MAP, START_BARS, layout).objects.find((one) => one.id === SLAB)!;
      const frames = framesOf(NOW, MAP, layout);
      let was = -Infinity, seen = 0;
      for (const frame of frames) {
        const slab = frame.objects.find((one) => one.id === SLAB);
        // It is in every frame once it has begun to rise (the move's first frame is the old screen's own).
        if (!slab) { expect(seen, `${layout} at ${frame.share}`).toBe(0); continue; }
        seen += 1;
        // Rigid and whole: its own box and turn, no vapour, no glass, only its height changes.
        expect(slab.arrival, `${layout} at ${frame.share}`).toBeUndefined();
        expect(slab.box).toEqual(whole.box);
        expect(slab.at.rotation).toEqual(whole.at.rotation);
        expect(slab.at.position[0]).toBeCloseTo(whole.at.position[0], 9);
        expect(slab.at.position[2]).toBeCloseTo(whole.at.position[2], 9);
        expect(slab.at.position[1], `${layout} at ${frame.share}`).toBeGreaterThan(was);
        expect(slab.at.position[1], `${layout} at ${frame.share}`).toBeLessThan(whole.at.position[1]);
        was = slab.at.position[1];
      }
      expect(frames.length - seen, layout).toBeLessThanOrEqual(1);
      // Its first frame is under the water: the top face of its box below the sea's level.
      const first = frames.find((frame) => frame.objects.some((one) => one.id === SLAB))!.objects.find((one) => one.id === SLAB)!;
      expect(first.at.position[1] + first.box[1] / 2).toBeLessThan(0);
      // The land's highest point stands on that face (`landHighM`): it too is under the sea, `UNDER_SEA_M` under at the start.
      const high = first.values.landHighM as number;
      expect(high).toBeGreaterThan(0);
      expect(first.at.position[1] + first.box[1] / 2 + high).toBeLessThan(0);
      expect(first.at.position[1] + first.box[1] / 2).toBeGreaterThan(-UNDER_SEA_M - high - NEAR);
      // The move done is the Map's own staging: the slab at its place.
      const move = screenMove('now', 'map');
      const end = moveEndBars(move, START_BARS);
      const done = stageMove(asStaged(staged(NOW, end, layout)), asStaged(staged(MAP, end, layout)), moveState(move, START_BARS, end)).objects.find((one) => one.id === SLAB)!;
      expect(done.at.position).toEqual(staged(MAP, end, layout).objects.find((one) => one.id === SLAB)!.at.position);
    }
  });

  it('going back is the same table the other way: the cloud and the slab of a frame of the way back are those of the way there as far before its end', () => {
    for (const layout of LAYOUTS) {
      const there = framesOf(NOW, MAP, layout), back = framesOf(MAP, NOW, layout);
      expect(back.length).toBe(there.length);
      // Frame n of the way back stands as far past its start as frame (count - n) of the way there stands before its end.
      for (let n = 1; n < back.length; n += 1) {
        const mirror = there[there.length - n];
        expect(back[n].share + mirror.share, `${layout} frame ${n}`).toBeCloseTo(1, 9);
        for (const pick of [clouds, (objects: readonly WorldObject[]) => objects.filter((one) => one.id === SLAB)]) {
          const a = pick(back[n].objects) as MovedObject[], b = pick(mirror.objects) as MovedObject[];
          expect(a.length, `${layout} frame ${n}`).toBe(b.length);
          for (let i = 0; i < a.length; i += 1) {
            expect(a[i].id).toBe(b[i].id);
            expect(a[i].part).toBe(b[i].part);
            expect(far(a[i].at.position, b[i].at.position), `${layout} frame ${n}`).toBeLessThan(1e-6);
            expect(far(a[i].box, b[i].box)).toBeLessThan(1e-6);
            if (b[i].arrival) expect(a[i].arrival!.glass).toBeCloseTo(b[i].arrival!.glass, 6); else expect(a[i].arrival).toBeUndefined();
            // The Map's cloud leaves as it came: `unform`, its share 0 at the way back's start, rising to 1 up to the frame
            // the part changes back, as far as the way there's `form` stood from its end; whole in glass, vapour and opacity.
            if (a[i].id === CLOUD) {
              expect(a[i].arrival, `${layout} frame ${n}`).toEqual({ way: 'unform', share: expect.any(Number), vapour: 1, glass: 1, opacity: 1, weatherBorn: false });
              expect(a[i].arrival!.share + b[i].arrival!.share, `${layout} frame ${n}`).toBeCloseTo(1, 6);
            }
          }
        }
      }
      // The way back begins with the Map's cloud and ends with the sculpture, and no frame is without one.
      expect(clouds(back[1].objects)[0].id).toBe(CLOUD);
      expect(clouds(back.at(-1)!.objects)[0].id).toBe(SCULPTURE);
      for (const frame of back) expect(clouds(frame.objects).length, `${layout} at ${frame.share}`).toBe(1);
    }
  });

  it('a Map that stages no cloud (a layer that is not the rain\'s) has no pair: the sculpture leaves with the old screen\'s rest, and the slab still rises', () => {
    const frames = framesOf(NOW, '/map?kind=rainbow&layer=wind', 'desktop');
    expect(frames.every((frame) => !frame.objects.some((one) => one.id === CLOUD))).toBe(true);
    const sculptures = frames.filter((frame) => frame.objects.some((one) => one.id === SCULPTURE));
    expect(sculptures.length).toBeGreaterThan(0);
    expect(sculptures.length).toBeLessThan(frames.length);
    expect((sculptures.at(-1)!.objects.find((one) => one.id === SCULPTURE) as MovedObject).arrival?.way).toBe('unform');
    expect(frames.filter((frame) => frame.objects.some((one) => one.id === SLAB)).length).toBeGreaterThanOrEqual(frames.length - 1);
  });
});
