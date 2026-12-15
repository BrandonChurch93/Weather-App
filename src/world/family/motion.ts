// The family's motion: every value a formula of the frame's motion time, so any frame is drawn alone and the loop
// closes (laws M3, M5). The loop is MOTION.loopBars of motion time, as the world's pipeline reads it.
import { MOTION } from '../shared/motion';
import { STORM_GLOW, BLIZZARD, BOW, CLOUD, COLD, CRYSTAL, CURTAIN, DROPS, TORNADO, DRIP_CUE, FLAKE, FREEZE, GUEST_MOVES, ICICLES, ICON, KIND_FLARE, MERCURY, THERMO_TREMBLE, MOON, PLATE, SUN, BOLT, BURSTS, SMOKE, RIBBON_RUN } from './settings';

const TURN = 2 * Math.PI;
const fract = (x: number) => x - Math.floor(x);

/** Where in the loop a motion time stands, 0 to 1. */
export const loopAt = (motionBars: number): number => fract(motionBars / MOTION.loopBars);

/** The plate's rise in metres and its tip in degrees (MOTION 2.5). `upwindSteps`: how many plates lie between it and the upwind end of the row. */
export function plateMove(upwindSteps: number, loop: number, widthM: number, reduced: boolean, windMph: number | null = null): { liftM: number; tipDeg: number } {
  const k = reduced ? PLATE.reducedShare : 1;
  const at = TURN * (PLATE.cycles * loop - upwindSteps * PLATE.lagShare);
  const sea = seaShare(windMph);
  return { liftM: k * (PLATE.riseShare + (PLATE.riseShareMost - PLATE.riseShare) * sea) * widthM * Math.sin(at), tipDeg: k * (PLATE.tipDeg + (PLATE.tipDegMost - PLATE.tipDeg) * sea) * Math.sin(at + TURN * PLATE.tipLead) };
}

/** MOTION 2.2's wave height, trough to crest, millimetres, for a wind in mph: straight between the ends of each row of its table. No wind given: the quiet sea. */
export function seaHeightMm(windMph: number | null): number {
  if (windMph === null || !(windMph > 0)) return 0;
  const rows = PLATE.seaRows;
  for (let r = 0; r < rows.length; r++) {
    const [fromMph, toMph, fromMm, toMm] = rows[r];
    if (windMph <= toMph || r === rows.length - 1) {
      if (windMph < fromMph) return r === 0 ? fromMm : rows[r - 1][3] + (fromMm - rows[r - 1][3]) * ((windMph - rows[r - 1][1]) / (fromMph - rows[r - 1][1]));
      return fromMm + (toMm - fromMm) * Math.min((windMph - fromMph) / (toMph - fromMph), 1);
    }
  }
  return 0;
}

/** How far the sea state stands between the quiet sea (2 mm, MOTION 2.5's 1.5% and 0.8 degrees) and the roughest (100 mm, 4% and 2 degrees): straight in the wave height (the stager's reading, the lead's D127 item 5). */
export const seaShare = (windMph: number | null): number => Math.min(Math.max((seaHeightMm(windMph) - PLATE.seaQuietMm) / (PLATE.seaMostMm - PLATE.seaQuietMm), 0), 1);

/** How many plates lie between plate `index` and the upwind end: the swell comes from the side the wind's across-screen part comes from (MOTION 2.5). */
export function upwindSteps(index: number, count: number, windFromDeg: number | null, headingDeg: number): number {
  // With no wind given the swell comes from the left end, as in the wind kinds.
  const toRight = windFromDeg === null || Math.sin(((windFromDeg + 180 - headingDeg) * Math.PI) / 180) >= 0;
  return toRight ? index : count - 1 - index;
}

/** The icon's `hover` in metres: a wave that crosses the row left to right (MOTION 7.2). None at small size and none under reduced motion. */
export function hoverLift(index: number, loop: number, heightM: number, small: boolean, reduced: boolean): number {
  if (small || reduced) return 0;
  return ICON.hoverShare * heightM * Math.sin(TURN * (ICON.hoverCycles * loop - index * ICON.hoverLagShare));
}

