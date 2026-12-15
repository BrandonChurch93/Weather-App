// Now to This Week and back, on the three layouts (kit/FAULTS.md row 580; the lead's D1141, Dec 13, 2026): each day's icon
// stands over its plate, its foot at its height on its plate, on every frame until the crown of the pillar that rises beneath it is at the
// sea; the pillar stands under its icon on every frame; the icon's foot is never under the pillar's top; going back is the
// mirror. With STAGE_RISE_ROWS set to a folder, the frame's own numbers are written there (the lab's rows; nothing else reads them).
import { mkdirSync, writeFileSync } from 'node:fs';
import { HELD_TURN_M, PLATE_FACE_UNDER_WIDE, PLATE_TOP_UNDER_BOX } from '../src/motion/settings';
import { PLATE } from '../src/world/family/settings';
import { describe, expect, it } from 'vitest';
import { parseAddress, type Address } from '../src/app/address';
import { loadConfig, type Layout } from '../src/core/config';
import * as motion from '../src/motion';
import { stageFrame } from '../src/scenes';
import type { Staged } from '../src/scenes/contract';
import { PLATE_DRAUGHT_SHARE } from '../src/scenes/now/settings';
import { FIRST_PLACE_AT } from '../src/scenes/settings';
import { ROD } from '../src/world/stage/settings';
import { CROSSING_KEY, CROSSING_WHOLE_OF_PLATE, CROWN_AT_SEA_WAY, CROWN_ROUND_KEY, CROWN_SEEN_OF_PLATE } from '../src/motion/settings';
import { timeOfWay } from '../src/motion/ease';

const config = loadConfig();
const address = (path: string): Address => parseAddress(`${path}${path.includes('?') ? '&' : '?'}mode=capture`, config);
const real = (state: motion.Shown, motionBars: number): Staged => {
  const size = config.sizes[state.layout];
  const frame = stageFrame({
    address: state.address, format: { layout: state.layout, width: size.width, height: size.height, pixelRatio: 1, tier: 'final', capture: true, diagnostic: null },
    motionBars, worldMs: 0, place: { id: state.address.place, ...FIRST_PLACE_AT, utcOffsetMinutes: -420 }, values: null, config,
  });
  return { camera: frame.camera, air: frame.air, objects: [...frame.objects] };
};
type Placed = { id: string; box: readonly number[]; at: { position: readonly number[]; scale: readonly number[] }; arrival?: { opacity: number }; values: Record<string, unknown> };
type Frame = { share: number; camera: unknown; objects: Placed[] };
const START = 3, FRAMES = 240, DAYS = 7, NEAR = 1e-9;
/** The most frames an icon may have neither plate nor crown drawn under it (the lead's D1797 (3): aim 0 to 2, cap 6; the frames are the water seat's ring to carry, D1798). */
const BARE_FRAMES_MOST = 2;
const seenShare = (one: Placed): number => one.arrival?.opacity ?? 1;
/** The plate's drawn top over the sea, metres, its dished face (`PLATE_FACE_UNDER_WIDE` of its width under the rim): the family draws the plate its draught lower than its box (src/world/family/index.ts, `plateAt`), and the stage sinks it by that top (src/motion/settings.ts, `PLATE_TOP_UNDER_BOX`). */
const drawnTopOf = (plate: Placed): number => plate.at.position[1] + (plate.box[1] * plate.at.scale[1]) / 2 - PLATE_TOP_UNDER_BOX * plate.box[1] * plate.at.scale[1] - PLATE_FACE_UNDER_WIDE * plate.box[0] * plate.at.scale[0];
/** The most the icon's foot may bend in one frame, metres a frame a frame: the kink of the first cell F was 1.1 and 1.26 mm at frames 80 and 81; the lift's own bend is under 0.1 mm. */
const BEND_MOST_M = 0.0006;
/** Every frame of a move of one bar, 240 to the bar, as the mover stages it. */
function frames(from: string, to: string, layout: Layout, late = 0, aBar = FRAMES, only: readonly [number, number] = [0, 1]): Frame[] {
  let mover = motion.moverFollow(motion.moverAt({ address: address(from), layout }), { address: address(to), layout }, START);
  const out: Frame[] = [];
  for (let f = 0; f <= Math.ceil(aBar); f += 1) {
    // A move started `late` of a frame after a frame, at `aBar` frames to the bar; `only`: the shares of the bar that are staged.
    const bars = START + Math.min(1, Math.max(0, f - late) / aBar);
    if (bars - START < only[0] || bars - START > only[1]) continue;
    mover = motion.moverSettle(mover, bars);
    const moving = motion.moveNow(mover, bars);
    const staged = motion.moverStaged(mover, bars, (state) => real(state, bars));
    out.push({ share: moving ? moving.state.share : f === 0 ? 0 : 1, camera: staged.camera, objects: staged.objects as unknown as Placed[] });
  }
  return out;
}
const tall = (one: Placed): number => one.box[1] * one.at.scale[1];
const topOf = (one: Placed): number => one.at.position[1] + tall(one) / 2;
const footOf = (one: Placed): number => one.at.position[1] - tall(one) / 2;
const across = (a: readonly number[], b: readonly number[]): number => Math.hypot(a[0] - b[0], a[2] - b[2]);
const find = (frame: Frame, id: string): Placed | undefined => frame.objects.find((one) => one.id === id);
const iconOf = (frame: Frame, day: number): Placed | undefined => find(frame, `now.plate.${day}.icon`) ?? find(frame, `week.pillar.${day}.icon`);
const rows = process.env.STAGE_RISE_ROWS;

