// The stage's built drawers (the lead's grant of Dec 6, 2026, 3:08 PM MT): bodies the stage's own units stand on their
// pages, each made in code (geometry.ts), dressed by the glass's own dress by import and drawn in the glass's passes.
// The first is THE ROD of the Storm page (kit/spec/MOTION.md 8.3 and 12.8): a clear glass rod as wide and as tall as its
// staged box, with a collar at each mark the stage hands. What it lacks is said in its row of parts/PARTS.json.
// The second is THE TOWER of the Storm page (./tower.ts): the sculpture's anvil, column and dish.
import { Euler, Matrix4 } from 'three';
import type { Layout } from '../../core/config';
import { LAYOUTS, LEVELS } from '../../core/config/validate';
import type { WorldObject } from '../../core/frame';
import { stormRodBox } from '../../scenes/storm/sculpture';
import { dressGlass, GLASS_PASSES, type GlassDress, type GlassDressOptions, type GlassInnerLight, type GlassMesh } from '../glass/dress';
import { GLASS } from '../glass/settings';
import { hoverLift } from '../family/motion';
import type { PartContext, PartDrawer, PartPass, WarmStep } from '../index';
import { MOTION } from '../shared/motion';
import { ownShareOf } from '../small/ownlight';
import { archInner, archLit } from '../small/archlights';
import { hubLights } from '../small/hublights';
import { starShift, starTwinkle, twinkleFlare } from '../small/moonstars';
import { needleTipLights, rodLights } from '../small/rodlight';
import { ARCH_LIGHTS, HUB_RINGS, MOON_TWINKLE, NEEDLE_TIP, ROD_LIGHT, TICK_LIGHTS, WIND_STREAM } from '../small/settings';
import { tickLights } from '../small/ticklights';
import { streamLights } from '../small/windstream';
import { archBody, marksMesh, ribbonBody, ringBody, rodMesh, starBody, taperMesh, triangles, type RodShape } from './geometry';
import { ARCH, RIBBON, RING, ROD, STAR } from './settings';
import { hubBody } from './hub';
import { laidOnGround } from './ride';
import { STREAMS, streamsBody } from './streams';
import { createTowerDrawer, towerLess } from './tower';

const RAD = Math.PI / 180;

/** The marks the stage hands on a rod: heights as shares of its height, from the foot. None where it hands none. */
export function marksOf(object: Pick<WorldObject, 'values'>): readonly number[] {
  const marks = object.values[ROD.marksValue];
  return Array.isArray(marks) ? (marks as readonly number[]) : [];
}

/** How a rod is dressed: clear solid glass at the full grade, bent by its own radius, and able to form (MOTION 9.1). */
export function rodDress(radiusM: number): GlassDressOptions {
  return { body: 'solid', grade: 'full', floorM: radiusM, arrival: { radiusM } };
}

/** The words a rod with a domed top, a pillar, wears over the rod's own: the pillar's dress and its cut at the water (`ROD.domed`, `ROD.inSea`). */
export function domedDress(): Partial<GlassDressOptions> {
  return { ...ROD.domed, ...ROD.inSea, rim: ROD.domed.rim * ROD.seaRim.low, sheen: GLASS.sheen };
}

/** LAB (row 594): the times a pillar's sheen is given by the same share (`ROD.seaSheen`): `low` up to `fromShare`, 1 from `fullShare` up. */
export function seaSheenTimes(topOverShare: number): number {
  const t = Math.min(1, Math.max(0, (topOverShare - ROD.seaSheen.fromShare) / (ROD.seaSheen.fullShare - ROD.seaSheen.fromShare)));
  return ROD.seaSheen.low + (1 - ROD.seaSheen.low) * Math.pow(t, ROD.seaSheen.power);
}

/** The times a pillar's rim is given back by how far its crown's top stands over the water as a share of the pillar's own height (`ROD.seaRim`): 1 up to `fromShare`, the whole from `fullShare` up. */
export function seaRimTimes(topOverShare: number): number {
  const t = Math.min(1, Math.max(0, (topOverShare - ROD.seaRim.fromShare) / (ROD.seaRim.fullShare - ROD.seaRim.fromShare))), share = Math.pow(t, ROD.seaRim.power);
  return 1 + (1 / ROD.seaRim.low - 1) * share;
}

/**
 * How wide a pillar's crown is where the sea cuts it, in metres as staged (row 629): nothing while its top is under the
 * water, its whole width once its rounding stands clear of it (`ROD.roundValue`: the rounding as a share of the radius).
 */
export function seaChordM(rod: Pick<WorldObject, 'box' | 'at' | 'values'>): number {
  const radius = (rod.box[0] * rod.at.scale[0]) / 2, round = radius * Number(rod.values[ROD.roundValue] ?? 0);
  const over = rod.at.position[1] + (rod.box[1] * rod.at.scale[1]) / 2 - ROD.inSea.waterCut.levelM;
  if (over <= 0) return 0;
  if (over >= round) return 2 * radius;
  return 2 * (radius - round + Math.sqrt(round * round - (round - over) * (round - over)));
}

