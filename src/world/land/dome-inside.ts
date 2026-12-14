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
import { Matrix4, Vector2, Vector3 } from 'three';
import { createBolt } from '../light/bolt';
import { setNear, type NearLight } from '../light/bodies';
import { createIconsDrawer, glassHere, makeOf } from '../family/index';
import { createDomeWeatherDrawer } from '../small/index';
import type { PartDrawer, PartFactory } from '../index';
import type { AppConfig } from '../../core/config';
import type { WorldObject } from '../../core/frame';
import { glassOfFrame } from '../glass/dress';
import { drawnSize, warmScene } from './door';
import { LUMP_PICTURE } from './lump-picture';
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
export const jarIconsPart: PartFactory = (context) => {
  // The family's drawer, handed the jars' icons as far as their lump lets them in (`lumpLets`): none while it travels, and as it
  // thins on the seat the icon's own vapour by that share, so it comes up from nothing there. LAB: a copy of the handed object, its
  // arrival's vapour alone made less; the stage's own word is not changed.
  const drawer = createIconsDrawer(context, JARS.icons);
  return {
    ...drawer,
    draw(pass) {
      let same = true;
      const kept = pass.objects.flatMap((one) => {
        const share = lumpLets(one, pass.frame.objects);
        if (share >= 1 || !one.arrival) return [one];
        same = false;
        return share <= 0 ? [] : [{ ...one, arrival: { ...one.arrival, vapour: one.arrival.vapour * share } }];
      });
      drawer.draw(same ? pass : { ...pass, objects: kept });
    },
  };
};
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

const eased = (from: number, to: number, x: number): number => { const t = Math.min(1, Math.max(0, (x - from) / (to - from))); return t * t * (3 - 2 * t); };
/**
 * How far the lump of vapour stands in a jar's body box (kit/FAULTS.md row 610; the lead's D1381): the stage hands the chosen
 * place's weather on under its own vapour (src/motion/stageMove.ts, `chosenBetween`: way `cloud`, the old part clouding over to
 * the half of the way and the new one clearing from there), and of the two parts the dome's drew no vapour, so the thing was
 * gone in one frame at the half. By the arrival alone: whole where no glass is clear, nothing where all of it is, and nothing
 * for any object that is not the body's box under a cloud.
 */
export function lumpCover(one: WorldObject, hand = false): number {
  const arrival = one.arrival;
  // Both ends of the hand: the jar's body box, and the sculpture the stage hands it to or takes it from (the part `glass`,
  // and only with `hand`: the frame holds jars, so it is that hand and no change of kind on Now, which clouds the same way),
  // so the one lump stands over the half of the way and no frame changes hands bare.
  const sculpture = hand && one.part === 'glass', ours = (one.part === DOME_WEATHER && one.values.piece === 'body') || sculpture;
  if (!ours || arrival?.way !== 'cloud') return 0;
  // Over the sculpture it comes in only as the last `JARS.lump.inBy` of its glass clouds (the lead's D1421: a short window before
  // the half; before it the frame is the sculpture as the stage clouds it, and no grey stands over it).
  const there = sculpture ? 1 - eased(0, JARS.lump.inBy, arrival.glass) : 1 - arrival.glass;
  return Math.min(1, Math.max(0, arrival.vapour * there * arrival.opacity));
}

/** The jar's own cloud of a body's box among a frame's objects (`stageJarInside`: the same name, ending `icon` or `cloud`). */
const seatOf = (one: WorldObject, objects: readonly WorldObject[]): WorldObject | undefined => { const base = one.id.replace(/weather$/, ''); return objects.find((each) => each !== one && (each.id === base + 'icon' || each.id === base + 'cloud')); };
/** A place in the hand-over on the seat, from `seatBy` (0) to `outBy` (1), as a share of the body's glass cleared. */
const lumpLap = (share: number): number => JARS.lump.seatBy + (JARS.lump.outBy - JARS.lump.seatBy) * share;
/**
 * How far a jar's own cloud is let into a frame, 0 to 1 (D1421: while the lump travels the jar's own cloud is not drawn, so no
 * frame holds two clouds; the lump ends in its seat and becomes it over several frames). Its jar's body is under a cloud: nothing
 * until that body's glass has cleared to `JARS.lump.seatBy`, where the lump sits on this cloud's seat; from there to
 * `JARS.lump.outBy` the two change places: this cloud comes up from nothing over the first part of that stretch, under the lump,
 * and the lump thins away over the last part, the two parts lapping by `JARS.lump.lap` of the stretch about its middle, so the
 * seat is never thin (SEEN Dec 13, 2026 with no lap: both faint at the middle). Any other cloud: whole.
 */
