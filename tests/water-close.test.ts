// The sea with the camera come close (WATER.skyLow, WATER.closeNear; kit/FAULTS.md 72: "the sea is near black
// and flat" in the close-up). On a layout's own screen the camera stands at `camera.now[layout].distanceM` from
// the axis and the read is the old one to the letter; nearer than that, by a smooth share, the sea gives back
// the low sky. In numbers and in the shader's text.
import { describe, expect, it } from 'vitest';
import config from '../config/showcase.json';
import { backgroundFrag } from '../src/world/water/shaders';
import { GLINT, WATER } from '../src/world/water/settings';

const smooth = (a: number, b: number, x: number): number => { const t = Math.min(Math.max((x - a) / (b - a), 0), 1); return t * t * (3 - 2 * t); };
const closeAt = (camM: number, standM: number): number => smooth(WATER.closeNear[0], WATER.closeNear[1], 1 - Math.min(camM / Math.max(standM, 1e-4), 1));

describe('water-close', () => {
  it('the shader reads the sky lower by the camera\'s nearness and by nothing else', () => {
    const src = backgroundFrag(WATER.trains);
    expect(src).toContain('uniform vec3 uClose;');
    expect(src).toContain('float close = smoothstep(uClose.y, uClose.z, 1.0 - min(length(uCamPos.xz) / max(uClose.x, 1e-4), 1.0));');
    expect(src).toContain('vec3 rSky = close > 0.0 ? safeNormalize(vec3(r.x, r.y * mix(1.0, uSkyLow, close), r.z)) : r;');
    expect(src).toContain('vec3 sky = skySpan(rSky, uSkySpan)');
  });

  it('the waves\' softening and gains turn by the same nearness: on a screen they are footSoft and chop to the bit', () => {
    const src = backgroundFrag(WATER.trains);
    expect(src).toContain('uniform float uCloseSoft;');
    expect(src).toContain('uniform vec2 uCloseChop;');
    expect(src).toContain(`float footK = mix(${WATER.footSoft.toFixed(2)}, uCloseSoft, close);`);
    expect(src).toContain('vec2 chop = mix(uChop, uCloseChop, close);');
    // one nearness: declared once, before its first use
    expect(src.split('float close = ').length).toBe(2);
    expect(src.indexOf('float close = ')).toBeLessThan(src.indexOf('float footK = '));
    expect(src).not.toContain(`foot * ${WATER.footSoft.toFixed(2)}`);
    expect(WATER.closeSoft).toBeGreaterThanOrEqual(1); expect(WATER.closeSoft).toBeLessThanOrEqual(WATER.footSoft);
    for (const g of WATER.closeChop) { expect(g).toBeGreaterThan(0); expect(g).toBeLessThan(6); }
  });

  it('the swell and the short crests with the camera close are read by the same nearness and not on a screen', () => {
    const src = backgroundFrag(WATER.trains);
    expect(src).toContain('uniform vec4 uSwell; uniform vec2 uSwellAt;');
    expect(src).toContain('if(close > 0.0){\n      mat2 turn = mat2(uSwell.z, uSwell.w, -uSwell.w, uSwell.z);');
    expect(src).toContain('sl += (slS * turn) * (close * uSwell.y / float(FOOTA) / ');
    expect(src).toContain('sl += along * (mix(uCrest, uCloseCrest, close) * dot(sl, acrossV));');
    expect(WATER.closeSwell.timesLonger).toBeGreaterThan(1); expect(WATER.closeSwell.timesLonger).toBeLessThanOrEqual(8);
    expect(WATER.closeSwell.gain).toBeGreaterThan(0); expect(WATER.closeSwell.gain).toBeLessThan(6);
    expect(Math.abs(WATER.closeSwell.turnDeg)).toBeGreaterThan(5); expect(Math.abs(WATER.closeSwell.turnDeg)).toBeLessThan(45);
    expect(WATER.closeCrest).toBeGreaterThanOrEqual(0); expect(WATER.closeCrest).toBeLessThanOrEqual(1);
  });

  it('the landing\'s glint is read from the ring\'s own stamp (D88: no second mechanism), guarded, by named settings', () => {
    const src = backgroundFrag(WATER.trains);
    expect(src).toContain('uniform vec3 uGlint;');
    expect(src).toContain(`for(int k = 1; k <= ${GLINT.taps}; k++){`);
    expect(src).toContain(`glintAt += pow(max(textureLod(uRings, q, 0.0).z, 0.0), ${GLINT.narrow.toFixed(1)})`);
    expect(src).toContain('if(tk > 1e-5 && q.x > 0.0 && q.x < 1.0 && q.y > 0.0 && q.y < 1.0)');
    // it reads no texture but the rings' (no copy of any body, no new pass)
    const from = src.indexOf('float glintAt = 0.0;'); const to = src.indexOf('col += crownCol * (uGlint.y');
    expect(from).toBeGreaterThan(0); expect(to).toBeGreaterThan(from);
    expect(src.slice(from, to).match(/texture(2D|Lod)?\((\w+)/g)).toEqual(['textureLod(uRings']);
    expect(GLINT.reachShare).toBeGreaterThan(0); expect(GLINT.reachShare).toBeLessThanOrEqual(0.1);
    expect(Number.isInteger(GLINT.taps)).toBe(true); expect(GLINT.taps).toBeGreaterThanOrEqual(4); expect(GLINT.taps).toBeLessThanOrEqual(16);
    expect(GLINT.gain).toBeGreaterThan(0); expect(GLINT.broken).toBeGreaterThanOrEqual(0); expect(GLINT.narrow).toBeGreaterThanOrEqual(1);
  });

  it('the join: the sea passes into the sky\'s lowest row over a named share of the frame\'s height', () => {
    const src = backgroundFrag(WATER.trains);
    expect(src).toContain('uniform float uHorizonSoft;');
    expect(src).toContain('float joinAt = (-d.y / max(dot(d.xz, safeNormalize2(-uCamWorld[2].xz)), 1e-4)) / max(2.0 * uInvProj[1][1] * uHorizonSoft, 1e-9);');
    expect(src).toContain('if(joinAt < 1.0) col = mix(skySoft(safeNormalize(vec3(d.x, uHorizonRow.z, d.z))), col, smoothstep(0.0, 1.0, joinAt));');
    expect(WATER.horizonSoft).toBeGreaterThan(0); expect(WATER.horizonSoft).toBeLessThan(0.03);
    // the join lies under the horizon's own row share (it does not reach the plates)
    for (const layout of ['desktop', 'ipad', 'iphone'] as const) expect(WATER.horizonSoft).toBeLessThan(Math.max(WATER.horizonRow[layout][0], 0.01) + 1e-9);
  });

  it('on every layout\'s own screen, and farther, the close read is exactly nothing', () => {
    for (const layout of ['desktop', 'ipad', 'iphone'] as const) {
      const stand = config.camera.now[layout].distanceM;
      expect(closeAt(stand, stand)).toBe(0);
      expect(closeAt(stand * 3, stand)).toBe(0);
      expect(closeAt(stand * (1 - WATER.closeNear[0]), stand)).toBe(0);
    }
  });

  it('nearer it rises without a step and is whole by the second nearness; the numbers are in bounds', () => {
    expect(WATER.closeNear[0]).toBeGreaterThan(0);
    expect(WATER.closeNear[1]).toBeGreaterThan(WATER.closeNear[0] + 0.05);
    expect(WATER.closeNear[1]).toBeLessThan(1);
    for (const layout of ['desktop', 'ipad', 'iphone'] as const) {
      const stand = config.camera.now[layout].distanceM;
      expect(WATER.skyLow[layout]).toBeGreaterThan(0.1); expect(WATER.skyLow[layout]).toBeLessThanOrEqual(1);
      let last = 0;
      for (let cam = stand; cam >= 0; cam -= stand / 400) { const c = closeAt(cam, stand); expect(c).toBeGreaterThanOrEqual(last - 1e-12); expect(c - last).toBeLessThan(0.02); last = c; }
      expect(last).toBe(1);
      expect(closeAt(stand * (1 - WATER.closeNear[1]), stand)).toBeCloseTo(1, 9);
    }
  });
});