/**
 * How wide a pillar stands among the frame's others, as times of its staged width (`ROD.apart`, row 629): 1 until its
 * crown and a neighbour's would in fact meet at the water line, less from there, so that the two crowns' widths at the
 * water take no more than `ofPitch` of the way between them. A low crown is cut small by the sea and keeps its round form.
 */
export function apartTimes(rod: Pick<WorldObject, 'box' | 'at' | 'values'>, all: readonly Pick<WorldObject, 'box' | 'at' | 'values'>[]): number {
  const own = seaChordM(rod);
  let times = 1;
  if (own > 0) for (const other of all) if (other !== rod) times = Math.min(times, (ROD.apart.ofPitch * Math.hypot(other.at.position[0] - rod.at.position[0], other.at.position[2] - rod.at.position[2])) / ((own + seaChordM(other)) / 2));
  return times;
}

/**
 * The frame with each pillar of `ROD.apart.part` as wide as its neighbours leave it (`apartTimes`): the frame itself where
 * none is narrowed (at rest on every size). The width is said by the pillar's own scale across and through, so every reader
 * of the pillar reads one width: its glass (the rod drawer below), its bubbles, its wisp and its foot's rings in the sea
 * (each reads the box times the scale, READ Dec 13, 2026: src/world/weather/parts.ts snowBox, src/world/vapour/sheet.ts,
 * src/world/water/feet.ts). Its height and its place are as staged.
 */
export function apartFrame<F extends { objects: readonly WorldObject[] }>(frame: F): F {
  const pillars = frame.objects.filter((object) => object.part === ROD.apart.part && typeof object.values[ROD.roundValue] === 'number');
  const times = new Map(pillars.map((rod) => [rod, apartTimes(rod, pillars)] as const));
  if (pillars.length < 2 || !pillars.some((rod) => times.get(rod)! < 1)) return frame;
  return { ...frame, objects: frame.objects.map((object) => { const t = times.get(object) ?? 1; return t < 1 ? { ...object, at: { ...object.at, scale: [object.at.scale[0] * t, object.at.scale[1], object.at.scale[2] * t] as WorldObject['at']['scale'] } } : object; }) };
}

/**
 * The Sun's arch's dress: the rod's, cut at the water it stands in, clear (never darker than what stands behind it) and with a body
 * (`ARCH.body`: without one a clear tube shows the sky unchanged between its two edges and reads as two thin lines).
 */
export function archDress(radiusM: number): GlassDressOptions {
  return { ...rodDress(radiusM), waterCut: ARCH.waterCut, clear: true, blur: ARCH.body.blur, rim: ARCH.body.rim, inner: { own: ARCH_LIGHTS.rgb } };
}

/** The arch's marks' own dress (row 490, `ARCH.marks`): over the rod's, cut at the water as the tube is, with no light in it and NOT held clear (the picture's marks are darker than their ground). */
export function archMarksDress(radiusM: number): GlassDressOptions {
  return { ...rodDress(radiusM), waterCut: ARCH.waterCut, ...ARCH.marks };
}

/**
 * How finely the rod is made on a format (fault 144): whole in every capture and at Desktop's `high` and `medium`;
 * fewer faces and points at Desktop's `low` and on iPad and iPhone at `high` and `medium`; fewest at their `low`.
 */
export function rodShape(format: { layout: string; tier: string }): RodShape {
  if (format.tier !== 'high' && format.tier !== 'medium' && format.tier !== 'low') return ROD;
  const small = format.layout === 'ipad' || format.layout === 'iphone', low = format.tier === 'low';
  if (small) return low ? ROD.less.fewest : ROD.less.fewer;
  return low ? ROD.less.fewer : ROD;
}

/** The key one made rod is kept under: its radius, its height, its marks, its tip and its top's rounding. */
export const rodKey = (object: Pick<WorldObject, 'box' | 'values'>): string => `${object.box[0]}|${object.box[1]}|${marksOf(object).join(',')}|${object.values[ROD.tipValue]}|${object.values[ROD.roundValue]}`;

/**
 * A staged box's body: the rod with its marks, or, where the stage hands a tip (`ROD.tipValue`: the top's radius as a share
 * of the foot's), a rod that narrows to it (a needle; 0: an arrow's head, a cone); where it hands a rounding (`ROD.roundValue`)
 * the rod's top is rounded by it (1: a pillar's dome). As wide and as tall as the box.
 */
export function rodBody(rod: Pick<WorldObject, 'box' | 'values'>, shape: RodShape): GlassMesh {
  const radiusM = rod.box[0] / 2, tip = rod.values[ROD.tipValue], round = rod.values[ROD.roundValue];
  return typeof tip === 'number' ? taperMesh(radiusM, rod.box[1], tip, shape.sides) : rodMesh(radiusM, rod.box[1], marksOf(rod), shape, typeof round === 'number' ? round : undefined);
}

