// The rain through a turn of layout (the lead's ruling of Dec 9, 2026, 10:23 PM MT). Each layout's list is its own, so the
// strings of the list left and of the list in hand are not the same strings: after the turn the list left keeps the drops
// born before it and the list in hand the drops born after, so no string leaves the air but by landing and none comes
// into it but by its birth; and the numbers the rain keeps by a layout's name go by the move's own share, so none steps
// in the frame the layout's word turns. The stage does not write its two words yet: these tests stand in for it.
import { readFileSync } from 'node:fs';
import * as THREE from 'three';
import { describe, expect, it } from 'vitest';
import type { WorldObject } from '../src/core/frame';
import { GLASS } from '../src/world/glass/settings';
import type { Lobe } from '../src/world/glass/shape';
import { MOTION } from '../src/world/shared/motion';
import { CROWN } from '../src/world/water/settings';
import { slotAgeS } from '../src/world/weather/births';
import { RAIN } from '../src/world/weather/settings';
import { rainDress, rainTurn, rainTurnSaid, rainUniforms } from '../src/world/weather/setup';
import { buildSlots, slotInUse } from '../src/world/weather/slots';

const config = JSON.parse(readFileSync('config/showcase.json', 'utf8')) as { camera: { focalPx: Record<'desktop' | 'ipad' | 'iphone', number>; minDrawPx: number }; motion: { liveBeatSeconds: number } };
const LOOP_S = MOTION.loopBars * MOTION.beatsPerBar * config.motion.liveBeatSeconds, BEAT_S = config.motion.liveBeatSeconds;
/** The bar the lead set for the count through a turn: lit strings never change by more than this share between neighbour steps of a twelfth of a beat. */
const STEP = { most: 0.05, aBeat: 12 };
const lobes: Lobe[] = [[0, 0.4, 0, 0.3]];
const listOf = (layout: 'desktop' | 'ipad' | 'iphone') => {
  const k = RAIN.layoutCount[layout] * RAIN.levelCount.high, count = Math.round(RAIN.bornPerShownSecond * LOOP_S * Math.max(1, k)), inUse = Math.round(RAIN.bornPerShownSecond * LOOP_S * k);
  return buildSlots(7, count, lobes, GLASS.smoothK, RAIN, MOTION.g, RAIN.S, RAIN.rate.poolMmH).list.filter((slot, id) => !slot.tier && slotInUse(id, inUse, count));
};
/** The strings of a list that fall on a frame, by the live mask's own two numbers (`uBirths` x and y: RAIN_VERT's slotLive). */
const falling = (list: ReturnType<typeof listOf>, loop: number, births: THREE.Vector4) =>
  list.filter((slot) => { const age = slotAgeS(slot, loop, LOOP_S); return age >= births.x && age <= LOOP_S - births.y && age >= RAIN.hangShownS && age < RAIN.hangShownS + slot.fallShownS; }).length;
const rain = (values: Record<string, unknown>): WorldObject =>
  ({ id: 'world.rain', part: 'rain', unit: 'm', at: { position: [0, 0, 0], rotation: [0, 0, 0], scale: 1 }, box: [1, 1, 1], values }) as unknown as WorldObject;
const dress = (layout: 'desktop' | 'ipad' | 'iphone') => rainUniforms({ shutterS: MOTION.shutterS, minDrawPx: config.camera.minDrawPx, focalPx: config.camera.focalPx[layout], pixelRatio: 1, layout });
const flat = (u: ReturnType<typeof rainUniforms>) => Object.fromEntries(Object.entries(u).map(([key, one]) => [key, JSON.stringify((one as THREE.IUniform).value)]));

