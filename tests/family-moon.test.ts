// TODAY's plate at night (fault 87): the row asks I06 and the family draws the Moon page's title crescent there as the
// named stand-in `today-night-moon` (src/world/family/crescent.ts), made by the small icons' builder's `crescentMake`.
import { describe, expect, it } from 'vitest';
import { NIGHT_MOON, STAND_IN_TODAY_NIGHT_MOON, nightMoon } from '../src/world/family/crescent';
import { crescentMake } from '../src/world/small/moon';
import { BUILT_CODES, PLATE_CODES, GRADE, MOON, PLATE, STARS } from '../src/world/family/settings';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { readJson, ROOT } from './helpers';
import { moonRule } from '../src/data/codes';
import { beadBody, makeOf, moonShare } from '../src/world/family';
import { exposureOf } from '../src/world/sky/air';
import { GLASS } from '../src/world/glass/settings';
import { ALL_CODES, BEAD, CODE_COUNT, STAND_IN_UNBUILT_CODE_BEAD } from '../src/world/family/bead';

describe('the family: the stand-in moon on TODAY\'s plate at night', () => {
  it('flags itself, answers to the four moons of the moon rule and is listed as a stand-in by its own file', () => {
    expect(STAND_IN_TODAY_NIGHT_MOON).toBe(true);
    // The four moons of `moonRule` (src/data/codes.ts): the crescent, the half, the gibbous and the full.
    expect([...NIGHT_MOON.codes]).toEqual(['I06', 'I37', 'I38', 'I39']);
    for (const code of NIGHT_MOON.codes) expect((BUILT_CODES as readonly string[]).includes(code)).toBe(false);
    for (const moon of [null, { altitudeDeg: 30, litPercent: 20 }, { altitudeDeg: 30, litPercent: 50 }, { altitudeDeg: 30, litPercent: 80 }, { altitudeDeg: 30, litPercent: 99 }]) {
      // I06 is the family's own make now (tests/family-crescent.test.ts); the stand-in still answers the half, the gibbous and the full.
      const icon = moonRule(moon as Parameters<typeof moonRule>[0]).icon;
      expect(makeOf(icon)).toBe(MOON.codes.includes(icon) ? 'moon' : 'today-night-moon');
    }
    const rows = readJson<{ parts: { name: string; state: string; file: string }[] }>('parts/PARTS.json').parts.filter((part) => part.file === 'src/world/family/crescent.ts');
    expect(rows.map((row) => [row.name, row.state])).toEqual([['today-night-moon', 'stand-in']]);
  });
  it('is the small icons\' crescent, made the same every time, with one light of its own inside the glass', () => {
    for (const scale of ['medium', 'small'] as const) {
      const a = nightMoon(0.1, scale), b = nightMoon(0.1, scale), theirs = crescentMake(0.1 * NIGHT_MOON.spanShare, scale);
      expect(a.mesh.positions.length).toBeGreaterThan(0);
      expect(Array.from(a.mesh.positions)).toEqual(Array.from(b.mesh.positions));
      expect(Array.from(a.mesh.positions)).toEqual(Array.from(theirs.mesh.positions));
      expect(Array.from(a.mesh.indices)).toEqual(Array.from(theirs.mesh.indices));
      expect(a.dress).toEqual(b.dress);
      // D91 as ruled Dec 6, 2026, 1:31 AM MT: a moon is a light, as the sun is. Its light is the glass's own `inner` light in the moon's colour: no fire, no lamp.
      expect(a.dress.inner).toEqual({ own: NIGHT_MOON.light.rgb });
      expect(a.dress.fire).toBeUndefined();
      const lights = a.lights!(1), again = b.lights!(1);
      expect(lights).toEqual(again);
      expect(lights).toHaveLength(NIGHT_MOON.light.bands);
      expect(lights.length).toBeLessThanOrEqual(GLASS.innerMost);
      // Every band lies inside the crescent: its middle on the body's arc, within the mesh's own box, and no wider than the body there.
      let left = Infinity, right = -Infinity, low = Infinity, high = -Infinity, far = 0;
      for (let v = 0; v < a.mesh.positions.length; v += 3) { const x = a.mesh.positions[v], y = a.mesh.positions[v + 1]; left = Math.min(left, x); right = Math.max(right, x); low = Math.min(low, y); high = Math.max(high, y); far = Math.max(far, Math.hypot(x, y)); }
      for (const light of lights) {
        expect(light.at[0]).toBeGreaterThan(left); expect(light.at[0]).toBeLessThan(right);
        expect(light.at[1]).toBeGreaterThan(low); expect(light.at[1]).toBeLessThan(high);
        expect(light.at[2]).toBe(0);
        expect(light.radiusM).toBeGreaterThan(0); expect(light.radiusM).toBeLessThan(far * 0.25);
        expect(light.amount).toBeGreaterThan(0); expect(light.amount).toBeLessThanOrEqual(NIGHT_MOON.light.amount);
        expect(light.along).toBeDefined();
      }
      // The brightest band is at the crescent's middle, the faintest at the horns.
      expect(lights[0].amount).toBeLessThan(lights[Math.floor(lights.length / 2)].amount);
      expect(a.lights!(0.5).map((light) => light.amount)).toEqual(lights.map((light) => light.amount * 0.5));
      expect(a.dress.grade).toBe(GRADE[scale]);
      // The title's rim of vapour is carried or not by the stand-in's own setting (light() gives it nothing at night and it covered the body near black).
      expect(a.dress.milk).toEqual(NIGHT_MOON.vapour ? theirs.dress.milk : undefined);
      expect(theirs.dress.milk).toBeDefined();
      expect(a.dress.rim).toBe(NIGHT_MOON.rim);
      expect(a.at).toEqual([(theirs.at[0] + NIGHT_MOON.at[0]) * 0.1, (theirs.at[1] + NIGHT_MOON.at[1]) * 0.1, (theirs.at[2] + NIGHT_MOON.at[2]) * 0.1]);
    }
  });
  it('holds its light to what it was fit at on the screen, whatever the hour', () => {
    const fit = exposureOf(NIGHT_MOON.light.fitSunDeg);
    expect(moonShare(NIGHT_MOON.light.fitSunDeg)).toBe(1);
    expect(moonShare(undefined)).toBe(1);
    for (let deg = -90; deg <= 90; deg += 1.5) {
      const share = moonShare(deg);
      expect(share).toBeGreaterThan(0);
      expect(share).toBeLessThanOrEqual(NIGHT_MOON.light.most);
      // Light times exposure never passes the fit's: the night row's burn stays where it was fit.
      expect(share * exposureOf(deg)).toBeLessThanOrEqual(fit + 1e-9);
    }
    // The light is a pale white, not a colour: its three shares within a fifth of each other, and under 1 after the night's exposure only by the tone curve, which is the picture's.
    const [r, g, b] = NIGHT_MOON.light.rgb;
    expect(Math.min(r, g, b) / Math.max(r, g, b)).toBeGreaterThan(0.8);
  });
  it('is smaller than the icon\'s span, so it stands clear of the plate\'s top', () => {
    const made = nightMoon(0.1, 'medium');
    let low = Infinity, high = -Infinity;
    for (let i = 1; i < made.mesh.positions.length; i += 3) { low = Math.min(low, made.mesh.positions[i]); high = Math.max(high, made.mesh.positions[i]); }
    expect(high - low).toBeLessThan(0.1);
    expect(made.at[1] + low).toBeGreaterThan(-0.05);
  });
});