export function lumpLets(cloud: WorldObject, objects: readonly WorldObject[]): number {
  const body = objects.find((one) => one.part === DOME_WEATHER && one.values.piece === 'body' && one.arrival?.way === 'cloud' && seatOf(one, objects) === cloud);
  return body?.arrival ? eased(JARS.lump.seatBy, lumpLap(0.5 + JARS.lump.lap / 2), body.arrival.glass) : 1;
}
/**
 * The lump's own way from the carried box's place at the half to the seat of the jar's own cloud, 0 to 1, by the clock's share
 * `u` of the half of the move it is in (0 at the half, 1 at the move's far end). STAGE's note of Dec 13, 2026: eased from the
 * half by the glass alone the lump ran off the carried box (MEASURED: up to 3.24 times the body's pace at the half, 13 frames
 * after it). So it keeps ONE pace: `JARS.lump.pace` ways a half, the stage's own pace at the half, held to `JARS.lump.evenTo`,
 * and from there it slows evenly to rest on the seat. Never faster than the body was at the half.
 */
export const lumpWay = (u: number): number => {
  const pace = JARS.lump.pace, even = JARS.lump.evenTo, rest = even + (2 * (1 - pace * even)) / pace;
  return u <= even ? pace * u : u >= rest ? 1 : 1 - (pace * (rest - u) ** 2) / (2 * (rest - even));
};
/** Where the lump stands in a frame, how wide and high, and how far it is there. */
export interface LumpStand { cover: number; at: readonly [number, number, number]; wide: number; high: number }
/**
 * The lump of one object in a frame, or null where it has none (the lead's D1420, Dec 13, 2026: one body, whole from the half
 * on, never beside the jar's own cloud). The sculpture's end: over the sculpture, by `lumpCover`. The jar's end: the stage
 * carries the body's box from the sculpture's seat to the jar's own cloud's over the whole second half, while that cloud
 * forms at its seat from the half on, so a lump on the carried box stood beside it. So the lump leaves the carried box for
 * the seat of the jar's own cloud (the object of this jar among `JAR_PARTS` that is no fall of rain) at its own even pace
 * (`lumpWay`), there by the time the body's glass clears to `JARS.lump.seatBy`, whole all that way, takes that cloud's box there, and thins in place from there until the
 * glass has cleared to `JARS.lump.outBy`: it hands over to the jar's cloud where that stands (`lumpLets`). With no such cloud in the frame: on the carried box.
 */
export function lumpStand(one: WorldObject, objects: readonly WorldObject[]): LumpStand | null {
  const cover = lumpCover(one, objects.some((each) => each.part === 'domes'));
  if (cover <= 0) return null;
  const sized = (of: WorldObject): LumpStand => ({ cover, at: of.at.position, wide: of.box[0] * (of.at.scale?.[0] ?? 1), high: of.box[1] * (of.at.scale?.[1] ?? 1) });
  const own = sized(one), seat = one.part === DOME_WEATHER ? seatOf(one, objects) : undefined;
  if (!seat || !one.arrival) return own;
  // The carried box has gone `glass` of the way from its place at the half to the seat (src/motion/stageMove.ts, `chosenBetween`: its
  // glass is the share of that half of the way it has gone), the lump `way` of it: `q` is the lump's share of what the box has left.
  const there = sized(seat), glass = one.arrival.glass, way = lumpWay(Math.abs(one.arrival.share - 0.5) * 2);
  const q = glass >= JARS.lump.seatBy ? 1 : Math.min(1, Math.max(0, (way - glass) / (1 - glass))), mix = (a: number, b: number) => a + (b - a) * q;
  const left = Math.min(1, Math.max(0, one.arrival.vapour * one.arrival.opacity * (1 - eased(lumpLap(0.5 - JARS.lump.lap / 2), JARS.lump.outBy, glass))));
  return left <= 0 ? null : { cover: left, at: [mix(own.at[0], there.at[0]), mix(own.at[1], there.at[1]), mix(own.at[2], there.at[2])], wide: mix(own.wide, there.wide), high: mix(own.high, there.high) };
}

