// A body leaves and arrives evenly (the lead's order of work: "every move of the vapour that still cuts in one frame on
// main"; LAND's find of Dec 12, 2026 on main 761a8e00, Places to Now: the jars' clouds stood plain at a vapour share
// of 0.067 and were gone four instants on). The share came off the density alone (vWall), and a thick body's cover
// hardly falls until the share is next to nothing. The body's answer now carries the share squared as well.
import { describe, expect, it } from 'vitest';
import { VAPOUR_FRAG } from '../src/world/glass/vapour';
import { VAPOUR, updateVapourUniforms, vapourUniforms } from '../src/world/vapour';
import { goneOf } from '../src/world/vapour/parts';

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
    // (restated Dec 14, 2026, D1637, LAB: the share is now times what the camera's tilt leaves of it; see the tilt below)
    expect(VAPOUR_FRAG).toContain('float vThin(){ return uVOwn > 0.5 ? 1.0 - clamp(uVArrival.y, 0.0, 1.0) * (1.0 - vTilt()) : 0.0; }');
  });

  it("leaves with the camera's tilt too (the lead's ruling D1637, Dec 14, LAB): the sculpture's fill whole on a level view, less in a line as the camera tilts down, none at the bank's own degrees; a free body takes none of it", () => {
    // the tilt is read off the view's own matrix in the body's text, once, so no line of the drawer's hands it
    expect(VAPOUR_FRAG.split('float vTilt(){').length).toBe(2);
    expect(VAPOUR_FRAG).toContain('uniform float uVTilt;');
    expect(VAPOUR_FRAG).toContain('if(vTiltAt < 0.0) vTiltAt = uVTilt > 0.0 ? clamp(safeAtan(abs(viewMatrix[1][2]), length(vec2(viewMatrix[0][2], viewMatrix[2][2]))) * 57.29578 / uVTilt, 0.0, 1.0) : 0.0;');
    // off the density by vThin (above), and squared off the march's whole answer, once, as a body's arrival is
    const march = VAPOUR_FRAG.indexOf('vec4 marchVapour('), last = VAPOUR_FRAG.indexOf('return vec4(col, 1.0 - Tc) * (tiltStay * tiltStay);');
    expect(last).toBeGreaterThan(march);
    expect(VAPOUR_FRAG.split('tiltStay * tiltStay').length).toBe(2);
    expect(VAPOUR_FRAG.slice(march, last)).toContain('float tiltStay = 1.0 - vTilt();');
    // the same figure in plain numbers: the drawer's camera is turned -pitch about x (YXZ), so the view's back axis rises by sin(pitch)
    const tilt = (deg: number, yaw: number, gone: number): number => { const p = deg * Math.PI / 180, y = yaw * Math.PI / 180, up = Math.sin(p), flat = Math.hypot(Math.cos(p) * Math.sin(y), Math.cos(p) * Math.cos(y)); return gone > 0 ? Math.min(1, Math.max(0, Math.atan2(Math.abs(up), flat) * 57.29578 / gone)) : 0; };
    const gone = VAPOUR.bodies['fog-bank']!.gone!;
    expect(gone).toBe(60);
    expect(tilt(0, 0, gone)).toBe(0);
    expect(tilt(60, 0, gone)).toBeCloseTo(1, 6); expect(tilt(75, 0, gone)).toBe(1);
    expect(tilt(30, 0, gone)).toBeCloseTo(goneOf(gone, 30), 6); expect(tilt(30, 25, gone)).toBeCloseTo(goneOf(gone, 30), 6);
    for (let deg = 0; deg < 60; deg += 0.25) expect(tilt(deg + 0.25, 0, gone) - tilt(deg, 0, gone)).toBeCloseTo(0.25 / 60, 6);
    expect(tilt(60, 0, 0)).toBe(0);
    // the sculpture's uniforms hold the bank's degrees; a free body's hold 0 (its own row thins it, ../src/world/vapour/body.ts)
    const u = vapourUniforms({ seed: 1, widthM: 1, lowM: 0, heightM: 1 }, { noise: { value: null }, blue: { value: null } });
    expect(u.uVTilt!.value).toBe(0);
    updateVapourUniforms(u, { kind: 'fog' }); expect(u.uVTilt!.value).toBe(60);
    updateVapourUniforms(u, { kind: 'fog', free: true }); expect(u.uVTilt!.value).toBe(0);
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
