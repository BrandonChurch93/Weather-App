// The weather's built parts, registered with the world (src/world/index.ts, the seam the lead granted Dec 6, 2026,
// 3:29 PM MT). The snow: the part of this name of the kinds that carry it (the falling snow, and the blizzard's driving snow by
// the object's own wind), drawn as small glass bodies through the glass's own dress (src/world/glass/dress.ts), so
// it reads the same picture behind, the same panorama and the same light() as every other glass. No lamp, no tint.
// The ice's fall (`ice-fall`): the drips, the pellets and the beads on the plate of ice, small round bodies through the same dress.
import { Matrix4 } from 'three';
import type { WorldFrame, WorldObject } from '../../core/frame';
import { dressGlass, GLASS_PASSES, type GlassDress } from '../glass/dress';
import type { PartContext, PartDrawer, PartFactory, PartPass } from '../index';
import { MOTION } from '../shared/motion';
import { ICE_PLATE } from '../water/ice';
import { poolK, rainBirths, rateK } from './births';
import { flakesMesh } from './flake';
import { beadAt, buildIceBeads, buildIceFall, iceAt, type IceBody, type IcePlate, type IceSlot } from './ice';
import { ICE, SNOW } from './settings';
import { buildFlakes, flakeAt, snowAir, snowCount, type Flake, type SnowBox } from './snow';

const num = (v: unknown): number | null => (typeof v === 'number' && Number.isFinite(v) ? v : null);
const middle = (range: readonly [number, number]): number => (range[0] + range[1]) / 2;

/** The box a snow object gives: its middle across and in depth, its width and depth, its top over the resting water. */
export function snowBox(object: WorldObject): SnowBox {
  const [x, y, z] = object.at.position, [w, h, d] = object.box, [sx, sy, sz] = object.at.scale;
  return { x, z, w: w * sx, d: d * sz, top: y + (h * sy) / 2 };
}

/**
 * Which flakes of the list a frame shows (MOTION 3.9, Data and Reduced motion; 9.1, 9.2 by the rain's own reader of
 * the births, ./births.ts): the count by the snow's word, halved under reduced motion, times the object's `born`.
 */
export function flakesShown(flakes: readonly Flake[], object: WorldObject, driving: boolean, reduced: boolean, loopS: number): { list: Flake[]; stoppedS: number; startedS: number } {
  const births = rainBirths(object, { loopSeconds: loopS }), k = Math.min(births.countK, 1) * (reduced ? SNOW.reduced.countK : 1);
  const word = typeof object.values.snowWord === 'string' ? object.values.snowWord : null;
  const large = flakes.filter((flake) => flake.large), small = flakes.filter((flake) => !flake.large);
  const list = driving
    ? [...small, ...large].slice(0, Math.round(SNOW.driving.count * k))
    : [...large.slice(0, Math.round(snowCount(word) * k)), ...small.slice(0, Math.round(snowCount(word) * SNOW.smallPer * k))];
  return { list, stoppedS: births.stoppedS, startedS: births.startedS };
}

type Make = 'large' | 'small' | 'driving';
const MAKES: Record<Make, { sizeM: number }> = {
  large: { sizeM: middle(SNOW.large.sizeM) },
  small: { sizeM: middle(SNOW.small.sizeM) },
  driving: { sizeM: middle(SNOW.driving.sizeM) },
};

