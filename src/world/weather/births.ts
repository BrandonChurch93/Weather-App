// When the rain is born (kit/spec/MOTION.md 9.1, 9.2, law M11): one pure function of the frame's rain object.
// "The object's own weather starts as the glass clears." "Nothing new is born from the object once `unform` starts;
// what is already in the air finishes its fall at its own speed." "Nothing in the air is removed."
// No state and no clock: a drop is kept or not by its own age on the frame asked, so a drop born before the births
// stopped is found again on any frame asked alone, and one born after is not.
import type { WorldObject } from '../../core/frame';
import { MOTION } from '../shared/motion';
import { RAIN } from './settings';
import type { Slot } from './slots';

/**
 * The births on one frame, in the loop's shown seconds. `stoppedS`: how long ago the births stopped (0 while they go
 * on). `startedS`: how long ago they began (Infinity: long ago). `countK`: the share of the layout's slots this
 * frame's rate keeps: 0 to 1 of the list, and over 1 where the rate asks more than the list holds (the pool's
 * further lists, `Slot.tier`, fall then: 2.5 is the list, the next list whole and half of the one after), never
 * over the pool (`poolK`). `rateK`: the frame's rate as a multiple of the table's row the slots were counted for
 * (over 1: the frame asks for more drops than the list holds). `reduced`: the device asks for reduced motion (law
 * M10): the count is already halved in `countK`; whoever draws the crowns reads this to lower them to dimples.
 * `atSea`: false for a boxed rain (RAIN.box): its drops land on their box's floor and none on the sea, so nobody
 * enters a ring or a crown for it (`slotBorn` answers no for every slot).
 */
export interface RainBirths { stoppedS: number; startedS: number; countK: number; rateK: number; reduced: boolean; atSea?: boolean; kept?: { x: number; y: number } }

/** The rain as it is with nobody saying otherwise: born all along, at the rate the slots were counted for. */
export const BIRTHS_WHOLE: RainBirths = { stoppedS: 0, startedS: Infinity, countK: 1, rateK: 1, reduced: false };
/** The same rain under reduced motion (MOTION 2, Reduced motion; law M10): "the leading weather keeps falling at half its count". */
export const BIRTHS_REDUCED: RainBirths = { ...BIRTHS_WHOLE, countK: RAIN.reduced.countK, reduced: true };

/** Born per second at a rate, by MOTION 2.2's table, straight lines between its rows and held flat past its ends. */
export function bornAtRate(rateMmH: number): number {
  const rows = RAIN.rate.table;
  if (rateMmH <= rows[0][0]) return rows[0][1];
  for (let i = 1; i < rows.length; i++) {
    if (rateMmH <= rows[i][0]) { const [r0, b0] = rows[i - 1], [r1, b1] = rows[i]; return b0 + ((b1 - b0) * (rateMmH - r0)) / (r1 - r0); }
  }
  return rows[rows.length - 1][1];
}

/** The frame's rate as a multiple of the row the slot list was counted for (`RAIN.rate.listMmH`). A frame with no rate keeps the list's. */
export const rateK = (rateMmH: number | null | undefined): number => (rateMmH == null || !(rateMmH > 0) ? 1 : bornAtRate(rateMmH) / bornAtRate(RAIN.rate.listMmH));

/** The most the pool holds, as a multiple of the list: the table's births at `RAIN.rate.poolMmH` over the list's. */
export const poolK = (): number => bornAtRate(RAIN.rate.poolMmH) / bornAtRate(RAIN.rate.listMmH);
/** How many lists the pool is: the list itself and one more for each further multiple, whole or in part. */
export const poolTiers = (poolMmH: number = RAIN.rate.poolMmH): number => Math.max(1, Math.ceil(bornAtRate(poolMmH) / bornAtRate(RAIN.rate.listMmH) - 1e-9));

export const num = (v: unknown): number | null => (typeof v === 'number' && Number.isFinite(v) ? v : null);

