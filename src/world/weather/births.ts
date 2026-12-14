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
export interface RainBirths { stoppedS: number; startedS: number; countK: number; rateK: number; reduced: boolean; atSea?: boolean; kept?: { x: number; y: number }; more?: RainMore }

/**
 * What the showers' rate adds to `countK` drop by drop (RAIN.swing, RAIN.burst; MOTION 3.5), for the rain's uniforms
 * `uSwing` and `uBurst`. `swing`: the count's change at the swing's low and at its high. `burst`: the beats since each
 * of up to two running bursts began (under 0: none), the count's change at a burst's full, and the beats of its fall.
 */
export interface RainMore { swing: readonly [number, number]; burst: readonly [number, number, number, number] }
/** Nothing added: the uniforms as they stand for every rain but the showers'. */
export const MORE_NONE: RainMore = { swing: [0, 0], burst: [-1, -1, 0, 0] };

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
 *    time said runs from 0 to `RAIN.births.airShownS`, or to a boxed fall's own time in the air where that is longer (SEEN
 *    Dec 13, 2026, the jar on iPad, gap 0.68 m: its lowest drops waited for the rest), so the form's last frame holds every drop the rest holds and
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
  // A boxed fall's own time in the air, in beats: its hang and its fall through the gap its box states (none said: an open fall).
  const gapM = num(rain.values[RAIN.box.states]), hang = RAIN.hangShownS / beatS, fall = gapM == null ? 0 : Math.sqrt((2 * gapM) / MOTION.g) / RAIN.S / beatS;
  let stoppedBeats = 0, startedBeats = Infinity;
  if (stopSaid != null) stoppedBeats = Math.max(stopSaid, 0);
  else if (a && a.way === 'unform' && !a.weatherBorn) {
    // A fall that has only its arrival leaves with its page, open or boxed, and the stage plays that unform over `RAIN.births.leaveBeats`
    // (in a change of kind the stage says the beats itself, read above). Read by the shorter `unformBeats` a boxed fall's clock ran at
    // half speed: drops were still let go in the second beat and all were cut with the object (the land's count, Dec 13, 2026).
    stoppedBeats = a.share * RAIN.births.leaveBeats;
    // A boxed fall hangs from its cloud and runs out with it: it is born on while its object still stands whole, then the drops in
    // the air land at their own speed and the beads still hanging go with the cloud, the youngest first, so the last to let go lands
    // at `outShare` of the leave and not before (SEEN Dec 13, 2026, the jar on iPhone: stopped as the leave began, the fall was gone
    // some fifteen frames before its jar). The share is the box's own kind's: a miniature, which states its drops, or a fall of its
    // own drops. Where the hang and the fall are longer than that, the stop is the leave's own start and the beads let go the
    // sooner; from the stop on nothing new is born.
    if (gapM != null) {
      const out = ((num(rain.values[RAIN.box.drops]) ?? 0) > 0 ? RAIN.births.outShare.miniature : RAIN.births.outShare.box) * RAIN.births.leaveBeats;
      const lets = Math.min(Math.max(out - fall, 0), hang), since = Math.max(stoppedBeats - Math.max(out - hang - fall, 0), 0);
      stoppedBeats = since < lets ? (since * hang) / lets : hang + since - lets;
    }
  }
  if (startSaid != null) startedBeats = Math.max(startSaid, 0);
  else if (a && a.way === 'form') startedBeats = a.weatherBorn ? (Math.max(a.share - RAIN.births.formFromShare, 0) / (1 - RAIN.births.formFromShare)) * Math.max(RAIN.births.airShownS / beatS, gapM == null ? 0 : hang + fall) : 0;
  const k = rateK(num(rain.values.rateMmH));
  // A `born` of 0 is a stop, drawn by the time above and never by the count: the drops in the air keep theirs.
  const share = born > 0 ? born : 1;
  return { stoppedS: stoppedBeats * beatS, startedS: startedBeats * beatS, countK: Math.min(k * share, poolK()) * (reduced ? RAIN.reduced.countK : 1), rateK: k, reduced };
}

/**
 * The showers' rate on one frame (RAIN.swing, RAIN.burst), from the frame's kind, its rain object and its events;
 * `countK`: the frame's own count (`rainBirths`). Undefined where nothing is added: under reduced motion ("no swing
 * and no burst"), with no rate said, and for a kind with no swing on a frame with no burst running.
 */
