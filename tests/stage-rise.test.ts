// Now to This Week and back, on the three layouts (kit/FAULTS.md row 580; the lead's D1141, Dec 13, 2026): each day's icon
// stands over its plate, its foot at its height on its plate, on every frame until the crown of the pillar that rises beneath it is at the
// sea; the pillar stands under its icon on every frame; the icon's foot is never under the pillar's top; going back is the
// mirror. With STAGE_RISE_ROWS set to a folder, the frame's own numbers are written there (the lab's rows; nothing else reads them).
import { mkdirSync, writeFileSync } from 'node:fs';
import { HELD_TURN_M } from '../src/motion/settings';
import { describe, expect, it } from 'vitest';
import { parseAddress, type Address } from '../src/app/address';
import { loadConfig, type Layout } from '../src/core/config';
import * as motion from '../src/motion';
import { stageFrame } from '../src/scenes';
import type { Staged } from '../src/scenes/contract';
import { PLATE_DRAUGHT_SHARE } from '../src/scenes/now/settings';
import { FIRST_PLACE_AT } from '../src/scenes/settings';
import { plateTop } from '../src/world/family/geometry';
import { ROD } from '../src/world/stage/settings';
import { CROWN_ROUND_KEY } from '../src/motion/settings';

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
type Placed = { id: string; box: readonly number[]; at: { position: readonly number[]; scale: readonly number[] }; arrival?: { opacity: number } };
type Frame = { share: number; camera: unknown; objects: Placed[] };
const START = 3, FRAMES = 240, DAYS = 7, NEAR = 1e-9;
/** How near in height the plate's top and the crown's top stand on the frame the crown first stands over the plate, metres (the crown rises 2 to 2.6 mm a frame there). */
const MEET_M = 0.003;
/**
 * Glass that is seen: a plate cut by the sea, or a crown, with its top this far over the sea, metres. SEEN on stills of the first
 * cell F at 1 to 1 (iPhone and iPad): a plate with its top 2.8 mm up is a faint ring, at 1.7 mm it is not seen; a crown 0.9 mm up is
 * a small bright pill, at 2.9 mm a cap.
 */
