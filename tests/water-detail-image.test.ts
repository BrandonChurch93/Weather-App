// The water's own (Dec 12, 2026): the detail pages' sculptures (Wind, Humidity, Pressure, Sun, Moon) stand over the water
// as bodies, and so do Week's pillars (approved Desktop 03), so the sea holds an image of them, tight and cut by the waves as Tonight's hours are. Before it both of the
// sea's depths lay at the eye there and the sea put out every image past half a metre.
import { describe, expect, it } from 'vitest';
import { parseAddress } from '../src/app/address';
import type { AppConfig } from '../src/core/config';
import type { WorldFormat } from '../src/core/frame';
import * as motion from '../src/motion';
import { stageFrame } from '../src/scenes';
import type { Layout } from '../src/scenes/contract';
import { FIRST_PLACE_AT } from '../src/scenes/settings';
import { STAND, standDepths, standsOver, standTight } from '../src/world/water/stand';
import { readJson } from './helpers';

const config = readJson<AppConfig>('config/showcase.json');
const WORLD_MS = Date.parse(config.showcase.moment);
const SIZES: Record<Layout, [number, number]> = { desktop: [1408, 792], ipad: [1194, 834], iphone: [393, 852] };
const frameOf = (route: string, layout: Layout) => {
  const format: WorldFormat = { layout, width: SIZES[layout][0], height: SIZES[layout][1], pixelRatio: 1, tier: 'final', capture: true, diagnostic: null };
  return stageFrame({ address: parseAddress(`/${route}`, config), format, motionBars: 0, worldMs: WORLD_MS, place: { id: 'denver-co', ...FIRST_PLACE_AT, utcOffsetMinutes: -360 }, values: null, config });
};