/** Sunny's core breathes: the fire's level, times this, `SUN.breath` either way, one cycle a loop, so the last frame meets the first (MOTION 3.1). `share`: another kind's own (settings: KIND_BREATH; Hot's 6%). */
export const coreBreath = (loop: number, share: number = SUN.breath): number => 1 + share * Math.sin(TURN * loop);

/**
 * A kind sun's `flare` (settings: KIND_FLARE) as a share, 0 to 1: 0 with no flare, 1 at its height. Up over the event's first `upShare`, held to `heldShare`, down over the rest,
 * each way eased, so no frame steps. Two flares that overlap: the higher leads. Pure: the kind, the frame's events and its reduced motion in, the share out.
 */
export function kindFlare(kind: string, events: readonly { name: string; share: number; strength: number; waiting?: boolean }[] | undefined, reducedMotion: boolean): number {
  const F = KIND_FLARE.kinds[kind];
  if (!F || !events || (reducedMotion && KIND_FLARE.still.includes(kind))) return 0;
  const ease = (t: number): number => { const x = Math.min(1, Math.max(0, t)); return x * x * (3 - 2 * x); };
  let top = 0;
  for (const one of events) {
    if (one.name !== KIND_FLARE.name || one.waiting || !(one.share >= 0 && one.share <= 1)) continue;
    top = Math.max(top, (one.share < F.upShare ? ease(one.share / F.upShare) : one.share < F.heldShare ? 1 : 1 - ease((one.share - F.heldShare) / (1 - F.heldShare))) * one.strength);
  }
  return top;
}

/** The rays' turn in radians: one ray spacing a loop, so the last frame meets the first. `rays`: how many the sun has (unsaid: the icon's). */
export const raysTurn = (loop: number, rays: number = SUN.rays): number => (TURN / rays) * SUN.turnsPerLoop * loop;

/** `cold`'s crystal turns in its own plane, one arm spacing a loop (kit/spec/MOTION.md 3.18: 60 degrees a loop), so the loop's end is its start. It starts `CRYSTAL.startShare` of a spacing on, so an arm
 * stands upright a quarter of the way through the loop: frame 600, where the unit is judged, is 2.5 bars of the 2 bar loop (the lead's word of Dec 6, 2026, 5:48 PM MT: an arm upright at frame 600). Radians. */
export const crystalTurn = (loop: number): number => (TURN / CRYSTAL.arms) * (CRYSTAL.startShare + CRYSTAL.turnsPerLoop * loop);

/** The cloud's slide across the sun, as a share of the span (I03). */
export const cloudSlide = (loop: number): number => CLOUD.slideShare * Math.sin(TURN * CLOUD.slideCycles * loop);

/** Where the moon's gleam stands on the way from horn to horn (0 to 1), from well before the first horn to well past the last, once a loop: at the loop's two ends it is off the moon. */
export const moonGleam = (loop: number): number => { const off = 2.5 * MOON.gleam.width; return fract(loop) * (1 + 2 * off) - off; };

/** Where the pulse of light stands on the bolt, 0 at its top to 1 at its tip. */
export const boltPulse = (loop: number): number => fract(BOLT.pulsesPerLoop * loop);
/**
 * The bolt's light at a share of the loop (settings: BOLT.pulse; MOTION 4.4, `bolt`): where it stands on the bolt (0 its top, 1 its tip; null: the whole bolt, from its middle) and how strong it is, 0 to 1.
 * Medium: it crawls, strongest in the bolt's middle and `low` at its two ends, so the step from the tip back to the top is no jump. Small: it stands and swells once a crawl. Reduced motion: once a loop.
 */
