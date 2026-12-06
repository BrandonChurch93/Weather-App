// The soft shade (kit/spec/SCREENS.md 8, the second of the three means; the lead's ruling of 4:20 AM MT, Dec 6, 2026): the seam
// (`WorldFrame.shade`), the one field (`src/world/shared/shade.ts`: the chunk and the script model that mirrors it) and the stage's
// word (`src/scenes/shade.ts`). The field is the block's depth inside a block, 0 in a keep-out, and falls over `fallPx` with no step.
// Deep by day in the seven bright kinds alone. No drawer reads it yet.
import { describe, expect, it } from 'vitest';
import { parseAddress } from '../src/app/address';
import type { AppConfig, Layout } from '../src/core/config';
import type { FrameRect, WorldFrame, WorldShade, WorldShadeBlock } from '../src/core/frame';
import { stageFrame } from '../src/scenes';
import { SCULPTURE_ID } from '../src/scenes/plates';
import { shadeDayShare } from '../src/scenes/shade';
import { SHADE_WHOLE_SUN_DEG } from '../src/scenes/settings';
import { sunPosition } from '../src/data/astro';
import { DAY_SUN_ALTITUDE_DEG } from '../src/data/astro/settings';
import { SHADE_BLOCKS_MOST, SHADE_GLSL, SHADE_KEEPS_MOST, shadeFieldAt, shadeUniforms } from '../src/world/shared/shade';
import { readJson, sources } from './helpers';

const config = readJson<AppConfig>('config/showcase.json');
const rows = (config.look as unknown as { shade: { fallShare: number; kinds: string[]; depthMost: number } }).shade;
const LAYOUTS: Layout[] = ['desktop', 'ipad', 'iphone'];
const DENVER = { id: 'denver-co', latDeg: 39.7392, lonDeg: -104.9903, heightM: 1609, utcOffsetMinutes: -360 };
/** The showcase's own instant (the sun up over Denver) and that place's midnight, six hours on. */
const DAY_MS = Date.parse(config.showcase.moment);
const NIGHT_MS = Date.parse('2026-06-19T07:00:00Z');
/** SCREENS 8: the ground's largest luminance under white type for 4.5 to 1. */
const UNDER_WHITE = 0.183;
/** The seven kinds SCREENS 8 names as bright behind type. */
const SEVEN = ['sunny', 'hot', 'snow', 'blizzard', 'fog', 'haze', 'dust'];
/** How near two ways to the same number agree. */
const CLOSE = 1e-12;
/** The step the field is walked at, CSS px: one pixel and its neighbour. */
const PX = 1;

function frameOf(layout: Layout, address: string, worldMs = DAY_MS, shadeBlocks?: readonly WorldShadeBlock[]): WorldFrame {
  const size = config.sizes[layout];
  return stageFrame({
    address: parseAddress(address, config),
    format: { layout, width: size.width, height: size.height, pixelRatio: size.pixelRatio, tier: 'final', capture: true, diagnostic: null },
    motionBars: 0,
    worldMs,
    place: DENVER,
    values: null,
    config,
    ...(shadeBlocks ? { shadeBlocks } : {}),
  });
}

/** A shade of the test's own: one block, one keep-out well away from it, a fall-off of 100 px, half deep. */
const BLOCK: FrameRect = { x: 100, y: 100, width: 300, height: 120 };
const KEEP: FrameRect = { x: 700, y: 300, width: 200, height: 200 };
const OWN: WorldShade = { blocks: [{ rect: BLOCK, limit: UNDER_WHITE }], keep: [KEEP], fallPx: 100, depth: 0.5 };

/** The largest change of the field between a pixel and its neighbour across or down, over a box of the frame. */
function largestStep(shade: WorldShade, width: number, height: number): number {
  let most = 0;
  for (let y = 0; y < height; y += PX) {
    let left = shadeFieldAt(shade, 0, y);
    for (let x = PX; x < width; x += PX) {
      const here = shadeFieldAt(shade, x, y);
      most = Math.max(most, Math.abs(here - left), Math.abs(here - shadeFieldAt(shade, x, y + PX)));
      left = here;
    }
  }
  return most;
}

