// THIS WEEK'S PILLARS ARE CUT AT THE WATER THEY RISE OUT OF (kit/FAULTS.md row 374; the lead's order D999 of Dec 13, 2026; kit/spec/MOTION.md
// 9.4, Now to This week: "their pillars rise out of the sea beneath them as rigid wholes"). The sea is a picture and hides nothing: MEASURED
// on main e078f60d, iPad, Now to This Week under rain, no pillar was drawn at frame 60 of 240 and seven whole at 61, each with its top under
// the water, and their images stood in the sea. The pillar's dress names the glass's own `waterCut` at the stage's sea level. Held here: the
// word and its level; that only the pillar wears it; and, walked through the real stage and mover, that the cut hides a pillar whole on the
// first frame of its rise and none of it at rest.
import { describe, expect, it } from 'vitest';
import { parseAddress, type Address } from '../src/app/address';
import { loadConfig, type Layout } from '../src/core/config';
import type { WorldObject } from '../src/core/frame';
import * as motion from '../src/motion';
import { stageFrame } from '../src/scenes';
import type { Staged } from '../src/scenes/contract';
import { FIRST_PLACE_AT } from '../src/scenes/settings';
import { domedDress, rodDress, seaRimTimes, seaSheenTimes, starDress } from '../src/world/stage';
import { GLASS } from '../src/world/glass/settings';
import { ARCH, ROD } from '../src/world/stage/settings';

const config = loadConfig();
const LAYOUTS: Layout[] = ['desktop', 'ipad', 'iphone'];
const START_BARS = 3;
const FRAMES_A_BEAT = 30;
const FRAMES = motion.MOVES['screen-to-screen'].lengthBeats * FRAMES_A_BEAT;
const DAYS = 7;
const PILLAR = /^week\.pillar\.\d+$/;
/** The first frame on which the pillars are staged: the one after the lift begins. */
const FIRST = motion.WEEK_LIFT_BEATS[0] * FRAMES_A_BEAT + 1;
const LEVEL = ROD.inSea.waterCut.levelM;

const address = (path: string): Address => parseAddress(`${path}?mode=capture`, config);
const shown = (path: string, layout: Layout): motion.Shown => ({ address: address(path), layout });
const staged = (state: motion.Shown, motionBars: number): Staged => {
  const size = config.sizes[state.layout];
  const frame = stageFrame({
    address: state.address,
    format: { layout: state.layout, width: size.width, height: size.height, pixelRatio: 1, tier: 'final', capture: true, diagnostic: null },
    motionBars,
    worldMs: Date.parse(config.showcase.moment),
    place: { id: state.address.place, ...FIRST_PLACE_AT, utcOffsetMinutes: -360 },
    values: null,
    config,
  });
  return { camera: frame.camera, air: frame.air, objects: [...frame.objects] };
};
const tall = (one: WorldObject): number => one.box[1] * one.at.scale[1];
const top = (one: WorldObject): number => one.at.position[1] + tall(one) / 2;
const foot = (one: WorldObject): number => one.at.position[1] - tall(one) / 2;
const pillarsAt = (from: string, to: string, layout: Layout, frame: number): WorldObject[] => {
  const bars = START_BARS + motion.barsOfBeats(frame / FRAMES_A_BEAT);
  const mover = motion.moverOfMove(shown(from, layout), shown(to, layout), START_BARS);
  return motion.moverStaged(mover, bars, (state) => staged(state, bars)).objects.filter((one) => PILLAR.test(one.id));
};

