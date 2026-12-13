// The sea with the camera come close (WATER.skyLow, WATER.closeNear; kit/FAULTS.md 72: "the sea is near black
// and flat" in the close-up). On a layout's own screen the camera stands at `camera.now[layout].distanceM` from
// the axis and the read is the old one to the letter; nearer than that, by a smooth share, the sea gives back
// the low sky. In numbers and in the shader's text.
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import config from '../config/showcase.json';
import { backgroundFrag } from '../src/world/water/shaders';
import { WATER } from '../src/world/water/settings';
import { joinShare, joinSteepest } from '../src/world/water/join';
import { DECK } from '../src/world/sky/constants';

const LAYOUTS = ['desktop', 'ipad', 'iphone'] as const;
// The horizon's line in the approved pictures (01 Now, frame 240's pair), x 2 to 12% of the width: the row of the
// steepest fall of luma and that fall in L a row. MEASURED Dec 6.
const PICTURE = { desktop: { row: 988, fallL: 3.7 }, ipad: { row: 938, fallL: 3.7 }, iphone: { row: 1492, fallL: 2.6 } } as const;
const ROWS_OFF_MOST = 8; // the lead, Dec 6, 3:47 AM MT: "within 8"
const FALL_MOST_L = 4.6; // the lead, the same word: "the fall not over 4.6"
// The whole fall across our line, L, from the sky's lowest row to the sea under the join, with the sky's shade 0:
// the drawn fall of the steepest row over that row's share of the join. MEASURED on frame 240, Dec 6: Desktop
// 4.5 / 0.105, iPad 3.7 / 0.126, iPhone 4.2 / 0.125. It moves with the sky's level; read again when that moves.
const LINE_FALL_L = { desktop: 43, ipad: 29.5, iphone: 33.5 } as const;
const CURVE_LEAST = 0.25;
const SHARE_STEPS = 400;

const smooth = (a: number, b: number, x: number): number => { const t = Math.min(Math.max((x - a) / (b - a), 0), 1); return t * t * (3 - 2 * t); };
const closeAt = (camM: number, standM: number): number => smooth(WATER.closeNear[0], WATER.closeNear[1], 1 - Math.min(camM / Math.max(standM, 1e-4), 1));

