// The night bodies at the sculpture's size (the lead's plan of the seats, D300, Dec 6, 2026, 2:55 PM MT): the glass
// crescents and the small stars the night kinds stage on the axis of Now (kit/spec/MOTION.md 3.21 to 3.25), drawn by
// this folder since the ring's crescents and stars are its own. One drawer a part, one table for all of them
// (settings: NIGHT_BODIES). A body is this folder's own mesh (./geometry.ts: the two discs' crescent, the star) in
// the one glass (../glass/dress.ts) at the `full` grade, lit by light() alone: no lamp, and no light of its own but
// the events' (settings: NIGHT_EVENTS): the small stars hold `twinkle`, dark at rest; `glint` is a small star on a rim.
// The stars' wave (settings: STAR_WAVE): the large star of `stars` holds the light of its wave, its small stars their answers.
// Nothing here keeps anything from one frame to the next but its dresses, their meshes and a count of the frames it drew.
import { Matrix4, Vector3 } from 'three';
import type { WorldObject } from '../../core/frame';
import { KIND_BODIES } from '../../motion/travellers';
import { dressGlass, GLASS_PASSES, type GlassDress, type GlassDressOptions, type GlassInnerLight } from '../glass/dress';
import { hashName } from '../shared/seed';
import { MOTION } from '../shared/motion';
import type { PartContext, PartDrawer, PartFactory, PartPass } from '../index';
import { pieced, type FamilyMesh } from '../family/geometry';
import { arrivalDress, DOOR_GRADES, gradeKey, gradeOf, isWhole, nightGradeOf, sharesOf, type Grade } from './arrival';
import { doorPass, FILL, plainDoor, programName, type Wear } from './door';
import { ball, crescentMesh, starMesh, type Point } from './geometry';
import { milky } from './moon';
import { byNight } from './ownlight';
import { loopOf, startOf } from './motion';
import { ARRIVAL, CRESCENT_SWIRL, CROSSING, SILVER_DUST, FINEST_PX, MOON_GLOW, NIGHT_BODIES, NIGHT_EVENTS, STAR_WAVE, STARS, type NightBody } from './settings';

const MICRO = 1e6, RAD = Math.PI / 180;

/** A night body's measure in metres from its staged box: a crescent's is its share of the box's height; a ball's its share of the lesser of the box's width and height; a star's its share of the lesser of the box's width and height (its box is no square on the stage), times its own size where the table names one for its place `index` among the part's objects. */
export const nightSpanM = (object: WorldObject, body: NightBody, index = 0): number => {
  const w = object.box[0] * object.at.scale[0], h = object.box[1] * object.at.scale[1];
  return body.form === 'crescent' ? h * body.span : Math.min(w, h) * body.span * (body.form === 'star' ? body.sizes?.[index] ?? 1 : 1);
};

/** A night body's mesh about its own middle at a width in metres. */
export function nightMesh(body: NightBody, spanM: number): FamilyMesh {
  return body.form === 'crescent' ? crescentMesh(spanM, body.shape, body.cut) : body.form === 'ball' ? ball(spanM / 2, body.cut.steps, body.cut.rings) : starMesh(spanM, body.shape);
}

/** Whether a body's part catches `twinkle` (settings: NIGHT_EVENTS): the small stars, the parts that hold several stars of their own sizes. */
export const twinkles = (body: NightBody): boolean => body.form === 'star' && body.sizes !== undefined;

/** How much of an event's light is on at a share of its length, 0 to 1: straight up to `peak`, straight down after it. */
export const eventLevel = (share: number, peak: number): number => { const at = Math.min(1, Math.max(0, share)); return at < peak ? at / peak : (1 - at) / (1 - peak); };

type NightEvent = { name: string; share: number; startBars: number; strength: number; by: string; waiting?: boolean; on?: string | null };
/** Whether an event is a night body's to draw: one that runs, by its name, and not one a cue addresses to a screen's own objects ("<screen>, <objects>": those are their drawer's, as Tonight's hours are). */
export const nightEvent = (event: NightEvent, name: string): boolean => event.name === name && !event.waiting && !(typeof event.on === 'string' && event.on.includes(','));
/**
 * `twinkle` on a part's `count` small stars (settings: NIGHT_EVENTS.twinkle): how much light each star holds, 0 and up, from the frame's events. An event of the schedule lights one star,
 * chosen by the event's own start; an event a cue of the film fires lights every star in turn. Pure: a frame drawn twice is the same.
 */
export function twinkleLevels(events: readonly NightEvent[] | undefined, count: number): number[] {
  const T = NIGHT_EVENTS.twinkle, levels = Array.from({ length: count }, () => 0);
  if (count === 0) return levels;
  for (const event of (events ?? []).filter((one) => nightEvent(one, T.name)).slice(0, T.most)) {
    if (event.by === 'cue') for (let index = 0; index < count; index += 1) levels[index] = Math.max(levels[index]!, event.strength * turnLevel(event.share, index, count));
    else { const index = hashName(Math.round(event.startBars * 1000), 'small:night:twinkle') % count; levels[index] = Math.max(levels[index]!, event.strength * eventLevel(event.share, T.peak)); }
  }
  return levels;
}
/** A star's light in a cued twinkle: star `index` of `count` is lit from share index ÷ (count + 1) for 2 ÷ (count + 1) of the event, so each begins as the one before it stands whole. */
export const turnLevel = (share: number, index: number, count: number): number => { const local = (Math.min(1, Math.max(0, share)) * (count + 1) - index) / 2; return local <= 0 || local >= 1 ? 0 : eventLevel(local, 0.5); };
/** A lit star's light inside its dress: at its own place in the dress's mesh, running out from the heart as it rises. */
export const twinkleLight = (at: readonly number[], spanM: number, level: number): GlassInnerLight => {
  const T = NIGHT_EVENTS.twinkle, lit = Math.min(1, Math.max(0, level));
  return { at: [at[0]!, at[1]!, at[2]!], radiusM: spanM * (T.radius[0] + (T.radius[1] - T.radius[0]) * lit), amount: T.amount * level };
};

