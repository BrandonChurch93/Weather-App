// The rain's light on a picture of its own (lab; src/world/land/rain-light.ts; the lead's ruling D860: toward approved 09's
// torn shape and wide milky core). What is held here: the picture is the same numbers in every call, the light is most at
// its middle and none at its picture's edge, it is torn (no level oval) and longer to the east, and its patch lies on the
// ground about the light's place.
import { describe, expect, it } from 'vitest';
import type { WorldObject } from '../src/core/frame';
import { rainLightPlace } from '../src/world/land/clouds';
import { rainLightAt, rainLightGain, rainLightPatch, rainLightPicture } from '../src/world/land/rain-light';
import { MAP_CLOUDS } from '../src/world/land/settings';

const OWN = MAP_CLOUDS.cloud.glow.spray!.own!;

describe("the rain's light on a picture of its own", () => {
  it('is the same picture in every call, of the size its settings give', () => {
    const one = rainLightPicture(OWN), two = rainLightPicture(OWN);
    expect([one.width, one.height]).toEqual([...OWN.size]);
    expect(one.bytes.length).toBe(OWN.size[0] * OWN.size[1] * 4);
    expect(Buffer.from(one.bytes).equals(Buffer.from(two.bytes))).toBe(true);
  });

  it('has none of the light at the edge of its picture, so the sheet has no side that shows', () => {
    const { width, height, bytes } = rainLightPicture(OWN);
    let most = 0;
    for (let i = 0; i < width; i++) most = Math.max(most, bytes[i * 4]!, bytes[((height - 1) * width + i) * 4]!);
    for (let j = 0; j < height; j++) most = Math.max(most, bytes[j * width * 4]!, bytes[(j * width + width - 1) * 4]!);
    expect(most).toBe(0);
  });

  it('is bright and milky about its middle and all but gone three radii out', () => {
    let near = 0, milk = 0, far = 0;
    for (let k = 0; k < 64; k++) {
      const a = (2 * Math.PI * k) / 64, at = rainLightAt(0.3 * Math.cos(a), 0.3 * Math.sin(a), OWN), out = rainLightAt(-3 * Math.cos(a) * Math.sign(Math.cos(a)), 3 * Math.sin(a), OWN);
      near += at.light / 64; milk += at.milk / 64; far += out.light / 64;
    }
    expect(near).toBeGreaterThan(0.5);
    expect(milk).toBeGreaterThan(0.2);
    expect(far).toBeLessThan(0.05);
  });

  it('is torn: round one ring about its middle the light is far from level', () => {
    let least = 1, most = 0;
    for (let k = 0; k < 180; k++) { const a = (2 * Math.PI * k) / 180, at = rainLightAt(1.1 * Math.cos(a), 0.8 * Math.sin(a), OWN).light; least = Math.min(least, at); most = Math.max(most, at); }
    expect(most - least).toBeGreaterThan(0.4);
  });

  it('is longer to the east than to the west', () => {
    let east = 0, west = 0;
    for (let j = -20; j <= 20; j++) for (let i = 1; i <= 60; i++) { east += rainLightAt(i * 0.05, j * 0.05, OWN).light; west += rainLightAt(-i * 0.05, j * 0.05, OWN).light; }
    expect(east).toBeGreaterThan(1.1 * west);
  });

  it('lies in a haze: with it the light outside the body is more than without, and never less anywhere', () => {
    // Restated Dec 13, 2026 (lab own7, D1114). Old: the ring 1.6 by 1.3 radii. New: 0.8 by 0.6 (the body is smaller under the arms and the haze lies closer in with it).
    const bare = { ...OWN, haze: [0, OWN.haze[1]] as const };
    let withIt = 0, without = 0;
    for (let k = 0; k < 90; k++) {
      const a = (2 * Math.PI * k) / 90, x = 0.8 * Math.cos(a), y = 0.6 * Math.sin(a), one = rainLightAt(x, y, OWN).light, two = rainLightAt(x, y, bare).light;
      expect(one).toBeGreaterThanOrEqual(two);
      withIt += one / 90; without += two / 90;
    }
    expect(withIt).toBeGreaterThan(without + 0.03);
  });

  it('keeps its wisps in the west: the share wispEast of them in the east', () => {
    // Restated Dec 13, 2026 (lab own7, D1114). Old: no body (full 0) left the wisps alone. New: no arms either (arms: []).
    const all = { ...OWN, haze: [0, 1] as const, full: 0, arms: [], warp: 0, swirl: 0, wisps: 0.5, wispEast: 1 }, west = { ...all, wispEast: 0 }; // nothing carried: a point's side is its own
    let eastAll = 0, eastWest = 0, westAll = 0, westWest = 0;
    for (let j = -20; j <= 20; j++) for (let i = 14; i <= 50; i++) {
      eastAll += rainLightAt(i * 0.05, j * 0.05, all).light; eastWest += rainLightAt(i * 0.05, j * 0.05, west).light;
      westAll += rainLightAt(-i * 0.05, j * 0.05, all).light; westWest += rainLightAt(-i * 0.05, j * 0.05, west).light;
    }
    expect(westAll).toBeGreaterThan(0);
    expect(westWest).toBeCloseTo(westAll, 9);
    expect(eastAll).toBeGreaterThan(0);
    expect(eastWest).toBe(0);
  });

  // THE ARMS (D1114, steps 1 and 2). One arm alone, nothing carried and no lumps in its end, so a point's place is its own.
  // Restated with own8: no fibres in it and no dust taken off the heart, so the arm is the one bell these lines hold.
  const ONE_ARM = { ...OWN, haze: [0, 1] as const, full: 0, wisps: 0, warp: 0, swirl: 0, armCarry: 0, armTorn: [0.5, 0] as const, armTaper: 0, armFibre: [0, 1, 1] as const, heart: [OWN.heart[0], 0] as const };
  const inArms = (ax: number, ay: number, set: typeof OWN): ReturnType<typeof rainLightAt> => rainLightAt(ax / set.armSpace[0], ay / set.armSpace[1], set);

  it('carries most of its light in its arms: without them less than half of it stands', () => {
    const bare = { ...OWN, arms: [] };
    let withThem = 0, without = 0;
    for (let j = -30; j <= 30; j++) for (let i = -60; i <= 60; i++) { withThem += rainLightAt(i * 0.05, j * 0.05, OWN).light; without += rainLightAt(i * 0.05, j * 0.05, bare).light; }
    expect(OWN.arms.length).toBeGreaterThanOrEqual(3);
    expect(OWN.arms.length).toBeLessThanOrEqual(5);
    expect(without).toBeLessThan(0.5 * withThem);
  });

  it('draws an arm as a spine with a bell across it, ended at its length', () => {
    const set = { ...ONE_ARM, arms: [{ at: 0, long: 4, curl: 0, wide: 0.3, gain: 0.9 }] };
    expect(inArms(1, 0, set).light).toBeCloseTo(0.9, 9); // on the spine, before the end tears
    expect(inArms(1, 0.3, set).light).toBeCloseTo(0.9 * Math.exp(-1), 9); // one width off it
    expect(inArms(1, 1, set).light).toBeLessThan(0.001);
    expect(inArms(-1, 0, set).light).toBeLessThan(0.001); // behind its root
    expect(inArms(4.4, 0, set).light).toBe(0); // past its end
  });

  it('turns an arm as it runs out: with a curl the spine at half its length stands half the curl round', () => {
    const set = { ...ONE_ARM, arms: [{ at: 0, long: 2, curl: 90, wide: 0.3, gain: 0.9 }] }, turn = Math.PI / 4;
    expect(inArms(Math.cos(turn), Math.sin(turn), set).light).toBeCloseTo(0.9, 9);
    expect(inArms(1, 0, set).light).toBeLessThan(0.9 * Math.exp(-4));
  });

  it('gathers the dust on the arms and about their ends, not evenly: none between arms, some past an end where no light stands', () => {
    const set = { ...ONE_ARM, arms: [{ at: 0, long: 4, curl: 0, wide: 0.3, gain: 0.9 }] };
    expect(inArms(1, 0, set).dust).toBeCloseTo(0.9, 9);
    expect(inArms(1, 1.2, set).dust).toBeLessThan(0.001);
    const past = inArms(4.8, 0, set);
    expect(past.light).toBe(0);
    expect(past.dust).toBeGreaterThan(0.5 * set.armEnds);
    expect(inArms(4.8, 0, { ...set, armEnds: 0 }).dust).toBe(0);
  });

  // THE HEART AND THE FIBRES (D1114, step 4, and step 1 again). Read in the arms' own space, with nothing carried.
  const STILL = { ...OWN, warp: 0, swirl: 0, armCarry: 0 };
  it('makes the heart a glow, not a plate: the knots are whole at the middle and fall away as a bell, with no step', () => {
    const set = { ...STILL, armSpine: [0, 1, 1] as const }, wide = set.heart[0];
    expect(inArms(0, 0, set).knot).toBeCloseTo(1, 9);
    expect(inArms(0, wide, set).knot).toBeCloseTo(Math.exp(-1), 9);
    expect(inArms(-wide, 0, set).knot).toBeCloseTo(Math.exp(-1), 9);
    let last = 1, step = 0;
    for (let i = 1; i <= 60; i++) { const knot = inArms(0, i * 0.05 * wide, set).knot; expect(knot).toBeLessThan(last); step = Math.max(step, last - knot); last = knot; }
    expect(step).toBeLessThan(0.05); // no line of its own
    expect(last).toBeLessThan(0.001);
  });
  it('thins the dust on the heart by the share told', () => {
    const one = { ...STILL, full: 0, wisps: 0, haze: [0, 1] as const, armFibre: [0, 1, 1] as const, armTaper: 0, armTorn: [0.5, 0] as const, arms: [{ at: 0, long: 4, curl: 0, wide: 0.3, gain: 0.9 }] };
    const none = { ...one, heart: [one.heart[0], 0] as const };
    expect(inArms(0.05, 0, one).dust).toBeCloseTo(inArms(0.05, 0, none).dust * (1 - one.heart[1] * Math.exp(-(0.05 * 0.05) / (one.heart[0] * one.heart[0]))), 9);
    expect(inArms(3, 0, one).dust).toBeCloseTo(inArms(3, 0, none).dust, 6); // far from it, as it was
  });
  it('draws an arm as a sheaf of threads: across it the light rises and falls several times, and with no fibres it is one bell', () => {
    const arm = { at: 0, long: 4, curl: 0, wide: 0.5, gain: 0.9 }, one = { ...STILL, full: 0, wisps: 0, haze: [0, 1] as const, armTaper: 0, armTorn: [0.5, 0] as const, arms: [arm] };
    const turnsOf = (set: typeof one): number => {
      // The light across the arm at a third of its length, the bell taken out: how many times it turns from rising to falling.
      let turns = 0, before = 0, rose = false;
      for (let i = -40; i <= 40; i++) { const y = (i / 40) * arm.wide, value = inArms(1.3, y, set).light / Math.exp(-(y * y) / (arm.wide * arm.wide)); if (i > -40) { if (value > before + 1e-6) rose = true; else if (value < before - 1e-6 && rose) { turns++; rose = false; } } before = value; }
      return turns;
    };
    expect(OWN.armFibre[0]).toBeGreaterThan(0.5);
    expect(turnsOf(one)).toBeGreaterThanOrEqual(2);
    expect(turnsOf({ ...one, armFibre: [0, one.armFibre[1], one.armFibre[2]] as const })).toBe(0);
  });
  it('lights a thread along each arm\'s spine with the knots\' light, gone by the share of its length told', () => {
    const arm = { at: 0, long: 4, curl: 0, wide: 0.5, gain: 0.9 }, one = { ...STILL, heart: [0.01, 0] as const, armTaper: 0, armTorn: [0.5, 0] as const, arms: [arm] };
    let most = 0;
    for (let i = 0; i <= 60; i++) most = Math.max(most, inArms(0.3 + i * 0.02, 0, one).knot);
    expect(most).toBeGreaterThan(0.3 * one.armSpine[0]);
    expect(inArms(arm.long * one.armSpine[2] + 0.05, 0, one).knot).toBeLessThan(1e-6);
    expect(inArms(1, 2, one).knot).toBeLessThan(1e-6); // off the arm
  });

  it('lays its patch about the place of the light under a Map cloud, and gives none for another part', () => {
    const cloud = { id: 'c', part: 'map-clouds', box: [0.4, 0.2, 0.3], at: { position: [0.1, 0.05, -0.2], scale: [1.5, 1.5, 1.5] }, values: {} } as unknown as WorldObject;
    const place = rainLightPlace(cloud, '')!;
    expect(place).not.toBeNull();
    expect(place.own).toBe(OWN);
    const glow = MAP_CLOUDS.cloud.glow, widthM = 0.4 * 1.5;
    expect(place.x).toBeCloseTo(0.1 + glow.sideShare * widthM, 9);
    expect(place.z).toBeCloseTo(-0.2 + glow.nearShare * widthM, 9);
    expect(place.radiusM).toBeCloseTo(glow.radiusShare * widthM, 9);
    const patch = rainLightPatch(place.x, place.z, place.radiusM, place.wide, OWN);
    expect(patch.halfX).toBeCloseTo(OWN.reach * place.radiusM * place.wide, 9);
    expect(patch.halfZ).toBeCloseTo(OWN.reach * place.radiusM, 9);
    expect(patch.x).toBeCloseTo(place.x + OWN.shift[0] * patch.halfX, 9);
    expect(patch.z).toBeCloseTo(place.z + OWN.shift[1] * patch.halfZ, 9);
    expect(rainLightPlace({ ...cloud, part: 'storm-cells' } as WorldObject, '')).toBeNull();
  });

  it('takes the hour on its light alone: the fit\'s hour whole, the night by the exposure, and nightGain of that at most', () => {
    expect(rainLightGain(1, OWN)).toBe(1);
    expect(rainLightGain(0, OWN)).toBe(0);
    // The night's exposure is many times the fit's; the light is that much less so it reads as bright after it.
    expect(rainLightGain(0.07, { nightGain: 1 })).toBeCloseTo(0.07, 12);
    expect(rainLightGain(0.07, { nightGain: 0.5 })).toBeCloseTo(0.07 * (0.5 + 0.5 * 0.07), 12);
    expect(rainLightGain(0.07, { nightGain: 0.5 })).toBeLessThan(rainLightGain(0.07, { nightGain: 1 }));
    // Never falling as the hour's measure rises.
    let last = 0;
    for (let k = 0; k <= 40; k++) { const now = rainLightGain(k / 20, { nightGain: 0.3 }); expect(now).toBeGreaterThanOrEqual(last); last = now; }
  });
});
