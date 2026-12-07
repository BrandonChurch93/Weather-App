// The ice crystals on the northern lights' crescent (src/world/small/ice.ts; kit/spec/MOTION.md 3.25). On numbers:
// the drawer is registered and the row says built; the crystals are the same for the same seed, stand on the
// crescent's own body before its middle plane, are one closed mesh inside the sculpture's budget; the sparkle is a
// formula of the loop, never more lights than the glass holds, half as often with the reduced-motion word; the
// runtime's `twinkle` lights one crystal more.
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { openEdges } from '../src/world/family/geometry';
import { GLASS } from '../src/world/glass/settings';
import { builtParts } from '../src/world';
import { crystalsOf, driftPlaces, iceDress, iceLights, iceMesh } from '../src/world/small/ice';
import { ICE, NIGHT_BODIES } from '../src/world/small/settings';
import { readJson } from './helpers';

/** kit/03-METHOD.md part 15: the showcase sculpture's budget (Large). */
const LARGE = { triangles: 120_000 };
const SPAN = 0.37, SEED = 20261206;
const rows = readJson<{ parts: { name: string; unit: string; state: string; file: string; says: string }[] }>('parts/PARTS.json').parts;

describe('the small things: the ice crystals on the northern lights\' crescent', () => {
  it('the part has a drawer and a row that says built by this file, with what it lacks', () => {
    expect(builtParts()).toContain(ICE.part);
    const row = rows.find((one) => one.name === ICE.part)!;
    expect(row.unit).toBe('northern_lights');
    expect(row.state).toBe('built');
    expect(row.file).toBe('src/world/small/ice.ts');
    expect(row.says).toMatch(/lacks/i);
    expect(Object.keys(NIGHT_BODIES)).toContain(ICE.on);
  });
  it('the file reads no clock and no chance', () => {
    expect(readFileSync(join(__dirname, '../src/world/small/ice.ts'), 'utf8')).not.toMatch(/Math\.random|Date\.now|performance\.now/);
    const dress = iceDress();
    expect(dress.body).toBe('solid');
    expect(dress.grade).toBe('full');
    expect(dress.fire).toBeUndefined();
  });
  it('the crystals are the same for the same seed, and others for another', () => {
    const a = crystalsOf(SPAN, SEED), b = crystalsOf(SPAN, SEED), c = crystalsOf(SPAN, SEED + 1);
    expect(a.length).toBe(ICE.count);
    expect(a).toEqual(b);
    expect(c).not.toEqual(a);
  });
  it('every crystal stands on the crescent: inside its outer disc, outside its inner one, before its middle plane, in the lower part', () => {
    const body = NIGHT_BODIES[ICE.on];
    if (body.form !== 'crescent' || !body.shape.lune) throw new Error('the crescent is two discs\'');
    const lune = body.shape.lune, tilt = (body.shape.tiltDeg * Math.PI) / 180, inner = [lune.offset * Math.cos(tilt), lune.offset * Math.sin(tilt)];
    for (const one of crystalsOf(SPAN, SEED)) {
      const x = one.at[0] / SPAN, y = one.at[1] / SPAN;
      expect(Math.hypot(x, y)).toBeLessThan(lune.outer);
      expect(Math.hypot(x - inner[0], y - inner[1])).toBeGreaterThan(lune.inner);
      expect(one.at[2]).toBeGreaterThan(0);
      expect(one.sizeM / SPAN).toBeGreaterThanOrEqual(Math.min(ICE.size[0] * ICE.least, ICE.drift.size[0]) - 1e-12);
      expect(one.sizeM / SPAN).toBeLessThanOrEqual(ICE.size[1] + 1e-12);
    }
    // Thickest low: more than half of them stand under the crescent's own middle.
    const low = crystalsOf(SPAN, SEED).filter((one) => one.at[1] < 0).length;
    expect(low).toBeGreaterThan(ICE.count / 2);
  });
  it('the frost is gathered, not strewn: the two banks on the outer rim each hold more crystals near them than an even spread would, and their grains are finer than the loose ones', () => {
    const crystals = crystalsOf(SPAN, SEED), places = driftPlaces();
    expect(places.length).toBe(ICE.drifts.length);
    expect(ICE.drift.share).toBeGreaterThan(0.5);
    expect(ICE.drift.size[1]).toBeLessThan(ICE.size[1]);
    const near = (at: readonly [number, number], reach: number): number => crystals.filter((one) => Math.hypot(one.at[0] / SPAN - at[0], one.at[1] / SPAN - at[1]) < reach).length;
    // A round a twentieth of the span in reach is under a hundredth of the span's square: an even spread over the body's lower part would stand a few in it.
    const banks = [...ICE.drifts].map((drift, n) => ({ drift, n })).sort((a, b) => b.drift.weight - a.drift.weight).slice(0, 2);
    for (const { n } of banks) expect(near(places[n], 0.05), `drift ${n}`).toBeGreaterThan(ICE.count / 10);
    // The same for another seed: the banks are the table's, not the seed's.
    const other = crystalsOf(SPAN, SEED + 7);
    for (const { n } of banks) expect(other.filter((one) => Math.hypot(one.at[0] / SPAN - places[n][0], one.at[1] / SPAN - places[n][1]) < 0.05).length, `drift ${n}`).toBeGreaterThan(ICE.count / 10);
  });
  it('they are one closed mesh inside the sculpture\'s budget', () => {
    const mesh = iceMesh(crystalsOf(SPAN, SEED));
    expect(openEdges(mesh)).toBe(0);
    expect(mesh.indices.length / 3).toBe(ICE.count * ICE.shape.points * 4);
    expect(mesh.indices.length / 3).toBeLessThanOrEqual(LARGE.triangles);
  });
  it('the sparkle is a formula of the loop: the same at the same instant and one loop later, never more lights than the glass holds', () => {
    const crystals = crystalsOf(SPAN, SEED);
    expect(ICE.sparkle.lights + ICE.twinkle.most).toBeLessThanOrEqual(GLASS.innerMost);
    let lit = 0, most = 0;
    for (let k = 0; k < 200; k++) {
      const now = iceLights(crystals, k / 200, false);
      expect(now).toEqual(iceLights(crystals, k / 200, false));
      expect(now.length).toBeLessThanOrEqual(ICE.sparkle.lights);
      for (const light of now) { expect(light.amount).toBeGreaterThan(0); expect(light.amount).toBeLessThanOrEqual(ICE.sparkle.amount + 1e-9); most = Math.max(most, light.amount); }
      lit += now.length;
    }
    expect(lit).toBeGreaterThan(0);
    expect(most).toBeGreaterThan(ICE.sparkle.amount * 0.9);
    const a = iceLights(crystals, 0.3, false), b = iceLights(crystals, 1.3, false);
    expect(b.length).toBe(a.length);
    a.forEach((light, n) => expect(b[n].amount).toBeCloseTo(light.amount, 9));
  });
  it('with the reduced-motion word each crystal rises half as often', () => {
    const crystals = crystalsOf(SPAN, SEED);
    const rises = (reduced: boolean): number => { let n = 0, was = false; for (let k = 0; k < 4000; k++) { const on = iceLights(crystals.slice(0, 1), k / 4000, reduced).length > 0; if (on && !was) n++; was = on; } return n; };
    expect(rises(false)).toBe(ICE.sparkle.perLoop);
    expect(rises(true)).toBe(ICE.sparkle.perLoop / 2);
    expect(Number.isInteger(ICE.sparkle.perLoop / 2)).toBe(true);
  });
  it('a twinkle of the runtime lights one crystal more, strongest at the middle of the event, and no more than the table says at once', () => {
    const crystals = crystalsOf(SPAN, SEED), event = (share: number, startBars = 3) => ({ startBars, share, strength: 1 });
    const still = iceLights(crystals, 0.1, false).length;
    expect(iceLights(crystals, 0.1, false, [event(0.5)]).length).toBe(still + 1);
    const at = (share: number): number => iceLights(crystals, 0.1, false, [event(share)]).at(-1)!.amount;
    expect(at(0.5)).toBeCloseTo(ICE.twinkle.amount, 9);
    expect(at(0.1)).toBeLessThan(at(0.5));
    expect(at(0.9)).toBeLessThan(at(0.5));
    expect(iceLights(crystals, 0.1, false, [event(0.5, 1), event(0.5, 2), event(0.5, 3), event(0.5, 4)]).length).toBe(still + ICE.twinkle.most);
  });
});
