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
import { cloudFootOver, createIconsDrawer, glassHere, makeOf } from '../family/index';
import { createDomeWeatherDrawer } from '../small/index';
import { RAIN } from '../weather/settings';
import type { PartDrawer, PartFactory } from '../index';
import type { AppConfig } from '../../core/config';
import type { WorldObject } from '../../core/frame';
import { glassOfFrame } from '../glass/dress';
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
export function stageJarInside(objects: WorldObject[], code: unknown, jarWidthM: number, kinds: AppConfig['kinds'], eye?: readonly [number, number, number]): void {
  const body = objects[objects.length - 2], fall = objects[objects.length - 1], kind = body.values.kind;
  if (typeof kind !== 'string') return;
  const put = (name: string, part: string, from: WorldObject, box: WorldObject['box'], values: WorldObject['values']) => objects.push({ ...from, id: body.id.replace(/weather$/, name), part, box, values });
  const cloud = (JARS.clouds as Record<string, { part: string; wide: number; high: number }>)[kind];
  // The code the jar's icon is made of: the place's own, or the kind's own where it has one (JARS.inside); with no code of the place, none.
  const shown = typeof code === 'string' ? (JARS.inside as Record<string, string>)[kind] ?? code : code;
  // ONE RAIN IN A JAR (the family's line, the lead's D1350, Dec 13, 2026): the jar that gets the rain's fall hands its icon `drops: 0`, and the family's drawer then leaves the icon's own
  // drops out: MEASURED before it, three drops of the icon stood over the fall and hung on under the cloud after the fall had left. A rainy code in a jar with no fall keeps its drops.
  const rateMmH = kinds[kind]?.rateMmH, wet = !cloud && !!rateMmH && !objects.some((one) => one.part === 'rain');
  if (cloud) put('cloud', cloud.part, body, [jarWidthM * cloud.wide, jarWidthM * cloud.high, body.box[2]], {});
  else if (typeof shown === 'string') put('icon', (makeOf(shown) ?? UNBUILT) === UNBUILT ? JARS.iconsSmall : JARS.icons, body, body.box, { index: body.values.index, code: shown, ...(wet ? { drops: 0 } : {}) });
  // THE FALL STARTS AT THE CLOUD'S FOOT (LAB, the family's line, the lead's D1431 item 1, Dec 13, 2026; RAIN's measure on approved iPad 16: about 25 px of bare air between our cloud's foot and the
  // fall's first drops, where the picture's streaks start at the foot). The fall hung from the base of the body's box and the cloud's foot stands over that base: the fall's box now reaches up to the foot.
  const foot = wet && typeof shown === 'string' ? cloudFootOver(shown, body.box[0] * body.at.scale[0]) : null;
  // THE BEADS HANG INSIDE THE CLOUD (LAB, the family's line, the lead's D1526 b, Dec 13, 2026). A drop swells as a bead at the top of its box before it lets go (the rain's hang), so the beads of
  // every drop stood in one row under the foot with their bodies overlapping (MEASURED on iPad at rest: 6 to 10 of the 7 to 15 drops in the first 20 px; main's row alike, 55 px lower). The box's
  // top stands HANG_IN_M over the foot, a bead's own length and the foot's wave: the cloud is drawn over the beads and a drop is first seen falling out of the foot, as the picture's streaks are.
  const HANG_IN_M = 0.08;
  const lift = foot === null ? 0 : Math.max(0, foot + HANG_IN_M + (body.box[1] * body.at.scale[1]) / 2) / fall.at.scale[1], tall = fall.box[1] + lift;
  // THE LIFTED FALL KEEPS ITS WIDTH (LAB, the family's line, the lead's D1526 b, Dec 13, 2026). The rain is born across RAIN.box.under of what it hangs from, and it finds that by two faces that
  // meet (../weather/setup.ts, rainHeld). Lifted to the foot, the fall's top meets no face, the rule finds nothing and the drops were born across that share of the fall's OWN box: MEASURED on iPad,
  // the fall 103 px wide for main's 136 and 6 to 9 drops overlapping in the first 20 px under the foot. So a lifted fall's box is as wide as the body's and its depth the old one over that share:
  // the drops are born across what they were born across before the lift. Their count, size, hang and form are not touched here (the rain's and JARS.rain).
  const wide = lift === 0 ? body.box[0] * JARS.rain.wide : body.box[0], deep = (body.box[0] * JARS.rain.deep) / (lift === 0 ? 1 : RAIN.box.under);
  // THE LIFTED FALL STANDS BEHIND THE CLOUD'S FACE, ALONG THE EYE'S LINE (LAB CELL 2, the family's line, the lead's D1647 item 4 and D1654 item 3, Dec 14, 2026; lab only). The cloud is a flat face in the
  // middle of the body's depth and the fall's box stood about that middle: a bead born in the box's near half hung in front of the face (MEASURED on Desktop: white bits on the foot's line). Cell 1 set the
  // box back along world z and the fall stood off the cloud's middle by sight (28, 17 and 8 px). Here it goes back half its depth along the line from the eye (`eye`, the scene's; none: world z) through the body's middle.
  const behindM = lift === 0 ? 0 : (deep * fall.at.scale[2]) / 2, away = eye ? body.at.position.map((one, axis) => one - eye[axis]) : [0, 0, -1], far = Math.hypot(...away) || 1;
  const from = lift === 0 ? fall : { ...fall, at: { ...fall.at, position: [fall.at.position[0] + (behindM * away[0]) / far, fall.at.position[1] + (lift * fall.at.scale[1]) / 2 + (behindM * away[1]) / far, fall.at.position[2] + (behindM * away[2]) / far] as [number, number, number] } };
  if (wet && rateMmH) put('rain', 'rain', from, [wide, tall, deep], { gapM: tall, rateMmH, drop: JARS.rain.drop, born: JARS.rain.born });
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
    passes: ['stamp', 'glass'],
    draw(pass) {
      if (pass.name === 'stamp') {
        const near = jarLights(pass.objects);
        lights = near.length;
        if (pass.shared.near) setNear(pass.shared.near, near);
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
    info: () => ({ draws, lights }),
    dispose: () => { bolts.forEach((bolt) => bolt.dispose()); airs.forEach((air) => air.dispose()); },
  };
};