/**
 * Reads the births from the frame's object of part `rain`, as the frame gives it. In order:
 * 1. `values.bornStoppedBeats`, `values.bornStartedBeats`: beats of motion time since the births stopped or began,
 *    where the stage writes them (exact for as long as it holds the object).
 * 2. Else the object's `arrival`: `unform` with `weatherBorn` false stopped `share` of the unform's beats ago;
 *    `form` starts the births at the share where the glass clears and fills the air from there to the form's end: the
 *    time said runs from 0 to `RAIN.births.airShownS`, so the form's last frame holds every drop the rest holds and
 *    the rest's own words follow it with no step. The arrival says a share and not its length, so a leaving read this
 *    way is exact only for a way played over `RAIN.births`'s beats.
 * 3. A `born` of 0 with nothing said about when (the mover's hand between two kinds that both rain) cannot be
 *    drawn as a stop: the one frame does not say how long ago, and a guess would take drops out of the air, which
 *    the law forbids. The rain stays whole until the stage writes the beats.
 * `values.born` between 0 and 1 and `values.rateMmH` set how many of the slots fall; `at.reducedMotion` (the
 * frame's `reducedMotion`, law M10) halves that count, and with it the rings and dimples of the drops left out.
 */
export function rainBirths(rain: WorldObject | undefined, at: { loopSeconds: number; reducedMotion?: boolean }): RainBirths {
  const reduced = at.reducedMotion === true;
  if (!rain) return reduced ? BIRTHS_REDUCED : BIRTHS_WHOLE;
  const beatS = at.loopSeconds / (MOTION.loopBars * MOTION.beatsPerBar);
  const born = Math.min(Math.max(num(rain.values.born) ?? 1, 0), 1), a = rain.arrival;
  const stopSaid = num(rain.values.bornStoppedBeats), startSaid = num(rain.values.bornStartedBeats);
  let stoppedBeats = 0, startedBeats = Infinity;
  if (stopSaid != null) stoppedBeats = Math.max(stopSaid, 0);
  else if (a && a.way === 'unform' && !a.weatherBorn) {
    stoppedBeats = a.share * RAIN.births.unformBeats;
    // A boxed fall hangs from its cloud and runs out with it: the drops in the air land at their own speed, the beads still hanging
    // go with the cloud, the youngest first, and the last to let go lands at `outShare` of the unform. Nothing new is born.
    const gapM = num(rain.values[RAIN.box.states]);
    if (gapM != null) {
      const hang = RAIN.hangShownS / beatS, lets = Math.max(RAIN.births.outShare * RAIN.births.unformBeats - Math.sqrt((2 * gapM) / MOTION.g) / RAIN.S / beatS, 0);
      stoppedBeats = stoppedBeats < lets ? (stoppedBeats * hang) / lets : hang + stoppedBeats - lets;
    }
  }
  if (startSaid != null) startedBeats = Math.max(startSaid, 0);
  else if (a && a.way === 'form') startedBeats = a.weatherBorn ? (Math.max(a.share - RAIN.births.formFromShare, 0) / (1 - RAIN.births.formFromShare)) * (RAIN.births.airShownS / beatS) : 0;
  const k = rateK(num(rain.values.rateMmH));
  // A `born` of 0 is a stop, drawn by the time above and never by the count: the drops in the air keep theirs.
  const share = born > 0 ? born : 1;
  return { stoppedS: stoppedBeats * beatS, startedS: startedBeats * beatS, countK: Math.min(k * share, poolK()) * (reduced ? RAIN.reduced.countK : 1), rateK: k, reduced };
}

/** A slot's place in the order the rate thins by, 0 to 1: the same line as the shaders' `slotRank()`. */
export function slotRank(slot: Slot): number {
  const v = Math.fround(Math.fround(slot.x * RAIN.rate.rank[0]) + Math.fround(slot.z * RAIN.rate.rank[1]) + Math.fround(slot.sizeMm * RAIN.rate.rank[2]));
  return v - Math.floor(v);
}

/** A slot's age at the loop's share `loop`, shown seconds since its birth: the shaders' `slotAge()`. */
export const slotAgeS = (slot: Slot, loop: number, loopS: number): number => ((((loop - slot.birth) % 1) + 1) % 1) * loopS;

/** Whether the drop of this slot was born while the births went on: the same lines as the shaders' `slotLive()`. */
export function slotBorn(slot: Slot, loop: number, loopS: number, births: RainBirths): boolean {
  if (births.atSea === false) return false; // a boxed rain lands on its box's floor: no landing at the sea
  if (births.kept && (Math.abs(slot.x) * births.kept.x > 1 || Math.abs(slot.z) * births.kept.y > 1)) return false; // born outside its box's span
  const age = slotAgeS(slot, loop, loopS);
  return age >= Math.min(births.stoppedS, loopS) && age <= loopS - Math.max(loopS - births.startedS, 0) && slotRank(slot) >= 1 - births.countK + (slot.tier ?? 0);
}

