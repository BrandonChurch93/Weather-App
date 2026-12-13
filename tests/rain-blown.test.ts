// The blown fall (the lead's row of Dec 12, 2026, 3:08 PM MT; kit/spec/MOTION.md 3.20, "rain shafts", beside the approved
// picture Showcase Hurricane): in a wind strong enough to tear a drop to spray the marks give light up to the haze. By the
// frame's own wind alone, so no rainy kind but the hurricane moves; the cap inside the hour ring is the lean's, not this.
import { readFileSync } from 'node:fs';
import * as THREE from 'three';
import { describe, expect, it } from 'vitest';
import type { WorldObject } from '../src/core/frame';
import { RAIN } from '../src/world/weather/settings';
import { leanTan, rainLean } from '../src/world/weather/lean';
import { blownLeanMph, rainBlown, rainUniforms, updateRainUniforms } from '../src/world/weather/setup';
import { MOTION } from '../src/world/shared/motion';
import { VEIL_FRAG } from '../src/world/weather/shaders';
import { buildNoise } from '../src/world/shared/noise';

interface KindAir { windFromDeg: number | null; windMph: number | null; rateMmH: number | null; headingDeg: number | null }
const kinds = (JSON.parse(readFileSync('config/showcase.json', 'utf8')) as { kinds: Record<string, KindAir> }).kinds;
/** The kinds a rain falls in: a rate over 0. */
const rainy = Object.keys(kinds).filter((name) => (kinds[name]!.rateMmH ?? 0) > 0);
const object = (part: string, position: readonly [number, number, number], box: readonly [number, number, number]): WorldObject =>
  ({ id: `world.${part}`, part, unit: 'm', at: { position, rotation: [0, 0, 0], scale: 1 }, box, values: {} }) as unknown as WorldObject;
const fall = object('rain', [0, 0.115, 0], [0.3, 0.23, 0.2]), ring = object(RAIN.funnel.ringed.part, [0, 0.2, 0], [0.5, 0.5, 0.01]);
const own = (level?: 'high' | 'medium' | 'low') => rainUniforms({ shutterS: 1 / 60, minDrawPx: 2, focalPx: 1000, ...(level ? { level } : {}) });
const airOf = (name: string, windMph?: number) => { const k = kinds[name]!; return { visibilityM: 9000, windFromDeg: k.windFromDeg, windMph: windMph ?? k.windMph, headingDeg: k.headingDeg }; };
/** What a frame hands the rain: [the marks' share of their light, the veil's thickness a metre, the veil's most]. */
const read = (name: string, objects: WorldObject[], windMph?: number, level?: 'high' | 'medium' | 'low'): [number, number, number] => {
  const u = own(level); updateRainUniforms(u, { ...airOf(name, windMph), objects }); return [u.uLand.value, u.uVeil.value.x, u.uVeil.value.w];
};

