// The sun's ball behind the place lines (src/world/sky/constants.ts SUN_BALL; LAB ONLY, D2073 part 3 and D2088 part
// 2): on Desktop, Hot, with the sun before the camera, the disc of the sharp sky's own draw is taken out of the sky's
// light while it climbs through the place block and laid on after the type's field as a dim ball with no rim, and
// nothing else changes. D2100: the ball at its floor is white and has a glow of its own. D2138: the glow has an end
// and is held down softly toward the type, a share of it staying there.
// AUTHORED; held to the kit's judge of the type.
import { describe, expect, it } from 'vitest';
import { lineNotch } from '../src/world/sky/air';
import { AIR, SUN_BALL } from '../src/world/sky/constants';
import { SKY } from '../src/world/sky/shaders';
import { setSky, skyUniforms } from '../src/world/sky';
import showcase from '../config/showcase.json';

const RAD = Math.PI / 180;
const less = (kind: string, deg: number, layout?: 'desktop' | 'ipad' | 'iphone', behind = false) => {
  const u = skyUniforms();
  setSky(u, { sunDirection: [0, Math.sin(deg * RAD), (behind ? 1 : -1) * Math.cos(deg * RAD)], sunAltitudeDeg: deg, loop01: 0, kind, layout });
  return u.uDiscLess!.value as number;
};

