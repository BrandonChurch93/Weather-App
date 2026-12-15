// The weather's built parts, registered with the world (src/world/index.ts, the seam the lead granted Dec 6, 2026,
// 3:29 PM MT). The snow: the part of this name of the kinds that carry it (the falling snow, and the blizzard's driving snow by
// the object's own wind), drawn as small glass bodies through the glass's own dress (src/world/glass/dress.ts), so
// it reads the same picture behind, the same panorama and the same light() as every other glass. No lamp; no colour
// of its own but the falling flake's body (SNOW.glass.frost.tint, the lead's ruling of Dec 8, 2026, 9:42 PM MT).
// The ice's fall (`ice-fall`): the drips, the pellets and the beads on the plate of ice, small round bodies through the same dress.
// Smoke's embers (`smoke-embers`): crumbs of the smoke sun's own coal, small balls through the family's dress of that sun.
import { BufferAttribute, Camera, InstancedBufferAttribute, InstancedBufferGeometry, Matrix4, Mesh, Scene, ShaderMaterial, Vector3, Vector4 } from 'three';
import type { WorldFrame, WorldObject } from '../../core/frame';
import { dressGlass, GLASS_PASSES, glassOfFrame, type GlassDress } from '../glass/dress';
import type { PartContext, PartDrawer, PartFactory, PartPass } from '../index';
import { bySun, fireShare, kindSunDress } from '../family';
import { kindSunBody } from '../family/settings';
import { lightOf } from '../light/frame';
import { exposureOf } from '../sky/air';
import { MOTION } from '../shared/motion';
import { shadeStandsAt } from '../shared/shade';
import { ICE_PLATE } from '../water/ice';
import { glassHere } from '../water/stand';
import { num, poolK, rainBirths, rateK } from './births';
import { flakesMesh } from './flake';
import { beadAt, buildIceBeads, buildIceFall, iceAt, iceBoxedSize, iceGoing, iceLeft, iceOpenSize, type IceBody, type IceBox, type IcePlate, type IceSlot } from './ice';
import { BUBBLES, EMBERS, ICE, RAIN, SNOW, SPRAY } from './settings';
import { BUBBLE_FRAG, BUBBLE_VERT } from './shaders';
import { slotInUse, slotsAlone, type SlotAlone } from './slots';
import { buildFlakes, flakeAt, mix, smooth, snowAir, snowCount, snowWind, type Flake, type SnowBox } from './snow';

const middle = (range: readonly [number, number]): number => (range[0] + range[1]) / 2;

/** The box a snow object gives: its middle across and in depth, its width and depth, its top over the resting water. */
export function snowBox(object: WorldObject): SnowBox {
  const [x, y, z] = object.at.position, [w, h, d] = object.box, [sx, sy, sz] = object.at.scale;
  return { x, z, w: w * sx, d: d * sz, top: y + (h * sy) / 2, h: h * sy };
}

/**
 * How far a fall is carried into its box under a cloud, 0 to 1, as the rain reads it (the stage's word RAIN.box.share;
 * a gap said with no share is the box whole): 0 the open fall, 1 the fall in the box, between a move of the two.
 */
export function boxShare(object: WorldObject): number {
  const said = object.values[RAIN.box.share];
  return typeof said === 'number' ? Math.min(Math.max(said, 0), 1) : (num(object.values[RAIN.box.states]) ?? 0) > 0 ? 1 : 0;
}

/** The box a plain snow falls in when it is carried under a cloud: from its top to its own foot (in the fold the gap is the box's own height). */
export function snowInBox(object: WorldObject): SnowBox {
  const box = snowBox(object);
  return { ...box, floor: Math.max(box.top - (box.h ?? box.top), 0) };
}

/**
 * The flake's frost by night (SNOW.glass.frost.night). The picture's exposure rises as the sun sinks, and the night's
 * light is less blue than the light the flake's colour was fit in, so a flake stood as bright by night as at its own
 * hour and yellow. Under the fit's sun height its light falls as the exposure rises (`bright`, a share of the fit's),
 * and its body keeps more of the light's own colour (`tint`); at the fit's height and over, both as fit, to the bit.
 */
export function flakeNight(sunDeg: number): { bright: number; tint: readonly [number, number, number] } {
  const frost = SNOW.glass.frost, share = Math.min(1, exposureOf(frost.night.fitSunDeg) / exposureOf(sunDeg));
  return { bright: frost.bright * share ** frost.night.fall, tint: [0, 1, 2].map((i) => frost.tint[i]! * share + frost.night.white * (1 - share)) as unknown as readonly [number, number, number] };
}

/**
 * Whether a driven fleck stands nearer the eye than its own object's box (the eye looks down the z axis): such a fleck
 * is drawn after the glass (SNOW.driving.nearPass), never before it. The stage may stand the snow's box behind the
 * sculpture, and the snow is then drawn before the sculpture; a fleck in front of it would write its depth over its
 * whole outline, also where its cover is nothing, and cut a hole of its own shape in the glass drawn after (fault 156).
 */
export function fleckNear(z: number, box: SnowBox): boolean { return z > box.z + box.d / 2; }

/** The flecks of the driving snow a layout keeps in the air at a level (SNOW.driving.count, levelCount; capture's `final` is `high`). */
export function drivingCount(layout: keyof typeof SNOW.driving.count, tier: 'final' | keyof typeof SNOW.driving.levelCount.desktop): number {
  return Math.round(SNOW.driving.count[layout] * SNOW.driving.levelCount[layout][tier === 'final' ? 'high' : tier]);
}

/**
 * What a level eye sees of a frame, as tangents (./snow.ts, SnowAir.view): half the frame across (its wider side of
 * the axis), the frame's top over the horizon, and the view's turn. None where the eye is not level (the Map).
 */
export function snowView(frame: WorldFrame): readonly [number, number, number] | undefined {
  const { camera, format } = frame;
  if (camera.pitchDeg !== 0 || camera.horizonY === null) return undefined;
  return [Math.max(camera.axisX, format.width - camera.axisX) / camera.focalPx, camera.horizonY / camera.focalPx, Math.tan((camera.yawDeg * Math.PI) / 180)];
}

/**
 * Which flakes of the list a frame shows (MOTION 3.9, Data and Reduced motion; 9.1, 9.2 by the rain's own reader of
 * the births, ./births.ts): the count by the snow's word, halved under reduced motion, times the object's `born`.
 */