/** The key one made rod at one shape is kept under. */
export const rodKept = (rod: Pick<WorldObject, 'box' | 'values'>, shape: RodShape): string => `${rodKey(rod)}/${shape.sides}.${shape.roundSteps}.${shape.collarSteps}`;

/** The Moon's star's dress (`STAR`): the pillars' with the star's own words over it, its forming told by the star's longest reach, and a light of its own at its heart. */
export function starDress(halfWideM: number): GlassDressOptions {
  return { ...rodDress(halfWideM * STAR.wide * STAR.deep), ...ROD.domed, ...STAR.dress, arrival: { radiusM: halfWideM * Math.max(STAR.up, STAR.down, 1) }, inner: { own: STAR.core.rgb } };
}

/** How bright a star's heart is at a place of the loop (0 to 1), times `STAR.core.amount`: each star brightens once a loop, at its own `phase` (kit/spec/MOTION.md 6.5). */
export const starCore = (loop: number, phase: number): number => STAR.core.amount * (1 + STAR.core.swell * Math.max(0, Math.cos(2 * Math.PI * (loop - phase))) ** STAR.core.sharp);

/** Every shape the door makes the rod at: each layout's at each level, one entry a shape; `only`: the layout in hand's alone. */
export function rodWarmed(only?: Layout): RodShape[] {
  const list: RodShape[] = [];
  for (const layout of only ? [only] : LAYOUTS) for (const tier of LEVELS) {
    const shape = rodShape({ layout, tier });
    if (!list.includes(shape)) list.push(shape);
  }
  return list;
}

/**
 * The drawer of every body of the stage that is a rod: the Storm page's rod, and (the lead's ruling of Dec 7, 2026, 10:36 AM
 * MT) This Week's pillars, Pressure's needle and Wind's arrow, each object its own body by `rodBody`. `part`: with none,
 * this drawer's door makes the Storm page's rod from the config alone; with a part's name, the door makes the rods of that
 * part the frame it is named with holds (the others' bodies are told by their staged objects).
 */