export function boltLight(loop: number, small: boolean, reduced: boolean): { at: number | null; level: number } {
  const low = BOLT.pulse.low, swell = (turns: number): number => low + (1 - low) * (0.5 - 0.5 * Math.cos(TURN * turns));
  if (reduced) return { at: null, level: swell(loop) };
  if (small) return { at: null, level: swell(BOLT.pulsesPerLoop * loop) };
  const at = boltPulse(loop);
  return { at, level: low + (1 - low) * Math.sin(Math.PI * at) };
}

/**
 * LAB (I17 sitting 13; settings: STORM_GLOW): where the storm cloud's slow light stands inside the cloud at a share of the loop (`x`, `y`: -1 to 1 of its sway, once round a loop, so the loop
 * closes) and its level about 1 (`breath` either side, once a loop). Reduced motion: it stands in its middle and swells once a loop.
 */
export function stormGlow(loop: number, reduced: boolean): { x: number; y: number; level: number } {
  const a = TURN * loop, level = 1 + STORM_GLOW.breath * Math.sin(a);
  return reduced ? { x: 0, y: 0, level } : { x: Math.cos(a), y: Math.sin(2 * a), level };
}

/**
 * One drop of a lane (METHOD part 11: drops that fall and return). `fall` is 0 under the cloud and 1 on the plate;
 * `size` is its share of full size. It swells under the cloud, falls ever faster, lies on the plate and sinks into the
 * bead of water there, and is back under the cloud as the next cycle starts. `lanes`: the icon's own lanes (group 2, `RAINS`); left out, I12's.
 */
export function dropAt(lane: number, loop: number, lanes: readonly { start: number }[] = DROPS.lanes): { fall: number; size: number } {
  const u = fract(DROPS.cycles * loop - lanes[lane].start);
  const ease = (x: number) => x * x * (3 - 2 * x);
  if (u < DROPS.swellShare) return { fall: 0, size: ease(u / DROPS.swellShare) };
  // It hangs, whole, under the cloud: the picture's pose.
  if (u < DROPS.swellShare + DROPS.holdShare) return { fall: 0, size: 1 };
  const f = (u - DROPS.swellShare - DROPS.holdShare) / DROPS.fallShare;
  if (f < 1) return { fall: f * f, size: 1 };
  const rest = (u - DROPS.swellShare - DROPS.holdShare - DROPS.fallShare) / (1 - DROPS.swellShare - DROPS.holdShare - DROPS.fallShare);
  return { fall: 1, size: 1 - ease(rest) };
}

/**
 * True where a lane of a showers icon rains at `bars` of the piece (settings: BURSTS): the first lane always; another only the drop it let go inside a burst, for that drop's whole cycle.
 * The drop's cycle is `dropAt`'s own (DROPS.cycles a loop, the lane's `start` into it), so a drop is whole from its swelling to its sinking or is not there at all.
 */
export function laneRains(lane: number, bars: number, lanes: readonly { start: number }[] = DROPS.lanes): boolean {
  if (lane === 0) return true;
  const cycleBars = MOTION.loopBars / DROPS.cycles, born = (Math.floor(bars / cycleBars - lanes[lane].start + 1e-9) + lanes[lane].start) * cycleBars, at = fract(born / BURSTS.everyBars) * BURSTS.everyBars;
  return BURSTS.at.some((from) => at >= from - 1e-9 && at < from + BURSTS.bars - 1e-9);
}

/**
 * The film's drip on This Week (settings: DRIP_CUE): the motion bar the cue began at, or null where the frame holds no such cue. The cue is the film's alone (`by`), named for the week's rainy days (`on`, the
 * runtime's own field of a running event), and not held off.
 */
export function cuedDripStart(events: readonly { name: string; startBars: number; by?: string; waiting?: boolean }[] | undefined): number | null {
  const run = events?.find((one) => one.name === DRIP_CUE.name && one.by === 'cue' && (one as { on?: unknown }).on === DRIP_CUE.on && !one.waiting);
  return run ? run.startBars : null;
}
/**
 * One cued drop (settings: DRIP_CUE), `beats` after it was let go: null before that and after it has sunk. It is nothing at its let-go and whole by `outShare` of its fall (it comes out of the cloud's foot),
 * falls ever faster over a lane's own time of fall and sinks into the bead under it over a lane's own time of sinking (`dropAt`'s shares of a cycle). Pure: the beats in, the state out.
 */