describe('the pillars: the lit rim comes with the crown out of the sea (row 565)', () => {
  // Restated Dec 13, 2026 (lab cell D): the rim was keyed to the crown's height in metres (`fromM`, `fullM`); it is keyed to the share of the pillar's own height over the water.
  it('up to `fromShare` the rim is its low share, from `fullShare` up it is the rim\'s own number to the bit, and it never falls on the way', () => {
    expect(seaRimTimes(0)).toBe(1);
    expect(seaRimTimes(-0.05)).toBe(1);
    expect(seaRimTimes(ROD.seaRim.fromShare)).toBe(1);
    for (const over of [ROD.seaRim.fullShare, (ROD.seaRim.fullShare + 1) / 2, 1]) expect(ROD.domed.rim * ROD.seaRim.low * seaRimTimes(over)).toBe(ROD.domed.rim);
    let last = 0;
    for (let k = 0; k <= 20; k += 1) { const now = seaRimTimes((ROD.seaRim.fullShare * k) / 20); expect(now).toBeGreaterThanOrEqual(last); last = now; }
  });
  // LAB (row 594, Dec 14, 2026): the sky's mirror on the face is strong while the crown is low and the plain figure by full rise.
  it('up to `fromShare` the sheen is `low` times its own, from `fullShare` up it is its own to the bit, and it never rises on the way', () => {
    expect(seaSheenTimes(0)).toBe(ROD.seaSheen.low);
    expect(seaSheenTimes(-0.05)).toBe(ROD.seaSheen.low);
    expect(seaSheenTimes(ROD.seaSheen.fromShare)).toBe(ROD.seaSheen.low);
    for (const over of [ROD.seaSheen.fullShare, (ROD.seaSheen.fullShare + 1) / 2, 1]) expect(seaSheenTimes(over)).toBe(1);
    let last = Infinity;
    for (let k = 0; k <= 20; k += 1) { const now = seaSheenTimes((ROD.seaSheen.fullShare * k) / 20); expect(now).toBeLessThanOrEqual(last); expect(now).toBeGreaterThanOrEqual(1); last = now; }
    expect(ROD.seaSheen.fullShare).toBe(ROD.seaRim.fullShare);
    expect(domedDress().sheen).toBe(GLASS.sheen);
  });
  it('at rest every pillar stands its whole height over the water, so the rest frame is as it was', () => {
    for (const layout of ['desktop', 'ipad', 'iphone'] as const) {
      const rest = staged(shown('/week', layout), START_BARS).objects.filter((one) => PILLAR.test(one.id));
      expect(rest.length, layout).toBeGreaterThan(0);
      for (const one of rest) expect(top(one) / tall(one), `${layout} ${one.id}`).toBeGreaterThan(ROD.seaRim.fullShare);
    }
  });
  it('on the way from Now the seven pillars stand the same share of their heights over the water at every frame, so the seven rims come together', () => {
    for (const layout of ['desktop', 'ipad', 'iphone'] as const) for (let frame = 80; frame <= 160; frame += 4) {
      const shares = pillarsAt('/now', '/week', layout, frame).map((one) => top(one) / tall(one));
      expect(shares.length, `${layout} ${frame}`).toBe(7);
      expect(Math.max(...shares) - Math.min(...shares), `${layout} ${frame}`).toBeLessThan(1e-9);
    }
  });
});

describe('the pillars: cut at the water', () => {
  it('the pillar\'s words name the glass\'s cut at the sea\'s level, one pixel soft, as the arch\'s does', () => {
    expect(ROD.inSea).toEqual({ waterCut: { levelM: 0, softPx: 1 } });
    expect(ROD.inSea.waterCut).toEqual(ARCH.waterCut);
    // Restated Dec 13, 2026 (row 565): it read `{ ...ROD.domed, ...ROD.inSea }`; the dress now holds the low share of the rim and the draw gives the rest back.
    // Restated Dec 14, 2026 (row 594, LAB): the dress also names the glass's own plain sheen, so that the draw may give more of it while the crown is low.
    expect(domedDress()).toEqual({ ...ROD.domed, ...ROD.inSea, rim: ROD.domed.rim * ROD.seaRim.low, sheen: GLASS.sheen });
    // The cut takes no word of the pillar's dress.
    for (const word of Object.keys(ROD.inSea)) expect(Object.keys(ROD.domed), word).not.toContain(word);
  });

  it('only the pillar is cut: the rod\'s own dress and the Moon\'s star\'s name no cut', () => {
    expect(rodDress(0.03)).not.toHaveProperty('waterCut');
    expect(starDress(0.03)).not.toHaveProperty('waterCut');
  });

  it.each(LAYOUTS)('%s: Now to This week: on the first frame of the rise every pillar is whole under the cut, and at rest none of it is', (layout) => {
    const early = pillarsAt('/now', '/week', layout, FIRST);
    expect(early).toHaveLength(DAYS);
    for (const one of early) expect(top(one), one.id).toBeLessThan(LEVEL);
    const rest = pillarsAt('/now', '/week', layout, FRAMES);
    expect(rest).toHaveLength(DAYS);
    for (const one of rest) expect(foot(one), one.id).toBeCloseTo(LEVEL, 9);
    // And This week as it stands alone: every foot on the level the cut is at.
    for (const one of staged(shown('/week', layout), START_BARS).objects.filter((object) => PILLAR.test(object.id))) expect(foot(one), one.id).toBeCloseTo(LEVEL, 9);
  });
});