/** The snow's drawer. */
export function createSnowDrawer(context: PartContext): PartDrawer {
  const loopS = MOTION.loopBars * MOTION.beatsPerBar * context.config.motion.liveBeatSeconds;
  const flakes = buildFlakes(context.seed, loopS);
  const dresses = new Map<Make, { dress: GlassDress; triangles: number }>();
  const dressOf = (make: Make) => {
    let one = dresses.get(make);
    if (!one) {
      const mesh = flakesMesh(MAKES[make].sizeM, make, SNOW.perDraw), glass = SNOW.glass;
      one = { dress: dressGlass(context.renderer, mesh, { body: 'solid', grade: 'light', floorM: glass.floorM, rim: glass.rim, rimThin: glass.rimThin, blur: glass.blur, edgeCoverPx: glass.edgeCoverPx, glint: { ...glass.glint }, reachM: glass.reachM, milk: { lobes: [[0, 0, 0, glass.frost.massM]], sigmaPerM: glass.frost.perM, tileM: 1, noise: 0, bright: glass.frost.bright, cover: glass.frost.cover, sun: glass.frost.sun, fill: glass.frost.fill, facet: glass.frost.facet } }), triangles: mesh.indices.length / 3 / SNOW.perDraw };
      dresses.set(make, one);
    }
    return one;
  };
  // The frame's flakes, placed once a frame (on its first pass) and drawn in each pass from the same places.
  const groups = new Map<Make, Matrix4[]>();
  const none = new Matrix4().makeScale(0, 0, 0), model = new Matrix4(), turn = new Matrix4();
  let placedFor: WorldFrame | null = null, last = { flakes: 0, shown: 0, draws: 0, driving: false };
  const place = (frame: WorldFrame, objects: readonly WorldObject[]): void => {
    for (const list of groups.values()) list.length = 0;
    let shown = 0, asked = 0, driving = false;
    const loop = (((frame.motionBars / MOTION.loopBars) % 1) + 1) % 1, reduced = frame.reducedMotion === true;
    for (const object of objects) {
      const box = snowBox(object);
      if (!(box.top > 0) || !(box.w > 0)) continue;
      const air = snowAir(frame.air, frame.camera.headingDeg, num(object.values.windMph));
      const { list, stoppedS, startedS } = flakesShown(flakes, object, air.driving, reduced, loopS);
      driving = driving || air.driving;
      asked += list.length;
      for (const flake of list) {
        const now = flakeAt(flake, loop, loopS, box, air, MOTION.S, reduced);
        // Born while the births went on (MOTION 9.1, 9.2): a flake in the air finishes its fall, none is born after the stop or before the start.
        if (now.ageS < Math.min(stoppedS, loopS) || now.ageS > startedS || !(now.grown > 0)) continue;
        const make: Make = air.driving ? 'driving' : flake.large ? 'large' : 'small', scale = (now.sizeM / MAKES[make].sizeM) * now.grown;
        const list = groups.get(make) ?? [];
        groups.set(make, list);
        // A driven flake is the streak the shutter leaves of it (MOTION 3.10): its own size across, and along its path its size and the named share of the way it goes in the shutter's time.
        if (air.driving) list.push(new Matrix4().makeTranslation(now.x, now.y, now.z).multiply(turn.makeRotationZ(now.pathRad)).multiply(turn.makeScale(scale * (1 + (now.speedMS * MOTION.shutterS * SNOW.driving.streak) / now.sizeM), scale, scale)));
        else list.push(new Matrix4().makeTranslation(now.x, now.y, now.z).multiply(turn.makeRotationY(now.turn)).multiply(turn.makeRotationZ(now.roll + now.rock)).multiply(turn.makeScale(scale, scale, scale)));
        shown += 1;
      }
    }
    last = { flakes: asked, shown, draws: 0, driving };
  };
  return {
    passes: GLASS_PASSES,
    draw(pass: PartPass) {
      if (pass.objects.length === 0) return;
      if (placedFor !== pass.frame) { place(pass.frame, pass.objects); placedFor = pass.frame; }
      let draws = 0;
      for (const [make, places] of groups) {
        if (places.length === 0) continue;
        const { dress } = dressOf(make);
        for (let from = 0; from < places.length; from += SNOW.perDraw) {
          const some = places.slice(from, from + SNOW.perDraw);
          while (some.length < SNOW.perDraw) some.push(none);
          dress.draw(pass, model, some);
          draws += 1;
        }
      }
      last.draws = draws;
    },
    info: () => ({ part: 'snow', ...last, trianglesEach: { large: dresses.get('large')?.triangles ?? 0, small: dresses.get('small')?.triangles ?? 0, driving: dresses.get('driving')?.triangles ?? 0 } }),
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
export function iceShown(slots: readonly IceSlot[], object: WorldObject, reduced: boolean, loopS: number): { list: IceSlot[]; stoppedS: number; startedS: number } {
  const births = rainBirths(object, { loopSeconds: loopS });
  const some = slots.slice(0, Math.round((ICE.fall.count * births.countK) / rateK(ICE.fall.atMmH)));
  let pellets = 0;
  const list = reduced ? some.filter((slot) => !slot.pellet || (pellets++ * ICE.pellet.reduced.countK) % 1 === 0) : some;
  return { list, stoppedS: births.stoppedS, startedS: births.startedS };
}

/** The plate of ice a frame carries, as the sea's pass reads it (the object of the part `ice-plate`; its top by the water's own named thickness): no plate, a radius of 0. */
export function icePlateOf(objects: readonly WorldObject[]): IcePlate {
  const plate = objects.find((object) => object.part === 'ice-plate');
  if (!plate) return { x: 0, z: 0, r: 0, top: 0 };
  const r = 0.5 * plate.box[0] * plate.at.scale[0];
  return { x: plate.at.position[0], z: plate.at.position[2], r, top: ICE_PLATE.thick * r };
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
      const mesh = flakesMesh(ICE_MAKES[make], 'small', ICE.perDraw), glass = make === 'frost' ? SNOW.glass : ICE.glass, frost = SNOW.glass.frost;
      one = dressGlass(context.renderer, mesh, { body: 'solid', grade: 'light', floorM: glass.floorM, rim: glass.rim, rimThin: glass.rimThin, blur: glass.blur, edgeCoverPx: glass.edgeCoverPx, glint: { ...glass.glint }, reachM: glass.reachM, milk: { lobes: [[0, 0, 0, frost.massM]] as const, sigmaPerM: frost.perM, tileM: 1, noise: 0, bright: frost.bright, cover: make === 'frost' ? frost.cover : ICE.glass.cover, sun: frost.sun, fill: frost.fill, facet: frost.facet } });
      dresses.set(make, one);
    }
    return one;
  };
  const groups = new Map<IceMake, Matrix4[]>([['clear', []], ['frost', []]]);
  const none = new Matrix4().makeScale(0, 0, 0), model = new Matrix4(), turn = new Matrix4();
  let placedFor: WorldFrame | null = null, last = { slots: 0, shown: 0, beads: 0, draws: 0, plate: false };
  const put = (body: IceBody): void => {
    if (!(body.grown > 0)) return;
    const make: IceMake = body.frost ? 'frost' : 'clear', k = (body.wideM / ICE_MAKES[make]) * body.grown;
    groups.get(make)!.push(new Matrix4().makeTranslation(body.x, body.y, body.z).multiply(turn.makeScale(k, k * body.high, k)));
  };
  const place = (frame: WorldFrame, objects: readonly WorldObject[]): void => {
    for (const list of groups.values()) list.length = 0;
    const loop = (((frame.motionBars / MOTION.loopBars) % 1) + 1) % 1, reduced = frame.reducedMotion === true, plate = icePlateOf(frame.objects);
    let asked = 0, shown = 0, lying = 0;
    for (const object of objects) {
      const box = snowBox(object);
      if (!(box.top > 0) || !(box.w > 0)) continue;
      const { list, stoppedS, startedS } = iceShown(slots, object, reduced, loopS);
      asked += list.length;
      for (const slot of list) {
        const now = iceAt(slot, loop, loopS, box, plate, MOTION.S, reduced);
        // Born while the births went on (MOTION 9.1, 9.2): what is in the air finishes, none is born after the stop or before the start.
        if (now.ageS < Math.min(stoppedS, loopS) || now.ageS > startedS) continue;
        for (const body of now.bodies) put(body);
        shown += now.bodies.length > 0 ? 1 : 0;
      }
      if (plate.r > 0) for (const bead of beads) { put(beadAt(bead, plate)); lying += 1; }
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

/** Gives the weather's built parts their drawers. */
export function registerWeatherParts(register: (name: string, factory: PartFactory) => void): void {
  register('snow', createSnowDrawer);
  register('ice-fall', createIceFallDrawer);
}