export function cuedDrop(beats: number): { fall: number; size: number } | null {
  const cycleBeats = (MOTION.loopBars * MOTION.beatsPerBar) / DROPS.cycles, fallBeats = DROPS.fallShare * cycleBeats, sinkBeats = (1 - DROPS.swellShare - DROPS.holdShare - DROPS.fallShare) * cycleBeats;
  if (!(beats >= 0) || beats >= fallBeats + sinkBeats) return null;
  const ease = (x: number) => x * x * (3 - 2 * x), f = beats / fallBeats;
  if (f < 1) return { fall: f * f, size: ease(Math.min(1, f / DRIP_CUE.outShare)) };
  return { fall: 1, size: 1 - ease((beats - fallBeats) / sinkBeats) };
}
/** Where a cued drop falls, as a share of the span from the icon's middle (settings: DRIP_CUE): beside the first lane, toward the lane next to it on the right (`drop` 0, 2, ...) or on the left (1, 3, ...). */
export function cuedDropX(lanes: readonly { x: number }[], drop: number): number {
  const first = lanes[0].x, right = drop % 2 === 0, beside = lanes.slice(1).map((lane) => lane.x).filter((x) => (right ? x > first : x < first)).sort((a, b) => Math.abs(a - first) - Math.abs(b - first))[0];
  return beside === undefined ? first + (right ? DRIP_CUE.aloneShare : -DRIP_CUE.aloneShare) : first + (beside - first) * DRIP_CUE.gapShare;
}

/**
 * `ice`'s big bead under the event `drip` (settings: ICICLES.drip): null where the frame holds no such event that has begun (one a cue holds off has not; the film's drip on This Week is the week's
 * icons' alone). It swells at the icicle's point from nothing to whole by the event's let-go, falls ever faster to the plate over `fallShare` of what is left and sinks into it over the rest: nothing
 * at the event's first frame and at its last, so it neither comes nor goes in one frame. Pure: the events in, the state out.
 */
export function icicleDrip(events: readonly { name: string; share: number; waiting?: boolean }[] | undefined): { fall: number; size: number } | null {
  const D = ICICLES.drip, run = events?.find((one) => one.name === D.name && !one.waiting && (one as { on?: unknown }).on !== DRIP_CUE.on);
  if (!run || !(run.share >= 0)) return null;
  const ease = (x: number) => x * x * (3 - 2 * x), s = Math.min(1, run.share);
  if (s < D.letGo) return { fall: 0, size: ease(s / D.letGo) };
  const f = (s - D.letGo) / ((1 - D.letGo) * D.fallShare);
  if (f < 1) return { fall: f * f, size: 1 };
  return { fall: 1, size: 1 - ease(Math.min(1, (s - D.letGo - (1 - D.letGo) * D.fallShare) / ((1 - D.letGo) * (1 - D.fallShare)))) };
}