describe('the blown fall', () => {
  it('is named settings: a share of the wind from 0 to 1, a mark\'s light under 1, a thicker veil under a whole one', () => {
    const { fromMph, fullMph, mark, veil, most } = RAIN.blown;
    expect(fromMph).toBeLessThan(fullMph);
    expect(mark).toBeGreaterThan(0); expect(mark).toBeLessThan(1);
    expect(veil).toBeGreaterThan(1);
    expect(most).toBeGreaterThan(RAIN.veil.most); expect(most).toBeLessThan(1);
    expect(rainBlown(null)).toBe(0); expect(rainBlown(undefined)).toBe(0); expect(rainBlown(0)).toBe(0);
    expect(rainBlown(fromMph)).toBe(0); expect(rainBlown(fullMph)).toBe(1); expect(rainBlown(fullMph * 3)).toBe(1);
    expect(rainBlown((fromMph + fullMph) / 2)).toBeCloseTo(0.5, 12);
  });

  it('moves no rainy kind but the hurricane, which is blown whole', () => {
    expect(rainy).toContain('hurricane'); expect(rainy.length).toBeGreaterThan(4);
    for (const name of rainy) expect(rainBlown(kinds[name]!.windMph), name).toBe(name === 'hurricane' ? 1 : 0);
    // A kind that is not blown hands the rain what it handed it at a wind of the same lean and no more: the marks whole.
    for (const name of rainy) if (name !== 'hurricane') expect(read(name, [fall])[0], name).toBe(1);
  });

  it('under the hurricane a mark keeps its share of the light and the veil is thicker, to a higher most, at every level', () => {
    for (const level of [undefined, 'high', 'medium', 'low'] as const) {
      // The same frame at the wind the blown fall leans by (RAIN.blown.leanMph, D659): the same lean, nothing blown.
      const blown = read('hurricane', [fall], undefined, level), calm = read('hurricane', [fall], RAIN.blown.leanMph, level);
      expect(calm[0]).toBe(1);
      expect(blown[0]).toBeCloseTo(RAIN.blown.mark, 12);
      expect(blown[1] / calm[1]).toBeCloseTo(RAIN.blown.veil, 9);
      expect(blown[2] / calm[2]).toBeCloseTo(RAIN.blown.most / RAIN.veil.most, 9);
      expect(blown[2]).toBeLessThanOrEqual(RAIN.blown.most);
    }
  });

  it('is by the frame\'s own wind inside the hour ring too: the cap there is the lean\'s alone', () => {
    const inRing = read('hurricane', [fall, ring]);
    expect(inRing[0]).toBeCloseTo(RAIN.blown.mark, 12);
    expect(inRing[1] / read('hurricane', [fall, ring], RAIN.blown.fromMph)[1]).toBeCloseTo(RAIN.blown.veil, 9);
  });

  it('stands in threads, finer under the hour ring than where none stands, by a whole number of falls a loop', () => {
    const { share, acrossM, acrossOpenM, alongM, falls, from, to, gain, skew, layer } = RAIN.blown.streak;
    expect(share).toBeGreaterThan(0); expect(share).toBeLessThanOrEqual(1);
    expect(Number.isInteger(falls)).toBe(true); expect(falls).toBeGreaterThan(0); // whole: the noise repeats, so the loop closes
    expect(from).toBeLessThan(to); expect(gain).toBeGreaterThan(1); expect(acrossM).toBeLessThan(alongM);
    expect(skew).toBeGreaterThan(0); expect(layer).toBeGreaterThan(0); expect(layer).toBeLessThan(1);
    const streak = (name: string, objects: WorldObject[], windMph?: number) => { const u = own(); updateRainUniforms(u, { ...airOf(name, windMph), objects }); return u.uVeilStreak.value; };
    // D659: where no ring stands (Desktop) the hurricane's haze is threaded by the same share, a thread wider across.
    const openly = streak('hurricane', [fall]);
    expect(openly.x).toBeCloseTo(share, 12); expect(openly.y).toBeCloseTo(1 / acrossOpenM, 9); expect(acrossOpenM).toBeGreaterThan(acrossM);
    const ringed = streak('hurricane', [fall, ring]);
    expect(ringed.x).toBeCloseTo(share, 12); expect(ringed.y).toBeCloseTo(1 / acrossM, 9); expect(ringed.z).toBeCloseTo(1 / alongM, 9); expect(ringed.w).toBe(falls);
    expect(streak('hurricane', [fall, ring], RAIN.blown.fromMph).x).toBe(0);
    expect(streak('hurricane', [fall, ring], RAIN.blown.fromMph).y).toBe(streak('hurricane', [fall], RAIN.blown.fromMph).y); // a fall not blown hears no ring here
    for (const name of rainy) if (name !== 'hurricane') expect(streak(name, [fall, ring]).x, name).toBe(0);
    // The veil's own text reads the threads once and thins the haze by them before the cover is counted.
    expect(VEIL_FRAG).toContain('uniform vec4 uVeilStreak;');
    expect(VEIL_FRAG.indexOf('thin *= mix(1.0, smoothstep(')).toBeGreaterThan(0);
    expect(VEIL_FRAG.indexOf('thin *= mix(1.0, smoothstep(')).toBeLessThan(VEIL_FRAG.indexOf('float cover = 1.0 - exp('));
    expect(VEIL_FRAG.match(/cameraPosition/g)).toHaveLength(1);
  });

  it('breaks each thread into uneven strands by a second, finer read of the same noise, so the fall is no row of even bars (the fault row from 538)', () => {
    const { share, fine } = RAIN.blown.streak;
    expect(fine.times).toBeGreaterThan(2); expect(Number.isInteger(fine.times)).toBe(false); // not a whole number of the first: the two never line up
    expect(fine.share).toBeGreaterThan(0); expect(fine.share).toBeLessThanOrEqual(1); expect(fine.from).toBeLessThan(fine.to); expect(fine.gain).toBeGreaterThan(1);
    expect(fine.layer).not.toBe(RAIN.blown.streak.layer); expect(share).toBeLessThan(0.85); // the threads give some of their share back, so the strands are not harder than the bars were
    // One helper reads the threads, and the veil calls it twice: no second copy of the read's text.
    expect(VEIL_FRAG.match(/texture\(uNoise, vec3\(\(mid\.x - uVeilLean\.x/g)).toHaveLength(1);
    expect(VEIL_FRAG.match(/veilThread\(mid, /g)).toHaveLength(2);
    expect(VEIL_FRAG).toContain(`veilThread(mid, uVeilStreak.y * ${String(fine.times)}`);
    // The finer read rides inside the threads' own share: a fall not blown (uVeilStreak.x 0) is thinned by neither.
    expect(VEIL_FRAG).toMatch(/thin \*= mix\(1\.0, smoothstep\([^;]*\* fine, uVeilStreak\.x\);/);
  });

  it('falls whole across the loop\'s end: the row of the noise a thread reads at the loop\'s last instant is its first, a whole number of the noise\'s lengths on', () => {
    // The noise the veil is handed repeats up its second axis, the one the fall runs along.
    const noise = buildNoise(1, 8);
    expect(noise.wrapS).toBe(THREE.RepeatWrapping); expect(noise.wrapT).toBe(THREE.RepeatWrapping); expect(noise.wrapR).toBe(THREE.RepeatWrapping);
    expect(VEIL_FRAG).toMatch(/texture\(uNoise, vec3\([^;]*, mid\.y \* uVeilStreak\.z \+ uLoop \* uVeilStreak\.w, layer\)\)\.r;/); // the slice is the helper's word now: both reads share the row
    for (const objects of [[fall], [fall, ring]]) {
      const u = own(); updateRainUniforms(u, { ...airOf('hurricane'), objects });
      const row = (loop: number, y: number) => y * u.uVeilStreak.value.z + loop * u.uVeilStreak.value.w;
      for (const y of [0, 0.07, 0.19]) { const on = row(1, y) - row(0, y); expect(on).toBeCloseTo(RAIN.blown.streak.falls, 9); expect(Number.isInteger(Math.round(on * 1e9) / 1e9)).toBe(true); }
    }
  });

  it('rights itself evenly from the blowing\'s start to a whole blow where no ring stands: the seen tangent at 45, 55, 65 and 74 mph (D764)', () => {
    const storm = airOf('hurricane'), { fromMph, fullMph, leanMph, leanSteps } = RAIN.blown;
    expect(Number.isInteger(leanSteps)).toBe(true); expect(leanSteps).toBeGreaterThanOrEqual(16);
    const seen = (windMph: number) => { const u = own(); updateRainUniforms(u, { ...storm, windMph, objects: [fall] }); return { tan: u.uVeilLean.value.x, side: u.uLeanK.value.x, fallM: u.uVeilLean.value.y }; };
    const law = (windMph: number) => Math.abs(leanTan(RAIN.veil.leanMm, seen(windMph).fallM, rainLean({ ...storm, windMph }), MOTION.g));
    const tans = [45, 55, 65, 74].map((windMph) => Math.abs(seen(windMph).tan));
    // Each lies by its blown share between the law's own at that wind and the law's at the cap.
    [45, 55, 65, 74].forEach((windMph, at) => { const b = rainBlown(windMph); expect(tans[at]!, `${windMph} mph`).toBeCloseTo(law(windMph) + b * (law(leanMph) - law(windMph)), 4); });
    expect(tans[3]!).toBeCloseTo(law(leanMph), 12); // blown whole: the cap, to the last figure
    expect(tans[0]!).toBeGreaterThan(tans[1]!); expect(tans[1]!).toBeGreaterThan(tans[2]!); expect(tans[2]!).toBeGreaterThan(tans[3]!);
    // Evenly: the law stands at its most at all three winds, so equal steps of wind are equal steps of the tangent.
    expect(law(45)).toBeCloseTo(law(65), 9);
    expect(tans[0]! - tans[1]!).toBeCloseTo(tans[1]! - tans[2]!, 3);
    // By the wind read alone the fall still stood at the law's most at 55 mph (the lab of Dec 12, 2026, 7:58 PM MT).
    expect(tans[1]!).toBeLessThan(law(55) * 0.75);
    // The side is the wind's at every one, and the law is read, not changed: not blown, the frame's own wind; blown whole, the cap's.
    for (const windMph of [45, 55, 65, 74]) { expect(seen(windMph).side).toBe(rainLean(storm)[0]); expect(Math.sign(seen(windMph).tan)).toBe(Math.sign(seen(windMph).side)); }
    expect(blownLeanMph({ ...storm, windMph: fromMph }, 0, 0.3)).toBe(fromMph);
    expect(blownLeanMph({ ...storm, windMph: fullMph }, 1, 0.3)).toBe(leanMph);
    const between = blownLeanMph({ ...storm, windMph: 55 }, rainBlown(55), 0.3); expect(between).toBeGreaterThan(leanMph); expect(between).toBeLessThan(55);
    // Inside the hour ring nothing moves: the ring's own cap at every wind.
    for (const windMph of [45, 55, 65, 74]) { const u = own(); updateRainUniforms(u, { ...storm, windMph, objects: [fall, ring] }); expect(u.uLeanK.value.y).toBe(rainLean({ ...storm, windMph: RAIN.ringedMostMph })[1]); }
  });

  it('follows a wind that changes from frame to frame with no jump and no memory: one holder walked up and down the winds (D789)', () => {
    const storm = airOf('hurricane'), { fromMph, fullMph } = RAIN.blown, stepMph = 0.25, u = own();
    const at = (windMph: number) => { updateRainUniforms(u, { ...storm, windMph, objects: [fall] }); return Math.abs(u.uVeilLean.value.x); };
    const winds = Array.from({ length: Math.round((fullMph + 16 - (fromMph - 10)) / stepMph) + 1 }, (_, i) => fromMph - 10 + i * stepMph);
    const up = winds.map(at), down = [...winds].reverse().map(at).reverse();
    // No memory: the same wind gives the same lean whichever way the wind came to it, to the last figure.
    winds.forEach((windMph, i) => expect(down[i]!, `${windMph} mph`).toBe(up[i]!));
    // No jump: between the blowing's start and a whole blow no step of the wind moves the lean by more than half as much again as the even step.
    const first = winds.indexOf(fromMph), last = winds.indexOf(fullMph), even = (up[first]! - up[last]!) / (last - first);
    expect(first).toBeGreaterThan(0); expect(last).toBeGreaterThan(first); expect(even).toBeGreaterThan(0);
    for (let i = first; i < last; i += 1) { const step = up[i]! - up[i + 1]!; expect(step, `${winds[i]} mph`).toBeGreaterThan(0); expect(step, `${winds[i]} mph`).toBeLessThan(even * 1.5); }
    // Nor across either end: the step into the blowing and the step out of it are no larger. (Under the start the lean is the law's own, unchanged.)
    for (const i of [first - 1, last]) expect(Math.abs(up[i + 1]! - up[i]!), `${winds[i]} mph`).toBeLessThan(even * 1.5);
    // Past a whole blow the lean stands still.
    for (let i = last; i + 1 < winds.length; i += 1) expect(up[i + 1]!).toBe(up[last]!);
  });
});
