import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { WATER } from '../src/world/water/settings';
import { backgroundFrag } from '../src/world/water/shaders';
import { EXPOSURE_CURVE } from '../src/world/sky/constants';
import { TUBE, TUBE_COLOUR_GLSL, TUBE_UNIFORMS_GLSL, tubeDim, tubeLine, tubeShare } from '../src/world/water/tube';

const pipeline = readFileSync('src/world/pipeline.ts', 'utf8');
const scene = readFileSync('src/scenes/tonight/index.ts', 'utf8');
const piece = (x: number, y: number, part: string = TUBE.part) => ({ part, at: { position: [x, y, 0] as const }, box: [0.045, 0.04, 0.04] as const });

describe('Tonight\'s tube on the water: the line the sea is handed (MOTION 7.3)', () => {
  it('reads the stage\'s own parts', () => {
    expect(scene).toContain(`'${TUBE.part}'`);
    expect(scene).toContain(`'${TUBE.goldPart}'`);
  });

  it('is nothing with no tube, and with one piece', () => {
    expect(tubeLine([]).on).toBe(0);
    expect(tubeLine([piece(0, 0.1)]).on).toBe(0);
    expect(tubeLine([piece(0, 0.1, 'glass'), piece(1, 0.1, 'glass')]).on).toBe(0);
  });

  it('runs from the west piece to the east one, whatever their order, and holds the pieces\' heights between', () => {
    const line = tubeLine([piece(1, 0.3), piece(-1, 0.1), piece(0, 0.05)], 5);
    expect(line.on).toBe(1);
    expect([line.x0, line.x1]).toEqual([-1, 1]);
    expect(line.radiusM).toBeCloseTo(0.02, 9);
    [0.1, 0.075, 0.05, 0.175, 0.3].forEach((y, k) => expect(line.ys[k]).toBeCloseTo(y, 9));
  });

  it('is lowest where the tube is lowest and keeps the order of its heights', () => {
    const heights = [0.3, 0.26, 0.2, 0.16, 0.12, 0.1, 0.14, 0.24, 0.36];
    const line = tubeLine(heights.map((y, i) => piece(i, y)), 9);
    expect(line.ys.indexOf(Math.min(...line.ys))).toBe(heights.indexOf(Math.min(...heights)));
    heights.forEach((y, k) => expect(line.ys[k]).toBeCloseTo(y, 9));
  });

  it('gold begins where the sunrise glow stands on the run, and at its own place with none', () => {
    const run = [piece(-2, 0.1), piece(2, 0.1)];
    expect(tubeLine(run).gold).toBe(TUBE.goldNone);
    expect(tubeLine([...run, piece(1, 0.1, TUBE.goldPart)]).gold).toBeCloseTo(0.75, 9);
    expect(tubeLine([...run, piece(9, 0.1, TUBE.goldPart)]).gold).toBe(1);
  });
});

describe('Tonight\'s tube on the water: in the sea\'s own pass', () => {
  const src = backgroundFrag(WATER.trains);

  it('has its uniforms and its piece, after the sea\'s colour and before the horizon\'s row', () => {
    expect(src).toContain(TUBE_UNIFORMS_GLSL);
    expect(src).toContain(`uniform float uTubeY[${TUBE.knots}];`);
    expect(src.indexOf(TUBE_COLOUR_GLSL)).toBeGreaterThan(src.indexOf('uHollowMost'));
    expect(src.indexOf(TUBE_COLOUR_GLSL)).toBeLessThan(src.indexOf('float rowShare'));
  });

  it('reads nothing with no tube: the whole of it stands behind the share', () => {
    const lines = TUBE_COLOUR_GLSL.split('\n').filter((l) => l.trim().length > 0);
    expect(lines[0]).toMatch(/^\s{4}if\(uTube\.w > 0\.0\)\{$/);
    expect(lines[lines.length - 1]).toMatch(/^\s{4}\}$/);
    for (const line of lines.slice(1, -1)) expect(line).toMatch(/^\s{6}/);
  });

  it('pink is at the left, blue in the middle, gold at the right', () => {
    expect(TUBE.pinkEnds[0]).toBeLessThan(TUBE.pinkEnds[1]);
    expect(TUBE.pinkEnds[1]).toBeLessThan(TUBE.goldNone - TUBE.goldLead[0]);
    expect(TUBE.pink[0]).toBeGreaterThan(TUBE.pink[2]);
    expect(TUBE.blue[2]).toBeGreaterThan(TUBE.blue[0]);
    expect(TUBE.gold[0]).toBeGreaterThan(TUBE.gold[1]);
    expect(TUBE.gold[1]).toBeGreaterThan(TUBE.gold[2]);
  });

  it('the pipeline hands the line each frame from the frame\'s own things', () => {
    expect(pipeline).toContain('const tubeOn = tubeLine(frame.objects);');
    expect(pipeline).toContain('uTubeY: { value: new Float32Array(TUBE.knots) }');
  });
});

