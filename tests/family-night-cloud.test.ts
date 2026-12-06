// I09 (Partly Cloudy Night) on a plate: the lead's note of Dec 6, 2026, 6:51 AM MT (METHOD line 244: a medium object is 6,000 triangles and 2 draws at the most).
import { describe, expect, it } from 'vitest';
import { dressOf, iconPieces, makeOf, moonBody } from '../src/world/family';
import { triangleCount } from '../src/world/family/geometry';
import { moonGleam } from '../src/world/family/motion';
import { GLASS } from '../src/world/glass/settings';
import { BUDGET, BUILT_CODES, MOON, NIGHT_CLOUD, PLACES, PLATE_CODES } from '../src/world/family/settings';

const SPAN = 0.05;

describe('family-night-cloud: I09, the moon behind the cloud', () => {
  it('is the family\'s on a plate and is not handed to the small things\' drawer, whose own I09 stands on the ring and in the lists', () => {
    expect(PLATE_CODES).toEqual(['I09']);
    expect(makeOf('I09')).toBe('built');
    // The small things' drawer takes every code of BUILT_CODES from the family whole (src/world/small/index.ts): I09 is not among them.
    expect((BUILT_CODES as readonly string[]).includes('I09')).toBe(false);
  });

  it('is two draws: the moon, then the cloud before it, inside the table\'s triangles at both sizes', () => {
    for (const scale of ['medium', 'small'] as const) {
      const pieces = iconPieces('I09', SPAN, scale, 'one');
      expect(pieces.map((piece) => piece.name)).toEqual(['moon', 'cloud']);
      expect(pieces.reduce((sum, piece) => sum + piece.draws, 0)).toBe(2);
      expect(pieces.reduce((sum, piece) => sum + piece.draws, 0)).toBeLessThanOrEqual(BUDGET.medium.draws);
      const triangles = pieces.reduce((sum, piece) => sum + triangleCount(piece.mesh), 0);
      expect(triangles).toBeLessThanOrEqual(BUDGET[scale].triangles);
      expect(triangleCount(pieces[0].mesh)).toBe(2 * NIGHT_CLOUD.moon[scale].stations * NIGHT_CLOUD.moon[scale].around);
    }
    expect(iconPieces('I09', SPAN, 'medium').reduce((sum, piece) => sum + triangleCount(piece.mesh), 0)).toBe(4724);
  });

  it('the moon is I06\'s make with a lighter mesh: the same dress, its own light within (a moon is a light), and no light of the cloud\'s own', () => {
    const [moon, cloud] = iconPieces('I09', SPAN, 'medium'), alone = moonBody(SPAN * NIGHT_CLOUD.moonShare, 'medium');
    expect(dressOf(moon, 'medium')).toEqual(alone.dress);
    expect(moon.inner).toBeDefined(); expect(cloud.inner).toBeUndefined();
    expect(dressOf(moon, 'medium').inner).toEqual({ own: moon.inner!.own });
    expect(dressOf(cloud, 'medium').inner).toBeUndefined();
    // Its light is given at a share: none of it is a number the dress keeps for itself.
    const full = moon.inner!.lights(1), half = moon.inner!.lights(0.5);
    expect(full.length).toBeGreaterThan(0);
    full.forEach((light, n) => { expect(half[n].amount).toBeCloseTo(light.amount / 2, 12); expect(half[n].at).toEqual(light.at); });
    expect(triangleCount(moon.mesh)).toBeLessThan(triangleCount(alone.mesh));
  });

  it('the moon stands behind the cloud, up and to the right of it, its hollow toward the upper right, and both stand inside the icon\'s span', () => {
    const at = PLACES.I09;
    expect(at.moon[2]).toBeLessThan(at.cloud[2]);
    expect(at.moon[0]).toBeGreaterThan(at.cloud[0]); expect(at.moon[1]).toBeGreaterThan(at.cloud[1]);
    expect(MOON.openDeg).toBeGreaterThan(0); expect(MOON.openDeg).toBeLessThan(90);
    for (const piece of iconPieces('I09', SPAN, 'medium')) {
      const p = at[piece.place as 'moon' | 'cloud'];
      for (let v = 0; v < piece.mesh.positions.length; v += 3) {
        expect(Math.abs(piece.mesh.positions[v] + p[0] * SPAN)).toBeLessThanOrEqual(SPAN * 0.56);
        expect(Math.abs(piece.mesh.positions[v + 1] + p[1] * SPAN)).toBeLessThanOrEqual(SPAN * 0.56);
      }
    }
  });

  it('the gleam crosses the moon once a loop (MOTION 4.4): off it at the loop\'s two ends, each band in its turn between, half as bright under reduced motion, and no light more than the moon\'s own bands', () => {
    const [moon] = iconPieces('I09', SPAN, 'medium'), still = moon.inner!.lights(1), n = still.length;
    const at = (loop: number, share = 1) => moon.inner!.lights(1, { at: moonGleam(loop), share });
    expect(n).toBeLessThanOrEqual(GLASS.innerMost);
    for (const end of [0, 0.999999]) at(end).forEach((light, k) => expect(light.amount).toBeCloseTo(still[k].amount, 2));
    const most = still.map(() => 0);
    for (let step = 0; step <= 400; step++) at(step / 400).forEach((light, k) => { expect(light.at).toEqual(still[k].at); expect(light.amount).toBeGreaterThanOrEqual(still[k].amount); most[k] = Math.max(most[k], light.amount / still[k].amount); });
    for (const rise of most) expect(rise).toBeGreaterThan(1 + MOON.gleam.gain * 0.95);
    // It moves one way, from the first horn to the last.
    const brightest = (loop: number) => { const rises = at(loop).map((light, k) => light.amount / still[k].amount); return rises.indexOf(Math.max(...rises)); };
    expect(brightest(0.3)).toBeLessThan(brightest(0.5)); expect(brightest(0.5)).toBeLessThan(brightest(0.7));
    const whole = at(0.5), half = at(0.5, MOON.gleam.reducedShare), k = brightest(0.5);
    expect(MOON.gleam.reducedShare).toBe(0.5);
    expect(half[k].amount - still[k].amount).toBeCloseTo((whole[k].amount - still[k].amount) / 2, 9);
  });
});