/** How far a bar of I27 or I28 has slid across, a share of the span (settings: GUEST_MOVES.bars): each bar opposite to its neighbour, out and back once a loop, half as far under reduced motion; nothing at the loop's start. */
export const barSlide = (bar: number, loop: number, reduced: boolean): number => (bar % 2 === 0 ? 1 : -1) * GUEST_MOVES.bars.slideShare * (reduced ? GUEST_MOVES.bars.reducedShare : 1) * Math.sin(TURN * GUEST_MOVES.bars.cycles * loop);
/** I32's large flake's turn, radians (settings: GUEST_MOVES.crystal): one arm's spacing a loop, so the loop's end is its start; none under reduced motion. */
export const flakeTurn = (loop: number, reduced: boolean): number => (reduced ? 0 : (TURN / FLAKE.arms) * GUEST_MOVES.crystal.turnsPerLoop * loop);
/** I33's funnel's turn about its own line, radians, counter-clockwise seen from above (settings: GUEST_MOVES.funnel): two turns a loop, one under reduced motion; whole turns, so the loop's end is its start. */
export const funnelTurn = (loop: number, reduced: boolean): number => TURN * (reduced ? GUEST_MOVES.funnel.reducedTurns : GUEST_MOVES.funnel.turnsPerLoop) * loop;
/** I33's funnel's lean about its mouth, radians about the line toward the eye (negative: the point to the left): the lean that draws the point `TORNADO.bend` of the span left, and the tilt to and fro about it once a loop (none under reduced motion). */
export const funnelLean = (loop: number, reduced: boolean): number => -(Math.asin(TORNADO.bend / TORNADO.tall) + (reduced ? 0 : ((GUEST_MOVES.funnel.tiltDeg * Math.PI) / 180) * Math.sin(TURN * GUEST_MOVES.funnel.tiltsPerLoop * loop)));
/**
 * Where a flake of I21 rides at this share of the loop (settings: BLIZZARD.ride): its middle across and up in shares of the span about the icon's middle, its roll in radians (clockwise, the way
 * it goes) and its size as a share of its own. Along its ribbon's line from the tail, then (a flake the picture has beyond the curl) thrown from the line's end through the picture's place and on;
 * nothing at the ride's start and end, whole at the picture's place. At the small scale and under reduced motion: the picture's place, whole, unturned.
 */
export function flakeRide(n: number, loop: number, small: boolean, reduced: boolean): { x: number; y: number; turn: number; size: number } {
  const R = BLIZZARD.ride, [px, py] = BLIZZARD.flakes[n];
  if (small || reduced) return { x: px, y: py, turn: 0, size: 1 };
  const { from, to, sag } = BLIZZARD.ribbons.ribbons[n], s = fract(loop * R.perLoop - n / BLIZZARD.flakes.length);
  const line = (u: number): [number, number] => [from[0] + (to[0] - from[0]) * u, from[1] + (to[1] - from[1]) * u + sag * Math.sin(Math.PI * u)];
  let x: number, y: number;
  if (px > to[0]) {
    if (s <= R.lineShare) [x, y] = line(s / R.lineShare);
    else { const k = ((s - R.lineShare) / (1 - R.lineShare)) * (1 + R.past); x = to[0] + (px - to[0]) * k; y = to[1] + (py - to[1]) * k; }
  } else { [x, y] = line(s); y += py - line((px - from[0]) / (to[0] - from[0]))[1]; }
  const ease = (k: number) => { const c = Math.min(1, Math.max(0, k)); return c * c * (3 - 2 * c); };
  return { x, y, turn: -TURN * R.turns * s, size: ease(s / R.grow) * ease((1 - s) / R.fade) };
}
/** I34's and I35's spiral's turn, radians, counter-clockwise (settings: GUEST_MOVES.spiral): half a turn a loop, and its two arms are alike, so the loop's end is its start; none under reduced motion. */
export const spiralTurn = (loop: number, reduced: boolean): number => (reduced ? 0 : TURN * GUEST_MOVES.spiral.turnPerLoop * loop);

/**
 * The bead on icicle `n` of I24's `count` at `loop` (settings: FREEZE.bead), or null where that icicle has none out: `down` how far along the icicle it is (0 the root, 1 the point), `fall` how far
 * of its fall it has come, `size` its share of whole. It is nothing at its start and at its end, so no bead comes or goes in one frame.
 */