describe('the soft shade: the field', () => {
  it('is the depth inside a block, edge to edge', () => {
    for (const [x, y] of [[100, 100], [400, 220], [250, 160], [100, 220], [400, 100]]) expect(shadeFieldAt(OWN, x, y)).toBe(OWN.depth);
  });

  it('is 0 from the fall-off away and beyond, and half the depth at half the fall-off', () => {
    expect(shadeFieldAt(OWN, BLOCK.x - OWN.fallPx, 160)).toBe(0);
    expect(shadeFieldAt(OWN, BLOCK.x - OWN.fallPx * 3, 160)).toBe(0);
    expect(shadeFieldAt(OWN, 250, BLOCK.y + BLOCK.height + OWN.fallPx)).toBe(0);
    expect(shadeFieldAt(OWN, BLOCK.x - OWN.fallPx / 2, 160)).toBeCloseTo(OWN.depth / 2, 12);
    // Off a corner the distance is the corner's own: round, not square.
    const off = OWN.fallPx / 2 / Math.SQRT2;
    expect(shadeFieldAt(OWN, BLOCK.x - off, BLOCK.y - off)).toBeCloseTo(OWN.depth / 2, 12);
  });

  it('is 0 inside a keep-out, though a block lies on it: the sculpture wins over type', () => {
    const on: WorldShade = { ...OWN, blocks: [{ rect: { x: 650, y: 250, width: 300, height: 300 }, limit: UNDER_WHITE }] };
    for (const [x, y] of [[700, 300], [800, 400], [900, 500]]) expect(shadeFieldAt(on, x, y)).toBe(0);
    // Inside the block and the fall-off away from the keep-out it is whole again: at the block's own corner, 50 px off the keep's in x and y, it is part.
    const part = shadeFieldAt(on, 650, 250);
    expect(part).toBeGreaterThan(0);
    expect(part).toBeLessThan(on.depth);
  });

  it('falls with no step: never rising on the way out, and the largest change between two neighbouring pixels is the curve\'s own', () => {
    // Straight out of the block's left edge, a pixel at a time: never up, and no change larger than 1.5 x depth / fallPx a pixel.
    const slope = (1.5 * OWN.depth) / OWN.fallPx;
    let last = shadeFieldAt(OWN, BLOCK.x, 160);
    for (let off = PX; off <= OWN.fallPx + 5; off += PX) {
      const here = shadeFieldAt(OWN, BLOCK.x - off, 160);
      expect(here).toBeLessThanOrEqual(last);
      expect(last - here).toBeLessThanOrEqual(slope * PX + CLOSE);
      last = here;
    }
    // Over the whole of a 1000 by 600 frame, across and down, a block and a keep-out on it. MEASURED 0.007499 a CSS px (0.0075 by the curve).
    const most = largestStep(OWN, 1000, 600);
    expect(most).toBeLessThanOrEqual(slope * PX + CLOSE);
    expect(most).toBeGreaterThan(slope * PX * 0.99);
  });

  it('holds its largest change under 1.5 x depth / fallPx a pixel where two blocks meet, and under twice that where a keep-out cuts a block', () => {
    const slope = (1.5 * OWN.depth) / OWN.fallPx;
    const two: WorldShade = { ...OWN, keep: [], blocks: [OWN.blocks[0]!, { rect: { x: 450, y: 260, width: 200, height: 80 }, limit: UNDER_WHITE }] };
    expect(largestStep(two, 800, 500)).toBeLessThanOrEqual(slope * PX + CLOSE);
    const cut: WorldShade = { ...OWN, keep: [{ x: 300, y: 150, width: 160, height: 160 }] };
    expect(largestStep(cut, 700, 450)).toBeLessThanOrEqual(2 * slope * PX + CLOSE);
  });

  it('is 0 everywhere with no shade, with no block, and at depth 0', () => {
    for (const shade of [null, undefined, { ...OWN, blocks: [] }, { ...OWN, depth: 0 }]) {
      for (const [x, y] of [[0, 0], [250, 160], [800, 400]]) expect(shadeFieldAt(shade, x, y)).toBe(0);
    }
  });

  it('is a hard edge at a fall-off of 0, and divides by nothing', () => {
    const hard: WorldShade = { ...OWN, fallPx: 0 };
    expect(shadeFieldAt(hard, 250, 160)).toBe(hard.depth);
    expect(shadeFieldAt(hard, BLOCK.x - PX, 160)).toBe(0);
  });

  it('refuses by name a frame with more blocks or keep-outs than the chunk holds', () => {
    const block = OWN.blocks[0]!;
    expect(() => shadeFieldAt({ ...OWN, blocks: Array.from({ length: SHADE_BLOCKS_MOST + 1 }, () => block) }, 0, 0)).toThrow(/SHADE_BLOCKS_MOST/);
    expect(() => shadeUniforms({ ...OWN, keep: Array.from({ length: SHADE_KEEPS_MOST + 1 }, () => KEEP) })).toThrow(/SHADE_KEEPS_MOST/);
  });
});

