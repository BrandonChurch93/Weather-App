// Hot's morning (CLEAR_DAY.byKind.hot.before; src/world/sky/air.ts lineNotch): Hot's camera heads 108
// degrees, so its morning sun stands before the camera, and the day's authored blue stood so pale behind the page's
// big number that the kit's judge of the type read it over its limit with the stage's soft shade at its whole depth.
// The day's gains take a share there, with the sun before the camera alone, and from the sun's own bearing outward
// (the row's side; D2004: the rest of the sky still climbs with the morning; D2018: a wider, softer falloff, toward
// the day's own blue), on Desktop, iPad and iPhone alike (D2004 b). AUTHORED and FITTED
// on the kit's judge; the numbers are in the setting.
import { describe, expect, it } from 'vitest';
import { lineNotch } from '../src/world/sky/air';
import { CLEAR_DAY } from '../src/world/sky/constants';
import { SKY, setSky, skyUniforms } from '../src/world/sky';

const RAD = Math.PI / 180;
const sky = (kind: string, deg: number, layout?: 'desktop' | 'ipad' | 'iphone', behind = false) => {
  const u = skyUniforms();
  setSky(u, { sunDirection: [0, Math.sin(deg * RAD), (behind ? 1 : -1) * Math.cos(deg * RAD)], sunAltitudeDeg: deg, loop01: 0, kind, layout });
  return u;
};
const v = (u: ReturnType<typeof skyUniforms>, name: string) => u[name]!.value as number[];
const row = CLEAR_DAY.byKind.hot!, before = row.before!;

