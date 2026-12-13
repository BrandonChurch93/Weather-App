// TODAY's plate at night (faults 87 and 92): the row asks I06, or I37, I38 or I39 when the moon is up and 35% lit or more (`moonRule`). I06 is the family's crescent
// (tests/family-crescent.test.ts); the half, the gibbous and the full moon are the family's ball moons (`MOON_BALL`), which took the place of the stand-in `today-night-moon`.
import { describe, expect, it } from 'vitest';
import { NIGHT_MOON } from '../src/world/family/crescent';
import { BUDGET, BUILT_CODES, PLATE_CODES, GRADE, MOON, MOON_BALL, PLACES, PLATE, STARS, type PlateCode } from '../src/world/family/settings';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { readJson, ROOT } from './helpers';
import { moonRule } from '../src/data/codes';
import { beadBody, dressOf, iconPieces, makeOf, moonBallPieces, moonShare, towardEye } from '../src/world/family';
import { halfBallMesh, openEdges, triangleCount, volume } from '../src/world/family/geometry';
import { exposureOf } from '../src/world/sky/air';
import { GLASS } from '../src/world/glass/settings';
import { ALL_CODES, BEAD, CODE_COUNT, STAND_IN_UNBUILT_CODE_BEAD } from '../src/world/family/bead';

const SPAN = 0.1;
const sides = (mesh: { positions: Float32Array }): [number, number] => { let low = Infinity, high = -Infinity; for (let v = 0; v < mesh.positions.length; v += 3) { low = Math.min(low, mesh.positions[v]); high = Math.max(high, mesh.positions[v]); } return [low, high]; };

