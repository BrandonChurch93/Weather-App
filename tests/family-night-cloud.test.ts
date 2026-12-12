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
    expect(PLATE_CODES).toEqual(['I09', 'I19', 'I37', 'I38', 'I39', 'I02', 'I04', 'I05', 'I08', 'I10', 'I11', 'I13', 'I14', 'I15', 'I18', 'I20', 'I27', 'I25', 'I16', 'I21', 'I24', 'I28', 'I29', 'I30', 'I31', 'I32', 'I33', 'I22', 'I23', 'I26', 'I34', 'I35', 'I36']);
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

  it('the moon is I06\'s make with a lighter mesh: I06\'s dress but for the named glass of the ruling of 10:14 AM MT (`NIGHT_CLOUD.glass`), its own light within (a moon is a light), and no light of the cloud\'s own', () => {
    const [moon, cloud] = iconPieces('I09', SPAN, 'medium'), alone = moonBody(SPAN * NIGHT_CLOUD.moonShare, 'medium');
    // Was: the same dress as I06's whole. Since the ruling the moon is dressed as clear glass, and every difference from I06's dress is a named number.
    const G = NIGHT_CLOUD.glass;
    expect(dressOf(moon, 'medium')).toEqual({ ...alone.dress, blur: G.blur, rim: G.rim, sheen: G.sheen, tube: { ...alone.dress.tube!, amount: G.tubeAmount } });
    // Its light within is I06's bands at a share, none more.
    const own = moon.inner!.lights(1), whole = alone.lights!(1);
    expect(own).toHaveLength(whole.length);
    own.forEach((light, n) => expect(light.amount).toBeCloseTo(whole[n].amount * G.lightShare, 12));
    expect(G.lightShare).toBeGreaterThan(0); expect(G.lightShare).toBeLessThanOrEqual(1);
    expect(moon.inner).toBeDefined(); expect(cloud.inner).toBeUndefined();
    expect(dressOf(moon, 'medium').inner).toEqual({ own: moon.inner!.own });
    expect(dressOf(cloud, 'medium').inner).toBeUndefined();
    // Its light is given at a share: none of it is a number the dress keeps for itself.
    const full = moon.inner!.lights(1), half = moon.inner!.lights(0.5);
    expect(full.length).toBeGreaterThan(0);
    full.forEach((light, n) => { expect(half[n].amount).toBeCloseTo(light.amount / 2, 12); expect(half[n].at).toEqual(light.at); });
    expect(triangleCount(moon.mesh)).toBeLessThan(triangleCount(alone.mesh));
  });

  it('the cloud hides no moon (the lead\'s ruling of Dec 6, 2026, 10:14 AM MT): the moon is drawn first, the cloud is told less than whole and keeps next to none of I03\'s white body, and I03\'s cloud is whole as before', () => {
    for (const scale of ['medium', 'small'] as const) {
      const [first, cloud] = iconPieces('I09', SPAN, scale), [, sunny] = iconPieces('I03', SPAN, scale);
      expect(first.name).toBe('moon');
      expect(cloud.opacity).toBe(NIGHT_CLOUD.clear.opacity);
      expect(cloud.opacity!).toBeGreaterThan(0); expect(cloud.opacity!).toBeLessThan(1);
      expect(first.opacity).toBeUndefined(); expect(sunny.opacity).toBeUndefined();
      expect(cloud.milk!.cover).toBeCloseTo(sunny.milk!.cover * NIGHT_CLOUD.clear.coverShare, 12);
      expect(NIGHT_CLOUD.clear.coverShare).toBeLessThanOrEqual(0.1);
      // The rim: the wall it was fitted with (`NIGHT_CLOUD.wall`: I03's as it stood before Dec 8, 2026), wider, with its own pale band, inner line and round join inside.
      const held = NIGHT_CLOUD.wall.tube;
      expect(cloud.tube!.bandShare).toBe(NIGHT_CLOUD.clear.tube.bandShare);
      expect(cloud.tube!.amount).toBeCloseTo((scale === 'small' ? held.smallAmount : held.amount) * NIGHT_CLOUD.clear.tube.amountTimes, 12);
      // The two clouds are not one size, so the rim's width is read against the round join, both shares of the cloud's own width.
      expect(cloud.tube!.widthM! / cloud.tube!.lobes!.joinM).toBeCloseTo(((scale === 'small' ? held.smallWidthShare * NIGHT_CLOUD.clear.tube.smallWidthTimes : held.widthShare * NIGHT_CLOUD.clear.tube.widthTimes) / held.joinShare) / NIGHT_CLOUD.clear.tube.joinTimes, 9);
      // The round join grows the hollow: past about twice I03's the foot's rim is lost (SEEN).
      expect(NIGHT_CLOUD.clear.tube.joinTimes).toBeLessThan(2);
      expect(dressOf(cloud, scale).sheen).toBe(NIGHT_CLOUD.clear.sheen);
      expect(dressOf(sunny, scale).sheen).toBeUndefined();
      // It forms as the others do: the dress names the glass's `arrival`, which is how the drawer tells it less than whole.
      expect(dressOf(cloud, scale).arrival).toBeDefined();
    }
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
