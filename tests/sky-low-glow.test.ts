// The low glow on the horizon (D148): authored, a painted light of the approved pictures, not physics. A band that
// only adds, in the colour of the model's own sun through the far air turned by an authored tint (D158), whose place,
// reach, height, gain and tint are given by layout; one smooth fall with no flat top, behind the bank's cloud. With no layout given it is off, so a caller that does not name one draws the sky as it was.
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { SKY } from '../src/world/sky/shaders';
import { LOW_GLOW } from '../src/world/sky/constants';
import { setSky, skyUniforms } from '../src/world/sky';
import { sunInStage } from '../src/world/light/bodies';
import { SHOWCASE_PLACE } from '../src/world/light/settings';
import showcase from '../config/showcase.json';

const DEG = 180 / Math.PI;
const kind = showcase.kinds.rainbow as { testTime: string; headingDeg: number };
const sun = sunInStage(Date.parse(kind.testTime), SHOWCASE_PLACE, kind.headingDeg);
const stateOf = (layout?: string) => ({ sunDirection: sun.direction, sunAltitudeDeg: sun.altitudeDeg, loop01: 0, kind: 'rainbow', layout });
const three = (v: unknown): number[] => Array.from(v as number[]);

describe('the authored low glow', () => {
  it('is off where no layout is given, and off for a layout it does not know', () => {
    const u = skyUniforms();
    setSky(u, stateOf());
    expect(three(u.uLowGlowGain.value)).toEqual([0, 0, 0]);
    setSky(u, stateOf('watch'));
    expect(three(u.uLowGlowGain.value)).toEqual([0, 0, 0]);
  });

  it('hands each layout its own numbers, the gain turned by the layout tint', () => {
    const u = skyUniforms();
    for (const layout of ['desktop', 'ipad', 'iphone']) {
      const g = LOW_GLOW.byLayout[layout];
      setSky(u, stateOf(layout));
      expect(three(u.uLowGlow.value)).toEqual([g.atDeg, g.reachDeg, g.heightDeg]);
      expect(three(u.uLowGlowGain.value)).toEqual(g.tint.map((t) => g.gain * t));
      expect(g.tint.every((t) => t >= 0)).toBe(true);
      expect(g.gain).toBeGreaterThan(0);
      expect(g.reachDeg).toBeGreaterThan(0);
      expect(g.heightDeg).toBeGreaterThan(0);
    }
  });

  it('stands left of the heading, on the side of the sun, at or inside the left edge of its frame', () => {
    expect(sun.direction[0]).toBeLessThan(0);
    const sizes = showcase.sizes as Record<string, { width: number }>;
    const focal = showcase.camera.focalPx as Record<string, number>;
    for (const layout of ['desktop', 'ipad', 'iphone']) {
      const half = Math.atan(sizes[layout].width / 2 / focal[layout]) * DEG;
      const g = LOW_GLOW.byLayout[layout];
      expect(g.atDeg).toBeLessThan(0);
      expect(-g.atDeg).toBeLessThan(half + 1);
    }
  });

  it('only adds, in the colour of the sun at the low cloud after the low air, and only where the kind has a break', () => {
    const body = SKY.slice(SKY.indexOf('vec3 skyGlow(vec3 d){'), SKY.indexOf('vec4 skyBody('));
    expect(body).toContain('skyBandSun() * exp(-skyLowExt() *');
    expect(body).toContain('uBreakShape.z');
    expect(body).not.toMatch(/-\s*skyBandSun|1\.0 - body/);
    const blend = SKY.slice(SKY.indexOf('vec4 skyBody('));
    expect(blend).toContain('+ skyGlow(up) * (1.0 - ');
  });

  it('falls smoothly up and to both sides from one foot, with no flat top and no step (D158)', () => {
    const body = SKY.slice(SKY.indexOf('vec3 skyGlow(vec3 d){'), SKY.indexOf('vec4 skyBody('));
    expect(body).not.toContain('smoothstep');
    expect(body).toContain('float r = length(vec2(az / max(uLowGlow.y, 1e-2), el / max(uLowGlow.z, 1e-2)));');
    const fall = (r: number) => Math.exp(-0.5 * Math.pow(r, LOW_GLOW.fall));
    let last = fall(0);
    expect(last).toBe(1);
    for (let r = 0.1; r <= 3; r += 0.1) { const v = fall(r); expect(v).toBeLessThan(last); last = v; }
    expect(last).toBeLessThan(0.001);
  });

  it('lies behind the bank where the layout says so: the cloud on the line of sight hides it, in the per ray sky and in the panorama', () => {
    const u = skyUniforms();
    for (const layout of ['desktop', 'ipad', 'iphone']) {
      const g = LOW_GLOW.byLayout[layout];
      expect(g.behindCloud).toBeGreaterThanOrEqual(0);
      expect(g.behindCloud).toBeLessThanOrEqual(1);
      setSky(u, stateOf(layout));
      expect(three(u.uLowGlowHide.value)[0]).toBe(g.behindCloud);
    }
    expect(LOW_GLOW.byLayout.ipad.behindCloud).toBe(1);
    setSky(u, stateOf());
    expect(three(u.uLowGlowHide.value)).toEqual([0, 0, 0]);
    const blend = SKY.slice(SKY.indexOf('vec4 skyBody('));
    expect(blend).toContain('skyGlow(up) * (1.0 - uLowGlowHide.x * cloud.a)');
    const src = readFileSync(new URL('../src/world/sky/panorama.ts', import.meta.url), 'utf8');
    expect(src).toContain('gl_FragColor = skyBody(d, 0.0, pass);');
  });

  it('is in the panorama too, so the glass and the rain see what the sea sees', () => {
    const src = readFileSync(new URL('../src/world/sky/panorama.ts', import.meta.url), 'utf8');
    expect(src).toContain('gl_FragColor = skyBody(d, 0.0, pass);');
    expect(src).toContain("'uLowGlow', 'uLowGlowGain', 'uLowGlowHide'");
  });

  it('is one sky (D158): the panorama stores what the per ray sky draws, but for the disc of the sun', () => {
    const src = readFileSync(new URL('../src/world/sky/panorama.ts', import.meta.url), 'utf8');
    const frag = src.slice(src.indexOf('const PANO_FRAG'), src.indexOf('const SKY_NAMES'));
    expect(frag).toContain('gl_FragColor = skyBody(d, 0.0, pass);');
    expect(frag).not.toMatch(/skyAir\(|skyCloud\(|skyLow\(|skyGlow\(/);
    const blend = SKY.slice(SKY.indexOf('vec3 skyBlend('), SKY.indexOf('vec3 skyColor('));
    expect(blend).toContain('vec4 body = skyBody(up, soft, pass);');
    expect(blend).toContain('return body.rgb + disc * pass;');
    const body = SKY.slice(SKY.indexOf('vec4 skyBody('), SKY.indexOf('vec3 skyBlend('));
    expect(body).toContain('vec3 direct = skyUnderLit(up, even);');
    expect(body).not.toContain('uSunCol');
  });

  it.todo('one band in the azimuth of the world for all three layouts: the approved pictures disagree (iPad 01 wants its peak 14 degrees left of the heading, where Desktop 01 has none)');
});
