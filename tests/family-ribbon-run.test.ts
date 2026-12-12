// THE LIGHT THAT RUNS ALONG THE RIBBONS (kit/spec/MOTION.md, the icon parts' table, `ribbons`: "Light and fine bubbles run through the rigid glass wind ribbons from tail to curled end. Passes per
// loop step with the forecast wind of that hour or day: 2 passes up to 7 mph, 4 from 8 to 18 mph, 8 from 19 mph", reduced motion "1 pass per loop"; the icons' table: I21 "`ribbons`, 8 passes per
// loop", I25, I26 and I30 "Light runs along the ribbons"). Until Dec 12, 2026 the ribbons of the week row's and Today's I21, I25, I26 and I30 stood dead. Held here: the passes by the wind; the
// band on the ribbon's middle line by its length, tail to curl, lying the way the ribbon runs, swelling in and out so no pass ends in a cut, the loop closing; each of the four codes' ribbons
// holding one band a ribbon in light()'s own colour (no number of its own); and the ribbons' mesh standing on the same line as before the line had a name.
import { describe, expect, it } from 'vitest';

import { dressOf, iconPieces } from '../src/world/family/index';
import { ribbonLine, ribbonsMesh } from '../src/world/family/geometry';
import { measuredLine, ribbonPasses, ribbonRun } from '../src/world/family/motion';
import { BLIZZARD, DUST, RIBBON_RUN, WIND, WINDY_CLOUD, type RibbonSet } from '../src/world/family/settings';

const R = RIBBON_RUN, SPAN = 0.05, TURN = 2 * Math.PI;
const SETS: readonly (readonly [code: 'I21' | 'I25' | 'I26' | 'I30', set: RibbonSet])[] = [['I25', WIND], ['I21', BLIZZARD.ribbons], ['I26', WINDY_CLOUD.ribbons], ['I30', DUST.ribbons]];
const wind = (code: 'I21' | 'I25' | 'I26' | 'I30', scale: 'medium' | 'small' = 'medium') => iconPieces(code, SPAN, scale, 'one').find((piece) => piece.name === 'wind')!;
/** How far a point stands off a line of straight pieces. */
const offLine = (line: readonly (readonly [number, number])[], x: number, y: number): number => {
  let least = Infinity;
  for (let k = 1; k < line.length; k++) {
    const [ax, ay] = line[k - 1], [bx, by] = line[k], dx = bx - ax, dy = by - ay, t = Math.min(1, Math.max(0, ((x - ax) * dx + (y - ay) * dy) / (dx * dx + dy * dy || 1)));
    least = Math.min(least, Math.hypot(x - ax - dx * t, y - ay - dy * t));
  }
  return least;
};