describe.each(['desktop', 'ipad', 'iphone'] as Layout[])('Now to This Week on %s: the icon stands on glass (row 580)', (layout) => {
  const there = frames('/?kind=rain', '/week?kind=rain', layout);
  const back = frames('/week?kind=rain', '/?kind=rain', layout);

  it('a bar of 240 frames, and the move over by its last', () => {
    expect(there).toHaveLength(FRAMES + 1);
    expect(there[FRAMES].share).toBe(1);
  });

  // LAB ONLY (the lead's D1722, Dec 14, 2026; rows 580 and 594; kit/spec/MOTION.md line 1143): the icons rise, the pillars rise out
  // of the sea beneath them as rigid wholes, the plates sink under the water. An icon may have neither plate nor crown under it for
  // at most 6 frames, and only while it goes the move's own way on every one of them.
  it('the plate sinks whole and rigid and is under before the crown breaks the sea; the icon rises on every frame of the lift and rides the crown from the frame the crown has it', () => {
    const wrong: string[] = [], said: string[] = [];
    const out: unknown[] = [];
    for (let day = 0; day < DAYS; day += 1) {
      const first = find(there[0], `now.plate.${day}`)!, overPlate = footOf(iconOf(there[0], day)!) - topOf(first), overCrown = footOf(iconOf(there[FRAMES], day)!) - topOf(find(there[FRAMES], `week.pillar.${day}`)!);
      let crowned = -1, shown = -1, under = -1, caught = -1, bare = 0, lifts = -1, rests = -1, firstCut = 0;
      there.forEach((frame, f) => {
        const icon = iconOf(frame, day), pillar = find(frame, `week.pillar.${day}`), plate = find(frame, `now.plate.${day}`);
        if (!icon) { wrong.push(`day ${day}, frame ${f}: no icon`); return; }
        const crownTop = pillar ? topOf(pillar) : -1, drawnTop = plate ? drawnTopOf(plate) : -1, seen = plate ? seenShare(plate) : 0;
        if (crownTop > 0 && crowned < 0) crowned = f;
        // The crown is drawn or not at all, and never as a speck: from the frame the sea cuts it `CROWN_SEEN_OF_PLATE` of its plate's width (the lead's D1797 (4)).
        const cut = pillar ? motion.cutWideOf(pillar as never) : 0, crownSeen = pillar !== undefined && crownTop > 0 && seenShare(pillar) > 0;
        if (pillar && seenShare(pillar) !== (cut >= CROWN_SEEN_OF_PLATE * first.box[0] * first.at.scale[0] ? 1 : 0)) wrong.push(`day ${day}, frame ${f}: the pillar is drawn at ${seenShare(pillar)} of its opacity with the sea cutting its crown ${cut} m wide`);
        if (crownSeen && shown < 0) { shown = f; firstCut = cut / (first.box[0] * first.at.scale[0]); }
        if (!crownSeen && shown >= 0) wrong.push(`day ${day}, frame ${f}: the crown is not drawn after frame ${shown}`);
        if (plate) {
          // Rigid, by place alone: its size is its size at rest, and it is drawn whole or not at all, by its drawn top and the sea.
          if (plate.at.scale.some((value, i) => Math.abs(value - first.at.scale[i]) > NEAR)) wrong.push(`day ${day}, frame ${f}: the plate's size changes`);
          if (seen !== (drawnTop > 0 ? 1 : 0)) wrong.push(`day ${day}, frame ${f}: the plate is drawn at ${seen} of its opacity with its drawn top ${drawnTop} m over the sea`);
          if (f > 0 && topOf(plate) > topOf(find(there[f - 1], `now.plate.${day}`)!) + NEAR) wrong.push(`day ${day}, frame ${f}: the plate comes back up`);
        }
        if (drawnTop <= 0 && under < 0) under = f;
        if (drawnTop > 0 && under >= 0) wrong.push(`day ${day}, frame ${f}: the plate is over the sea again after frame ${under}`);
        if (drawnTop > 0 && crownTop > 0) wrong.push(`day ${day}, frame ${f}: the crown is through the sea (${crownTop} m) with the plate still over it (${drawnTop} m)`);
        const foot = footOf(icon), was = f > 0 ? footOf(iconOf(there[f - 1], day)!) : foot;
        if (foot < was - NEAR) wrong.push(`day ${day}, frame ${f}: the icon's foot turns back (${was} to ${foot})`);
        if (foot > was + NEAR) { if (lifts < 0) lifts = f; rests = f; }
        if (drawnTop <= 0 && !crownSeen && f < FRAMES / 2) { bare += 1; if (!(foot > was + NEAR)) wrong.push(`day ${day}, frame ${f}: the icon holds over open water`); }
        if (f < FRAMES / 4 && plate && Math.abs(foot - topOf(plate) - overPlate) > NEAR) wrong.push(`day ${day}, frame ${f}: the icon's foot is off its plate before the lift`);
        // The crown has it: its foot stands over the crown's top as it does at rest (or as it stood over its plate, between the two), the turn's own rounding apart.
        const over = foot - crownTop, low = Math.min(overPlate, overCrown), high = Math.max(overPlate, overCrown) + HELD_TURN_M / 6;
        if (caught < 0 && crownTop > 0 && over <= high + NEAR) caught = f;
        if (caught >= 0 && (over < low - NEAR || over > high + NEAR)) wrong.push(`day ${day}, frame ${f}: the icon's foot is ${over} m over the crown that has it (from frame ${caught})`);
        if (pillar && across(pillar.at.position, icon.at.position) > NEAR) wrong.push(`day ${day}, frame ${f}: the pillar is ${across(pillar.at.position, icon.at.position)} m off its icon`);
        if (pillar && foot < crownTop - NEAR) wrong.push(`day ${day}, frame ${f}: the pillar stands through its icon`);
        if (rows) out.push({ day, f, share: frame.share, icon: icon.at.position, foot, plate: plate ? plate.at.position : null, plateTop: plate ? drawnTop : null, plateSeen: seen, pillar: pillar ? pillar.at.position : null, pillarTop: pillar ? crownTop : null, camera: day === 0 ? frame.camera : undefined });
      });
      // Every frame between the lift's first and its last moves the icon up (none holds mid move).
      for (let f = lifts; f <= rests; f += 1) if (!(footOf(iconOf(there[f], day)!) > footOf(iconOf(there[f - 1], day)!) + NEAR)) wrong.push(`day ${day}, frame ${f}: the icon's height holds mid move`);
      if (under < 0 || crowned < 0 || under > crowned) wrong.push(`day ${day}: the plate's top is under at frame ${under}, the crown breaks the sea at frame ${crowned}`);
      if (shown < crowned || bare !== shown - under) wrong.push(`day ${day}: ${bare} frames with neither, plate under at frame ${under}, the break at ${crowned}, the crown drawn from ${shown}`);
      if (bare > BARE_FRAMES_MOST) wrong.push(`day ${day}: ${bare} frames with neither plate nor crown under the icon`);
      if (caught < 0) wrong.push(`day ${day}: the crown never has the icon`);
      said.push(`day ${day}: plate under F${under}, crown breaks F${crowned}, drawn from F${shown} at ${firstCut.toFixed(3)} of the plate, neither ${bare}, lift F${lifts} to F${rests}, crown has the icon F${caught}`);
      if (rows) out.push({ day, crowned, shown, firstCut, under, caught, bare });
    }
    if (rows) { mkdirSync(rows, { recursive: true }); writeFileSync(`${rows}/rise-${layout}.json`, JSON.stringify(out)); }
    console.info(`${layout}: ${said.join('; ')}`);
    expect(wrong).toEqual([]);
  });

  it('the icon\'s foot has no frame at which its path bends: value and slope run on through the hand-over, both ways', () => {
    const wrong: string[] = [];
    for (const [name, frames] of [['there', there], ['back', back]] as const) {
      for (let day = 0; day < DAYS; day += 1) {
        const feet = frames.map((frame) => footOf(iconOf(frame, day)!));
        let most = 0, at = -1;
        for (let f = 1; f < FRAMES; f += 1) { const bend = Math.abs(feet[f + 1] - 2 * feet[f] + feet[f - 1]); if (bend > most) { most = bend; at = f; } }
        if (most > BEND_MOST_M) wrong.push(`${name}, day ${day}: the foot bends ${most} m at frame ${at}`);
      }
    }
    expect(wrong).toEqual([]);
  });

  it('going back is the mirror: the icon of a frame of the way back stands where it stood as far before the end of the way there', () => {
    const wrong: string[] = [];
    for (let day = 0; day < DAYS; day += 1) {
      back.forEach((frame, f) => {
        const icon = iconOf(frame, day), mirror = iconOf(there[FRAMES - f], day);
        if (!icon || !mirror) { wrong.push(`day ${day}, frame ${f}: no icon`); return; }
        const off = Math.hypot(...icon.at.position.map((value, i) => value - mirror.at.position[i]));
        if (Math.abs(footOf(icon) - footOf(mirror)) > NEAR) wrong.push(`day ${day}, frame ${f}: its foot is ${footOf(icon) - footOf(mirror)} m from its height on the way there`);
        const plate = find(frame, `now.plate.${day}`), plateThere = find(there[FRAMES - f], `now.plate.${day}`);
        if (!plate !== !plateThere || (plate && plateThere && Math.abs(topOf(plate) - topOf(plateThere)) > NEAR)) wrong.push(`day ${day}, frame ${f}: the plate is not where it was on the way there`);
        const pillar = find(frame, `week.pillar.${day}`), pillarThere = find(there[FRAMES - f], `week.pillar.${day}`);
        if (!pillar !== !pillarThere || (pillar && pillarThere && Math.abs(topOf(pillar) - topOf(pillarThere)) > NEAR)) wrong.push(`day ${day}, frame ${f}: the pillar is not where it was on the way there`);
        if (off > NEAR) wrong.push(`day ${day}, frame ${f}: ${off} m from its place on the way there`);
      });
    }
    expect(wrong).toEqual([]);
  });
});