export function flakesShown(flakes: readonly Flake[], object: WorldObject, driving: boolean, reduced: boolean, loopS: number, flecks: number = drivingCount('desktop', 'high'), times = 1): { list: Flake[]; stoppedS: number; startedS: number } {
  const births = rainBirths(object, { loopSeconds: loopS }), k = Math.min(births.countK, 1) * (reduced ? SNOW.reduced.countK : 1) * times;
  const word = typeof object.values.snowWord === 'string' ? object.values.snowWord : null;
  const large = flakes.filter((flake) => flake.large), small = flakes.filter((flake) => !flake.large);
  const list = driving
    ? [...small, ...large].slice(0, Math.round(flecks * k))
    : [...large.slice(0, Math.round(snowCount(word) * k)), ...small.slice(0, Math.round(snowCount(word) * SNOW.smallPer * k))];
  return { list, stoppedS: births.stoppedS, startedS: births.startedS };
}

/**
 * How much of its size a flake keeps where type stands (kit/spec/SCREENS.md 8, "Legibility over any sky"; the lead's rulings of
 * Dec 8, 2026, 8:05 and 9:56 AM MT): 1 whole, 0 not drawn. The frame's soft shade blocks say where type stands, read through
 * the one reader (`shadeStandsAt`, by import) with the flake's own reach on the frame for the fall (`SNOW.type.reach` of its sizes): within its reach of a block
 * it gives way, a reach away it is whole, so it is scaled whole and never cut at an edge and the fall leaves no box. A flake
 * whose reach is under `SNOW.type.px[0]` CSS px keeps whole (it lifts no letter's ground over its limit and the stream stays a stream),
 * from `SNOW.type.px[1]` it gives way whole, level at both ends between: the same two numbers on every layout. A level eye alone.
 * `lensM`: what its layer's lens adds to a driven fleck's size (SNOW.driving.layers.blurM): the fleck is drawn that much larger, so
 * it asks type clear by its size and its lens together (the lead's ruling D795 of Dec 12, 2026, 8:37 PM MT).
 */
export function flakeKeeps(frame: WorldFrame, eye: readonly [number, number, number], turn: number, now: { x: number; y: number; z: number; sizeM: number }, lensM = 0): number {
  const { camera, shade } = frame, deep = eye[2] - now.z, reachPx = (SNOW.type.reach * (now.sizeM + lensM) * camera.focalPx) / deep, by = smooth((reachPx - SNOW.type.px[0]) / (SNOW.type.px[1] - SNOW.type.px[0]));
  return shade && by > 0 ? 1 - by * shadeStandsAt({ ...shade, fallPx: reachPx }, camera.axisX + camera.focalPx * ((now.x - eye[0]) / deep - turn), camera.horizonY! - (camera.focalPx * (now.y - eye[1])) / deep) : 1;
}

/** A make of flake: the large flake, the small grain, or the driving snow's fleck of one layer (SNOW.driving.layers, by its number). */
type Make = 'large' | 'small' | number;
const makeSizeM = (make: Make): number => middle(make === 'large' ? SNOW.large.sizeM : make === 'small' ? SNOW.small.sizeM : SNOW.driving.sizeM);

/** The makes in the order they are drawn: the driving snow's layers far to near (a near fleck is laid over a far one and never cuts it), the falling snow's as they stand. */
const farFirst = (groups: Map<Make, Matrix4[]>): [Make, Matrix4[]][] => [...groups].sort(([a], [b]) => (typeof a === 'number' && typeof b === 'number' ? b - a : 0));