export function createRodDrawer(context: PartContext, part: string | null = null): PartDrawer {
  const kept = new Map<string, { dress: GlassDress; triangles: number }>();
  const model = new Matrix4(), turn = new Matrix4(), euler = new Euler();
  let last = { rods: 0, triangles: 0, draws: 0 };
  /** One rod's dressed mesh at a shape, made once and kept under its key. */
  // The Moon's stars (`STAR.part`): the staged box's body is a star as wide as the box, one mesh a width whatever the level.
  const star = part === STAR.part;
  const keyOf = (rod: Pick<WorldObject, 'box' | 'values'>, shape: RodShape): string => (star ? `${rod.box[0]}` : rodKept(rod, shape));
  const made = (rod: Pick<WorldObject, 'box' | 'values'>, shape: RodShape) => {
    const key = keyOf(rod, shape);
    let one = kept.get(key);
    if (!one) {
      const mesh = star ? starBody(rod.box[0] / 2) : rodBody(rod, shape);
      // A rod with a domed top is a pillar: the rod's dress with the pillar's words over it (`domedDress`), cut at the water it rises out of.
      // THE STORM'S OWN ROD'S LIGHT (a line of the small things' builder, Dec 12, 2026; ../small/rodlight.ts, settings ROD_LIGHT; MOTION 8.3, Ambient): the rod with no
      // part named carries a light of its own inside, given anew each draw: a point that climbs its marks once a loop, and its top mark lit.
      one = { dress: dressGlass(context.renderer, mesh, star ? starDress(rod.box[0] / 2) : { ...rodDress(rod.box[0] / 2), ...(typeof rod.values[ROD.roundValue] === 'number' ? domedDress() : {}), ...(part === null ? { inner: { own: ROD_LIGHT.rgb } } : part === NEEDLE_TIP.part ? { inner: { own: NEEDLE_TIP.rgb } } : {}) }), triangles: triangles(mesh) };
      kept.set(key, one);
    }
    return one;
  };
  return {
    passes: GLASS_PASSES,
    // THE DOOR BEHIND THE PRELOADER (kit/FAULTS.md 149; D312; kit/03-METHOD.md part 16, line 303: slices of at most 50 ms).
    // ONE call makes ONE mesh: the rod with no marks (no value has come yet) at the next shape a layout and a level can ask
    // that is not made yet (the layout in hand's, where the world hands it), from the config alone; it answers true, "more",
    // while one is left. As the tower's: the mesh and its dress are made here, and when no mesh is left a call is handed on
    // to the dress's own door (./tower.ts says how), the shapes' dresses in order.
    // A NAMED PART'S DOOR (the lead's order of Dec 8, 2026, 2:10 AM MT; MEASURED by the world on live This Week: the pillars'
    // 56 buffers and their program were made in a shown frame): it is met by name with the frame that will be drawn
    // (`World.warmPart`) and makes that frame's own rods of the part the same way, behind the cover alone (`step`); with no
    // frame named it has nothing to make.
    // THE STORM'S OWN ROD WITH ITS MARKS (FRAME's count D559, Dec 11, 2026: the rod's buffers were made in a frame of the move to
    // Storm): the door with no part named makes, after the config's bare rod, the rods of `ROD.own` the frame it is handed holds,
    // behind the cover alone as the named door does. The runtime hands it the Storm's frame at rest (src/scenes/warm.ts).
    warmBuffers(_renderer?: unknown, layout?: Layout, frame?: { objects: readonly WorldObject[] }, step?: WarmStep): boolean {
      const rods: readonly Pick<WorldObject, 'box' | 'values'>[] = step === 'fill' && part !== null ? [] : [...(part === null ? [{ box: stormRodBox(context.config), values: {} }] : []), ...(step === 'fill' ? [] : (frame?.objects ?? []).filter((object) => object.part === (part ?? ROD.own)))];
      const shapes = rodWarmed(layout);
      // A call that made a mesh is spent: the dresses wait for the next.
      for (const rod of rods) for (const shape of shapes) if (!kept.has(keyOf(rod, shape))) { made(rod, shape); return true; }
      for (const rod of rods) for (const shape of shapes) if (kept.get(keyOf(rod, shape))!.dress.warmBuffers()) return true;
      return false;
    },
    draw(pass: PartPass) {
      if (pass.name === GLASS_PASSES[0]) last = { rods: pass.objects.length, triangles: 0, draws: 0 };
      const shape = rodShape(pass.frame.format);
      // Out of the sea's image at the levels the tower's row says (fault 144, item 1; TOWER.less): the meshes are still made.
      const shown = pass.name !== 'mirror' || towerLess(pass.frame.format).mirror;
      for (const rod of pass.objects) {
        // A rod met for the first time (its marks are the storm's own top, told by a value) is made at every level at once,
        // so a change of level makes no mesh in its frame (kit/FAULTS.md 149). A capture has one level and makes its own alone.
        // AND SENT: each level's mesh goes once through its dress's own door in that frame, so its buffers stand on the card
        // before the step (MEASURED Dec 7, 2026, 9:54 PM MT, with the door met: the step to low still made the rod's four).
        if (!kept.has(keyOf(rod, shape)) && (LEVELS as readonly string[]).includes(pass.frame.format.tier)) for (const tier of LEVELS) made(rod, rodShape({ layout: pass.frame.format.layout, tier })).dress.warmBuffers();
        const one = made(rod, shape);
        // LAB ONLY (the lead's D1797, row 594): a pillar the motion says is not seen (its crown still a speck at the sea, src/motion/settings.ts `CROWN_SEEN_OF_PLATE`) is not drawn at all.
        if (!star && typeof rod.values[ROD.roundValue] === 'number' && rod.arrival && rod.arrival.opacity <= 0) continue;
        const [x, y, z] = rod.at.position, [rx, ry, rz] = rod.at.rotation;
        // THE MOON'S STARS RIDE THE BALL'S HOVER (a line of the small things' builder, Dec 12, 2026; ../small/moonstars.ts, settings MOON_TWINKLE; MOTION 6.5): the family's own
        // lift of the ball they stand in, at the ball's width, so star and ball rise and sink as one.
        const ball = star ? pass.frame.objects.find((object) => object.part === MOON_TWINKLE.ball) : undefined;
        const lift = ball ? hoverLift(0, pass.frame.motionBars / MOTION.loopBars, ball.box[0] * ball.at.scale[0], false, pass.frame.reducedMotion) : 0;
        // AND SHIFT AGAINST EACH OTHER AS THE BALL TURNS (the same builder, the same day; settings MOON_SHIFT): each slides across by its own depth in the ball.
        const slide = ball ? starShift(Number(rod.values.index ?? 0), Number(rod.values.of ?? 1), pass.frame.motionBars / MOTION.loopBars, ball.box[0] * ball.at.scale[0], pass.frame.reducedMotion) : 0;
        model.makeTranslation(x + slide, y + lift, z).multiply(turn.makeRotationFromEuler(euler.set(rx * RAD, ry * RAD, rz * RAD, 'XYZ')));
        // A pillar in a close row is narrower across and through, as tall as staged (`apartFrame`: its scale says it; 1 and nothing done where the row is open).
        if (!star && typeof rod.values[ROD.roundValue] === 'number' && (rod.at.scale[0] !== 1 || rod.at.scale[2] !== 1)) model.multiply(turn.makeScale(rod.at.scale[0], 1, rod.at.scale[2]));
        laidOnGround(model.elements, rod); // on a carried slab the rod is laid as its slab is (./ride.ts)
        // The rod's forming in a move, told anew for each draw: its own arrival, or whole.
        const arrival = rod.arrival;
        one.dress.arrival(arrival ? arrival.glass : 1, arrival ? arrival.vapour : 1, arrival ? arrival.opacity : 1);
        // A star's heart: its own light, brighter at the star's own turn of the loop (the stage hands each its `phase`).
        // AND TWINKLE, one at a time (the same line): the heart brighter and a soft light of the star's own round it, on the twinkle's beat.
        if (star) {
          const level = starTwinkle(pass.frame.motionBars, Number(rod.values.index ?? 0), Number(rod.values.of ?? 1), pass.frame.reducedMotion);
          one.dress.inner([{ at: [0, 0, 0], radiusM: rod.box[0] * STAR.core.radius, amount: starCore(pass.frame.motionBars / MOTION.loopBars, Number(rod.values.phase ?? 0)) * (1 + (MOON_TWINKLE.core - 1) * level) }, ...twinkleFlare(rod.box[0], level)]);
        }
        if (part === null) one.dress.inner(rodLights(rod.box, marksOf(rod), pass.frame.motionBars / MOTION.loopBars, pass.shared.light?.sunAltitudeDeg));
        // THE NEEDLE'S TIP WITH REDUCED MOTION (a line of the small things' builder, Dec 12, 2026; ../small/rodlight.ts, settings NEEDLE_TIP; MOTION 6.3, Reduced motion): its tip glows once a loop.
        else if (part === NEEDLE_TIP.part) one.dress.inner(needleTipLights(rod.box, pass.frame.motionBars / MOTION.loopBars, pass.frame.reducedMotion, pass.shared.light?.sunAltitudeDeg, arrival ? arrival.opacity : 1)); // and goes with its needle in a fade (the same builder, the same day)
        // A pillar's lit rim comes with its crown out of the sea (`ROD.seaRim`, row 565): by the share of its own height that stands over the water, which is one number for all seven at a frame (the motion's UNDER_SEA_SHARE: each starts that share of its height under and rises its height and that much more).
        if (!star && typeof rod.values[ROD.roundValue] === 'number') {
          const over = (y + rod.box[1] / 2 - ROD.inSea.waterCut.levelM) / rod.box[1];
          one.dress.rimTimes(seaRimTimes(over));
          one.dress.sheenTimes(seaSheenTimes(over));
        }
        if (shown && one.dress.draw(pass, model)) last.draws += 1;
        if (pass.name === GLASS_PASSES[0]) last.triangles += one.triangles;
      }
    },
    info: () => ({ stage: 'rod', ...last }),
    dispose() { for (const one of kept.values()) one.dress.dispose(); kept.clear(); },
  };
}