/**
 * THE STARS' WAVE (settings: STAR_WAVE) at a share of the loop: `reach`, how far the light has run from the core to the tips (0 to 1), and `level`, how much of it is on (0 to 1).
 * `lagBeats`: how long after the large star's this one begins (a small star's answer). Reduced motion: one wave a loop at half strength. Pure, and whole at the loop's seam (0 at both ends of a turn).
 */
export function starWave(loop: number, lagBeats = 0, reduced = false): { reach: number; level: number } {
  const W = STAR_WAVE, perLoop = reduced ? W.reduced.perLoop : W.perLoop, turnBeats = W.loopBeats / perLoop, strength = reduced ? W.reduced.strength : 1;
  const beats = (((loop * W.loopBeats - lagBeats) % turnBeats) + turnBeats) % turnBeats, ease = (t: number): number => t * t * (3 - 2 * t);
  if (beats < W.runBeats) { const t = beats / W.runBeats; return { reach: ease(t), level: strength * ease(t) }; }
  if (beats < W.runBeats + W.holdBeats) return { reach: 1, level: strength };
  return { reach: 1, level: strength * (1 - ease((beats - W.runBeats - W.holdBeats) / (turnBeats - W.runBeats - W.holdBeats))) };
}
/** The `pulse` event on the stars (settings: STAR_WAVE.pulse): the stronger wave's reach and level from the frame's events; none under reduced motion. Pure. */
export function starPulse(events: readonly NightEvent[] | undefined, reduced = false): { reach: number; level: number } {
  const P = STAR_WAVE.pulse; let best = { reach: 0, level: 0 };
  if (reduced) return best;
  for (const event of (events ?? []).filter((one) => nightEvent(one, P.name))) {
    const share = Math.min(1, Math.max(0, event.share)), level = event.strength * P.times * eventLevel(share, P.peak);
    if (level > best.level) best = { reach: Math.min(1, share / P.peak), level };
  }
  return best;
}
/** A star's wave as a light inside its dress: at its own place in the dress's mesh, its reach from the core to the tips, its amount by its level. `share`: a small star's share of the light. */
export const waveLight = (at: readonly number[], spanM: number, wave: { reach: number; level: number }, share = 1): GlassInnerLight => {
  const W = STAR_WAVE;
  return { at: [at[0]!, at[1]!, at[2]!], radiusM: spanM * (W.radius[0] + (W.radius[1] - W.radius[0]) * wave.reach), amount: W.amount * share * wave.level };
};
/** A smooth step of 0 to 1. */
const unit = (t: number): number => { const u = Math.min(1, Math.max(0, t)); return u * u * (3 - 2 * u); };
/** A grain's light at a share of the way down the line, times its amount: in and out at the line's ends, uneven down the line by two slow waves, and its winks. Pure. */
export function dustShine(share: number): number {
  const D = SILVER_DUST, wave = D.shine.waves.reduce((all, waves, index) => all * (0.5 + 0.5 * Math.sin(2 * Math.PI * waves * share + D.shine.at[index]!)), 1);
  const wink = D.wink.at.reduce((most, at) => Math.max(most, 1 - unit(Math.abs(share - at) / D.wink.wide)), 0);
  return unit(share / D.ends) * unit((1 - share) / D.ends) * (D.shine.least + (1 - D.shine.least) * wave) * (1 + (D.wink.times - 1) * wink);
}
/**
 * THE SILVER DUST'S DRIFT (settings: SILVER_DUST): the grains' lights inside a body at a width, for `travel` spaces of the pattern gone by (one a loop; any number: the stream has no seam).
 * Grain k stands (k + travel) / grains of the way down the line of the body's frost's masses, wrapped; all it is follows from that share alone. A body with no frost: none. Pure.
 */
