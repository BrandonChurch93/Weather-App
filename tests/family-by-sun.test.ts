// A SHARE BY THE SUN'S HEIGHT DOES NOT STEP IN A MOVE BETWEEN TWO SKIES (the vapour's find of Dec 12, 2026, 10:33 AM MT: the week row's icons "go from dark to lit" between two steps of a move
// between kinds; MEASURED on Desktop, cold to clear night: the row's suns blown at frame 52 of the move and dim at 53). The pipeline's exposure is the two ends' mixed, but the light a pass is
// handed is one end's until the suns change hands, so the family's shares by that light's height (the sun's fire, a moon's or a bolt's or a strand's own light, the night's line) stepped there.
// Held here, with a dress that only writes down what it is told, on a real frame of This Week: with the pipeline's `bySun` in the pass a share is the two ends' mixed by the part it is handed, to
// the ends' own at the ends, and no step between near parts; with none handed it goes by the handed light as before.
import { type WebGLRenderer } from 'three';
import { beforeEach, describe, expect, it, vi } from 'vitest';

type Light = { amount: number };
type Made = { fire: number[]; told: Light[][]; draws: number };
const dresses: Made[] = [];
vi.mock('../src/world/glass/dress', async (original) => {
  const real = await original<typeof import('../src/world/glass/dress')>();
  return {
    ...real,
    dressGlass: () => {
      const one: Made = { fire: [], told: [], draws: 0 };
      dresses.push(one);
      return { draw: () => { one.draws += 1; return true; }, inner(lights: Light[]) { one.told.push(lights.map((light) => ({ ...light }))); }, rimTimes() {}, arrival() {}, milkLight() {}, fireLight(level: number) { one.fire.push(level); }, warmBuffers: () => false, dispose() {} };
    },
  };
});

import { parseAddress } from '../src/app/address';
import type { AppConfig, Layout } from '../src/core/config';
import type { WorldFormat, WorldFrame } from '../src/core/frame';
import { stageFrame } from '../src/scenes';
import { FIRST_PLACE_AT } from '../src/scenes/settings';
import type { PartPass } from '../src/world';
import { bySun, createIconsDrawer, fireShare, moonShare } from '../src/world/family/index';
import { nightShare, SMOKE } from '../src/world/family/settings';
import { MOTION } from '../src/world/shared/motion';
import { readJson } from './helpers';

const config = readJson<AppConfig>('config/showcase.json');
const renderer = {} as unknown as WebGLRenderer;
const formatOf = (layout: Layout): WorldFormat => ({ layout, width: config.sizes[layout].width, height: config.sizes[layout].height, pixelRatio: 1, tier: 'high', capture: false, diagnostic: null });
/** This Week at rest, every icon of its row given `code`, at `loop` of the motion's loop. */
function week(code: string, loop: number): WorldFrame {
  const address = parseAddress('/week', config);
  const frame = stageFrame({ address, format: formatOf('desktop'), motionBars: loop * MOTION.loopBars, worldMs: Date.parse(config.showcase.moment), place: { id: address.place, ...FIRST_PLACE_AT, utcOffsetMinutes: -360 }, values: null, config });
  return { ...frame, reducedMotion: false, events: [], objects: frame.objects.map((object) => (object.part !== 'small-icons' ? object : { ...object, values: { ...object.values, code } })) } as WorldFrame;
}
type Mix = (of: (altitudeDeg: number) => number) => number;
/** The pipeline's mixing in a move between two skies: a number at the leaving end's height by its part, the arriving end's by the rest. */
const mix = (fromDeg: number, toDeg: number, part: number): Mix => (of) => of(fromDeg) * part + of(toDeg) * (1 - part);
const shared = (lightDeg: number | undefined, by?: Mix): PartPass['shared'] => ({ behind: null, mirror: null, light: lightDeg === undefined ? null : { sunAltitudeDeg: lightDeg }, ...(by ? { bySun: by } : {}) }) as unknown as PartPass['shared'];
/** One glass pass of the row. */
function pass(one: ReturnType<typeof createIconsDrawer>, frame: WorldFrame, lightDeg: number | undefined, by?: Mix): void {
  const objects = frame.objects.filter((object) => object.part === 'small-icons');
  for (const dress of dresses) { dress.fire.length = 0; dress.told.length = 0; dress.draws = 0; }
  one.draw({ name: 'glass', mirrored: false, shared: shared(lightDeg, by), frame, objects, camera: {} as never } as PartPass);
}
const DAY = 30, NIGHT = -40, PARTS = Array.from({ length: 41 }, (_, k) => k / 40);