/** The snow's drawer. */
export function createSnowDrawer(context: PartContext): PartDrawer {
  const loopS = MOTION.loopBars * MOTION.beatsPerBar * context.config.motion.liveBeatSeconds;
  const flakes = buildFlakes(context.seed, loopS);
  const dresses = new Map<Make, { dress: GlassDress; triangles: number }>();
  const dressOf = (make: Make) => {
    let one = dresses.get(make);
    if (!one) {
      const glass = SNOW.glass, layers = SNOW.driving.layers, fleck = typeof make === 'number';
      const mesh = flakesMesh(makeSizeM(make), fleck ? 'fleck' : make, SNOW.perDraw, true);
      one = { dress: dressGlass(context.renderer, mesh, { body: 'solid', grade: 'light', piecesMost: SNOW.perDraw, floorM: glass.floorM, rim: fleck ? 0 : glass.rim, rimThin: fleck ? 0 : glass.rimThin, blur: glass.blur, edgeCoverPx: fleck ? 0 : make === 'small' ? glass.grainCoverPx : glass.edgeCoverPx, ...(fleck ? { arrival: { spread: layers.sharp[make]! } } : {}), glint: fleck ? { gain: 0, tight: glass.glint.tight } : { ...glass.glint }, reachM: glass.reachM, milk: { lobes: [[0, 0, 0, glass.frost.massM]], sigmaPerM: glass.frost.perM, tileM: 1, noise: 0, bright: fleck ? layers.bright : glass.frost.bright, cover: glass.frost.cover, sun: glass.frost.sun, fill: fleck ? layers.fill : glass.frost.fill, facet: fleck ? layers.facet : glass.frost.facet, ...(fleck ? {} : { tint: glass.frost.tint }) } }), triangles: mesh.indices.length / 3 / SNOW.perDraw };
      // A fleck is whole at its middle and nothing at its edge: the glass's forming, held at the share that ends at the outline.
      if (fleck) one.dress.arrival(layers.sharp[make]! / (1 + layers.sharp[make]!), 0, layers.opacity[make]!);
      dresses.set(make, one);
    }
    return one;
  };
  // The frame's flakes, placed once a frame (on its first pass) and drawn in each pass from the same places.
  // The flecks nearer the eye than their box are kept apart (fleckNear): they are drawn after the glass.
  const groups = new Map<Make, Matrix4[]>(), nearGroups = new Map<Make, Matrix4[]>();
  const none = new Matrix4().makeScale(0, 0, 0), model = new Matrix4(), turn = new Matrix4(), toEye = new Vector3(), path = new Vector3(), up = new Vector3();
  let placedFor: WorldFrame | null = null, last = { flakes: 0, shown: 0, draws: 0, driving: false };
  const place = (frame: WorldFrame, objects: readonly WorldObject[]): void => {
    for (const list of groups.values()) list.length = 0;
    for (const list of nearGroups.values()) list.length = 0;
    let shown = 0, asked = 0, driving = false, opened = 0;
    const loop = (((frame.motionBars / MOTION.loopBars) % 1) + 1) % 1, reduced = frame.reducedMotion === true;
    for (const object of objects) {
      const box = snowBox(object), gapBox = snowInBox(object);
      if (!(box.top > 0) || !(box.w > 0)) continue;
      const air = { ...snowAir(frame.air, frame.camera.headingDeg, num(object.values.windMph)), eye: frame.camera.position, view: snowView(frame), wind: snowWind(frame.events, { bars: frame.motionBars, loopSeconds: loopS, beatsPerBar: MOTION.beatsPerBar, loopBars: MOTION.loopBars, reducedMotion: reduced }) };
      // A snow the stage stands in a box under a cloud (its share by the carry's word, RAIN.box.share): the box's own
      // fall by the snow's word, and through a move the open fall beside it, each by its share of the whole. The plain
      // snow in its box falls from the box's top to its foot (SNOW.gap), not to the water under the land.
      const boxed = boxShare(object), tier = frame.format.tier, set = SNOW.driving.boxed;
      driving = driving || air.driving;
      for (const inBox of boxed > 0 ? (boxed < 1 ? [false, true] : [true]) : [false]) {
        const { list, stoppedS, startedS } = flakesShown(flakes, object, air.driving && !inBox, reduced, loopS, drivingCount(frame.format.layout, tier), inBox && air.driving ? set.times[tier === 'final' ? 'high' : tier] : 1);
        asked += list.length;
        for (const flake of list) {
          // In its box under a cloud the fall is seen from far: a large flake there is smaller than the screen can show whole, and is left out.
          if (flake.large && !air.driving && inBox) continue;
          const now = flakeAt(flake, loop, loopS, inBox && !air.driving ? gapBox : box, air, MOTION.S, reduced, inBox);
          // Born while the births went on (MOTION 9.1, 9.2): a flake in the air finishes its fall, none is born after the stop or before the start.
          if (now.ageS < Math.min(stoppedS, loopS) || now.ageS > startedS || !(now.grown > 0)) continue;
          // Where type stands a flake gives way (flakeKeeps): the open fall before a level eye, not a box under a cloud on the Map.
          const keeps = air.view && !inBox ? flakeKeeps(frame, air.eye, air.view[2], now, air.driving ? SNOW.driving.layers.blurM[now.layer]! : 0) : 1;
          if (!(keeps > (air.driving ? SNOW.type.fleck : 0))) continue;
          const make: Make = air.driving ? now.layer : flake.large ? 'large' : 'small', scale = (now.sizeM / makeSizeM(make)) * now.grown * (inBox ? (air.driving ? set.size : SNOW.gap.size) * boxed : 1 - boxed) * keeps;
          // In its box a fleck stands under the cloud's glass and before it: all of them are drawn after the glass, as the near ones are.
          const of = air.driving && (inBox || fleckNear(now.z, box)) ? nearGroups : groups, list = of.get(make) ?? [];
          // THE TABLE OF DRAWS IS LAW (fault 163): a flake that would open a draw past the level's most is not drawn in this
          // frame. The film's frames (`final`) are not the page's: none is held back there.
          if (list.length % SNOW.perDraw === 0 && ++opened > SNOW.driving.drawsMost[tier]) continue;
          of.set(make, list);
          // A driven flake is the fleck the shutter leaves of it (MOTION 3.10): along its path its size and the named share of the way it goes in the shutter's time, across the named share of its size, and round both ways what its layer's lens adds.
          if (air.driving) {
            const blur = SNOW.driving.layers.blurM[now.layer]! / now.sizeM, across = scale * (SNOW.driving.wide + blur), along = scale * (1 + blur + (now.speedMS * MOTION.shutterS * SNOW.driving.layers.streak[now.layer]!) / now.sizeM);
            // Turned to the eye: its own z along the sight, its x along its path as the eye sees it.
            toEye.set(air.eye[0] - now.x, air.eye[1] - now.y, air.eye[2] - now.z).normalize();
            path.set(Math.cos(now.pathRad), Math.sin(now.pathRad), 0).addScaledVector(toEye, -(Math.cos(now.pathRad) * toEye.x + Math.sin(now.pathRad) * toEye.y)).normalize();
            up.crossVectors(toEye, path);
            list.push(new Matrix4().makeBasis(path.multiplyScalar(along), up.multiplyScalar(across), toEye.multiplyScalar(across)).setPosition(now.x, now.y, now.z));
          }
          else list.push(new Matrix4().makeTranslation(now.x, now.y, now.z).multiply(turn.makeRotationY(now.turn)).multiply(turn.makeRotationZ(now.roll + now.rock)).multiply(turn.makeScale(scale, scale, scale)));
          shown += 1;
        }
      }
    }
    last = { flakes: asked, shown, draws: 0, driving };
  };
  return {
    passes: [...GLASS_PASSES, SNOW.driving.nearPass],
    draw(pass: PartPass) {
      if (pass.objects.length === 0) return;
      if (placedFor !== pass.frame) { place(pass.frame, pass.objects); placedFor = pass.frame; }
      // The near flecks' pass is the glass's own pass drawn later: the same dress, the same material, over what the glass pass left.
      const near = pass.name === SNOW.driving.nearPass, as = near ? { name: SNOW.driving.passes[0]!, camera: pass.camera } : pass;
      let draws = 0;
      for (const [make, places] of farFirst(near ? nearGroups : groups)) {
        // A fleck is drawn in the glass's one pass (SNOW.driving.passes): a draw holds few of them, and the table of draws is law.
        if (places.length === 0 || (typeof make === 'number' && !SNOW.driving.passes.includes(as.name))) continue;
        const { dress } = dressOf(make);
        // The falling flake and the grain by night (flakeNight); the driven fleck's light is as it stood (fault 157).
        if (typeof make !== 'number') { const night = flakeNight(lightOf(pass.frame).sunAltitudeDeg); dress.milkLight(night.bright, SNOW.glass.frost.cover, SNOW.glass.frost.sun, 0, SNOW.glass.frost.fill, night.tint); }
        for (let from = 0; from < places.length; from += SNOW.perDraw) {
          const some = places.slice(from, from + SNOW.perDraw);
          while (some.length < SNOW.perDraw) some.push(none);
          dress.draw(as, model, some);
          draws += 1;
        }
      }
      last.draws = near ? last.draws + draws : draws; // the frame's last passes: the glass's, then the near flecks'
    },
    info: () => ({ part: 'snow', ...last, trianglesEach: Object.fromEntries([...dresses].map(([make, one]) => [String(make), one.triangles])) }),
    dispose() { for (const one of dresses.values()) one.dress.dispose(); dresses.clear(); },
  };
}

/** The most drips and pellets together any rate asks: the rain's own most (its pool) by the ice's count. */
export const iceCountMost = (): number => Math.ceil((ICE.fall.count * poolK()) / rateK(ICE.fall.atMmH));

