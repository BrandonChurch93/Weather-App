// THE TOP'S LINES NO WIDER THAN THE PICTURE CAN TELL IN THE FRAME DRAWN (src/world/land/reach.ts; fault 177's tail a second
// time, Dec 12, 2026). SEEN live: the Map's land a white slab through the first third of a move between two sizes (Desktop
// to iPhone), where a pixel of the frame held about 12 texels of the top's picture and the picture can tell 5.65. What this
// guards: the drawer's own reckoning of the texels to a pixel is the glass's, the widths are whole wherever the picture can
// tell, and beyond that the outer width is inside the reach, so the picture's floor is never read as a line.
import { describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { framePx, linesKept, linesKeptInFrame, mostTexelsToAPixel, REACH_KEPT, texelsToAPixel } from '../src/world/land/reach';
import { TOP_PICTURE } from '../src/world/land/settings';
import { ROOT } from './land-shared';

// A frame that looks straight down on the stage's level: x to the right, z down the frame, `span` metres across both ways.
const down = (span: number): number[] => [2 / span, 0, 0, 0, 0, 0, 0, 0, 0, -2 / span, 0, 0, 0, 0, 0, 1];
// A picture one metre wide and deep, its middle on the stage's middle: u = x + 0.5, v = z + 0.5 (column-major).
const uv = [1, 0, 0, 0, 1, 0, 0.5, 0.5, 1];

describe('the texels a pixel of the frame holds, as the glass reckons them', () => {
  it('a picture of 2,048 texels seen 1,024 px wide holds 2 texels to a pixel, by the root of the two ways', () => {
    expect(texelsToAPixel(uv, [2048, 2048], down(1), [1024, 1024], 0, 0, 0)).toBeCloseTo(2, 6);
    expect(texelsToAPixel(uv, [2048, 512], down(1), [1024, 1024], 0.2, 0, -0.1)).toBeCloseTo(1, 6);
  });

  it('a point outside the frame or behind the eye gives none, and the most over the picture is the frame\'s own', () => {
    expect(texelsToAPixel(uv, [2048, 2048], down(1), [1024, 1024], 0.6, 0, 0)).toBeNull();
    const behind = down(1); behind[15] = -1;
    expect(texelsToAPixel(uv, [2048, 2048], behind, [1024, 1024], 0, 0, 0)).toBeNull();
    // The whole picture in a tenth of the frame's width: ten times the texels to a pixel.
    expect(mostTexelsToAPixel(uv, [2048, 2048], down(10), [1024, 1024], 0)).toBeCloseTo(20, 5);
    // Seen so large that only its middle is in the frame: the middle answers.
    expect(mostTexelsToAPixel(uv, [2048, 2048], down(0.25), [1024, 1024], 0)).toBeCloseTo(0.5, 6);
    // A matrix that lies flat reads nothing.
    expect(mostTexelsToAPixel([0, 0, 0, 0, 0, 0, 0, 0, 1], [2048, 2048], down(1), [1024, 1024], 0)).toBe(0);
  });
});

describe('the share of their widths the lines keep', () => {
  const reach = TOP_PICTURE.bellTexels * Math.sqrt(Math.log(255)), outer = TOP_PICTURE.linePx[1];

  it('whole wherever the picture can tell: every texel count up to the reach kept over the outer width', () => {
    for (const texels of [0, 0.45, 1.3, 3, (REACH_KEPT * reach) / outer]) expect(linesKept(texels, TOP_PICTURE.bellTexels, outer)).toBe(1);
  });

  it('at 12 texels to a pixel the outer width is drawn in to 0.9 of what the picture can tell, and the inner by the same share', () => {
    const kept = linesKept(12, TOP_PICTURE.bellTexels, outer);
    expect(kept).toBeCloseTo((REACH_KEPT * reach) / 12 / outer, 12);
    expect(kept).toBeGreaterThan(0.42); expect(kept).toBeLessThan(0.43);
    // The picture's floor (1 of 255) stands at the reach over the texels to a pixel, pixels: beyond the outer width drawn.
    expect(outer * kept).toBeLessThan(reach / 12);
    // The widths never grow and never go under nothing, however small the land is drawn.
    for (const texels of [6, 12, 50, 1e4]) { const share = linesKept(texels, TOP_PICTURE.bellTexels, outer); expect(share).toBeGreaterThan(0); expect(share).toBeLessThan(1); expect(outer * share).toBeLessThan(reach / texels); }
  });
});

describe('the pixels of the frame drawn into', () => {
  it('the bound target\'s where there is one, else the frame\'s size by its ratio', () => {
    expect(framePx({ getRenderTarget: () => ({ width: 786, height: 1704 }) }, { width: 393, height: 852, pixelRatio: 1 })).toEqual([786, 1704]);
    expect(framePx({ getRenderTarget: () => null }, { width: 393, height: 852, pixelRatio: 1.5 })).toEqual([589.5, 1278]);
    expect(framePx({}, { width: 1408, height: 792, pixelRatio: 2 })).toEqual([2816, 1584]);
  });
});

describe('the drawer\'s one call', () => {
  const identity = { elements: [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1] }, outer = TOP_PICTURE.linePx[1], format = { width: 1024, height: 1024, pixelRatio: 1 };
  it('the projection times the view is the frame\'s: the land a tenth of the frame wide keeps the share of 20 texels to a pixel', () => {
    // The view shrinks the stage ten times; the projection looks down.
    const view = { elements: [0.1, 0, 0, 0, 0, 0.1, 0, 0, 0, 0, 0.1, 0, 0, 0, 0, 1] };
    expect(linesKeptInFrame({ elements: uv }, [2048, 2048], { projectionMatrix: { elements: down(1) }, matrixWorldInverse: view }, {}, format, 0, TOP_PICTURE.bellTexels, outer)).toBeCloseTo(linesKept(20, TOP_PICTURE.bellTexels, outer), 9);
    expect(linesKeptInFrame({ elements: uv }, [2048, 2048], { projectionMatrix: { elements: down(1) }, matrixWorldInverse: identity }, {}, format, 0, TOP_PICTURE.bellTexels, outer)).toBe(1);
  });

  it('whole where a thing is not handed: no picture, no camera, no renderer', () => {
    const eye = { projectionMatrix: { elements: down(10) }, matrixWorldInverse: identity };
    expect(linesKeptInFrame(null, [2048, 2048], eye, {}, format, 0, 2.4, outer)).toBe(1);
    expect(linesKeptInFrame({ elements: uv }, null, eye, {}, format, 0, 2.4, outer)).toBe(1);
    expect(linesKeptInFrame({ elements: uv }, [2048, 2048], null, {}, format, 0, 2.4, outer)).toBe(1);
    expect(linesKeptInFrame({ elements: uv }, [2048, 2048], {}, {}, format, 0, 2.4, outer)).toBe(1);
    expect(linesKeptInFrame({}, [2048, 2048], eye, null, format, 0, 2.4, outer)).toBe(1);
    expect(linesKeptInFrame({ elements: uv }, [2048, 2048], eye, null, format, 0, 2.4, outer)).toBeLessThan(1);
  });
});

describe('both of the land\'s drawers draw their lines in by it', () => {
  it('the country and the Storm\'s piece set both widths by the share, each frame, by the frame\'s own view', () => {
    for (const file of ['src/world/land/index.ts', 'src/world/land/storm.ts']) {
      const text = readFileSync(join(ROOT, file), 'utf8');
      expect(text).toContain('const reach = linesKeptInFrame(one.topUv, one.topSize, pass.camera, context.renderer, format, one.wallM, ');
      expect(text).toMatch(/linePx\.set\([^;]*\* perDevice \* reach, [^;]*\* perDevice \* reach\);/);
    }
  });
});