beforeEach(() => { dresses.length = 0; });

describe('a share by the sun\'s height, in a move between two skies', () => {
  it('goes by the pipeline\'s mixing where it is handed, by the handed light where it is not', () => {
    const bare = { shared: shared(DAY) } as PartPass, none = { shared: shared(undefined) } as PartPass;
    expect(bySun(bare, fireShare)).toBe(fireShare(DAY));
    expect(bySun(none, fireShare)).toBe(1);
    expect(bySun(bare, nightShare)).toBe(0);
    // The handed light is the arriving end's or the leaving end's; the mix does not read it.
    for (const lightDeg of [DAY, NIGHT]) for (const part of [0, 0.3, 1]) {
      const moved = { shared: shared(lightDeg, mix(DAY, NIGHT, part)) } as PartPass;
      expect(bySun(moved, fireShare)).toBeCloseTo(fireShare(DAY) * part + fireShare(NIGHT) * (1 - part), 12);
      expect(bySun(moved, nightShare)).toBeCloseTo(1 - part, 12);
      expect(bySun(moved, (deg) => moonShare(deg, 64))).toBeCloseTo(moonShare(DAY, 64) * part + moonShare(NIGHT, 64) * (1 - part), 12);
    }
    // The two ends are far apart: the step the row's suns took in one frame.
    expect(fireShare(DAY) / fireShare(NIGHT)).toBeGreaterThan(5);
  });

  it('the week row\'s suns are told a fire that is the two ends\' mixed, with no step, whichever end\'s light is handed', () => {
    const one = createIconsDrawer({ renderer, config } as unknown as Parameters<typeof createIconsDrawer>[0]);
    const frame = week('I01', 0.2);
    const told = (lightDeg: number, by?: Mix): number[] => { pass(one, frame, lightDeg, by); return dresses.flatMap((dress) => dress.fire); };
    const day = told(DAY), night = told(NIGHT);
    expect(day.length).toBeGreaterThan(0);
    expect(new Set(day).size).toBe(1); expect(new Set(night).size).toBe(1);
    expect(day[0]).toBeCloseTo(fireShare(DAY), 12); expect(night[0]).toBeCloseTo(fireShare(NIGHT), 12);
    let before = night[0];
    for (const part of PARTS) {
      // The suns change hands in the middle of the move: the handed light is the arriving end's first and the leaving end's after (the pipeline's `held`).
      const fires = told(part > 0.59 ? DAY : NIGHT, mix(DAY, NIGHT, part));
      expect(fires.length).toBe(day.length);
      for (const fire of fires) expect(fire).toBeCloseTo(fireShare(DAY) * part + fireShare(NIGHT) * (1 - part), 12);
      // No step: a fortieth of the move is at most a fortieth of the way between the ends (and a little for rounding).
      expect(Math.abs(fires[0] - before)).toBeLessThanOrEqual((fireShare(DAY) - fireShare(NIGHT)) / 40 + 1e-12);
      before = fires[0];
    }
    expect(before).toBeCloseTo(day[0], 12);
    // With no mixing handed, the same row steps the whole way when the handed light changes: what stood on main.
    expect(Math.abs(told(DAY)[0] - told(NIGHT)[0])).toBeCloseTo(fireShare(DAY) - fireShare(NIGHT), 12);
  });

  it('a light of a body\'s own (I29\'s climbing bands) goes the same way', () => {
    const one = createIconsDrawer({ renderer, config } as unknown as Parameters<typeof createIconsDrawer>[0]);
    const frame = week('I29', 0.2), C = SMOKE.climb;
    const most = (lightDeg: number, by?: Mix): number => { pass(one, frame, lightDeg, by); return Math.max(...dresses.flatMap((dress) => dress.told.flatMap((lights) => lights.map((light) => light.amount)))); };
    const day = most(DAY), night = most(NIGHT);
    expect(day).toBeGreaterThan(0); expect(night).toBeGreaterThan(0);
    expect(day / night).toBeCloseTo(moonShare(DAY, C.most) / moonShare(NIGHT, C.most), 9);
    for (const part of [0, 0.25, 0.5, 0.6, 0.75, 1]) expect(most(part > 0.59 ? DAY : NIGHT, mix(DAY, NIGHT, part))).toBeCloseTo(day * part + night * (1 - part), 9);
  });
});