/** The share of the veil that stands: it thins as the last drops land and gathers as the first ones fall. */
export const veilShare = (births: RainBirths): number =>
  Math.min(Math.max(1 - births.stoppedS / RAIN.births.airShownS, 0), Math.min(births.startedS / RAIN.births.airShownS, 1));

/**
 * A sheet on one frame (RAIN.sheet; MOTION 3.7), for the rain's uniforms `uSheet` and `uSheetB`: the beats since the
 * event began, the beats of it a drop may be born on (its length less the longest a drop is in the air, so the last
 * drop gathered has landed when the event ends and none changes place in the air), the curtain's half width in
 * metres, and how far a drop on the line is drawn to it (1 less one over the rate's multiple: the births there stand
 * `rateK` times denser). `nth`: which of the frame's running sheets, the earliest begun first (a schedule may run two
 * at once). None under reduced motion ("no sheet"), none while the event waits, and none where no such event runs.
 */
export function sheetNow(events: readonly { name: string; startBars: number; waiting?: boolean }[] | undefined, at: { bars: number; loopSeconds: number; reducedMotion?: boolean }, nth = 0): readonly [number, number, number, number] {
  const beatS = at.loopSeconds / (MOTION.loopBars * MOTION.beatsPerBar), born = Math.max(RAIN.sheet.beats - RAIN.births.airShownS / beatS, 0);
  const none = [0, born, RAIN.sheet.wide * RAIN.areaM[1], 0] as const;
  if (at.reducedMotion === true || born <= 0) return none;
  const beatsOf = (one: { startBars: number }): number => (at.bars - one.startBars) * MOTION.beatsPerBar;
  const event = (events ?? []).filter((one) => one.name === RAIN.sheet.name && !one.waiting && beatsOf(one) >= 0 && beatsOf(one) <= RAIN.sheet.beats).sort((a, b) => a.startBars - b.startBars)[nth];
  return event ? [beatsOf(event), born, none[2], 1 - 1 / RAIN.sheet.rateK] : none;
}

/**
 * Where in depth a drop is born under the frame's sheets, in metres: the same lines as RAIN_VERT's (./shaders.ts).
 * `z`: the slot's own depth; `ageBeats`: the beats since its birth; `sheets`: `sheetNow`'s fours, the earliest begun
 * first: the first one the drop was born under draws it, and no other; `midZ`: the area's middle.
 */
export function sheetBornZ(z: number, ageBeats: number, sheets: readonly (readonly [number, number, number, number])[], midZ: number = RAIN.areaMidM[1]): number {
  for (const sheet of sheets) {
    const on = sheet[0] - ageBeats;
    if (!(sheet[3] > 0) || on < 0 || on > sheet[1]) continue;
    const u = z - (midZ + (on / Math.max(sheet[1], 1e-4) - 0.5) * RAIN.areaM[1]);
    return z - sheet[3] * gathered(u, sheet[2]);
  }
  return z;
}

/** How far a drop `u` metres from a line of half width `w` is drawn to it, over the draw: RAIN_VERT's `gathered`. */
const gathered = (u: number, w: number): number => u * Math.exp((-0.5 * u * u) / (w * w));
const fract = (v: number): number => v - Math.floor(v);

/**
 * The sweep on one frame (RAIN.sweep; MOTION 3.20), for the rain's uniform `uSweep`: how far a drop on the line is drawn
 * to it (1 less one over the rate's multiple), the shaft's half width in metres, and the crossings a loop. A draw of 0
 * where the frame's kind is not the sweep's: nothing moves.
 */
export function sweepNow(kind: string | null | undefined): readonly [number, number, number] {
  return [kind === RAIN.sweep.kind ? 1 - 1 / RAIN.sweep.rateK : 0, RAIN.sweep.wide * RAIN.areaM[0], RAIN.sweep.turns];
}

/**
 * Where across the width a drop is born under the sweep, in metres: the same lines as RAIN_VERT's (./shaders.ts).
 * `x`: the slot's own place; `born`: the share of the loop at its birth (the slot's own, so its place is one for
 * every loop and the sweep closes with the loop); `sweep`: `sweepNow`'s three; `midX`: the area's middle. No drop is
 * drawn past the line, so none is born outside the area.
 */
export function sweepBornX(x: number, born: number, sweep: readonly [number, number, number], midX: number = RAIN.areaMidM[0]): number {
  if (!(sweep[0] > 0)) return x;
  const wide = RAIN.areaM[0], line = midX + (fract(born * sweep[2]) - 0.5) * wide;
  return x - sweep[0] * gathered(x - line, sweep[1]);
}