describe('water-close', () => {
  it('the shader reads the sky lower by the camera\'s nearness and by nothing else', () => {
    const src = backgroundFrag(WATER.trains);
    expect(src).toContain('uniform vec3 uClose;');
    expect(src).toContain('float close = smoothstep(uClose.y, uClose.z, 1.0 - min(length(uCamPos.xz) / max(uClose.x, 1e-4), 1.0));');
    expect(src).toContain('vec3 rSky = close > 0.0 ? safeNormalize(vec3(r.x, r.y * mix(1.0, uSkyLow, close) + uSkyLift * (1.0 - close), r.z))');
    expect(src).toContain(': (uSkyLift > 0.0 ? safeNormalize(vec3(r.x, r.y + uSkyLift, r.z)) : r);'); // no lift: the old read, to the bit
    expect(src).toContain('vec3 sky = skySpan(rSky, uSkySpan)');
  });

  it('the waves\' softening and gains turn by the same nearness: on a screen they are footSoft and chop to the bit', () => {
    const src = backgroundFrag(WATER.trains);
    expect(src).toContain('uniform float uCloseSoft;');
    expect(src).toContain('uniform vec2 uCloseChop;');
    expect(src).toContain(`float footK = mix(${WATER.footSoft.toFixed(2)} * uFootBy, uCloseSoft, close);`);
    expect(WATER.footSoftBy.desktop).toBe(1); expect(WATER.footSoftBy.ipad).toBe(1); expect(WATER.skyLift.desktop).toBe(0); expect(WATER.skyLift.ipad).toBe(0);
    expect(src).toContain('vec2 chop = mix(uChop, uCloseChop, close);');
    // one nearness: declared once, before its first use
    expect(src.split('float close = ').length).toBe(2);
    expect(src.indexOf('float close = ')).toBeLessThan(src.indexOf('float footK = '));
    expect(src).not.toContain(`foot * ${WATER.footSoft.toFixed(2)}`);
    expect(WATER.closeSoft).toBeGreaterThanOrEqual(1); expect(WATER.closeSoft).toBeLessThanOrEqual(WATER.footSoft);
    for (const g of WATER.closeChop) { expect(g).toBeGreaterThan(0); expect(g).toBeLessThan(6); }
  });

  it('the short crests turn to the waves\' own side, one sign for the whole screen, never the sun\'s (fault 166, the fan)', () => {
    const src = backgroundFrag(WATER.trains);
    // The across line is the view's own, turned by nothing: no sign is taken from the sun, so no column of the
    // screen is a seam (fault 166) and no half of it turns against the waves (the fan).
    const from = src.indexOf('vec2 acrossV = vec2(-along.y, along.x);'), to = src.indexOf('sl += along * (mix(uCrest, uCloseCrest, close) * dot(sl, acrossV));');
    expect(from).toBeGreaterThan(0); expect(to).toBeGreaterThan(from);
    expect(src.split('acrossV').length - 1).toBe(2); // made once, read once: nothing turns it between
    expect(src).not.toContain('acrossV *=');
    expect(src.slice(from, to)).not.toContain('uSunDir');
    // The sign is made once, on the water's own line of the pipeline, from the wave list's own heading: 1 or -1 for
    // every heading, and the side on which the turn across adds to the turn along.
    const pipeline = readFileSync('src/world/pipeline.ts', 'utf8');
    const made = /const crestSide = (.+?); \/\/ the water's/.exec(pipeline)?.[1] ?? '';
    expect(made).toBe('Math.sin(windTo) * Math.cos(windTo) < 0 ? -1 : 1');
    const crestSide = (windTo: number): number => (Math.sin(windTo) * Math.cos(windTo) < 0 ? -1 : 1); // the line pinned above
    for (let deg = -180; deg <= 180; deg += 1) {
      const a = (deg * Math.PI) / 180, side = crestSide(a);
      expect(Math.abs(side)).toBe(1);
      expect(Math.abs(Math.cos(a) + side * Math.sin(a))).toBeGreaterThanOrEqual(Math.abs(Math.cos(a) - side * Math.sin(a)) - 1e-12);
    }
    // The showcase's waves (rainbow's wind and heading: the wave list is made once from them) turn to the left.
    const kind = config.kinds.rainbow;
    expect(crestSide(((kind.windFromDeg + 180 - kind.headingDeg) * Math.PI) / 180)).toBe(-1);
    // Both shares carry it.
    expect(pipeline).toContain('uCrest: { value: WATER.crestAcross[layout] * crestSide }');
    expect(pipeline).toContain('uCloseCrest: { value: WATER.closeCrest * crestSide }');
    expect(pipeline.indexOf('const crestSide =')).toBeGreaterThan(pipeline.indexOf('const windTo = rad(kind.windFromDeg + 180 - kind.headingDeg);'));
    expect(pipeline).toContain('waveTrains(windTo, loopSec, seed, MOTION.g, MOTION.S, WATER.slopeFall[l], [WATER.swellM[l], ...WATER.longestM.slice(1)]), trains = trainsOf(layout);');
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

  it('the join: the sea passes into the sky\'s lowest row over a named share of the frame\'s height', () => {
    const src = backgroundFrag(WATER.trains);
    expect(src).toContain('uniform float uHorizonSoft;');
    expect(src).toContain('float joinAt = (-d.y / max(dot(d.xz, safeNormalize2(-uCamWorld[2].xz)), 1e-4)) / max(2.0 * uInvProj[1][1] * uHorizonSoft * (1.0 + '); // then the close widening (tests/water-close-sky.test.ts), exactly 1 at rest
    // The joint with the sky (Dec 6): the join's target takes the sky's own fall at the row, and its way down has a named power.
    expect(src).toContain(`float skyFoot = 1.0 - ${DECK.seaEdgeShade.toFixed(4)} * uBreakShape.z;`);
    expect(src).toContain('uniform float uHorizonCurve;');
    expect(src).toContain('if(joinAt < 1.0) col = mix(skySoft(safeNormalize(vec3(d.x, uHorizonRow.z, d.z))) * skyFoot, col, smoothstep(0.0, 1.0, safePow(joinAt, uHorizonCurve)));');
    expect(WATER.horizonRowUp).toBe(0); // row and join are read where the sky's fall is whole
    // the power by layout (the lead, Dec 6, 4:11 AM MT: the bound moved from over 0.5 to over 0.25)
    for (const layout of LAYOUTS) { expect(WATER.horizonCurve[layout]).toBeGreaterThan(CURVE_LEAST); expect(WATER.horizonCurve[layout]).toBeLessThanOrEqual(1); }
    expect(WATER.horizonRowFall).toBeGreaterThanOrEqual(0); expect(WATER.horizonRowFall).toBeLessThanOrEqual(1);
    // the join lies under the horizon's own row share (it does not reach the plates)
    // by layout; never deeper than 0.012 of the frame's height (31 rows of iPhone's 2556: far over the plates' row)
    for (const layout of LAYOUTS) { expect(WATER.horizonSoft[layout]).toBeGreaterThan(0); expect(WATER.horizonSoft[layout]).toBeLessThan(0.012); }
    expect(readFileSync(new URL('../src/world/pipeline.ts', import.meta.url), 'utf8')).toContain('uHorizonSoft: { value: WATER.horizonSoft[layout] }, uHorizonCurve: { value: WATER.horizonCurve[layout] }');
  });

  it('the join alone (the sky\'s shade 0): each layout\'s steepest row stands within 8 rows of the picture\'s, and is no harder than the fall allowed', () => {
    for (const layout of LAYOUTS) {
      const size = config.sizes[layout];
      const horizonRow = config.camera.now[layout].horizonY * size.pixelRatio;
      const { row, rise } = joinSteepest(horizonRow, size.picture.height, WATER.horizonSoft[layout], WATER.horizonCurve[layout]);
      expect(Math.abs(row - PICTURE[layout].row)).toBeLessThanOrEqual(ROWS_OFF_MOST);
      expect(row).toBeGreaterThanOrEqual(Math.floor(horizonRow)); // never over the line: the sea is dark from its own first row
      expect(rise * LINE_FALL_L[layout]).toBeLessThanOrEqual(FALL_MOST_L);
      // the old join (a plain smoothstep) stood lower on every size
      expect(joinSteepest(horizonRow, size.picture.height, WATER.horizonSoft[layout], 1).row).toBeGreaterThan(row);
    }
    // what the bound keeps out: iPhone and iPad at Desktop's power stand more than 8 rows under the picture's row
    for (const layout of ['ipad', 'iphone'] as const) {
      const size = config.sizes[layout];
      const old = joinSteepest(config.camera.now[layout].horizonY * size.pixelRatio, size.picture.height, WATER.horizonSoft[layout], WATER.horizonCurve.desktop);
      expect(Math.abs(old.row - PICTURE[layout].row)).toBeGreaterThan(ROWS_OFF_MOST);
    }
  });

  it('the join\'s share: none at the line, whole at its foot, never falling on the way', () => {
    for (const layout of LAYOUTS) {
      const curve = WATER.horizonCurve[layout];
      expect(joinShare(0, curve)).toBe(0); expect(joinShare(1, curve)).toBe(1); expect(joinShare(-1, curve)).toBe(0); expect(joinShare(2, curve)).toBe(1);
      let last = 0;
      for (let k = 0; k <= SHARE_STEPS; k++) { const s = joinShare(k / SHARE_STEPS, curve); expect(s).toBeGreaterThanOrEqual(last); last = s; }
    }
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
