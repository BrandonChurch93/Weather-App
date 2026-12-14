// THE SHADE'S CROSS (kit/FAULTS.md rows 538 and 539; the lead's rulings D1051 and D1069, Dec 13, 2026). The scene's field stands
// on the showcase's seen box (the frame's one keep-out: the oval round it on a wide frame, the pool on a tall one), and a
// sculpture that leaves is off the frame's list at the instant its way is done, its box with it. MEASURED on main e078f60d at
// iPad, Now to This Week, frames 119 to 120 under rain: 135,464 px of the frame's upper half moved over 8 levels in that one
// frame beside 0 and 25 in the frames each side, and 7 with the field off. The mend: the stage says how much of the sculpture
// is here (`WorldShade.keepShare`), and the field goes by it between its form with the box and its form with none, both fitted
// in the need's one pass (two rows). Whole, it is the field as it was, to the bit.
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import type { WorldArrival, WorldObject, WorldShade } from '../src/core/frame';
import { shadeKeepShare } from '../src/scenes/shade';
import { SHADE_CROSS_FROM, SHADE_GLSL, shadeFieldAt, shadeGone, shadeHolders, shadeUniforms } from '../src/world/shared/shade';
import { SHADE_NEED_FRAG } from '../src/world/sky/panorama';
import { SHADE_FIT_GLSL } from '../src/world/sky/shade';
import { SKY } from '../src/world/sky';
import { parseAddress } from '../src/app/address';
import type { AppConfig } from '../src/core/config';
import { SHADE_LIMIT_WHITE, shadeBlocksOf, type ShadeSide } from '../src/ui/frame/shade';
import { frameLayout } from '../src/ui/layout/layout';
import type { OpeningView, ScreenPart } from '../src/ui/screens/contract';

const arrival = (way: WorldArrival['way'], share: number, opacity = 1): WorldArrival => ({ way, share, vapour: 1, glass: 1, opacity, weatherBorn: false });
const sculpture = (given?: WorldArrival): WorldObject[] => [{ id: 'now.sculpture', ...(given ? { arrival: given } : {}) } as unknown as WorldObject];
const KEEP = { x: 700, y: 300, width: 200, height: 200 };
const OWN: WorldShade = { blocks: [{ rect: { x: 100, y: 100, width: 300, height: 120 }, limit: 0.183 }], keep: [KEEP], fallPx: 100, depth: 0.5 };