/** The height of the ribbon's line at a place east (the body's pieces, west to east): straight between the two pieces' middles it lies between, level past the ends. */
export function ribbonHeightAt(pieces: readonly WorldObject[], x: number): number {
  let at = 0;
  while (at < pieces.length - 2 && x > pieces[at + 1].at.position[0]) at += 1;
  const a = pieces[at].at.position, b = pieces[Math.min(pieces.length - 1, at + 1)].at.position;
  return b[0] > a[0] ? a[1] + (b[1] - a[1]) * Math.min(1, Math.max(0, (x - a[0]) / (b[0] - a[0]))) : a[1];
}

/**
 * The ribbon's gold (settings: RIBBON.glow): bands of light inside the tube, end to end along its line from where the sunrise
 * falls (`sunrise`, the stage's object) to the tube's east end, in the body's own space (about the middle piece, as `ribbonBody`
 * is). None when the stage hands no sunrise, or holds it at the run's end because it is later than the run.
 */
export function ribbonGlow(pieces: readonly WorldObject[], sunrise: WorldObject | undefined, loop: number): GlassInnerLight[] {
  if (!pieces.length || !sunrise || sunrise.values.held === true) return [];
  const G = RIBBON.glow, middle = pieces[pieces.length >> 1].at.position, last = pieces[pieces.length - 1].at.position;
  const from = sunrise.at.position[0], to = last[0];
  if (!(to > from)) return [];
  const heightAt = (x: number): number => ribbonHeightAt(pieces, x);
  const swell = 1 + G.swell * Math.sin(2 * Math.PI * loop), radiusM = (pieces[0].box[1] / 2) * G.radius;
  return Array.from({ length: G.bands }, (_, band) => {
    const west = from + ((to - from) * band) / G.bands, east = from + ((to - from) * (band + 1)) / G.bands;
    const [wy, ey] = [heightAt(west), heightAt(east)];
    return { at: [(west + east) / 2 - middle[0], (wy + ey) / 2 - middle[1], 0], along: [(east - west) / 2, (ey - wy) / 2, 0], radiusM, amount: G.amount * swell * (G.least + ((1 - G.least) * (band + 1)) / G.bands) };
  });
}