export function rainMore(rain: WorldObject | undefined, countK: number, at: { bars: number; loopSeconds: number; kind?: string | null; reducedMotion?: boolean; events?: readonly { name: string; startBars: number; waiting?: boolean }[] }): RainMore | undefined {
  const rate = rain ? num(rain.values.rateMmH) : null;
  if (!rain || at.reducedMotion === true || rate == null || !(rate > 0)) return undefined;
  const born = Math.min(Math.max(num(rain.values.born) ?? 1, 0), 1), share = born > 0 ? born : 1;
  const kOf = (mmH: number): number => Math.min(rateK(mmH) * share, poolK()) - countK;
  const swings = at.kind === RAIN.swing.kind;
  const beatS = at.loopSeconds / (MOTION.loopBars * MOTION.beatsPerBar), B = RAIN.burst;
  const beatsOf = (one: { startBars: number }): number => (at.bars - one.startBars) * MOTION.beatsPerBar;
  const running = (at.events ?? []).filter((one) => one.name === B.name && !one.waiting && beatsOf(one) >= 0 && beatsOf(one) <= B.beats).sort((a, b) => a.startBars - b.startBars);
  if (!swings && running.length === 0) return undefined;
  return {
    swing: swings ? [kOf(rate * (1 - RAIN.swing.third)), kOf(rate * (1 + RAIN.swing.third))] : MORE_NONE.swing,
    burst: [running[0] ? beatsOf(running[0]) : -1, running[1] ? beatsOf(running[1]) : -1, running.length ? Math.max(kOf(B.toMmH), 0) : 0, Math.max(B.beats - B.riseBeats - B.holdBeats - RAIN.births.airShownS / beatS, 0)],
  };
}

/** A burst's share on the beat `b` of it, 0 to 1: its rise, its hold, its fall of `fall` beats. The shaders' `burstOn()`. */
const burstOn = (b: number, fall: number): number => Math.min(Math.max(Math.min(b / RAIN.burst.riseBeats, (RAIN.burst.riseBeats + RAIN.burst.holdBeats + fall - b) / Math.max(fall, 1e-4)), 0), 1);

/**
 * What is added to the count for one drop: by the share of the loop it is born on (the swing, from its low to its
 * high) and by the beat of a burst it is born on (two may run at once: the fuller counts). `birth`: the slot's own;
 * `ageS`: the shown seconds since. The same lines as the shaders' `slotMore()`.
 */
export function slotMore(birth: number, ageS: number, loopS: number, more: RainMore | undefined): number {
  if (!more) return 0;
  const swing = more.swing[0] + (more.swing[1] - more.swing[0]) * (0.5 + 0.5 * Math.sin(2 * Math.PI * birth));
  const beats = (ageS / loopS) * MOTION.loopBars * MOTION.beatsPerBar, [a, b, full, fall] = more.burst;
  return swing + Math.max(full - swing, 0) * Math.max(burstOn(a - beats, fall), burstOn(b - beats, fall));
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
  return age >= Math.min(births.stoppedS, loopS) && age <= loopS - Math.max(loopS - births.startedS, 0) && slotRank(slot) >= 1 - births.countK - slotMore(slot.birth, age, loopS, births.more) + (slot.tier ?? 0);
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
 * The gust on one frame (RAIN.gust; MOTION 3.6, Events): how many times the frame's wind the lean's law reads. 1 where
 * none runs: for a kind whose gust is not the rain's, while the event waits, and under reduced motion ("no gust").
 * The highest of the frame's running gusts stands; it rises and eases back smoothly, so no drop steps in the air.
 * `lagBeats`: 0 for the wind at the cloud's belly; the foot's (RAIN.gust.lagBeats) begins its rise so much later and
 * is back with the belly's at the event's end.
 */
export function gustNow(events: readonly { name: string; startBars: number; waiting?: boolean }[] | undefined, at: { bars: number; kind?: string | null; reducedMotion?: boolean }, lagBeats = 0): number {
  const G = RAIN.gust;
  if (at.reducedMotion === true || at.kind == null || !G.kinds.includes(at.kind)) return 1;
  const smooth = (t: number): number => { const c = Math.min(Math.max(t, 0), 1); return c * c * (3 - 2 * c); };
  let stands = 0;
  for (const one of events ?? []) {
    const beats = (at.bars - one.startBars) * MOTION.beatsPerBar;
    if (one.name !== G.name || one.waiting || beats < 0 || beats > G.beats) continue;
    stands = Math.max(stands, smooth((beats - lagBeats) / G.riseBeats) * smooth((G.beats - beats) / (G.beats - G.riseBeats - G.holdBeats - lagBeats)));
  }
  return 1 + (G.toMph / G.fromMph - 1) * stands;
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