describe('the family: the half, the gibbous and the full moon on TODAY\'s plate at night', () => {
  it('are the family\'s own make on a plate, answer the moon rule, and their row is built and says what it lacks', () => {
    // The four moons of `moonRule` (src/data/codes.ts): the crescent, the half, the gibbous and the full.
    expect([...NIGHT_MOON.codes]).toEqual(['I06', 'I37', 'I38', 'I39']);
    expect([...MOON_BALL.codes]).toEqual(['I37', 'I38', 'I39']);
    // None of the four is taken from the family by the small things' drawer (`BUILT_CODES`); the three ball moons are the family's on a plate (`PLATE_CODES`).
    for (const code of NIGHT_MOON.codes) expect((BUILT_CODES as readonly string[]).includes(code)).toBe(false);
    for (const code of MOON_BALL.codes) expect((PLATE_CODES as readonly string[]).includes(code)).toBe(true);
    for (const moon of [null, { altitudeDeg: 30, litPercent: 20 }, { altitudeDeg: 30, litPercent: 50 }, { altitudeDeg: 30, litPercent: 80 }, { altitudeDeg: 30, litPercent: 99 }]) {
      const icon = moonRule(moon as Parameters<typeof moonRule>[0]).icon;
      expect(makeOf(icon)).toBe(MOON.codes.includes(icon) ? 'moon' : 'built');
    }
    const parts = readJson<{ parts: { name: string; state: string; file: string; says: string }[] }>('parts/PARTS.json').parts;
    const rows = parts.filter((part) => part.name === MOON_BALL.row);
    expect(rows.map((row) => [row.name, row.state, row.file])).toEqual([['today-night-moon', 'built', 'src/world/family/index.ts']]);
    expect(rows[0].says).toMatch(/LACKS/);
    // The stand-in's file names no row any more.
    expect(parts.filter((part) => part.file === 'src/world/family/crescent.ts')).toEqual([]);
  });
  it('each is a whole clear ball and a pearl half ball on it: two closed bodies at one place, two draws, inside the budget', () => {
    for (const code of MOON_BALL.codes) for (const scale of ['medium', 'small'] as const) {
      const pieces = iconPieces(code as PlateCode, SPAN, scale, 'one'), [ball, pearl] = pieces, R = SPAN * MOON_BALL.radiusShare;
      expect(pieces.map((piece) => [piece.name, piece.place, piece.body])).toEqual([['moon-ball', 'moon', 'solid'], ['moon-pearl', 'moon', 'solid']]);
      expect(pieces.reduce((sum, piece) => sum + piece.draws, 0)).toBe(2);
      expect(pieces.reduce((sum, piece) => sum + piece.draws, 0)).toBeLessThanOrEqual(BUDGET.medium.draws);
      expect(pieces.reduce((sum, piece) => sum + triangleCount(piece.mesh), 0)).toBeLessThanOrEqual(BUDGET[scale].triangles);
      for (const piece of pieces) { expect(openEdges(piece.mesh), `${code} ${piece.name} ${scale}`).toBe(0); expect(volume(piece.mesh)).toBeGreaterThan(0); for (const n of piece.mesh.normals) expect(Number.isFinite(n)).toBe(true); }
      // The ball is as wide as asked; the pearl is half the ball's body, near enough.
      const [left, right] = sides(ball.mesh);
      expect(right).toBeCloseTo(R, 6); expect(left).toBeCloseTo(-R, 6);
      let far = 0;
      for (let v = 0; v < pearl.mesh.positions.length; v += 3) far = Math.max(far, Math.hypot(pearl.mesh.positions[v], pearl.mesh.positions[v + 1], pearl.mesh.positions[v + 2]));
      expect(far).toBeLessThanOrEqual(R * MOON_BALL.coreShare * (1 + 1e-6));
      // The pearl is a hair larger than the ball, so it stands before the ball's front face in depth (the glass writes its depth).
      expect(MOON_BALL.coreShare).toBeGreaterThan(1); expect(MOON_BALL.coreShare).toBeLessThanOrEqual(1.05);
      expect(volume(pearl.mesh) / volume(ball.mesh)).toBeGreaterThan(0.4); expect(volume(pearl.mesh) / volume(ball.mesh)).toBeLessThan(0.6);
      // Both stand at the one place the code names, clear of the plate's top.
      expect((PLACES as Record<string, Record<string, readonly number[]>>)[code].moon).toHaveLength(3);
      // The ball is clear glass with no light, body or fire of its own; the pearl is the moon's own light (D91): the glass's `inner` light in the moon's colour, no fill, no fire.
      const clear = dressOf(ball, scale), lit = dressOf(pearl, scale);
      expect(clear.body).toBe('solid'); expect(clear.inner).toBeUndefined(); expect(clear.milk).toBeUndefined(); expect(clear.fire).toBeUndefined(); expect(clear.grade).toBe(GRADE[scale]);
      // The clear ball bends what lies behind it as a ball does (the sea's line turned over in the dark half): its leaving ray lands the glass's own reach for a small ball behind it, not a finger's.
      expect(clear.reachM).toBe(2.5); expect(clear.reachM).toBe(GLASS.smallReachM); expect(clear.blur).toBeUndefined();
      expect(lit.inner).toEqual({ own: scale === 'small' ? MOON_BALL.small.rgb : NIGHT_MOON.light.rgb }); expect(lit.milk).toBeUndefined(); expect(lit.fire).toBeUndefined(); expect(lit.grade).toBe(GRADE[scale]);
    }
  });
  it('the pearl is the right half on I37, more than half on I38 and the whole disc on I39, the same every time', () => {
    const core = SPAN * MOON_BALL.radiusShare * MOON_BALL.coreShare;
    const [half, gibbous, full] = MOON_BALL.codes.map((code) => sides(moonBallPieces(code, SPAN, 'medium')[1].mesh));
    expect(half[0]).toBeCloseTo(0, 9); expect(half[1]).toBeCloseTo(core, 6);
    expect(gibbous[0]).toBeLessThan(-0.25 * core); expect(gibbous[0]).toBeGreaterThan(-0.5 * core); expect(gibbous[1]).toBeCloseTo(core, 3);
    expect(full[0]).toBeLessThan(-0.95 * core); expect(full[1]).toBeGreaterThan(0.95 * core);
    expect(Array.from(halfBallMesh(core, 22, 'medium').positions)).toEqual(Array.from(halfBallMesh(core, 22, 'medium').positions));
  });
  it('the pearl\'s light is one bell on the pearl\'s lit part, and the gleam is a band that crosses it from its left edge to its right', () => {
    for (const code of MOON_BALL.codes) {
      const pearl = moonBallPieces(code, SPAN, 'medium')[1], [left, right] = sides(pearl.mesh), core = SPAN * MOON_BALL.radiusShare * MOON_BALL.coreShare;
      const still = pearl.inner!.lights(1), again = pearl.inner!.lights(1);
      expect(still).toEqual(again);
      expect(still).toHaveLength(1);
      expect(still[0].at[0]).toBeGreaterThan(left); expect(still[0].at[0]).toBeLessThan(right);
      // The bell is tighter than the pearl and stands high on its lit part (a ball's form, brightest above): the authored numbers, pinned.
      expect(MOON_BALL.light).toEqual({ at: [0.2, 0.25], radius: 0.8, amount: 0.85, gleamHalf: 1 });
      expect(still[0].radiusM).toBeCloseTo(core * 0.8, 9); expect(still[0].at[1]).toBeCloseTo(core * 0.25, 9);
      expect(still[0].amount).toBe(0.85);
      expect(pearl.inner!.lights(0.5)[0].amount).toBe(MOON_BALL.light.amount * 0.5);
      expect(pearl.inner!.most).toBe(NIGHT_MOON.light.most);
      const at = (share: number) => pearl.inner!.lights(1, { at: share, share: 1 })[1];
      expect(pearl.inner!.lights(1, { at: 0.5, share: 1 }).length).toBeLessThanOrEqual(GLASS.innerMost);
      expect(Math.abs(at(0).at[0] - left)).toBeLessThan(0.05 * core); expect(Math.abs(at(1).at[0] - right)).toBeLessThan(0.05 * core);
      expect(at(0.5).along![1]).toBeGreaterThan(0); expect(at(0.5).along![0]).toBe(0);
      expect(at(0.5).amount).toBeCloseTo(MOON_BALL.light.amount * MOON.gleam.gain, 9);
      // Under reduced motion the gleam is kept, half as bright (MOTION 2.5).
      expect(pearl.inner!.lights(1, { at: 0.5, share: MOON.gleam.reducedShare })[1].amount).toBeCloseTo(at(0.5).amount * MOON.gleam.reducedShare, 9);
    }
  });
  it('at the small size the pearl is the cut\'s rose and whole: a wider, brighter bell in a warmer colour (the lead, Dec 8, 2026, 3:41 AM MT); the medium\'s and the Moon screen\'s stand', () => {
    // By measure on the built page beside the cut (approved Free full-moon, face (232, 225, 225)): the iPhone ring's face (229, 222, 222), the Desktop list's (235, 228, 228).
    expect(MOON_BALL.small).toEqual({ rgb: [0.45, 0.34, 0.34], radius: 1, amount: 1.25 });
    const [red, green, blue] = MOON_BALL.small.rgb;
    expect(red).toBeGreaterThan(green); expect(green).toBe(blue);
    for (const code of MOON_BALL.codes) {
      const core = SPAN * MOON_BALL.radiusShare * MOON_BALL.coreShare, small = moonBallPieces(code, SPAN, 'small')[1], medium = moonBallPieces(code, SPAN, 'medium')[1];
      expect(small.inner!.own).toEqual([0.45, 0.34, 0.34]); expect(medium.inner!.own).toEqual(NIGHT_MOON.light.rgb);
      const [bell] = small.inner!.lights(1), [was] = medium.inner!.lights(1);
      expect(small.inner!.lights(1)).toHaveLength(1);
      // The bell as wide as the pearl (at 0.8 the left third fell dark and the full moon read as a phase), brighter; at the place it had.
      expect(bell.radiusM).toBeCloseTo(core, 9); expect(bell.amount).toBe(1.25); expect(bell.at).toEqual(was.at);
      expect(was.radiusM).toBeCloseTo(core * MOON_BALL.light.radius, 9); expect(was.amount).toBe(MOON_BALL.light.amount);
      // The gleam's band keeps the amount it had at either size (by the brighter bell's it whitened the list's face past the cut's).
      const gleam = small.inner!.lights(1, { at: 0.5, share: 1 })[1];
      expect(gleam.amount).toBeCloseTo(MOON_BALL.light.amount * MOON.gleam.gain, 9); expect(gleam).toEqual(medium.inner!.lights(1, { at: 0.5, share: 1 })[1]); expect(small.inner!.most).toBe(NIGHT_MOON.light.most);
      // No cloud at this size (ruled): one bell and the gleam's band, nothing more.
      expect(small.inner!.lights(1, { at: 0.5, share: 1 })).toHaveLength(2);
    }
    // The Moon screen's lit part (a code that is a number) keeps the moon's own colour at either scale; its half ball's bell is the screen's own (`MOON_BALL.screen.light`, Dec 12, 2026; was the plates').
    for (const scale of ['medium', 'small'] as const) {
      const screen = moonBallPieces('1', SPAN, scale)[1];
      expect(screen.inner!.own).toEqual(NIGHT_MOON.light.rgb); expect(screen.inner!.lights(1)[0].amount).toBe(MOON_BALL.screen.light.amount);
    }
  });
  it('the pearl is turned to the eye from wherever its plate stands', () => {
    expect(towardEye([0, 1, 5], 0, 0)).toBe(0);
    expect(towardEye([2, 1, 5], 0, 0)).toBeGreaterThan(0);
    expect(towardEye([0, 1, 5], 2, 0)).toBeCloseTo(-towardEye([0, 1, 5], -2, 0), 12);
    expect(towardEye([3, 0, 3], 0, 0)).toBeCloseTo(Math.PI / 4, 12);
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
});

describe('the family: a plate is never empty', () => {
  it('every code of the 39 draws something: the built make or a named stand-in', () => {
    // RESTATED Dec 11, 2026, 6:10 PM MT (the lead's order of 4:04 PM MT, D516): all 39 codes are the family's own, so the stand-in's flag is down and its row is closed (was: true, 'stand-in').
    expect(STAND_IN_UNBUILT_CODE_BEAD).toBe(false);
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
    expect(makes.filter((make) => make === 'stars')).toHaveLength(STARS.codes.length);
    expect(makes.filter((make) => make === 'unbuilt-code-bead')).toHaveLength(CODE_COUNT - BUILT_CODES.length - PLATE_CODES.length - MOON.codes.length - STARS.codes.length);
    expect(makeOf('none')).toBeNull();
    // And every icon code the data's own rules name draws something, whatever the count says.
    const named = new Set<string>();
    for (const file of ['src/data/codes.ts', 'src/data/values.ts']) for (const hit of readFileSync(join(ROOT, file), 'utf8').matchAll(/'(I\d\d)'/g)) named.add(hit[1]);
    expect(named.size).toBeGreaterThan(20);
    expect([...named].filter((code) => makeOf(code) === null)).toEqual([]);
    const rows = readJson<{ parts: { name: string; state: string; file: string }[] }>('parts/PARTS.json').parts.filter((part) => part.file === 'src/world/family/bead.ts');
    expect(rows.map((row) => [row.name, row.state])).toEqual([['unbuilt-code-bead', 'built']]);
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