/**
 * Which slots of the list a frame shows (MOTION 3.11, Numbers, Data and Reduced motion; 9.1, 9.2 by the rain's own
 * reader of the births): the named count at 2.5 mm/h, by the rain's count at the object's own rate, times its `born`;
 * under reduced motion the drips and the drops stay and every second pellet is left out.
 */
export function iceShown(slots: readonly IceSlot[], object: WorldObject, reduced: boolean, loopS: number): { list: IceSlot[]; stoppedS: number; startedS: number; came: number } {
  const births = rainBirths(object, { loopSeconds: loopS });
  const some = slots.slice(0, Math.round((ICE.fall.count * births.countK) / rateK(ICE.fall.atMmH)));
  let pellets = 0;
  const list = reduced ? some.filter((slot) => !slot.pellet || (pellets++ * ICE.pellet.reduced.countK) % 1 === 0) : some;
  // The ice's arrival: under a form that says only its share the air fills in the fall's own time from where the glass clears
  // (the share read as time as the rain reads it, by RAIN.births), and `came`, that share's run from there to the form's end, is
  // how far what was there before has come in: -1 where no form says it.
  const a = object.arrival, from = RAIN.births.formFromShare;
  const came = a && a.way === 'form' && a.weatherBorn && object.values.bornStartedBeats == null ? Math.max(a.share - from, 0) / (1 - from) : -1;
  return { list, stoppedS: births.stoppedS, startedS: came < 0 ? births.startedS : came * (1 - from) * RAIN.births.unformBeats * (loopS / (MOTION.loopBars * MOTION.beatsPerBar)), came };
}

/** The plate of ice a frame carries, as the sea's pass reads it (the object of the part `ice-plate`; its top by the water's own named thickness): no plate, a radius of 0. */
export function icePlateOf(objects: readonly WorldObject[]): IcePlate {
  const plate = objects.find((object) => object.part === 'ice-plate');
  if (!plate) return { x: 0, z: 0, r: 0, top: 0 };
  const r = 0.5 * plate.box[0] * plate.at.scale[0];
  return { x: plate.at.position[0], z: plate.at.position[2], r, top: ICE_PLATE.thick * r };
}

/**
 * How far the plate of ice is here, 0 to 1, as the sea's pass thins it in a move (the water's own reading of the plate's
 * arrival): what lies on the plate, its beads, the pellets and the drips' stars, goes and comes with the plate and is
 * not cut in the frame the plate leaves (the lead's ruling D552). No plate, or a plate at rest: 1.
 */
export function icePlateHere(objects: readonly WorldObject[]): number {
  const plate = objects.find((object) => object.part === 'ice-plate');
  return plate ? Math.min(Math.max(glassHere(plate), 0), 1) : 1;
}

/**
 * The box the ice falls in. Under a cloud that stands on a box (the stage's gap, RAIN.box.states: the Map) the fall
 * runs from the box's top to its foot, the land, and is gone there; else to the water, or the plate on it.
 */
export function iceBox(object: WorldObject): IceBox {
  const box = snowBox(object), gap = num(object.values[RAIN.box.states]) ?? 0;
  return gap > 0 && gap < box.top ? { ...box, floor: box.top - gap } : box;
}

type IceMake = 'clear' | 'frost';
const ICE_MAKES: Record<IceMake, number> = { clear: middle(ICE.drip.sizeM), frost: middle(ICE.pellet.sizeM) };

/** The drawer of the ice's fall. */
export function createIceFallDrawer(context: PartContext): PartDrawer {
  const loopS = MOTION.loopBars * MOTION.beatsPerBar * context.config.motion.liveBeatSeconds;
  const slots = buildIceFall(context.seed, iceCountMost()), beads = buildIceBeads(context.seed);
  const dresses = new Map<IceMake, GlassDress>();
  const dressOf = (make: IceMake) => {
    let one = dresses.get(make);
    if (!one) {
      const mesh = flakesMesh(ICE_MAKES[make], 'small', ICE.perDraw), glass = make === 'frost' ? ICE.frosted : ICE.glass, frost = ICE.frosted.frost;
      one = dressGlass(context.renderer, mesh, { body: 'solid', grade: 'light', floorM: glass.floorM, rim: glass.rim, rimThin: glass.rimThin, blur: glass.blur, edgeCoverPx: glass.edgeCoverPx, glint: { ...glass.glint }, reachM: glass.reachM, milk: { lobes: [[0, 0, 0, frost.massM]] as const, sigmaPerM: frost.perM, tileM: 1, noise: 0, bright: frost.bright, cover: make === 'frost' ? frost.cover : ICE.glass.cover, sun: frost.sun, fill: frost.fill, facet: frost.facet } });
      dresses.set(make, one);
    }
    return one;
  };
  const groups = new Map<IceMake, Matrix4[]>([['clear', []], ['frost', []]]);
  const none = new Matrix4().makeScale(0, 0, 0), model = new Matrix4(), turn = new Matrix4();
  let placedFor: WorldFrame | null = null, last = { slots: 0, shown: 0, beads: 0, draws: 0, plate: false };
  const put = (body: IceBody, size = 1): void => {
    if (!(body.grown > 0) || !(size > 0)) return;
    const make: IceMake = body.frost ? 'frost' : 'clear', k = (body.wideM / ICE_MAKES[make]) * body.grown * size;
    groups.get(make)!.push(new Matrix4().makeTranslation(body.x, body.y, body.z).multiply(turn.makeScale(k, k * body.high, k)));
  };
  const place = (frame: WorldFrame, objects: readonly WorldObject[]): void => {
    for (const list of groups.values()) list.length = 0;
    const loop = (((frame.motionBars / MOTION.loopBars) % 1) + 1) % 1, reduced = frame.reducedMotion === true, plate = icePlateOf(frame.objects), here = icePlateHere(frame.objects);
    let asked = 0, shown = 0, lying = 0;
    for (const object of objects) {
      const box = iceBox(object);
      if (!(box.top > 0) || !(box.w > 0)) continue;
      const { list, stoppedS, startedS, came } = iceShown(slots, object, reduced, loopS);
      asked += list.length;
      // A fall the stage holds stopped melts out over the hold's last half beat (ICE.stop): what lies on the plate is not cut in one frame.
      const left = iceLeft(object.values.bornStoppedBeats);
      if (!(left > 0)) continue;
      // In a box under the Map's cloud the eye stands far off: each body is drawn ICE.boxed.size times its own size, coming in with the carry.
      // The open fall under a cloud on its way into that box shrinks to none where the box begins (ICE.boxed.openFrom); what lies on the plate keeps its own way.
      const size = box.floor == null ? iceOpenSize(object.values[RAIN.box.share]) : iceBoxedSize(object.values[RAIN.box.share]);
      if (!(size > 0) && box.floor != null) continue;
      // A fall that leaves with its page (ICE.leave): what lies goes by the unform's own share, none in the frame before the object is gone.
      const away = object.arrival, going = away && away.way === 'unform' && !away.weatherBorn ? iceGoing(away.share) : 1;
      for (const slot of list) {
        const now = iceAt(slot, loop, loopS, box, plate, MOTION.S, reduced);
        // Born while the births went on (MOTION 9.1, 9.2): what is in the air finishes, none is born after the stop or before the start.
        if (now.ageS < Math.min(stoppedS, loopS)) continue;
        // Older than the start: under a form that says its share (`came`) the pellets and the drops still in their fall are not yet
        // there, and what lies or bounces, with every drip of the icicles, comes in by that share, so the form's last frame holds
        // what the rest holds.
        const k = now.ageS > startedS ? (came < 0 || (now.stage === 'fall' && (slot.pellet || slot.rain)) ? 0 : came) : 1;
        if (!(k > 0)) continue;
        // On the plate (a drip's star, a pellet past its fall) it thins with the plate; under a form that says its share, `came` has said it.
        const on = came < 0 ? here * going : 1;
        for (const body of now.bodies) {
          const by = k * left * (body.star || (slot.pellet && now.stage !== 'fall') ? on : 1);
          put(by < 1 ? { ...body, grown: body.grown * by } : body, size);
        }
        shown += now.bodies.length > 0 ? 1 : 0;
      }
      if (plate.r > 0) for (const bead of beads) { const body = beadAt(bead, plate); put(left * here * going < 1 ? { ...body, grown: body.grown * left * here * going } : body); lying += 1; }
    }
    last = { slots: asked, shown, beads: lying, draws: 0, plate: plate.r > 0 };
  };
  return {
    passes: GLASS_PASSES,
    draw(pass: PartPass) {
      if (pass.objects.length === 0) return;
      if (placedFor !== pass.frame) { place(pass.frame, pass.objects); placedFor = pass.frame; }
      let draws = 0;
      for (const [make, places] of groups) {
        if (places.length === 0) continue;
        const dress = dressOf(make);
        for (let from = 0; from < places.length; from += ICE.perDraw) {
          const some = places.slice(from, from + ICE.perDraw);
          while (some.length < ICE.perDraw) some.push(none);
          dress.draw(pass, model, some);
          draws += 1;
        }
      }
      last.draws = draws;
    },
    info: () => ({ part: 'ice-fall', ...last }),
    dispose() { for (const one of dresses.values()) one.dispose(); dresses.clear(); },
  };
}

