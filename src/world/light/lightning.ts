// The short-lived lights of the weather itself: lightning (kit/03-METHOD.md, One sky, one light: light the weather
// makes is entered in light() so that everything else receives it; kit/spec/MOTION.md 3.8 and 2.1).
//
// A flash is one running event of the frame (`lightning.glow` or `lightning.strike`, the runtime's, timed by the one
// seeded timetable of the screen: src/motion/events.ts). This file turns it into light: where it stands inside the
// cloud, its colour, and its strength at the frame's instant: 2 or 3 strokes at 100%, 70% and 45%, each full on the
// frame it begins and gone 0.1 s later, then an afterglow that fades over one beat. It is a formula of the frame, the
// seed and the event's own start alone: no clock, nothing kept from one frame to the next.
//
// The pipeline enters the lights in light() at the frame's start, at the head of the stated order (./near.ts), so the
// vapour, the glass's lines, the sea and the rain receive them through light() and from nowhere else. With no event
// running there is no light and nothing is entered: such a frame is drawn as it was.
import type { WorldEvent, WorldFrame } from '../../core/frame';
import { hashSeed, hashToUnit } from '../../core/random';
import { eventSchedule, scheduleBars } from '../../motion/clock';
import { linesFor } from '../../motion/events';
import type { NearLight } from './bodies';
import { MOTION } from '../shared/motion';

const MOTION_BEATS_PER_BAR = MOTION.beatsPerBar; // the schedule's round in beats (law M4: the world's own named beats a bar)

/**
 * The lightning's numbers (the lead's rulings of Dec 6, 2026, 7:35 AM MT: D2, D4, D5, D11, D13 of kit/sheets/thunderstorm.md).
 * - `strokes`: each stroke's share of the full light, in order (MOTION 3.8); a flash has `least` of them or all, by
 *   the seed; `apartS`: shown seconds between two strokes (D5: 0.12 s, so a flash of 3 ends inside 0.35 s); `fadeS`: a
 *   stroke is full on the frame it begins and gone this long after.
 * - `afterglow`: its share of the full light as the last stroke ends, and the beats it fades over. A starting number.
 * - `heart`: the ONE place a flash lights the cloud from (D2). `at`: its middle, shares of the body's width (across,
 *   toward the eye) and height (up) from the body's middle, MEASURED on the picture (Showcase Thunderstorm: the white
 *   core stands at x 1413, y 711 of 2816 x 1584, the body between x 815 and 2065, y 250 and 1010). Up is set by
 *   the glass, not by the dark belly that hangs under it in the picture: the picture's core stands 0.675 of the
 *   glass's seen height under its top (the glass between y 228 and 935), and ours stood 0.60 under it at -0.1,
 *   0.683 at -0.18 (MEASURED on the close view's strike, Dec 6, 2026; the lead's leave of 5:04 PM MT); `spread`: how far
 *   a flash's own seeded place may stand from it, the same shares; `radius`: each source's ball, a share of the width.
 * - `path`: the short hidden path through that place (METHOD part 6): `sources` the least and the most sources a
 *   flash has on it, by the seed, set evenly along it and sharing the flash's light; `length`: its whole length, a
 *   share of the body's width, short enough that the eye reads one place; its heading is seeded. The strokes of one
 *   flash relight the same sources: none moves inside a flash. `most`: how many of them are entered while light()
 *   carries six places (the sky's NEAR.count): the week's suns must keep theirs. Asked of the sky; then `most` is 3.
 * - `foot`: a strike's second light, where its channel meets the water: across as the heart, `upM` metres over
 *   the water; its radius a share of the width; its share of the flash's light.
 * - `rgb`: the full light's linear colour at a source's surface, before exposure, fit at the sun height `fitSunDeg`
 *   (deep night). Its hue is the picture's violet round the white core (D4), MEASURED there as sRGB: core (0 to 15 px
 *   from its middle) 247, 246, 248; 15 to 40 px 241, 233, 240; the halo at 40 to 80 px 213, 197, 216 and at 80 to
 *   130 px 151, 140, 171; the lit vapour at 130 to 200 px 102, 99, 129. The halo's linear shares of its blue are
 *   0.76 and 0.64. The colour is redder and less green than those shares (0.8 and 0.58), because the vapour that
 *   shows it is itself blue grey: with [0.105, 0.0875, 0.14] the lit vapour at 80 to 130 px stood at 107, 103, 125
 *   (red over green 1.04 against the picture's 1.08), with this colour at 134, 125, 149 (1.07; MEASURED, Dec 6,
 *   2026, the vapour's ask). Its LEVEL is low on purpose (D11): by light()'s fall with distance a plain
 *   face a body's width away shows under one step of it, so the sky, the far sea, the plates, the other sculptures
 *   and the type do not brighten; each seat that is to brighten (the vapour, the glass's lines, the rain's dots, the
 *   water's column, the ring's rim) shows it by its own named share. At another sun height it is given so that light
 *   times exposure stays what it was fit at, `most` times at the most.
 * - `near`: what a near view leaves of the stroke's lights (fault 318; law M10: no stroke raises the frame's mean
 *   brightness by more than 10 in 100). The lights are whole while the cloud's box (its width times its height as the
 *   frame sees them) fills no more than `area` of the frame, and the square root of `area` over that share above it
 *   (`closeCut`). MEASURED, Dec 9, 2026, on the close view (`?diag=closeup&kind=thunderstorm`, Desktop, the strike's
 *   first three frames over the frame before it): the mean rose 8.64, 11.20 and 9.56 in 100 whole, 7.36, 9.34 and
 *   7.92 with this; the Now page on Desktop at the strike is the same pixels with it and without (its cloud is
 *   under `area`). The Storm tower's stroke and the Map's cell do not read it.
 * - `gap`: the guard (D12, law M10; the lead's order of Dec 6, 2026, 9:06 AM MT): a flash that starts within `beats`
 *   beats of the one before, or within `leastS` seconds where those beats are shorter, is not drawn.
 * - `white`: the level called white (D13), a share of full scale on each of the three channels of the shown frame.
 */