const SEEN_M = 0.0028;
/** A plate going out of sight (src/motion/settings.ts, `PLATE_GONE_WAYS`) counts as glass that is seen while it has this share of its opacity or more. */
const PLATE_SEEN_SHARE = 0.25;
const seenShare = (one: Placed): number => one.arrival?.opacity ?? 1;
/** How high the plate's face is drawn over the sea, metres: the family draws the plate its draught lower than its box, and the face lies under the rim (src/world/family/index.ts, `plateAt`; geometry.ts, `plateTop`). */
const faceOf = (plate: Placed): number => { const wide = plate.box[0] * plate.at.scale[0], thick = plate.box[1] * plate.at.scale[1]; return plate.at.position[1] - PLATE_DRAUGHT_SHARE * thick + plateTop(wide, thick).floor; };
/** The most the icon's foot may bend in one frame, metres a frame a frame: the kink of the first cell F was 1.1 and 1.26 mm at frames 80 and 81; the lift's own bend is under 0.1 mm. */
const BEND_MOST_M = 0.0006;
/** Every frame of a move of one bar, 240 to the bar, as the mover stages it. */
function frames(from: string, to: string, layout: Layout): Frame[] {
  let mover = motion.moverFollow(motion.moverAt({ address: address(from), layout }), { address: address(to), layout }, START);
  const out: Frame[] = [];
  for (let f = 0; f <= FRAMES; f += 1) {
    const bars = START + f / FRAMES;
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

  it('until the crown is at the sea the icon stands over its plate and rides it down; the crown passes the plate\'s top at one height; glass that is seen is under the icon on every frame', () => {
    const wrong: string[] = [];
    const out: unknown[] = [];
    for (let day = 0; day < DAYS; day += 1) {
      const plateAt = find(there[0], `now.plate.${day}`)!.at.position, overPlate = footOf(iconOf(there[0], day)!) - topOf(find(there[0], `now.plate.${day}`)!);
      let crowned = -1, left = -1, passed = -1;
      there.forEach((frame, f) => {
        const icon = iconOf(frame, day), pillar = find(frame, `week.pillar.${day}`), plate = find(frame, `now.plate.${day}`);
        if (!icon) { wrong.push(`day ${day}, frame ${f}: no icon`); return; }
        const under = !pillar || topOf(pillar) < 0;
        if (!under && crowned < 0) crowned = f;
        // The plate goes across with the crown that rises beneath it (the lead's D1424), so the icon is measured against its plate where the plate stands at this frame; before, against the plate's place at frame 0.
        const off = across(icon.at.position, plate ? plate.at.position : plateAt);
        if (off > NEAR && left < 0) left = f;
        if (under && off > NEAR) wrong.push(`day ${day}, frame ${f}: the icon is ${off} m off its plate with the crown under the sea`);
        if (under && !plate) wrong.push(`day ${day}, frame ${f}: no plate and the crown under the sea`);
        if (Math.max(plate && seenShare(plate) >= PLATE_SEEN_SHARE ? topOf(plate) : -1, pillar ? topOf(pillar) : -1) < SEEN_M) wrong.push(`day ${day}, frame ${f}: no glass that is seen under the icon (the plate's top ${plate ? topOf(plate) : 'gone'} at ${plate ? seenShare(plate) : 0} of its opacity, the crown's ${pillar ? topOf(pillar) : 'none'})`);
        // The sea's cut never meets the face of a plate that is still seen (rows 580 and 594: the dark block with a straight edge).
        if (plate && seenShare(plate) > 0 && faceOf(plate) <= 0) wrong.push(`day ${day}, frame ${f}: the sea meets the face of a plate that is seen at ${seenShare(plate)} of its opacity (its face ${faceOf(plate)} m)`);
        if (passed < 0 && pillar && (!plate || topOf(pillar) >= topOf(plate))) {
          passed = f;
          if (!plate || topOf(pillar) - topOf(plate) > MEET_M) wrong.push(`day ${day}, frame ${f}: the crown's top ${topOf(pillar)} m first stands over the plate's ${plate ? topOf(plate) : 'gone'}: they do not meet at one height`);
        }
        if (under && plate && (footOf(icon) - topOf(plate) - overPlate < -NEAR || footOf(icon) - topOf(plate) - overPlate > HELD_TURN_M / 6 + NEAR)) wrong.push(`day ${day}, frame ${f}: the icon's foot is ${footOf(icon) - topOf(plate) - overPlate} m off its height over its plate with the crown under the sea`);
        if (f < FRAMES / 4 && plate && Math.abs(footOf(icon) - topOf(plate) - overPlate) > NEAR) wrong.push(`day ${day}, frame ${f}: the icon's foot is off its plate before the lift`);
        if (plate && seenShare(plate) > 0 && f > FRAMES / 2) wrong.push(`day ${day}, frame ${f}: the plate is still seen in the move's second half`);
        if (pillar && across(pillar.at.position, icon.at.position) > NEAR) wrong.push(`day ${day}, frame ${f}: the pillar is ${across(pillar.at.position, icon.at.position)} m off its icon`);
        if (pillar && footOf(icon) < topOf(pillar) - NEAR) wrong.push(`day ${day}, frame ${f}: the pillar stands through its icon`);
        if (rows) out.push({ day, f, share: frame.share, icon: icon.at.position, foot: footOf(icon), plate: plate ? plate.at.position : null, plateTop: plate ? topOf(plate) : null, plateWide: plate ? plate.box[0] * plate.at.scale[0] : null, pillar: pillar ? pillar.at.position : null, pillarTop: pillar ? topOf(pillar) : null, camera: day === 0 ? frame.camera : undefined });
      });
      if (crowned < 0 || left < crowned) wrong.push(`day ${day}: the icon leaves its plate at frame ${left}, the crown is at the sea at frame ${crowned}`);
      if (passed < crowned) wrong.push(`day ${day}: the crown passes the plate's top at frame ${passed}, before it is at the sea at frame ${crowned}`);
      if (rows) out.push({ day, crowned, left, passed });
    }
    if (rows) { mkdirSync(rows, { recursive: true }); writeFileSync(`${rows}/rise-${layout}.json`, JSON.stringify(out)); }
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
describe('the word the plates read of a crown is the word the rods are drawn by', () => {
  it('the motion\'s key for a crown\'s rounding is the rod\'s own', () => {
    expect(CROWN_ROUND_KEY).toBe(ROD.roundValue);
  });
});
