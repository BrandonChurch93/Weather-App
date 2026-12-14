// The snow gives way to type (kit/spec/SCREENS.md 8, "Legibility over any sky"; the lead's rulings of Dec 8, 2026, 8:05 and
// 9:56 AM MT). A flake gives up its size by where the type stands at its own place on the frame, read from the frame's soft
// shade blocks through the one reader (`shadeStandsAt` of src/world/shared/shade.ts, by import), the fall its own reach on the
// frame: it is scaled whole, never cut at an edge. A small far fleck keeps whole on type, so no box is cut in the stream.
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import type { WorldFrame, WorldShadeBlock } from '../src/core/frame';
import { shadeStandsAt } from '../src/world/shared/shade';
import { flakeKeeps } from '../src/world/weather/parts';
import { SNOW } from '../src/world/weather/settings';

// A level eye: 1,000 CSS px of focal length, the axis at x 600, the horizon's row at y 400.
const FOCAL = 1000, AXIS = 600, HORIZON = 400, eye = [0.5, 0.3, 2] as const;
const frameOf = (blocks: WorldShadeBlock[] | null): WorldFrame =>
  ({ camera: { focalPx: FOCAL, axisX: AXIS, horizonY: HORIZON }, shade: blocks && { blocks, keep: [], fallPx: 198, depth: 0 } }) as unknown as WorldFrame;
/** A flake in the world that stands at a place of the frame, `sizePx` CSS px tip to tip there, `deep` metres before the eye, under a view turned by `turn`. */
const flakeAtPx = (px: number, py: number, sizePx: number, deep = 2, turn = 0) =>
  ({ x: eye[0] + deep * ((px - AXIS) / FOCAL + turn), y: eye[1] - (deep * (py - HORIZON)) / FOCAL, z: eye[2] - deep, sizeM: (sizePx * deep) / FOCAL });
const block: WorldShadeBlock = { rect: { x: 500, y: 300, width: 200, height: 40 }, limit: 0.183 };
const [least, whole] = SNOW.type.px, reach = SNOW.type.reach;

