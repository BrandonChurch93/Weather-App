// WHAT STANDS INSIDE A JAR OF PLACES (kit/spec/MOTION.md 7.5 and 12.6, approved 16): the weather of the jar's own place.
// The stage's two boxes of the part `dome-weather` say where: the body's in the upper middle, the fall's from its base
// to the plate. Nothing here has a body of its own make: each is another seat's drawer BY IMPORT, asked by a part's name.
//   a cloud of vapour (the fog's, the storm's): the vapour's free body, its rows `jar-puff` and `jar-thunder`;
//   an icon of the place's code: the family's icons drawer, or the small things' where the family has no body of the code;
//   the rain under a wet body: the rain's own boxed fall (one a frame, as the rain draws);
//   the storm's bolt: the world's channel (../light/bolt.ts);
//   the air (the fog, a mist at the foot): the valleys' lines (./valleys.ts), a body of this file's own make (airMesh);
//   the small lights inside (the storm's, the sun's): light()'s near lights, a group of their own in the stated order
//     (../light/near.ts), entered in the frame's first pass, so the plate and the glass take the weather's light.
import { Matrix4, Vector2 } from 'three';
import { createBolt } from '../light/bolt';
import { setNear, type NearLight } from '../light/bodies';
import { createIconsDrawer, glassHere, makeOf } from '../family/index';
import { createDomeWeatherDrawer } from '../small/index';
import type { PartDrawer, PartFactory } from '../index';
import type { AppConfig } from '../../core/config';
import type { WorldObject } from '../../core/frame';
import { glassOfFrame } from '../glass/dress';
import { createVapourBody, type BodyGiven, type VapourBody } from '../vapour/body';
import { bodyModel, bodyShapeOf } from '../vapour/parts';
import { VAPOUR } from '../vapour/settings';
import { drawnSize, warmScene } from './door';
import { JARS } from './settings';
import { drawValleys, type ValleyRibbons, type ValleysDrawn } from './valleys';

/** The stage's part of the two boxes; this file's drawer of it draws the bolt and enters the lights. */
export const DOME_WEATHER = 'dome-weather';
/** The family's word for a code it has no body of: such a code's icon is the small things'. */
const UNBUILT = 'unbuilt-code-bead';
/** The parts a jar's inside may stage beside the two boxes: the scene names them with its own. */
export const JAR_PARTS = [JARS.icons, JARS.iconsSmall, ...Object.values(JARS.clouds).map((cloud) => cloud.part), 'rain'] as const;

/**
 * Stages what a jar holds, after the stage's two boxes (the last two of `objects`: the body's, then the fall's). With
 * no kind the jar stands empty. `code`: the place's icon as the values hold it (no string: no icon); `jarWidthM`: the jar's width; `kinds`: the config's kinds,
 * for the kind's rain: a kind that rains and holds no cloud of vapour has the fall. A kind of JARS.inside holds that
 * code's body in place of its place's own (the rainbow's jar: the rain's cloud, and no bow).
 */
export function stageJarInside(objects: WorldObject[], code: unknown, jarWidthM: number, kinds: AppConfig['kinds']): void {
  const body = objects[objects.length - 2], fall = objects[objects.length - 1], kind = body.values.kind;
  if (typeof kind !== 'string') return;
  const put = (name: string, part: string, from: WorldObject, box: WorldObject['box'], values: WorldObject['values']) => objects.push({ ...from, id: body.id.replace(/weather$/, name), part, box, values });
  const cloud = (JARS.clouds as Record<string, { part: string; wide: number; high: number }>)[kind];
  // The code the jar's icon is made of: the place's own, or the kind's own where it has one (JARS.inside); with no code of the place, none.
  const shown = typeof code === 'string' ? (JARS.inside as Record<string, string>)[kind] ?? code : code;
  if (cloud) put('cloud', cloud.part, body, [jarWidthM * cloud.wide, jarWidthM * cloud.high, body.box[2]], {});
  else if (typeof shown === 'string') put('icon', (makeOf(shown) ?? UNBUILT) === UNBUILT ? JARS.iconsSmall : JARS.icons, body, body.box, { index: body.values.index, code: shown });
  const rateMmH = kinds[kind]?.rateMmH;
  if (!cloud && rateMmH && !objects.some((one) => one.part === 'rain')) put('rain', 'rain', fall, [body.box[0] * JARS.rain.wide, fall.box[1], body.box[0] * JARS.rain.deep], { gapM: fall.box[1], rateMmH, drop: JARS.rain.drop, born: JARS.rain.born });
}