/**
 * A speck of the tornado's spray on a share of the loop (SPRAY, ./settings.ts): where it is, its width and its light; null between a life's end and the slot's next birth. The ring
 * turns whole turns a loop, so the loop closes. `highK`: the share of its height kept (reduced motion; an event's).
 * `wideK`: the ring's reach times this (an event's, `sprayEvents`).
 */
export function sprayAt(slot: SlotAlone, loop: number, loopS: number, beatS: number, box: SnowBox, highK = 1, wideK = 1): { x: number; y: number; z: number; wideM: number; light: number } | null {
  const S = SPRAY, lifeS = S.lifeBeats * beatS * mix(S.lifeK, slot.seedA), every = loopS / Math.max(Math.floor(loopS / lifeS), 1);
  const t = ((((loop - slot.birth) % 1) + 1) % 1) * loopS, nth = Math.floor(t / every), u = (t - nth * every) / lifeS;
  if (u >= 1) return null;
  const thrown = slot.seedB < S.thrown.share, own = thrown ? slot.seedB / S.thrown.share : (slot.seedB - S.thrown.share) / (1 - S.thrown.share);
  // Counterclockwise from above: with z toward the eye the turn falls as the loop goes, so the near face moves to screen right.
  const turn = Math.atan2(slot.z, slot.x) + Math.PI * 2 * (nth * S.stride - S.turns * loop - S.swing * u), across = Math.cos(turn), deep = Math.sin(turn);
  const far = Math.hypot(slot.x, slot.z) * 2, half = (box.w / 2) * wideK, out = 1 - (1 - u) * (1 - u), kind = thrown ? S.thrown : S.mound;
  const r = half * (thrown ? mix([S.foot, mix([S.foot, S.thrown.reach], far)], out) : mix([S.foot, S.mound.reach], far) * (1 + S.mound.spread * u));
  const high = (thrown ? mix(S.thrown.high, own) * 4 * u * (1 - u) : S.mound.high * own * Math.sin(Math.PI * u)) * highK;
  return { x: box.x + r * across, y: box.top * high, z: box.z + r * deep * (box.d / box.w), wideM: box.w * mix(kind.size, slot.seedA), light: mix(kind.light, own) * smooth(u / S.ends) * smooth((1 - u) / S.ends) };
}

/**
 * What the frame's events do to the spray (SPRAY.gust, SPRAY.touch; MOTION 3.19): the ring's reach, its specks'
 * height and the share of the spray that stands, each 1 with no event. None under reduced motion.
 */
export function sprayEvents(events: readonly { name: string; share: number; startBars: number; waiting?: boolean }[] | undefined, bars: number, reduced: boolean): { wide: number; high: number; stands: number } {
  let wide = 1, high = 1, stands = 1;
  if (reduced) return { wide, high, stands };
  for (const event of events ?? []) {
    if (event.waiting) continue;
    const share = Math.min(Math.max(event.share, 0), 1);
    if (event.name === SPRAY.gust.name) wide += SPRAY.gust.wide * smooth(share / SPRAY.gust.rise) * smooth((1 - share) / SPRAY.gust.fall);
    if (event.name === SPRAY.touch.name) {
      const beats = (bars - event.startBars) * MOTION.beatsPerBar, whole = share > 0 ? beats / share : Infinity;
      const after = (beats - SPRAY.touch.touchBeats) / Math.max(whole - SPRAY.touch.touchBeats, 1e-6);
      if (after < 0) { stands *= SPRAY.touch.before; continue; }
      const burst = Math.min(after / SPRAY.touch.out, 1) * (1 - Math.min(after, 1)) * (1 - Math.min(after, 1));
      wide += SPRAY.touch.wide * burst; high += SPRAY.touch.high * burst;
    }
  }
  return { wide, high, stands };
}

/** How many specks of spray a level shows: its count, a share of it under reduced motion (MOTION 3.19). */
export function sprayShown(tier: 'final' | keyof typeof SPRAY.count, reduced: boolean): number {
  return Math.round(SPRAY.count[tier === 'final' ? 'high' : tier] * (reduced ? SPRAY.reducedK : 1));
}

