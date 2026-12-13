// The blown fall (the lead's row of Dec 12, 2026, 3:08 PM MT; kit/spec/MOTION.md 3.20, "rain shafts", beside the approved
// picture Showcase Hurricane): in a wind strong enough to tear a drop to spray the marks give light up to the haze. By the
// frame's own wind alone, so no rainy kind but the hurricane moves; the cap inside the hour ring is the lean's, not this.
import { readFileSync } from 'node:fs';
import * as THREE from 'three';
import { describe, expect, it } from 'vitest';
import type { WorldObject } from '../src/core/frame';
import { RAIN } from '../src/world/weather/settings';
import { rainBlown, rainUniforms, updateRainUniforms } from '../src/world/weather/setup';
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

  it('falls whole across the loop\'s end: the row of the noise a thread reads at the loop\'s last instant is its first, a whole number of the noise\'s lengths on', () => {
    // The noise the veil is handed repeats up its second axis, the one the fall runs along.
    const noise = buildNoise(1, 8);
    expect(noise.wrapS).toBe(THREE.RepeatWrapping); expect(noise.wrapT).toBe(THREE.RepeatWrapping); expect(noise.wrapR).toBe(THREE.RepeatWrapping);
    expect(VEIL_FRAG).toMatch(/texture\(uNoise, vec3\([^;]*, mid\.y \* uVeilStreak\.z \+ uLoop \* uVeilStreak\.w, [0-9.]+\)\)\.r;/);
    for (const objects of [[fall], [fall, ring]]) {
      const u = own(); updateRainUniforms(u, { ...airOf('hurricane'), objects });
      const row = (loop: number, y: number) => y * u.uVeilStreak.value.z + loop * u.uVeilStreak.value.w;
      for (const y of [0, 0.07, 0.19]) { const on = row(1, y) - row(0, y); expect(on).toBeCloseTo(RAIN.blown.streak.falls, 9); expect(Number.isInteger(Math.round(on * 1e9) / 1e9)).toBe(true); }
    }
  });
});