describe('the shade\'s cross: the showcase\'s box never comes or goes at one frame', () => {
  it('the stage says how much of the sculpture is here: its share forming, one less it unforming, its opacity in a fade, else whole', () => {
    expect(shadeKeepShare([])).toBe(1);
    expect(shadeKeepShare(sculpture())).toBe(1);
    expect(shadeKeepShare(sculpture(arrival('form', 0.25)))).toBe(0.25);
    expect(shadeKeepShare(sculpture(arrival('unform', 0.25)))).toBe(0.75);
    // The last frame a leaving sculpture is on the list (119 of 120): its box is all but gone, level with none at the next.
    expect(shadeKeepShare(sculpture(arrival('unform', 119 / 120)))).toBeCloseTo(1 / 120, 12);
    expect(shadeKeepShare(sculpture(arrival('fade', 0.5, 0.4)))).toBe(0.4);
    expect(shadeKeepShare(sculpture(arrival('cloud', 0.5)))).toBe(1);
    // Row 610: under vapour the sculpture stays in a change of kind, whole box; where one end of the move has none (Now and
    // Places) it is one of two makes and goes off the list at the move's half, so its box is gone by then and comes from there.
    for (const share of [0, 0.25, 0.5, 0.75, 1]) expect(shadeKeepShare(sculpture(arrival('cloud', share)), false)).toBe(1);
    expect(shadeKeepShare(sculpture(arrival('cloud', 0)), true)).toBe(1);
    // The cross of a lone sculpture begins at 98 of 120 gone (SHADE_LONE_FROM), where the field begins it at 94 (SHADE_CROSS_FROM):
    // the share is 26 / 120 at frame 98 of the move's 240 and straight to both ends from there.
    expect(shadeKeepShare(sculpture(arrival('cloud', 0.25)), true)).toBeCloseTo(1 - (60 * 94) / 98 / 120, 12);
    expect(shadeKeepShare(sculpture(arrival('cloud', 98 / 240)), true)).toBeCloseTo(26 / 120, 12);
    expect(shadeKeepShare(sculpture(arrival('cloud', 142 / 240)), true)).toBeCloseTo(26 / 120, 12);
    expect(shadeKeepShare(sculpture(arrival('cloud', 120 / 240)), true)).toBe(0);
    expect(shadeKeepShare(sculpture(arrival('cloud', 121 / 240)), true)).toBeCloseTo((26 / 120) * (1 / 22), 12);
    expect(shadeKeepShare(sculpture(arrival('cloud', 1)), true)).toBe(1);
    expect(shadeKeepShare(sculpture(arrival('form', 0.25)), true)).toBe(0.25);
    expect(shadeKeepShare(sculpture(), true)).toBe(1);
    expect(shadeKeepShare([], true)).toBe(1);
    expect(shadeKeepShare(sculpture(arrival('form', 1.5)))).toBe(1);
    expect(shadeKeepShare(sculpture(arrival('unform', 1.5)))).toBe(0);
    const stage = readFileSync('src/scenes/shade.ts', 'utf8');
    // Left out where the sculpture is whole, so a frame at rest carries the object it carried: both the staged shade and the move's.
    expect(stage).toContain('const kept = (objects: readonly WorldObject[]): { keepShare?: number } => { const share = shadeKeepShare(objects); return share < 1 ? { keepShare: share } : {}; };');
    expect(stage).toContain('    ...kept(staged.objects),');
    expect(stage).toContain('  if (share < 1) next.keepShare = share; else delete next.keepShare;');
    expect(stage).toContain('  const share = shadeKeepShare(staged.objects, lone);');
    expect(readFileSync('src/capture/drawn.ts', 'utf8')).toContain('boxes.includes(true) && boxes.includes(false));');
  });

  it('the field\'s uniform is the share gone: 0 whole, with no box and with no shade, so nothing crosses there', () => {
    expect(shadeGone(OWN)).toBe(0);
    expect(shadeGone({ ...OWN, keepShare: 1 })).toBe(0);
    expect(shadeGone({ ...OWN, keepShare: 0.25 })).toBe(0);
    expect(shadeGone({ ...OWN, keepShare: 0.5 })).toBe(0);
    expect(shadeGone({ ...OWN, keepShare: 26 / 120 })).toBe(0);
    expect(shadeGone({ ...OWN, keepShare: 0.125 })).toBeCloseTo(6776 / 17576, 12);
    expect(shadeGone({ ...OWN, keepShare: 0.0625 })).toBeCloseTo(112258 / 140608, 12);
    expect(shadeGone({ ...OWN, keepShare: 0 })).toBe(1);
    expect(SHADE_CROSS_FROM).toBe(94 / 120);
    expect(shadeGone({ ...OWN, keepShare: -1 })).toBe(1);
    expect(shadeGone({ ...OWN, keep: [], keepShare: 0.25 })).toBe(0);
    expect(shadeGone(null)).toBe(0);
    expect(shadeUniforms(OWN).uSoftShadeGone).toBe(0);
    expect(shadeUniforms({ ...OWN, keepShare: 0.25 }).uSoftShadeGone).toBe(0);
    expect(shadeUniforms({ ...OWN, keepShare: 0.125 }).uSoftShadeGone).toBeCloseTo(6776 / 17576, 12);
    expect(shadeUniforms(null).uSoftShadeGone).toBe(0);
    expect(shadeHolders().uSoftShadeGone).toEqual({ value: 0 });
  });

  it('the older field lets its keep-out go by the same share: all gone it is the field with no keep-out, whole it is the field as it was', () => {
    const bare = { ...OWN, keep: [] };
    for (const [x, y] of [[250, 160], [420, 200], [690, 310], [800, 400], [600, 250]] as const) {
      expect(shadeFieldAt({ ...OWN, keepShare: 1 }, x, y)).toBe(shadeFieldAt(OWN, x, y));
      expect(shadeFieldAt({ ...OWN, keepShare: 0 }, x, y)).toBe(shadeFieldAt(bare, x, y));
      expect(shadeFieldAt({ ...OWN, keepShare: 0.5 }, x, y)).toBe(shadeFieldAt(OWN, x, y));
      const half = shadeFieldAt({ ...OWN, keepShare: 0.125 }, x, y);
      expect(half).toBeGreaterThanOrEqual(shadeFieldAt(OWN, x, y));
      expect(half).toBeLessThanOrEqual(shadeFieldAt(bare, x, y));
    }
  });

  it('the chunk works the scene\'s field twice only while the box goes, and mixes the two by the share gone', () => {
    const glsl = SHADE_GLSL.replace(/\s+/g, ' ');
    expect(glsl).toContain('uniform float uSoftShadeGone;');
    expect(glsl).toContain('float softShadeBoxed = 1.0;');
    expect(glsl).toContain('float softShadeScene(vec2 p, float light){ float boxed = softShadeSceneBy(p, light); if(uSoftShadeGone <= 0.0) return boxed; softShadeBoxed = 0.0; float bare = softShadeSceneBy(p, light); softShadeBoxed = 1.0; return mix(boxed, bare, uSoftShadeGone); }');
    // With no box asked for, the pool's form has no pool and the oval is not taken: the form a frame with no keep-out has.
    expect(glsl).toContain('float away = uSoftShadePool.z * softShadeBoxed > 0.0 ? softShadeCurve(');
    expect(glsl).toContain('if(uSoftShadeRise.y * softShadeBoxed > 0.0) return softShadeOval(p, form, more, light);');
    expect(SHADE_FIT_GLSL).toContain('if(uSoftShadePool.z * softShadeBoxed <= 0.0) return 1.0;');
    // The sky carries the chunk, and its own switch for the sharp sky's place under the box lets go by the same share.
    expect(SKY).toContain('stands = max(stands, (1.0 - uSoftShadeGone) * softShadeNear(');
  });

  it('the need\'s pass fits both forms in one picture of two rows, and is handed the share\'s holder', () => {
    expect(SHADE_NEED_FRAG).toContain('softShadeBoxed = gl_FragCoord.y < 1.0 ? 1.0 : 0.0;');
    const panorama = readFileSync('src/world/sky/panorama.ts', 'utf8');
    expect(panorama).toContain('const need = new THREE.WebGLRenderTarget(2, 2, {');
    expect(panorama).toContain("'uSoftShadeCam', 'uSoftShadeTurn', 'uSoftShadeGone'];");
  });

  it('blocks over the most: the nearest two are made one, and their box follows the weaker share, so a block that stays never takes in the whole of one that goes', () => {
    const CONFIG = JSON.parse(readFileSync('config/showcase.json', 'utf8')) as AppConfig;
    const part = (name: string, x: number, y: number, width: number, height: number): ScreenPart => ({ name, at: { x, y, width, height, space: 'frame' }, content: null }) as ScreenPart;
    const opening = (shares: Partial<OpeningView['parts']>): OpeningView => ({ state: 'opening', parts: { condition: 1, readings: 1, hours: 1, week: 1, 'tab-pill': 1, ...shares }, numbers: true, words: false });
    const made = (parts: ScreenPart[], view: OpeningView | null): ShadeSide => ({ props: { address: parseAddress('#/', CONFIG), frame: frameLayout(1408, 792), opening: view }, parts });
    // The place stands whole (share 1); a reading 30 px right of it and a day 330 px right of that arrive at one share.
    const three = [part('place', 0, 0, 20, 20), part('reading:wind', 50, 0, 20, 20), part('day:0', 400, 0, 20, 20)];
    const boxAt = (share: number) => shadeBlocksOf(made(three, opening({ readings: share, week: share })), null, [], 2)[0]!;
    // At rest every share is the same: the nearest two are one box over both, as on main.
    expect(shadeBlocksOf(made(three, null), null, [], 2)).toEqual([
      { rect: { x: 0, y: 0, width: 70, height: 20 }, limit: SHADE_LIMIT_WHITE, name: 'place + reading:wind' },
      { rect: { x: 400, y: 0, width: 20, height: 20 }, limit: SHADE_LIMIT_WHITE, name: 'day:0' },
    ]);
    // In a move the pair is the same two (nothing changes partner as the shares part) and the place keeps its whole share,
    // but the box reaches toward the arriving reading only as far as the reading's share: 20 px of its own and 0.4 of the 50 more.
    const part04 = shadeBlocksOf(made(three, opening({ readings: 0.4, week: 0.4 })), null, [], 2);
    expect(part04).toHaveLength(2);
    expect(part04[0]!.share ?? 1).toBe(1);
    expect(part04[0]!.rect.x).toBe(0);
    expect(part04[0]!.rect.width).toBeCloseTo(20 + 0.4 * 50, 9);
    expect(part04[1]).toEqual({ rect: { x: 400, y: 0, width: 20, height: 20 }, limit: SHADE_LIMIT_WHITE, share: 0.4, name: 'day:0' });
    expect(part04[0]!.name).toBe('place + reading:wind');
    // No step at either end of the move: a share next to 0 is next to the place alone, a share next to 1 next to the box at rest.
    expect(boxAt(0.001).rect.width).toBeCloseTo(20, 0);
    expect(boxAt(0.999).rect.width).toBeCloseTo(70, 0);
    let last = boxAt(0.01).rect.width;
    for (let s = 0.02; s <= 1.0001; s += 0.01) { const w = boxAt(Math.min(1, s)).rect.width; expect(w).toBeGreaterThanOrEqual(last); expect(w - last).toBeLessThan(0.6); last = w; }
    expect(last).toBe(70);
  });
});