/**
 * The tornado's spray (`tornado-spray`, MOTION 3.19), a first form in place of the flat box: the specks of the stage's
 * box in ONE draw of small soft rounds after the glass, through the pillars' own speck program, lit by light() alone.
 * It adds light and hides nothing; it has no image in the sea yet. The buffers are made once for `high`'s count; a
 * level shows a share of them and never more.
 */
export function createSprayDrawer(context: PartContext): PartDrawer {
  const S = SPRAY, beatS = context.config.motion.liveBeatSeconds, loopS = MOTION.loopBars * MOTION.beatsPerBar * beatS;
  const slots = slotsAlone(context.seed, S.count.high, S.slots, undefined, 'tornado.spray');
  const place = new Float32Array(slots.length * 3), bub = new Float32Array(slots.length * 4), geometry = new InstancedBufferGeometry();
  geometry.setAttribute('position', new BufferAttribute(new Float32Array([-Math.sqrt(3), -1, 0, Math.sqrt(3), -1, 0, 0, 2, 0]), 3));
  geometry.setAttribute('aAt', new InstancedBufferAttribute(place, 3)); geometry.setAttribute('aBub', new InstancedBufferAttribute(bub, 4));
  const material = new ShaderMaterial({ uniforms: { uBub: { value: new Vector4(0, S.fill, 0, S.soft) } }, vertexShader: BUBBLE_VERT, fragmentShader: BUBBLE_FRAG, transparent: true, depthWrite: false, premultipliedAlpha: true });
  const specks = new Mesh(geometry, material), scene = new Scene(), door = new Camera();
  specks.frustumCulled = false; scene.add(specks); geometry.instanceCount = 0;
  let held: object | null = null, shown = 0, made = false;
  const lit = (): boolean => {
    const frame = glassOfFrame(context.renderer);
    if (frame && frame !== held) { Object.assign(material.uniforms, frame); material.needsUpdate = true; held = frame; }
    return !!frame;
  };
  return {
    passes: [S.pass] as PartDrawer['passes'],
    draw(pass: PartPass) {
      if (!lit()) return;
      const frame = pass.frame, loop = (((frame.motionBars / MOTION.loopBars) % 1) + 1) % 1, reduced = frame.reducedMotion === true;
      const count = sprayShown(frame.format.tier, reduced), sun = lightOf(frame).sunDirection, flat = Math.hypot(sun[0], sun[2]) || 1;
      const by = sprayEvents(frame.events, frame.motionBars, reduced);
      let n = 0;
      for (const object of pass.objects) {
        const box = snowBox(object), here = (object.arrival ? object.arrival.glass * object.arrival.opacity : 1) * by.stands;
        if (!(here > 0)) continue;
        slots.forEach((slot, id) => {
          if (n >= slots.length || !slotInUse(id, count, slots.length)) return;
          const now = sprayAt(slot, loop, loopS, beatS, box, (reduced ? S.reducedHigh : 1) * by.high, by.wide);
          if (!now) return;
          place.set([now.x, now.y, now.z], n * 3); bub.set([-sun[0] / flat, -sun[2] / flat, now.wideM, now.light * here], n * 4); n += 1; // the side away from the sun: lit as the sky fills it
        });
      }
      geometry.attributes.aAt!.needsUpdate = true; geometry.attributes.aBub!.needsUpdate = true; geometry.instanceCount = shown = n;
      if (n) { context.renderer.render(scene, pass.camera); made = true; }
    },
    info: () => ({ part: 'tornado-spray', shown, draws: shown ? 1 : 0 }),
    warmBuffers(renderer, _layout, _frame, step) {
      if (step === 'fill' || made) return false;
      if (!lit()) return true;
      const auto = renderer.autoClear;
      renderer.autoClear = false;
      try { renderer.render(scene, door); made = true; } finally { renderer.autoClear = auto; }
      return false;
    },
    dispose() { geometry.dispose(); material.dispose(); },
  };
}

/**
 * A bubble of a pillar on a share of the loop (BUBBLES, ./settings.ts): where it is, how far it stands from its
 * pillar's axis (shares of the wall's radius, across and in depth), its width and its light; null between a climb's
 * end and the slot's next birth. `pillar`: the pillar's place in its row, so no two pillars hold one pattern.
 */
export function bubbleAt(slot: SlotAlone, pillar: number, loop: number, loopS: number, beatS: number, box: SnowBox, highM: number): { x: number; y: number; z: number; across: number; deep: number; wideM: number; light: number } | null {
  const B = BUBBLES, climbS = B.climbBeats * beatS, every = loopS / Math.max(Math.floor(loopS / climbS), 1);
  const t = ((((loop - slot.birth - pillar * B.pillar) % 1) + 1) % 1) * loopS, nth = Math.floor(t / every), u = (t - nth * every) / climbS;
  if (u >= 1) return null;
  // Where round the wall: by the seed, then crowded to the two walls the eye sees (the pillar's own left and right), a few left across its face.
  const round = (((Math.atan2(slot.z, slot.x) / (Math.PI * 2) + pillar * B.pillar + nth * B.stride) % 1) + 1) % 1 * 2, side = Math.floor(round), off = 2 * (round - side) - 1;
  const turn = Math.PI * (side + Math.sign(off) * Math.pow(Math.abs(off), B.rim) / 2), across = Math.cos(turn), deep = Math.sin(turn);
  // The climb ends at the dome's crown (the pillar's round top, half its width high): over the dome's line the wall closes as the dome does.
  const half = box.w / 2, rise = highM * (1 - Math.pow(1 - u, B.slow)), over = Math.max(rise - highM + half, 0) / half;
  const r = half * B.inner * Math.pow(Math.hypot(slot.x, slot.z) * 2, 2 / B.wall) * Math.sqrt(1 - over * over), own = Math.pow(slot.seedA, B.skew);
  return { x: box.x + r * across, y: box.top - highM + rise, z: box.z + r * deep, across, deep, wideM: mix(B.sizeM, own), light: mix(B.light, own) * smooth(u / B.ends) * smooth((1 - u) / B.ends) };
}

/**
 * How far a pillar's crown stands out of the water (BUBBLES.out): its top over its own height, 0 at the water line and
 * under it, 1 at rest (a pillar at rest stands on the water line). `born`, `light`: the shares of its specks that are
 * there and of their light, both 1 at rest to the bit.
 */
