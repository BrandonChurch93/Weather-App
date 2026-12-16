// THE MAP'S SEATS (kit/FAULTS.md 160, 129 and 172; the lead's rulings of Dec 7, 2026, 1:20, 1:33 and 1:51 AM MT).
//   - Denver's cloud hangs `CLOUD_MID_OVER_LAND_M` over the land and `CLOUD_TOWARD_EYE_M` toward the eye, the same on the three
//     layouts, so that the rain under it lands where approved 09 has the patch. Its box, the slab and the camera are held by
//     `tests/map-slab.test.ts` and `tests/map-cities.test.ts`; the storm's cell by `tests/map-cells.test.ts`.
//   - The Map's camera has its own heading, one number under every kind and at every hour.
//   - The cloud carried from Now to the Map does not step in the picture where its part changes.
//   - A land whose files and work are in hand when the move begins is whole on the move's last frame.
// Held on real frames (`stageFrame`), folded by the mover's own `stageMove`, seen by the stage's own `seenBy`.
import { beforeEach, describe, expect, it } from 'vitest';
import { parseAddress } from '../src/app/address';
import type { AppConfig, Layout } from '../src/core/config';
import type { WorldFormat, WorldFrame, WorldObject } from '../src/core/frame';
import { BEATS_PER_BAR } from '../src/core/settings';
import { moveEndBars, moveState, screenMove } from '../src/motion/moves';
import { changedHands, stageMove, type StagedMove } from '../src/motion/stageMove';
import { stageFrame } from '../src/scenes';
import { corners, seenBox, seenBy } from '../src/scenes/closeup';
import type { Staged } from '../src/scenes/contract';
import { FALL_WHOLE, hearFall } from '../src/scenes/map/fall';
import { mapLandGiven } from '../src/scenes/map/land';
import { CLOUD_HEIGHT_SHARE, CLOUD_MID_OVER_LAND_M, CLOUD_TOWARD_EYE_M, FALL_FOOT_M, FALL_TOWARD_EYE_M, MAP_HEADING_DEG, RIDES_THE_SLAB, SLAB_THICK_M } from '../src/scenes/map/settings';
import { FIRST_PLACE_AT } from '../src/scenes/settings';
import { cameShare } from '../src/world/land';
import { readJson } from './helpers';

const config = readJson<AppConfig>('config/showcase.json');
const LAYOUTS: Layout[] = ['desktop', 'ipad', 'iphone'];
const NOW = '/?kind=rainbow', MAP = '/map?kind=rainbow';
const SCULPTURE = 'now.sculpture', CLOUD = 'map.cloud.denver', RAIN = 'world.rain';
// A live frame's step: a sixtieth of a second, in bars (a beat is the config's second).
const FRAME_BARS = 1 / 60 / config.motion.liveBeatSeconds / BEATS_PER_BAR;
// The move begins a quarter of a beat past a beat, as a press does that is not on the beat (it is lengthened to end on one).
const START_BARS = 3 + 0.25 / BEATS_PER_BAR;
const NEAR = 1e-9;
/** How many kinds the config holds (kit/spec/MOTION.md 12.4's table). */
const KINDS = 25;
/** An hour that is no kind's own, as the fault's address has it (`/map?kind=hot&time=13:00`). */
const OTHER_HOUR = '13:00';
/**
 * The middle row of the patch the rain makes on the land in approved 09, CSS px, MEASURED with a grid at full size, about 4 px
 * either way (Desktop's patch rows 406 to 488, iPad's about 440 to 550, iPhone's 430 to 526).
 */
const PATCH_ROW: Record<Layout, number> = { desktop: 447, ipad: 490, iphone: 474 };
/**
 * How far over the patch's middle row the land under the cloud's middle is seen (the fall's foot, until its floor rose), px, least and most. One seat on three layouts: 2.0 under
 * on Desktop (449.0), 1.4 over on iPhone (472.6), and 20.3 over on iPad (469.7), which is said in the sheet's "Differs".
 */
const FOOT_OVER_PATCH_PX: Record<Layout, readonly [number, number]> = { desktop: [-4, 4], ipad: [16, 24], iphone: [-4, 4] };
/** The most a side of the carried cloud's seen box may move from the last frame before the change of part to the first after it, px (the lead, 1:33 AM MT). */
const CARRY_STEP_PX = 1;

