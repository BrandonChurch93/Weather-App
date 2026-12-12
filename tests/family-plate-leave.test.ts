// THE DARK THE SEA HOLDS UNDER A PLATE GOES WITH THE PLATE (the lead's queue of Dec 11, 2026, 3:03 PM MT, item 1: "Every move in your rows that still cuts in one frame on main"; MEASURED by the value map's
// builder, Dec 12, 2026, 8:11 AM MT, Places to Now on the capture page: the plates under the jars not chosen went pale, then stood as DARK discs on the sea, then were gone in one frame). The plate itself
// thins as the stage says (its vapour falls to nothing with its opacity whole); what stayed whole was the water's dark close under a plate (`under`, src/world/water/shaders.ts), which read the plate's disc
// alone. It now goes by how far the plate is here (`plateShares`, src/world/water/stand.ts: the fade times the more of the vapour and the glass), so a plate nearly gone holds nearly no dark and the frame
// with no plate follows a frame with next to none. At rest the share is 1 and the sea is as it was.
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
import { here } from '../src/world/family';
import { WATER } from '../src/world/water/settings';
import { plateDiscs, plateShares } from '../src/world/water/stand';
import { readJson } from './helpers';

const config = readJson<AppConfig>('config/showcase.json');
const LAYOUTS: Layout[] = ['desktop', 'ipad', 'iphone'];
const FRAME_BARS = 1 / 60 / config.motion.liveBeatSeconds / BEATS_PER_BAR, START_BARS = 3;
/** The most a plate's share may change between two frames of the move: a twentieth (the dark is 0.75 of the sky's image at most: under 4 parts in 100 of it a frame). */
const STEP_MOST = 0.05;
const formatOf = (layout: Layout): WorldFormat => ({ layout, width: config.sizes[layout].width, height: config.sizes[layout].height, pixelRatio: 1, tier: 'high', capture: false, diagnostic: null });
const staged = (route: string, bars: number, layout: Layout): Staged => {
  const address = parseAddress(route, config);
  const frame: WorldFrame = stageFrame({ address, format: formatOf(layout), motionBars: bars, worldMs: Date.parse(config.showcase.moment), place: { id: address.place, ...FIRST_PLACE_AT, utcOffsetMinutes: -360 }, values: null, config });
  return { camera: frame.camera, air: frame.air, objects: [...frame.objects] };
};
/** Every frame of the move between two screens, at the live 60 a second. */
function framesOf(from: string, to: string, layout: Layout): (readonly WorldObject[])[] {
  const move = screenMove(from === '/' ? 'now' : 'places', to === '/' ? 'now' : 'places'), end = moveEndBars(move, START_BARS), frames: (readonly WorldObject[])[] = [];
  for (let bars = START_BARS; bars < end + FRAME_BARS / 2; bars += FRAME_BARS) frames.push(stageMove(staged(from, bars, layout), staged(to, bars, layout), moveState(move, START_BARS, Math.min(bars, end))).objects);
  return frames;
}
const plate = (part: string, arrival?: WorldObject['arrival']) => ({ part, at: { position: [0, 0, -1] as const }, box: [0.2, 0.01, 0.2] as const, ...(arrival ? { arrival } : {}) });

describe('family-plate-leave: the dark under a plate goes with the plate', () => {
  it('a plate at rest is whole, an unused place is none, and the order is the discs\' own', () => {
    const objects = [plate('platforms'), plate('glass'), plate('dome-plates'), plate('platforms')];
    expect(plateShares(objects, WATER.platesMost)).toEqual([1, 1, 1, ...Array(WATER.platesMost - 3).fill(0)]);
    expect(plateShares(objects, WATER.platesMost).filter((share) => share > 0).length).toBe(plateDiscs(objects, WATER.platesMost).filter((disc) => disc[2] > 0).length);
    expect(plateShares(objects, 2)).toEqual([1, 1]);
  });

  it('in a move: the fade times the more of the vapour and the glass, held in 0 to 1', () => {
    const share = (glass: number, vapour: number, opacity: number) => plateShares([plate('dome-plates', { way: 'unform', glass, vapour, opacity } as WorldObject['arrival'])], 1)[0];
    expect(share(0, 1 / 3, 1)).toBeCloseTo(1 / 3, 12); // the value map's builder's instant 100 of 240: was a whole dark
    expect(share(0, 0.067, 1)).toBeCloseTo(0.067, 12); // its instant 116: was a whole dark, four frames before none
    expect(share(0, 0, 1)).toBe(0);
    expect(share(1, 0, 1)).toBe(1);
    expect(share(0.4, 1, 1)).toBe(1); // forming or clouding over: the body is whole in vapour, so is its dark
    expect(share(1, 1, 0.25)).toBe(0.25);
    expect(share(2, 2, 2)).toBe(1);
    expect(share(-1, -1, 1)).toBe(0);
  });

  for (const layout of LAYOUTS) {
    it(`${layout}, Places to Now and back: no plate's share steps by more than ${STEP_MOST} between two frames, each ends at nothing before its plate is out of the frame, and a plate seen holds some dark`, () => {
      for (const [from, to] of [['/places', '/'], ['/', '/places']] as const) {
        const frames = framesOf(from, to, layout);
        expect(frames.length).toBeGreaterThan(60);
        const ids = new Set(frames.flatMap((objects) => objects.filter((one) => one.part === 'dome-plates' || one.part === 'platforms').map((one) => one.id)));
        expect(ids.size).toBeGreaterThan(0);
        // Not an empty word: some plate of the jars is drawn part here on some frame, and none is in the last frame of Places to Now.
        expect(frames.some((objects) => objects.some((one) => one.part === 'dome-plates' && plateShares([one], 1)[0] > 0 && plateShares([one], 1)[0] < 1))).toBe(true);
        if (to === '/') expect(frames[frames.length - 1].some((one) => one.part === 'dome-plates')).toBe(false);
        for (const id of ids) {
          // A plate not in a frame's list holds no dark there: its place in the row is 0.
          const shares = frames.map((objects) => { const one = objects.find((o) => o.id === id); return one ? plateShares([one], 1)[0] : 0; });
          let most = 0;
          for (let i = 1; i < shares.length; i += 1) most = Math.max(most, Math.abs(shares[i] - shares[i - 1]));
          expect(most, `${from} to ${to}, ${id}`).toBeLessThanOrEqual(STEP_MOST);
          frames.forEach((objects) => { const one = objects.find((o) => o.id === id); if (one) expect(plateShares([one], 1)[0] > 0).toBe(here(one)); });
        }
      }
    });
  }

  it('the water reads it: the sea\'s text weighs the dark under each plate by its share, and the pipeline writes the shares of the frame\'s own plates', () => {
    const text = readFileSync('src/world/water/shaders.ts', 'utf8'), pipeline = readFileSync('src/world/pipeline.ts', 'utf8');
    expect(text).toContain('uniform float uPlateHere[${WATER.platesMost}];');
    expect(text).toContain('under = max(under, step(1e-5, uPlates[i].z) * uPlateHere[i] * exp(-gap / ');
    expect(pipeline).toContain('uPlateHere: { value: new Float32Array(WATER.platesMost) }');
    expect(pipeline).toContain('(bgMat.uniforms.uPlateHere.value as Float32Array).set(plateShares(rowStood.objects, WATER.platesMost));');
  });
});