export function crownOut(top: number, highM: number): { out: number; born: number; light: number } {
  const out = Math.min(Math.max(top / Math.max(highM, 1e-9), 0), 1), by = (range: readonly [number, number]) => smooth((out - range[0]) / Math.max(range[1] - range[0], 1e-9));
  return { out, born: by(BUBBLES.out.born), light: by(BUBBLES.out.light) };
}

/** The frame's pillars: the staged objects the specks stand in (the part named pillars: the stage's, read and never written). */
const pillarsOf = (frame: WorldFrame): WorldObject[] => frame.objects.filter((object) => object.part === 'pillars');

/**
 * The pillars' bubbles (MOTION 7.4): every pillar's specks in ONE draw of small rounds after the glass, one program made in
 * the door behind the preloader and nothing after it. The specks have no object of their own: they read the frame's
 * pillars (the part named pillars, the stage's, read and never written), so a speck follows its pillar: the box and the place
 * are the pillar's own each frame (it rises and sinks whole), its light goes by the pillar's arrival, and none stands
 * under the resting water. Not drawn in the mirror: the specks have no image in the sea.
 */
export function createBubblesDrawer(context: PartContext): PartDrawer {
  const B = BUBBLES, beatS = context.config.motion.liveBeatSeconds, loopS = MOTION.loopBars * MOTION.beatsPerBar * beatS;
  const slots = slotsAlone(context.seed, B.pool, B.slots, undefined, 'week.bubbles');
  // One triangle about the speck's round, drawn once a speck: its corners in the round's own frame, the speck's place and numbers a speck.
  const place = new Float32Array(B.most * 3), bub = new Float32Array(B.most * 4), geometry = new InstancedBufferGeometry();
  geometry.setAttribute('position', new BufferAttribute(new Float32Array([-Math.sqrt(3), -1, 0, Math.sqrt(3), -1, 0, 0, 2, 0]), 3));
  geometry.setAttribute('aAt', new InstancedBufferAttribute(place, 3)); geometry.setAttribute('aBub', new InstancedBufferAttribute(bub, 4));
  const own = new Vector4(0, B.fill, B.key, B.soft);
  const material = new ShaderMaterial({ uniforms: { uBub: { value: own } }, vertexShader: BUBBLE_VERT, fragmentShader: BUBBLE_FRAG, transparent: true, depthWrite: false, premultipliedAlpha: true });
  const specks = new Mesh(geometry, material), scene = new Scene(), door = new Camera();
  specks.frustumCulled = false; scene.add(specks); geometry.instanceCount = 0;
  let held: object | null = null, shown = 0, made = false;
  // The frame's own light, sky and size: the glass's very uniforms, read and never written (glassOfFrame).
  const lit = (): boolean => {
    const frame = glassOfFrame(context.renderer);
    if (frame && frame !== held) { Object.assign(material.uniforms, frame); material.needsUpdate = true; held = frame; }
    return !!frame;
  };
  return {
    passes: [B.pass] as PartDrawer['passes'],
    draw(pass: PartPass) {
      if (!lit()) return;
      const frame = pass.frame, loop = (((frame.motionBars / MOTION.loopBars) % 1) + 1) % 1, k = frame.reducedMotion === true ? B.reducedK : 1;
      let n = 0;
      pillarsOf(frame).forEach((object, pillar) => {
        const box = snowBox(object), highM = object.box[1] * object.at.scale[1], here = object.arrival ? object.arrival.glass * object.arrival.opacity : 1;
        own.x = box.w * B.lift;
        const crown = crownOut(box.top, highM); // LAB (D1625): fewer and fainter on a crown that is not yet out of the water
        for (let id = 0, count = Math.min(Math.round(B.perM * highM * k), slots.length); id < count && n < B.most; id++) {
          if (!(((id * B.stride) % 1) < crown.born)) continue;
          const now = bubbleAt(slots[Math.floor((id * slots.length) / count)]!, pillar, loop, loopS, beatS, box, highM);
          if (!now || !(now.y > 0) || !(here > 0)) continue;
          place.set([now.x, now.y, now.z], n * 3); bub.set([now.across, now.deep, now.wideM, now.light * here * crown.light], n * 4); n += 1;
        }
      });
      geometry.attributes.aAt!.needsUpdate = true; geometry.attributes.aBub!.needsUpdate = true; geometry.instanceCount = shown = n;
      // A frame with no speck (no pillar in it, or none arrived) asks the renderer for nothing, so a draw never makes what
      // it does not show (the lead's ruling of Dec 8, 2026, 11:08 PM MT: no part's rule says it draws where it does not).
      // The program is the DOOR's (warmBuffers below): a visitor's page meets every part behind the preloader, this one
      // too, and links it there; a capture page that lists no pillar at its address meets no door of this part and makes
      // nothing in its first frame (tests/warm-door.mjs), and links it in the first frame that shows a pillar.
      if (n) { context.renderer.render(scene, pass.camera); made = true; }
    },
    info: () => ({ part: 'pillar-bubbles', shown, draws: shown ? 1 : 0 }),
    warmBuffers(renderer, _layout, _frame, step) {
      if (step === 'fill' || made) return false;
      if (!lit()) return true;
      const auto = renderer.autoClear;
      renderer.autoClear = false;
      try { renderer.render(scene, door); made = true; } finally { renderer.autoClear = auto; }
      return false;
    },
    dispose() { geometry.dispose(); material.dispose(); },
  };
}

/**
 * One ember of smoke at a share of the loop (MOTION 1.3, Slot; 3.14): its slot is born again `floor(loop / life)`
 * times a loop, each birth a stride further across the stage's box; it rises at its own speed, drifts with the wind's
 * across share and swings, so its path is never a straight line; its width flickers and goes out at its life's end.
 */
export function emberAt(slot: SlotAlone, loop: number, loopS: number, box: SnowBox, across: number): { x: number; y: number; z: number; wideM: number; ageS: number; lifeS: number } {
  const E = EMBERS, TAU = Math.PI * 2, lifeS = mix(E.lifeS, slot.seedA), every = loopS / Math.max(Math.floor(loopS / lifeS), 1);
  const t = ((((loop - slot.birth) % 1) + 1) % 1) * loopS, nth = Math.floor(t / every), ageS = t - nth * every;
  const u = (slot.x + 0.5 + nth * E.stride) % 1, v = (slot.seedB + nth * E.stride) % 1, turn = E.wander.hz * ageS;
  return {
    x: box.x + (u - 0.5) * box.w + across * E.driftMS * ageS + E.wander.m * (Math.sin(TAU * (turn + slot.seedA)) - Math.sin(TAU * slot.seedA)),
    y: box.top * mix([E.bornOver, 1], v) + mix(E.riseMS, slot.seedB) * ageS,
    z: box.z + slot.z * box.d + E.wander.m * (Math.cos(TAU * (turn * E.wander.deep + slot.seedB)) - Math.cos(TAU * slot.seedB)),
    wideM: ageS > lifeS ? 0 : slot.sizeMm * E.perMm * smooth((lifeS - ageS) / (E.dieShare * lifeS)) * (1 - E.flicker.share * (0.5 + 0.5 * Math.sin(TAU * (E.flicker.hz * ageS + slot.seedB)))),
    ageS, lifeS,
  };
}