export function dustLights(body: NightBody, spanM: number, travel: number): GlassInnerLight[] {
  const D = SILVER_DUST, line = body.dress.frost?.at;
  if (!line || line.length < 2) return [];
  const lengths = line.slice(1).map((at, index) => Math.hypot(at[0]! - line[index]![0]!, at[1]! - line[index]![1]!)), whole = lengths.reduce((sum, one) => sum + one, 0);
  // The side a grain swings to turns smoothly along the line: each corner's own way (from the corner before it to the one after), mixed along the piece.
  const way = (index: number): [number, number] => { const a = line[Math.max(0, index - 1)]!, b = line[Math.min(line.length - 1, index + 1)]!, long = Math.hypot(b[0]! - a[0]!, b[1]! - a[1]!); return [(b[0]! - a[0]!) / long, (b[1]! - a[1]!) / long]; };
  const lights: GlassInnerLight[] = [];
  for (let k = 0; k < D.grains; k += 1) {
    const share = (((k + travel) / D.grains) % 1 + 1) % 1, shine = dustShine(share);
    if (!(shine > 0)) continue;
    let left = Math.min(1, Math.max(0, share + D.slip.share * Math.sin(2 * Math.PI * D.slip.waves * share))) * whole, piece = 0;
    while (piece < lengths.length - 1 && left > lengths[piece]!) { left -= lengths[piece]!; piece += 1; }
    const from = line[piece]!, to = line[piece + 1]!, t = left / lengths[piece]!, w0 = way(piece), w1 = way(piece + 1), mx = w0[0] + (w1[0] - w0[0]) * t, my = w0[1] + (w1[1] - w0[1]) * t, dx = mx / Math.hypot(mx, my), dy = my / Math.hypot(mx, my);
    const swing = D.across * Math.sin(2 * Math.PI * D.turns * share);
    lights.push({ at: [(from[0]! + (to[0]! - from[0]!) * t - dy * swing) * spanM, (from[1]! + (to[1]! - from[1]!) * t + dx * swing) * spanM, 0], radiusM: D.radius * spanM, amount: D.amount * shine });
  }
  return lights;
}
/**
 * THE SWIRL IN THE NORTHERN LIGHTS' CRESCENT (settings: CRESCENT_SWIRL): how many times their own the arms' lights stand under the `aurora.surge` events running: risen and eased by a
 * smooth step, beginning `lagBeats` after the event; none under reduced motion. Pure.
 */
export function swirlSurge(events: readonly NightEvent[] | undefined, reduced = false): number {
  const S = CRESCENT_SWIRL.surge; let most = 0;
  if (!reduced) for (const event of (events ?? []).filter((one) => nightEvent(one, S.name))) most = Math.max(most, event.strength * unit(eventLevel((event.share * S.lengthBeats - S.lagBeats) / (S.lengthBeats - S.lagBeats), S.peak)));
  return 1 + (S.times - 1) * most;
}
/**
 * The swirl's arms as lights inside a crescent at a width, for `travel` arm spaces gone by (one a loop; any number: the cycle has no seam), their light times `lift` (swirlSurge).
 * Arm k stands (k + travel) / arms of the way round the crescent's middle line, wrapped; all it is follows from that share alone. A body that is no crescent of two discs: none. Pure.
 */
export function swirlLights(body: NightBody, spanM: number, travel: number, lift = 1): GlassInnerLight[] {
  const W = CRESCENT_SWIRL, lune = body.form === 'crescent' ? body.shape.lune : undefined;
  if (!lune || body.form !== 'crescent') return [];
  // The body's thickness along a ray from the outer disc's middle, `deg` round from the middle of the lit limb (opposite the inner disc): from the inner disc's far edge to the outer disc's.
  const inner = (deg: number): number => { const along = -lune.offset * Math.cos(deg * RAD); return Math.max(0, along + Math.sqrt(Math.max(0, along * along - lune.offset * lune.offset + lune.inner * lune.inner))); };
  const thickest = lune.outer - inner(0), base = body.shape.tiltDeg + 180, lights: GlassInnerLight[] = [];
  for (let k = 0; k < W.arms; k += 1) {
    const share = (((k + travel) / W.arms) % 1 + 1) % 1, deg = W.fromDeg + (W.toDeg - W.fromDeg) * share, thick = Math.max(0, lune.outer - inner(deg)) / thickest;
    const level = unit(share / W.ends) * unit((1 - share) / W.ends) * Math.min(1, thick);
    if (!(level > 0)) continue;
    const middle = (lune.outer + inner(deg)) / 2, turn = (base + deg) * RAD, lean = turn + W.slantDeg * RAD, half = W.half * Math.min(1, thick) * spanM;
    lights.push({ at: [middle * Math.cos(turn) * spanM, middle * Math.sin(turn) * spanM, 0], radiusM: W.radius * spanM, amount: W.amount * level * lift, along: [half * Math.cos(lean), half * Math.sin(lean), 0] });
  }
  return lights;
}
/**
 * THE MOON'S GLOW (settings: MOON_GLOW): how many times its own a part's bright line and frost's light stand at a share of the loop, 1 and up: the breath's cycle (whole at the loop's seam)
 * and the stronger of the `pulse` events running, risen and eased by a smooth step. A part that has no glow: 1. Pure.
 */
export function moonGlow(part: string, events: readonly NightEvent[] | undefined, loop: number, reduced = false): number {
  const G = MOON_GLOW.on[part];
  if (!G) return 1;
  let swell = 0;
  if (!reduced || G.reduced) for (const event of (events ?? []).filter((one) => nightEvent(one, MOON_GLOW.name))) { const t = eventLevel(event.share, G.peak); swell = Math.max(swell, G.swell * event.strength * t * t * (3 - 2 * t)); }
  return 1 + G.breath * (1 - Math.cos(2 * Math.PI * loop)) + swell;
}
/** The stronger of a star's wave and the `pulse` running on it. */
const stronger = (a: { reach: number; level: number }, b: { reach: number; level: number }): { reach: number; level: number } => (b.level > a.level ? b : a);

/**
 * `glint` on a body's rim (settings: NIGHT_EVENTS.glint): for each running event the place of its star about the body's middle in shares of the body's width, and how much of it is on.
 * `baseDeg`: where the part's stretch of rim is counted from (a crescent's: the middle of its lit limb, opposite its inner disc). `rim`: the rim's radius, a share of the width. Pure.
 */