const formatOf = (layout: Layout, capture: boolean): WorldFormat => ({ layout, width: config.sizes[layout].width, height: config.sizes[layout].height, pixelRatio: 1, tier: capture ? 'final' : 'high', capture, diagnostic: null });
const staged = (path: string, bars: number, layout: Layout, capture: boolean = false): WorldFrame => {
  const address = parseAddress(path, config);
  return stageFrame({ address, format: formatOf(layout, capture), motionBars: bars, worldMs: Date.parse(config.showcase.moment), place: { id: address.place, ...FIRST_PLACE_AT, utcOffsetMinutes: -360 }, values: null, config });
};
const asStaged = (frame: WorldFrame): Staged => ({ camera: frame.camera, air: frame.air, objects: [...frame.objects] });
/** Every frame of the move between two addresses, from its first to the one before its end, as the mover folds it. */
function framesOf(fromPath: string, toPath: string, layout: Layout): { bars: number; share: number; changed: boolean; frame: StagedMove }[] {
  const move = screenMove(parseAddress(fromPath, config).route, parseAddress(toPath, config).route);
  const end = moveEndBars(move, START_BARS);
  const frames: { bars: number; share: number; changed: boolean; frame: StagedMove }[] = [];
  for (let bars = START_BARS; bars < end - NEAR; bars += FRAME_BARS) {
    const state = moveState(move, START_BARS, bars);
    frames.push({ bars, share: state.share, changed: changedHands(state), frame: stageMove(asStaged(staged(fromPath, bars, layout)), asStaged(staged(toPath, bars, layout)), state) });
  }
  return frames;
}
const cloudOf = (objects: readonly WorldObject[]): WorldObject => objects.find((one) => one.id === SCULPTURE || one.id === CLOUD)!;

beforeEach(() => hearFall(FALL_WHOLE));

describe('the Map\'s own heading (kit/FAULTS.md 172)', () => {
  it('is one number under every kind, at the kind\'s own hour and at another, and the showcase kind\'s stored number', () => {
    const kinds = Object.keys(config.kinds);
    expect(kinds).toHaveLength(KINDS);
    for (const kind of kinds) {
      for (const layout of LAYOUTS) {
        expect(staged(`/map?kind=${kind}`, 0, layout, true).camera.headingDeg, `${kind} ${layout}`).toBe(MAP_HEADING_DEG);
        expect(staged(`/map?kind=${kind}&time=${OTHER_HOUR}`, 0, layout, true).camera.headingDeg, `${kind} ${layout} ${OTHER_HOUR}`).toBe(MAP_HEADING_DEG);
      }
    }
    expect(config.kinds.rainbow!.headingDeg).toBe(MAP_HEADING_DEG);
    // Now keeps the kind's stored number (kit/spec/MOTION.md 12.4): Hot's is another.
    expect(staged('/?kind=hot', 0, 'desktop', true).camera.headingDeg).toBe(config.kinds.hot!.headingDeg);
    expect(config.kinds.hot!.headingDeg).not.toBe(MAP_HEADING_DEG);
  });
});

describe('the seat of Denver\'s cloud and of the rain under it (kit/FAULTS.md 160, 129)', () => {
  it('the cloud hangs at the two named numbers on every layout, and the land under it is seen on the rows approved 09 has the patch', () => {
    for (const layout of LAYOUTS) {
      const frame = staged(MAP, 0, layout, true);
      const cloud = frame.objects.find((one) => one.id === CLOUD)!, rain = frame.objects.find((one) => one.id === RAIN)!;
      // LOOK ONLY (LAB, D1996 (1)): with a make per layout the two named numbers seat the whole box's UNDER face (and so the rain's top),
      // not its middle; across and toward the eye stand as they did. The line was `toEqual([0, SLAB_THICK_M + CLOUD_MID_OVER_LAND_M, CLOUD_TOWARD_EYE_M])`.
      expect([cloud.at.position[0], cloud.at.position[2]], layout).toEqual([0, CLOUD_TOWARD_EYE_M]);
      expect(cloud.at.position[1] - cloud.box![1] / 2, layout).toBeCloseTo(SLAB_THICK_M + CLOUD_MID_OVER_LAND_M - (config.world.sculptureWidthM * CLOUD_HEIGHT_SHARE) / 2, 9);
      // The fall is under the cloud's middle across and `FALL_TOWARD_EYE_M` toward the eye of it, its top the cloud's under face, its
      // floor in the air over the land (the lead's ruling of Dec 7, 2026, 7:13 PM MT: THE FALL'S BOX BY THE PICTURE, src/scenes/map/settings.ts).
      expect(rain.at.position[0], layout).toBeCloseTo(cloud.at.position[0], 9);
      expect(rain.at.position[2], layout).toBeCloseTo(cloud.at.position[2] + FALL_TOWARD_EYE_M, 9);
      expect(rain.at.position[1] + rain.box![1] / 2, layout).toBeCloseTo(cloud.at.position[1] - cloud.box![1] / 2, 9);
      expect(rain.at.position[1] - rain.box![1] / 2, layout).toBeGreaterThan(FALL_FOOT_M);
      // The land's top under the cloud's middle (where the box's foot stood until that ruling: the same point, the same rows).
      const foot = seenBy(frame.camera, frame.format, [cloud.at.position[0], FALL_FOOT_M, cloud.at.position[2]]);
      const over = PATCH_ROW[layout] - foot.y;
      expect(over, `${layout} foot row ${foot.y.toFixed(1)}`).toBeGreaterThan(FOOT_OVER_PATCH_PX[layout][0]);
      expect(over, `${layout} foot row ${foot.y.toFixed(1)}`).toBeLessThan(FOOT_OVER_PATCH_PX[layout][1]);
    }
  });
});

