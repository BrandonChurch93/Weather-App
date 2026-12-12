// THE CARRY (faults 360 and 362, a first form, Dec 11, 2026): a row's icon is one object through Now to This Week and back (the stage's pair carried, `now.plate.#.icon` and `week.pillar.#.icon`).
// The family stood it over the plate whose name it bore, so it rode its sinking plate under the sea and stood whole in one frame where the move's words change hands. Now it goes from the plate's size
// and height to the stage's box and height by how far it stands from its plate, and no frame steps its size. Held on real frames (`stageFrame`), folded by the mover's own `stageMove`.
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { parseAddress } from '../src/app/address';
import type { AppConfig, Layout } from '../src/core/config';
import type { WorldFormat, WorldFrame, WorldObject } from '../src/core/frame';
import { BEATS_PER_BAR } from '../src/core/settings';
import { moveEndBars, moveState, screenMove } from '../src/motion/moves';
import { stageMove } from '../src/motion/stageMove';
import { stageFrame } from '../src/scenes';
import type { Staged } from '../src/scenes/contract';
import { FIRST_PLACE_AT } from '../src/scenes/settings';
import { plateAt, standOf } from '../src/world/family';
import { loopAt } from '../src/world/family/motion';
import { CARRY, ICON, SUN } from '../src/world/family/settings';
import { readJson } from './helpers';

const config = readJson<AppConfig>('config/showcase.json');
const LAYOUTS: Layout[] = ['desktop', 'ipad', 'iphone'];
const FRAME_BARS = 1 / 60 / config.motion.liveBeatSeconds / BEATS_PER_BAR, START_BARS = 3, NEAR = 1e-9, DAYS = 7;
const formatOf = (layout: Layout): WorldFormat => ({ layout, width: config.sizes[layout].width, height: config.sizes[layout].height, pixelRatio: 1, tier: 'high', capture: false, diagnostic: null });
const staged = (path: string, bars: number, layout: Layout): WorldFrame => {
  const address = parseAddress(path, config);
  return { ...stageFrame({ address, format: formatOf(layout), motionBars: bars, worldMs: Date.parse(config.showcase.moment), place: { id: address.place, ...FIRST_PLACE_AT, utcOffsetMinutes: -360 }, values: null, config }), reducedMotion: true };
};
const asStaged = (frame: WorldFrame): Staged => ({ camera: frame.camera, air: frame.air, objects: [...frame.objects] });
/** Every frame of the move, its first to its end, as the mover folds it; the arriving scene's name on each, as the runtime hands it. */
function framesOf(fromPath: string, toPath: string, layout: Layout): WorldFrame[] {
  const move = screenMove(parseAddress(fromPath, config).route, parseAddress(toPath, config).route), end = moveEndBars(move, START_BARS), frames: WorldFrame[] = [];
  for (let bars = START_BARS; bars < end + FRAME_BARS / 2; bars += FRAME_BARS) {
    const to = staged(toPath, bars, layout);
    frames.push({ ...to, ...stageMove(asStaged(staged(fromPath, bars, layout)), asStaged(to), moveState(move, START_BARS, Math.min(bars, end))) } as WorldFrame);
  }
  return frames;
}
/** The day's icon in a frame, by either of its two names, and how the family stands it as that code. */
function stoodIn(frame: WorldFrame, day: number, code: string) {
  const icon = frame.objects.find((one: WorldObject) => one.id === `now.plate.${day}.icon` || one.id === `week.pillar.${day}.icon`);
  if (!icon) return null;
  const stood = standOf(icon, code, frame.objects.filter((one) => one.part === 'platforms'), frame, loopAt(frame.motionBars));
  return { icon, ...stood, wide: stood.span * stood.grow };
}

