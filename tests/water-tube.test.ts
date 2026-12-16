import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { WATER } from '../src/world/water/settings';
import { backgroundFrag } from '../src/world/water/shaders';
import * as tubeModule from '../src/world/water/tube';
import { TUBE, TUBE_COLOUR_GLSL, TUBE_UNIFORMS_GLSL, tubeLine } from '../src/world/water/tube';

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

describe('Tonight\'s tube on the water: one light at every hour, with no dial by the exposure (fault rows 530 and 582)', () => {
  it('has no dim by the frame\'s exposure left: the image is a tint of the sea\'s own light, which the exposure already carries', () => {
    expect(Object.keys(tubeModule)).not.toContain('tubeDim');
    expect(Object.keys(tubeModule)).not.toContain('tubeShare');
    expect(Object.keys(TUBE)).not.toContain('tuned');
  });
  // RESTATED on the lab branch only (D2182, a LOOK): before it the sea read the tube's share only as there or not there
  // (uTube.w named once, as the switch). The share is now also how far the tube is here as glass, and the tint goes by it:
  // named twice, the switch and the tint's share, and by nothing else. It is no dial by the exposure.
  it('the sea reads the tube\'s share as the switch and as the tint\'s share by the tube\'s glass, and nowhere else', () => {
    expect(TUBE_COLOUR_GLSL.split('uTube.w').length - 1).toBe(2);
    expect(TUBE_COLOUR_GLSL).toContain('if(uTube.w > 0.0){');
    expect(TUBE_COLOUR_GLSL).toContain('grazeT * grazeT), 1.0) * uTube.w;');
  });
  it('the line\'s share is the tube\'s glass share: whole at rest, the glass times the opacity in a move, nothing with the glass gone', () => {
    const at = (arrival?: { glass: number; opacity: number }) => tubeLine([{ ...piece(-1, 0.1), arrival }, { ...piece(1, 0.3), arrival }]).on;
    expect(at()).toBe(1);
    expect(at({ glass: 0.5, opacity: 1 })).toBe(0.5);
    expect(at({ glass: 0.5, opacity: 0.5 })).toBe(0.25);
    expect(at({ glass: 0, opacity: 1 })).toBe(0);
  });
  it('two tubes in one frame: the share is the greater of the two; one tube gives its own, as before', () => {
    const tube = (x: number, glass: number) => [{ ...piece(x - 1, 0.1), arrival: { glass, opacity: 1 } }, { ...piece(x + 1, 0.3), arrival: { glass, opacity: 1 } }];
    expect(tubeLine([...tube(0, 0.2), ...tube(0.5, 0.7)]).on).toBe(0.7);
    expect(tubeLine([...tube(0.5, 0.7), ...tube(0, 0.2)]).on).toBe(0.7);
    expect(tubeLine(tube(0, 0.2)).on).toBe(0.2);
    expect(tubeLine(tube(0, 0.7)).on).toBe(0.7);
  });
  it('the pipeline hands the share once, with the line, and nothing changes it by the exposure after', () => {
    expect(pipeline).toContain('tubeOn.z, tubeOn.on);');
    expect(pipeline).not.toContain('tubeShare');
    expect(pipeline).not.toContain('tubeDim');
    expect(pipeline.split('uTube.value').length - 1).toBe(1);
  });
});

describe('the tube\'s image adds no light (row 582, ruling D1143: the image is never brighter than the tube it mirrors)', () => {
  const code = TUBE_COLOUR_GLSL.split('\n').map((line) => line.split('//')[0]).join('\n');
  it('lays no light of its own on the sea: the one sum into the colour is the lift toward the mirror\'s own read, then a mix toward the tube\'s hue at the light\'s own luma', () => {
    expect(code.split('col +=').length - 1).toBe(1);
    expect(code).toContain('col += max(m.rgb - col * m.a, 0.0) * (');
    expect(code.indexOf('col += max(m.rgb - col * m.a, 0.0) * (')).toBeLessThan(code.indexOf('float lumT ='));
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
  it('the lift is a share of the way to the mirror\'s whole read: a channel never stands over the greater of the sea\'s and the mirrored tube\'s (D1169)', () => {
    expect(TUBE.lift).toBeGreaterThan(0);
    expect(TUBE.lift).toBeLessThanOrEqual(1);
    expect(code).toContain('(m.r - m.b) / max(max(m.r, max(m.g, m.b)), 1e-4)'); // warm mirror light (the bead's gold) is not lifted
    for (const sea of [0.01, 0.2, 0.9]) for (const tube of [0, 0.05, 0.4, 1.3]) for (const share of [0, 0.5, 1]) {
      const lifted = sea + Math.max(tube - sea * 1, 0) * (TUBE.lift * share); // where the mirror reads the tube whole (its alpha 1)
      expect(lifted).toBeLessThanOrEqual(Math.max(sea, tube) + 1e-12);
      expect(lifted).toBeGreaterThanOrEqual(sea);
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