export const LIGHTNING = {
  glow: 'lightning.glow',
  strike: 'lightning.strike',
  strokes: [1, 0.7, 0.45] as readonly number[],
  least: 2,
  apartS: 0.12,
  fadeS: 0.1,
  afterglow: { share: 0.12, beats: 1 },
  heart: { at: [-0.02, -0.18, 0] as const, spread: [0.06, 0.04, 0.04] as const, radius: 0.09 },
  path: { sources: [1, 3] as const, length: 0.08, most: 1 },
  foot: { upM: 0.02, radius: 0.03, share: 0.6 },
  rgb: [0.116, 0.084, 0.145] as const,
  fitSunDeg: -18,
  most: 4,
  near: { area: 0.1 },
  gap: { beats: 3, leastS: 1.1 },
  white: 240 / 255,
} as const;

/** One stroke of a flash: when it begins, shown seconds after the event's start, and its share of the full light. */
export interface Stroke { atS: number; share: number }

/** The strokes of the flash that starts at `startBars`: 2 or 3 by the seed, `apartS` apart. The same start and seed give the same strokes. */
export function strokesOf(seed: number, name: string, startBars: number): Stroke[] {
  const own = hashSeed(seed, `${name}:strokes`), key = Math.round(startBars * 1024);
  const all = LIGHTNING.strokes.length, count = LIGHTNING.least + Math.floor(hashToUnit(own, key, 0) * (all - LIGHTNING.least + 1));
  const strokes: Stroke[] = [];
  for (let k = 0; k < Math.min(all, count); k++) {
    strokes.push({ atS: k * LIGHTNING.apartS, share: LIGHTNING.strokes[k] });
  }
  return strokes;
}

/** The flash's share of the full light, `sinceS` shown seconds after its start: its strokes, then the afterglow over `afterS`. 0 before it and after it. */
export function flashShare(strokes: readonly Stroke[], sinceS: number, afterS: number): number {
  if (sinceS < 0 || strokes.length === 0) return 0;
  let share = 0;
  for (const stroke of strokes) {
    const d = sinceS - stroke.atS;
    if (d >= 0 && d < LIGHTNING.fadeS) share = Math.max(share, stroke.share * (1 - d / LIGHTNING.fadeS));
  }
  const first = strokes[0], last = strokes[strokes.length - 1];
  // The afterglow rises with the first stroke and fades from the last stroke's end, by a square (fast at first).
  const glowS = sinceS - (last.atS + LIGHTNING.fadeS);
  const after = sinceS < first.atS ? 0 : glowS <= 0 ? 1 : Math.max(0, 1 - glowS / Math.max(afterS, 1e-6));
  return Math.max(share, LIGHTNING.afterglow.share * after * after);
}

