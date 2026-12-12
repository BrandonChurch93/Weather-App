// A body leaves and arrives evenly (the lead's order of work: "every move of the vapour that still cuts in one frame on
// main"; LAND's find of Dec 12, 2026 on main 761a8e00, Places to Now: the jars' clouds stood plain at a vapour share
// of 0.067 and were gone four instants on). The share came off the density alone (vWall), and a thick body's cover
// hardly falls until the share is next to nothing. The body's answer now carries the share squared as well.
import { describe, expect, it } from 'vitest';
import { VAPOUR_FRAG } from '../src/world/glass/vapour';

/** A thick body's light with the share off its density alone (as on main), and with the share squared on its answer too; `deep` is the body's depth in lengths of its own fall. */
const before = (share: number, deep: number): number => 1 - Math.exp(-deep * share);
const now = (share: number, deep: number): number => before(share, deep) * share * share;

describe("a body's leaving", () => {
  it("is in the body's own text, once, on the march's whole answer, before the shade under type", () => {
    const march = VAPOUR_FRAG.indexOf('gl_FragColor = marchVapour('), stay = VAPOUR_FRAG.indexOf('float stay = 1.0 - vThin();'), times = VAPOUR_FRAG.indexOf('gl_FragColor *= stay * stay;'), free = VAPOUR_FRAG.indexOf('#ifdef VAPOUR_FREE', march);
    expect(march).toBeGreaterThan(0);
    expect(stay).toBeGreaterThan(march);
    expect(times).toBeGreaterThan(stay);
    expect(free).toBeGreaterThan(times);
    expect(VAPOUR_FRAG.split('gl_FragColor *= stay * stay;').length).toBe(2);
    // the share is the arrival's own second number, and nothing where the text is not a body's own
    expect(VAPOUR_FRAG).toContain('float vThin(){ return uVOwn > 0.5 ? 1.0 - clamp(uVArrival.y, 0.0, 1.0) : 0.0; }');
  });

  it('changes nothing at rest, and falls from the first instant to nothing at the last with no cut', () => {
    for (const deep of [3, 10, 30]) {
      expect(now(1, deep)).toBeCloseTo(before(1, deep), 12);
      expect(now(0, deep)).toBe(0);
      // on main a body 30 deep still gave 0.86 of its light at the share LAND read (0.067); now under a hundredth
      let last = now(1, deep), most = 0;
      for (let i = 1; i <= 240; i++) { const here = now(1 - i / 240, deep); expect(here).toBeLessThanOrEqual(last); most = Math.max(most, last - here); last = here; }
      // over 240 instants no one instant takes more than a hundredth of the whole light
      expect(most).toBeLessThan(0.01);
    }
    expect(before(0.067, 30)).toBeGreaterThan(0.85);
    expect(now(0.067, 30)).toBeLessThan(0.01);
    // half way the eye still has a body: a quarter of its light
    expect(now(0.5, 30)).toBeCloseTo(0.25, 3);
  });
});
