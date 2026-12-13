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
import { shadeDayShare, shadeWithBlocks } from '../src/scenes/shade';
import { sunPosition } from '../src/data/astro';
import { DAY_SUN_ALTITUDE_DEG } from '../src/data/astro/settings';
import { fieldBy, SHADE_BLOCKS_MOST, SHADE_GLSL, SHADE_KEEPS_MOST, shadeFieldAt, shadeKeepFalls, shadeUniforms } from '../src/world/shared/shade';
import { readJson, sources } from './helpers';

const config = readJson<AppConfig>('config/showcase.json');
const rows = (config.look as unknown as { shade: { fallShare: number; kinds: string[]; nightKinds: string[]; depthMost: number; wholeSunDeg: number } }).shade;
const LAYOUTS: Layout[] = ['desktop', 'ipad', 'iphone'];
const DENVER = { id: 'denver-co', latDeg: 39.7392, lonDeg: -104.9903, heightM: 1609, utcOffsetMinutes: -360 };
/** The showcase's own instant (the sun up over Denver) and that place's midnight, six hours on. */
const DAY_MS = Date.parse(config.showcase.moment);
const NIGHT_MS = Date.parse('2026-06-19T07:00:00Z');
/** SCREENS 8: the ground's largest luminance under white type for 4.5 to 1. */
const UNDER_WHITE = 0.183;
/** The seven kinds SCREENS 8 names as bright behind type. */
const SEVEN = ['sunny', 'hot', 'snow', 'blizzard', 'fog', 'haze', 'dust'];
/**
 * The sheets of cloud lit from above (the lead's leave of 3:29 PM MT, Dec 6, 2026): since the sky's deck takes the sun
 * through it (DECK_SHEET of src/world/sky), `cloudy` and `rain` are a pale grey behind type by day.
 */
const SHEETS = ['cloudy', 'rain'];
/**
 * The kinds of broken cloud (the lead's order of 4:53 PM MT, Dec 6, 2026: they join by the count). By day with the
 * field off the stage's type proof found words under 3 to 1 not on a stand-in: `partly_cloudy` 12 (Desktop 11, iPad 1,
 * iPhone 0) and `showers` 16 (Desktop 11, iPad 5, iPhone 0), counted at 6:20 PM MT on a build of the sky's work
 * after `de9e8283`.
 */
const BROKEN = ['partly_cloudy', 'showers'];
/**
 * The clear kinds with the band (the lead's rulings of 3:00 and 3:09 AM MT, Dec 7, 2026): the clear kinds whose band on
 * the line stands at the picture's level since the sky's head of Dec 7. By day with the field off the type proof found
 * words under 3 to 1 not on a stand-in on that band: `windy` 23 (Desktop 17, iPad 6, iPhone 0) and `cold` 0, counted on
 * the sky's `f09458d4`; with the field on and iPad's band at its share (`CLEAR_DAY.lowByLayout` of src/world/sky), 0 in
 * both on the three sizes. `cold` joins with `windy`: it is the same clear air with the same band.
 */
const CLEAR = ['windy', 'cold'];
/**
 * The kind with the far wall (the lead's ruling of 2:22 AM MT, Dec 9, 2026): `smoke` has pale banks of lit air behind
 * its type since the sky's far wall (`DECK_WALL` of src/world/sky). By day with the field off the type's judge read
 * lines under its ground's limit on that wall: Desktop 20, iPad 20, iPhone 5; with the field on at `depthMost` 2, 6
 * and 1, counted on a build of the wall on the tree's `64ff69bc`.
 */
const WALL = ['smoke'];
/**
 * The kind of freezing rain (the lead's ruling of 2:36 AM MT, Dec 10, 2026): `ice` has a pale ground behind its type by
 * day. By day with the field off the type's judge read the pressure's unit on Desktop at noon under its ground's limit
 * (2.92 to 1; kit/sheets/stage.md, cause G). This list is the config's own list restated, not a bar.
 */
const ICE = ['ice'];
/**
 * The kind with the pale gap (the sky's decision of 1:33 PM MT, Dec 12, 2026, under order 278): `tornado` has a pale
 * warm gap of sky over the line behind its type by day (`DECK_RELIEF` of src/world/sky, the approved picture's own).
 * By day with the field off the type's judge read words under 3 to 1 on that gap on main `144dc33d`: at noon iPad 1
 * ("8 PM" 2.74) and iPhone 1 ("80%" 1.97); at 852 by 393 at its own hour 4 (the lowest "PM" 2.03). This list is the
 * config's own list restated, not a bar.
 */
