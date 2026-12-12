// The water's own (Dec 12, 2026, order 278: a missing part): the sea under the storm's slab. On Storm and Warning the slab's near
// edge crosses the frame low and the sea shows under it to the frame's foot; there the sea was 3, 5, 14 and flat on main 17a7c00e
// (the fall of the sky's share toward the foot, fitted to Now). Now the sea keeps the sky there and holds the slab's dark image.
import { describe, expect, it } from 'vitest';
import { parseAddress } from '../src/app/address';
import type { AppConfig } from '../src/core/config';
import type { WorldFormat } from '../src/core/frame';
import * as motion from '../src/motion';
import { stageFrame } from '../src/scenes';
import type { Layout } from '../src/scenes/contract';
import { FIRST_PLACE_AT } from '../src/scenes/settings';
import { SLAB_TOP_M } from '../src/scenes/storm/settings';
import { GROUND_CARRY } from '../src/world/stage/settings';
import { WATER } from '../src/world/water/settings';
import { backgroundFrag } from '../src/world/water/shaders';
import { STAND, slabEdge, standSlab } from '../src/world/water/stand';
import { readJson } from './helpers';

const config = readJson<AppConfig>('config/showcase.json');
const WORLD_MS = Date.parse(config.showcase.moment);
const SIZES: Record<Layout, [number, number]> = { desktop: [1408, 792], ipad: [1194, 834], iphone: [393, 852] };
const formatOf = (layout: Layout): WorldFormat => ({ layout, width: SIZES[layout][0], height: SIZES[layout][1], pixelRatio: 1, tier: 'final', capture: true, diagnostic: null });
const frameOf = (route: string, layout: Layout, bars = 0) =>
  stageFrame({ address: parseAddress(`/${route}`, config), format: formatOf(layout), motionBars: bars, worldMs: WORLD_MS, place: { id: 'denver-co', ...FIRST_PLACE_AT, utcOffsetMinutes: -360 }, values: null, config });
const LAYOUTS: Layout[] = ['desktop', 'ipad', 'iphone'];