describe('the sun\'s ball behind the place lines', () => {
  const row = SUN_BALL.byKind.hot!;
  const [from, low, high, to] = row.before!.deg;

  it('is one row, Hot\'s, on Desktop alone and with the sun before the camera alone', () => {
    expect(Object.keys(SUN_BALL.byKind)).toEqual(['hot']);
    expect(row.layouts).toEqual(['desktop']); expect(row.least).toBe(1);
    // Restated on D2088 part 2 (old: a least over 0 and under 1, the ball left white at over 1 of the direct light):
    // the whole disc is taken, and the ball laid on in its place is under 1 of the direct light at its floor.
    expect(row.before!.least).toBe(0);
    expect(from).toBeLessThan(low); expect(low).toBeLessThan(high); expect(high).toBeLessThan(to);
    // Restated on D2100 (old: 'expect(AIR.discGain * SUN_BALL.floor).toBeLessThan(1)', a ball under 1 of the direct
    // light, which read as a daytime moon): the ball at its floor is white, over 1 at its middle (half the floor).
    expect(SUN_BALL.floor).toBeLessThan(1); expect(AIR.discGain * SUN_BALL.floor / 2).toBeGreaterThan(1);
    expect(SUN_BALL.cross).toBeGreaterThan(0); expect(SUN_BALL.cross).toBeLessThan(1);
  });

  it('takes nothing outside its heights, on another layout, behind the camera or in another kind', () => {
    for (const deg of [-18, 0, 9, from, to, 30, 60]) expect(less('hot', deg, 'desktop')).toBe(0);
    for (const deg of [low, (low + high) / 2, high]) {
      expect(less('hot', deg, 'desktop')).toBeCloseTo(1 - row.before!.least, 12);
      expect(less('hot', deg, 'desktop', true)).toBe(0);
      for (const layout of ['ipad', 'iphone', undefined] as const) expect(less('hot', deg, layout)).toBe(0);
      for (const kind of ['clear', 'blizzard', 'dust', 'smoke']) expect(less(kind, deg, 'desktop')).toBe(0);
    }
  });

  it('goes and comes back with no turn between', () => {
    let last = 0;
    for (let deg = from; deg <= low + 1e-9; deg += (low - from) / 40) { const v = less('hot', deg, 'desktop'); expect(v).toBeGreaterThanOrEqual(last - 1e-12); last = v; }
    for (let deg = high; deg <= to + 1e-9; deg += (to - high) / 40) { const v = less('hot', deg, 'desktop'); expect(v).toBeLessThanOrEqual(last + 1e-12); last = v; }
    expect(less('hot', 18.03, 'desktop')).toBeCloseTo(1 - lineNotch(row, 18.03, 'desktop', [0, Math.sin(18.03 * RAD), -Math.cos(18.03 * RAD)]), 12);
  });

  it('is taken by the sharp sky\'s own draw alone: the shader ties it to the stars flag', () => {
    const glsl: string = SKY;
    expect(glsl).toContain('uniform float uDiscLess;');
    // Restated on D2100 (old: 2): the glow's walk of the blocks asks it once more.
    expect(glsl.split('uDiscLess').length - 1).toBe(3);
    // Restated on D2088 part 2 (old: '(1.0 - uDiscLess * stars)' on the disc's own line).
    expect(glsl).toContain('float less = uDiscLess * stars,');
  });

  it('lays the taken disc on after the type\'s field, and nothing with nothing taken', () => {
    const glsl: string = SKY;
    // Restated on D2100 (old: 'vec3 skySunOff = vec3(0.0);' and 'return mix(col, bare, open) + skySunOff;'): the
    // ball's own glow is declared and laid on beside it.
    expect(glsl).toContain('vec3 skySunOff = vec3(0.0), skySunAura = vec3(0.0);');
    expect(glsl.split('skySunOff').length - 1).toBe(3);
    // Restated on D2138 (old: 'skySunAura * (1.0 - by);', the glow shut whole where type stands): a share of it stays.
    expect(glsl).toContain('return mix(col, bare, open) + skySunOff + skySunAura * (1.0 - ' + String(1 - SUN_BALL.glowKeep) + ' * by);');
    // With nothing taken the hand-over's two shares are 1 of the sky's own disc and 0 of the ball.
    // Restated on D2138, 3 (old: "'skySunOff = min(less * ' + String(1 / SUN_BALL.cross) + '.0, 1.0)'", the ball laid
    // on at up to the whole disc's brightness, whose bloom was wider than main's): it ends at the share `whole`.
    expect(SUN_BALL.whole).toBeGreaterThan(SUN_BALL.floor); expect(SUN_BALL.whole).toBeLessThanOrEqual(1);
    expect(glsl).toContain('skySunOff = min(less * ' + String(SUN_BALL.whole / SUN_BALL.cross) + ', ' + String(SUN_BALL.whole) + ') * exp(-' + String(Math.log(SUN_BALL.whole / SUN_BALL.floor)) + ' * dim) * disc * pass;');
    expect(glsl).toContain('disc * pass * max(1.0 - less * ' + String(1 / SUN_BALL.cross) + '.0, 0.0)');
  });

  it('gives the ball a glow of its own only as it is dimmed, with an end, held down softly toward the type\'s blocks', () => {
    const glsl: string = SKY;
    expect(SUN_BALL.glow).toBeGreaterThan(0); expect(SUN_BALL.glow).toBeLessThan(1);
    expect(SUN_BALL.glowFall).toBeGreaterThan(0); expect(SUN_BALL.glowOff).toBeGreaterThan(0);
    // D2138: a share of the glow stays in the type's ground, so the ball and its glow are one body there.
    expect(SUN_BALL.glowKeep).toBeGreaterThan(0); expect(SUN_BALL.glowKeep).toBeLessThan(1);
    // The fall toward the type is a width and not the block's edge: wider than the glow's own reach on Desktop.
    expect(SUN_BALL.glowOff).toBeGreaterThan(showcase.camera.focalPx.desktop / SUN_BALL.glowFall);
    // Nothing with nothing taken: the glow is by `dim`, 0 until the whole disc has changed hands.
    // Restated on D2138 (old: 'skySunAura = uSunSeen * (G * dim * exp(-F * sqrt(max(2.0 - 2.0 * mu, 0.0)))', a fall with
    // no end, by `dim` once): the glow ends 1 / glowFall radians from the ball's middle and goes by `dim` twice.
    expect(glsl).toContain('float end = dim * max(1.0 - ' + SUN_BALL.glowFall.toFixed(1) + ' * sqrt(max(2.0 - 2.0 * mu, 0.0)), 0.0);');
    expect(glsl).toContain('skySunAura = uSunSeen * (' + String(SUN_BALL.glow) + ' * end * end * (1.0 - soft)) * pass;');
    expect(glsl.split('skySunAura').length - 1).toBe(3);
    // The blocks are walked only in a frame whose row takes the disc.
    expect(glsl).toContain('if(uDiscLess > 0.0){');
    expect(glsl).toContain('by = max(by, uSoftShadeBlockShares[i] * softShadeNear(softShadeOff(p, uSoftShadeBlocks[i]), ' + SUN_BALL.glowOff.toFixed(1) + '));');
  });
});
