// A ROW'S ICON WHOSE CODE CHANGES IN A MOVE (the lead's order of Dec 11, 2026, 3:10 PM MT: the week row's TODAY icon changed in one step on a change of kind, rainbow to sunny; "it should thin and
// gather like the hero does"). The mover hands such an icon an arrival of the way `cloud` (src/motion/stageMove.ts, `WORD_CLOUDS`): its glass clouds over, the code changes under whole vapour where the
// move's words change hands, and the glass clears. Held on real frames (`stageFrame`) with the two codes set by the test, folded by the mover's own `stageMove`.
import { describe, expect, it } from 'vitest';
import { parseAddress } from '../src/app/address';
import type { AppConfig, Layout } from '../src/core/config';
import type { WorldFormat, WorldFrame, WorldObject } from '../src/core/frame';
import { BEATS_PER_BAR } from '../src/core/settings';
import { MOVES, moveEndBars, moveState } from '../src/motion/moves';
import { stageMove } from '../src/motion/stageMove';
import { stageFrame } from '../src/scenes';
import type { Staged } from '../src/scenes/contract';
import { FIRST_PLACE_AT } from '../src/scenes/settings';
import { arrivalOf, glassHere, here } from '../src/world/family';
import { readJson } from './helpers';

const config = readJson<AppConfig>('config/showcase.json');
const LAYOUTS: Layout[] = ['desktop', 'ipad', 'iphone'];
const FRAME_BARS = 1 / 60 / config.motion.liveBeatSeconds / BEATS_PER_BAR, START_BARS = 3, TODAY = 'now.plate.0.icon', OTHER = 'now.plate.1.icon';
/** How thin the row's icon is where its code changes (src/motion/stageMove.ts, `WORD_CLOUDS.least`; the mover keeps it to itself). */
const LEAST = 0.03;
const formatOf = (layout: Layout): WorldFormat => ({ layout, width: config.sizes[layout].width, height: config.sizes[layout].height, pixelRatio: 1, tier: 'high', capture: false, diagnostic: null });
/** Now under that kind, TODAY's icon of that code and the next day's the same on both sides. */
const staged = (kind: string, code: string, bars: number, layout: Layout): Staged => {
  const address = parseAddress(`/?kind=${kind}`, config);
  const frame: WorldFrame = stageFrame({ address, format: formatOf(layout), motionBars: bars, worldMs: Date.parse(config.showcase.moment), place: { id: address.place, ...FIRST_PLACE_AT, utcOffsetMinutes: -360 }, values: null, config });
  return { camera: frame.camera, air: frame.air, objects: frame.objects.map((one) => (one.id === TODAY ? { ...one, values: { ...one.values, code } } : one.id === OTHER ? { ...one, values: { ...one.values, code: 'I03' } } : one)) };
};
function framesOf(layout: Layout, name: 'kind-to-kind' | 'reduced-fade' = 'kind-to-kind'): { bars: number; objects: readonly WorldObject[] }[] {
  const move = { ...MOVES[name], from: 'rainbow', to: 'sunny' }, end = moveEndBars(move, START_BARS), frames: { bars: number; objects: readonly WorldObject[] }[] = [];
  for (let bars = START_BARS; bars < end + FRAME_BARS / 2; bars += FRAME_BARS) frames.push({ bars, objects: stageMove(staged('rainbow', 'I12', bars, layout), staged('sunny', 'I01', bars, layout), moveState(move, START_BARS, Math.min(bars, end))).objects });
  return frames;
}

describe('family-kind-icon: the row\'s TODAY icon in a change of kind', () => {
  for (const layout of LAYOUTS) {
    const frames = framesOf(layout), today = frames.map((frame) => frame.objects.find((one) => one.id === TODAY)!);
    it(`${layout}: it is in every frame and seen in every frame (vapour or glass), whole at both ends`, () => {
      for (const one of today) { expect(one).toBeDefined(); expect(here(one)).toBe(true); }
      expect(arrivalOf(today[0])).toEqual([1, 1, 1]);
      expect(arrivalOf(today[today.length - 1])).toEqual([1, 1, 1]);
      expect([today[0].values.code, today[today.length - 1].values.code]).toEqual(['I12', 'I01']);
    });
    it(`${layout}: the code changes once, on no glass and under whole vapour, and the glass thins to nothing and gathers again by steps of under a twentieth a frame`, () => {
      let changes = 0, least = 1;
      for (let n = 1; n < today.length; n += 1) {
        const before = today[n - 1], now = today[n];
        expect(Math.abs(glassHere(now) - glassHere(before)), `bar ${frames[n].bars}`).toBeLessThan(0.05);
        least = Math.min(least, glassHere(now));
        if (now.values.code === before.values.code) continue;
        changes += 1;
        expect(glassHere(before)).toBeCloseTo(0, 9);
        expect(glassHere(now)).toBeCloseTo(0, 9);
        expect([before.arrival?.vapour, now.arrival?.vapour, now.arrival?.way]).toEqual([1, 1, 'cloud']);
      }
      expect(changes).toBe(1);
      expect(least).toBeCloseTo(0, 9);
    });
    it(`${layout}: the code changes on a thin body: whole while its glass clouds over and clears, thinning to its least where the code changes and gathering from it, with no step`, () => {
      const opacity = (one: WorldObject): number => arrivalOf(one)[2];
      let changes = 0, thinnest = 1;
      for (let n = 1; n < today.length; n += 1) {
        const before = today[n - 1], now = today[n];
        // By the square of its way: the largest step is at the beat's two ends, twice the mean.
        expect(Math.abs(opacity(now) - opacity(before)), `bar ${frames[n].bars}`).toBeLessThan(0.07);
        thinnest = Math.min(thinnest, opacity(now));
        // Where there is glass the body is whole: it thins only as vapour.
        if (glassHere(now) > 0) expect(opacity(now)).toBeCloseTo(1, 9);
        if (now.values.code === before.values.code) continue;
        changes += 1;
        // On main the two stood whole (opacity 1) on either side of the change; at the hero's least (0.2) the change was still seen as a cut.
        expect(opacity(before)).toBeLessThan(LEAST + 0.01);
        expect(opacity(now)).toBeCloseTo(LEAST, 9);
      }
      expect(changes).toBe(1);
      expect(thinnest).toBeCloseTo(LEAST, 9);
      expect(LEAST).toBeLessThan(0.2); // 0.2 was the hero's least on main, where the change of bodies was still seen as a cut; the small icon changes at 0.03, under that mark. The hero's own least has since gone lower (KIND_BODIES.least, the world's ruling), so it is no longer the mark this line measures against.
    });
    it(`${layout}: under reduced motion the mover hands the new screen whole from the fade's first step (the picture fades, not the icon): no arrival, no thinning`, () => {
      const faded = framesOf(layout, 'reduced-fade').map((frame) => frame.objects.find((one) => one.id === TODAY)!);
      expect(faded[0].values.code).toBe('I12');
      for (const one of faded.slice(1)) { expect(one.values.code).toBe('I01'); expect(one.arrival).toBeUndefined(); }
    });
    it(`${layout}: a day whose code does not change is handed no arrival in any frame`, () => {
      for (const frame of frames) expect(frame.objects.find((one) => one.id === OTHER)!.arrival).toBeUndefined();
    });
  }
});