describe('the snow before type', () => {
  it('keeps every flake whole where no type stands: no shade, no block, or a reach away from a block', () => {
    const large = whole / reach + 5;
    expect(flakeKeeps(frameOf(null), eye, 0, flakeAtPx(600, 320, large))).toBe(1);
    expect(flakeKeeps(frameOf([]), eye, 0, flakeAtPx(600, 320, large))).toBe(1);
    for (const [px, py] of [[700 + reach * large, 320], [500 - reach * large, 320], [600, 300 - reach * large], [600, 340 + reach * large], [40, 700]] as const)
      expect(flakeKeeps(frameOf([block]), eye, 0, flakeAtPx(px, py, large))).toBeCloseTo(1, 9);
  });

  it('draws no large flake on a block and brings it back evenly over its own reach, with no step at either end', () => {
    const large = whole / reach + 5, frame = frameOf([block]);
    for (const [px, py] of [[600, 320], [501, 301], [699, 339]] as const) expect(flakeKeeps(frame, eye, 0, flakeAtPx(px, py, large))).toBeCloseTo(0, 9);
    let last = 0;
    for (let i = 1; i <= 40; i++) {
      const now = flakeKeeps(frame, eye, 0, flakeAtPx(700 + (i / 40) * reach * large, 320, large));
      expect(now).toBeGreaterThanOrEqual(last); expect(now - last).toBeLessThan(0.08); // no step: the flake is scaled whole, a little a place
      last = now;
    }
    expect(last).toBeCloseTo(1, 9);
    const half = flakeKeeps(frame, eye, 0, flakeAtPx(700 + (reach * large) / 2, 320, large));
    expect(half).toBeGreaterThan(0.2); expect(half).toBeLessThan(0.8);
  });

  it('lets a small flake cross the type whole, and a flake between the two numbers give way in part: no box is cut in the fall', () => {
    const frame = frameOf([block]);
    expect(flakeKeeps(frame, eye, 0, flakeAtPx(600, 320, least / reach))).toBe(1);
    expect(flakeKeeps(frame, eye, 0, flakeAtPx(600, 320, least / reach / 2))).toBe(1);
    expect(flakeKeeps(frame, eye, 0, flakeAtPx(600, 320, (least + whole) / 2 / reach))).toBeCloseTo(0.5, 9);
    expect(flakeKeeps(frame, eye, 0, flakeAtPx(600, 320, whole / reach))).toBeCloseTo(0, 9);
    // One pair of CSS px for every layout (the lead's rulings of 9:56 and 11:17 AM MT: 6 and 12), the reach a flake's own sizes.
    expect(SNOW.type.px).toEqual([6, 12]); expect(reach).toBe(2);
  });

  it('counts a driven fleck\'s lens in its reach: it gives way by the size it is drawn at, its own and what its layer\'s lens adds (D795)', () => {
    const frame = frameOf([block]), small = least / reach / 2, at = flakeAtPx(600, 320, small), lensOf = (px: number) => (px * 2) / FOCAL;
    // Alone the fleck crosses the type whole; with a lens that takes its reach to the second number it gives way whole, half way between by half.
    expect(flakeKeeps(frame, eye, 0, at)).toBe(1); expect(flakeKeeps(frame, eye, 0, at, 0)).toBe(1);
    expect(flakeKeeps(frame, eye, 0, at, lensOf(whole / reach - small))).toBeCloseTo(0, 9);
    expect(flakeKeeps(frame, eye, 0, at, lensOf((least + whole) / 2 / reach - small))).toBeCloseTo(0.5, 9);
    // The same as a flake of the two sizes together, at any place.
    for (const [px, py] of [[600, 320], [712, 320], [480, 290]] as const) expect(flakeKeeps(frame, eye, 0, flakeAtPx(px, py, 4), lensOf(9))).toBeCloseTo(flakeKeeps(frame, eye, 0, flakeAtPx(px, py, 13)), 9);
    // Every layer has a lens of its own, the nearest the widest.
    const lens = SNOW.driving.layers.blurM; expect(lens.length).toBe(SNOW.driving.layers.atM.length); for (const one of lens) expect(one).toBeGreaterThan(0); expect(Math.max(...lens)).toBe(lens[0]);
  });

  it('follows a block that stands in part, and reads the flake\'s place as the eye sees it at any depth and under a turned view', () => {
    const large = whole / reach + 5;
    expect(flakeKeeps(frameOf([{ ...block, share: 0.5 }]), eye, 0, flakeAtPx(600, 320, large))).toBeCloseTo(0.5, 9);
    expect(flakeKeeps(frameOf([{ ...block, share: 0 }]), eye, 0, flakeAtPx(600, 320, large))).toBe(1);
    const frame = frameOf([block]);
    for (const [deep, turn] of [[0.7, 0], [9, 0], [2, 0.2], [4.5, -0.35]] as const) for (const [px, py] of [[600, 320], [712, 320], [600, 352], [480, 290], [300, 100]] as const) {
      const shade = frame.shade!;
      // The one reader, with the flake's reach for the fall: the drawer's own number is this and nothing else.
      expect(flakeKeeps(frame, eye, turn, flakeAtPx(px, py, large, deep, turn))).toBeCloseTo(1 - shadeStandsAt({ ...shade, fallPx: reach * large }, px, py), 9);
    }
  });

  it('is read by the drawer for the open fall before a level eye alone, the flake scaled whole by it, and through the one reader by import', () => {
    const code = readFileSync('src/world/weather/parts.ts', 'utf8');
    expect(code).toContain("import { shadeStandsAt } from '../shared/shade';");
    expect(code).toContain('const keeps = air.view && !inBox ? flakeKeeps(frame, air.eye, air.view[2], now, air.driving ? SNOW.driving.layers.blurM[now.layer]! : 0) : 1;'); // not a box under a cloud on the Map
    // A driven fleck that keeps a half or less is not drawn (the lead's ruling of Dec 8, 2026, 1:28 PM MT: scaled down under it, it
    // drew as a bright point beside the type); a flake of the falling snow is scaled down to nothing as before.
    expect(code).toContain('if (!(keeps > (air.driving ? SNOW.type.fleck : 0))) continue;');
    expect(SNOW.type.fleck).toBe(0.5);
    expect(code).toContain('* now.grown * (inBox ? (air.driving ? set.size : SNOW.gap.size * SNOW.gap.layoutSize[frame.format.layout] * mix(SNOW.gap.fleck.sizes, Math.min(Math.max(((now.z - gapBox.z) / gapBox.d - SNOW.gap.depth[0]) / (SNOW.gap.depth[1] - SNOW.gap.depth[0]), 0), 1))) * boxed : 1 - boxed) * keeps;');
    expect(code.split('shadeStandsAt(').length - 1).toBe(1); // one call, no copy of the reader's lines
    expect(code).not.toMatch(/softShade|fallPx: (?!reachPx)/);
  });
});