/** One flash of a frame: the event it is, its share of the full light now, how long it has run, its strokes, its seeded place (shares of the heart's spread, -1 to 1), and its hidden path: how many sources and the path's heading (a unit vector). All but `share` and `sinceS` are the flash's own, the same on every frame of it. */
export interface Flash { name: string; share: number; sinceS: number; strokes: Stroke[]; spot: [number, number, number]; sources: number; heading: [number, number, number]; startBars: number }

/** The guard's gap between two flashes' starts, in beats: `gap.beats`, or `gap.leastS` seconds where those are shorter. */
export const flashGapBeats = (beatS: number): number => Math.max(LIGHTNING.gap.beats, LIGHTNING.gap.leastS / beatS);

const HAIR = 1e-9; // beats: two starts are told apart, and a gap is counted whole, to this

/**
 * The guard on a timetable that goes round (the natural schedule): of its flashes' starts (beats, from 0 up to
 * `loopBeats`), those that are drawn. In the order of the round from its first start, a flash that starts within
 * `gapBeats` of the drawn one before is not drawn; and where the round's last drawn flash would stand within the gap
 * of the next round's first, it is the last that is not drawn, so that every round is the same.
 */
export function flashesKept(startBeats: readonly number[], loopBeats: number, gapBeats: number): number[] {
  const kept: number[] = [];
  for (const start of [...startBeats].sort((a, b) => a - b)) if (kept.length === 0 || start - kept[kept.length - 1] >= gapBeats - HAIR) kept.push(start);
  while (kept.length > 1 && kept[0] + loopBeats - kept[kept.length - 1] < gapBeats - HAIR) kept.pop();
  return kept;
}

/**
 * The starts of a kind's flashes on the screen's natural schedule (beats of the round), glows and strikes together,
 * and the round's length: read from the runtime's own schedule (src/motion: the same seed and the same name as the
 * runtime's), never written here. A kind with no lightning has none.
 */
export function flashTimetable(seed: number, kind: string | null): { startBeats: number[]; loopBeats: number } {
  const lines = linesFor(kind, false), loopBeats = scheduleBars() * MOTION_BEATS_PER_BAR;
  if (kind === null || !lines.some((line) => line.timesPerSchedule > 0)) return { startBeats: [], loopBeats };
  return { startBeats: eventSchedule(seed, `showcase:${kind}`, lines).filter((one) => one.name === LIGHTNING.glow || one.name === LIGHTNING.strike).map((one) => one.startBeat), loopBeats };
}

/**
 * The frame's lightning events that the guard lets be drawn (D12; fault 119: the runtime's schedule may start two
 * flashes a beat apart). Two rules, both pure:
 * - an event of the natural schedule is drawn only where its start is one of the kept starts of the kind's
 *   timetable (`flashesKept`); a start the timetable does not hold (another seed, a kind not in view) is left to
 *   the second rule;
 * - of the events running in this frame, in the order of their starts, one that starts within the gap of a drawn
 *   one before it is not drawn (the film's cues and the events a move brings stand under this rule alone: only
 *   what the frame holds is known of them).
 * A move holds the schedule off; a flash it holds off still counts as the one before on the timetable, so the guard
 * may leave a flash out after a move but never lets two in.
 */
export function flashEvents(frame: Pick<WorldFrame, 'events'> & { air?: { kind: string | null } }, seed: number, beatsPerBar: number, beatS: number): WorldEvent[] {
  const events = ((frame.events ?? []) as readonly WorldEvent[]).filter((event) => (event.name === LIGHTNING.glow || event.name === LIGHTNING.strike) && !event.waiting);
  if (events.length === 0) return [];
  const gapBeats = flashGapBeats(beatS), table = flashTimetable(seed, frame.air?.kind ?? null), kept = flashesKept(table.startBeats, table.loopBeats, gapBeats);
  const onRound = (event: WorldEvent): number => { const beat = event.startBars * beatsPerBar; return beat - Math.floor(beat / table.loopBeats + HAIR) * table.loopBeats; };
  const near = (list: readonly number[], beat: number): boolean => list.some((one) => Math.abs(one - beat) < HAIR);
  const drawn: WorldEvent[] = [];
  for (const event of [...events].sort((a, b) => a.startBars - b.startBars)) {
    if (event.by === 'schedule' && near(table.startBeats, onRound(event)) && !near(kept, onRound(event))) continue;
    if (drawn.some((before) => (event.startBars - before.startBars) * beatsPerBar < gapBeats - HAIR)) continue;
    drawn.push(event);
  }
  return drawn;
}

