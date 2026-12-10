// THE RING CLOUD'S LINE IS NEVER THINNER THAN A PX (the lead's form and ruling of Dec 10, 2026, 3:18 AM MT; the fault: a
// white hairline that came and went under an hour's flat foot as the ring moved). Held here, on numbers:
// 1 LINE_HALF_FOLDS is the width at half height of x times exp(-x), solved here and not believed;
// 2 a ring cloud whose own line is under `linePx` wide takes the thinning power at which it is `linePx` wide, reckoned
//   from the glass's own numbers (read, not typed) and the family's own balls of the cloud, and its rim is cut by the
//   square of that power over the look's; a cloud large enough keeps the look's line untouched;
// 3 at the size the lead picked on (a cloud about 29 px wide) that is a power of about 0.63 and a rim of about 0.75.
import { describe, expect, it } from 'vitest';
import { GLASS } from '../src/world/glass/settings';
import { lineThin, piecesOf, roundPxOf } from '../src/world/small';
import { CLEAR_CLOUD, LINE_HALF_FOLDS } from '../src/world/small/settings';

const SPAN = 0.02, look = CLEAR_CLOUD.ring;
const root = (lo: number, hi: number): number => { for (let n = 0; n < 60; n++) { const mid = (lo + hi) / 2; if ((mid * Math.exp(1 - mid) < 0.5) === (lo * Math.exp(1 - lo) < 0.5)) lo = mid; else hi = mid; } return (lo + hi) / 2; };
const cloudOf = (code: string, scale: 'small' | 'medium', px: number) => piecesOf(code, SPAN, scale, px, 'ring')!.find((piece) => piece.key === 'cloud')!;

describe('the ring cloud\'s lit line', () => {
  it('is never thinner than a px: its power falls with the cloud\'s size on the screen and its rim by the square, by the glass\'s own numbers', () => {
    expect(root(1, 8) - root(0, 1)).toBeCloseTo(LINE_HALF_FOLDS, 4);
    const edge = Math.sqrt(1 - 1 / GLASS.ior ** 2), foldOf = (roundPx: number, thin: number) => (GLASS.ior ** 2 * edge * (1 - edge) * roundPx) / (GLASS.sunLine.sharp * thin); // the line's fall by e, px
    expect(look.linePx).toBe(1);
    for (const [code, scale] of [['I12', 'small'], ['I05', 'small'], ['I27', 'small'], ['I12', 'medium'], ['I03', 'medium']] as const) {
      for (const px of [24, 29, 32, 48]) {
        const cloud = cloudOf(code, scale, px), round = roundPxOf(cloud.mesh(), px / SPAN), thin = cloud.dress.rimThin!;
        expect(round, `${code} ${px}`).toBeGreaterThan(0); expect(Number.isFinite(round)).toBe(true);
        expect(thin, `${code} ${px}`).toBe(Math.min(look.rimThin, lineThin(round)));
        expect(thin).toBeLessThan(look.rimThin); // at these sizes the look's own line is under a px
        expect(LINE_HALF_FOLDS * foldOf(round, thin), `${code} ${px}`).toBeCloseTo(look.linePx, 9); // drawn `linePx` wide
        expect(cloud.dress.rim!, `${code} ${px}`).toBeCloseTo(look.rim * (thin / look.rimThin) ** 2, 9); // its light held
      }
      const large = cloudOf(code, scale, 400).dress;
      expect([large.rim, large.rimThin], code).toEqual([look.rim, look.rimThin]); // wide enough: the look's own line
    }
    expect(lineThin(20) / lineThin(10)).toBeCloseTo(2, 9);
    const picked = cloudOf('I12', 'small', 29).dress; // I12's cloud is as wide as its span
    expect(picked.rimThin!).toBeCloseTo(0.63, 2); expect(picked.rim!).toBeCloseTo(0.75, 1);
  });
});