export function glintsOn(events: readonly NightEvent[] | undefined, part: string, rim: number, baseDeg = 0): { x: number; y: number; on: number; strength: number }[] {
  const G = NIGHT_EVENTS.glint, where = G.on[part];
  if (!where) return [];
  return (events ?? []).filter((one) => nightEvent(one, G.name)).slice(0, G.most).map((event) => {
    const u = (hashName(Math.round(event.startBars * 1000), 'small:night:glint') % 1000) / 1000, share = Math.min(1, Math.max(0, event.share));
    const deg = baseDeg + where.fromDeg + u * (where.toDeg - where.fromDeg) + where.runDeg * share;
    return { x: rim * Math.cos(deg * RAD), y: rim * Math.sin(deg * RAD), on: eventLevel(share, G.peak), strength: event.strength };
  });
}

/** A night body's dress: clear glass at the full grade, its bright line and its thick rim's inner line from its table. It names the glass's plain arrival ALWAYS, so a body has one text whole or leaving in a crossing (settings: CROSSING); whole, the glass hands out what it did before. */
export function nightDress(body: NightBody, spanM = 1): GlassDressOptions {
  const look = body.dress, frost = look.frost;
  return { ...(frost ? { milk: { ...milky(frost.mass * spanM, frost, frost.at.map((at): Point => [at[0] * spanM, at[1] * spanM])), noise: frost.noise, tileM: frost.tile * spanM } } : {}), body: 'solid', grade: 'full', blur: look.blur, rim: look.rim, rimThin: look.rimThin, ...(look.tube ? { tube: look.tube } : {}), ...(look.glint ? { glint: look.glint } : {}), ...(twinkles(body) ? { inner: { own: NIGHT_EVENTS.twinkle.own } } : body === NIGHT_BODIES[STAR_WAVE.part] ? { inner: { own: STAR_WAVE.own } } : body === NIGHT_BODIES[SILVER_DUST.part] ? { inner: { own: SILVER_DUST.own } } : body === NIGHT_BODIES[CRESCENT_SWIRL.part] ? { inner: { own: CRESCENT_SWIRL.own } } : {}), ...(look.tint ? { rimTint: look.tint } : {}), ...(look.edgePx ? { edgeCoverPx: look.edgePx } : {}), ...(look.reachM ? { reachM: look.reachM } : {}), ...(look.rimLit ? { rimLit: look.rimLit } : {}), arrival: { plain: true, disc: [0, CROSSING.from] } };
}

/** The leaving body's dress in a crossing (settings: CROSSING) at its grade: whole in form, since it is mixed over the frame by its share, and what is seen through it melted by its level. */
export function leavingDress(body: NightBody, spanM: number, px: number, grade: Grade): GlassDressOptions {
  const worn = arrivalDress(nightDress(body, spanM), { glass: grade.glass, here: ARRIVAL.levels }, spanM, px);
  return { ...worn, blur: 1 - (1 - (worn.blur ?? 0)) * (grade.here / ARRIVAL.levels) };
}

/** A forming body's vapour by night (settings: ARRIVAL.clouded.nightBright): the light `bright` its dress was made with at a grade, lifted by how far its glass is clouded over and how far it is night (NIGHT_LINE's ramp); by day, and where no height is handed, exactly `bright`. */
export const formingBright = (bright: number, grade: Grade, sunDeg: unknown): number =>
  bright + (ARRIVAL.clouded.nightBright - ARRIVAL.clouded.bright) * (1 - sharesOf(grade).glass) * byNight(sunDeg);

/** What the stars of a part wear as one body (`asOne`): the mean star's dress, with each star's own pale masses at its place `off` about the first. */
function oneWear(body: NightBody, spans: readonly number[], off: readonly (readonly number[])[]): GlassDressOptions {
  const mean = nightDress(body, spans.reduce((sum, spanM) => sum + spanM, 0) / spans.length);
  return mean.milk ? { ...mean, milk: { ...mean.milk, lobes: spans.flatMap((spanM, index) => nightDress(body, spanM).milk!.lobes.map((lobe) => [lobe[0] + off[index]![0]!, lobe[1] + off[index]![1]!, lobe[2] + off[index]![2]!, lobe[3]] as const)) } } : mean;
}
/**
 * The door's (./door.ts): what a night body of ANY kind wears. The frame asks a door by the parts its opening frame holds, so a
 * body whose kind the page did not open at has no door of its own met, and a move to its kind made its programs in a frame
 * (MEASURED Dec 8, 2026, a live iPhone page at low: 2 programs in one frame of clear night to partly cloudy night). So every
 * night drawer's door makes every body at the door's grades, and the one body of every part of stars (as many as its `sizes`).
 */
const DOOR_WEARS: readonly Wear[] = Object.values(NIGHT_BODIES).flatMap((body): Wear[] => [...DOOR_GRADES.map((grade) => ({ opts: arrivalDress(nightDress(body), grade, 1, 1), pieced: false })), ...(body.form === 'star' && body.sizes ? [{ opts: oneWear(body, body.sizes, body.sizes.map(() => [0, 0, 0])), pieced: true }] : [])]);