export function iconIcicleBead(n: number, count: number, loop: number, small: boolean, reduced: boolean): { down: number; fall: number; size: number } | null {
  const B = FREEZE.bead;
  let t: number;
  if (small) {
    // One bead out at a time: a fifth of the loop on each icicle in turn; under reduced motion one a loop, on the longest.
    if (reduced) { if (n !== B.reducedIcicle) return null; t = fract(loop); }
    else { t = fract(loop) * count - n; if (t < 0 || t >= 1) return null; }
  } else t = fract(loop * (reduced ? 1 : B.perLoop) - n / count);
  if (t < B.runShare) { const k = t / B.runShare; return { down: B.from + (1 - B.from) * Math.pow(k, B.ease), fall: 0, size: Math.min(1, k / B.swell) }; }
  const f = (t - B.runShare) / (1 - B.runShare), thin = Math.min(1, Math.max(0, (f - B.thinFrom) / (1 - B.thinFrom)));
  return { down: 1, fall: f * f, size: 1 - thin * thin * (3 - 2 * thin) };
}

/** The height of a drop's middle, metres: its foot is on `plateTopY` when `fall` is 1 and its top under `cloudFootY` when 0. */
export function dropMiddleY(state: { fall: number; size: number }, cloudFootY: number, plateTopY: number, heightM: number): number {
  const h = heightM * state.size;
  const hung = cloudFootY - h / 2, landed = plateTopY + h / 2;
  return hung + (landed - hung) * state.fall;
}

/** A line with how far along it each of its points stands (the last: its whole length). */
export interface MeasuredLine { readonly line: readonly (readonly [number, number])[]; readonly far: readonly number[] }
export function measuredLine(line: readonly (readonly [number, number])[]): MeasuredLine {
  const far = [0];
  for (let k = 1; k < line.length; k++) far.push(far[k - 1] + Math.hypot(line[k][0] - line[k - 1][0], line[k][1] - line[k - 1][1]));
  return { line, far };
}

/** The passes a loop of the light in the ribbons (settings: RIBBON_RUN; MOTION 4.4, `ribbons`): by the wind, or `fixed` where the kit names a count for the code; one under reduced motion. */
export function ribbonPasses(windMph: number | null | undefined, reduced: boolean, fixed?: number): number {
  if (reduced) return RIBBON_RUN.reduced;
  if (fixed !== undefined) return fixed;
  if (typeof windMph !== 'number' || !Number.isFinite(windMph)) return RIBBON_RUN.noWind;
  return RIBBON_RUN.passes.find((step) => windMph <= step.upToMph)!.passes;
}

/**
 * The light that runs along a ribbon at a share of the loop (settings: RIBBON_RUN): where it stands on the ribbon's middle line by its length, tail to curl, the way the line runs there (a unit
 * step), and how much of it is there (it swells in at the tail and out at the curl's end, so a pass's end is no cut). `passes` whole passes a loop, so the loop closes; `lag` of a pass behind.
 */
export function ribbonRun(M: MeasuredLine, loop: number, passes: number, lag: number): { at: [number, number]; way: [number, number]; size: number } {
  const along = fract(passes * loop - lag), want = along * M.far[M.far.length - 1];
  let k = 1;
  while (k < M.line.length - 1 && M.far[k] < want) k += 1;
  const a = M.line[k - 1], b = M.line[k], long = M.far[k] - M.far[k - 1] || 1, t = (want - M.far[k - 1]) / long;
  return { at: [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t], way: [(b[0] - a[0]) / long, (b[1] - a[1]) / long], size: Math.sqrt(Math.max(0, Math.sin(Math.PI * along))) };
}

/**
 * The light that climbs strand `n` of I29 at a share of the loop (settings: SMOKE.climb): where it stands on the strand, 0 its foot to 1 its top, and how much of it is there (it swells in at the
 * foot and out at the top, so a climb's end is no cut). `perLoop` climbs a loop, `reducedPerLoop` under reduced motion; each strand `lag` of a climb behind the one before it. The loop closes.
 */
export function strandClimb(loop: number, n: number, reduced: boolean): { at: number; size: number } {
  const C = SMOKE.climb, at = fract((reduced ? C.reducedPerLoop : C.perLoop) * loop - n * C.lag);
  return { at, size: Math.sqrt(Math.max(0, Math.sin(Math.PI * at))) };
}