/** The jars' icons, each seat's drawer under the jar's own part name. */
export const jarIconsPart: PartFactory = (context) => createIconsDrawer(context, JARS.icons);
export const jarIconsSmallPart: PartFactory = (context) => createDomeWeatherDrawer(context, JARS.iconsSmall);

/** The jars' fall boxes among a frame's objects: the lights and the bolt are placed by them. */
const falls = (objects: readonly WorldObject[]): WorldObject[] => objects.filter((one) => one.part === DOME_WEATHER && one.values.piece === 'fall');

/** The jars' lights of a frame: one for each jar whose kind has one, `at` of the fall's box up from the plate. */
function jarLights(objects: readonly WorldObject[]): NearLight[] {
  return falls(objects).flatMap((one) => {
    const L = (JARS.lights as Record<string, { colour: readonly [number, number, number]; at: number }>)[String(one.values.kind)], [x, y, z] = one.at.position;
    return L ? [{ centreM: [x, y + (L.at - 0.5) * one.box[1], z], radiusM: JARS.lightRadiusM, colour: [L.colour[0] * glassHere(one), L.colour[1] * glassHere(one), L.colour[2] * glassHere(one)] }] : [];
  });
}
/** How many places the jars' lights ask for this frame (the pipeline opens the book with it). */
export const jarLightsAsked = (objects: readonly WorldObject[]): number => jarLights(objects).length;

/** A kind's air: its top as a share of the jar's height, its colour in the frame's horizon light, and its form (JARS.air.mist's words). */
export type Air = { top: number; colour: readonly [number, number, number]; cover: readonly number[]; fall: number; lift: number; lump: number; round: number; rise: number; edge: number; most: number; bumps: number };

/** The air a jar of this kind holds: the kind's own, or the wet one of a kind that rains; none for any other kind, and none where its top is 0. */
export function airOfKind(kind: unknown, kinds: AppConfig['kinds']): Air | undefined {
  const A = JARS.air, own: Partial<Air> | undefined = (A.kinds as Record<string, Partial<Air>>)[String(kind)] ?? (kinds[String(kind)]?.rateMmH ? A.wet : undefined);
  return own?.top ? ({ ...A.mist, ...own } as Air) : undefined;
}

/**
 * THE AIR IN A JAR (approved 16): half walls inside the jar's own, one inside another, from the plate up, their open
 * side away from the eye (the drawer turns the body to the eye), drawn as one body by the valleys' program
 * (./valleys.ts: no text of its own), a light laid over the frame. A wall is nothing at its top, which goes up and
 * down along it (JARS.air): a mist is thickest at the plate and lumped, a mound; the fog's and the haze's bodies are
 * as wide as the jar, soft at the top, which stands in a few low heads (`bumps`). The outer wall is whole from side to
 * side, or thins toward its two ends by the form's `edge` (the fog's, the haze's); an inner one thins to nothing at
 * its two sides, and sooner by the same `edge`, so that no wall's end is seen as an upright line. A body with `most`
 * over 1 is drawn in its own hue (./valleys.ts).
 */
