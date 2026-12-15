// LAB (cell 6, DUSK.early): under a thick sheet the frame fell through a hole right after sunset (the day's light out
// with the sun, the dusk's ground not in before 1.8 degrees under) and climbed out of it again. For the kinds named
// a share of the ground comes in from the horizon down, fast first. kit/03-METHOD.md part 4.
import { describe, expect, it } from 'vitest';
import showcase from '../config/showcase.json';
import { DUSK } from '../src/world/sky/constants';
import { duskShare, exposureOf } from '../src/world/sky/air';
import { sunInStage } from '../src/world/light/bodies';
import { SHOWCASE_PLACE } from '../src/world/light/settings';
import { setSky, skyUniforms } from '../src/world/sky';

const RAD = Math.PI / 180;
const NAMED = Object.entries(DUSK.early.byKind);

describe('the dusk\'s ground under a thick sheet (LAB, cell 6)', () => {
  it('names sound shares, and the horizon as the height it comes in from', () => {
    expect(DUSK.early.deg[0]).toBeLessThanOrEqual(0);
    expect(DUSK.early.deg[0]).toBeGreaterThan(DUSK.riseDeg[0]);
    expect(DUSK.early.deg[1]).toBeLessThan(DUSK.early.deg[0]);
    expect(DUSK.early.deg[1]).toBeGreaterThan(DUSK.riseDeg[1]);
    expect(DUSK.early.ease).toBeGreaterThanOrEqual(1);
    expect(NAMED.length).toBeGreaterThan(0);
    for (const [kind, share] of NAMED) { expect(share, kind).toBeGreaterThan(0); expect(share, kind).toBeLessThan(1); expect(Object.keys(showcase.kinds), kind).toContain(kind); }
    // Snow and Ice stand at 1.78 under, between the two heights: they are not named.
    for (const kind of ['snow', 'ice']) expect(DUSK.early.byKind[kind], kind).toBeUndefined();
  });

  it('moves no kind that is not named, at any height, and no kind at all by day or from the lower rise height down', () => {
    for (const kind of Object.keys(showcase.kinds)) {
      for (let deg = 90; deg >= -90; deg -= 0.37) {
        if (DUSK.early.byKind[kind] === undefined || deg >= DUSK.early.deg[0] || deg <= DUSK.riseDeg[1]) expect(duskShare(deg, kind), `${kind} at ${deg}`).toBe(duskShare(deg));
      }
    }
    for (const kind of [null, undefined, 'a kind that is not']) for (const deg of [0, -1, -1.78, -3, -9]) expect(duskShare(deg, kind)).toBe(duskShare(deg));
    // By day, to the bit: nothing of it at or over the horizon.
    for (const [kind] of NAMED) for (const deg of [90, 20, 1, 0.01, 0]) expect(duskShare(deg, kind), kind).toBe(0);
  });

  it('moves no kind at its own hour', () => {
    for (const [kind, row] of Object.entries(showcase.kinds)) {
      const deg = sunInStage(Date.parse((row as { testTime: string }).testTime), SHOWCASE_PLACE, 0).altitudeDeg;
      expect(duskShare(deg, kind), `${kind} at ${deg}`).toBe(duskShare(deg));
    }
  });

  it('brings a named kind\'s share in from the horizon down to its lower height, and the rest over the rise, never falling on the way', () => {
    for (const [kind, share] of NAMED) {
      // As the frame shows it (times the exposure) against the whole ground at the hold.
      const shown = (deg: number): number => duskShare(deg, kind) * exposureOf(deg);
      const whole = shown(DUSK.holdDeg);
      expect(shown(DUSK.early.deg[0]), kind).toBe(0);
      // At the early share's lower height: all of it, and of the rest what every kind has there.
      const common = (duskShare(DUSK.early.deg[1]) * exposureOf(DUSK.early.deg[1])) / whole;
      expect(Math.abs(shown(DUSK.early.deg[1]) - (share + (1 - share) * common) * whole), kind).toBeLessThanOrEqual(1e-12 * whole);
      // Fast first: half way down more than half of it is in.
      expect(shown(DUSK.early.deg[1] / 2), kind).toBeGreaterThan(0.5 * share * whole);
      expect(Math.abs(shown(DUSK.riseDeg[1]) - whole), kind).toBeLessThanOrEqual(1e-12 * whole);
      let before = 0;
      for (let deg = DUSK.early.deg[0]; deg >= DUSK.holdDeg; deg -= 0.05) { const now = shown(deg); expect(now, `${kind} at ${deg}`).toBeGreaterThanOrEqual(before - 1e-12 * whole); expect(now, `${kind} at ${deg}`).toBeGreaterThanOrEqual(duskShare(deg) * exposureOf(deg) - 1e-12 * whole); before = now; }
    }
  });

  it('reaches the sky by the kind', () => {
    const u = skyUniforms();
    for (const [kind] of NAMED) {
      for (const deg of [-0.5, -1.5, -3]) {
        setSky(u, { sunDirection: [0.3, Math.sin(deg * RAD), -0.93], sunAltitudeDeg: deg, loop01: 0, visibilityMiles: 9, kind });
        expect(u.uDusk.value, kind).toBe(duskShare(deg, kind));
        expect(u.uDusk.value, kind).toBeGreaterThan(duskShare(deg));
      }
    }
    setSky(u, { sunDirection: [0.3, Math.sin(-1.5 * RAD), -0.93], sunAltitudeDeg: -1.5, loop01: 0, visibilityMiles: 9, kind: 'sunny' });
    expect(u.uDusk.value).toBe(0);
    // LAB (cell 7): a sky with no kind named has no early share, whatever the break's default kind is named.
    for (const deg of [-0.5, -1.5, -3]) {
      setSky(u, { sunDirection: [0.3, Math.sin(deg * RAD), -0.93], sunAltitudeDeg: deg, loop01: 0, visibilityMiles: 9 });
      expect(u.uDusk.value, `no kind at ${deg}`).toBe(duskShare(deg));
    }
  });
});
