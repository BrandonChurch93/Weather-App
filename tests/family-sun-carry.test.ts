// THE SUN'S CARRY (the lead's queue of Dec 11, 2026, 4:04 PM MT: "the week sun's dress (frames 179 to 180)"). A sun of Now's row wore the row's shape and dress for as long as a plate of its name was
// staged, and the week's in the frame the stage let the sunk plate go: live 179 to 180 of Now to This Week, one frame (MEASURED, Desktop, the second day's sun: 71 thousand points changed by more than
// 40 of 255 in that frame, 53 and 51 thousand in the frames beside it). Now the sun rides only while it is nearer its plate than one plate width; on that way the week's sun comes over the row's by
// the carry, and one plate width away the sun is the week's alone, so the frame that lets the plate go changes nothing. Held on real frames (`stageFrame`), folded by the mover's own `stageMove`.
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { parseAddress } from '../src/app/address';
import type { AppConfig, Layout } from '../src/core/config';
import type { WorldFormat, WorldFrame, WorldObject } from '../src/core/frame';
import { BEATS_PER_BAR } from '../src/core/settings';
import { moveEndBars, moveState, screenMove } from '../src/motion/moves';
import { stageMove } from '../src/motion/stageMove';
import { stageFrame } from '../src/scenes';
import type { Staged } from '../src/scenes/contract';
import { FIRST_PLACE_AT } from '../src/scenes/settings';
import { standOf } from '../src/world/family';
import { loopAt } from '../src/world/family/motion';
import { CARRY, PLACES } from '../src/world/family/settings';
import { readJson } from './helpers';

const config = readJson<AppConfig>('config/showcase.json');
const LAYOUTS: Layout[] = ['desktop', 'ipad', 'iphone'];
const FRAME_BARS = 1 / 60 / config.motion.liveBeatSeconds / BEATS_PER_BAR, START_BARS = 3, DAYS = 7;
const formatOf = (layout: Layout): WorldFormat => ({ layout, width: config.sizes[layout].width, height: config.sizes[layout].height, pixelRatio: 1, tier: 'high', capture: false, diagnostic: null });
const staged = (path: string, bars: number, layout: Layout): WorldFrame => {
  const address = parseAddress(path, config);
  return { ...stageFrame({ address, format: formatOf(layout), motionBars: bars, worldMs: Date.parse(config.showcase.moment), place: { id: address.place, ...FIRST_PLACE_AT, utcOffsetMinutes: -360 }, values: null, config }), reducedMotion: true };
};
const asStaged = (frame: WorldFrame): Staged => ({ camera: frame.camera, air: frame.air, objects: [...frame.objects] });
function framesOf(fromPath: string, toPath: string, layout: Layout): WorldFrame[] {
  const move = screenMove(parseAddress(fromPath, config).route, parseAddress(toPath, config).route), end = moveEndBars(move, START_BARS), frames: WorldFrame[] = [];
  for (let bars = START_BARS; bars < end + FRAME_BARS / 2; bars += FRAME_BARS) {
    const to = staged(toPath, bars, layout);
    frames.push({ ...to, ...stageMove(asStaged(staged(fromPath, bars, layout)), asStaged(to), moveState(move, START_BARS, Math.min(bars, end))) } as WorldFrame);
  }
  return frames;
}
function stoodIn(frame: WorldFrame, day: number) {
  const icon = frame.objects.find((one: WorldObject) => one.id === `now.plate.${day}.icon` || one.id === `week.pillar.${day}.icon`)!;
  return standOf(icon, 'I01', frame.objects.filter((one) => one.part === 'platforms'), frame, loopAt(frame.motionBars));
}

