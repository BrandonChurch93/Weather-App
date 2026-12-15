// The water's own (the lead's ruling D1899, Dec 14, 2026): the tight image share (./stand.ts, standTight) arrives over frames. It was a
// switch: 0 with a plate or a sculpture on the frame's list and 1 the frame the hours stood alone, so the sea stepped in one frame of
// the move from Now into Tonight and back (found by the stage's and the world's seats, MEASURED by the world's knock-out).
import { describe, expect, it } from 'vitest';
import { parseAddress } from '../src/app/address';
import type { AppConfig } from '../src/core/config';
import type { WorldFormat } from '../src/core/frame';
import * as motion from '../src/motion';
import { stageFrame } from '../src/scenes';
import { FIRST_PLACE_AT } from '../src/scenes/settings';
import { STAND, standTight } from '../src/world/water/stand';
import { readJson } from './helpers';

const config = readJson<AppConfig>('config/showcase.json');
const WORLD_MS = Date.parse(config.showcase.moment);
const SIZES: [WorldFormat['layout'], number, number][] = [['desktop', 1408, 792], ['ipad', 1194, 834], ['iphone', 393, 852], ['iphone', 320, 640]];
const thing = (part: string, arrival?: { opacity: number; glass: number; vapour: number }) => ({ part, at: { position: [0, 0.2, 0] as const }, box: [0.1, 0.1, 0.1] as const, ...(arrival ? { arrival } : {}) });

describe('the tight image share arrives over frames (D1899)', () => {
  it('at rest it is the 1 or 0 it was', () => {
    expect(standTight([thing(STAND.hourPart)])).toBe(1);
    expect(standTight([thing(STAND.hourPart), thing(STAND.bodyPart)])).toBe(0);
    expect(standTight([thing(STAND.hourPart), thing(STAND.plateParts[0]!)])).toBe(0);
    expect(standTight([thing(STAND.bodyPart)])).toBe(0);
    expect(standTight([])).toBe(0);
  });

  it('in a move it goes by the hours\' glass, less by what is still seen of a plate or a sculpture', () => {
    expect(standTight([thing(STAND.hourPart, { opacity: 1, glass: 0, vapour: 0.5 })])).toBe(0);
    expect(standTight([thing(STAND.hourPart, { opacity: 1, glass: 0.25, vapour: 1 })])).toBe(0.25);
    expect(standTight([thing(STAND.hourPart, { opacity: 0.5, glass: 0.5, vapour: 1 })])).toBe(0.25);
    expect(standTight([thing(STAND.hourPart), thing(STAND.bodyPart, { opacity: 1, glass: 0, vapour: 0.25 })])).toBe(0.75);
    expect(standTight([thing(STAND.hourPart), thing(STAND.bodyPart, { opacity: 1, glass: 0, vapour: 0 })])).toBe(1);
    expect(standTight([thing(STAND.hourPart, { opacity: 1, glass: 0.5, vapour: 1 }), thing(STAND.plateParts[0]!, { opacity: 1, glass: 0.5, vapour: 0 })])).toBe(0.25);
  });

  it('in the staged moves between Now and Tonight it never steps, and ends at 1 on Tonight and 0 on Now', () => {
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
        let before = standTight(stage(START)(shown(from)).objects), most = 0, last = before, between = 0;
        expect(before, name).toBe(from === 'tonight' ? 1 : 0);
        for (let f = 0; f <= count; f += 1) {
          const bars = START + f * FRAME_BARS; mover = motion.moverSettle(mover, bars);
          const st = motion.moverStages(mover, bars) ? motion.moverStaged(mover, bars, stage(bars)) : stage(bars)(mover.shown);
          const now = standTight(st.objects);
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