describe('the cloud carried between Now and the Map, where its part changes', () => {
  for (const [name, from, to] of [['Now to the Map', NOW, MAP], ['the Map to Now', MAP, NOW]] as const) {
    it(`${name}: its seen box does not step by more than ${CARRY_STEP_PX} px on any side, on the three sizes`, () => {
      for (const layout of LAYOUTS) {
        const frames = framesOf(from, to, layout);
        const change = frames.findIndex((one, index) => index > 0 && cloudOf(one.frame.objects).part !== cloudOf(frames[index - 1]!.frame.objects).part);
        expect(change, layout).toBeGreaterThan(1);
        const seen = (index: number) => { const one = frames[index]!.frame, cloud = cloudOf(one.objects); return seenBox(one.camera, formatOf(layout, false), corners(cloud.at, cloud.box!)); };
        const [before, after, earlier] = [seen(change - 1), seen(change), seen(change - 2)];
        for (const side of ['x0', 'x1', 'y0', 'y1'] as const) {
          // What the travel itself moves in one frame is taken off: the step is what the change of part adds to it.
          const travel = before[side] - earlier[side];
          expect(Math.abs(after[side] - before[side] - travel), `${layout} ${side} ${earlier[side].toFixed(2)} ${before[side].toFixed(2)} ${after[side].toFixed(2)}`).toBeLessThanOrEqual(CARRY_STEP_PX);
        }
      }
    });
  }
});

describe('the land on the move, its files and its work in hand (the lead\'s ruling of 1:20 AM MT)', () => {
  const never = { file: async (): Promise<Uint8Array> => { throw new Error('not read here'); }, shipped: async (): Promise<unknown> => null };

  it('a land that was never late is whole on every frame: on the move\'s last frame, on the first after it, never falling on the way, and every rider is as staged', () => {
    for (const layout of LAYOUTS) {
      const given = mapLandGiven(config, never);
      const frames = framesOf(NOW, MAP, layout);
      const last = frames.at(-1)!;
      const after = [last.bars + FRAME_BARS, last.bars + 2 * FRAME_BARS].map((bars) => ({ bars, frame: asStaged(staged(MAP, bars, layout)) }));
      let was = 0, riders = 0;
      for (const one of [...frames, ...after]) {
        // The land's own rule (src/world/land/index.ts): with no frame that held the slab and no body, it never came late.
        const share = cameShare(one.bars, null, given.comeBars);
        expect(share, `${layout} at ${one.bars}`).toBe(1);
        expect(share).toBeGreaterThanOrEqual(was);
        was = share;
        given.came(share, { ...staged(MAP, one.bars, layout), objects: one.frame.objects });
        expect(given.cameShare(), `${layout} at ${one.bars}`).toBe(1);
        for (const object of one.frame.objects) {
          if (!(RIDES_THE_SLAB.parts as readonly string[]).includes(object.part)) continue;
          expect(given.riding(object), `${layout} ${object.id} at ${one.bars}`).toBe(object);
          riders += 1;
        }
      }
      expect(riders, layout).toBeGreaterThan(after.length);
    }
  });
});