describe('family-sun-carry: the row\'s sun becomes the week\'s by its carry, not in the frame its plate goes', () => {
  for (const [from, to] of [['/', '/week'], ['/week', '/']] as const) for (const layout of LAYOUTS) {
    const frames = framesOf(from, to, layout);
    it(`${layout}, ${from} to ${to}: in the frame beside the one where the stage lets a day's plate go (or first hands it) the icon stands a whole plate width off (carry 1), so that frame draws the week's sun alone on both sides`, () => {
      for (let day = 0; day < DAYS; day += 1) {
        const all = frames.map((frame) => stoodIn(frame, day));
        let edges = 0;
        for (let n = 1; n < all.length; n += 1) {
          if ((all[n].floats === null) === (all[n - 1].floats === null)) continue;
          edges += 1;
          expect((all[n].floats ? all[n] : all[n - 1]).carry, `day ${day}, frame ${n}`).toBe(1);
        }
        expect(edges, `day ${day}`).toBe(1);
      }
    });
    it(`${layout}, ${from} to ${to}: the way between the two suns is 13 frames or more, and no frame steps the carry by more than 14 in 100 (MEASURED most with the lift in beats 1 to 3.5, WEEK_LIFT_BEATS of src/motion/moves.ts: Desktop 0.065 over 28 to 29 frames, iPad 0.126 over 14, iPhone 0.116 over 15; with the lift in beats 0 to 4 it was Desktop 0.041 over 45 to 47, iPad 0.082 over 23, iPhone 0.075 over 24 to 25)`, () => {
      for (let day = 0; day < DAYS; day += 1) {
        const all = frames.map((frame) => stoodIn(frame, day)), between = all.filter((one) => one.floats !== null && one.carry > 0 && one.carry < 1);
        expect(between.length, `day ${day}`).toBeGreaterThanOrEqual(13);
        for (let n = 1; n < all.length; n += 1) if (all[n].floats && all[n - 1].floats) expect(Math.abs(all[n].carry - all[n - 1].carry), `day ${day}, frame ${n}`).toBeLessThan(0.14);
      }
    });
  }
  for (const layout of LAYOUTS) it(`${layout}, / to /week: the span a resting icon tells for its first step off the plate (\`step\`) is the span of the first frame that carries it, to the micrometre, for the lone sun and for a sun behind a cloud: the week's sun made ahead at rest is the one the move asks for`, () => {
    const frames = framesOf('/', '/week', layout), plates = (frame: WorldFrame) => frame.objects.filter((one) => one.part === 'platforms');
    for (const code of ['I01', 'I03']) for (let day = 0; day < DAYS; day += 1) {
      const icon = (frame: WorldFrame) => frame.objects.find((one: WorldObject) => one.id === `now.plate.${day}.icon` || one.id === `week.pillar.${day}.icon`)!;
      const rest = standOf(icon(frames[0]), code, plates(frames[0]), frames[0], loopAt(frames[0].motionBars));
      const first = frames.map((frame) => standOf(icon(frame), code, plates(frame), frame, loopAt(frame.motionBars))).find((one) => one.carry > 0)!;
      expect(rest.carry).toBe(0);
      expect(Math.round(first.span * 1e6), `${code}, day ${day}`).toBe(Math.round(rest.step * 1e6));
      expect(first.scale).toBe(rest.scale);
    }
  });
  it('the drawer: an icon rides only under a carry of 1; the week\'s sun is drawn over the row\'s by the carry, in the week\'s own dress by the week\'s own key, and the row\'s is whole until `CARRY.rowWhole`', () => {
    const drawer = readFileSync('src/world/family/index.ts', 'utf8');
    expect(drawer).toContain('const rides = floats !== null && carry < 1, weekKey = `${code}|${scale}|${size(span)}`;');
    expect(drawer).toContain('key = `${weekKey}${rides ? \'|row\' : \'\'}`;');
    expect(drawer).toContain('const over = rides && carry > 0 ? (cuts.get(WEEK_CUT) ?? cuts.set(WEEK_CUT, iconPieces(code as PlateCode, span, scale, \'one\').filter((piece) => piece.fire === true)).get(WEEK_CUT)!) : [];');
    expect(drawer).toContain('[[piece, true, Math.min(1, (1 - carry) / (1 - CARRY.rowWhole)), piece.nearerM ?? 0], ...over.filter((to) => to.name === piece.name).map((to): [IconPiece, boolean, number, number] => [to, false, carry, (to.nearerM ?? 0) + CARRY.overNearer * span])]');
    expect(drawer).toContain('clothes.get(`${row && piece.fire ? key : weekKey}|${piece.name}|${piece.mesh.positions.length}${led ? \'|mirror\' : \'\'}`, () => piece.mesh, carried(piece, row && piece.fire ? rowSunDress(dressOf(piece, scale, 1, led)) : dressOf(piece, scale, 1, led)), keeps);');
    // Restated Dec 12, 2026 (D687, D724): the line gains `* moon`, the share of the Moon that is here in a kind's place by night (1 for every icon but the Moon's row told `show`; tests/family-kind-moon.test.ts).
    expect(drawer).toContain('one.dress.arrival(glass, vapour, opacity * (piece.opacity ?? 1) * share * moon);');
    // The week's sun ahead: made at the rest's `step`, met at the door, asked and not drawn in a frame.
    expect(drawer).toContain('if (rides && carry === 0 && pieces.some((piece) => piece.fire === true)) {');
    expect(drawer).toContain('seat.ahead = `${code}|${scale}|${size(step)}`;');
    expect(drawer).toContain('const ahead = clothes.get(`${seat.ahead}|${piece.name}|${piece.mesh.positions.length}${led ? \'|mirror\' : \'\'}`, () => piece.mesh, carried(piece, dressOf(piece, scale, 1, led)), keeps);');
    expect(drawer).toContain('if (way.open) { put(ahead.dress, pass, model); if (way.more) return; }');
    // The door's other wears go by the same word, so a rest's own wear is never met twice and the other three always are.
    expect(drawer).toContain('const plain = s !== scale && row === rides;');
    expect(drawer).toContain('if ((s === scale && row === rides) || (!burns && !plain) || (s === scale && !row && rides && carry === 0)) continue;');
    expect(drawer).toContain('if (seat.ahead) clothes.loose(seat.ahead);');
    expect(drawer).not.toContain('row === !!floats');
  });
  it('where both suns stand, the sea behind shows through by an eighth at most; the week\'s is drawn nearer than the row\'s by less than a sun stands behind its cloud', () => {
    expect(CARRY.rowWhole).toBe(0.5);
    let most = 0;
    for (let carry = 0; carry <= 1; carry += 0.001) most = Math.max(most, (1 - Math.min(1, (1 - carry) / (1 - CARRY.rowWhole))) * (1 - carry));
    expect(most).toBeCloseTo(0.125, 6);
    expect(CARRY.overNearer).toBeGreaterThan(0);
    for (const places of Object.values(PLACES)) {
      const sun = (places as Record<string, readonly number[]>).sun, cloud = (places as Record<string, readonly number[]>).cloud;
      if (sun && cloud) expect(cloud[2] - sun[2]).toBeGreaterThan(CARRY.overNearer * 3);
    }
  });
});