describe('the detail pages hold an image in the water', () => {
  const detail = { part: 'drop', at: { position: [0.2, 0.3, -1] as const } };
  const plate = { part: 'platforms', at: { position: [0, 0, -0.5] as const } };
  const body = { part: 'glass', at: { position: [0, 0.2, -0.8] as const } };

  it('a detail sculpture alone gives the far depth; the near depth stays at the eye (no near calm, no plates\' row)', () => {
    const stood = standDepths([detail], [0, 1], [0, -1]);
    expect(stood.nearM).toBe(STAND.noneM);
    expect(stood.farM).toBeCloseTo(2, 9);
  });

  it('the nearest of several detail sculptures is the far depth', () => {
    const stood = standDepths([detail, { part: 'arch', at: { position: [0, 0.3, -0.4] as const } }], [0, 1], [0, -1]);
    expect(stood.farM).toBeCloseTo(1.4, 9);
  });

  it('a frame with a plate or the large sculpture is as it was: a detail part moves neither depth', () => {
    expect(standDepths([plate, body, detail], [0, 1], [0, -1])).toEqual(standDepths([plate, body], [0, 1], [0, -1]));
    expect(standDepths([plate, detail], [0, 1], [0, -1])).toEqual(standDepths([plate], [0, 1], [0, -1]));
    expect(standDepths([], [0, 1], [0, -1])).toEqual({ nearM: STAND.noneM, farM: STAND.noneM });
  });

  it('the image is tight on a detail page, and on no frame with a plate or the large sculpture', () => {
    expect(standTight([detail])).toBe(1);
    expect(standTight([detail, plate])).toBe(0);
    expect(standTight([detail, body])).toBe(0);
  });

  it('every detail page, and Week with its pillars, stages a sculpture the sea knows, ahead of the eye, on every size', () => {
    for (const route of ['wind', 'humidity', 'pressure', 'sun', 'moon', 'week']) for (const layout of ['desktop', 'ipad', 'iphone'] as const) {
      const frame = frameOf(route, layout);
      const mine = frame.objects.filter((o) => STAND.detailParts.includes(o.part));
      expect(mine.length, `${route} ${layout}`).toBeGreaterThan(0);
      expect(standTight(frame.objects), `${route} ${layout} tight`).toBe(1);
      const stood = standDepths(frame.objects, [frame.camera.position[0], frame.camera.position[2]], [0, -1]);
      expect(stood.farM, `${route} ${layout} far`).toBeGreaterThan(0.3);
    }
  });

  it('Now and Tonight are as they were: no such part stands there', () => {
    for (const route of ['', 'tonight']) {
      const frame = frameOf(route, 'desktop');
      expect(frame.objects.some((o) => STAND.detailParts.includes(o.part)), route).toBe(false);
    }
  });

  // Week's pillars sink into the sea and rise out of it while the plates lie in the frame (the move between Week and Now).
  const pillar = (y: number, z = -1) => ({ part: 'pillars', at: { position: [0, y, z] as const }, box: [0.1, 0.3, 0.1] as const });

  it('a pillar is in the sea by how much of its box stands over the water; a part that does not sink is whole', () => {
    expect(standsOver(pillar(0.15))).toBeCloseTo(1, 9);
    expect(standsOver(pillar(0))).toBeCloseTo(0.5, 9);
    expect(standsOver(pillar(-0.15))).toBeCloseTo(0, 9);
    expect(standsOver(pillar(-0.4))).toBe(0);
    expect(standsOver({ ...detail, box: [0.1, 0.3, 0.1] as const })).toBe(1);
  });

  it('with the plates in the frame the pillars\' image is tight by that share, and the far depth reaches the farthest pillar', () => {
    expect(standTight([pillar(0.15), plate])).toBeCloseTo(1, 9);
    expect(standTight([pillar(0), pillar(-0.075), plate])).toBeCloseTo(0.5, 9);
    expect(standTight([pillar(-0.15), plate, body])).toBeCloseTo(0, 9);
    expect(standDepths([plate, pillar(0, -1), pillar(0, -1.2)], [0, 1], [0, -1]).farM).toBeCloseTo(2.2, 9);
    expect(standDepths([plate, pillar(0, -1)], [0, 1], [0, -1]).nearM).toBeCloseTo(1.5, 9);
  });

  it('between Week and Now the image\'s tight share is whole at Week, none at Now, and steps on no frame', () => {
    const FRAME_BARS = 1 / 60 / motion.liveSecondsOfBars(1), START_BARS = 2, AFTER_FRAMES = 20, STEP_MOST = 0.05;
    const shown = (route: string): motion.Shown => ({ address: parseAddress(`/${route}?mode=capture`, config), layout: 'desktop' });
    const stage = (bars: number) => (state: motion.Shown) => {
      const format: WorldFormat = { layout: 'desktop', width: SIZES.desktop[0], height: SIZES.desktop[1], pixelRatio: 1, tier: 'final', capture: true, diagnostic: null };
      const frame = stageFrame({ address: state.address, format, motionBars: bars, worldMs: WORLD_MS, place: { id: 'denver-co', ...FIRST_PLACE_AT, utcOffsetMinutes: -360 }, values: null, config });
      return { camera: frame.camera, air: frame.air, objects: [...frame.objects] };
    };
    for (const [from, to] of [['week', ''], ['', 'week']]) {
      let mover = motion.moverOfMove(shown(from), shown(to), START_BARS);
      const count = Math.ceil((motion.moveEndBars(mover.legs[0].move, START_BARS) - START_BARS) / FRAME_BARS) + AFTER_FRAMES;
      const read = Array.from({ length: count + 1 }, (_, f) => {
        const bars = START_BARS + f * FRAME_BARS;
        mover = motion.moverSettle(mover, bars);
        return standTight((motion.moverStages(mover, bars) ? motion.moverStaged(mover, bars, stage(bars)) : stage(bars)(mover.shown)).objects);
      });
      expect(read[0], `${from} to ${to} first`).toBe(from === 'week' ? 1 : 0);
      expect(read[read.length - 1], `${from} to ${to} last`).toBe(to === 'week' ? 1 : 0);
      let most = 0, at = 0;
      for (let f = 1; f < read.length; f += 1) if (Math.abs(read[f] - read[f - 1]) > most) { most = Math.abs(read[f] - read[f - 1]); at = f; }
      expect(most, `${from} to ${to} frame ${at}: ${read[at - 1]} to ${read[at]}`).toBeLessThanOrEqual(STEP_MOST);
    }
  });
});