describe('the sea under the storm\'s slab', () => {
  it('is the slab\'s share: whole on Storm and Warning at rest, nothing on every other page', () => {
    for (const layout of LAYOUTS) {
      for (const route of ['storm', 'warning']) expect(standSlab(frameOf(route, layout).objects), `${route} ${layout}`).toBe(1);
      for (const route of ['', 'tonight', 'week', 'wind', 'humidity', 'pressure', 'sun', 'moon', 'map', 'search', 'places']) expect(standSlab(frameOf(route, layout).objects), `${route} ${layout}`).toBe(0);
    }
  });

  it('goes by the slab\'s glass while it forms', () => {
    const slab = { part: STAND.slabPart, at: { position: [0, 0.015, 0.5] as const }, box: [10, 0.03, 3.4] as const };
    expect(standSlab([{ ...slab, arrival: { opacity: 1, glass: 0.25 } }])).toBeCloseTo(0.25, 9);
    expect(standSlab([{ ...slab, arrival: { opacity: 0.5, glass: 0.5 } }])).toBeCloseTo(0.25, 9);
    expect(standSlab([])).toBe(0);
  });

  it('reads the near edge off the slab\'s own box, as the stage lays it', () => {
    expect(slabEdge([])).toEqual([0, 0, 0, 0]);
    const square = slabEdge([{ part: STAND.slabPart, at: { position: [0, 0.015, -1], rotation: [0, 0, 0] }, box: [10, 0.03, 3.4] }]);
    expect(square[0]).toBeCloseTo(0, 9); expect(square[1]).toBeCloseTo(1, 9); expect(square[2]).toBeCloseTo(0.7, 9); expect(square[3]).toBeCloseTo(0.03, 9);
    for (const layout of LAYOUTS) {
      const frame = frameOf('storm', layout), [nx, nz, at, top] = slabEdge(frame.objects);
      expect(Math.hypot(nx, nz), layout).toBeCloseTo(1, 9);
      expect(nz, layout).toBeGreaterThan(0.9); // its near face looks at the camera
      expect(top, layout).toBeCloseTo(SLAB_TOP_M, 9);
      // The near edge lies between the sculpture's axis and the camera: the sea under it is in the frame.
      expect(at, layout).toBeGreaterThan(0); expect(at, layout).toBeLessThan(frame.camera.position[2]);
    }
  });

  it('follows the stage\'s carry of the slab, by the stage\'s own five names', () => {
    expect(STAND.slabPart).toBe(GROUND_CARRY.stormPart);
    expect([...STAND.slabCarry]).toEqual([GROUND_CARRY.growKey, GROUND_CARRY.xKey, GROUND_CARRY.zKey, GROUND_CARRY.fromXKey, GROUND_CARRY.fromZKey]);
    const rest = { part: STAND.slabPart, at: { position: [0, 0.015, -1] as const, rotation: [0, 0, 0] as const }, box: [10, 0.03, 3.4] as const };
    // Half its size about the point (0, -1), that point moved to (0.2, -0.4): the near face, 1.7 m in front of the point at rest, is 0.85 m in front of it.
    const carried = slabEdge([{ ...rest, values: { carryGrow: 0.5, carryX: 0.2, carryZ: -0.4, carryFromX: 0, carryFromZ: -1 } }]);
    expect(carried[2]).toBeCloseTo(-0.4 + 0.85, 9); expect(carried[3]).toBeCloseTo(0.015, 9);
    // A number missing: the body as it rests.
    expect(slabEdge([{ ...rest, values: { carryGrow: 0.5 } }])[2]).toBeCloseTo(0.7, 9);
  });

  it('is nothing under a steep camera and nothing without the slab, in the sea\'s own pass', () => {
    const from = Math.sin((WATER.steepCam.fromDeg * Math.PI) / 180).toFixed(5), by = Math.sin((WATER.steepCam.byDeg * Math.PI) / 180).toFixed(5);
    const FRAG = backgroundFrag(5, [1, 1]);
    expect(FRAG).toContain(`float slabHere = uSlab * (1.0 - smoothstep(${from}, ${by}, uCamWorld[2].y));`);
    expect(FRAG).toContain('float slabW = slabHere * (1.0 - steep); steep += slabW;');
    expect(FRAG).toContain('if(slabHere > 0.0){');
    expect(FRAG).toContain('if(slabW > 0.0) rSky =');
    // Storm's and Warning's own cameras are level: the share is whole there.
    for (const layout of LAYOUTS) for (const route of ['storm', 'warning']) expect(frameOf(route, layout).camera.pitchDeg, `${route} ${layout}`).toBeLessThanOrEqual(WATER.steepCam.fromDeg);
  });

  it('never steps on a frame of a move: by its glass from Now, by the camera from the Map', () => {
    const FRAME_BARS = 1 / 60 / motion.liveSecondsOfBars(1), START = 2;
    const shown = (route: string): motion.Shown => ({ address: parseAddress(`/${route}?mode=capture`, config), layout: 'desktop' });
    const stage = (bars: number) => (state: motion.Shown, falls?: motion.FallWords) => {
      const frame = stageFrame({ address: state.address, format: formatOf('desktop'), motionBars: bars, worldMs: WORLD_MS, place: { id: 'denver-co', ...FIRST_PLACE_AT, utcOffsetMinutes: -360 }, values: null, config, ...(falls ? { weatherEnded: falls.weatherEnded, weatherStartedBeats: falls.weatherStartedBeats } : {}) });
      return { camera: frame.camera, air: frame.air, objects: [...frame.objects] };
    };
    const camShare = (pitchDeg: number): number => { const t = Math.min(1, Math.max(0, (Math.sin((pitchDeg * Math.PI) / 180) - Math.sin((WATER.steepCam.fromDeg * Math.PI) / 180)) / (Math.sin((WATER.steepCam.byDeg * Math.PI) / 180) - Math.sin((WATER.steepCam.fromDeg * Math.PI) / 180)))); return 1 - t * t * (3 - 2 * t); };
    for (const [from, to] of [['map', 'storm'], ['storm', 'map'], ['', 'storm'], ['storm', ''], ['storm', 'warning'], ['warning', 'storm']] as const) {
      let mover = motion.moverOfMove(shown(from), shown(to), START);
      const count = Math.ceil((motion.moveEndBars(mover.legs[0]!.move, START) - START) / FRAME_BARS) + 20;
      const first = stage(START)(shown(from));
      let before = standSlab(first.objects) * camShare(first.camera.pitchDeg), most = 0, last = before;
      for (let f = 0; f <= count; f += 1) {
        const bars = START + f * FRAME_BARS; mover = motion.moverSettle(mover, bars);
        const st = motion.moverStages(mover, bars) ? motion.moverStaged(mover, bars, stage(bars)) : stage(bars)(mover.shown);
        const now = standSlab(st.objects) * camShare(st.camera.pitchDeg);
        most = Math.max(most, Math.abs(now - before)); before = now; last = now;
      }
      expect(most, `${from || 'now'} to ${to || 'now'}`).toBeLessThanOrEqual(0.05);
      expect(last, `${from || 'now'} to ${to || 'now'}`).toBe(to === 'storm' || to === 'warning' ? 1 : 0);
    }
  });
});
