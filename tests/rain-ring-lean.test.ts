// The rain's lean inside the hour ring (the lead's ruling of Dec 12, 2026, 3:08 PM MT; kit/spec/MOTION.md 3.20 beside the
// approved picture Showcase Hurricane): where the hour ring stands in the frame (iPad and iPhone) the lean reads no more
// wind than RAIN.ringedMostMph, so the fall stays in the ring's disc. Every rainy kind but the hurricane leans there as the
// law has it whole; with no ring in the frame (Desktop) every kind that is not blown does, and the hurricane's fall, blown
// whole, is held at RAIN.blown.leanMph (D659, the lead's ruling of Dec 12, 2026, 6:16 PM MT).
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import type { WorldObject } from '../src/core/frame';
import { leanTan, rainLean } from '../src/world/weather/lean';
import { RAIN } from '../src/world/weather/settings';
import { rainUniforms, updateRainUniforms } from '../src/world/weather/setup';
import { MOTION } from '../src/world/shared/motion';

interface KindAir { windFromDeg: number | null; windMph: number | null; rateMmH: number | null; headingDeg: number | null }
const kinds = (JSON.parse(readFileSync('config/showcase.json', 'utf8')) as { kinds: Record<string, KindAir> }).kinds;
/** The kinds a rain falls in: a rate over 0. */
const rainy = Object.keys(kinds).filter((name) => (kinds[name]!.rateMmH ?? 0) > 0);
const object = (part: string, position: readonly [number, number, number], box: readonly [number, number, number]): WorldObject =>
  ({ id: `world.${part}`, part, unit: 'm', at: { position, rotation: [0, 0, 0], scale: 1 }, box, values: {} }) as unknown as WorldObject;
const fall = object('rain', [0, 0.115, 0], [0.3, 0.23, 0.2]), ring = object(RAIN.funnel.ringed.part, [0, 0.2, 0], [0.5, 0.5, 0.01]);
const own = () => rainUniforms({ shutterS: 1 / 60, minDrawPx: 2, focalPx: 1000 });
const airOf = (name: string) => { const k = kinds[name]!; return { visibilityM: 9000, windFromDeg: k.windFromDeg, windMph: k.windMph, headingDeg: k.headingDeg }; };
/** What a frame of the kind hands the rain: [the side's share, the wind the law reads in m/s, the veil's tangent]. */
const read = (name: string, objects: WorldObject[]): [number, number, number] => { const u = own(); updateRainUniforms(u, { ...airOf(name), objects }); return [u.uLeanK.value.x, u.uLeanK.value.y, u.uVeilLean.value.x]; };

describe('the rain\'s lean inside the hour ring', () => {
  it('is a named setting, the wind of the rainy kinds that are not the hurricane', () => {
    expect(RAIN.ringedMostMph).toBe(9);
    expect(RAIN.funnel.ringed.part).toBe('hour-ring');
    expect(rainy).toContain('hurricane'); expect(rainy.length).toBeGreaterThan(4);
    for (const name of rainy) if (name !== 'hurricane') expect(kinds[name]!.windMph!).toBeLessThanOrEqual(RAIN.ringedMostMph);
    expect(kinds.hurricane!.windMph!).toBeGreaterThan(RAIN.ringedMostMph);
  });

  it('leaves every rainy kind\'s lean as the law has it whole inside the ring, but the hurricane\'s', () => {
    const changed: string[] = [];
    for (const name of rainy) {
      const whole = rainLean(airOf(name)), inRing = read(name, [fall, ring]);
      if (inRing[0] !== whole[0] || inRing[1] !== whole[1]) changed.push(name);
      else expect(inRing).toEqual(read(name, [fall])); // the veil too
    }
    expect(changed).toEqual(['hurricane']);
  });

  it('holds the hurricane\'s lean inside the ring at the cap\'s wind, on the wind\'s own side, the veil with it', () => {
    const air = airOf('hurricane'), whole = rainLean(air), capped = rainLean({ ...air, windMph: RAIN.ringedMostMph }), inRing = read('hurricane', [fall, ring]);
    expect(inRing[0]).toBe(whole[0]); // the side is the wind's
    expect(inRing[1]).toBe(capped[1]);
    expect(inRing[1]).toBeLessThan(whole[1] / 5);
    const u = own(); updateRainUniforms(u, { ...air, objects: [fall, ring] });
    expect(inRing[2]).toBe(leanTan(RAIN.veil.leanMm, u.uVeilLean.value.y, capped, MOTION.g));
    expect(inRing[2]).toBe(read('hurricane', [fall])[2]); // D659: with no ring the blown fall is held at RAIN.blown.leanMph, the same wind
    expect(RAIN.blown.leanMph).toBe(RAIN.ringedMostMph);
  });

  it('keeps the law whole with no ring in the frame for every rainy kind that is not blown, and holds the hurricane\'s blown fall at its own cap', () => {
    for (const name of rainy) if (name !== 'hurricane') { const whole = rainLean(airOf(name)), open = read(name, [fall]); expect([open[0], open[1]]).toEqual(whole); }
    const storm = airOf('hurricane'), open = read('hurricane', [fall]);
    expect(open[0]).toBe(rainLean(storm)[0]); // the side is the wind's
    expect(open[1]).toBe(rainLean({ ...storm, windMph: RAIN.blown.leanMph })[1]);
    // Under the blowing's start the law is whole; between it and a whole blow the wind read falls from the frame's to the cap's.
    const at = (windMph: number) => { const u = own(); updateRainUniforms(u, { ...storm, windMph, objects: [fall] }); return u.uLeanK.value.y; };
    expect(at(RAIN.blown.fromMph)).toBe(rainLean({ ...storm, windMph: RAIN.blown.fromMph })[1]);
    expect(at(RAIN.blown.fullMph)).toBeCloseTo(rainLean({ ...storm, windMph: RAIN.blown.leanMph })[1], 12);
    const mid = at((RAIN.blown.fromMph + RAIN.blown.fullMph) / 2); expect(mid).toBeLessThan(at(RAIN.blown.fromMph)); expect(mid).toBeGreaterThan(at(RAIN.blown.fullMph));
  });
});
