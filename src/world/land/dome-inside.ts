// WHAT STANDS INSIDE A JAR OF PLACES (kit/spec/MOTION.md 7.5 and 12.6, approved 16): the weather of the jar's own place.
// The stage's two boxes of the part `dome-weather` say where: the body's in the upper middle, the fall's from its base
// to the plate. Nothing here has a body of its own make: each is another seat's drawer BY IMPORT, asked by a part's name.
//   a cloud of vapour (the fog's, the storm's): the vapour's free body, its rows `jar-puff` and `jar-thunder`;
//   an icon of the place's code: the family's icons drawer, or the small things' where the family has no body of the code;
//   the rain under a wet body: the rain's own boxed fall (one a frame, as the rain draws);
//   the storm's bolt: the world's channel (../light/bolt.ts);
//   the small lights inside (the storm's, the sun's): light()'s near lights, a group of their own in the stated order
//     (../light/near.ts), entered in the frame's first pass, so the plate and the glass take the weather's light.
import { Vector2 } from 'three';
import { createBolt } from '../light/bolt';
import { setNear, type NearLight } from '../light/bodies';
import { createIconsDrawer, makeOf } from '../family/index';
import { createDomeWeatherDrawer } from '../small/index';
import type { PartDrawer, PartFactory } from '../index';
import type { AppConfig } from '../../core/config';
import type { WorldObject } from '../../core/frame';
import { warmScene } from './door';
import { JARS } from './settings';

/** The stage's part of the two boxes; this file's drawer of it draws the bolt and enters the lights. */
export const DOME_WEATHER = 'dome-weather';
/** The parts a jar's inside may stage beside the two boxes: the scene names them with its own. */
export const JAR_PARTS = [JARS.icons, JARS.iconsSmall, ...Object.values(JARS.clouds).map((cloud) => cloud.part), 'rain'] as const;

/**
 * Stages what a jar holds, after the stage's two boxes (the last two of `objects`: the body's, then the fall's). With
 * no kind the jar stands empty. `code`: the place's icon; `jarWidthM`: the jar's width; `kinds`: the config's kinds,
 * for the kind's rain: a kind that rains and holds no cloud of vapour has the fall.
 */
export function stageJarInside(objects: WorldObject[], code: string | null, jarWidthM: number, kinds: AppConfig['kinds']): void {
  const body = objects[objects.length - 2], fall = objects[objects.length - 1], kind = body.values.kind;
  if (typeof kind !== 'string') return;
  const put = (name: string, part: string, from: WorldObject, box: WorldObject['box'], values: WorldObject['values']) => objects.push({ ...from, id: body.id.replace(/weather$/, name), part, box, values });
  const cloud = (JARS.clouds as Record<string, { part: string; wide: number; high: number }>)[kind];
  if (cloud) put('cloud', cloud.part, body, [jarWidthM * cloud.wide, jarWidthM * cloud.high, body.box[2]], { windMph: JARS.windMph });
  else if (code !== null) put('icon', ['built', 'moon', 'stars'].includes(String(makeOf(code))) ? JARS.icons : JARS.iconsSmall, body, body.box, { index: body.values.index, code });
  const rateMmH = kinds[kind]?.rateMmH;
  if (!cloud && rateMmH && !objects.some((one) => one.part === 'rain')) put('rain', 'rain', fall, [body.box[0] * JARS.rain.wide, fall.box[1], body.box[0] * JARS.rain.deep], { gapM: fall.box[1], rateMmH });
}

/** The jars' icons, each seat's drawer under the jar's own part name. */
export const jarIconsPart: PartFactory = (context) => createIconsDrawer(context, JARS.icons);
export const jarIconsSmallPart: PartFactory = (context) => createDomeWeatherDrawer(context, JARS.iconsSmall);

/** The fall's boxes of the jars whose kind has a light or a bolt. */
const falls = (objects: readonly WorldObject[]): WorldObject[] => objects.filter((one) => one.values.piece === 'fall' && typeof one.values.kind === 'string');
const lightOfKind = (one: WorldObject) => (JARS.lights as Record<string, { colour: readonly [number, number, number]; at: number }>)[String(one.values.kind)];

/** The jars' lights of a frame: one for each jar whose kind has one, `at` of the fall's box up from the plate. */
function jarLights(objects: readonly WorldObject[]): NearLight[] {
  return falls(objects).filter(lightOfKind).map((one) => {
    const L = lightOfKind(one), [x, y, z] = one.at.position;
    return { centreM: [x, y + (L.at - 0.5) * one.box[1], z], radiusM: JARS.lightRadiusM, colour: [...L.colour] };
  });
}
/** How many places the jars' lights ask for this frame (the pipeline opens the book with it). */
export const jarLightsAsked = (objects: readonly WorldObject[]): number => jarLights(objects).length;

export const domeInsidePart: PartFactory = (context): PartDrawer => {
  const bolts = new Map<string, ReturnType<typeof createBolt>>(), size = new Vector2();
  let draws = 0, lights = 0;
  /** A storm jar's channel, laid from the body's belly to the plate by the size of what is drawn into; made where there is none. */
  const boltOf = (one: WorldObject) => {
    let bolt = bolts.get(one.id);
    if (!bolt) bolts.set(one.id, (bolt = createBolt()));
    const [x, y, z] = one.at.position, h = one.box[1], B = JARS.bolt, target = context.renderer.getRenderTarget();
    if (target) size.set(target.width, target.height); else context.renderer.getDrawingBufferSize(size);
    bolt.set({ seed: context.seed, startBars: B.shape, top: [x - B.sideM, y + (B.topShare - 0.5) * h, z], foot: [x + B.sideM, y - h / 2, z], share: B.share, grown: 1, exposure: 1, widthPx: size.x, heightPx: size.y, wide: B.wide });
    return bolt;
  };
  const struck = (objects: readonly WorldObject[]) => falls(objects).filter((one) => (JARS.bolt.kinds as readonly string[]).includes(String(one.values.kind)));
  return {
    // `stamp` is the frame's first pass: the lights are entered there, before any body reads them.
    passes: ['stamp', 'glass'],
    draw(pass) {
      if (pass.name === 'stamp') {
        const near = jarLights(pass.objects);
        lights = near.length;
        if (pass.shared.near) setNear(pass.shared.near, near);
        return;
      }
      draws = 0;
      for (const one of struck(pass.objects)) { const bolt = boltOf(one); bolt.mirrored(false); context.renderer.render(bolt.scene, pass.camera); draws += 2; }
    },
    // THE DOOR (kit/03-METHOD.md part 16): a storm jar's channel is laid and drawn once where nothing is seen (./door.ts),
    // one jar a call, so its buffers and its two programs are made behind the cover and a frame only fills them.
    warmBuffers(_renderer, _layout, frame) {
      const next = struck((frame?.objects ?? []).filter((one) => one.part === DOME_WEATHER)).find((one) => !bolts.has(one.id));
      if (!next) return false;
      warmScene(context.renderer, boltOf(next).scene);
      return true;
    },
    info: () => ({ draws, lights }),
    dispose() { for (const bolt of bolts.values()) bolt.dispose(); bolts.clear(); },
  };
};
