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

/**
 * LAB (the lead's D1611, row 610): how far a jar's glass stands lifted off its plate in a frame, m. In a move between Places and Now the
 * stage lifts the chosen place's glass (src/motion/stageMove.ts, `liftedBy`) and stages what the jar holds where it rests, so the glass's
 * foot rim came down through the thing inside (SEEN Dec 14, 2026 on the iPhone by STAGE: the rim through the icon at frame 128 of 240). The
 * lift is read off the frame: the glass's foot over the foot of its own fall box, which stands on the plate's top (src/scenes/places/index.ts).
 * 0 at rest, with no fall box, and where the jar holds a cloud of vapour: that body is the vapour's own draw and is not raised here, so its
 * bolt and its light stay under it. WRONG STILL: a storm's or a fog's jar is not cured by this.
 */
export function jarLift(jar: WorldObject, objects: readonly WorldObject[]): number {
  const fall = objects.find((each) => each.id === jar.id + '.fall');
  if (!fall || objects.some((each) => each.id === jar.id + '.cloud')) return 0;
  const up = jar.at.position[1] - (jar.box[1] * jar.at.scale[1]) / 2 - (fall.at.position[1] - (fall.box[1] * fall.at.scale[1]) / 2);
  return up > 1e-6 ? up : 0;
}
/** A thing a jar holds, raised by its jar's lift in the frame: the same object where its jar is not lifted or is not in the frame. */
export function raisedWithJar(one: WorldObject, objects: readonly WorldObject[]): WorldObject {
  const jar = objects.find((each) => each.part === 'domes' && one.id.startsWith(each.id + '.')), up = jar ? jarLift(jar, objects) : 0;
  return up > 0 ? { ...one, at: { ...one.at, position: [one.at.position[0], one.at.position[1] + up, one.at.position[2]] } } : one;
}
/**
 * LAB (the lead's D1608 item 3 and D1611 term 3: two forms in one seat is the fault): while Now's sculpture is kept in a jar (its arrival's word
 * `kept`, src/core/frame.ts) the jar's own thing forms out of it: it is seen only as far as the kept body has thinned, so the seat holds one body
 * and not two. The kept body's jar is the one whose body box the frame does not hold (the stage hands one thing for the two names). The same
 * object in every other frame.
 */
export function formedOutOfKept(one: WorldObject, objects: readonly WorldObject[]): WorldObject {
  const kept = objects.find((each) => each.arrival?.kept === true)?.arrival;
  if (!kept || !one.arrival) return one;
  const jar = objects.find((each) => each.part === 'domes' && one.id.startsWith(each.id + '.'));
  if (!jar || objects.some((each) => each.id === jar.id + '.weather')) return one;
  return { ...one, arrival: { ...one.arrival, opacity: one.arrival.opacity * (1 - Math.min(1, Math.max(0, kept.opacity))) } };
}
/** A drawer of what jars hold, handed each thing raised with its jar and formed out of the body kept in it. */
const withJar = (drawer: PartDrawer): PartDrawer => ({ ...drawer, draw: (pass) => drawer.draw({ ...pass, objects: pass.objects.map((one) => formedOutOfKept(raisedWithJar(one, pass.frame.objects), pass.frame.objects)) }) });

/** The jars' icons, each seat's drawer under the jar's own part name. */
export const jarIconsPart: PartFactory = (context) => withJar(createIconsDrawer(context, JARS.icons));
export const jarIconsSmallPart: PartFactory = (context) => withJar(createDomeWeatherDrawer(context, JARS.iconsSmall));

/** The jars' fall boxes among a frame's objects: the lights and the bolt are placed by them. */
const falls = (objects: readonly WorldObject[]): WorldObject[] => objects.filter((one) => one.part === DOME_WEATHER && one.values.piece === 'fall');
/** How far a jar's bolt is let in by the jar's own cloud of vapour (the same name as its fall's box, ending `cloud`), 0 to 1: by that cloud's vapour there, from `JARS.bolt.under[0]` of it to `under[1]`; whole where the frame holds no such cloud or it has no arrival (a rest). */
export function boltUnder(fall: WorldObject, objects: readonly WorldObject[]): number {
  const cloud = objects.find((each) => each.id === fall.id.replace(/fall$/, 'cloud'))?.arrival;
  if (!cloud) return 1;
  const t = Math.min(1, Math.max(0, (cloud.vapour * cloud.opacity - JARS.bolt.under[0]) / (JARS.bolt.under[1] - JARS.bolt.under[0])));
  return t * t * (3 - 2 * t);
}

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
  // `grown`: how far down from its cloud the channel has run (LAB, the lead's D1608: the bolt grows with its cloud, never whole in one frame).
  const boltOf = (one: WorldObject, here: number, grown: number) => {
    let bolt = bolts.get(one.id);
    if (!bolt) bolts.set(one.id, (bolt = createBolt()));
    const [x, y, z] = one.at.position, h = one.box[1], B = JARS.bolt;
    drawnSize(context.renderer, size);
    bolt.set({ seed: context.seed, startBars: B.shape, top: [x - B.sideM, y + (B.topShare - 0.5) * h, z], foot: [x + B.sideM, y - h / 2, z], share: B.share * here, grown, exposure: 1, widthPx: size.x, heightPx: size.y, wide: B.wide });
    return bolt;
  };
  const struck = (objects: readonly WorldObject[]) => falls(objects).filter((one) => one.values.kind === JARS.bolt.kind);
  return {
    // `stamp` is the frame's first pass: the lights are entered there, before any body reads them.
    passes: ['stamp', 'glass'],
    draw(pass) {
      if (pass.name === 'stamp') {
        const near = jarLights(pass.objects.map((one) => raisedWithJar(one, pass.frame.objects)));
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
        // And by its own cloud (the lead's D1525: nothing falls under no cloud. SEEN Dec 13, 2026, Now to Places under thunderstorm: the bolt whole at
        // frame 144 in a jar whose cloud was 0.4 formed and not yet seen): none until that cloud's vapour is `JARS.bolt.under[0]` there, whole from `under[1]`.
        const jar = jars(pass.frame.objects).find((each) => each.values.index === one.values.index), here = jar ? glassHere(jar) ** JARS.bolt.ease * boltUnder(one, pass.frame.objects) : 0;
        // No light, no draw: told a share of 0 the bolt writes nothing, and drawn all the same it showed what it was told last,
        // so a frame's bolt hung on the frame before it (SEEN Dec 12, 2026: the rest's whole bolt at instant 116 of Places to Now).
        if (here <= 0) continue;
        const bolt = boltOf(one, here, boltUnder(one, pass.frame.objects)); bolt.mirrored(false); context.renderer.render(bolt.scene, pass.camera); draws += 2; }
    },
    // THE DOOR (kit/03-METHOD.md part 16): a jar's air is made by the valleys' own door, one body a call; a storm jar's
    // channel is laid and drawn once where nothing is seen (./door.ts), one jar a call, so its buffers and its two
    // programs are made behind the cover and a frame only fills them.
    warmBuffers(_renderer, _layout, frame) {
      for (const jar of jars(frame?.objects ?? [])) if (airOf(jar)?.warm()) return true;
      for (const jar of jars(frame?.objects ?? [])) if (dropsOf(jar).warm()) return true;
      const next = struck(frame?.objects ?? []).find((one) => !bolts.has(one.id));
      if (!next) return false;
      warmScene(context.renderer, boltOf(next, 1, 1).scene);
      return true;
    },
    info: () => ({ draws, lights }),
    dispose: () => { bolts.forEach((bolt) => bolt.dispose()); airs.forEach((air) => air.dispose()); },
  };
};