/**
 * Where the ribbon's bead stands east, metres, at `loop` (0 to 1) of the loop (settings: RIBBON.bead; MOTION 7.3, Tests: "The bead
 * passes sculpture number i of n at loop position i ÷ n"): under hour i at i ÷ n, evenly between two hours; in the last n-th of the
 * loop it runs on from the last hour to the tube's east end (`east`) and comes in at the west end (`west`) to stand under the first
 * hour as the loop closes (the tube is cut by both side edges, so both ends are out of the frame). `hours`: the hours' places east,
 * west to east. Null with no hour.
 */
export function ribbonBeadAt(hours: readonly number[], west: number, east: number, loop: number): number | null {
  const n = hours.length;
  if (!n) return null;
  const along = (loop - Math.floor(loop)) * n, i = Math.min(n - 1, Math.floor(along)), t = along - i;
  if (i < n - 1) return hours[i] + (hours[i + 1] - hours[i]) * t;
  return t < 0.5 ? hours[n - 1] + (east - hours[n - 1]) * (t * 2) : west + (hours[0] - west) * (t * 2 - 1);
}

/**
 * The ribbon's bead (settings: RIBBON.bead; MOTION 7.3, Leading: "A soft bead of light travels inside the tube from the left end to
 * the right end, the way the night runs, once per loop"): ONE light inside the tube's own glass, on its line, where `ribbonBeadAt`
 * puts it, in the body's own space as the gold is. `hours`: the frame's hour sculptures. With the reduced-motion word it is a glow
 * resting at the hour now (the first hour), swelling once per loop (MOTION 7.3, Reduced motion). None with no hour.
 */
export function ribbonBead(pieces: readonly WorldObject[], hours: readonly WorldObject[], loop: number, reduced = false): GlassInnerLight[] {
  if (!pieces.length || !hours.length) return [];
  const B = RIBBON.bead, middle = pieces[pieces.length >> 1].at.position, tubeM = pieces[0].box[1] / 2;
  const places = [...hours].sort((a, b) => Number(a.values.index ?? 0) - Number(b.values.index ?? 0)).map((hour) => hour.at.position[0]);
  const x = reduced ? places[0] : ribbonBeadAt(places, pieces[0].at.position[0], pieces[pieces.length - 1].at.position[0], loop);
  if (x === null) return [];
  const longM = tubeM * B.long, [wy, ey] = [ribbonHeightAt(pieces, x - longM), ribbonHeightAt(pieces, x + longM)];
  const amount = B.amount * (reduced ? B.reduced.rest + B.reduced.swell * (0.5 - 0.5 * Math.cos(2 * Math.PI * loop)) : 1);
  return [{ at: [x - middle[0], (wy + ey) / 2 - middle[1], 0], along: [longM, (ey - wy) / 2, 0], radiusM: tubeM * B.radius, amount }];
}

/**
 * The ribbon's own lights against the hour (the small things' reader, ../small/ownlight.ts, `ownShareOf`, by import): the gold and the
 * bead have a colour of their own, fit at the showcase's dusk, and the picture's exposure rises as the sun sinks, so at night they
 * glared as a bright bar (SEEN Dec 12, 2026, Tonight under kind=clear_night). Each light's amount is held to what it is on the
 * screen at the fit's sun height: under it, it falls as the exposure rises; at and over it, the lights are handed as they are.
 */
export function ribbonLightsAt(lights: GlassInnerLight[], sunDeg: unknown): GlassInnerLight[] {
  const share = ownShareOf(sunDeg);
  return share === 1 ? lights : lights.map((light) => ({ ...light, amount: light.amount * share }));
}

/**
 * The drawer of a part that is ONE mesh for the page and so ONE draw a pass: the instrument ring's marks on Wind and on
 * Pressure (`marksMesh` of their staged boxes, dressed as the rod is), and the instrument ring itself (`body` and `dress`
 * handed by its registration below). It stands at the middle object's place, aside of it to the east by that object's value
 * `asideM` where the stage hands one (the ring's: src/scenes/instruments.ts, `ringAsideM`; the marks hand none).
 * THE PAGE'S ONE BODY: it is made of the objects first met and kept for the page, the same at every level, on every layout and
 * on both screens (the stage stages one set under one set of names, src/scenes/instruments.ts, `ringMarks`; tests/stage-rods.test.ts
 * holds the sets equal; the ring's box is one row of the config). The whole forms as one body about that place, by the middle
 * object's arrival.
 */