export function airMesh(widthM: number, heightM: number, of: Air): ValleyRibbons {
  const A = JARS.air, n = A.steps, R = widthM / 2, position: number[] = [], across: number[] = [], index: number[] = [];
  A.rings.forEach((ring, wall) => {
    for (let i = 0; i <= n; i++) {
      const t = (Math.PI * i) / n, side = Math.sin(t) ** (wall ? 1 + of.edge : of.edge);
      const wave = (turns: number, k: number): number => Math.sin(turns * 2 * t + wall * A.phase[0] + k * A.phase[1]);
      // The top's lift: a mist's goes by the way along its wall, each wall's begun apart; a body with `bumps` has that many round
      // heads from glass to glass, the three walls' nearly one over another, so they are seen as heads and do not cancel.
      const heads = of.bumps ? Math.sin(Math.PI * of.bumps * (ring * Math.cos(t) + 1) + wall * A.lean) : wave(A.waves[0], 0);
      const top = Math.min(heightM - R, of.top * heightM * A.tops[wall]! * (1 + of.lift * heads) * Math.sin(t) ** of.round);
      for (let j = 0; j <= A.rows; j++) {
        const up = j / A.rows, cover = of.cover[wall]! * side * (1 - up) ** of.fall * (1 + up * (of.rise + of.lump * wave(A.waves[1], j))), first = position.length / 3, next = first + A.rows + 1;
        position.push(ring * R * Math.cos(t), top * up, ring * R * Math.sin(t));
        // A cover (0 nothing, 1 whole) as the program takes it: how far across a line the place lies.
        across.push(Math.sqrt(1 - Math.sqrt(Math.min(1, Math.max(0, cover)))));
        if (i < n && j < A.rows) index.push(first, first + 1, next + 1, first, next + 1, next);
      }
    }
  });
  const at = new Float32Array(position);
  return { position: at, middle: at, along: new Float32Array(at.length), across: new Float32Array(across), index: new Uint32Array(index), pieces: n };
}

/** A number from 0 to 1 told by a drop's number and a second one alone: the same every time (no chance in it). */
const told = (i: number, k: number): number => { const s = Math.sin(i * 127.1 + k * 311.7) * 43758.5453; return s - Math.floor(s); };

/** How many drops stand on the glass of a jar of this kind (JARS.drops): more on the jar of a kind that rains. */
export function dropsOfKind(kind: unknown, kinds: AppConfig['kinds']): number {
  return kinds[String(kind)]?.rateMmH ? JARS.drops.wet : JARS.drops.count;
}

/**
 * The drops on a jar's glass (JARS.drops), about the jar's foot in the jar's own measure, turned to the eye by the
 * drawer like the air: `count` small dots on the near half of the wall, each a middle and four corners, whole at the
 * middle and nothing at the corners, drawn by the valleys' program as one body. Above the straight wall a drop
 * stands on the round of the top.
 */
export function dropsMesh(widthM: number, heightM: number, count: number): ValleyRibbons {
  const D = JARS.drops, R = widthM / 2, position: number[] = [], across: number[] = [], index: number[] = [];
  const middle = Math.sqrt(1 - Math.sqrt(D.cover));
  for (let i = 0; i < count; i++) {
    const t = Math.PI * (D.sides + (1 - 2 * D.sides) * told(i, 1)), y = heightM * (D.from + (D.to - D.from) * told(i, 2));
    const over = Math.max(0, y - (heightM - R)), r = D.ring * Math.sqrt(Math.max(0, R * R - over * over));
    const half = (D.sizeM[0] + (D.sizeM[1] - D.sizeM[0]) * told(i, 3) ** 2) / 2, high = half * D.tall, first = position.length / 3;
    const x = r * Math.cos(t), z = r * Math.sin(t), ax = Math.sin(t) * half, az = -Math.cos(t) * half; // toward the eye's right: the four faces turn to the eye
    position.push(x, y, z, x - ax, y - high, z - az, x + ax, y - high, z + az, x + ax, y + high, z + az, x - ax, y + high, z - az);
    across.push(middle, 1, 1, 1, 1);
    index.push(first, first + 1, first + 2, first, first + 2, first + 3, first, first + 3, first + 4, first, first + 4, first + 1);
  }
  const at = new Float32Array(position);
  return { position: at, middle: at, along: new Float32Array(at.length), across: new Float32Array(across), index: new Uint32Array(index), pieces: count };
}