describe('the family: a plate is never empty', () => {
  it('every code of the 39 draws something: the built make or a named stand-in', () => {
    expect(STAND_IN_UNBUILT_CODE_BEAD).toBe(true);
    // Fault 92: the kit's codes are 39, I01 to I39 (kit/00-README.md, kit/06-ASSETS.md), not 29.
    expect(CODE_COUNT).toBe(39);
    expect(ALL_CODES).toHaveLength(CODE_COUNT);
    expect(ALL_CODES[0]).toBe('I01');
    expect(ALL_CODES[CODE_COUNT - 1]).toBe('I39');
    expect(readFileSync(join(ROOT, 'kit/00-README.md'), 'utf8')).toMatch(/I01\b[^\n]*\bI39\b/);
    const makes = ALL_CODES.map((code) => makeOf(code));
    expect(ALL_CODES.filter((code) => makeOf(code) === null)).toEqual([]);
    expect(makes.filter((make) => make === 'built')).toHaveLength(BUILT_CODES.length + PLATE_CODES.length);
    expect(makes.filter((make) => make === 'moon')).toHaveLength(MOON.codes.length);
    expect(makes.filter((make) => make === 'today-night-moon')).toHaveLength(NIGHT_MOON.codes.length - MOON.codes.length);
    expect(makes.filter((make) => make === 'stars')).toHaveLength(STARS.codes.length);
    expect(makes.filter((make) => make === 'unbuilt-code-bead')).toHaveLength(CODE_COUNT - BUILT_CODES.length - PLATE_CODES.length - NIGHT_MOON.codes.length - STARS.codes.length);
    expect(makeOf('none')).toBeNull();
    // And every icon code the data's own rules name draws something, whatever the count says.
    const named = new Set<string>();
    for (const file of ['src/data/codes.ts', 'src/data/values.ts']) for (const hit of readFileSync(join(ROOT, file), 'utf8').matchAll(/'(I\d\d)'/g)) named.add(hit[1]);
    expect(named.size).toBeGreaterThan(20);
    expect([...named].filter((code) => makeOf(code) === null)).toEqual([]);
    const rows = readJson<{ parts: { name: string; state: string; file: string }[] }>('parts/PARTS.json').parts.filter((part) => part.file === 'src/world/family/bead.ts');
    expect(rows.map((row) => [row.name, row.state])).toEqual([['unbuilt-code-bead', 'stand-in']]);
  });
  it('the bead is a closed clear body of the family\'s small glass with no light of its own', () => {
    for (const scale of ['medium', 'small'] as const) {
      const bead = beadBody(0.1, scale);
      expect(bead.mesh.indices.length).toBeGreaterThan(0);
      let wide = 0;
      for (let i = 0; i < bead.mesh.positions.length; i += 3) wide = Math.max(wide, Math.abs(bead.mesh.positions[i]));
      expect(wide).toBeCloseTo(0.1 * BEAD.radiusShare, 6);
      expect(bead.dress.body).toBe('solid');
      expect(bead.dress.grade).toBe(GRADE[scale]);
      expect(bead.dress.inner).toBeUndefined();
      expect(bead.dress.fire).toBeUndefined();
      expect(bead.dress.milk).toBeUndefined();
    }
  });
});

describe('the family: the plate\'s wall never draws under zero', () => {
  it('the blend toward the edge\'s light is 1 at most at the wall\'s foot (past 1 it ran beyond that light and the wall went black at night)', () => {
    expect(PLATE.edgeLight * PLATE.edgeFootShare).toBeLessThanOrEqual(1);
    expect(PLATE.edgeLight).toBeLessThanOrEqual(1);
  });
});