export function createMarksDrawer(context: PartContext, body: (marks: readonly WorldObject[]) => GlassMesh = marksMesh, dress = (marks: readonly WorldObject[]): GlassDressOptions => rodDress(marks[0].box[0] / 2), lights?: (pass: PartPass) => GlassInnerLight[], turned = false): PartDrawer {
  // `turned`: the body is turned by the middle object's own rotation (Wind's figure: the wind's bearing and the ring's turn); the others stand as made.
  const model = new Matrix4(), turn = new Matrix4(), euler = new Euler();
  let one: { dress: GlassDress; triangles: number } | null = null;
  let last = { rods: 0, triangles: 0, draws: 0 };
  return {
    passes: GLASS_PASSES,
    draw(pass: PartPass) {
      const marks = pass.objects, first = pass.name === GLASS_PASSES[0];
      if (first) last = { rods: marks.length, triangles: 0, draws: 0 };
      if (!marks.length) return;
      if (!one) {
        const mesh = body(marks);
        // The reach of the whole about its origin: the forming's core and outline are told by it.
        let radiusM = 0;
        for (let v = 0; v < mesh.positions.length; v += 3) radiusM = Math.max(radiusM, Math.hypot(mesh.positions[v], mesh.positions[v + 1]));
        one = { dress: dressGlass(context.renderer, mesh, { ...dress(marks), arrival: { radiusM } }), triangles: triangles(mesh) };
      }
      const middle = marks[marks.length >> 1], arrival = middle.arrival;
      one.dress.arrival(arrival ? arrival.glass : 1, arrival ? arrival.vapour : 1, arrival ? arrival.opacity : 1);
      // The body's own lights where the part has them (the ribbon's gold), told anew for each draw.
      if (lights) one.dress.inner(lights(pass));
      model.makeTranslation(middle.at.position[0] + Number(middle.values.asideM ?? 0), middle.at.position[1], middle.at.position[2]);
      if (turned) model.multiply(turn.makeRotationFromEuler(euler.set(middle.at.rotation[0] * RAD, middle.at.rotation[1] * RAD, middle.at.rotation[2] * RAD, 'XYZ')));
      if ((pass.name !== 'mirror' || towerLess(pass.frame.format).mirror) && one.dress.draw(pass, model)) last.draws += 1;
      if (first) last.triangles = one.triangles;
    },
    info: () => ({ stage: 'marks', ...last }),
    dispose() { one?.dress.dispose(); one = null; },
  };
}

/** Two drawers of one part as one (LAB, cell humidity: the drop's water and the air over it): in each pass the first draws, then the second. */
export function both(first: PartDrawer, second: PartDrawer): PartDrawer {
  return { passes: first.passes, draw(pass: PartPass) { first.draw(pass); second.draw(pass); }, info: () => ({ first: first.info?.(), second: second.info?.() }), dispose() { first.dispose?.(); second.dispose?.(); } };
}

/**
 * The stage's built bodies, registered in the order they are drawn in (the lead's word of Dec 6, 2026, 3:29 PM MT: one
 * line in src/world/index.ts, `registerStageParts(registerPart);`).
 */
