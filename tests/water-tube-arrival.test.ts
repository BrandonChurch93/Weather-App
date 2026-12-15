// The water's own (the lead's ruling D1905, Dec 14, 2026): the image of Tonight's tube on the water arrives and leaves with the tube,
// by the tube's own glass share, never ahead of it and never whole in one frame, both ways and on every layout. Found by the lead on
// main 1dc3ee48: the streaks stood whole in the first frame a piece of the tube was in the frame's list, at the half of the move.
import { describe, expect, it } from 'vitest';
import { parseAddress } from '../src/app/address';
import type { AppConfig } from '../src/core/config';
import type { WorldFormat } from '../src/core/frame';
import * as motion from '../src/motion';
import { stageFrame } from '../src/scenes';
import { FIRST_PLACE_AT } from '../src/scenes/settings';
import { glassHere } from '../src/world/water/stand';
import { TUBE, TUBE_COLOUR_GLSL, tubeLine } from '../src/world/water/tube';
import { readJson } from './helpers';

const config = readJson<AppConfig>('config/showcase.json');
const WORLD_MS = Date.parse(config.showcase.moment);
const SIZES: [WorldFormat['layout'], number, number][] = [['desktop', 1408, 792], ['ipad', 1194, 834], ['iphone', 393, 852], ['iphone', 320, 640]];
const piece = (x: number, y: number, arrival?: { opacity: number; glass: number }) => ({ part: TUBE.part, at: { position: [x, y, 0] as const }, box: [0.045, 0.04, 0.04] as const, ...(arrival ? { arrival } : {}) });

describe('Tonight\'s tube on the water: its image arrives and leaves with the tube (D1905)', () => {
  it('is whole at rest, and is the least glass share of the tube\'s pieces in a move', () => {
    expect(tubeLine([piece(-1, 0.3), piece(1, 0.4)]).on).toBe(1);
    expect(tubeLine([piece(-1, 0.3, { opacity: 1, glass: 0 }), piece(1, 0.4, { opacity: 1, glass: 0 })]).on).toBe(0);
    expect(tubeLine([piece(-1, 0.3, { opacity: 1, glass: 0.25 }), piece(0, 0.2, { opacity: 1, glass: 0.75 }), piece(1, 0.4)]).on).toBe(0.25);
    expect(tubeLine([piece(-1, 0.3, { opacity: 0.5, glass: 0.5 }), piece(1, 0.4, { opacity: 0.5, glass: 0.5 })]).on).toBe(0.25);
  });

  it('the sea\'s pass takes the share into the tint and the lift: with none of the tube here nothing is laid', () => {
    expect(TUBE_COLOUR_GLSL).toMatch(/float tintT = min\([^;]*, 1\.0\) \* uTube\.w;/);
    expect(TUBE_COLOUR_GLSL.indexOf('float tintT')).toBeLessThan(TUBE_COLOUR_GLSL.indexOf('col +='));
    expect(TUBE_COLOUR_GLSL.match(/tintT/g)!.length).toBeGreaterThanOrEqual(4);
  });

  it('in the staged move from Now and back it never steps, is never ahead of the tube, and ends whole or at nothing', () => {
    const FRAME_BARS = 1 / 60 / motion.liveSecondsOfBars(1), START = 2;
    for (const [layout, width, height] of SIZES) {
      const format: WorldFormat = { layout, width, height, pixelRatio: 1, tier: 'final', capture: true, diagnostic: null };
      const shown = (route: string): motion.Shown => ({ address: parseAddress(`/${route}?mode=capture&kind=cloudy`, config), layout });
      const stage = (bars: number) => (state: motion.Shown) => {
        const frame = stageFrame({ address: state.address, format, motionBars: bars, worldMs: WORLD_MS, place: { id: 'denver-co', ...FIRST_PLACE_AT, utcOffsetMinutes: -360 }, values: null, config });
        return { camera: frame.camera, air: frame.air, objects: [...frame.objects] };
      };
      for (const [from, to] of [['', 'tonight'], ['tonight', '']] as const) {
        const name = `${width}x${height} ${from || 'now'} to ${to || 'now'}`;
        let mover = motion.moverOfMove(shown(from), shown(to), START);
        const count = Math.ceil((motion.moveEndBars(mover.legs[0]!.move, START) - START) / FRAME_BARS) + 20;
        let before = tubeLine(stage(START)(shown(from)).objects).on, most = 0, last = before, between = 0;
        expect(before, name).toBe(from === 'tonight' ? 1 : 0);
        for (let f = 0; f <= count; f += 1) {
          const bars = START + f * FRAME_BARS; mover = motion.moverSettle(mover, bars);
          const st = motion.moverStages(mover, bars) ? motion.moverStaged(mover, bars, stage(bars)) : stage(bars)(mover.shown);
          const now = tubeLine(st.objects).on, tube = st.objects.filter((o) => o.part === TUBE.part).map((o) => glassHere(o));
          expect(now, `${name} frame ${f}`).toBeLessThanOrEqual(tube.length > 1 ? Math.min(...tube) : 0);
          if (now > 0 && now < 1) between += 1;
          most = Math.max(most, Math.abs(now - before)); before = now; last = now;
        }
        expect(most, name).toBeLessThanOrEqual(0.05);
        expect(between, name).toBeGreaterThanOrEqual(20);
        expect(last, name).toBe(to === 'tonight' ? 1 : 0);
      }
    }
  });
});
