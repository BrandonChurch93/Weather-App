// The kinds' suns at the sculpture's size (the lead's D300): the family's one built sun, finer cut and set by the kind, registered under the kind's rows.
import { describe, expect, it } from 'vitest';
import { GLASS_PASSES } from '../src/world/glass/dress';
import { glassFrag } from '../src/world/glass/shaders';
import { createKindSunDrawer, dressOf, iconPieces, kindSunDress, registerFamilyParts } from '../src/world/family/index';
import { openEdges, sunMesh, sunRaysMesh, sunReach, triangleCount } from '../src/world/family/geometry';
import { KIND_SUNS, SUN, SUN_MIRROR, type KindSun } from '../src/world/family/settings';
import { readJson } from './helpers';

const WIDTH_M = 0.389;
const outline = (mesh: { positions: Float32Array }): number => { let most = 0; for (let v = 0; v < mesh.positions.length; v += 3) most = Math.max(most, Math.hypot(mesh.positions[v], mesh.positions[v + 1])); return most; };

describe("the kinds' suns", () => {
  it('registers every row of every kind, and the two drawers the family had', () => {
    const names: string[] = [];
    registerFamilyParts((name) => { names.push(name); });
    expect(names.slice(0, 2)).toEqual(['platforms', 'small-icons']);
    for (const kind of Object.values(KIND_SUNS)) for (const row of kind.rows) expect(names).toContain(row);
    expect(new Set(names).size).toBe(names.length);
  });
  it('lists the rows as built, in the family\'s folder, each saying what it still lacks', () => {
    const parts = readJson<{ parts: { name: string; unit: string; state: string; file: string; says: string }[] }>('parts/PARTS.json').parts;
    for (const [kind, set] of Object.entries(KIND_SUNS)) for (const row of set.rows) {
      const part = parts.find((p) => p.name === row);
      expect(part, row).toBeTruthy();
      expect(part!.unit).toBe(kind);
      expect(part!.state).toBe('built');
      expect(part!.file).toBe('src/world/family/index.ts');
      expect(part!.says).toMatch(/LACKS/);
    }
  });
  it('one row draws the one body; the others are in that draw and take no pass', () => {
    const first = createKindSunDrawer('sunny', true), rest = createKindSunDrawer('sunny', false);
    const none = rest({} as never);
    expect(none.passes).toEqual([]);
    expect(none.info?.()).toMatchObject({ family: 'kind-sun', kind: 'sunny', inTheDrawOf: 'sunny-rays' });
    expect(typeof first).toBe('function');
    expect(GLASS_PASSES).toContain('mirror');
  });
  it("leaves the icon's sun as it was: the finer cut and the kind's shape are asked for, never the default", () => {
    const icon = sunMesh(0.05, 'medium'), same = sunMesh(0.05, 'medium', 1, {});
    expect(Array.from(same.positions)).toEqual(Array.from(icon.positions));
    expect(Array.from(same.indices)).toEqual(Array.from(icon.indices));
    const piece = iconPieces('I01', 0.05, 'medium', 'one').find((p) => p.fire)!;
    expect(dressOf(piece, 'medium').fire!.bodyShare).toBe(SUN.bodyShare);
    expect(dressOf(piece, 'medium').fire!.root).toBe(SUN.rayLight);
  });
  it('cuts the sculpture finer, to the width asked, as one body', () => {
    const K = KIND_SUNS.sunny, { piece, dress } = kindSunDress('sunny', WIDTH_M);
    expect(triangleCount(piece.mesh)).toBeGreaterThan(triangleCount(sunMesh(WIDTH_M, 'medium')) * K.fine);
    // The suns' cost, pinned at the numbers authored (the lead's order of Dec 6, 2026, 9:09 PM MT): the four whole suns, and the two that stand at a cloud's shoulder.
    for (const kind of ['sunny', 'hot', 'smoke', 'haze'] as const) expect(triangleCount(kindSunDress(kind, WIDTH_M).piece.mesh)).toBe(19584);
    for (const kind of ['partly_cloudy', 'showers'] as const) expect(triangleCount(kindSunDress(kind, WIDTH_M).piece.mesh)).toBe(15744);
    // Ray tip to ray tip is the width asked times the rays' one reach (D1188, D1214: every ray the reach of its sun's box, `sunReach`; before it the longest ray reached half the width asked).
    expect(outline(piece.mesh)).toBeCloseTo((WIDTH_M / 2) * sunReach(SUN.rays, K.shape.reach), 4);
    expect(piece.draws).toBe(1);
    expect(piece.acrossM).toBeCloseTo(2 * WIDTH_M * K.shape.ballShare, 9);
    expect(dress.body).toBe('solid');
    expect(dress.grade).toBe('full');
    expect(dress.reachM).toBeCloseTo(SUN.rayReachM * K.reachTimes, 9);
  });
  it("sets the kind's own body, glow and lines over the icon's dress, and leads no inner light into the clear glass", () => {
    const K = KIND_SUNS.sunny, { piece, dress } = kindSunDress('sunny', WIDTH_M);
    expect(dress.fire!.bodyShare).toBe(K.bodyShare);
    expect(dress.fire!.root).toBe(K.look.rayLight);
    expect(dress.fire!.skinTimes).toBe(K.look.skinTimes);
    expect(dress.fire!.ballRim).toBe(K.look.ballRim);
    expect(dress.fire!.rgb[0]).toBeCloseTo(SUN.glow * K.glow, 9);
    expect(dress.fire!.radiusM).toBeCloseTo(piece.acrossM! / 2, 9);
    expect(dress.absorbPerM![2]).toBeCloseTo((SUN.amberAcross[2] * K.tint[2]) / (piece.acrossM! * K.bodyShare), 6);
    expect(dress.rim).toBe(K.look.rim);
    expect(dress.blur).toBe(K.look.blur);
    // The seed bubbles ride with the ball's size.
    expect(dress.bubbles!.at[0][3]).toBeCloseTo(SUN.bubbles.at[0][3] * K.look.bubbles.size * (piece.acrossM! / 2), 9);
  });
  it("stands the swirling suns' knot and body where the picture's are, and hands the swirl to the glass's seam", () => {
    // The lead's pins of Dec 7, 2026, 4:06 AM MT: the knot 0.08 of the body's width and its place (MEASURED on the close view at `coreAt` [0.007, 0.027, 0]: 0.006 right of and 0.047 under the body's middle; the picture 0.005
    // and 0.043), the body 0.65 of the ball's width on Desktop Now (MEASURED 220 of 340 px at `bodyShare` 0.425). The numbers authored are pinned; the pictures are measured by eye and by the looks, not here.
    for (const kind of ['sunny', 'hot', 'smoke'] as const) {
      const K = KIND_SUNS[kind], { piece, dress } = kindSunDress(kind, WIDTH_M), f = dress.fire!;
      expect(K.fire.coreAt).toEqual([0.007, 0.027, 0]); expect(f.coreAt).toEqual(K.fire.coreAt); expect(f.arms).toEqual({ count: 0, share: 0, turn: 0 });
      expect(Math.hypot(...K.fire.coreAt)).toBeLessThan(K.bodyShare); // The knot stands inside the body.
      expect(f.swirl).toEqual(K.fire.swirl); expect(f.swirl!.amount).toBeGreaterThan(0); expect(f.swirl!.threads[0]).toBeLessThan(f.swirl!.threads[1]);
      for (const c of f.swirl!.tint!) expect(c).toBeLessThanOrEqual(1); // The threads take the fire's own light or less of it: no colour is added by a number over 1.
      expect(dress.bubbles).toEqual({ ...dressOf(piece, 'medium').bubbles!, at: dress.bubbles!.at, fill: 1, rim: 0 });
      // The swirl stands inside the core's braces in the seam (no core, no swirl): a swirling kind names a core that falls off.
      expect(K.fire.coreLeast).toBeLessThan(1);
    }
    expect(KIND_SUNS.sunny.bodyShare).toBe(0.425); expect(KIND_SUNS.hot.bodyShare).toBe(0.425); expect(KIND_SUNS.smoke.bodyShare).toBe(0.48);
    // Haze has no swirl (kit/spec/MOTION.md 3.13), nor have the suns at a cloud's shoulder: they keep the icon's core and its bubbles.
    for (const kind of ['haze', 'partly_cloudy', 'showers'] as const) {
      const { piece, dress } = kindSunDress(kind, WIDTH_M);
      expect(dress.fire!.swirl).toBeUndefined(); expect(dress.fire!.coreAt).toEqual(SUN.coreAt); expect(dress.fire!.arms).toEqual(SUN.arms); expect(dress.bubbles).toEqual(dressOf(piece, 'medium').bubbles);
    }
    // Sunny's rays and shell (the lead's "solid rays and thick clear shell", yes at 4:06 AM MT as a step): the kind's own names over the icon's, and the icon's own dress untouched by them.
    const K = KIND_SUNS.sunny, { piece, dress } = kindSunDress('sunny', WIDTH_M), icon = dressOf(iconPieces('I01', 0.05, 'medium', 'one').find((p) => p.fire)!, 'medium');
    expect([K.look.rayRimThin, K.look.raySide, K.look.ballRimThin, K.look.rim, K.look.ballRim, K.look.blur]).toEqual([2, 0.3, 10, 16, 45, 0.9]);
    expect([piece.rimThin, dress.fire!.raySide, dress.fire!.ballRimThin]).toEqual([2, 0.3, 10]);
    // The rays' middle line (the lead's yes to the look r16, 8:09 AM MT, Dec 7, 2026): Sunny alone names the glass's `fire.rayLine`; every other kind's sun and the icon's own hand none, and the glass sets `uFireRayLine` 0 and 0 for a dress
    // that names none and draws the line only where its amount is over 0, so no other body's pixel moves by it (MEASURED by still hashes in the gate's report, not here).
    expect(dress.fire!.rayLine).toEqual({ amount: 24, thin: 10, leastPx: 1.5 }); expect(icon.fire!.rayLine).toBeUndefined();
    for (const kind of Object.keys(KIND_SUNS).filter((k) => k !== 'sunny')) expect(kindSunDress(kind as keyof typeof KIND_SUNS, WIDTH_M).dress.fire!.rayLine).toBeUndefined();
    expect(glassFrag(0, false, 'solid', false, { floorM: 0.1, small: true, body: 0, fire: true })).toContain('if(uFireRayLine.x > 0.0){');
    // The icon's own swirl (the row's sun; the lead's order of 4:41 AM MT, Dec 7, 2026): the same seam about the same knot, its amount small in the icon's high light; the numbers authored are pinned here.
    expect([icon.fire!.raySide, icon.fire!.ballRimThin, icon.fire!.swirl, icon.fire!.coreAt, icon.fire!.arms]).toEqual([SUN.raySide, SUN.ballRimThin, SUN.swirl, K.fire.coreAt, K.fire.arms]);
    expect(SUN.swirl).toEqual({ amount: 0.12, threads: [27, 65], white: 0.45, ridge: 4, tint: [1, 0.97, 0.85] }); expect(icon.fire!.arms!.count).toBe(0);
    expect(kindSunDress('hot', WIDTH_M).dress.fire!.raySide).toBe(SUN.raySide); expect(kindSunDress('hot', WIDTH_M).piece.rimThin).toBe(SUN.rayRimThin);
  });
  it("gives the sculpture the picture's ball and its rays a round shoulder, the authored numbers pinned", () => {
    const K = KIND_SUNS.sunny;
    expect(K.shape).toEqual({ ballShare: 0.295, rayFromShare: 0.307, rayFootShare: 0.024, rayTipShare: 0.22, rayShoulder: 0.8, reach: { 3: 1, 9: 0.99 } }); expect(KIND_SUNS.hot.shape.reach).toEqual({ 0: 0.97, 3: 1, 6: 0.94, 9: 0.995 });
    expect([K.tint, K.glow, K.bodyShare, K.look.rim, K.look.blur, K.look.skinTimes, K.look.glint, K.fire]).toEqual([[1.2, 1.38, 6.5], 0.14, 0.425, 16, 0.9, 4, { gain: 600, tight: 300 }, { rayLine: { amount: 24, thin: 10, leastPx: 1.5 }, coreReach: 0.5, coreLeast: 0.1, coreAt: [0.007, 0.027, 0], arms: { count: 0, share: 0, turn: 0 }, swirl: { amount: 16, threads: [27, 65], white: 0.45, ridge: 4, tint: [1, 0.97, 0.85] }, wall: { in: 0.94, rise: 0.015, topIn: 0.955, top: 0.6, tint: [1, 0.93, 0.88] } }]);
    expect(kindSunDress('sunny', WIDTH_M).dress.glint).toEqual({ gain: 600, tight: 300 });
    // The top ray stands straight up with no bend: it begins on its own axis at the ball's rim and is widest, the foot's radius, a shoulder's height above that.
    const rays = sunRaysMesh(WIDTH_M, 'medium', K.fine, K.shape), foot = WIDTH_M * K.shape.rayFootShare, from = WIDTH_M * K.shape.rayFromShare;
    let widest = 0, at = 0, lowest = Infinity;
    for (let v = 0; v < rays.positions.length; v += 3) { const x = Math.abs(rays.positions[v]), y = rays.positions[v + 1]; if (y <= 0 || x > 2 * foot) continue; lowest = Math.min(lowest, y); if (x > widest + 1e-9) { widest = x; at = y; } }
    expect(lowest).toBeCloseTo(from, 6);
    expect(widest).toBeCloseTo(foot, 6);
    expect(at).toBeCloseTo(from + K.shape.rayShoulder * foot, 6);
    expect(openEdges(rays)).toBe(0);
  });
  it('every kind is the same body: its own tint, glow, body, shape and inner light, and nothing else of its own', () => {
    for (const kind of Object.keys(KIND_SUNS) as (keyof typeof KIND_SUNS)[]) {
      const K: KindSun = KIND_SUNS[kind], { piece, dress } = kindSunDress(kind, WIDTH_M), tint = typeof K.tint === 'number' ? [K.tint, K.tint, K.tint] : K.tint;
      expect(outline(piece.mesh), kind).toBeCloseTo((WIDTH_M / 2) * sunReach(SUN.rays, K.shape.reach), 4);
      expect(openEdges(piece.mesh), kind).toBe(0);
      expect(dress.body).toBe('solid');
      expect(dress.fire!.bodyShare).toBe(K.bodyShare);
      expect(dress.fire!.root).toBe(K.look.rayLight);
      expect(dress.fire!.rgb[0]).toBeCloseTo(SUN.glow * K.glow, 9);
      for (const c of [0, 1, 2]) expect(dress.absorbPerM![c]).toBeCloseTo((SUN.amberAcross[c] * tint[c]) / (piece.acrossM! * K.bodyShare), 6);
      for (const [name, value] of Object.entries(K.fire ?? {})) expect((dress.fire as unknown as Record<string, number>)[name], `${kind} ${name}`).toBe(value);
      // The mirror's pass leads the kind's own reach of the light down as the icon's.
      expect(dress.rimTint).toEqual(K.look.rimTint);
      if (K.fire?.reach !== undefined) expect(kindSunDress(kind, WIDTH_M, 1, true).dress.fire!.reach).toBeCloseTo(K.fire.reach * SUN_MIRROR.glowReach, 9);
    }
    // Smoke is red by the amber taking the green; haze is pale by taking little.
    expect(kindSunDress('smoke', WIDTH_M).dress.absorbPerM![1]).toBeGreaterThan(kindSunDress('sunny', WIDTH_M).dress.absorbPerM![1]);
    expect(kindSunDress('haze', WIDTH_M).dress.absorbPerM![2]).toBeLessThan(kindSunDress('sunny', WIDTH_M).dress.absorbPerM![2]);
    // The sun behind a cloud's shoulder: a larger ball in the same width.
    expect(kindSunDress('partly_cloudy', WIDTH_M).piece.acrossM!).toBeGreaterThan(kindSunDress('sunny', WIDTH_M).piece.acrossM!);
  });
  it('dims its inner light in the mirror pass as the icon does, and by night', () => {
    const day = kindSunDress('sunny', WIDTH_M).dress.fire!, led = kindSunDress('sunny', WIDTH_M, 1, true).dress.fire!, night = kindSunDress('sunny', WIDTH_M, 0.25).dress.fire!;
    expect(led.rgb[0]).toBeCloseTo(day.rgb[0] * SUN_MIRROR.glow, 9);
    expect(led.root).toBe(0);
    expect(night.rgb[0]).toBeCloseTo(day.rgb[0] * 0.25, 9);
  });
});
