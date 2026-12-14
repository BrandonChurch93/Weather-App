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
import { domedDress, rodDress, seaRimTimes, starDress } from '../src/world/stage';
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
const pillarsAt = (from: string, to: string, layout: Layout, frame: number, framesABeat = FRAMES_A_BEAT): WorldObject[] => {
  const bars = START_BARS + motion.barsOfBeats(frame / framesABeat);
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

describe('the pillars: the crown\'s line comes in with its rise, 1 at the water and the rim\'s own at rest (LAB CELL, the lead\'s D1624)', () => {
  /** The greatest change of the rim in one frame, as a share of its value at rest (the lead's D1624, D1620's form). */
  const RIM_STEP_MOST = 0.1;
  /** The frames of this count: the film's own, 60 to a beat, so a frame here is a frame of the capture (240 to the move). */
  const FILM_FRAMES_A_BEAT = 60;
  const FILM_FRAMES = motion.MOVES['screen-to-screen'].lengthBeats * FILM_FRAMES_A_BEAT;
  const rimAt = (one: WorldObject): number => ROD.domed.rim * ROD.seaRim.low * seaRimTimes((top(one) - LEVEL) / tall(one));
  it('at the water the rim is 1, at rest the rim\'s own number', () => {
    expect(ROD.domed.rim * ROD.seaRim.low * seaRimTimes(0)).toBeCloseTo(1, 12);
    expect(ROD.domed.rim * ROD.seaRim.low * seaRimTimes(1)).toBe(ROD.domed.rim);
  });
  it('every frame of the rise and of the sinking, three layouts: no pillar\'s rim changes by more than a tenth of its rest value in one frame, and it never turns back', () => {
    const said: string[] = [];
    for (const layout of LAYOUTS) for (const [from, to] of [['/now', '/week'], ['/week', '/now']] as const) {
      let most = 0, mostAt = -1, first = -1, whole = -1;
      const before: (number | undefined)[] = [];
      for (let frame = 0; frame <= FILM_FRAMES; frame += 1) {
        const pillars = pillarsAt(from, to, layout, frame, FILM_FRAMES_A_BEAT);
        pillars.forEach((one, i) => {
          const now = rimAt(one), was = before[i];
          if (was !== undefined) {
            const step = Math.abs(now - was) / ROD.domed.rim;
            if (step > most) { most = step; mostAt = frame; }
            // Rising it never falls, sinking it never rises.
            if (to === '/week') expect(now, `${layout} there ${frame} ${one.id}`).toBeGreaterThanOrEqual(was - 1e-12);
            else expect(now, `${layout} back ${frame} ${one.id}`).toBeLessThanOrEqual(was + 1e-12);
          }
          before[i] = now;
        });
        if (pillars.length) {
          const least = Math.min(...pillars.map(rimAt));
          if (to === '/week') { if (first < 0 && least > 1 + 1e-9) first = frame; if (whole < 0 && least === ROD.domed.rim) whole = frame; }
          else { if (least === ROD.domed.rim) whole = frame; if (least > 1 + 1e-9) first = frame; }
        }
      }
      expect(most, `${layout} ${from} to ${to}: frame ${mostAt}`).toBeLessThanOrEqual(RIM_STEP_MOST);
      said.push(`${layout} ${to === '/week' ? 'there' : 'back'}: greatest step ${most.toFixed(4)} of rest at F${mostAt}; ${to === '/week' ? `over 1 from F${first}, whole from F${whole}` : `whole to F${whole}, over 1 to F${first}`}`);
    }
    console.log(`D1624 rim by frame: ${said.join(' | ')}`);
  });
});

describe('the pillars: cut at the water', () => {
  it('the pillar\'s words name the glass\'s cut at the sea\'s level, one pixel soft, as the arch\'s does', () => {
    expect(ROD.inSea).toEqual({ waterCut: { levelM: 0, softPx: 1 } });
    expect(ROD.inSea.waterCut).toEqual(ARCH.waterCut);
    // Restated Dec 13, 2026 (row 565): it read `{ ...ROD.domed, ...ROD.inSea }`; the dress now holds the low share of the rim and the draw gives the rest back.
    expect(domedDress()).toEqual({ ...ROD.domed, ...ROD.inSea, rim: ROD.domed.rim * ROD.seaRim.low });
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