export function registerStageParts(register: (part: string, make: (context: PartContext) => PartDrawer) => void): void {
  register('storm-sculpture', createTowerDrawer);
  register(ROD.own, createRodDrawer);
  // The instrument ring (Wind's and Pressure's), the page's one body as the marks are: ./geometry.ts, `ringBody`, in the pillars' dress.
  register('instrument-ring', (context) => createMarksDrawer(context, (rings) => ringBody(rings[0].box), (rings) => ({ ...rodDress((rings[0].box[1] * RING.tubeShare) / 2), ...ROD.domed })));
  // Pressure's hub, the page's one body as the ring is: ./hub.ts, `hubBody`, in the ring's dress.
  // THE RINGS OF LIGHT ON ITS RIBS (a line of the small things' builder, Dec 12, 2026; ../small/hublights.ts, settings HUB_RINGS; MOTION 6.3, Supporting): a ring of
  // light of the hub's own travels outward when the pressure rises, inward when it falls, and stands and swells when it is steady (the stage's value `trend`).
  register(HUB_RINGS.part, (context) => createMarksDrawer(context, (hubs) => hubBody(hubs[0].box), (hubs) => ({ ...rodDress(hubs[0].box[2] / 2), ...ROD.domed, inner: { own: HUB_RINGS.rgb } }),
    (pass) => { const hub = pass.objects[pass.objects.length >> 1]; return hubLights(hub.box, hub.values.trend, pass.frame.motionBars / MOTION.loopBars, pass.frame.reducedMotion, pass.shared.light?.sunAltitudeDeg); }));
  // Wind's figure, the page's one body, turned by its staged rotation: ./streams.ts, `streamsBody` (the box's second number is the ring's height)
  // THE STREAMS' LIGHT (a line of the small things' builder, Dec 12, 2026; ../small/windstream.ts, settings WIND_STREAM; MOTION 6.1, Leading): lights of the figure's
  // own run each stream from tail to curl, a whole number of passes a loop by the wind's speed (the stage's value `mph`).
  register('wind-figure', (context) => createMarksDrawer(context, (figures) => streamsBody(figures[0].box[1]), (figures) => ({ ...rodDress((figures[0].box[1] / 2) * STREAMS.thick), ...ROD.domed, inner: { own: WIND_STREAM.rgb } }),
    (pass) => { const figure = pass.objects[pass.objects.length >> 1]; return streamLights(figure.box[1], figure.values.mph, pass.frame.motionBars / MOTION.loopBars, pass.frame.reducedMotion, pass.shared.light?.sunAltitudeDeg, figure.values.gustPush); }, true));
  // THE POINTS OF LIGHT ROUND THE MARKS (a line of the small things' builder, Dec 12, 2026; ../small/ticklights.ts, settings TICK_LIGHTS; MOTION 6.1 and 6.3, Ambient):
  // lights of the marks' own slide from mark to mark, once round the ring a loop.
  for (const part of ROD.parts) register(part, part === TICK_LIGHTS.part ? (context) => createMarksDrawer(context, marksMesh, (marks) => ({ ...rodDress(marks[0].box[0] / 2), inner: { own: TICK_LIGHTS.rgb } }), (pass) => tickLights(pass.objects, pass.frame.motionBars / MOTION.loopBars, pass.shared.light?.sunAltitudeDeg)) : (context) => createRodDrawer(context, part));
  // Tonight's ribbon: the page's one body as the marks are, ./geometry.ts, `ribbonBody`, in the rod's dress with lights of its own
  // inside: the gold from the sunrise on (`ribbonGlow`) and the travelling bead (`ribbonBead`), both held against the hour (`ribbonLightsAt`). The part `sunrise-glow` is that gold: its object says where the sunrise
  // falls and it has no body, so its drawer draws nothing.
  register(RIBBON.part, (context) => createMarksDrawer(context, ribbonBody, (pieces) => ({ ...rodDress(pieces[0].box[1] / 2), inner: { own: RIBBON.glow.rgb } }), (pass) => ribbonLightsAt([...ribbonGlow(pass.objects, pass.frame.objects.find((object) => object.part === RIBBON.glow.part), pass.frame.motionBars / MOTION.loopBars), ...ribbonBead(pass.objects, pass.frame.objects.filter((object) => object.part === RIBBON.bead.hours), pass.frame.motionBars / MOTION.loopBars, pass.frame.reducedMotion)], pass.shared.light?.sunAltitudeDeg)));
  register(RIBBON.glow.part, () => ({ passes: [], draw() {}, info: () => ({ stage: 'glow', in: RIBBON.part }), dispose() {} }));
  // The Sun's arch (LAB, cell arch): the same one body, cut at the water it stands in.
  // THE POINTS OF LIGHT ALONG ITS MARKS (a line of the small things' builder, Dec 12, 2026; ../small/archlights.ts, settings ARCH_LIGHTS; MOTION 6.4, Ambient): lights of
  // the arch's own run from the mark nearest the sun to each foot, once a loop.
  // Row 490 (the lead's D793 and D892): the marks are a second draw with a dress of their own (`ARCH.marks`), no lights in them; the tube's draw is as it was, less the marks.
  register(ARCH.part, (context) => { const isMark = (one: WorldObject): boolean => typeof one.values[ARCH.tickValue] === 'number'; const marks = createMarksDrawer(context, (all) => archBody(all, 'marks'), (all) => archMarksDress((all.find(isMark) ?? all[0]).box[0] / 2)); return both(createMarksDrawer(context, (all) => archBody(all, 'tube'), (pieces) => archDress(pieces[0].box[1] / 2),
    // The bearing: the small things' builder, Dec 12, 2026 (the night's glow at the nearer foot). AND OFF WITH NO SUNRISE AND NO SUNSET IN REACH (the same builder, the same day; the lead's ruling of 5:28 PM MT; `archLit`).
    (pass) => { const sun = pass.frame.objects.find((object) => object.part === ARCH_LIGHTS.sun); return archInner(pass.objects, sun?.at.position, pass.frame.motionBars / MOTION.loopBars, pass.frame.reducedMotion, pass.shared.light?.sunAltitudeDeg, pass.shared.light?.sunAzimuthDeg, archLit(sun)); }), { ...marks, draw(pass: PartPass) { if (pass.objects.some(isMark)) marks.draw(pass); } }); });
  // The Sun on the arch has NO door here (the lead's order of Dec 11, 2026, 3:03 PM MT, (b)): the family's one built sun with its rays draws the row
  // `arch-sun` at the stage's box (src/world/family/index.ts and settings.ts, `ARCH_SUN`); the stage's first ball without rays is gone with its settings.
  // LAB (cell clear, turn 1): the arch above carries `clear` (the glass's lab switch: never darker than what stands straight behind).
  // Humidity's drop has NO door here (the lead's ruling D517 (a), Dec 11, 2026, 2:26 PM MT: two seats made the part, the first to land stands, and that
  // is the world's body, src/world/glass/drop.ts). The stage's lab drop (./geometry.ts, `dropAir`, `dropWater`, `dropTrim`; ./settings.ts, `DROP`: the
  // shell, the water inside it to the humidity's level, the bead and the gauge marks) stays written for the quality round, when its water and marks go over that body.
  // The Moon's glass stars, after the family's ball they stand in (the world's parts are registered before the stage's).
  register(STAR.part, (context) => createRodDrawer(context, STAR.part));
}