/**
 * The point of light that runs out along the arms of I32's flake at a share of the loop (settings: COLD.point): the arm it is on (0 the upright one, counting the way the mesh is made), how far out along
 * it stands (0 the hub to 1 the tip, between the settings' `from` and `to`), and how much of it is there (in near the hub, out at the tip). One arm at a time; a whole number of runs a loop.
 */
export function armPoint(loop: number, reduced: boolean): { arm: number; at: number; size: number } {
  const P = COLD.point, runs = reduced ? P.reducedPerLoop : P.perLoop, turn = fract(loop) * runs, run = Math.min(runs - 1, Math.floor(turn)), t = turn - run;
  return { arm: (run * (FLAKE.arms / runs)) % FLAKE.arms, at: P.from + (P.to - P.from) * t, size: Math.sqrt(Math.max(0, Math.sin(Math.PI * t))) };
}

/**
 * The gleam that runs along I16's bow at a share of the loop (settings: BOW.gleam): where it stands along the arc, 0 the bow's foot at the water to 1 its other end, up and over, and how much of it is
 * there (in at the foot, out at the end). `perLoop` whole passes a loop, so the loop closes; kept under reduced motion (the kit's word).
 */
export function bowGleam(loop: number): { at: number; size: number } {
  const at = fract(BOW.gleam.perLoop * loop);
  return { at, size: Math.sqrt(Math.max(0, Math.sin(Math.PI * at))) };
}

/**
 * The fold of light that travels along I36's curtain at a share of the loop (settings: CURTAIN.pass): where it stands across the curtain, 0 its left end to 1 its right, and how much of it is there
 * (it swells in at the left and out at the right, so a pass's end is no cut). `perLoop` whole passes a loop, so the loop closes; kept under reduced motion (the kit's word).
 */
export function curtainPass(loop: number): { at: number; size: number } {
  const at = fract(CURTAIN.pass.perLoop * loop);
  return { at, size: Math.sqrt(Math.max(0, Math.sin(Math.PI * at))) };
}

/**
 * How far the liquid's top stands off its level at a share of the loop, as a share of the tube (`THERMO_TREMBLE`): a sine, `perLoop` whole trembles a loop, so the loop's end meets its start;
 * `most` the icon's or the kind's share; nothing where `still` (reduced motion, or an icon at the small size).
 */
export const thermoTremble = (loop: number, most: number, still: boolean): number => (still ? 0 : most * Math.sin(2 * Math.PI * THERMO_TREMBLE.perLoop * loop));
/** How much taller the liquid is drawn about its foot so that its top stands `by` of the tube off its level: 1 with no tremble, and 1 for a liquid of no height. */
export const liquidStretch = (footM: number, topM: number, tubeM: number, by: number): number => (topM > footM ? 1 + (by * tubeM) / (topM - footM) : 1);

/**
 * The thermometer's level under the event `mercury.set` (`MERCURY`): with no such event in the frame, the level as it stands; held off by a cue, the bulb (0); running, the climb from the bulb
 * to `pastShare` past the level over the climb's beats, then back to the level over the settle's. Each part eases in and out, so the liquid is still at the bulb, at its most and at its rest.
 */
export function mercuryLevel(level: number, events: readonly { name: string; share: number; waiting?: boolean }[] | undefined): number {
  const run = events?.find((one) => one.name === MERCURY.event);
  if (!run) return level;
  if (run.waiting) return 0;
  const ease = (u: number) => u * u * (3 - 2 * u);
  const share = Math.min(1, Math.max(0, run.share)), climb = MERCURY.climbBeats / (MERCURY.climbBeats + MERCURY.settleBeats), most = Math.min(1, level * (1 + MERCURY.pastShare));
  return share < climb ? most * ease(share / climb) : most - (most - level) * ease((share - climb) / (1 - climb));
}