describe('the rain through a turn of layout', () => {
  it('stops the births of the list left at the turn and begins the births of the list in hand there, by the live mask\'s own numbers', () => {
    const own = new THREE.Vector4(0, 0, 0, 1), left = new THREE.Vector4();
    rainTurn(own, left, 0.5, LOOP_S);
    expect(left.toArray()).toEqual([0.5, 0, 0, 1]); // of the list left: the drops half a second old and older
    expect(own.toArray()).toEqual([0, LOOP_S - 0.5, 0, 1]); // of the list in hand: the drops no older than that
    // births that stopped before the turn stay stopped on both lists, and births that began after it are not moved back
    const stopped = new THREE.Vector4(2, 0, 0.25, 1), was = new THREE.Vector4();
    rainTurn(stopped, was, 0.5, LOOP_S);
    expect(was.toArray()).toEqual([2, 0, 0.25, 1]);
    expect(stopped.toArray()).toEqual([2, LOOP_S - 0.5, 0.25, 1]);
    const begun = new THREE.Vector4(0, LOOP_S - 0.1, 0, 1);
    rainTurn(begun, new THREE.Vector4(), 0.5, LOOP_S);
    expect(begun.y).toBe(LOOP_S - 0.1);
  });

  it('holds the count in the air through the turn: no step of a twelfth of a beat changes it by more than 5 in 100, where the list in hand whole at once steps it by more', () => {
    const hold = RAIN.births.airShownS + CROWN.lifeS / RAIN.S;
    for (const [from, to] of [['desktop', 'ipad'], ['ipad', 'iphone'], ['iphone', 'desktop']] as const) {
      const was = listOf(from), now = listOf(to), turnLoop = 0.37, whole = new THREE.Vector4(0, 0, 0, 1);
      const before = falling(was, turnLoop, whole), atOnce = falling(now, turnLoop, whole);
      expect(Math.abs(atOnce - before) / before, `${from} to ${to}: the two lists are not the same count`).toBeGreaterThan(STEP.most);
      let last = before;
      for (let step = 0; step <= Math.ceil(hold / BEAT_S * STEP.aBeat) + 2; step++) {
        const sinceS = (step / STEP.aBeat) * BEAT_S, loop = (turnLoop + sinceS / LOOP_S) % 1, own = new THREE.Vector4(0, 0, 0, 1), left = new THREE.Vector4();
        rainTurn(own, left, sinceS, LOOP_S);
        const count = (sinceS <= hold ? falling(was, loop, left) : 0) + falling(now, loop, own);
        expect(Math.abs(count - last) / last, `${from} to ${to}, ${sinceS.toFixed(2)} s after the turn: ${last} to ${count}`).toBeLessThanOrEqual(STEP.most);
        last = count;
      }
      // once the hold is over the list left is dropped with nothing of it in the air, and the list in hand is whole again
      const loop = (turnLoop + (hold + 0.01) / LOOP_S) % 1, own = new THREE.Vector4(0, 0, 0, 1), left = new THREE.Vector4();
      rainTurn(own, left, hold + 0.01, LOOP_S);
      expect(falling(was, loop, left)).toBe(0);
      expect(falling(now, loop, own)).toBe(falling(now, loop, whole));
    }
  });

  it('mixes the numbers kept by a layout\'s name by the move\'s share and touches no other: share 0 is the layout left exactly, share 1 the layout arrived at', () => {
    const KEPT = ['uRim', 'uGain', 'uFine', 'uStreak', 'uDriven', 'uLead', 'uLeadLight', 'uLeadSky', 'uMinPx', 'uFocal', 'uVeil', 'uSpeckShut', 'uSpeckRound', 'uDropPx', 'uBoxForm', 'uBoxLay', 'uBoxLight'];
    for (const [a, b] of [['desktop', 'ipad'], ['ipad', 'iphone'], ['iphone', 'desktop']] as const) {
      const from = dress(a), to = dress(b), u = dress(b);
      // every number the two layouts keep apart is one the mix moves (the focal length a mark's floor is reckoned by among them)
      const apart = Object.keys(flat(from)).filter((key) => flat(from)[key] !== flat(to)[key]);
      expect(apart.every((key) => KEPT.includes(key)), `${a} to ${b}: ${apart.join(' ')}`).toBe(true);
      expect(apart).toContain('uFocal');
      rainDress(u, from, to, 0);
      expect(flat(u)).toEqual(flat(from));
      rainDress(u, from, to, 1);
      expect(flat(u)).toEqual(flat(to));
      rainDress(u, from, to, 0.5);
      expect(u.uFocal.value).toBeCloseTo((from.uFocal.value + to.uFocal.value) / 2, 9);
      expect(u.uStreak.value.w).toBeCloseTo((from.uStreak.value.w + to.uStreak.value.w) / 2, 12);
      expect(u.uLead.value.z).toBeCloseTo((from.uLead.value.z + to.uLead.value.z) / 2, 12);
      expect(u.uVeil.value.z).toBeCloseTo((from.uVeil.value.z + to.uVeil.value.z) / 2, 12);
      for (const key of Object.keys(flat(u))) if (!KEPT.includes(key)) expect(flat(u)[key], key).toBe(flat(to)[key]);
      // no step: a twenty-fourth of the way moves the floor's two numbers by a twenty-fourth of what the layouts keep apart
      rainDress(u, from, to, 1 / 24);
      expect(Math.abs(u.uFocal.value - from.uFocal.value)).toBeCloseTo(Math.abs(to.uFocal.value - from.uFocal.value) / 24, 9);
    }
  });

  it('reads how long ago the layout turned and which layout was left from the stage\'s two words on the fall\'s object (stand-ins: the stage writes neither yet)', () => {
    expect(RAIN.turn).toEqual({ saidBeats: 'layoutTurnedBeats', saidFrom: 'layoutTurnedFrom', layouts: ['desktop', 'ipad', 'iphone'] });
    expect(rainTurnSaid(rain({ layoutTurnedBeats: 0.5, layoutTurnedFrom: 0 }), LOOP_S)).toEqual({ sinceS: 0.5 * BEAT_S, from: 'desktop' });
    expect(rainTurnSaid(rain({ layoutTurnedBeats: 0, layoutTurnedFrom: 2 }), LOOP_S)).toEqual({ sinceS: 0, from: 'iphone' });
    expect(rainTurnSaid(rain({ layoutTurnedBeats: 2.25, layoutTurnedFrom: 1 }), LOOP_S)).toEqual({ sinceS: 2.25 * BEAT_S, from: 'ipad' });
    // with either word missing, not a number, or naming no layout, nothing is said: the rain is the tree's
    for (const values of [{}, { layoutTurnedBeats: 0.5 }, { layoutTurnedFrom: 1 }, { layoutTurnedBeats: -0.1, layoutTurnedFrom: 1 }, { layoutTurnedBeats: 0.5, layoutTurnedFrom: 3 }, { layoutTurnedBeats: 'soon', layoutTurnedFrom: 1 }, { layoutTurnedBeats: 0.5, layoutTurnedFrom: 0.5 }])
      expect(rainTurnSaid(rain(values), LOOP_S), JSON.stringify(values)).toBeNull();
    expect(rainTurnSaid(undefined, LOOP_S)).toBeNull();
  });

  it('is drawn by the pipeline with the rain\'s and the crowns\' own texts, for the air\'s time and a crown\'s life, and makes no program', () => {
    const pipeline = readFileSync('src/world/pipeline.ts', 'utf8');
    expect(pipeline).toContain('said = rainTurnSaid(rain, loopSec), hold = RAIN.births.airShownS + CROWN.lifeS / RAIN.S;');
    expect(pipeline).toContain('rainDress(rainOwn, dressFor(turn ? turn.from : layout), dressFor(turn ? turn.to : layout), turn ? turn.share : 0);');
    expect(pipeline).toContain('rainTurn(rainOwn.uBirths.value, left.births, hand.sinceS, loopSec, hand.leaving);'); // restated Dec 13, 2026 (D1184: the lists change hands by the move's own clock); it stood 'rainTurn(rainOwn.uBirths.value, left.births, sinceS, loopSec);'
    expect(pipeline).toContain('const rainM = mat({ vertexShader: RAIN_VERT, fragmentShader: RAIN_FRAG, side: THREE.DoubleSide, depthWrite: false, ...PREMUL, uniforms: { ...rainMat.uniforms, ...own } });');
    expect(pipeline).toContain('const crownM = mat({ vertexShader: CROWN_VERT, fragmentShader: CROWN_FRAG, side: THREE.DoubleSide, depthWrite: false, ...PREMUL, uniforms: { ...crownMat.uniforms, ...own } });');
    // The rain's and the rings' branches stand as they stood (pinned by the rain's coats, the world's gate and the water's feet); the list left is drawn beside each.
    expect(pipeline).toContain("if (part === 'rain' && rainHere && rainCoats(rainOwn, pass.name, layout, level, capture) > 0) r.render(mirrored ? sRainMirror : sRain, c);");
    expect(pipeline).toContain("if (left && part === 'rain' && rainHere && rainCoats(rainOwn, pass.name, layout, level, capture) > 0) r.render(mirrored ? left.mirror : left.rain, c);");
    expect(pipeline).toContain("if (part === 'water' && rainHere) r.render(pass.name === 'stamp' ? sRing : sCrown, c);");
    expect(pipeline).toContain("if (left && part === 'water' && rainHere && pass.name !== 'stamp' && pass.name !== 'mirror') r.render(left.crown, c);"); // restated by the water, Dec 11, 2026 (rainbow-bar c7016159: the crowns stay out of the mirror's pass); it stood without "&& pass.name !== 'mirror'"
    expect(pipeline).toContain('hand.sinceS < 0 || hand.sinceS >= hold'); // restated Dec 13, 2026 (D1184); it stood 'if (sinceS < 0 || sinceS > hold) drop();'
  });
});