describe('Tonight\'s tube on the water: one light at every hour (fault row 530)', () => {
  it('is whole at the exposure the gain was set at and under it', () => {
    expect(tubeDim(TUBE.tuned)).toBe(1);
    expect(tubeDim(0.42)).toBe(1);
    expect(tubeDim(Number.NaN)).toBe(1);
  });
  it('falls as the exposure rises, so gain times exposure stands still', () => {
    for (const [, exposure] of EXPOSURE_CURVE.filter(([, e]) => e > TUBE.tuned)) expect(tubeDim(exposure) * exposure).toBeCloseTo(TUBE.tuned, 9);
    const night = Math.max(...EXPOSURE_CURVE.map(([, e]) => e));
    expect(night).toBeGreaterThan(TUBE.tuned * 4); // the night's exposure is many times the tuned one: with no dim the image is a white slab
    expect(tubeDim(night)).toBeLessThan(0.25);
  });
  it('hands nothing with no tube, and the same answer when handed its own answer', () => {
    expect(tubeShare(0, 6)).toBe(0);
    const once = tubeShare(1, 6);
    expect(tubeShare(once, 6)).toBe(once);
    expect(tubeShare(1, TUBE.tuned)).toBe(1);
  });
  it('the pipeline sets the share after the frame\'s exposure is set, and not as a product in place', () => {
    const at = pipeline.indexOf('tube.w = tubeShare(tube.w, postMat.uniforms.uExposure.value as number)');
    const stated = pipeline.indexOf('state(frame.motionBars, worldShownMs(frame)');
    expect(stated).toBeGreaterThan(0);
    expect(at).toBeGreaterThan(stated);
    expect(pipeline).not.toContain('.w *= tubeDim');
  });
});

describe('the tube\'s image adds no light (row 582, ruling D1143: the image is never brighter than the tube it mirrors)', () => {
  const code = TUBE_COLOUR_GLSL.split('\n').map((line) => line.split('//')[0]).join('\n');
  it('lays no light of its own on the sea: no sum into the colour, a mix toward the tube\'s hue at the light\'s own luma', () => {
    expect(code).not.toContain('col +=');
    expect(code).toContain('float lumT = dot(col, vec3(0.2126, 0.7152, 0.0722));');
    expect(code).toContain('col = mix(col, hueT * (lumT / max(dot(hueT, vec3(0.2126, 0.7152, 0.0722)), 1e-4)), tintT);');
    expect(code).toContain('float tintT = min(');
  });
  it('the mix keeps the luma for every hue of the tube and every share', () => {
    const luma = (c: readonly number[]) => 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2];
    for (const hue of [TUBE.pink, TUBE.blue, TUBE.gold]) for (const col of [[0.02, 0.03, 0.05], [0.4, 0.3, 0.1], [1.5, 1.2, 0.9]]) for (const share of [0, 0.3, 1]) {
      const tinted = col.map((v, i) => v + (hue[i] * (luma(col) / luma(hue)) - v) * share);
      expect(luma(tinted)).toBeCloseTo(luma(col), 9);
    }
  });
  it('the share at the image\'s middle is a share, and warm light keeps its colour', () => {
    expect(TUBE.gain).toBeGreaterThan(0);
    expect(TUBE.gain).toBeLessThanOrEqual(1);
    expect(TUBE.warm[0]).toBeGreaterThan(0);
    expect(TUBE.warm[1]).toBeGreaterThan(TUBE.warm[0]);
    expect(code).toContain('(col.r - col.b) / max(max(col.r, max(col.g, col.b)), 1e-4)');
  });
});