describe('a clear day with the sun before the camera', () => {
  it('is named by Hot alone, for every layout, and asks nothing with the sun behind the camera', () => {
    expect(Object.entries(CLEAR_DAY.byKind).filter(([, r]) => r.before).map(([kind]) => kind)).toEqual(['hot']);
    expect(before.layouts).toBeUndefined();
    expect(before.least).toBe(1);
    expect(before.before!.least).toBeGreaterThan(0);
    expect(before.before!.least).toBeLessThan(1);
  });

  it('hands the sky its share between its heights, whole across the middle two, and leaves the gains alone', () => {
    const [from, low, high, to] = before.before!.deg;
    const least = before.before!.least, mid = (low + high) / 2;
    expect(lineNotch(before, mid, 'desktop', [0, Math.sin(mid * RAD), -Math.cos(mid * RAD)])).toBe(least);
    expect(v(sky('hot', mid, 'desktop'), 'uClearDaySide')[0]).toBe(least);
    // The gains themselves are the row's own with the sun before the camera and behind it alike.
    for (const name of ['uClearDay', 'uClearDayLow']) for (const deg of [from, mid, to + 10]) expect(v(sky('hot', deg, 'desktop'), name), `${name} ${deg}`).toEqual(v(sky('hot', deg, 'desktop', true), name));
    // Outside its heights there is no share.
    for (const deg of [from, from - 4, to, to + 10]) expect(v(sky('hot', deg, 'desktop'), 'uClearDaySide')[0], `${deg}`).toBe(1);
    // It comes in with the day's own blue and no sooner (the row's first height), so it takes nothing from the dawn.
    expect(from).toBeGreaterThanOrEqual(row.sunDeg[0]);
    // In and out by no step: the share falls from the first height to the second and climbs from the third to the fourth.
    let last = 1;
    for (let deg = from; deg <= low; deg += 0.5) { const now = v(sky('hot', deg, 'desktop'), 'uClearDaySide')[0]!; expect(now, `${deg}`).toBeLessThanOrEqual(last); last = now; }
    for (let deg = high; deg <= to; deg += 0.5) { const now = v(sky('hot', deg, 'desktop'), 'uClearDaySide')[0]!; expect(now, `${deg}`).toBeGreaterThanOrEqual(last); last = now; }
    expect(last).toBe(1);
  });

  it('holds the sun\'s side alone: whole within the nearer bearing of the sun\'s, none past the farther', () => {
    const [near, far] = row.side!;
    expect(near).toBeGreaterThanOrEqual(0);
    expect(far).toBeGreaterThan(near);
    expect(far).toBeLessThan(90);
    const mid = (before.before!.deg[1] + before.before!.deg[2]) / 2, side = v(sky('hot', mid, 'desktop'), 'uClearDaySide');
    expect(side[1]!).toBeCloseTo(Math.cos(far * RAD), 12);
    expect(side[2]!).toBeCloseTo(Math.cos(near * RAD), 12);
    expect(side[1]!).toBeLessThan(side[2]!);
    // The shader's own arithmetic, in script: the share by the bearing from the sun's.
    const at = (deg: number) => { const t = Math.min(1, Math.max(0, (Math.cos(deg * RAD) - side[1]!) / (side[2]! - side[1]!))); return 1 - (1 - side[0]!) * t * t * (3 - 2 * t); };
    for (const deg of [0, near / 2, near]) expect(at(deg), `${deg}`).toBeCloseTo(before.before!.least, 12);
    for (const deg of [far, 90, 180]) expect(at(deg), `${deg}`).toBe(1);
    let last = at(near);
    for (let deg = near; deg <= far; deg += 1) { const now = at(deg); expect(now, `${deg}`).toBeGreaterThanOrEqual(last); last = now; }
    // One function, on the clear air alone, and a plain branch that leaves the sky untouched with no share.
    expect(SKY).toContain('vec3 skyDaySide(vec3 up){\n  return uClearDaySide.x < 1.0 ? vec3(1.0) - (vec3(1.0) - uClearDaySide.x * vec3(0.84, 1.0, 1.25)) * smoothstep(uClearDaySide.y, uClearDaySide.z, dot(safeNormalize2(up.xz), safeNormalize2(skySun().xz))) : vec3(1.0);\n}');
    // The held side goes toward the day's own blue, not toward grey, at about an even share's light (Rec. 709).
    const [r, g, b] = CLEAR_DAY.sideHue;
    expect(r).toBeLessThan(g);
    expect(g).toBeLessThan(b);
    expect(0.2126 * r + 0.7152 * g + 0.0722 * b).toBeGreaterThan(0.95);
    expect(0.2126 * r + 0.7152 * g + 0.0722 * b).toBeLessThanOrEqual(1);
    expect(SKY.split('skyDaySide(').length - 1).toBe(2);
  });

  it('leaves Hot\'s own hour, the afternoon and every other kind to the bit, and holds iPad and iPhone as Desktop', () => {
    const mid = (before.before!.deg[1] + before.before!.deg[2]) / 2;
    // The sun behind the camera (Hot's afternoon and its own hour, 11.91 degrees up): no share.
    expect(v(sky('hot', mid, 'desktop', true), 'uClearDaySide')[0]).toBe(1);
    expect(v(sky('hot', 11.91, 'desktop', true), 'uClearDaySide')[0]).toBe(1);
    for (const layout of ['iphone', 'ipad', undefined] as const) expect(v(sky('hot', mid, layout), 'uClearDaySide'), `${layout}`).toEqual(v(sky('hot', mid, 'desktop'), 'uClearDaySide'));
    for (const layout of ['iphone', 'ipad'] as const) expect(v(sky('hot', mid, layout, true), 'uClearDaySide')[0], layout).toBe(1);
    for (const kind of ['sunny', 'cold', 'windy', 'rainbow', 'clear_night']) expect(v(sky(kind, mid, 'desktop'), 'uClearDaySide')[0], kind).toBe(1);
    expect(skyUniforms().uClearDaySide!.value).toEqual([1, 0, 1]);
    expect(v(sky('hot', 60, 'desktop', true), 'uClearDay')).toEqual([...row.deepen]);
  });
});
