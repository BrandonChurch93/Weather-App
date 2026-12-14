// The `sun` unit's staging (kit/spec/MOTION.md 6.4 and 12.6): the glass arch
// standing in the sea, the wide make on desktop and iPad and the narrow make
// on iPhone (SP29), under the camera the five instrument pages share.
// Stand-in boxes: two legs and a beam.

import { defineScene } from '../contract';
import { cameraConfig } from '../camera';
import { instrumentCamera, instrumentPlace } from '../instruments';
import { ARCH_PIECES, LAB_ARCH_LEG_IN, LAB_ARCH_OUTLINE, LAB_ARCH_TICKS, LAB_ARCH_TUBE_M, LAB_ARCH_UNDER_SHARE, ARCH_SUN_ACROSS_SHARE, ARCH_SUN_ENDS_SHARE, ARCH_SUN_NO_VALUE_SHARE, ARCH_SUN_SHARE, ARCH_SUN_UNDER_MINUTES, ARCH_SUN_UNDER_SHARE, ARCH_SUN_UP_SHARE } from '../instruments.settings';
import { airOf, box, kindOf, worldOf } from '../shared';

const UNIT = 'sun';
const DEG_PER_RAD = 180 / Math.PI;

export default defineScene({
  unit: UNIT,
  parts: ['sky', 'light', 'water', 'arch', 'arch-sun'],
  stage(input) {
    const { address, format, config } = input;
    const layout = format.layout;
    const heroes = cameraConfig(config).heroes;
    const make = heroes.archNarrow.layouts.includes(layout) ? 'narrow' : 'wide';
    const arch = make === 'narrow' ? heroes.archNarrow : heroes.archWide;
    const place = instrumentPlace(config, layout, UNIT);
    const objects = worldOf(input);
    // LAB (cell arch, turn 5): the arch is ONE round tube standing in the sea, flat on, its two outlines the picture's BY STATION
    // (`LAB_ARCH_OUTLINE`): round the half turn the outer and the inner outline run smooth through the stations' radii about the
    // round's middle, and under that middle each leg stands straight with its foot station's two. The tube's middle line is the
    // mean of the two outlines and its thickness their difference. It is staged as `ARCH_PIECES` pieces along that line, each
    // turned to lie along it and as thick as the tube is at its middle; the stage's one body runs smooth through their joints.
    // Each leg runs on under the water by `LAB_ARCH_UNDER_SHARE` of its thickness, where the glass cuts it.
    const halfM = arch.widthM / 2, middleM = Math.max(0, arch.heightM - halfM);
    const outline = LAB_ARCH_OUTLINE[make], spans = outline.length - 1;
    const outlineAt = (turnShare: number, which: 0 | 1): number => {
      const along = Math.min(spans, Math.max(0, turnShare * spans)), from = Math.min(spans - 1, Math.floor(along)), t = along - from, t2 = t * t, t3 = t2 * t;
      const at = (station: number) => outline[Math.min(spans, Math.max(0, station))][which] * halfM;
      return ((-t3 + 2 * t2 - t) * at(from - 1) + (3 * t3 - 5 * t2 + 2) * at(from) + (-3 * t3 + 4 * t2 + t) * at(from + 1) + (t3 - t2) * at(from + 2)) / 2;
    };
    const lineAt = (turnShare: number) => (outlineAt(turnShare, 0) + outlineAt(turnShare, 1)) / 2;
    // TURN 8: how far a leg stands in toward the arch's middle at a height under the round's middle (`LAB_ARCH_LEG_IN`), metres.
    const legIn = (leg: 'right' | 'left', heightM: number): number => {
      const list = LAB_ARCH_LEG_IN[make][leg], ends = list.length - 1;
      if (ends < 1 || middleM <= 0) return list[0] * halfM;
      const along = Math.min(ends, Math.max(0, (1 - heightM / middleM) * ends)), from = Math.min(ends - 1, Math.floor(along)), t = along - from, t2 = t * t, t3 = t2 * t;
      const at = (station: number) => list[Math.min(ends, Math.max(0, station))] * halfM;
      return ((-t3 + 2 * t2 - t) * at(from - 1) + (3 * t3 - 5 * t2 + 2) * at(from) + (-3 * t3 + 4 * t2 + t) * at(from + 1) + (t3 - t2) * at(from + 2)) / 2;
    };
    const thickAt = (turnShare: number) => outlineAt(turnShare, 0) - outlineAt(turnShare, 1);
    const rightLegM = middleM + thickAt(0) * LAB_ARCH_UNDER_SHARE, leftLegM = middleM + thickAt(1) * LAB_ARCH_UNDER_SHARE;
    const bowM = (Math.PI * (lineAt(0) + lineAt(1))) / 2, lengthM = rightLegM + bowM + leftLegM;
    // A joint of the line: its place and where it is of the half turn (0 down the right leg, 1 down the left).
    const point = (index: number): [number, number, number] => {
      const along = (lengthM * index) / ARCH_PIECES;
      if (along <= rightLegM) return [place.x + lineAt(0) - legIn('right', middleM - rightLegM + along), middleM - rightLegM + along, 0];
      if (along >= lengthM - leftLegM) return [place.x - lineAt(1) + legIn('left', middleM - leftLegM + lengthM - along), middleM - leftLegM + lengthM - along, 1];
      const turnShare = (along - rightLegM) / bowM, turnAt = Math.PI * turnShare;
      return [place.x + lineAt(turnShare) * Math.cos(turnAt), middleM + lineAt(turnShare) * Math.sin(turnAt), turnShare];
    };
    for (let index = 0; index < ARCH_PIECES; index += 1) {
      const [fromX, fromY, fromShare] = point(index);
      const [toX, toY, toShare] = point(index + 1);
      const thick = thickAt((fromShare + toShare) / 2);
      objects.push(box(UNIT, `sun.arch.${index}`, 'arch', [(fromX + toX) / 2, (fromY + toY) / 2, place.z], [Math.hypot(toX - fromX, toY - fromY), thick, thick], { make, index, of: ARCH_PIECES }, [0, 0, Math.atan2(toY - fromY, toX - fromX) * DEG_PER_RAD]));
    }
    // LAB (cell arch, turns 3, 4, 6 and 6b): the tick marks (`LAB_ARCH_TICKS`), the arch's own, in its one body: each a small sliver
    // inside the tube, pointing across it: round the crown about the round's middle, the middle one at the top, then down each leg.
    // TURN 6b, their line: a tick's OUTER end stands one gap (`gap`) under the tube's inner outline where the tick is, so their line
    // follows that outline; its middle is half its length further in, so a longer one reaches further in. A tick's box is its outer
    // end's width and its length; it carries its inner end's width. The step down the legs is as it was (turn 4's round, `radiusShare`).
    const ticks = LAB_ARCH_TICKS[make], last = ticks.round - 1, gapM = arch.widthM * ticks.gap, legM = middleM;
    const tickStepM = (ticks.stepDeg / DEG_PER_RAD) * (halfM - LAB_ARCH_TUBE_M[make] / 2) * ticks.radiusShare;
    const tick = (index: number, deg: number, downM: number, [long, outer, inner]: readonly [number, number, number]) => {
      const turnAt = deg / DEG_PER_RAD, inM = outlineAt(Math.min(1, Math.max(0, 0.5 - deg / 180)), 1) - gapM - (arch.widthM * long) / 2;
      const leanM = downM > 0 ? legIn(deg > 0 ? 'right' : 'left', legM - downM) : 0; // turn 8: a leg's tick leans with its leg (6b: the ticks' line follows the inner outline)
      objects.push(box(UNIT, `sun.arch.tick.${index}`, 'arch', [place.x + Math.sin(turnAt) * (inM - leanM), legM + Math.cos(turnAt) * inM - downM, place.z], [arch.widthM * outer, arch.widthM * long, arch.widthM * outer], { make, tick: index, of: ticks.round + 2 * ticks.legs, inner: arch.widthM * inner }, [0, 0, -deg]));
    };
    for (let index = 0; index <= last; index += 1) tick(index, (index - last / 2) * ticks.stepDeg, 0, index * 2 === last ? ticks.top : index === 0 || index === last ? ticks.ends : ticks.plain);
    for (let down = 1; down <= ticks.legs; down += 1) for (const side of [-1, 1]) tick(ticks.round + 2 * (down - 1) + (side + 1) / 2, side * 90, down * tickStepM, ticks.plain);
    // The glass sun (SCREENS section 4), a named stand-in: on a half ellipse inside the arch (`ARCH_SUN_ACROSS_SHARE`, `ARCH_SUN_UP_SHARE`; the hero's seen box stays the arch's), at the share of the
    // day that has passed (0 at sunrise on the left foot, 1 at sunset on the right); with no value, at the top with `share` null.
    const rise = input.values?.get('sun.rise')?.raw;
    const set = input.values?.get('sun.set')?.raw;
    // DATA's lines (Dec 12, 2026; told to the stage, not asked): from sunset to sunrise the values give the NEXT sunrise and the LAST
    // sunset (SCREENS.md check 21), so the set is before the rise and no share of a day has passed. SCREENS.md, Sun: "at night it
    // rests under the water line at the foot it will rise from". First form of Dec 12, 1:17 AM MT: no sun staged at night (the
    // water hides nothing: a box under the line drew a whole bright sun over the water). Now see THE SUN UNDER THE WATER, below.
    // DATA's line (Dec 12, 2026; told to the stage, not asked): a polar night has no sunrise and no sunset in reach, and the values
    // then say the event waited for with no time (`sun.next` is "sunrise"). SEEN at Utqiagvik: the sun stood bright at the top.
    const polarNight = typeof rise !== 'number' && typeof set !== 'number' && input.values?.get('sun.next')?.raw === 'sunrise';
    const night = typeof rise === 'number' && typeof set === 'number' && set <= rise;
    const share = typeof rise === 'number' && typeof set === 'number' && set > rise ? Math.min(1, Math.max(0, (input.worldMs - rise) / (set - rise))) : null;
    const sun = arch.widthM * ARCH_SUN_SHARE;
    // THE SUN UNDER THE WATER (the lead's row of Dec 12, 2026, 3:42 PM MT; kit/spec/MOTION.md 6.4: "Outside sunrise to sunset the sun
    // rests just under the water at the nearer foot", "Passing sunset or sunrise, the sun sinks or rises through the water line"; its
    // test: "At night the sun's centre is below the water line"). MEASURED on main d881decf, Desktop, the hour's move from 8:00 PM to
    // 9:00 PM: the sun unformed where it stood (glass 0 at 0.35 of the move, gone at 0.5) and never met the water. At night the sun
    // is now staged whole under the line at the foot nearer in time (the right one from sunset to the night's middle, then the left
    // one, where it will rise), `ARCH_SUN_UNDER_SHARE` of its width under, so the two ends of a move across sunset or sunrise hold
    // one object and the mover eases it down through the line. The water hides nothing, so the family's drawer cuts this row at the
    // water (src/world/family/settings.ts, `ARCH_SUN.waterCut`): under the line nothing of it is drawn. `sunk`: 1 under, 0 by day.
    // A polar night names no foot (no sunrise in reach): no sun is staged, as before.
    const turn = (night ? (input.worldMs - (set as number) <= (rise as number) - input.worldMs ? 1 : 0) : share ?? ARCH_SUN_NO_VALUE_SHARE) * Math.PI;
    // THE PATH'S TWO ENDS (the lead's D691 and D707, Dec 12, 2026; MEASURED on the stack 0b1245cd at 8:30 PM, "In 0 minutes": the sun
    // stood whole over the water inside the arch with its image under it, and nothing said it had set). Over the first and the last
    // `ARCH_SUN_ENDS_SHARE` of the day the lift that rests the sun whole on the water eases to none, so at sunset and at sunrise its
    // middle is on the water line, inside the arch, and the family's water cut draws its upper half alone. Across, it is as it was.
    const ends = share === null ? 1 : Math.min(1, Math.min(share, 1 - share) / ARCH_SUN_ENDS_SHARE), rested = ends * ends * (3 - 2 * ends);
    // THE SUN GOES UNDER BY THE CLOCK (fault row 477, the lead's D742 of Dec 12, 2026; MEASURED on 5d8319bb, one still a minute: a
    // half sun on the line at 8:30 PM and none at 8:31 PM, none at 5:32 AM and a half sun at 5:33 AM, a cut of half a disc in one
    // step). Over the night's first and last `ARCH_SUN_UNDER_MINUTES` the sun eases from the line to its rest under it, so by the
    // minute it goes on down after sunset and comes up before sunrise; its middle is under the line from the night's first second on.
    const nearMs = night ? Math.min(input.worldMs - (set as number), (rise as number) - input.worldMs) : 0;
    // A clock outside the night the values name (the values of one hour staged at another's clock) eases nothing: the rest, as before.
    const under = nearMs < 0 ? 1 : Math.min(1, nearMs / (ARCH_SUN_UNDER_MINUTES * 60_000)), sunken = under * under * (3 - 2 * under);
    const upM = night ? -sun * ARCH_SUN_UNDER_SHARE * sunken : (sun / 2) * rested + Math.sin(turn) * arch.heightM * ARCH_SUN_UP_SHARE;
    if (!polarNight) objects.push(box(UNIT, 'sun.arch.sun', 'arch-sun', [place.x - (Math.cos(turn) * arch.widthM * ARCH_SUN_ACROSS_SHARE) / 2, upM, place.z], [sun, sun, sun], { share, make, phase: 0, sunk: night ? 1 : 0 }));
    return { camera: instrumentCamera(config, format, kindOf(address, config).kind.headingDeg, UNIT), air: airOf(address, config), objects };
  },
});