/**
 * The lump (./lump-picture.ts, BAKED): the Now sculpture's own lump as a picture, a grid of corners in one upright plane, in a
 * box one wide and one high about its middle; the drawer turns it to the eye and gives it the body's box, so one body serves
 * every size the stage hands on. Drawn by the valleys' program as the air is, twice: its dark tone, then its pale tone over
 * that. At a corner where the lump covers `cover` of the sky and is `tone` of the way from dark to pale, the pale body covers
 * cover * tone and the dark body what, under it, makes the two cover `cover` together.
 */
export function lumpMesh(pale = false, of: { cols: number; rows: number; left: number; top: number; step: readonly [number, number]; letters: string; cover: string; tone: string } = LUMP_PICTURE): ValleyRibbons {
  const position: number[] = [], across: number[] = [], index: number[] = [], shown: number[] = [];
  for (let j = 0; j < of.rows; j++) for (let i = 0; i < of.cols; i++) {
    const at = j * of.cols + i, cover = of.letters.indexOf(of.cover[at]!) / 63, lit = (cover * of.letters.indexOf(of.tone[at]!)) / 63;
    const own = pale ? lit : lit >= 1 ? 0 : (cover - lit) / (1 - lit);
    position.push(of.left + i * of.step[0], of.top - j * of.step[1], 0); across.push(Math.sqrt(1 - Math.sqrt(own))); shown.push(own);
  }
  // A square of the grid is drawn where any of its corners is.
  for (let j = 0; j + 1 < of.rows; j++) for (let i = 0; i + 1 < of.cols; i++) {
    const a = j * of.cols + i, b = a + 1, c = a + of.cols, d = c + 1;
    if (shown[a]! + shown[b]! + shown[c]! + shown[d]! > 0) index.push(a, c, b, b, c, d);
  }
  const at = new Float32Array(position);
  return { position: at, middle: at, along: new Float32Array(at.length), across: new Float32Array(across), index: new Uint32Array(index), pieces: 1 };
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
  const airs = new Map<string, ValleysDrawn>(), model = new Matrix4(), size3 = new Vector3();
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
  /** The lump of vapour, its dark tone and its pale tone over it, the same two bodies for every jar and size: made where there are none. */
  let lump: readonly ValleysDrawn[] | undefined;
  const lumpOf = (): readonly ValleysDrawn[] => (lump ??= [[false, LUMP_PICTURE.dark] as const, [true, LUMP_PICTURE.pale] as const].map(([pale, colour]) => drawValleys(context.renderer, lumpMesh(pale), { widthM: 0, liftM: 0, cuts: 1, colour, gain: 1, leastPx: 1, over: true, most: JARS.lump.litMost * Math.max(colour[0], colour[1], colour[2]) })));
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
      // The chosen place's weather under its cloud (row 610): the lump in the body's box as the stage hands it on, turned to the eye.
      if (light) for (const one of pass.frame.objects) {
        const stand = lumpStand(one, pass.frame.objects);
        if (!stand) continue;
        const [x, y, z] = stand.at, { cover, wide, high } = stand;
        // Nearer the eye than the thing it covers by a share of its width, so the sculpture's own depth does not cut it.
        const away = Math.hypot(eye.x - x, eye.y - y, eye.z - z) || 1, near = (JARS.lump.nearer * wide) / away;
        model.makeRotationY(Math.atan2(eye.x - x, eye.z - z)).scale(size3.set(wide, high, 1)).setPosition(x + (eye.x - x) * near, y + (eye.y - y) * near, z + (eye.z - z) * near);
        // The dark tone, then the pale tone over it.
        for (const body of lumpOf()) { body.draw(pass.camera, model, cover, undefined, light); draws += 1; }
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
      for (const body of lumpOf()) if (body.warm()) return true;
      const next = struck(frame?.objects ?? []).find((one) => !bolts.has(one.id));
      if (!next) return false;
      warmScene(context.renderer, boltOf(next, 1).scene);
      return true;
    },
    info: () => ({ draws, lights }),
    dispose: () => { bolts.forEach((bolt) => bolt.dispose()); airs.forEach((air) => air.dispose()); lump?.forEach((body) => body.dispose()); },
  };
};