const GAP = ['tornado'];
const BRIGHT = [...SEVEN, ...SHEETS, ...BROKEN, ...CLEAR, ...WALL, ...ICE, ...GAP];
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
  const falls = shadeKeepFalls(shade);
  let most = 0;
  for (let y = 0; y < height; y += PX) {
    let left = fieldBy(shade, falls, 0, y);
    for (let x = PX; x < width; x += PX) {
      const here = fieldBy(shade, falls, x, y);
      most = Math.max(most, Math.abs(here - left), Math.abs(here - fieldBy(shade, falls, x, y + PX)));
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
    // A block on the box leaves no gap to fall over: the keep-out's fall is 0, and the block is whole beside the box (type wins there).
    expect(shadeKeepFalls(on)).toEqual([0]);
    for (const [x, y] of [[650, 250], [699, 400], [800, 299], [901, 400]]) expect(shadeFieldAt(on, x, y)).toBe(on.depth);
  });

  it('a block nearer the box than the fall-off is whole to its own edge, the box clear to its own, and the fall between is the gap', () => {
    // The block's right edge 40 px from the box's left: type wins outside the box, the sculpture on it.
    const near: WorldShade = { ...OWN, keep: [{ x: BLOCK.x + BLOCK.width + 40, y: 60, width: 200, height: 200 }] };
    expect(shadeKeepFalls(near)).toEqual([40]);
    for (const [x, y] of [[100, 100], [400, 100], [400, 160], [400, 220]]) expect(shadeFieldAt(near, x, y)).toBe(near.depth);
    for (const [x, y] of [[440, 160], [540, 160], [640, 260]]) expect(shadeFieldAt(near, x, y)).toBe(0);
    const between = shadeFieldAt(near, 420, 160);
    expect(between).toBeGreaterThan(0);
    expect(between).toBeLessThan(near.depth);
    // No step in the gap: the two falls' own slopes together at the most. MEASURED 0.0195 a CSS px (the bound 0.0263).
    const most = largestStep(near, 800, 400);
    expect(most).toBeLessThanOrEqual(1.5 * near.depth * (1 / near.fallPx + 1 / 40) * PX + CLOSE);
    // A box farther than the fall-off takes the whole of it.
    expect(shadeKeepFalls(OWN)).toEqual([OWN.fallPx]);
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

  it('holds its largest change under 1.5 x depth / fallPx a pixel where two blocks meet', () => {
    const slope = (1.5 * OWN.depth) / OWN.fallPx;
    const two: WorldShade = { ...OWN, keep: [], blocks: [OWN.blocks[0]!, { rect: { x: 450, y: 260, width: 200, height: 80 }, limit: UNDER_WHITE }] };
    expect(largestStep(two, 800, 500)).toBeLessThanOrEqual(slope * PX + CLOSE);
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

  it('a block that stands in part: its share of the depth under it, the same field as no block at share 0, and no step on the way in', () => {
    const near: FrameRect = { x: KEEP.x - 340, y: KEEP.y + 40, width: 300, height: 120 };
    const at = (share: number): WorldShade => ({ ...OWN, blocks: [OWN.blocks[0]!, { rect: near, limit: UNDER_WHITE, share }] });
    // Inside the arriving block, clear of the first block's fall: the share of the depth.
    for (const share of [0, 0.25, 0.5, 1]) expect(shadeFieldAt(at(share), near.x + 150, near.y + 60)).toBeCloseTo(share * OWN.depth, 12);
    // Share 0 is no block: the keep-out's fall and the field at every pixel walked are the ones without it. Left out is 1.
    expect(shadeKeepFalls(at(0))).toEqual(shadeKeepFalls(OWN));
    for (let x = 0; x < 1000; x += 37) for (let y = 0; y < 600; y += 29) expect(shadeFieldAt(at(0), x, y)).toBe(shadeFieldAt(OWN, x, y));
    expect(shadeKeepFalls(at(1))).toEqual(shadeKeepFalls({ ...OWN, blocks: [OWN.blocks[0]!, { rect: near, limit: UNDER_WHITE }] }));
    expect(shadeKeepFalls(at(1))[0]).toBeCloseTo(40, 12);
    // Over a hundred equal steps of the share no pixel walked changes by more than two and a half hundredths of the depth a step
    // (MEASURED 0.0096 at depth 0.5, 1.92 hundredths: beside the box the block's own share and the box's shorter fall rise together).
    let most = 0;
    for (let n = 1; n <= 100; n++) {
      const before = at((n - 1) / 100), after = at(n / 100);
      for (let x = 0; x < 1000; x += 37) for (let y = 0; y < 600; y += 29) most = Math.max(most, Math.abs(shadeFieldAt(after, x, y) - shadeFieldAt(before, x, y)));
    }
    expect(most).toBeLessThan((OWN.depth / 100) * 2.5);
    // Outside 0 to 1 a share is held to the range.
    expect(shadeFieldAt(at(2), near.x + 150, near.y + 60)).toBe(OWN.depth);
    expect(shadeFieldAt(at(-1), near.x + 150, near.y + 60)).toBe(shadeFieldAt(OWN, near.x + 150, near.y + 60));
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
    expect(glsl).toContain('float softShadeNear(float off, float fall){ float t = clamp(1.0 - off / max(fall, 1e-6), 0.0, 1.0); return t * t * (3.0 - 2.0 * t);');
    expect(glsl).toContain('block = max(block, uSoftShadeBlockShares[i] * softShadeNear(softShadeOff(p, uSoftShadeBlocks[i]), uSoftShadeFallPx));');
    expect(glsl).toContain('keep = max(keep, softShadeNear(softShadeOff(p, uSoftShadeKeeps[i]), uSoftShadeKeepFalls[i]));');
    expect(glsl).toContain('return uSoftShadeDepth * block * (1.0 - keep * (1.0 - uSoftShadeGone));');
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
    expect(u.uSoftShadeBlockShares).toEqual([1, ...Array.from({ length: SHADE_BLOCKS_MOST - 1 }, () => 0)]);
    expect(u.uSoftShadeKeepFalls).toEqual([OWN.fallPx, 0, 0, 0]);
    expect([u.uSoftShadeBlockCount, u.uSoftShadeKeepCount, u.uSoftShadeFallPx, u.uSoftShadeDepth]).toEqual([1, 1, OWN.fallPx, OWN.depth]);
    for (const name of Object.keys(u)) expect(SHADE_GLSL).toContain(name);
    expect(shadeUniforms(null)).toMatchObject({ uSoftShadeBlockCount: 0, uSoftShadeKeepCount: 0, uSoftShadeDepth: 0 });
  });

  it('the sky\'s drawer reads the field first (the lead\'s ruling of 6:37 AM MT, Dec 6, 2026): no other file of the world names it yet', () => {
    // Code alone is read, comments out, as findInCode of tests/helpers.ts reads it (the lead's ruling D600 (4), 1:40 PM MT, Dec 12,
    // 2026; by TOOLS): a file that only writes of the shade in a comment is no reader. Measured on 4402acc4 before the change: the
    // set with comments in and the set with comments out are the same 13 files.
    const codeOf = (text: string): string => text.replace(/\/\*[\s\S]*?\*\//g, (block) => block.replace(/[^\n]/g, ' ')).split('\n').map((line) => line.replace(/\/\/.*$/, '')).join('\n');
    const readers = sources().filter(({ path, text }) => path.startsWith('src/world/') && path !== 'src/world/shared/shade.ts' && /shade(FieldAt|Uniforms|KeepFalls)|fieldBy|SHADE_GLSL|[sS]oftShade|shared\/shade|frame\.shade\b/.test(codeOf(text)));
    // The caller's one line (the lead's ruling of 10:05 AM MT, Dec 6, 2026) hands the frame's shade to the sky's setter.
    // The sea is the water's to shade (the ruling of 11:40 AM MT, Dec 6, 2026): the sky puts no line in the water's file. The fit
    // of the field's numbers stands in the sky's own shade.ts.
    // The pads of slush read where the type stands through shadeStandsAt, imported and never written (the lead's ruling of 8:29 AM MT, Dec 8, 2026).
    // The vapour's free bodies take the scene's shade under the facts (the lead's ruling of item 5, Dec 8, 2026, by the stage's
    // terms of 8:52 AM MT): the march's text imports the chunk, never copies it, and the body's drawer hands it the frame's holders.
    // The snow's flakes give way to type by the frame's blocks through the same reader, imported and never written (the lead's
    // rulings of 8:05 and 11:17 AM MT, Dec 8, 2026): the weather's parts.ts.
    // The dust's pale air and wall give up their light behind type by the scene's shade and by where the type stands, imported and
    // never written (decided by KINDS, Dec 12, 2026, 9:20 and 10:45 AM MT; the lead's ruling D600, 1:38 PM MT, Dec 12, 2026: a reader
    // on the terms of the slush, the flakes and the vapour's body, the holders coming from the glass's frame set in the dust's
    // index.ts): the dust's shaders.ts.
    // The smoke's bright right gives up its light behind type by the scene's shade and stands only clear of type, imported and
    // never written (decided by KINDS, Dec 12, 2026, 10:17 AM MT; the lead's ruling D600, 1:38 PM MT, Dec 12, 2026: a reader on
    // the same terms): the smoke's index.ts.
    // One path a line, A to Z (the lead's order of Dec 8, 2026, 12:11 and 1:45 PM MT): two heads' additions merge without a conflict.
    expect(readers.map(({ path }) => path).sort()).toEqual([
      'src/world/dust/shaders.ts',
      'src/world/glass/vapour.ts',
      'src/world/land/valleys.ts', // the Storm slab's lights give way to type by the frame's blocks (the holders of the glass's frame, read and never written; clearOfType; the lead's row of 4:38 PM and word of 4:54 PM MT, Dec 12, 2026: "accepted, that row is yours")
      'src/world/pipeline.ts',
      'src/world/sky/index.ts',
      'src/world/sky/panorama.ts',
      'src/world/sky/shade.ts',
      'src/world/sky/shaders.ts',
      'src/world/smoke/index.ts',
      'src/world/vapour/body.ts',
      'src/world/vapour/sheet.ts', // the Blizzard plume's cards end short of the frame's type blocks (frame.shade.blocks, read and never written; plumeShortOfType, Dec 12, 2026, order 278, decided by the vapour's builder; Lead's ruling D600, 1:38 PM MT Dec 12)
      'src/world/water/shaders.ts',
      'src/world/water/slush.ts',
      'src/world/weather/parts.ts',
    ]);
  });
});

describe('the soft shade: the stage\'s word', () => {
  it('the rows: the seven kinds of SCREENS 8, the two lit sheets and the two kinds of broken cloud, the two clear kinds with the band and the kind with the far wall, a fall-off that is a share of the short side, a depth from 0 to 1', () => {
    expect([...rows.kinds].sort()).toEqual([...BRIGHT].sort());
    for (const kind of rows.kinds) expect(config.kinds[kind], kind).toBeTruthy();
    expect(rows.fallShare).toBeGreaterThan(0);
    expect(rows.depthMost).toBeGreaterThan(0);
    expect(rows.depthMost).toBeLessThanOrEqual(1);
  });

  it('by day the kinds that are bright behind type are the deepest depth, on every size', () => {
    for (const layout of LAYOUTS) for (const kind of BRIGHT) {
      const shade = frameOf(layout, `/now?kind=${kind}`).shade!;
      expect(shade.depth, `${layout} ${kind}`).toBe(rows.depthMost);
      expect(shade.fallPx).toBe(rows.fallShare * Math.min(config.sizes[layout].width, config.sizes[layout].height));
    }
  });

  it('every other kind is depth 0 by day, and all of them by night but the kinds bright by night', () => {
    const others = Object.keys(config.kinds).filter((kind) => !BRIGHT.includes(kind));
    expect(others.length).toBe(Object.keys(config.kinds).length - BRIGHT.length);
    for (const kind of others) expect(frameOf('desktop', `/now?kind=${kind}`).shade!.depth, kind).toBe(0);
    for (const kind of Object.keys(config.kinds).filter((kind) => !rows.nightKinds.includes(kind))) expect(frameOf('desktop', `/now?kind=${kind}`, NIGHT_MS).shade!.depth, `${kind} by night`).toBe(0);
  });

  // The lead's ruling of 7:44 AM MT, Dec 8, 2026: the northern lights' curtains are bright behind type by night
  // (MEASURED by the judge at rest with no shade: Desktop 18 runs over of 59, iPad 24 of 69).
  it('northern lights by night carries the day\'s depth, on every size and at the kind\'s own hour; by day it carries none', () => {
    expect(rows.nightKinds).toEqual(['northern_lights']);
    const own = Date.parse(config.kinds.northern_lights!.testTime);
    for (const layout of LAYOUTS) for (const ms of [NIGHT_MS, own]) expect(frameOf(layout, '/now?kind=northern_lights', ms).shade!.depth, `${layout} ${ms}`).toBe(rows.depthMost);
    expect(frameOf('desktop', '/now?kind=northern_lights').shade!.depth).toBe(0);
  });

  it('the depth comes with the morning: 0 at the day\'s line and under it, whole from the setting over it, never down on the way', () => {
    // A June morning over Denver, a minute at a time from 4 to 8 by its own clock.
    const start = Date.parse('2026-06-19T10:00:00Z');
    let last = 0, sawPart = false;
    for (let minute = 0; minute <= 240; minute++) {
      const ms = start + minute * 60000;
      const over = sunPosition(ms, DENVER).altitudeTrueDeg - DAY_SUN_ALTITUDE_DEG;
      const share = shadeDayShare(ms, DENVER, rows.wholeSunDeg);
      if (over <= 0) expect(share).toBe(0);
      if (over >= rows.wholeSunDeg) expect(share).toBe(1);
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

  it('the face\'s blocks are laid on a frame already staged (the lead\'s order of 5:49 AM MT, Dec 6, 2026): the same shade as one staged with them, and as staged where the face names none', () => {
    const blocks: WorldShadeBlock[] = [{ rect: { x: 64, y: 96, width: 320, height: 180 }, limit: UNDER_WHITE }, { rect: { x: 900, y: 600, width: 300, height: 60 }, limit: UNDER_WHITE, share: 0.5 }];
    for (const layout of LAYOUTS) {
      // The runtime stages first, with no block, and asks the face after: laying the face's list on gives what the stage gives with it.
      const staged = frameOf(layout, '/now?kind=fog');
      const laid = shadeWithBlocks(staged.shade, blocks)!;
      expect(laid, layout).toEqual(frameOf(layout, '/now?kind=fog', DAY_MS, blocks).shade);
      expect(shadeFieldAt(staged.shade, 200, 180), layout).toBe(0);
      expect(shadeFieldAt(laid, 200, 180), layout).toBe(rows.depthMost);
      // The staged shade is not written on, and the keep-out, the fall-off and the depth stay the stage's.
      expect(staged.shade!.blocks, layout).toEqual([]);
      expect({ ...laid, blocks: [] }, layout).toEqual(staged.shade);
    }
    // A face that names no list leaves the shade as staged, the same object; an empty list is the face's word and is taken; no shade stays none.
    const staged = frameOf('desktop', '/now?kind=fog', DAY_MS, blocks);
    expect(shadeWithBlocks(staged.shade, undefined)).toBe(staged.shade);
    expect(shadeWithBlocks(staged.shade, [])!.blocks).toEqual([]);
    expect(shadeWithBlocks(null, blocks)).toBeNull();
    expect(shadeWithBlocks(undefined, blocks)).toBeUndefined();
    // The runtime's two rows (src/capture/drawn.ts): the face declares the list, and `withFace` lays it where it lays the panels and the icons.
    const runtime = sources().find(({ path }) => path === 'src/capture/drawn.ts')!.text;
    expect(runtime).toMatch(/export interface Face \{[^}]*shadeBlocks\?: readonly WorldShadeBlock\[\]/);
    expect(runtime).toMatch(/return \{ \.\.\.frame, panels: face\.panels, icons: [^;]*, shade: shadeWithBlocks\(frame\.shade, face\.shadeBlocks\) \};/);
    expect(runtime.match(/shadeWithBlocks\(/g)!.length).toBe(1);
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

  it('on the three sizes the largest change between two neighbouring pixels is the two falls\' own slopes together at the most, a block beside the sculpture\'s box', () => {
    // A block of the test's own at the frame's top left, the stage's keep-out and fall-off, the deepest depth. The block is the test's, so the gap is:
    // MEASURED the keep-out's fall 39.0, 60.7 and 98.25 CSS px (Desktop, iPad, iPhone) and the largest change 0.0194, 0.0126 and 0.0090 a CSS
    // px, 0.0097, 0.0063 and 0.0030 a device px. Far from the box it is the curve's own: 0.0038, 0.0036 and 0.0076 a CSS px.
    for (const layout of LAYOUTS) {
      const size = config.sizes[layout];
      const blocks: WorldShadeBlock[] = [{ rect: { x: 24, y: 80, width: Math.min(360, size.width - 48), height: 160 }, limit: UNDER_WHITE }];
      const shade = frameOf(layout, '/now?kind=fog', DAY_MS, blocks).shade!;
      const most = largestStep(shade, size.width, size.height);
      expect(most, layout).toBeGreaterThan(0);
      expect(most, layout).toBeLessThanOrEqual(1.5 * shade.depth * (1 / shade.fallPx + 1 / shadeKeepFalls(shade)[0]!) * PX + CLOSE);
    }
  });

  it('a screen with no sculpture keeps nothing', () => {
    expect(frameOf('desktop', '/wind').shade!.keep).toEqual([]);
  });
});