describe('the light that runs along the ribbons', () => {
  it('passes a loop by the wind as the kit steps them, 8 for the blizzard, 1 under reduced motion', () => {
    expect([0, 7, 7.5, 8, 18, 18.5, 19, 60].map((mph) => ribbonPasses(mph, false))).toEqual([2, 2, 4, 4, 4, 8, 8, 8]);
    expect(ribbonPasses(null, false)).toBe(R.noWind);
    expect(ribbonPasses(undefined, false)).toBe(R.noWind);
    expect(ribbonPasses(Number.NaN, false)).toBe(R.noWind);
    expect(R.blizzard).toBe(8);
    expect(ribbonPasses(3, false, R.blizzard)).toBe(8);
    for (const mph of [0, 9, 40, null]) { expect(ribbonPasses(mph, true)).toBe(1); expect(ribbonPasses(mph, true, R.blizzard)).toBe(1); }
    // Whole passes only, so the loop closes.
    for (const step of R.passes) expect(Number.isInteger(step.passes)).toBe(true);
    expect(Number.isInteger(R.noWind) && Number.isInteger(R.reduced)).toBe(true);
  });

  it('stands on the ribbon, tail to curl by its length, and no pass ends in a cut', () => {
    for (const [code, W] of SETS) W.ribbons.forEach((_, n) => {
      const line = ribbonLine(W, n, W.lineSteps.medium, W.curlSteps.medium), M = measuredLine(line), whole = M.far[M.far.length - 1];
      expect(M.far.length, code).toBe(line.length);
      expect(whole).toBeGreaterThan(0);
      // Nothing of it at the tail, nothing at the curl's end: a pass begins and ends unseen.
      expect(ribbonRun(M, 0, 1, 0).size).toBe(0);
      expect(ribbonRun(M, 0, 1, 0).at).toEqual([line[0][0], line[0][1]]);
      expect(ribbonRun(M, 0.999999, 1, 0).size).toBeLessThan(0.01);
      expect(Math.hypot(ribbonRun(M, 0.999999, 1, 0).at[0] - line[line.length - 1][0], ribbonRun(M, 0.999999, 1, 0).at[1] - line[line.length - 1][1])).toBeLessThan(1e-4);
      expect(ribbonRun(M, 0.5, 1, 0).size).toBeCloseTo(1, 9);
      let before = -1;
      for (let k = 0; k < 200; k++) {
        const loop = k / 200, now = ribbonRun(M, loop, 1, 0);
        // On the line, a unit step the way it runs, and farther along it at each step of the loop.
        expect(offLine(line, now.at[0], now.at[1])).toBeLessThan(1e-9);
        expect(Math.hypot(now.way[0], now.way[1])).toBeCloseTo(1, 9);
        expect(now.size).toBeGreaterThanOrEqual(0); expect(now.size).toBeLessThanOrEqual(1);
        const ahead = ribbonRun(M, loop + 0.0005, 1, 0);
        expect((ahead.at[0] - now.at[0]) * now.way[0] + (ahead.at[1] - now.at[1]) * now.way[1]).toBeGreaterThan(-1e-9);
        // By its length: equal steps of the loop are equal steps along the line (measured against the line's own lengths).
        let far = 0;
        for (let j = 1; j < line.length; j++) { const long = M.far[j] - M.far[j - 1], off = Math.hypot(now.at[0] - line[j - 1][0], now.at[1] - line[j - 1][1]); if (offLine([line[j - 1], line[j]], now.at[0], now.at[1]) < 1e-9 && off <= long + 1e-9) { far = M.far[j - 1] + off; break; } }
        expect(far).toBeGreaterThanOrEqual(before - 1e-9);
        before = far;
      }
      // The loop closes at every count of passes, and a lag is a pass's share behind.
      for (const passes of [1, 2, 4, 8]) for (const loop of [0, 0.13, 0.5]) {
        const a = ribbonRun(M, loop, passes, n * R.lag), b = ribbonRun(M, loop + 1, passes, n * R.lag);
        expect(b.at[0]).toBeCloseTo(a.at[0], 9); expect(b.at[1]).toBeCloseTo(a.at[1], 9); expect(b.size).toBeCloseTo(a.size, 9);
      }
      { const a = ribbonRun(M, 0.3, 2, 0.17).at, b = ribbonRun(M, 0.3 - 0.17 / 2, 2, 0).at; expect(Math.hypot(a[0] - b[0], a[1] - b[1])).toBeLessThan(1e-9); }
    });
  });

  it('gives each ribbon of I21, I25, I26 and I30 one band in the colour of light(), by the span, at both scales', () => {
    for (const [code, W] of SETS) for (const scale of ['medium', 'small'] as const) {
      const piece = wind(code, scale);
      expect(piece.climb, code).toBeDefined();
      // No colour of its own: the body's sun of light() (where light() is dark it is dark).
      expect(piece.climb!.own).toBeUndefined();
      expect(dressOf(piece, scale).inner).toEqual({});
      // No other piece of the icon holds a running light.
      expect(iconPieces(code, SPAN, scale, 'one').filter((one) => one.climb).length).toBe(1);
      const lines = W.ribbons.map((_, n) => ribbonLine(W, n, W.lineSteps.medium, W.curlSteps.medium));
      let most = 0;
      for (let k = 0; k < 64; k++) {
        const loop = k / 64, lights = piece.climb!.lights(loop, false, 1, 9);
        expect(lights.length).toBeLessThanOrEqual(W.ribbons.length);
        expect(lights.length).toBeGreaterThanOrEqual(W.ribbons.length - 1);
        most = Math.max(most, lights.length);
        for (const light of lights) {
          expect(light.radiusM).toBeCloseTo(R.radius * SPAN, 12);
          expect(light.amount).toBeGreaterThan(0); expect(light.amount).toBeLessThanOrEqual(R.amount + 1e-12);
          expect(Math.hypot(light.along![0], light.along![1])).toBeCloseTo(R.half * SPAN, 12);
          expect(light.at[2]).toBe(0); expect(light.along![2]).toBe(0);
          // On one of the icon's ribbons.
          expect(Math.min(...lines.map((line) => offLine(line, light.at[0] / SPAN, light.at[1] / SPAN)))).toBeLessThan(1e-9);
        }
        // The hour's share of an own light is not read: the colour is light()'s.
        expect(piece.climb!.lights(loop, false, 0.25, 9)).toEqual(lights);
        // Twice the span, twice the lights' places and sizes.
        const twice = iconPieces(code, SPAN * 2, scale, 'one').find((one) => one.name === 'wind')!.climb!.lights(loop, false, 1, 9);
        twice.forEach((light, j) => { expect(light.at[0]).toBeCloseTo(lights[j].at[0] * 2, 12); expect(light.radiusM).toBeCloseTo(lights[j].radiusM * 2, 12); expect(light.amount).toBeCloseTo(lights[j].amount, 12); });
      }
      expect(most).toBe(W.ribbons.length);
    }
    // The wind sets the passes of I25, I26 and I30; I21's are the kit's 8 at any wind; under reduced motion one pass for all.
    const first = (code: 'I21' | 'I25' | 'I26' | 'I30', loop: number, reduced: boolean, mph: number | null) => wind(code).climb!.lights(loop, reduced, 1, mph)[0];
    const apart = (a: ReturnType<typeof first>, b: ReturnType<typeof first>): number => Math.hypot(a.at[0] - b.at[0], a.at[1] - b.at[1]) / SPAN + Math.abs(a.amount - b.amount);
    for (const code of ['I25', 'I26', 'I30'] as const) {
      expect(apart(first(code, 0.1, false, 3), first(code, 0.6, false, 3))).toBeLessThan(1e-9);
      expect(apart(first(code, 0.1, false, 9), first(code, 0.35, false, 9))).toBeLessThan(1e-9);
      expect(apart(first(code, 0.05, false, 25), first(code, 0.175, false, 25))).toBeLessThan(1e-9);
      expect(apart(first(code, 0.1, false, 9), first(code, 0.1, false, 3))).toBeGreaterThan(0.01);
      expect(apart(first(code, 0.1, true, 25), first(code, 0.1, true, 3))).toBe(0);
      expect(apart(first(code, 0.1, true, 9), first(code, 0.6, true, 9))).toBeGreaterThan(0.01);
    }
    expect(apart(first('I21', 0.05, false, 3), first('I21', 0.175, false, 3))).toBeLessThan(1e-9);
    expect(apart(first('I21', 0.05, false, 3), first('I21', 0.05, false, 40))).toBe(0);
    expect(apart(first('I21', 0.1, true, 9), first('I21', 0.6, true, 9))).toBeGreaterThan(0.01);
  });

  it('draws the ribbons on the same line as before the line had a name', () => {
    for (const [code, W] of SETS) for (const scale of ['medium', 'small'] as const) {
      const lineSteps = W.lineSteps[scale], curlSteps = W.curlSteps[scale];
      W.ribbons.forEach(({ from, to, curl, sag }, n) => {
        // The line as `ribbonsMesh` wrote it out until Dec 12, 2026.
        const old: [number, number][] = [], up = Math.sign(curl), big = Math.abs(curl);
        for (let k = 0; k < lineSteps; k++) { const u = k / lineSteps; old.push([(from[0] + (to[0] - from[0]) * u) * SPAN, (from[1] + (to[1] - from[1]) * u + sag * Math.sin(Math.PI * u)) * SPAN]); }
        for (let k = 0; k <= curlSteps; k++) { const v = k / curlSteps, a = up * (-Math.PI / 2 + TURN * W.turns * v), rr = big * (1 - (1 - W.curlIn) * v); old.push([(to[0] + Math.cos(a) * rr) * SPAN, (to[1] + up * big + Math.sin(a) * rr) * SPAN]); }
        expect(ribbonLine(W, n, lineSteps, curlSteps).map(([x, y]) => [x * SPAN, y * SPAN]), code).toEqual(old);
      });
      const mesh = ribbonsMesh(SPAN, scale, W);
      expect(mesh.positions.length).toBeGreaterThan(0);
      expect(mesh.positions.every((value) => Number.isFinite(value))).toBe(true);
    }
  });
});