/**
 * How far a jar's weather is its own vapour, 0 to 1: under an arrival of JARS.vapour's ways, the vapour gathered where
 * its glass is not clear, by its opacity; whole glass, no arrival or another way: none. The fall's box has none.
 */
export function vapourOf(one: Pick<WorldObject, 'arrival' | 'values'>): number {
  const a = one.arrival;
  if (!a || one.values.piece === 'fall' || !(JARS.vapour.ways as readonly string[]).includes(a.way)) return 0;
  const unit = (v: number) => Math.min(1, Math.max(0, v));
  return unit(a.vapour) * (1 - unit(a.glass)) * unit(a.opacity);
}

export const domeInsidePart: PartFactory = (context): PartDrawer => {
  const bolts = new Map<string, ReturnType<typeof createBolt>>(), size = new Vector2();
  const airs = new Map<string, ValleysDrawn>(), model = new Matrix4();
  /** The air of a jar's kind and height: one body a kind and a height, made where there is none; a jar whose kind holds no air has none. */
  const airOf = (jar: WorldObject): ValleysDrawn | undefined => {
    const of = airOfKind(jar.values.kind, context.config.kinds), key = jar.values.kind + ' ' + jar.box[1];
    let air = airs.get(key);
    if (of && !air) airs.set(key, (air = drawValleys(context.renderer, airMesh(jar.box[0], jar.box[1], of), { widthM: 0, liftM: 0, cuts: 1, colour: of.colour, gain: 1, leastPx: 1, over: true, most: of.most })));
    return air;
  };
  /** The drops on a jar's glass: one body a count and a jar's size, made where there is none. */
  const dropsOf = (jar: WorldObject): ValleysDrawn => {
    const count = dropsOfKind(jar.values.kind, context.config.kinds), key = 'drops ' + count + ' ' + jar.box[0] + ' ' + jar.box[1];
    let drops = airs.get(key);
    if (!drops) airs.set(key, (drops = drawValleys(context.renderer, dropsMesh(jar.box[0], jar.box[1], count), { widthM: 0, liftM: 0, cuts: 1, colour: JARS.drops.colour, gain: 1, leastPx: 1, over: true })));
    return drops;
  };
  // THE WEATHER'S OWN VAPOUR (JARS.vapour): the vapour's free body of the row named, one a weather under its vapour, in the
  // weather's own box (the vapour's own drawer and shape, ../vapour/parts.ts; nothing of this file's make).
  const puffRow = VAPOUR.bodies[JARS.vapour.row], puffs = new Map<string, { body: VapourBody; given: BodyGiven; key: string }>();
  const puffGiven = (one: WorldObject): BodyGiven => {
    const V = JARS.vapour, box = { ...one, box: [one.box[0] * V.wide, one.box[1] * V.high, one.box[2] * V.deep] as WorldObject['box'] }, shape = bodyShapeOf(box, puffRow?.masses ?? []);
    return { boxM: [shape.widthM, shape.heightM, box.box[2] * one.at.scale[2]], masses: shape.lobes };
  };
  let puffDraws = 0;
  const jars = (objects: readonly WorldObject[]) => objects.filter((one) => one.part === 'domes');
  let draws = 0, lights = 0;
  /** A storm jar's channel, laid from the body's belly to the plate by the size of what is drawn into; made where there is none. */
  const boltOf = (one: WorldObject, here: number) => {
    let bolt = bolts.get(one.id);
    if (!bolt) bolts.set(one.id, (bolt = createBolt()));
    const [x, y, z] = one.at.position, h = one.box[1], B = JARS.bolt;
    drawnSize(context.renderer, size);
    bolt.set({ seed: context.seed, startBars: B.shape, top: [x - B.sideM, y + (B.topShare - 0.5) * h, z], foot: [x + B.sideM, y - h / 2, z], share: B.share * here, grown: 1, exposure: 1, widthPx: size.x, heightPx: size.y, wide: B.wide });
    return bolt;
  };
  const struck = (objects: readonly WorldObject[]) => falls(objects).filter((one) => one.values.kind === JARS.bolt.kind);
  return {
    // `stamp` is the frame's first pass: the lights are entered there, before any body reads them.
    passes: ['stamp', 'behind', 'glass'],
    draw(pass) {
      if (pass.name === 'stamp') {
        const near = jarLights(pass.objects);
        lights = near.length;
        if (pass.shared.near) setNear(pass.shared.near, near);
        puffDraws = 0;
        return;
      }
      // The weather's own vapour, behind the jar's glass: the thing chosen, handed on as the jar's weather under its vapour, is still there.
      if (pass.name === 'behind') {
        if (puffRow?.masses) for (const one of pass.objects) {
          const share = vapourOf(one);
          if (share <= 0) continue;
          const key = [...one.box, ...one.at.scale].join(' ');
          let puff = puffs.get(one.id);
          if (!puff) puffs.set(one.id, (puff = { body: createVapourBody(context, JARS.vapour.row), given: puffGiven(one), key }));
          else if (puff.key !== key) { puff.given = puffGiven(one); puff.key = key; }
          puff.given.arrival = { glass: 1, vapour: share, opacity: 1 };
          if (puff.body.draw(pass, bodyModel(one, model), puff.given)) puffDraws += puff.body.info().draws;
        }
        return;
      }
      draws = 0;
      // The air first, each jar's turned to the eye about the upright, then the storm's channel over it.
      const light = glassOfFrame(context.renderer)?.uHorizonLight?.value as ArrayLike<number> | undefined, eye = pass.camera.position;
      if (light) for (const jar of jars(pass.frame.objects)) {
        const [x, y, z] = jar.at.position, air = airOf(jar);
        if (air) { air.draw(pass.camera, model.makeRotationY(Math.atan2(eye.x - x, eye.z - z)).setPosition(x, y - jar.box[1] / 2, z), glassHere(jar), undefined, light); draws += 1; }
      }
      // Then the drops on each jar's glass, over its air and what stands inside.
      if (light) for (const jar of jars(pass.frame.objects)) {
        const [x, y, z] = jar.at.position;
        dropsOf(jar).draw(pass.camera, model.makeRotationY(Math.atan2(eye.x - x, eye.z - z)).setPosition(x, y - jar.box[1] / 2, z), glassHere(jar), undefined, light); draws += 1;
      }
      // The channel's light goes by its own jar's glass (the stage's line, Dec 11, 2026: a leaving jar's fall is handed whole to the half, and its bolt stood alone over the sea).
      for (const one of struck(pass.objects)) {
        const jar = jars(pass.frame.objects).find((each) => each.values.index === one.values.index), here = jar ? glassHere(jar) ** JARS.bolt.ease : 0;
        // No light, no draw: told a share of 0 the bolt writes nothing, and drawn all the same it showed what it was told last,
        // so a frame's bolt hung on the frame before it (SEEN Dec 12, 2026: the rest's whole bolt at instant 116 of Places to Now).
        if (here <= 0) continue;
        const bolt = boltOf(one, here); bolt.mirrored(false); context.renderer.render(bolt.scene, pass.camera); draws += 2; }
    },
    // THE DOOR (kit/03-METHOD.md part 16): a jar's air is made by the valleys' own door, one body a call; a storm jar's
    // channel is laid and drawn once where nothing is seen (./door.ts), one jar a call, so its buffers and its two
    // programs are made behind the cover and a frame only fills them.
    warmBuffers(_renderer, _layout, frame) {
      for (const jar of jars(frame?.objects ?? [])) if (airOf(jar)?.warm()) return true;
      for (const jar of jars(frame?.objects ?? [])) if (dropsOf(jar).warm()) return true;
      const next = struck(frame?.objects ?? []).find((one) => !bolts.has(one.id));
      if (!next) return false;
      warmScene(context.renderer, boltOf(next, 1).scene);
      return true;
    },
    info: () => ({ draws: draws + puffDraws, lights }),
    dispose: () => { bolts.forEach((bolt) => bolt.dispose()); airs.forEach((air) => air.dispose()); puffs.forEach((puff) => puff.body.dispose()); puffs.clear(); },
  };
};
