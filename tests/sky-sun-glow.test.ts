// The warm light in the middle of a kind's sky (src/world/sky/constants.ts SUN_GLOW; air.ts sunGlow). Found Dec 12,
// 2026 on main 98f95558 beside the approved Showcase Hot: the picture's middle is a blown gold, a third of the frame
// wide, and ours was one even amber from side to side.
import { describe, expect, it } from 'vitest';
import { DECK_WALL, SUN_GLOW } from '../src/world/sky/constants';
import { sunGlow } from '../src/world/sky/air';
import { SKY, setSky, skyUniforms } from '../src/world/sky';
import { sunInStage } from '../src/world/light/bodies';
import { SHOWCASE_PLACE } from '../src/world/light/settings';
import showcase from '../config/showcase.json';

const config = showcase as unknown as { kinds: Record<string, { testTime: string; headingDeg: number }> };

const RAD = Math.PI / 180;
const row0 = SUN_GLOW.byKind.hot!.sunDeg[0];
// The sun straight behind the camera at rest (the evening of the picture), and straight before it.
const at0 = (deg: number): [number, number, number] => [0, Math.sin(deg * RAD), Math.cos(deg * RAD)];
const before = (deg: number): [number, number, number] => [0, Math.sin(deg * RAD), -Math.cos(deg * RAD)];
const glow = (kind: string, deg: number, layout?: string) => { const u = skyUniforms(); setSky(u, { sunDirection: at0(deg), sunAltitudeDeg: deg, loop01: 0, kind, layout }); return u.uSunGlow.value as number[]; };