describe('family-carry: a row\'s icon between Now\'s plate and This Week\'s pillar', () => {
  for (const [from, to] of [['/', '/week'], ['/week', '/']] as const) for (const layout of LAYOUTS) {
    const frames = framesOf(from, to, layout);
    it(`${layout}, ${from} to ${to}: every day's icon is in every frame, and no frame steps its width by more than 2 in 100 or its height by more than a tenth of its width (the stage's own travel is under a fifteenth a frame; the pop was a whole width)`, () => {
      expect(frames.length).toBeGreaterThan(200);
      for (const code of ['I08', 'I01']) for (let day = 0; day < DAYS; day += 1) {
        let before: NonNullable<ReturnType<typeof stoodIn>> | null = null;
        for (const frame of frames) {
          const now = stoodIn(frame, day, code);
          expect(now, `day ${day} at bar ${frame.motionBars}`).not.toBeNull();
          if (before) {
            expect(Math.abs(now!.wide / before.wide - 1), `width, day ${day} at bar ${frame.motionBars}`).toBeLessThan(0.02);
            expect(Math.abs(now!.y - before.y), `height, day ${day} at bar ${frame.motionBars}`).toBeLessThan(now!.wide / 10);
          }
          before = now!;
        }
      }
    });
    it(`${layout}, ${from} to ${to}: at both ends the mesh is the size's own (grow 1); between, it is never more than half a step of the ladder off, and a day's icon is made at fewer than 12 sizes in the move's 240 frames (19 to 26 at a ladder of 1.05: the late buffers of FRAME's count, D559)`, () => {
      for (let day = 0; day < DAYS; day += 1) {
        const all = frames.map((frame) => stoodIn(frame, day, 'I08')!), sizes = new Set(all.map((one) => Math.round(one.span * 1e6)));
        expect(all[0].grow).toBe(1);
        expect(all[all.length - 1].grow).toBe(1);
        for (const one of all) expect(Math.abs(Math.log(one.grow))).toBeLessThanOrEqual(Math.log(CARRY.ladder) / 2 + NEAR);
        expect(sizes.size).toBeLessThan(12);
      }
    });
  }
  it('a sun and a cloud drawn `grow` times as large keep the fire\'s ball and the vapour\'s masses in their meshes: the glass tells both radii by the model\'s scale for each draw, and leaves them to the bit where the model has no scale', () => {
    const dress = readFileSync('src/world/glass/dress.ts', 'utf8');
    expect(dress).toContain('if (opts.sized && (opts.fire || opts.milk)) {');
    expect(dress).toContain('const e = object.matrix.elements, s = Math.hypot(e[0], e[1], e[2]), times = Math.abs(s - 1) < 1e-9 ? 1 : s;');
    expect(readFileSync('src/world/family/index.ts', 'utf8')).toContain('const carried = (piece: IconPiece, dress: GlassDressOptions): GlassDressOptions => (piece.nearerM ? dress : { ...dress, sized: true });');
    expect(dress).toContain('if (opts.fire) (own.uFire!.value as THREE.Vector4).w = opts.fire.radiusM * times;');
    expect(dress).toContain('opts.milk.lobes.forEach((lobe, n) => { masses[n].w = lobe[3] * times; });');
  });
  it('over its plate at Now\'s rest the icon is as it was: 0.68 of its plate, the lone sun its layout\'s share of that, no carry, grow 1', () => {
    for (const layout of LAYOUTS) {
      const frame = staged('/', START_BARS, layout), plates = frame.objects.filter((one) => one.part === 'platforms');
      for (let day = 0; day < DAYS; day += 1) {
        const floats = plateAt(plates.find((one) => one.id === `now.plate.${day}`)!, frame, plates.length), cloud = stoodIn(frame, day, 'I08')!, sun = stoodIn(frame, day, 'I01')!;
        expect([cloud.carry, cloud.grow]).toEqual([0, 1]);
        expect(cloud.span).toBe(floats.widthM * ICON.spanShare);
        expect(sun.span).toBe(floats.widthM * ICON.spanShare * SUN.aloneTimes[layout]);
        expect(cloud.y).toBe(floats.restTopY + floats.widthM * ICON.gapShares[layout] + cloud.span / 2);
      }
    }
  });
  it('over its pillar at This Week\'s rest the icon is the stage\'s box at the stage\'s height, grow 1', () => {
    for (const layout of LAYOUTS) {
      const frame = staged('/week', START_BARS, layout);
      for (let day = 0; day < DAYS; day += 1) {
        const one = stoodIn(frame, day, 'I08')!;
        expect([one.carry, one.grow, one.span, one.y]).toEqual([0, 1, one.icon.box[0] * one.icon.at.scale[0], one.icon.at.position[1]]);
      }
    }
  });
});