describe('the soft shade: the chunk and its model', () => {
  it('the chunk says the model\'s arithmetic, line for line', () => {
    const glsl = SHADE_GLSL.replace(/\s+/g, ' ');
    // The distance outside a rectangle; the curve, level at both ends; the largest of the blocks, the largest of the keep-outs; the product.
    expect(glsl).toContain('vec2 h = r.zw * 0.5; vec2 d = max(abs(p - (r.xy + h)) - h, 0.0); return length(d);');
    expect(glsl).toContain('float t = clamp(1.0 - off / max(uSoftShadeFallPx, 1e-6), 0.0, 1.0); return t * t * (3.0 - 2.0 * t);');
    expect(glsl).toContain('block = max(block, softShadeNear(softShadeOff(p, uSoftShadeBlocks[i])));');
    expect(glsl).toContain('keep = max(keep, softShadeNear(softShadeOff(p, uSoftShadeKeeps[i])));');
    expect(glsl).toContain('return uSoftShadeDepth * block * (1.0 - keep);');
    expect(glsl).toContain(`#define SHADE_BLOCKS_MOST ${SHADE_BLOCKS_MOST}`);
    expect(glsl).toContain(`#define SHADE_KEEPS_MOST ${SHADE_KEEPS_MOST}`);
  });

  it('the chunk uses none of the functions kit/03-METHOD.md 16 guards', () => {
    expect(SHADE_GLSL).not.toMatch(/\b(pow|normalize|asin|acos|atan|sqrt|log|exp|inversesqrt|smoothstep)\s*\(/);
  });

  it('the uniforms carry the frame\'s lists by the chunk\'s names, padded with 0', () => {
    const u = shadeUniforms(OWN);
    expect(u.uSoftShadeBlocks.length).toBe(SHADE_BLOCKS_MOST * 4);
    expect(u.uSoftShadeKeeps.length).toBe(SHADE_KEEPS_MOST * 4);
    expect(u.uSoftShadeBlocks.slice(0, 8)).toEqual([BLOCK.x, BLOCK.y, BLOCK.width, BLOCK.height, 0, 0, 0, 0]);
    expect(u.uSoftShadeKeeps.slice(0, 4)).toEqual([KEEP.x, KEEP.y, KEEP.width, KEEP.height]);
    expect([u.uSoftShadeBlockCount, u.uSoftShadeKeepCount, u.uSoftShadeFallPx, u.uSoftShadeDepth]).toEqual([1, 1, OWN.fallPx, OWN.depth]);
    for (const name of Object.keys(u)) expect(SHADE_GLSL).toContain(name);
    expect(shadeUniforms(null)).toMatchObject({ uSoftShadeBlockCount: 0, uSoftShadeKeepCount: 0, uSoftShadeDepth: 0 });
  });

  it('no drawer reads the field yet: no file of the world but the chunk\'s own names it', () => {
    const readers = sources().filter(({ path, text }) => path.startsWith('src/world/') && path !== 'src/world/shared/shade.ts' && /shade(FieldAt|Uniforms)|SHADE_GLSL|[sS]oftShade|shared\/shade|frame\.shade\b/.test(text));
    expect(readers.map(({ path }) => path)).toEqual([]);
  });
});

describe('the soft shade: the stage\'s word', () => {
  it('the rows: the seven kinds of SCREENS 8, a fall-off that is a share of the short side, a depth from 0 to 1', () => {
    expect([...rows.kinds].sort()).toEqual([...SEVEN].sort());
    for (const kind of rows.kinds) expect(config.kinds[kind], kind).toBeTruthy();
    expect(rows.fallShare).toBeGreaterThan(0);
    expect(rows.depthMost).toBeGreaterThan(0);
    expect(rows.depthMost).toBeLessThanOrEqual(1);
  });

  it('by day the seven kinds are the deepest depth, on every size', () => {
    for (const layout of LAYOUTS) for (const kind of SEVEN) {
      const shade = frameOf(layout, `/now?kind=${kind}`).shade!;
      expect(shade.depth, `${layout} ${kind}`).toBe(rows.depthMost);
      expect(shade.fallPx).toBe(rows.fallShare * Math.min(config.sizes[layout].width, config.sizes[layout].height));
    }
  });

  it('every other kind is depth 0 by day, and all of them by night', () => {
    const others = Object.keys(config.kinds).filter((kind) => !SEVEN.includes(kind));
    expect(others.length).toBe(Object.keys(config.kinds).length - SEVEN.length);
    for (const kind of others) expect(frameOf('desktop', `/now?kind=${kind}`).shade!.depth, kind).toBe(0);
    for (const kind of Object.keys(config.kinds)) expect(frameOf('desktop', `/now?kind=${kind}`, NIGHT_MS).shade!.depth, `${kind} by night`).toBe(0);
  });

  it('the depth comes with the morning: 0 at the day\'s line and under it, whole from the setting over it, never down on the way', () => {
    // A June morning over Denver, a minute at a time from 4 to 8 by its own clock.
    const start = Date.parse('2026-06-19T10:00:00Z');
    let last = 0, sawPart = false;
    for (let minute = 0; minute <= 240; minute++) {
      const ms = start + minute * 60000;
      const over = sunPosition(ms, DENVER).altitudeTrueDeg - DAY_SUN_ALTITUDE_DEG;
      const share = shadeDayShare(ms, DENVER);
      if (over <= 0) expect(share).toBe(0);
      if (over >= SHADE_WHOLE_SUN_DEG) expect(share).toBe(1);
      expect(share).toBeGreaterThanOrEqual(last);
      // No step from one minute to the next: MEASURED 0.083 at the most (the shade comes over 18 minutes).
      expect(share - last).toBeLessThan(0.1);
      if (share > 0 && share < 1) sawPart = true;
      last = share;
    }
    expect(sawPart).toBe(true);
    expect(last).toBe(1);
    expect(frameOf('desktop', '/now?kind=fog', start).shade!.depth).toBe(0);
  });

  it('carries the interface\'s blocks as given, and none until it gives them: the field of a staged frame is then 0 everywhere', () => {
    const none = frameOf('desktop', '/now?kind=fog');
    expect(none.shade!.blocks).toEqual([]);
    for (const [x, y] of [[0, 0], [704, 396], [1407, 791]]) expect(shadeFieldAt(none.shade, x, y)).toBe(0);
    const blocks: WorldShadeBlock[] = [{ rect: { x: 64, y: 96, width: 320, height: 180 }, limit: UNDER_WHITE }];
    const given = frameOf('desktop', '/now?kind=fog', DAY_MS, blocks);
    expect(given.shade!.blocks).toEqual(blocks);
    expect(shadeFieldAt(given.shade, 200, 180)).toBe(rows.depthMost);
  });

  it('keeps the sculpture\'s seen box alone: the ring and the plates are no keep-out (type wins)', () => {
    for (const layout of LAYOUTS) {
      const frame = frameOf(layout, '/now?kind=fog');
      const size = config.sizes[layout];
      expect(frame.objects.some((object) => object.id === SCULPTURE_ID), layout).toBe(true);
      expect(frame.shade!.keep.length, layout).toBe(1);
      const box = frame.shade!.keep[0]!;
      // On the frame, about its middle column, and smaller than it.
      expect(box.x).toBeGreaterThanOrEqual(0);
      expect(box.y).toBeGreaterThanOrEqual(0);
      expect(box.x + box.width).toBeLessThanOrEqual(size.width);
      expect(box.y + box.height).toBeLessThanOrEqual(size.height);
      expect(Math.abs(box.x + box.width / 2 - size.width / 2)).toBeLessThan(size.width * 0.25);
    }
  });

  it('on the three sizes the largest change between two neighbouring pixels is under twice the curve\'s own, a block beside the sculpture\'s box', () => {
    // A block of the test's own at the frame's top left, the stage's keep-out and fall-off, the deepest depth. MEASURED a CSS px:
    // Desktop 0.00379, iPad 0.00360, iPhone 0.00897 (the block's fall and the keep-out's meet there); a device px 0.0019, 0.0018, 0.0030.
    for (const layout of LAYOUTS) {
      const size = config.sizes[layout];
      const blocks: WorldShadeBlock[] = [{ rect: { x: 24, y: 80, width: Math.min(360, size.width - 48), height: 160 }, limit: UNDER_WHITE }];
      const shade = frameOf(layout, '/now?kind=fog', DAY_MS, blocks).shade!;
      const most = largestStep(shade, size.width, size.height);
      expect(most, layout).toBeGreaterThan(0);
      expect(most, layout).toBeLessThanOrEqual((2 * 1.5 * shade.depth * PX) / shade.fallPx + CLOSE);
      expect(most / size.pixelRatio, `${layout}, a device px`).toBeLessThan(0.004);
    }
  });

  it('a screen with no sculpture keeps nothing', () => {
    expect(frameOf('desktop', '/wind').shade!.keep).toEqual([]);
  });
});