describe('the warm light in the middle of a kind\'s sky', () => {
  it('only a named kind has it, whole at its own hour, and every other kind\'s is 0, 0, 0', () => {
    expect(Object.keys(SUN_GLOW.byKind)).toEqual(['hot']);
    expect(glow('hot', SUN_GLOW.levelDeg)).toEqual([...SUN_GLOW.byKind.hot!.light]);
    for (const kind of ['sunny', 'cold', 'windy', 'haze', 'dust', 'smoke', 'fog', 'rainbow', 'thunderstorm', 'clear_night']) expect(glow(kind, SUN_GLOW.levelDeg), kind).toEqual([0, 0, 0]);
    expect(skyUniforms().uSunGlow.value).toEqual([0, 0, 0]);
  });

  it('comes and goes with the kind\'s own sun heights: none in the night, none at a high noon, never more than at its own hour', () => {
    const row = SUN_GLOW.byKind.hot!, whole = row.light[0];
    for (const deg of [-30, -13, row.sunDeg[0], row.sunDeg[3], 45, 73.7]) expect(sunGlow('hot', deg).light, `${deg}`).toEqual([0, 0, 0]);
    let last = 0;
    for (const deg of [2, 3, 4.5, row.sunDeg[1]]) { const v = sunGlow('hot', deg).light[0]!; expect(v, `${deg}`).toBeGreaterThan(last); expect(v).toBeLessThanOrEqual(whole); last = v; }
    expect(sunGlow('hot', SUN_GLOW.levelDeg).light[0]!).toBeCloseTo(whole, 12);
    expect(sunGlow('hot', 16).light[0]!).toBeLessThan(whole);
    expect(sunGlow('hot', 16).light[0]!).toBeGreaterThan(0);
    // Its upper heights are its amber's own (DECK_WALL), so the two come together; its lower ones stand over the line,
    // so no gold stands in the violet of the dusk or of the dawn.
    expect(row.sunDeg.slice(2)).toEqual((DECK_WALL.byKind.hot.sun ?? []).slice(2));
    expect(row.sunDeg[0]).toBeGreaterThan(0);
    for (const deg of [-0.8, 0, 1]) expect(sunGlow('hot', deg).light, `${deg}`).toEqual([0, 0, 0]);
  });

  it('is the evening\'s: whole with the sun behind the camera, none with the sun itself before it', () => {
    const whole = SUN_GLOW.byKind.hot!.light;
    expect(sunGlow('hot', SUN_GLOW.levelDeg, null, at0(SUN_GLOW.levelDeg)).light).toEqual([...whole]);
    expect(sunGlow('hot', SUN_GLOW.levelDeg, null, before(SUN_GLOW.levelDeg)).light).toEqual([0, 0, 0]);
    expect(sunGlow('hot', SUN_GLOW.levelDeg, null, [1, Math.sin(SUN_GLOW.levelDeg * RAD), 0]).light[0]!).toBeGreaterThan(0); // abeam: between the two
    expect(sunGlow('hot', SUN_GLOW.levelDeg, null, [1, Math.sin(SUN_GLOW.levelDeg * RAD), 0]).light[0]!).toBeLessThan(whole[0]);
    expect(SUN_GLOW.behind[0]).toBeLessThan(SUN_GLOW.behind[1]);
    // The kind's own hour and place: the sun behind the camera, the light whole to the exposure's share. The same day's 7:00 AM: none.
    const kind = config.kinds.hot!;
    const own = sunInStage(Date.parse(kind.testTime), SHOWCASE_PLACE, kind.headingDeg);
    expect(own.direction[2]).toBeGreaterThan(0);
    expect(sunGlow('hot', own.altitudeDeg, null, own.direction).light[0]!).toBeGreaterThan(0.95 * whole[0]);
    const morning = sunInStage(Date.parse(kind.testTime) - 12.25 * 3600e3, SHOWCASE_PLACE, kind.headingDeg);
    expect(morning.altitudeDeg).toBeGreaterThan(row0);
    expect(morning.altitudeDeg).toBeLessThan(SUN_GLOW.byKind.hot!.sunDeg[3]);
    expect(sunGlow('hot', morning.altitudeDeg, null, morning.direction).light).toEqual([0, 0, 0]);
  });

  it('stands at an authored place in the frame\'s rest heading, over the line, as a direction of length 1', () => {
    const row = SUN_GLOW.byKind.hot!, at = sunGlow('hot', SUN_GLOW.levelDeg).at;
    expect(Math.hypot(at[0], at[1], at[2])).toBeCloseTo(1, 12);
    expect(at[1]).toBeCloseTo(Math.sin(row.upDeg * RAD), 12);
    expect(at[2]).toBeLessThan(0); // before the camera at rest
    expect(row.upDeg).toBeGreaterThan(0);
    const u = skyUniforms(); setSky(u, { sunDirection: at0(SUN_GLOW.levelDeg), sunAltitudeDeg: SUN_GLOW.levelDeg, loop01: 0, kind: 'hot' });
    expect(u.uSunGlowAt.value).toEqual([...at]);
  });

  it('is warm, a core inside a wide bell, and only adds where the uniform is over 0', () => {
    const row = SUN_GLOW.byKind.hot!.light;
    expect(row[0]).toBeGreaterThan(row[1]);
    expect(row[1]).toBeGreaterThan(row[2]);
    for (const i of [0, 1]) expect(SUN_GLOW.coreDeg[i]!).toBeLessThan(SUN_GLOW.wideDeg[i]!);
    expect(SUN_GLOW.wideDeg[0]).toBeLessThan(SUN_GLOW.wideDeg[1]); // taller than wide, so its flank ends before the page's soft shade begins
    expect(SUN_GLOW.coreDeg[0]).toBeLessThan(SUN_GLOW.coreDeg[1]);
    for (const c of SUN_GLOW.core) expect(c).toBeGreaterThan(0);
    expect(SUN_GLOW.hid).toBeGreaterThanOrEqual(0);
    expect(SUN_GLOW.hid).toBeLessThanOrEqual(1);
    expect(SKY.split('uSunGlow').length - 1).toBe(8); // its declaration (the light and its place), the place read twice for each of its two angles, the bells' light, and the seen sky's last line
    expect(SKY).toContain('(uSunGlow.x > 0.0 ? skySunGlow(up) * (1.0 - ');
    expect(SKY).toContain('float az = (safeAtan(d.x, -d.z) - safeAtan(uSunGlowAt.x, -uSunGlowAt.z)) * ');
    expect(SKY).toContain('float el = (safeAtan(d.y, length(d.xz)) - safeAtan(uSunGlowAt.y, length(uSunGlowAt.xz))) * ');
  });

  it('a layout\'s own share lessens the whole and no more', () => {
    for (const [layout, share] of Object.entries(SUN_GLOW.byLayout)) {
      expect(share).toBeGreaterThanOrEqual(0);
      expect(share).toBeLessThanOrEqual(1);
      expect(glow('hot', SUN_GLOW.levelDeg, layout)[0]!).toBeCloseTo(SUN_GLOW.byKind.hot!.light[0] * share, 12);
    }
    // iPhone has none of it (the hour ring's labels stand round the showcase): light 0, 0, 0, so its sky is as it was to the bit.
    expect(SUN_GLOW.byLayout.iphone).toBe(0);
    expect(glow('hot', SUN_GLOW.levelDeg, 'iphone')).toEqual([0, 0, 0]);
    expect(SUN_GLOW.byLayout.ipad).toBeGreaterThan(0);
  });
});