// LAB ONLY (D1618, row 594): the plate's disc draws in to its crown by the crown's rounding, which the stage writes on the rod.
/** The least the crown has grown, in frames, on the first frame it is over the sea (src/motion/moves.ts, `WEEK_LIFT_ON_GRID_BEATS`; the lead's D1791: at 0.46 it was a dash). */
const CROWN_FIRST_FRAME_GROWN_LEAST = 0.8;
/** The starts the crossing is counted at (the lead's D1803, the keeper's word): the move begun this share of a frame after a frame at 60 frames a beat, and on a frame at the film's beat (105 to the minute: 34.29 frames a beat). */
const STARTS: readonly { name: string; late: number; aBar: number }[] = [{ name: '0', late: 0, aBar: FRAMES }, { name: '0.25', late: 0.25, aBar: FRAMES }, { name: '0.5', late: 0.5, aBar: FRAMES }, { name: '0.75', late: 0.75, aBar: FRAMES }, { name: 'film', late: 0, aBar: (4 * 60 * 60) / 105 }];
/** The most frames with neither plate nor crown drawn at any of those starts (the lead's D1797 (3): aim 0 to 2, cap 6). */
const BARE_AT_ANY_START_MOST = 3;
/** The shares of the bar the crossing is staged between, there (back: 1 less each): wide of the plate's last frame and the last crown's first. */
const CROSSING_SHARES = [0.3, 0.38] as const;
describe.each(['desktop', 'ipad', 'iphone'] as Layout[])('the crossing off the frame grid on %s (D1803)', (layout) => {
  it('frames with neither plate nor crown drawn, there and back, with the move started on a frame, a quarter, a half and three quarters of a frame late, and at the film\'s beat', () => {
    const drawn = (one: Placed | undefined, top: (one: Placed) => number): boolean => one !== undefined && seenShare(one) > 0 && top(one) > 0;
    const said: string[] = [], wrong: string[] = [];
    for (const start of STARTS) for (const way of ['there', 'back'] as const) {
      const run = way === 'there' ? frames('/?kind=rain', '/week?kind=rain', layout, start.late, start.aBar, CROSSING_SHARES) : frames('/week?kind=rain', '/?kind=rain', layout, start.late, start.aBar, [1 - CROSSING_SHARES[1], 1 - CROSSING_SHARES[0]]);
      const counts: number[] = [];
      for (let day = 0; day < DAYS; day += 1) {
        const state = run.map((frame) => (drawn(find(frame, `now.plate.${day}`), drawnTopOf) ? 'plate' : drawn(find(frame, `week.pillar.${day}`), topOf) ? 'crown' : 'neither'));
        const ends = way === 'there' ? ['plate', 'crown'] : ['crown', 'plate'];
        if (state[0] !== ends[0] || state[state.length - 1] !== ends[1]) wrong.push(`${start.name} ${way} day ${day}: the staged frames run from ${state[0]} to ${state[state.length - 1]}`);
        const bare = state.filter((one) => one === 'neither').length;
        if (bare > BARE_AT_ANY_START_MOST) wrong.push(`${start.name} ${way} day ${day}: ${bare} frames with neither`);
        counts.push(bare);
      }
      said.push(`${start.name} ${way} ${counts.join(',')}`);
    }
    console.info(`${layout} bare frames by start, days 0 to 6: ${said.join('; ')}`);
    expect(wrong).toEqual([]);
  });
  // LAB ONLY (the water seat's ask of Dec 14, 2026, 10:43 AM MT; src/motion/settings.ts, `CROSSING_KEY`): the share the water's ring from the plate's rim is keyed to.
  it('the crossing\'s share on a crown: 0 with the plate\'s top over the sea, more on every frame from the one the plate\'s top is under, 1 where the sea cuts the crown 0.45 of its plate, the mirror back, at every start', () => {
    const wrong: string[] = [], quick: string[] = [];
    for (const start of STARTS) for (const way of ['there', 'back'] as const) {
      const staged = way === 'there' ? frames('/?kind=rain', '/week?kind=rain', layout, start.late, start.aBar, CROSSING_SHARES) : frames('/week?kind=rain', '/?kind=rain', layout, start.late, start.aBar, [1 - CROSSING_SHARES[1], 1 - CROSSING_SHARES[0]]);
      const run = way === 'there' ? staged : [...staged].reverse();
      for (let day = 0; day < DAYS; day += 1) {
        let before = 0, oneFrame = false;
        run.forEach((frame, f) => {
          const plate = find(frame, `now.plate.${day}`), crown = find(frame, `week.pillar.${day}`);
          const share = crown?.values[CROSSING_KEY];
          const at = `${start.name} ${way} day ${day} frame ${f}`;
          if (crown === undefined) { if (before > 0) wrong.push(`${at}: the crown is not staged after its share was ${before}`); return; }
          if (typeof share !== 'number') { wrong.push(`${at}: no share on the crown`); return; }
          const plateOver = plate !== undefined && seenShare(plate) > 0 && drawnTopOf(plate) > 0;
          if (plateOver && share !== 0) wrong.push(`${at}: ${share} with the plate's top over the sea`);
          if (!plateOver && before < 1 && share <= before && f > 0) wrong.push(`${at}: ${share} after ${before}, it does not move`);
          if (share < before) wrong.push(`${at}: ${share} after ${before}, it turns back`);
          const cut = motion.cutWideOf(crown as never), wide = plate ? plate.box[0] * plate.at.scale[0] : Number.NaN;
          if (plate && (share >= 1) !== (cut >= CROSSING_WHOLE_OF_PLATE * wide - 1e-9)) wrong.push(`${at}: share ${share} with the sea's cut ${cut / wide} of the plate`);
          // Never 0 to 1 by the form (the keeper's word of 10:57 AM MT): a crown whose flat middle is already as wide as that share of its plate would step in one frame at any speed.
          const half = (crown.box[0] * crown.at.scale[0]) / 2, round = crown.values[CROWN_ROUND_KEY];
          if (plate && half * (1 - (typeof round === 'number' ? round : 0)) >= (CROSSING_WHOLE_OF_PLATE * wide) / 2) wrong.push(`${at}: the crown's flat middle is as wide as ${CROSSING_WHOLE_OF_PLATE} of its plate`);
          if (before === 0 && share >= 1 && f > 0) oneFrame = true;
          before = share;
        });
        if (before < 1) wrong.push(`${start.name} ${way} day ${day}: the share ends at ${before}`);
        if (oneFrame) quick.push(`${start.name} ${way} day ${day}`);
      }
    }
    // By its speed a tall crown is 0.45 of its plate wide within one frame of the break: named, not a fault of the value (it is the crossing's own length).
    console.info(`${layout} crossings whose share goes 0 to 1 between two frames (${quick.length} of ${STARTS.length * 2 * DAYS}): ${quick.join('; ')}`);
    expect(wrong).toEqual([]);
  });
});
describe('the crossing stands on the frame grid', () => {
  it('the crown breaks the sea just after a whole frame, and the plate\'s top goes under between that frame and the break', () => {
    const framesABeat = FRAMES / 4;
    const breaks = (motion.WEEK_LIFT_BEATS[0] + timeOfWay('swell', CROWN_AT_SEA_WAY) * (motion.WEEK_LIFT_BEATS[1] - motion.WEEK_LIFT_BEATS[0])) * framesABeat;
    const under = breaks - motion.WEEK_PLATE_LEADS_CROWN_BEATS * framesABeat;
    expect(Math.ceil(breaks) - breaks).toBeGreaterThanOrEqual(CROWN_FIRST_FRAME_GROWN_LEAST);
    expect(under).toBeGreaterThan(Math.floor(breaks));
    expect(under).toBeLessThan(breaks);
  });
});
describe('the word the plates read of a crown is the word the rods are drawn by', () => {
  it('the plate\'s drawn top is under its box by the draught the family draws it at', () => {
    expect(PLATE_TOP_UNDER_BOX).toBe(PLATE_DRAUGHT_SHARE);
    expect(PLATE_TOP_UNDER_BOX).toBe(PLATE.draughtShare);
    expect(PLATE_FACE_UNDER_WIDE).toBe(PLATE.dishDepthShare);
  });
  it('the motion\'s key for a crown\'s rounding is the rod\'s own', () => {
    expect(CROWN_ROUND_KEY).toBe(ROD.roundValue);
  });
});