/** The leaving body of a crossing, kept by the pass and the arriving part until that part's drawer has drawn its own (one leaving body a pair). */
const LATER = new Map<string, { frame: unknown; draw: () => void }>();
/** The drawer of one night part: every object the frame stages of it, each at the grade its arrival hands (./arrival.ts). */
export function createNightDrawer(part: string, glintWear?: (starM: number) => GlassDressOptions): PartFactory {
  const body = NIGHT_BODIES[part];
  // The part this one leaves for, where the stage stands both in one box (KIND_BODIES.pairs, the old part first). That part's drawer comes after this one's (NIGHT_BODIES' order; tests/small-night.test.ts holds it).
  const leavesFor = KIND_BODIES.pairs.find(([was]) => was === part)?.[1];
  const meets = (pass: PartPass, object: WorldObject, other: string | undefined): boolean => !!other && !!object.arrival && pass.frame.objects.some((one) => one.part === other && !!one.arrival && gradeOf(one.arrival) !== null);
  return (context: PartContext): PartDrawer => {
    /**
     * A DRESS IS LET GO WHEN IT HAS NOT BEEN DRAWN FOR TWO FRAMES (`draw`). In a move a body is a new dress a frame: a new
     * size as it settles, the stars' new places as one body; kept for good they were 3,148 buffers more after one move
     * (MEASURED Dec 8, 2026, a live page, clear night to partly cloudy night). `frame`: the frame a dress was last drawn
     * in (none: made by the door and not drawn yet, kept). `pin`: the first dress made for a program is never let go, so
     * no program of this drawer is unmade and made again (as one was, twice a frame, through the last quarter of that move).
     */
    interface Kept { dress: GlassDress; triangles: number; frame?: number; pin: boolean }
    type One = Kept & { opts: GlassDressOptions; spans: number[]; off: number[][]; mesh: FamilyMesh; sizes: string; at: Matrix4[] };
    const kept = new Map<string, Kept & { milk?: GlassDressOptions['milk']; mesh: FamilyMesh; span: number }>(), group = new Map<string, One>(), door = plainDoor(context.renderer), pins = new Set<string>();
    const pinned = (opts: GlassDressOptions): boolean => { const name = programName({ opts, pieced: false }), first = !pins.has(name); pins.add(name); return first; };
    let handed: PartPass | null = null, frames = 0;
    const model = new Matrix4(), turn = new Matrix4(), scale = new Vector3();
    let last: { id: string; drawn: boolean; spanM: number; triangles: number }[] = [];
    // THE EVENTS (settings: NIGHT_EVENTS). `lit`, `glinted`: what the last frame drew of them, for info(). The glint's star: one dress a width, the make the caller hands (`glintWear`).
    const lights = twinkles(body), caught = glintWear && NIGHT_EVENTS.glint.on[part] ? NIGHT_EVENTS.glint.on[part] : null, stars = new Map<number, GlassDress>(), glintAt = new Matrix4();
    let lit = 0, glinted = 0, litNow = 0, glintedNow = 0;
    // THE STARS' WAVE (settings: STAR_WAVE): the large star's, and the small stars' answers to it; both stand at the large star's own start in the loop, so the answers follow it.
    const waves = part === STAR_WAVE.part, answers = part === STAR_WAVE.answers, waveStart = startOf(context.seed, STAR_WAVE.part);
    // THE MOON'S GLOW (settings: MOON_GLOW): the body's own start in the loop; `glow`: what the last frame drew of it, for info().
    const glows = MOON_GLOW.on[part] !== undefined, glowStart = startOf(context.seed, part);
    let glow = 1, glowNow = 1;
    // THE SILVER DUST'S DRIFT (settings: SILVER_DUST): the crescent's own start in the stream; `dust`: the grains the last frame drew, for info().
    const dusty = part === SILVER_DUST.part, dustStart = startOf(context.seed, `${part}:dust`);
    let dust = 0, dustNow = 0;
    // THE SWIRL (settings: CRESCENT_SWIRL): the crescent's own start in the cycle.
    const swirls = part === CRESCENT_SWIRL.part, swirlStart = startOf(context.seed, `${part}:swirl`);
    const waveOf = (pass: PartPass, index: number): { reach: number; level: number } => {
      const frame = pass.frame, loop = loopOf(frame.motionBars, waveStart), pulse = starPulse(frame.events, frame.reducedMotion);
      return stronger(starWave(loop, waves ? 0 : (index + 1) * STAR_WAVE.answerBeats, frame.reducedMotion), pulse);
    };
    const glint = (pass: PartPass, object: WorldObject, spanM: number, away: number): void => {
      if (!caught || !glintWear) return;
      const rim = body.form === 'crescent' ? body.shape.lune?.outer ?? caught.rim : caught.rim, base = body.form === 'crescent' ? body.shape.tiltDeg + object.at.rotation[2] + 180 : 0;
      const [x, y, z] = object.at.position, G = NIGHT_EVENTS.glint, eye = pass.frame.camera.position;
      for (const one of glintsOn(pass.frame.events, part, rim, base)) {
        if (!(one.on > 0)) continue;
        const starM = spanM * G.span, starPx = (starM * pass.frame.camera.focalPx) / away, key = Math.round(starM * MICRO);
        let dress = stars.get(key);
        if (!dress) { dress = dressGlass(context.renderer, starMesh(starM, STARS.ring), glintWear(starM)); stars.set(key, dress); }
        // Drawn nearer along the eye's line at the same place and size in the picture (as the leaving body of a crossing is), so the body does not cut it; its image in the sea stays where it is.
        const nearer = pass.name === 'mirror' ? 1 : 1 - Math.min(0.5, (G.nearer * spanM) / away), at = (v: number, axis: number): number => eye[axis]! + (v - eye[axis]!) * nearer, size = one.on * nearer;
        dress.inner([{ at: [0, 0, 0], radiusM: Math.max(G.radius, FINEST_PX / 2 / Math.max(starPx, 1e-6)) * starM, amount: G.amount * one.on * one.strength }]);
        if (dress.draw(pass, glintAt.makeTranslation(at(x + (body.middle[0] + one.x) * spanM, 0), at(y + (body.middle[1] + one.y) * spanM, 1), at(z, 2)).scale(scale.set(size, size, size))) && pass.name === 'glass') glintedNow += 1;
      }
    };
    // ONE BUILD A BODY, NOT ONE A WIDTH (MEASURED Dec 28, 2026, on a page whose draws were left out so the page's own time
    // is read alone: in a change of view a body's width is another nearly every frame, and each width built its mesh anew,
    // 180 of the 205 ms this drawer's dresses took in the 4 s of a move from the Map to Now). A night body's mesh is its
    // width times one shape: MEASURED in node for every body of `NIGHT_BODIES` at six widths from a quarter to eight times
    // another's: the places and the radii differ by 4 parts in 100 million of the width at most (the rounding of a 32 bit
    // number), the normals and the indices not at all. So the first width asked is built and every other is that mesh
    // times the ratio of the widths.
    // In capture each width is built whole, as it always was, so a computed frame's pixels never turn on the frames drawn
    // before it; so is any width asked before a frame has said which page this is.
    let exact = true;
    let built: { mesh: FamilyMesh; spanM: number } | null = null;
    const meshAt = (spanM: number): FamilyMesh => {
      if (exact || !built || !(built.spanM > 0) || !(spanM > 0)) { const mesh = nightMesh(body, spanM); built ??= { mesh, spanM }; return mesh; }
      const k = spanM / built.spanM, from = built.mesh, positions = new Float32Array(from.positions.length), radius = new Float32Array(from.radius.length);
      for (let i = 0; i < positions.length; i++) positions[i] = from.positions[i]! * k;
      for (let i = 0; i < radius.length; i++) radius[i] = from.radius[i]! * k;
      return { ...from, positions, radius };
    };
    const wearOf = (spanM: number, px: number, grade: Grade): GlassDressOptions => arrivalDress(nightDress(body, spanM), grade, spanM, px);
    // A body's dress at a width and a grade. Every dress of one width is on one mesh (the glass shares a mesh's buffers among its dresses).
    // `leaves`: the leaving body's dress in a crossing (settings: CROSSING).
    const dressOf = (spanM: number, px: number, grade: Grade, leaves = false): Kept & { milk?: GlassDressOptions['milk'] } => {
      const span = Math.round(spanM * MICRO), key = `${span}${gradeKey(grade)}${leaves ? '|leaves' : ''}`;
      let one = kept.get(key);
      if (!one) {
        let mesh: FamilyMesh | undefined;
        for (const other of kept.values()) if (other.span === span) mesh = other.mesh;
        mesh ??= meshAt(spanM);
        const opts: GlassDressOptions = leaves ? leavingDress(body, spanM, px, grade) : wearOf(spanM, px, grade);
        one = { dress: dressGlass(context.renderer, mesh, opts), triangles: mesh.indices.length / 3, milk: opts.milk, mesh, span, pin: pinned(opts) }; kept.set(key, one);
      }
      return one;
    };
    /**
     * THE STARS OF A PART AT REST AS ONE BODY (the lead's budget table by owner, Dec 7, 2026: four stars were twelve
     * calls of a frame, a call a star a pass; so they are three): every star's own mesh, moved to its place about the
     * first one's, under one dress that holds each star's own pale mass at its place. The one thing a star gives up is
     * the pale mass's depth, which is one number a dress: it is the mean star's. In a move each star is its own draw.
     */
    const placeOf = (object: WorldObject, spanM: number): [number, number, number] => [object.at.position[0] + body.middle[0] * spanM, object.at.position[1] + body.middle[1] * spanM, object.at.position[2]];
    const asOne = (objects: readonly WorldObject[]): One | null => {
      if (body.form !== 'star' || objects.length < 2 || !objects.every((object) => { const grade = gradeOf(object.arrival); return grade !== null && isWhole(grade) && object.at.rotation[2] === 0; })) return null;
      const spans = objects.map((object, index) => nightSpanM(object, body, index)), first = placeOf(objects[0]!, spans[0]!);
      const off = objects.map((object, index) => placeOf(object, spans[index]!).map((v, axis) => Math.round((v - first[axis]!) * MICRO) / MICRO));
      const sizes = `${spans.map((spanM) => Math.round(spanM * MICRO))}`, key = `${sizes}|${off}`;
      let one = group.get(key);
      if (!one) {
        // ONE MESH FOR GOOD (the lead's D3106, Dec 17, 2026; MEASURED on a live page of main's build, Desktop, clear night at rest: the stars bob against each other, so their one body was a new mesh each drawing frame, 4 buffers and 3 vertex arrays made and let go). The stars are the pieces of one mesh (`pieced`), each about its own middle, and the draw stands each at its place; a dress of the same sizes takes the mesh that stands (the glass shares a mesh's buffers among its dresses), so stars that move make a dress and no buffer.
        let mesh: FamilyMesh | undefined;
        for (const other of group.values()) if (other.sizes === sizes) mesh = other.mesh;
        mesh ??= pieced(spans.map((spanM) => nightMesh(body, spanM)));
        const opts = oneWear(body, spans, off);
        one = { dress: dressGlass(context.renderer, mesh, opts), triangles: mesh.indices.length / 3, opts, pin: pinned(opts), spans, off, mesh, sizes, at: off.map((at) => new Matrix4().makeTranslation(at[0]!, at[1]!, at[2]!)) };
        // The door's own, made and never drawn, is let go here: stars that move are another body a call.
        for (const [name, old] of group) if (old.frame === undefined && !old.pin) { old.dress.dispose(); group.delete(name); }
        group.set(key, one);
      }
      return one;
    };
    /** One frame of the part in a pass; `rest`: for the door, the dresses of the frame as it stands whole, nothing drawn. */
    const walk = (pass: PartPass, rest: { dress: () => GlassDress; wear: Wear }[] | null): typeof last => {
      const rows: typeof last = [], objects = rest ? pass.objects.map((object) => ({ ...object, arrival: undefined })) : pass.objects, one = asOne(objects);
      if (one) {
        const spans = objects.map((object, index) => nightSpanM(object, body, index)), [x, y, z] = placeOf(objects[0]!, spans[0]!);
        if (rest) rest.push({ dress: () => one.dress, wear: { opts: one.opts, pieced: true } });
        if (!rest) one.frame = frames;
        // `twinkle` (settings: NIGHT_EVENTS): the lit stars' lights inside the one dress, each at its star's place in it; none lit, none.
        if (!rest && lights) {
          const levels = twinkleLevels(pass.frame.events, objects.length), on = levels.flatMap((level, index) => (level > 0 ? [twinkleLight(one.off[index]!, one.spans[index]!, level)] : []));
          // The stars' wave (settings: STAR_WAVE): a small star that is not twinkling answers the large star's wave.
          if (answers) levels.forEach((level, index) => { const wave = waveOf(pass, index); if (!(level > 0) && wave.level > 0) on.push(waveLight(one.off[index]!, one.spans[index]!, wave, STAR_WAVE.answer)); });
          one.dress.inner(on); if (pass.name === 'glass') litNow += on.length;
        }
        const drawn = rest ? false : one.dress.draw(pass, model.makeTranslation(x, y, z), one.at);
        return objects.map((object, index) => ({ id: object.id, drawn, spanM: spans[index]!, triangles: index === 0 ? one.triangles : 0 }));
      }
      for (const [index, object] of objects.entries()) {
        const grade = nightGradeOf(object.arrival), spanM = nightSpanM(object, body, index); // The world's line (LAB, Dec 13, 2026, the lead's D1275: no frame of a change of kind may hold neither body): the last eighth in parts, as the hour ring's things. MEASURED on Desktop, thunderstorm to clear night, with the mover's least at 1/60: in whole eighths frames 90 to 92 held no body and the crescent came whole at 93 (5,879 px over 32); so it stands from frame 90 and its largest step is 4,174.
        if (!grade) { rows.push({ id: object.id, drawn: false, spanM, triangles: 0 }); continue; }
        const [x, y, z] = object.at.position, camera = pass.frame.camera;
        const away = Math.max(camera.near, Math.hypot(camera.position[0] - x, camera.position[1] - y, camera.position[2] - z)), px = (spanM * camera.focalPx) / away;
        if (rest) { rest.push({ dress: () => dressOf(spanM, px, grade).dress, wear: { opts: wearOf(spanM, px, grade), pieced: false } }); continue; }
        const leaves = meets(pass, object, leavesFor), one = dressOf(spanM, px, grade, leaves), milk = one.milk;
        one.frame = frames;
        // A body on its way in or out: its vapour's light is told for each draw, since by night it is another (formingBright); by day it is told the one it was made with.
        if (milk?.fill && !isWhole(grade)) one.dress.milkLight(formingBright(milk.bright, grade, pass.shared.light?.sunAltitudeDeg), milk.cover, milk.sun, milk.shade ?? 0, milk.fill);
        model.makeTranslation(x + body.middle[0] * spanM, y + body.middle[1] * spanM, z).multiply(turn.makeRotationZ(object.at.rotation[2] * RAD));
        if (leaves) {
          // The leaving body of a crossing: mixed over the frame by its share, a crescent's inner limb softened (the glass's ball-behind thinning on its inner disc, grown as it leaves), and drawn AFTER the arriving body, by that part's drawer. To the eye it is drawn its own width nearer along the eye's line, at the same place and size in the picture, so the arriving body does not hide it; its image in the sea stays where it is.
          const share = Math.min(1, Math.max(0, object.arrival!.vapour)), lune = body.form === 'crescent' ? body.shape.lune : undefined, lean = body.form === 'crescent' ? (body.shape.tiltDeg + object.at.rotation[2]) * RAD : 0;
          const nearer = pass.name === 'mirror' ? 1 : 1 - spanM / away, eye = camera.position, at = (v: number, axis: number): number => eye[axis]! + (v - eye[axis]!) * nearer;
          one.dress.arrival(1, 1, share);
          if (lune) one.dress.disc(at(x + (body.middle[0] + lune.offset * Math.cos(lean)) * spanM, 0), at(y + (body.middle[1] + lune.offset * Math.sin(lean)) * spanM, 1), at(z, 2), lune.inner * spanM * nearer * (1 + CROSSING.grow * (1 - share)));
          const pulled = new Matrix4().makeTranslation(at(x + body.middle[0] * spanM, 0), at(y + body.middle[1] * spanM, 1), at(z, 2)).multiply(turn).scale(scale.set(nearer, nearer, nearer));
          LATER.set(`${pass.name}|${leavesFor}`, { frame: pass.frame, draw: () => { one.dress.draw(pass, pulled); } });
          rows.push({ id: object.id, drawn: true, spanM, triangles: one.triangles });
          continue;
        }
        // `twinkle` on a star that is drawn alone (in a move): its light at its own heart where it stands whole, else none (a dress is shared by the stars of one width, so it is told each draw).
        if (lights) {
          const level = isWhole(grade) ? twinkleLevels(pass.frame.events, objects.length)[index]! : 0, wave = answers && isWhole(grade) && !(level > 0) ? waveOf(pass, index) : null;
          one.dress.inner(level > 0 ? [twinkleLight([0, 0, 0], spanM, level)] : wave && wave.level > 0 ? [waveLight([0, 0, 0], spanM, wave, STAR_WAVE.answer)] : []);
          if ((level > 0 || (wave && wave.level > 0)) && pass.name === 'glass') litNow += 1;
        }
        // The large star's wave (settings: STAR_WAVE): its light at its core, where it stands whole.
        if (waves) { const wave = isWhole(grade) ? waveOf(pass, 0) : { reach: 0, level: 0 }; one.dress.inner(wave.level > 0 ? [waveLight([0, 0, 0], spanM, wave)] : []); if (wave.level > 0 && pass.name === 'glass') litNow += 1; }
        // The silver dust's drift (settings: SILVER_DUST): the grains' lights inside the whole body; none on its way in or out (a dress is shared by the draws of one width, so it is told each draw).
        if (dusty) {
          const grains = isWhole(grade) ? dustLights(body, spanM, (pass.frame.motionBars / MOTION.loopBars) * (pass.frame.reducedMotion ? SILVER_DUST.reducedSpeed : 1) + dustStart * SILVER_DUST.grains) : [];
          one.dress.inner(grains); if (pass.name === 'glass') dustNow = grains.length;
        }
        // The swirl (settings: CRESCENT_SWIRL): the arms' lights inside the whole body; none on its way in or out.
        if (swirls) {
          const arms = isWhole(grade) ? swirlLights(body, spanM, (pass.frame.motionBars / MOTION.loopBars) * (pass.frame.reducedMotion ? CRESCENT_SWIRL.reducedSpeed : 1) + swirlStart * CRESCENT_SWIRL.arms, swirlSurge(pass.frame.events, pass.frame.reducedMotion)) : [];
          one.dress.inner(arms); if (pass.name === 'glass') dustNow = arms.length;
        }
        // The moon's glow (settings: MOON_GLOW): the whole body's bright line and frost's light, times the breath and the `pulse` (a dress is shared by the draws of one width, so it is told each draw).
        if (glows && isWhole(grade)) {
          const times = moonGlow(part, pass.frame.events, loopOf(pass.frame.motionBars, glowStart), pass.frame.reducedMotion);
          one.dress.rimTimes(times);
          if (milk?.fill) one.dress.milkLight(milk.bright * times, milk.cover, milk.sun, milk.shade ?? 0, milk.fill);
          if (pass.name === 'glass') glowNow = times;
        }
        rows.push({ id: object.id, drawn: one.dress.draw(pass, model), spanM, triangles: one.triangles });
        // `glint` (settings: NIGHT_EVENTS): the small star on the rim of a body that stands whole.
        if (isWhole(grade)) glint(pass, object, spanM, away);
      }
      return rows;
    };
    return {
      passes: GLASS_PASSES,
      draw(pass: PartPass) {
        exact = (pass.frame as { format?: { capture?: boolean } }).format?.capture === true;
        const rows = walk(pass, null), later = LATER.get(`${pass.name}|${part}`);
        if (later) { LATER.delete(`${pass.name}|${part}`); if (later.frame === pass.frame) later.draw(); }
        if (pass.name !== 'glass') return;
        for (const held of [kept, group]) for (const [name, old] of held) if (!old.pin && old.frame !== undefined && old.frame < frames - 1) { old.dress.dispose(); held.delete(name); }
        last = rows; handed = pass; frames += 1; lit = litNow; glinted = glintedNow; litNow = 0; glintedNow = 0; glow = glowNow; glowNow = 1; dust = dustNow; dustNow = 0;
      },
      info: () => ({ small: part, bodies: last, dresses: kept.size + group.size, events: { twinkle: lit, glint: glinted, ...(glows ? { glow: Math.round(glow * 1000) / 1000 } : {}), ...(dusty ? { dust } : {}), ...(swirls ? { swirl: dust } : {}) } }),
      // The door behind the preloader (./door.ts; kit/FAULTS.md 162): the bodies of the frame that will be drawn (the door by name) or of the frame last handed, as they stand at rest, then the programs of a body arriving and of a star alone. One piece a call.
      warmBuffers(_renderer, layout, frame, step) {
        if (step === FILL) return false;
        const given = frame ? doorPass(frame, part) : handed, pass = given && given.frame.format.layout === layout ? given : null, rest: { dress: () => GlassDress; wear: Wear }[] = [];
        if (pass) walk(pass, rest);
        return door.step(rest, caught && glintWear ? [...DOOR_WEARS, { opts: glintWear(1), pieced: false }] : DOOR_WEARS);
      },
      dispose() { for (const one of [...kept.values(), ...group.values()]) one.dress.dispose(); for (const one of stars.values()) one.dispose(); kept.clear(); group.clear(); stars.clear(); door.dispose(); },
    };
  };
}

/** The night parts this folder draws. */
export const NIGHT_PARTS: readonly string[] = Object.keys(NIGHT_BODIES);
