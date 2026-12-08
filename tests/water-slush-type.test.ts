import { describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { PerspectiveCamera, Vector3 } from 'three';
import type { WorldShade } from '../src/core/frame';
import { WATER } from '../src/world/water/settings';
import { backgroundFrag } from '../src/world/water/shaders';
import { SLUSH, slushPads, slushSizes } from '../src/world/water/slush';

// The pads of slush keep off the type (the lead's fault and ruling of Dec 8, 2026, 8:05 AM MT: iPhone Now under
// snow, the ring's label 80% at hour 10 stood on a pad, 0.176 over its ink's 0.099). A pad gives up its SIZE where
// type stands at its own middle on the frame, read from the frame's own blocks through the stage's one reader
// (`shadeStandsAt`, src/world/shared/shade.ts). No pad is cut by an edge: the size is one number a pad.
describe('the pads of slush keep off the type', () => {
  const W = 393, H = 852;
  const cam = new PerspectiveCamera(30, W / H, 0.05, 50);
  cam.position.set(0, 0.12, 1.6); cam.lookAt(0, 0.1, 0);
  const field = { x: 0, y: 0, z: 0.36 };
  const pads = slushPads();
  /** A pad's middle on the frame, CSS px from its top left, as the sea's camera sees it. */
  const seen = (i: number): [number, number] => {
    cam.updateMatrixWorld();
    const at = new Vector3(field.x + pads[i]![0] * field.z, 0, field.y + pads[i]![1] * field.z).project(cam);
    return [(at.x + 1) / 2 * W, (1 - at.y) / 2 * H];
  };
  const shadeAt = (i: number, share?: number, off = 0): WorldShade => {
    const [x, y] = seen(i);
    return { blocks: [{ rect: { x: x - 15 + off, y: y - 50, width: 30, height: 60 }, limit: 0.099, ...(share === undefined ? {} : { share }) }], keep: [], fallPx: 98.25, depth: 0 };
  };
  // The pad the fault names by its place: the one farthest to the right but one.
  const k = 12;

  it('a pad whose middle stands on a label\'s block is gone, and every pad clear of the block is whole', () => {
    const sizes = slushSizes(shadeAt(k), field, cam, W, H, []);
    expect(sizes.length).toBe(SLUSH.pads);
    expect(sizes[k]).toBe(0);
    const [bx, by] = seen(k);
    pads.forEach((_, i) => {
      const [x, y] = seen(i);
      const off = Math.hypot(Math.max(Math.abs(x - bx) - 15, 0), Math.max(y - (by + 10), by - 50 - y, 0));
      if (off > 40) expect(sizes[i]).toBe(1); // 40 px: farther than the widest pad's reach on this frame and the clear ground
    });
    expect(sizes.filter((size) => size === 1).length).toBeGreaterThan(SLUSH.pads / 2);
  });

  it('with no shade, and with a shade of no blocks, every pad is whole', () => {
    expect(slushSizes(null, field, cam, W, H, [])).toEqual(pads.map(() => 1));
    expect(slushSizes({ blocks: [], keep: [], fallPx: 98.25, depth: 0 }, field, cam, W, H, [])).toEqual(pads.map(() => 1));
  });

  it('a pad leaves as a label arrives: its size falls by the block\'s own share, with no step', () => {
    const at = (share: number) => slushSizes(shadeAt(k, share), field, cam, W, H, [])[k]!;
    expect(at(0)).toBe(1);
    expect(at(0.25)).toBeCloseTo(0.75, 9);
    expect(at(0.5)).toBeCloseTo(0.5, 9);
    expect(at(1)).toBe(0);
    for (let s = 0; s < 1; s += 0.05) expect(at(s) - at(s + 0.05)).toBeLessThan(0.0500001);
  });

  it('and by place: whole from its own reach and the clear ground off the block, smaller nearer, never over the block', () => {
    let before = 0;
    for (let off = 15; off <= 80; off += 0.5) { // the block's left edge moves away to the right of the pad's middle
      const size = slushSizes(shadeAt(k, undefined, off), field, cam, W, H, [])[k]!;
      expect(size).toBeGreaterThanOrEqual(before); // level or growing, never back
      expect(size - before).toBeLessThan(0.2);      // no step in half a pixel of travel
      before = size;
    }
    expect(before).toBe(1);
    expect(slushSizes(shadeAt(k, undefined, 15), field, cam, W, H, [])[k]).toBe(0); // its middle on the block's edge
  });

  it('is read through the stage\'s one reader, with no arithmetic of blocks of its own, no clock and no random number', () => {
    const file = readFileSync('src/world/water/slush.ts', 'utf8');
    expect(file).toContain("import { shadeStandsAt } from '../shared/shade';");
    expect(file.split('shadeStandsAt(').length - 1).toBe(1);
    expect(file).not.toMatch(/\.blocks|\.rect\b|Math\.random|Date\.now|performance\.now/);
  });

  it('the sea\'s text takes a pad\'s three half sizes and its water line times its size, and passes over a pad too small to see', () => {
    const src = backgroundFrag(WATER.trains);
    expect(src).toContain(`uniform float uPadSize[${SLUSH.pads}];`);
    expect(src).toContain(') * uPadSize[i];');
    expect(src).toContain(`if(uPadSize[i] < ${SLUSH.sizeLeast.toFixed(4)}) continue;`);
    expect(src).toContain('sLine = max(sLine, uPadSize[i] * exp(');
    expect(src.split('uPadSize').length - 1).toBe(4);
  });

  it('the pipeline hands the sizes by one list and one call, where the fall of snow is', () => {
    const pipeline = readFileSync('src/world/pipeline.ts', 'utf8');
    expect(pipeline).toContain('uPadSize: { value: slushWhole() }');
    expect(pipeline.split('slushSizes(').length - 1).toBe(1);
    expect(pipeline).toContain('if (fall) slushSizes(frame.shade, field, cam, frame.format.width, frame.format.height, bgMat.uniforms.uPadSize.value);');
  });

  it('the pipeline brings the slush\'s file after the sea\'s shaders, so the page keeps that file\'s place in its order', () => {
    // MEASURED Dec 8, 2026 on tree 34 at e7133835: the line among the water's other lines, before the shaders', moved the
    // slush's file in the page and cost 297 B as sent (789 against 492 over the tree) with not one byte more written.
    const pipeline = readFileSync('src/world/pipeline.ts', 'utf8');
    const shaders = pipeline.indexOf("from './water/shaders';"), slush = pipeline.indexOf("from './water/slush';");
    expect(shaders).toBeGreaterThan(0);
    expect(slush).toBeGreaterThan(shaders);
    expect(pipeline.split("from './water/slush';").length - 1).toBe(1);
  });

  it('has settings in their ranges', () => {
    expect(SLUSH.clearPx).toBeGreaterThan(0); expect(SLUSH.clearPx).toBeLessThanOrEqual(24);
    expect(SLUSH.sizeLeast).toBeGreaterThan(0); expect(SLUSH.sizeLeast).toBeLessThanOrEqual(0.1);
  });
});
