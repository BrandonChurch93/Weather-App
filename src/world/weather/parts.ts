// The weather's built parts, registered with the world (src/world/index.ts, the seam the lead granted Dec 6, 2026,
// 3:29 PM MT). The snow: the part of this name of the kinds that carry it (the falling snow, and the blizzard's driving snow by
// the object's own wind), drawn as small glass bodies through the glass's own dress (src/world/glass/dress.ts), so
// it reads the same picture behind, the same panorama and the same light() as every other glass. No lamp, no tint.
import { Matrix4 } from 'three';
import type { WorldFrame, WorldObject } from '../../core/frame';
import { dressGlass, GLASS_PASSES, type GlassDress } from '../glass/dress';
import type { PartContext, PartDrawer, PartFactory, PartPass } from '../index';
import { MOTION } from '../shared/motion';
import { rainBirths } from './births';
import { flakesMesh } from './flake';
import { SNOW } from './settings';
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
const MAKES: Record<Make, { sizeM: number; barbs: boolean }> = {
  large: { sizeM: middle(SNOW.large.sizeM), barbs: true },
  small: { sizeM: middle(SNOW.small.sizeM), barbs: false },
  driving: { sizeM: middle(SNOW.driving.sizeM), barbs: false },
};

/** The snow's drawer. */
export function createSnowDrawer(context: PartContext): PartDrawer {
  const loopS = MOTION.loopBars * MOTION.beatsPerBar * context.config.motion.liveBeatSeconds;
  const flakes = buildFlakes(context.seed, loopS);
  const dresses = new Map<Make, { dress: GlassDress; triangles: number }>();
  const dressOf = (make: Make) => {
    let one = dresses.get(make);
    if (!one) {
      const mesh = flakesMesh(MAKES[make].sizeM, MAKES[make].barbs, SNOW.perDraw, make === 'driving'), glass = SNOW.glass;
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

/** Gives the weather's built parts their drawers. */
export function registerWeatherParts(register: (name: string, factory: PartFactory) => void): void {
  register('snow', createSnowDrawer);
}