/** The frame's flashes, from its running events that the guard lets be drawn (`flashEvents`). `beatS`: a beat in shown seconds. None where no event of lightning runs. */
export function flashesOf(frame: Pick<WorldFrame, 'events' | 'motionBars'> & { air?: { kind: string | null } }, seed: number, beatsPerBar: number, beatS: number): Flash[] {
  const flashes: Flash[] = [];
  for (const event of flashEvents(frame, seed, beatsPerBar, beatS)) {
    const sinceS = (frame.motionBars - event.startBars) * beatsPerBar * beatS;
    const strokes = strokesOf(seed, event.name, event.startBars);
    const share = flashShare(strokes, sinceS, LIGHTNING.afterglow.beats * beatS) * Math.max(0, event.strength);
    const own = hashSeed(seed, `${event.name}:spot`), key = Math.round(event.startBars * 1024);
    const [least, most] = LIGHTNING.path.sources;
    const sources = Math.min(LIGHTNING.path.most, least + Math.floor(hashToUnit(own, key, 3) * (most - least + 1)));
    // The path's heading: a seeded point of the unit ball's surface (its height even, its turn even).
    const up = hashToUnit(own, key, 4) * 2 - 1, turn = hashToUnit(own, key, 5) * Math.PI * 2, flat = Math.sqrt(Math.max(0, 1 - up * up));
    flashes.push({ name: event.name, share, sinceS, strokes, startBars: event.startBars, sources, heading: [flat * Math.cos(turn), up, flat * Math.sin(turn)], spot: [hashToUnit(own, key, 0) * 2 - 1, hashToUnit(own, key, 1) * 2 - 1, hashToUnit(own, key, 2) * 2 - 1] });
  }
  return flashes;
}

/** Where the cloud stands, for its lights: its body's middle in the world, its width and height, and the water's height. Metres. */
export interface FlashBody { middle: readonly [number, number, number]; widthM: number; heightM: number; waterY: number }

/**
 * The frame's lightning as light() takes it: the sources of each flash that gives light now, and for a strike
 * its foot's. `exposureShare`: what the hour's exposure leaves of the fitted light (`lightningShare`). The list is
 * empty where no flash gives light, and then nothing is entered.
 */
export function lightningLights(flashes: readonly Flash[], body: FlashBody, exposureShare = 1): NearLight[] {
  const lights: NearLight[] = [], h = LIGHTNING.heart, f = LIGHTNING.foot;
  for (const flash of flashes) {
    const k = flash.share * exposureShare;
    if (k <= 0) continue;
    const x = body.middle[0] + (h.at[0] + h.spread[0] * flash.spot[0]) * body.widthM;
    const y = body.middle[1] + (h.at[1] + h.spread[1] * flash.spot[1]) * body.heightM;
    const z = body.middle[2] + (h.at[2] + h.spread[2] * flash.spot[2]) * body.widthM;
    // The sources stand evenly along the hidden path, through the place, and share the flash's light.
    const reach = LIGHTNING.path.length * body.widthM, each = k / flash.sources;
    for (let n = 0; n < flash.sources; n++) {
      const along = ((n + 0.5) / flash.sources - 0.5) * reach;
      lights.push({ centreM: [x + flash.heading[0] * along, y + flash.heading[1] * along, z + flash.heading[2] * along], radiusM: h.radius * body.widthM, colour: [LIGHTNING.rgb[0] * each, LIGHTNING.rgb[1] * each, LIGHTNING.rgb[2] * each] });
    }
    if (flash.name === LIGHTNING.strike) lights.push({ centreM: [x, body.waterY + f.upM, z], radiusM: f.radius * body.widthM, colour: [LIGHTNING.rgb[0] * k * f.share, LIGHTNING.rgb[1] * k * f.share, LIGHTNING.rgb[2] * k * f.share] });
  }
  return lights;
}

/** The share of its fitted light the lightning shows at a sun height, by the exposure at the fit's height over the exposure now (`exposureOf`, the sky's): never more than `most`. */
export function lightningShare(exposureAtFit: number, exposureNow: number): number {
  return Math.min(LIGHTNING.most, exposureAtFit / Math.max(exposureNow, 1e-9));
}

/** What the nearness of the view leaves of the stroke's lights (`LIGHTNING.near`), 0 to 1. `areaShare`: the cloud's box as a share of the frame's area. */
export function closeCut(areaShare: number): number {
  return Math.min(1, Math.sqrt(LIGHTNING.near.area / Math.max(areaShare, 1e-9)));
}