/** How many embers a level shows: its count by the object's own share born, half under reduced motion (MOTION 3.14). */
export function embersShown(tier: 'final' | keyof typeof EMBERS.count, bornK: number, reduced: boolean): number {
  return Math.round(EMBERS.count[tier === 'final' ? 'high' : tier] * Math.min(bornK, 1) * (reduced ? EMBERS.reducedK : 1));
}

/**
 * How far the frame's gust stands for the embers (EMBERS.gust; MOTION 3.14: "embers streak"): 0 with none, 1 at its
 * height. None under reduced motion ("no gust") and none while the event waits.
 */
export function embersGust(events: readonly { name: string; share: number; waiting?: boolean }[] | undefined, reduced: boolean): number {
  let stands = 0;
  if (reduced) return stands;
  for (const event of events ?? []) {
    if (event.waiting || event.name !== EMBERS.gust.name) continue;
    const share = Math.min(Math.max(event.share, 0), 1);
    stands = Math.max(stands, smooth(share / EMBERS.gust.rise) * smooth((1 - share) / EMBERS.gust.fall));
  }
  return stands;
}

/**
 * An ember's streak in a gust standing `stands` (EMBERS.gust): how many of its own widths long it is drawn, and the
 * turn of its length from across the screen, in radians: its own way through the air, the rise by its seed over the
 * wind's drift as the gust drives it.
 */
export function emberStreak(slot: SlotAlone, across: number, stands: number): { long: number; turn: number } {
  return { long: 1 + (EMBERS.gust.long - 1) * stands, turn: Math.atan2(mix(EMBERS.riseMS, slot.seedB), across * EMBERS.driftMS * EMBERS.gust.speedK) };
}

/**
 * How much of an ember stands at a sun height: the smoke sun's own body's share (the family's `kindSunBody`). An ember
 * is a crumb of that sun's coal, so where the body leaves the sky by night the crumbs leave with it, by the same ease,
 * and none is drawn with it gone (fault row 515: a lone orange crumb stood over the dark sea after the body had left).
 */
export const emberBody = (sunDeg: unknown): number => kindSunBody('smoke', sunDeg);

/**
 * The drawer of smoke's embers (`smoke-embers`): each a crumb of the smoke sun's own coal, a small glass ball through
 * the family's own dress of that sun (kindSunDress; its colour and its light are the sun's, nothing is laid over them
 * but a small body's own edge cover). The dress reckons its coal from the mesh's own origin, so a grain is a draw of
 * its own. The door makes the one dress of the frame's light and its program; nothing is made at the first draw.
 */
export function createEmbersDrawer(context: PartContext): PartDrawer {
  const loopS = MOTION.loopBars * MOTION.beatsPerBar * context.config.motion.liveBeatSeconds;
  const slots = slotsAlone(context.seed, EMBERS.count.high, EMBERS.slots, undefined, 'smoke.embers'), model = new Matrix4(), long = new Vector3();
  const dresses = new Map<number, { dress: GlassDress; wideM: number }>();
  const dressOf = (sunDeg: unknown) => {
    const fire = fireShare(sunDeg);
    let one = dresses.get(fire);
    if (!one) {
      const sun = kindSunDress('smoke', EMBERS.sunM, fire), wideM = sun.piece.acrossM!, { piece: _none, ...mesh } = flakesMesh(wideM, 'small', 1);
      dresses.set(fire, one = { dress: dressGlass(context.renderer, mesh, { ...sun.dress, edgeCoverPx: EMBERS.edgeCoverPx }), wideM });
    }
    return one;
  };
  let shown = 0;
  return {
    passes: EMBERS.passes,
    draw(pass: PartPass) {
      const frame = pass.frame, loop = (((frame.motionBars / MOTION.loopBars) % 1) + 1) % 1, tier = frame.format.tier, one = dressOf(lightOf(frame).sunAltitudeDeg);
      const body = bySun(pass, emberBody); // the crumbs go as the sun's body goes (emberBody)
      if (!(body > 0)) { shown = 0; return; }
      for (const object of pass.objects) {
        const box = snowBox(object), across = snowAir(frame.air, frame.camera.headingDeg, null).across;
        shown = embersShown(tier, rainBirths(object, { loopSeconds: loopS }).countK, frame.reducedMotion);
        const gust = embersGust(frame.events, frame.reducedMotion === true);
        slots.forEach((slot, id) => {
          if (!slotInUse(id, shown, slots.length)) return;
          const now = emberAt(slot, loop, loopS, box, across), k = Math.min(now.wideM / one.wideM, 1) * body;
          if (!(k > 0)) return;
          if (gust > 0) { // in a gust the crumb is drawn long along its own way (EMBERS.gust)
            const streak = emberStreak(slot, across, gust);
            one.dress.draw(pass, model.makeRotationZ(streak.turn).scale(long.set(k * streak.long, k, k)).setPosition(now.x, now.y, now.z));
          } else one.dress.draw(pass, model.makeScale(k, k, k).setPosition(now.x, now.y, now.z));
        });
      }
    },
    info: () => ({ part: 'smoke-embers', slots: slots.length, shown }),
    warmBuffers(_renderer, _layout, frame, step) {
      if (!frame || step === 'fill') return false;
      const { dress } = dressOf(lightOf(frame).sunAltitudeDeg);
      return EMBERS.passes.some((name) => dress.warmBuffers(name));
    },
    dispose() { for (const one of dresses.values()) one.dress.dispose(); dresses.clear(); },
  };
}

/** Gives the weather's built parts their drawers. */
export function registerWeatherParts(register: (name: string, factory: PartFactory, without?: (frame: WorldFrame) => boolean) => void): void {
  register('snow', createSnowDrawer);
  register('ice-fall', createIceFallDrawer);
  register('smoke-embers', createEmbersDrawer);
  register('tornado-spray', createSprayDrawer);
  // The specks have no object of their own: they stand in the frame's pillars and draw wherever one is staged.
  register('pillar-bubbles', createBubblesDrawer, (frame) => pillarsOf(frame).length > 0);
}
