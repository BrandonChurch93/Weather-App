// Hot's morning on Desktop (CLEAR_DAY.byKind.hot.before; src/world/sky/air.ts lineNotch): Hot's camera heads 108
// degrees, so its morning sun stands before the camera, and the day's authored blue stood so pale behind the page's
// big number that the kit's judge of the type read it over its limit with the stage's soft shade at its whole depth.
// The day's gains take a share there, on Desktop alone, with the sun before the camera alone. AUTHORED and FITTED on
// the kit's judge; the numbers are in the setting.
import { describe, expect, it } from 'vitest';
import { lineNotch } from '../src/world/sky/air';
import { CLEAR_DAY } from '../src/world/sky/constants';
import { setSky, skyUniforms } from '../src/world/sky';

const RAD = Math.PI / 180;
const sky = (kind: string, deg: number, layout?: 'desktop' | 'ipad' | 'iphone', behind = false) => {
  const u = skyUniforms();
  setSky(u, { sunDirection: [0, Math.sin(deg * RAD), (behind ? 1 : -1) * Math.cos(deg * RAD)], sunAltitudeDeg: deg, loop01: 0, kind, layout });
  return u;
};
const v = (u: ReturnType<typeof skyUniforms>, name: string) => u[name]!.value as number[];
const row = CLEAR_DAY.byKind.hot!, before = row.before!;

describe('a clear day with the sun before the camera', () => {
  it('is named by Hot alone, for Desktop alone, and asks nothing with the sun behind the camera', () => {
    expect(Object.entries(CLEAR_DAY.byKind).filter(([, r]) => r.before).map(([kind]) => kind)).toEqual(['hot']);
    expect(before.layouts).toEqual(['desktop']);
    expect(before.least).toBe(1);
    expect(before.before!.least).toBeGreaterThan(0);
    expect(before.before!.least).toBeLessThan(1);
  });

  it('takes its share of both gains between its heights, whole across the middle two', () => {
    const [from, low, high, to] = before.before!.deg;
    const least = before.before!.least, mid = (low + high) / 2;
    expect(lineNotch(before, mid, 'desktop', [0, Math.sin(mid * RAD), -Math.cos(mid * RAD)])).toBe(least);
    for (const name of ['uClearDay', 'uClearDayLow']) {
      const open = v(sky('hot', mid, 'desktop', true), name), held = v(sky('hot', mid, 'desktop'), name);
      for (let c = 0; c < 3; c += 1) expect(held[c]!, name).toBeCloseTo(open[c]! * least, 12);
      // Outside its heights the gains are the row's own, to the bit.
      for (const deg of [from, from - 4, to, to + 10]) expect(v(sky('hot', deg, 'desktop'), name), `${name} ${deg}`).toEqual(v(sky('hot', deg, 'desktop', true), name));
    }
    // It comes in with the day's own blue and no sooner (the row's first height), so it takes nothing from the dawn.
    expect(from).toBeGreaterThanOrEqual(row.sunDeg[0]);
    // In and out by no step: the share falls from the first height to the second and climbs from the third to the fourth.
    let last = 1;
    for (let deg = from; deg <= low; deg += 0.5) { const now = lineNotch(before, deg, 'desktop', [0, Math.sin(deg * RAD), -Math.cos(deg * RAD)]); expect(now, `${deg}`).toBeLessThanOrEqual(last); last = now; }
    for (let deg = high; deg <= to; deg += 0.5) { const now = lineNotch(before, deg, 'desktop', [0, Math.sin(deg * RAD), -Math.cos(deg * RAD)]); expect(now, `${deg}`).toBeGreaterThanOrEqual(last); last = now; }
    expect(last).toBe(1);
  });

  it('leaves Hot\'s own hour, the afternoon, iPad, iPhone and every other kind to the bit', () => {
    const mid = (before.before!.deg[1] + before.before!.deg[2]) / 2;
    for (const name of ['uClearDay', 'uClearDayLow']) {
      // The sun behind the camera (Hot's afternoon and its own hour, 11.91 degrees up): the row's own gains.
      expect(v(sky('hot', mid, 'desktop', true), name), name).toEqual(v(sky('hot', mid, undefined, true), name));
      expect(v(sky('hot', 11.91, 'desktop', true), name), name).toEqual(v(sky('hot', 11.91, undefined, true), name));
      expect(v(sky('hot', mid, 'iphone'), name), name).toEqual(v(sky('hot', mid, 'iphone', true), name));
      expect(v(sky('hot', mid, 'ipad'), name), name).toEqual(v(sky('hot', mid, 'ipad', true), name));
      for (const kind of ['sunny', 'cold', 'windy']) expect(v(sky(kind, mid, 'desktop'), name), `${name} ${kind}`).toEqual(v(sky(kind, mid, 'desktop', true), name));
    }
    expect(v(sky('hot', 60, 'desktop', true), 'uClearDay')).toEqual([...row.deepen]);
  });
});
