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
import type { PartDrawer, PartFactory, PassName } from '../index';
import type { AppConfig } from '../../core/config';
import type { WorldObject } from '../../core/frame';
import { GLASS_OVER_PASS, glassOfFrame } from '../glass/dress';
import { KEPT_SHARE } from '../../motion/kept';
import { drawnSize, warmScene } from './door';
import { DOME_PLATES } from './dome-plates';
import { JARS } from './settings';
import { drawValleys, type ValleyRibbons, type ValleysDrawn } from './valleys';

/** The stage's part of the two boxes; this file's drawer of it draws the bolt and enters the lights. */
export const DOME_WEATHER = 'dome-weather';
/** The family's word for a code it has no body of: such a code's icon is the small things'. */
const UNBUILT = 'unbuilt-code-bead';
/** The pass the jars' glass is drawn in (./domes.ts). */
const OVER = GLASS_OVER_PASS as PassName;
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
  const from = lift === 0 ? fall : { ...fall, at: { ...fall.at, position: [fall.at.position[0], fall.at.position[1] + (lift * fall.at.scale[1]) / 2, fall.at.position[2]] as [number, number, number] } };
  // THE LIFTED FALL KEEPS ITS WIDTH (LAB, the family's line, the lead's D1526 b, Dec 13, 2026). The rain is born across RAIN.box.under of what it hangs from, and it finds that by two faces that
  // meet (../weather/setup.ts, rainHeld). Lifted to the foot, the fall's top meets no face, the rule finds nothing and the drops were born across that share of the fall's OWN box: MEASURED on iPad,
  // the fall 103 px wide for main's 136 and 6 to 9 drops overlapping in the first 20 px under the foot. So a lifted fall's box is as wide as the body's and its depth the old one over that share:
  // the drops are born across what they were born across before the lift. Their count, size, hang and form are not touched here (the rain's and JARS.rain).
  const wide = lift === 0 ? body.box[0] * JARS.rain.wide : body.box[0], deep = (body.box[0] * JARS.rain.deep) / (lift === 0 ? 1 : RAIN.box.under);
  if (wet && rateMmH) put('rain', 'rain', from, [wide, tall, deep], { gapM: tall, rateMmH, drop: JARS.rain.drop, born: JARS.rain.born });
}

/**
 * LAB (the lead's D1662 b term 6): where what a jar holds stands is the stage's to say (src/motion/stageMove.ts: raised with a lifted glass by `withJars`, or left on
 * the slab under a jar that keeps a thing, D1686), so this file raises nothing. Its own read of the lift (`jarLift`, `raisedWithJar`, D1611) was MEASURED 0 on every frame before it was taken out.
 */
/**
 * LAB (the lead's D1608 item 3, D1611 term 3 and D1662 a: two forms in one seat is the fault): THE KEPT SHARE. While Now's sculpture is kept in a jar the stage hands every
 * object of that jar ONE number under the word `KEPT_SHARE` (src/motion/kept.ts): how much of the kept body is there this frame, 1 whole to 0 gone. Absent or 0: nothing is kept.
 */
export function keptShare(one: WorldObject): number {
  const share = one.values[KEPT_SHARE];
  return typeof share === 'number' ? Math.min(1, Math.max(0, share)) : 0;
}
/** The kept share of a jar: the number its objects carry this frame (the jar's own air and the drops on its glass are drawn on the glass, which carries none). */
export function keptIn(jar: WorldObject, objects: readonly WorldObject[]): number {
  return objects.reduce((most, each) => (each.id.startsWith(jar.id + '.') ? Math.max(most, keptShare(each)) : most), 0);
}
/**
 * THE AIR COMES IN AS ITS JAR SEATS (LAB, Dec 14, 2026, evening; the lead's eye on head 06c7f8b3: the mist "comes late in the fog jar (only from about frame 224)", and
 * his order: "in from the same frames as the jar's body"). The air went by the glass's share times 1 less the kept share, so it waited for the kept body to hand over. It
 * is the jar's, not the weather's: it stands on the jar's plate and goes by the glass's share times how far the jar is seated: whole with the jar's foot on its plate, none
 * with the foot `JARS.air.seat` of the jar's height over it, eased. Returns the share and the height the air stands on (the plate's top; the jar's foot where the frame
 * holds no plate of its number).
 */
// Dec 15, 2026, 3:32 AM MT (LAB): the drawer asks the share alone; every jar's air stands on its jar's own foot, not on the plate's top handed here.
export function jarSeat(jar: WorldObject, objects: readonly WorldObject[]): readonly [number, number] {
  const foot = jar.at.position[1] - jar.box[1] / 2, plate = objects.find((one) => one.part === DOME_PLATES && one.values.index === jar.values.index);
  if (!plate) return [1, foot];
  const floor = plate.at.position[1] + plate.box[1] / 2, t = Math.min(1, Math.max(0, foot - floor) / (JARS.air.seat * jar.box[1]));
  return [(1 - t) ** JARS.air.seatEase, Math.min(foot, floor)];
}
/** A jar's own thing forms out of the body kept in its jar: it is seen at 1 less the kept share, so the seat holds one body and not two. The same object where nothing is kept. */
export function formedOutOfKept(one: WorldObject): WorldObject {
  const share = keptShare(one);
  if (share <= 0) return one;
  // A thing with no arrival of its own stands whole: it is given one, whole but for its opacity.
  const arrival = one.arrival ?? { way: 'form' as const, share: 1, vapour: 1, glass: 1, opacity: 1, weatherBorn: true };
  return { ...one, arrival: { ...arrival, opacity: arrival.opacity * (1 - share) } };
}
/** A drawer of what jars hold, handed each thing where the stage stands it and formed out of the body kept in it. */
const withJar = (drawer: PartDrawer): PartDrawer => ({ ...drawer, draw: (pass) => drawer.draw({ ...pass, objects: pass.objects.map((one) => formedOutOfKept(one)) }) });

/** The jars' icons, each seat's drawer under the jar's own part name. */
export const jarIconsPart: PartFactory = (context) => withJar(createIconsDrawer(context, JARS.icons));
export const jarIconsSmallPart: PartFactory = (context) => withJar(createDomeWeatherDrawer(context, JARS.iconsSmall));

/** The jars' fall boxes among a frame's objects: the lights and the bolt are placed by them. */
const falls = (objects: readonly WorldObject[]): WorldObject[] => objects.filter((one) => one.part === DOME_WEATHER && one.values.piece === 'fall');
/**
 * THE POOL COMES WITH ITS JAR'S FIRST VAPOUR (LAB, Dec 15, 2026, 9:41 AM MT; the lead's D1948, pool term 4: "the pool is in the jar from the first frame the dome is seen").
 * SEEN at head 047e4f06, Now to Places at 7:42 PM, iPhone page 2 and iPad: the dome's rim and its cloud stood from frame 128 and the pool, by the glass's share alone,
 * came between frames 180 and 190, ten frames. How far a pool is here, 0 to 1: the jar's opacity by the greater of its glass and its vapour (the stage's arrival, read,
 * never written), as its cloud comes. No arrival: whole, so at rest it is the same to the bit. 10:39 AM MT: the vapour's share SQUARED (SEEN at head e9e4dbb7, frames 124
 * to 140: by the plain share the pool stood plainer than its glass and its cloud, a pale box before the dome; by the fourth power it trailed its cloud again).
 */
export const poolHere = (jar: WorldObject): number => (jar.arrival ? Math.min(1, Math.max(0, jar.arrival.opacity)) * Math.min(1, Math.max(0, jar.arrival.glass, Math.max(0, jar.arrival.vapour) ** 2)) : 1);
/**
 * THE AIR COMES WITH ITS JAR'S CLOUD (LAB, Dec 14, 2026, evening; the lead's order on head 31d90c6a: "the pool and the cloud come together: the mist begins with the tuft at
 * frames 196 to 200 and grows with the cloud, not 16 frames after the glass"). How far the jar's own cloud of vapour is there, 0 to 1, eased, at 1 less what is kept of the
 * sculpture in the jar (as the bolt's, boltUnder); none where the jar holds no cloud of vapour. The air's share is the greater of this and the jar's seat (jarSeat).
 */
export function airWithCloud(jar: WorldObject, objects: readonly WorldObject[]): number {
  const fall = falls(objects).find((one) => one.values.index === jar.values.index), cloud = fall && objects.find((each) => each.id === fall.id.replace(/fall$/, 'cloud'))?.arrival;
  if (!fall || !cloud) return 0;
  const t = Math.min(1, Math.max(0, cloud.vapour * cloud.opacity));
  return t * t * (3 - 2 * t) * (1 - keptShare(fall));
}
/** How far a jar's bolt is let in by the jar's own cloud of vapour (the same name as its fall's box, ending `cloud`), 0 to 1: by that cloud's vapour there, from `JARS.bolt.under[0]` of it to `under[1]`; whole where the frame holds no such cloud or it has no arrival (a rest). */
export function boltUnder(fall: WorldObject, objects: readonly WorldObject[]): number {
  const cloud = objects.find((each) => each.id === fall.id.replace(/fall$/, 'cloud'))?.arrival;
  // And by the kept share (the lead's D1662 a and e): the bolt comes in with the jar's own cloud, at 1 less what is kept of the sculpture there. With the whole thing
  // kept the jar is empty (D1713 item 2): the stage hands no cloud then, and the bolt is none (MEASURED Dec 14, 2026: it stood whole under the lifted glass from F152).
  const own = 1 - keptShare(fall);
  if (!cloud) return own;
  const t = Math.min(1, Math.max(0, (cloud.vapour * cloud.opacity - JARS.bolt.under[0]) / (JARS.bolt.under[1] - JARS.bolt.under[0])));
  return t * t * (3 - 2 * t) * own;
}

/**
 * THE KIND A JAR'S AIR AND LIGHT GO BY (LAB, Dec 14, 2026, evening). A place's kind is its set's own, at the set's instant, and its icon is read at the clock (src/data/values.ts,
 * `now.kind` and `now.icon`; kit/spec/DATA.md 1.3, 10.10), so at a typed night hour a `sunny` place shows a moon. MEASURED on iPad Places at 10 PM: the moon jar's foot at 44, 37, 38
 * of 255 with the sea beside it at 7, 12, 27: the sun's warm air and light under a moon. Where the kind is one of the clear sky's (`JARS.shown.kinds`) the air and the light go by
 * the code the jar's icon shows (`JARS.shown.codes`): a moon's code has the moon's air, a sun's the sun's. Any other kind, and a jar with no icon or a code not named: the kind's own.
 */
export function shownKind(kind: unknown, index: unknown, objects: readonly WorldObject[]): unknown {
  const S = JARS.shown;
  if (typeof kind !== 'string' || !(S.kinds as readonly string[]).includes(kind)) return kind;
  const code = objects.find((one) => (one.part === JARS.icons || one.part === JARS.iconsSmall) && one.values.index === index)?.values.code;
  return (typeof code === 'string' ? (S.codes as Readonly<Record<string, string>>)[code] : undefined) ?? kind;
}

/** The jars' lights of a frame: one for each jar whose kind (as shown: `shownKind`) has one, `at` of the fall's box up from the plate. */
function jarLights(objects: readonly WorldObject[]): NearLight[] {
  return falls(objects).flatMap((one) => {
    const L = (JARS.lights as Record<string, { colour: readonly [number, number, number]; at: number }>)[String(shownKind(one.values.kind, one.values.index, objects))], [x, y, z] = one.at.position;
    // The light a jar's own weather throws is that weather's: at 1 less the kept share (D1662 a).
    const here = glassHere(one) * (1 - keptShare(one));
    return L ? [{ centreM: [x, y + (L.at - 0.5) * one.box[1], z], radiusM: JARS.lightRadiusM, colour: [L.colour[0] * here, L.colour[1] * here, L.colour[2] * here] }] : [];
  });
}
/** How many places the jars' lights ask for this frame (the pipeline opens the book with it). */
export const jarLightsAsked = (objects: readonly WorldObject[]): number => jarLights(objects).length;

/** A kind's air: its top as a share of the jar's height, its colour in the frame's horizon light, and its form (JARS.air.mist's words). */
export type Air = { top: number; colour: readonly [number, number, number]; cover: readonly number[]; fall: number; lift: number; lump: number; round: number; rise: number; edge: number; most: number; bumps: number; tops?: readonly number[]; back?: number; foot?: number; pool?: number; billow?: number; floor?: number; floorAt?: number; floorTo?: number; under?: number; heaps?: number; dark?: readonly [number, number, number]; above?: number };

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
export function airMesh(widthM: number, heightM: number, of: Air, apart = 0): ValleyRibbons {
  const A = JARS.air, n = A.steps, R = widthM / 2, position: number[] = [], across: number[] = [], index: number[] = [];
  A.rings.forEach((ring, wall) => {
    // LAB (Dec 14, 2026): a body with `back` goes on round the far side by its outer wall, covering `back` of what the near side does. A half wall alone is the body's
    // near face: seen from above (iPhone) it stood over the jar's floor and no higher, and the far part of the jar was empty over the pale floor (SEEN, Fog at 1 PM).
    const last = wall === 0 && of.back ? 2 * n : n;
    for (let i = 0; i <= last; i++) {
      // LAB (Dec 14, 2026, evening; the lead's eye: "a grey block with straight sides"): a body with `pool` thins to its two sides faster the higher it stands (the power
      // times 1 + `pool` times the way up), so it is wide at the plate and narrows softly over it: a pool, with no upright side. None: one power from plate to top, as it was.
      const t = (Math.PI * i) / n, sideAt = (up: number): number => Math.abs(Math.sin(t)) ** ((wall ? 1 + of.edge : of.edge) * (1 + (of.pool ?? 0) * up)) * (i > n ? of.back! : 1);
      const wave = (turns: number, k: number): number => Math.sin(turns * 2 * t + wall * A.phase[0] + k * A.phase[1]);
      // The top's lift: a mist's goes by the way along its wall, each wall's begun apart; a body with `bumps` has that many round
      // heads from glass to glass, the three walls' nearly one over another, so they are seen as heads and do not cancel.
      const heads = of.bumps ? Math.sin(Math.PI * of.bumps * (ring * Math.cos(t) + 1) + wall * A.lean + apart) : wave(A.waves[0], 0);
      const top = Math.min(heightM - R, of.top * heightM * (of.tops ?? A.tops)[wall]! * (1 + of.lift * heads) * Math.abs(Math.sin(t)) ** of.round);
      for (let j = 0; j <= A.rows; j++) {
        // LAB (Dec 14, 2026, evening; approved iPad 16 at 2 to 1: the fog is lumped, not an even veil): a body with `billow` is thicker and thinner in soft lumps along
        // and up each wall over its plate row, each wall's apart (two waves' product, fixed numbers: no chance in it). None, and at the plate: the cover as it was, to the bit.
        const lumps = of.billow && j ? 1 + of.billow * Math.sin(5.3 * t + 2.1 * j + 1.7 * wall + apart) * Math.sin(2.9 * t - 1.3 * j + 0.9 * wall - apart) : 1;
        // THE SOFT FOOT (LAB, Dec 14, 2026, late evening; the lead's D1948, pool term 6: "iPhone: the floor round's outline gone as a line". MEASURED by knock-outs: with
        // the floor round and its dark both off the outline stayed; it was the walls' own feet, whole down to the plate and cut there, seen from above): a body with `foot` has
        // that share of its cover at the plate, and its rows stand closer toward the plate (the row's way up to the power JARS.air.footRows), so the foot thins over a low
        // band and from the side the pool still reaches the plate. None: even rows and a whole foot, as it was, to the bit.
        const up = (j / A.rows) ** (of.foot === undefined ? 1 : A.footRows), cover = of.cover[wall]! * sideAt(up) * (1 - up) ** of.fall * (1 + up * (of.rise + of.lump * wave(A.waves[1], j))) * lumps * (j ? 1 : of.foot ?? 1), first = position.length / 3, next = first + A.rows + 1;
        position.push(ring * R * Math.cos(t), top * up, ring * R * Math.sin(t));
        // A cover (0 nothing, 1 whole) as the program takes it: how far across a line the place lies.
        across.push(Math.sqrt(1 - Math.sqrt(Math.min(1, Math.max(0, cover)))));
        // The far side's faces are turned the other way round, so they too face the eye (the drawer draws no back face).
        if (i < last && j < A.rows) index.push(...(i < n ? [first, first + 1, next + 1, first, next + 1, next] : [first, next + 1, first + 1, first, next, next + 1]));
      }
    }
  });
  // LAB (Dec 14, 2026, evening; the lead's order 4: "iPhone's floor takes the pool's tone, no white disc"): a body with a floor has a level round of that cover lying
  // floorAt of its top over the plate, nothing at the glass, facing up: seen from above (iPhone) the walls stood round a bare pale plate with a hard edge. Seen from the
  // side it is edge on. Not laid in the second body (apart): one floor a jar.
  if (of.floor && !apart) layRound(position, across, index, R, (of.floorAt ?? 0) * of.top * heightM, of.floor, of.floorTo);
  const at = new Float32Array(position);
  return { position: at, middle: at, along: new Float32Array(at.length), across: new Float32Array(across), index: new Uint32Array(index), pieces: n };
}

/** A level round facing up, laid into a body's lists: a middle and two rounds of 2n points, its cover whole to the inner round (`inner` of the jar's) and nothing at the outer (the air's outer wall). */
function layRound(position: number[], across: number[], index: number[], R: number, y: number, cover: number, inner = 0.6): void {
  const A = JARS.air, centre = position.length / 3, m = 2 * A.steps, rounds = [inner, A.rings[0]!], whole = Math.sqrt(1 - Math.sqrt(cover));
  position.push(0, y, 0); across.push(whole);
  rounds.forEach((ring, k) => { for (let i = 0; i < m; i++) { const t = (2 * Math.PI * i) / m; position.push(ring * R * Math.cos(t), y, ring * R * Math.sin(t)); across.push(k ? 1 : whole); } });
  for (let i = 0; i < m; i++) {
    const a = centre + 1 + i, b = centre + 1 + ((i + 1) % m), c = a + m, d = b + m;
    index.push(centre, b, a, a, b, d, a, d, c);
  }
}

/**
 * THE DARK UNDER A FLOOR (LAB, Dec 14, 2026, late evening; the lead's order 4 again: SEEN on iPhone at head 431242e0, the fog's floor lay on the plate's pale top and
 * stood paler than the pool, a white disc with a hard edge. The fog's own tone is bright; its pool reads grey by its thin cover over a dark sea, and a cover laid over a
 * pale plate can only stay pale). A body with `under` has a second round of that cover on the plate, drawn first as a dark (./valleys.ts: it leaves less of the frame
 * under it), so the thin floor over it reads as the pool does. Edge on from the side.
 */
export function underMesh(widthM: number, of: Air): ValleyRibbons {
  const position: number[] = [], across: number[] = [], index: number[] = [];
  layRound(position, across, index, widthM / 2, 0, of.under ?? 0, JARS.air.underTo);
  const at = new Float32Array(position);
  return { position: at, middle: at, along: new Float32Array(at.length), across: new Float32Array(across), index: new Uint32Array(index), pieces: JARS.air.steps };
}

/**
 * THE POOL DARKENS TOWARD ITS FOOT (LAB, Dec 15, 2026, 5:34 AM MT; MEASURED on approved iPad 16 down the fog jar's middle, 100 own px wide: the pool is palest about half
 * way up, 139, 140, 155, and falls evenly to 54, 62, 80 at the plate; ours stood 145 to 159 from its heaps down to the plate, one even pale slab). A body with heaps has a
 * dark of the body's own form standing in it (airMesh: the same walls, no lumps, a level top), JARS.air.heaps.sink: its top `top` of the body's, its walls' covers
 * `cover` at the plate, falling to nothing at its top by `fall`; drawn after the body as a dark (./valleys.ts: it leaves less of the frame under it), under the heaps
 * and their shades, which stand lit over it. Its `floor`: a level round on the plate of the far wall's cover there, whole out to `floorTo` of the jar's half width
 * (a body's own floor is whole to 0.6 and thins from there: SEEN, a pale stepped line before the far wall's foot), so the plate seen down through the near walls alone
 * is as dark as the foot over it (SEEN without it: a paler round with the far wall's stepped foot as its upper edge).
 */
export function sinkMesh(widthM: number, heightM: number, of: Air): ValleyRibbons {
  const S = JARS.air.heaps.sink, A = JARS.air, m = 2 * A.steps;
  const sink = airMesh(widthM, heightM, { ...of, top: of.top * S.top, tops: [1, 1, 1], cover: S.cover, fall: S.fall, lift: 0, lump: 0, rise: 0, billow: undefined, floor: S.floor, floorAt: 0, floorTo: S.floorTo, foot: undefined, heaps: undefined });
  // The floor thins to the jar's two sides as the far wall over it does (the wall's own power of the way across; 6:05 AM MT, MEASURED with an even floor: a step of
  // 9 to 11 levels at the far wall's foot a third of the way in from each side, none at the middle): its middle and its whole round, the last 1 + 2m points but m.
  for (let v = sink.across.length - 1 - 2 * m; v < sink.across.length - m; v++) {
    const x = sink.position[v * 3]! / (A.rings[0]! * (widthM / 2));
    sink.across[v] = Math.sqrt(1 - Math.sqrt(S.floor * Math.max(0, 1 - x * x) ** (of.edge / 2)));
  }
  return sink;
}

/**
 * THE POOL'S LIT SIDES (LAB, Dec 15, 2026, first committed 7:42 AM MT by the log, restated 7:49 AM MT; MEASURED on approved iPad 16, the fog jar 60 px over its plate, from the
 * glass on the sun's side inward by 16 px steps: 198, 158, 150, then 159, 139, 143, then 140, 129, 143, then 132, 128, 142, the middle 123, 124, 142, and to the glass
 * on the other side 135, 138, 154, then 142, 136, 147, then 155, 136, 144. Ours stood 134, 124, 134, then 113, 116, 129, then 108, 111, 125, then 116, 119, 131, the
 * middle 123, 127, 138, and 117, 122, 134, then 112, 116, 130, then 93, 90, 106: the middle is met, the pool goes dim and cool to the glass where the picture's goes
 * light and, by the glass, warm). A body with heaps has thin lit walls by the glass (`side` 1 and -1 across the eye), JARS.air.heaps.sides: on the air's outer ring
 * from the glass's side a quarter round to the middle of the near face, its cover `cover` at the side falling to nothing at the middle by the cosine to the power
 * `power` (the `rim`: pale, under the heaps; the `sun`: warm, over them, of a lesser cover); up the wall the cover goes from `foot` of it at the plate to the whole at `peak` of the wall's
 * height, by the share of the way to the power `rise`, and to nothing at its top (`top` of the body's top). Drawn as lights that cover (./valleys.ts `over` with
 * a `most` over 1): the picture's sides are paler than a light added to ours can make them. No lift, no clock.
 */
export function sidesMesh(widthM: number, heightM: number, of: Air, side: 1 | -1, lit: { cover: number; power: number; foot: number; rise: number }): ValleyRibbons {
  const A = JARS.air, S = A.heaps.sides, n = A.steps / 2, R = widthM / 2, ring = A.rings[0]!, top = Math.min(heightM - R, of.top * heightM * S.top);
  const position: number[] = [], across: number[] = [], index: number[] = [];
  for (let i = 0; i <= n; i++) {
    const t = (Math.PI / 2) * (i / n), by = Math.cos(t) ** lit.power;
    for (let j = 0; j <= A.rows; j++) {
      const up = j / A.rows, here = lit.cover * by * (up <= S.peak ? lit.foot + (1 - lit.foot) * (up / S.peak) ** lit.rise : ((1 - up) / (1 - S.peak)) ** 2), first = position.length / 3, next = first + A.rows + 1;
      position.push(side * ring * R * Math.cos(t), top * up, ring * R * Math.sin(t));
      across.push(Math.sqrt(1 - Math.sqrt(Math.min(1, Math.max(0, here)))));
      // The other side's faces are turned the other way round, so they too face the eye (the drawer draws no back face).
      if (i < n && j < A.rows) index.push(...(side > 0 ? [first, first + 1, next + 1, first, next + 1, next] : [first, next + 1, first + 1, first, next, next + 1]));
    }
  }
  const at = new Float32Array(position);
  return { position: at, middle: at, along: new Float32Array(at.length), across: new Float32Array(across), index: new Uint32Array(index), pieces: n };
}

/**
 * THE POOL'S HEAPS (LAB, Dec 14, 2026, late evening; the lead's order 1: "the pool's top billows: heaps of unlike heights with soft shoulders that move, no level line at
 * any frame". SEEN at head a93efd08: the walls' own heads thinned upward, so the top read close to level; raised, they stood as points with straight sides, the mesh's own
 * lines). A body with `heaps` has that many soft rounds standing in it, each a middle and JARS.air.heaps.corners round it, facing the eye (the drawer turns the body to
 * the eye), whole at the middle and nothing at the rim: unlike in size, height and depth by the round's own number alone (no chance in it), every one inside the jar and
 * on or over the plate. Rounds laid one over another read as a heaped top with round shoulders; turned a little about the upright, the near ones pass the far ones.
 */
export function heapsMesh(widthM: number, heightM: number, of: Air, shade = false, half?: number): ValleyRibbons {
  const H = JARS.air.heaps, R = widthM / 2, top = of.top * heightM, position: number[] = [], across: number[] = [], index: number[] = [];
  // With `shade`: each round's own shade (H.shade), wider and lower than it, so the round over it covers its upper part and its lower part darkens the pool under the round.
  const middle = Math.sqrt(1 - Math.sqrt(shade ? H.shade.deep : H.cover)), grow = shade ? H.shade.size : 1, drop = shade ? H.shade.drop : 0;
  for (let i = 0; i < (of.heaps ?? 0); i++) {
    // One of the two sets that roll past one another (JARS.air.heaps.roll); each heap keeps the roll's slide inside the glass and its rise over the plate.
    if (half !== undefined && i % 2 !== half) continue;
    const size = R * (H.sizeR[0] + (H.sizeR[1] - H.sizeR[0]) * told(i, 5)), high = size * H.tall;
    const z = R * H.deep * (2 * told(i, 6) - 1), reach = Math.max(0, JARS.air.rings[0]! * Math.sqrt(R * R - z * z) - size - H.roll.slide * widthM);
    const x = reach * (2 * ((i + told(i, 7)) / (of.heaps ?? 1)) - 1), y = Math.max(high + H.roll.rise * heightM, top * (H.at[0] + (H.at[1] - H.at[0]) * told(i, 8)));
    const first = position.length / 3, down = y - drop * high;
    position.push(x, down, z);
    across.push(middle);
    for (let k = 0; k < H.corners; k++) {
      const a = (2 * Math.PI * k) / H.corners;
      position.push(x + grow * size * Math.sin(a), down - grow * high * Math.cos(a), z);
      across.push(1);
      index.push(first, first + 1 + k, first + 1 + ((k + 1) % H.corners));
    }
  }
  const at = new Float32Array(position);
  return { position: at, middle: at, along: new Float32Array(at.length), across: new Float32Array(across), index: new Uint32Array(index), pieces: Math.max(1, of.heaps ?? 1) };
}

/**
 * THE HEAPS' WISPS (LAB, Dec 15, 2026, 4:16 AM MT; the lead's D1986: "then wisped heap edges"; SEEN at head 9d9d5127 beside approved 16: each heap a soft ball with a
 * round outline, where the picture's fog has no ball in it). Each heap has JARS.air.heaps.wisps.count thin soft rounds lying across it, longer than high and tilted, each
 * its own length, height, tilt and place by the heap's number alone (no chance in it), of a thinner cover than the heap: laid over the heaps they run one ball's edge into
 * the next, so the top is one torn mass. Every point inside the glass's upright wall, on or over the plate, through the roll's whole ring. They ride with their heap's set.
 */
export function wispsMesh(widthM: number, heightM: number, of: Air, half?: number): ValleyRibbons {
  const H = JARS.air.heaps, W = H.wisps, R = widthM / 2, top = of.top * heightM, position: number[] = [], across: number[] = [], index: number[] = [];
  const middle = Math.sqrt(1 - Math.sqrt(H.cover * W.cover)), most = heightM - R - H.roll.rise * heightM, of2 = (pair: readonly number[], t: number): number => pair[0]! + (pair[1]! - pair[0]!) * t;
  for (let i = 0; i < (of.heaps ?? 0); i++) {
    if (half !== undefined && i % 2 !== half) continue;
    // The heap's own size and place, as heapsMesh has them.
    const size = R * (H.sizeR[0] + (H.sizeR[1] - H.sizeR[0]) * told(i, 5)), high = size * H.tall;
    const z = R * H.deep * (2 * told(i, 6) - 1), reach = Math.max(0, JARS.air.rings[0]! * Math.sqrt(R * R - z * z) - size - H.roll.slide * widthM);
    const x = reach * (2 * ((i + told(i, 7)) / (of.heaps ?? 1)) - 1), y = Math.max(high + H.roll.rise * heightM, top * (H.at[0] + (H.at[1] - H.at[0]) * told(i, 8)));
    for (let w = 0; w < W.count; w++) {
      const bound = reach + size, a = Math.min(bound, size * of2(W.wide, told(i, 11 + w))), b = size * of2(W.tall, told(i, 13 + w)), tilt = W.tiltRad * (2 * told(i, 15 + w) - 1);
      // Its reach up and down as it lies tilted: the whole wisp stands under the glass's shoulder and over the plate by its place (the corners' own bounds, below, are the last word).
      const ext = Math.hypot(a * Math.sin(tilt), b * Math.cos(tilt)), low = H.roll.rise * heightM;
      const cx = Math.max(a - bound, Math.min(bound - a, x + (w - (W.count - 1) / 2) * size * of2(W.side, told(i, 17 + w)))), cy = Math.max(low + ext, Math.min(most - ext, y + high * of2(W.up, told(i, 19 + w)))), first = position.length / 3;
      position.push(cx, cy, z);
      across.push(middle);
      for (let k = 0; k < H.corners; k++) {
        const t = (2 * Math.PI * k) / H.corners, u = a * Math.cos(t), v = b * Math.sin(t);
        position.push(cx + u * Math.cos(tilt) - v * Math.sin(tilt), Math.max(H.roll.rise * heightM, Math.min(most, cy + u * Math.sin(tilt) + v * Math.cos(tilt))), z);
        across.push(1);
        index.push(first, first + 1 + k, first + 1 + ((k + 1) % H.corners));
      }
    }
  }
  const at = new Float32Array(position);
  return { position: at, middle: at, along: new Float32Array(at.length), across: new Float32Array(across), index: new Uint32Array(index), pieces: Math.max(1, of.heaps ?? 1) };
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
export function dropsMesh(widthM: number, heightM: number, count: number, rim = false): ValleyRibbons {
  const D = JARS.drops, R = widthM / 2, position: number[] = [], across: number[] = [], index: number[] = [];
  // LAB (D1776 item 2): a bead is two bodies of one place: its bright point (this, as told) and, with `rim`, its dark, as wide as the bead and a little over the point.
  const middle = Math.sqrt(1 - Math.sqrt(rim ? D.rim.cover : D.cover));
  for (let i = 0; i < count; i++) {
    const whole = (D.sizeM[0] + (D.sizeM[1] - D.sizeM[0]) * told(i, 3) ** 2) / 2, half = rim ? whole : whole * D.point, high = half * D.tall;
    const t = Math.PI * (D.sides + (1 - 2 * D.sides) * told(i, 1)), y = heightM * (D.from + (D.to - D.from) * told(i, 2)) + (rim ? D.rim.up * whole * D.tall : 0);
    const over = Math.max(0, y - (heightM - R)), r = D.ring * Math.sqrt(Math.max(0, R * R - over * over));
    const first = position.length / 3;
    const x = r * Math.cos(t), z = r * Math.sin(t), ax = Math.sin(t) * half, az = -Math.cos(t) * half; // toward the eye's right: every face turns to the eye
    // Its four corners stand on its two middles (under, right, over, left): with its cover whole at the middle and nothing at them it is seen round, where four at its box's corners were seen as a square (SEEN Dec 14, 2026, at 5 px wide).
    // LAB (D1776 round 2): `corners` of them round the middle, the first under it and on by the eye's right, so a bead of 9 px is seen round where four were seen as a diamond (SEEN Dec 14, 2026).
    position.push(x, y, z);
    across.push(middle);
    for (let k = 0; k < D.corners; k++) {
      const a = (2 * Math.PI * k) / D.corners, c = Math.sin(a);
      position.push(x + ax * c, y - high * Math.cos(a), z + az * c);
      across.push(1);
      index.push(first, first + 1 + k, first + 1 + ((k + 1) % D.corners));
    }
  }
  const at = new Float32Array(position);
  return { position: at, middle: at, along: new Float32Array(at.length), across: new Float32Array(across), index: new Uint32Array(index), pieces: count };
}

export const domeInsidePart: PartFactory = (context): PartDrawer => {
  const bolts = new Map<string, ReturnType<typeof createBolt>>(), size = new Vector2();
  const airs = new Map<string, ValleysDrawn>(), model = new Matrix4();
  /** The air of a jar's kind and height: one body a kind and a height, made where there is none; a jar whose kind holds no air has none. */
  const airOf = (jar: WorldObject, objects: readonly WorldObject[], second = false): ValleysDrawn | undefined => {
    const kind = shownKind(jar.values.kind, jar.values.index, objects), of = airOfKind(kind, context.config.kinds), key = String(kind) + ' ' + jar.box[1] + (second ? ' second' : '');
    let air = airs.get(key);
    if (of && !air) airs.set(key, (air = drawValleys(context.renderer, airMesh(jar.box[0], jar.box[1], of, second ? JARS.air.drift.apart : 0), { widthM: 0, liftM: 0, cuts: 1, colour: of.colour, gain: 1, leastPx: 1, over: true, most: of.most, through: true, tint: JARS.air.tint })));
    return air;
  };
  /** A NIGHT IN A JAR (LAB; `dark`): the air's own form once more as a dark, under its light: what a whole cover of it leaves of the frame. One body a kind and a height. */
  const darkOf = (jar: WorldObject, objects: readonly WorldObject[]): ValleysDrawn | undefined => {
    const kind = shownKind(jar.values.kind, jar.values.index, objects), of = airOfKind(kind, context.config.kinds), key = 'dark ' + String(kind) + ' ' + jar.box[1];
    let dark = airs.get(key);
    if (of?.dark && !dark) airs.set(key, (dark = drawValleys(context.renderer, airMesh(jar.box[0], jar.box[1], of), { widthM: 0, liftM: 0, cuts: 1, colour: of.dark, gain: 1, leastPx: 1, dark: true, through: true })));
    return dark;
  };
  /** The dark under a jar's floor (underMesh): one body a kind and a jar's width, made where the kind's air has `under`. */
  const underOf = (jar: WorldObject, objects: readonly WorldObject[]): ValleysDrawn | undefined => {
    const kind = shownKind(jar.values.kind, jar.values.index, objects), of = airOfKind(kind, context.config.kinds), key = 'under ' + String(kind) + ' ' + jar.box[0];
    let under = airs.get(key);
    if (of?.under && !under) airs.set(key, (under = drawValleys(context.renderer, underMesh(jar.box[0], of), { widthM: 0, liftM: 0, cuts: 1, colour: JARS.air.under, gain: 1, leastPx: 1, dark: true, through: true })));
    return under;
  };
  /** The heaps in a jar's pool (heapsMesh): one body a kind and a jar's size, made where the kind's air has `heaps`. */
  const heapsOf = (jar: WorldObject, objects: readonly WorldObject[], half: number): ValleysDrawn | undefined => {
    const kind = shownKind(jar.values.kind, jar.values.index, objects), of = airOfKind(kind, context.config.kinds), key = 'heaps ' + String(kind) + ' ' + jar.box[1] + ' ' + half;
    let heaps = airs.get(key);
    if (of?.heaps && !heaps) airs.set(key, (heaps = drawValleys(context.renderer, heapsMesh(jar.box[0], jar.box[1], of, false, half), { widthM: 0, liftM: 0, cuts: 1, colour: of.colour, gain: 1, leastPx: 1, over: true, most: of.most, through: true, tint: JARS.air.tint })));
    return heaps;
  };
  /** The heaps' wisps (wispsMesh): one body a kind and a jar's size, made where the kind's air has `heaps`; a body of their own, so a high eye can have less of them. */
  const wispsOf = (jar: WorldObject, objects: readonly WorldObject[], half: number): ValleysDrawn | undefined => {
    const kind = shownKind(jar.values.kind, jar.values.index, objects), of = airOfKind(kind, context.config.kinds), key = 'wisps ' + String(kind) + ' ' + jar.box[1] + ' ' + half;
    let wisps = airs.get(key);
    if (of?.heaps && !wisps) airs.set(key, (wisps = drawValleys(context.renderer, wispsMesh(jar.box[0], jar.box[1], of, half), { widthM: 0, liftM: 0, cuts: 1, colour: of.colour, gain: 1, leastPx: 1, over: true, most: of.most, through: true, tint: JARS.air.tint })));
    return wisps;
  };
  /** The dark in a pool toward its foot (sinkMesh): one body a kind and a jar's size, made where the kind's air has `heaps`. */
  const sinkOf = (jar: WorldObject, objects: readonly WorldObject[]): ValleysDrawn | undefined => {
    const kind = shownKind(jar.values.kind, jar.values.index, objects), of = airOfKind(kind, context.config.kinds), key = 'sink ' + String(kind) + ' ' + jar.box[1];
    let sink = airs.get(key);
    if (of?.heaps && !sink) airs.set(key, (sink = drawValleys(context.renderer, sinkMesh(jar.box[0], jar.box[1], of), { widthM: 0, liftM: 0, cuts: 1, colour: JARS.air.heaps.sink.colour, gain: 1, leastPx: 1, dark: true, through: true })));
    return sink;
  };
  /** A pool's lit sides (sidesMesh): one body a kind, a jar's size, a side and a light (the rim's or the sun's), made where the kind's air has `heaps`. */
  const sidesOf = (jar: WorldObject, objects: readonly WorldObject[], side: 1 | -1, which: 'rim' | 'sun'): ValleysDrawn | undefined => {
    const kind = shownKind(jar.values.kind, jar.values.index, objects), of = airOfKind(kind, context.config.kinds), key = which + ' ' + String(kind) + ' ' + jar.box[1] + ' ' + side, L = JARS.air.heaps.sides;
    let sides = airs.get(key);
    if (of?.heaps && !sides) airs.set(key, (sides = drawValleys(context.renderer, sidesMesh(jar.box[0], jar.box[1], of, side, L[which]), { widthM: 0, liftM: 0, cuts: 1, colour: L[which].colour, gain: 1, leastPx: 1, over: true, most: L.most, tint: L[which].tint, through: true })));
    return sides;
  };
  /** A pool's other bodies, for the door: the dark under it, its second body where it drifts, the dark toward its foot, and its shades, heaps and wisps by set. */
  const poolOf = (jar: WorldObject, objects: readonly WorldObject[]): (ValleysDrawn | undefined)[] => [
    darkOf(jar, objects), underOf(jar, objects), airOfKind(shownKind(jar.values.kind, jar.values.index, objects), context.config.kinds)?.billow !== undefined ? airOf(jar, objects, true) : undefined, sinkOf(jar, objects),
    ...[0, 1].flatMap((half) => [shadesOf(jar, objects, half), heapsOf(jar, objects, half), wispsOf(jar, objects, half)]), sidesOf(jar, objects, 1, 'rim'), sidesOf(jar, objects, -1, 'rim'), sidesOf(jar, objects, 1, 'sun'), sidesOf(jar, objects, -1, 'sun'),
  ];
  /** The heaps' shades (heapsMesh with `shade`): a dark body under the heaps, one a kind and a jar's size, made where the kind's air has `heaps`. */
  const shadesOf = (jar: WorldObject, objects: readonly WorldObject[], half: number): ValleysDrawn | undefined => {
    const kind = shownKind(jar.values.kind, jar.values.index, objects), of = airOfKind(kind, context.config.kinds), key = 'shades ' + String(kind) + ' ' + jar.box[1] + ' ' + half;
    let shades = airs.get(key);
    if (of?.heaps && !shades) airs.set(key, (shades = drawValleys(context.renderer, heapsMesh(jar.box[0], jar.box[1], of, true, half), { widthM: 0, liftM: 0, cuts: 1, colour: JARS.air.heaps.shade.colour, gain: 1, leastPx: 1, dark: true, through: true })));
    return shades;
  };
  /** The drops on a jar's glass: one body a count and a jar's size, made where there is none. With `rim`: the beads' dark (LAB, D1776 item 2), a body that leaves less of the frame under it. */
  const dropsOf = (jar: WorldObject, rim = false): ValleysDrawn => {
    const count = dropsOfKind(jar.values.kind, context.config.kinds), key = (rim ? 'rims ' : 'drops ') + count + ' ' + jar.box[0] + ' ' + jar.box[1];
    let drops = airs.get(key);
    if (!drops) airs.set(key, (drops = drawValleys(context.renderer, dropsMesh(jar.box[0], jar.box[1], count, rim), rim ? { widthM: 0, liftM: 0, cuts: 1, colour: JARS.drops.rim.colour, gain: 1, leastPx: 1, dark: true } : { widthM: 0, liftM: 0, cuts: 1, colour: JARS.drops.colour, gain: 1, leastPx: 1, over: true })));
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
    // LAB (D1776 round 2): the air and the beads are drawn after the jar's glass (the pass the glass is drawn in; this part stands after the jars' in the list). Drawn before it they
    // were seen through the glass, which shows near its rim what is beside the jar: the air stood as a box 0.83 of the jar wide with upright sides (MEASURED Dec 14, 2026, iPad: the
    // body from x 522 to 669 in a glass from 507 to 684) and no bead stood on the glass's outer sixth.
    passes: ['stamp', 'glass', OVER],
    draw(pass) {
      if (pass.name === 'stamp') {
        const near = jarLights(pass.frame.objects);
        lights = near.length;
        if (pass.shared.near) setNear(pass.shared.near, near);
        return;
      }
      if (pass.name !== OVER) draws = 0;
      if (pass.name === OVER) {
        // The air first, each jar's turned to the eye about the upright, over the glass.
        // THE NIGHT (LAB, Dec 14, 2026; the vapour seat's SEEN on iPhone, Fog at 10 PM, Now to Places from frame 224: a white body on the jar's floor in a night jar; MEASURED by
        // knock-out by part at frame 236: this file's air). The air's colour is many times the horizon light, fit at the showcase's dusk, and the exposure rises after dark, so it
        // stood blown white. It takes the frame's night share (the glass's uNight, ../glass/settings.ts: 1 at the fit's dusk and by day, so those hours are the same to the bit).
        const frameLight = glassOfFrame(context.renderer), horizon = frameLight?.uHorizonLight?.value as ArrayLike<number> | undefined, share: unknown = frameLight?.uNight?.value, night = typeof share === 'number' ? Math.max(0, share) ** JARS.air.night : 1;
        // THE AIR'S TINT (LAB, Dec 14, 2026, late evening; MEASURED on approved iPad 16 at the pool's middle: 135, 136, 152 where ours stood 164, 165, 169 by the horizon's
        // warm light alone at dusk): the air's light is the horizon's strength, turned by JARS.air.zenith toward the zenith's own tint. A grey sky's zenith has no tint, so a
        // grey day's pool is as it was.
        const zenith = frameLight?.uZenithLight?.value as ArrayLike<number> | undefined, weigh = (of: ArrayLike<number>): number => 0.2126 * of[0]! + 0.7152 * of[1]! + 0.0722 * of[2]!;
        const lit = horizon && zenith && weigh(zenith) > 0 ? [0, 1, 2].map((i) => horizon[i]! + JARS.air.zenith * ((zenith[i]! / weigh(zenith)) * weigh(horizon) - horizon[i]!)) : horizon;
        const light = lit ? [lit[0]! * night, lit[1]! * night, lit[2]! * night] : undefined, eye = pass.camera.position;
        if (light) for (const jar of jars(pass.frame.objects)) {
          const [x, , z] = jar.at.position, air = airOf(jar, pass.frame.objects), [seat] = jarSeat(jar, pass.frame.objects);
          // THE POOL RIDES IN WITH ITS GLASS (LAB, Dec 14, 2026, late evening; the lead's D1948, pool term 4: "the pool is in the jar from the first frame the dome is seen, it
          // rides in with the glass"; before it the pool stood on the plate and came by the seat, hard to read before frame 208). A body with heaps stands on its jar's own foot,
          // whole by the glass's share alone (9:41 AM MT, Dec 15: by its first vapour, poolHere), so it comes down on the plate inside its glass. The jar's place is the stage's: no lift is made here.
          // EVERY AIR (LAB, Dec 15, 2026, 3:14 AM MT; SEEN on iPad, Now to Places at frames 192 to 208, Rain, Thunderstorm and Sunny: the others stood on the plate by the greater of
          // the jar's seat and its own cloud (jarSeat, airWithCloud), a pale or violet stump on the bare plate under the lifted glass): every jar's air stands on its jar's own
          // foot as the pool does. MEASURED: from frame 224 on the frames are the same to the bit for the three kinds. 3:32 AM MT: their share stays the greater of the seat
          // and the cloud, as it was (whole by the glass alone, as the pool is, a violet slab with a level foot hung in the sky at frame 176 where the glass is a faint line).
          const own = airOfKind(shownKind(jar.values.kind, jar.values.index, pass.frame.objects), context.config.kinds), pools = own?.heaps !== undefined, floor = jar.at.position[1] - jar.box[1] / 2;
          const come = pools ? 1 : Math.max(seat, airWithCloud(jar, pass.frame.objects)), there = (pools ? poolHere(jar) : glassHere(jar) * come), turn = Math.atan2(eye.x - x, eye.z - z);
          const stand = (angle: number): Matrix4 => model.makeRotationY(angle).setPosition(x, floor, z);
          // THE FOG DRIFTS (LAB, Dec 14, 2026, evening; the lead's order 1: "heaps of unlike heights with soft shoulders that move"): a body with billow is two bodies of unlike
          // lumps and heads, each at JARS.air.drift.share, swaying apart about the jar's upright by the frame's own bars (motionBars; no clock read here); still under reduced motion.
          const drifts = airOfKind(shownKind(jar.values.kind, jar.values.index, pass.frame.objects), context.config.kinds)?.billow !== undefined, D = JARS.air.drift;
          const sway = drifts && !pass.frame.reducedMotion ? D.swayRad * Math.sin((2 * Math.PI * pass.frame.motionBars) / D.periodBars) : 0;
          const under = underOf(jar, pass.frame.objects);
          // SEEN FROM ABOVE (LAB, Dec 14, 2026, late evening; MEASURED on iPhone at head 431242e0 by the dark alone: the pale round on the jar's floor is the pool's own foot,
          // seen down through its near walls where they are thickest): a body with a dark under it is thinner to an eye over it, by JARS.air.above times the sine of the
          // eye's height over the jar's floor. An eye level with the floor (iPad's, nearly): as it was.
          // EVERY AIR FROM ABOVE (LAB, Dec 15, 2026, 1:21 PM MT; SEEN on iPhone at dusk: the sun's haze a pale beige mound to its icon's foot, the storm's and the night's a
          // bright blue round on the floor, where approved iPhone 16 shows those jars nearly clear): an air with `above` of its own is thinner to an eye over it by that many
          // times the same sine, to nothing and no further. A body with a dark under it (the fog's): JARS.air.above, as it was, the same to the bit.
          const thins = under ? JARS.air.above : own?.above ?? 0, high = thins ? Math.max(0, eye.y - floor) / Math.hypot(eye.x - x, eye.y - floor, eye.z - z) : 0, seen = there * Math.max(0, 1 - thins * high);
          // The dark itself comes in with the eye's height (whole from 1 over JARS.air.underBy): edge on it stood as a thin dark line round the plate (SEEN on iPad, Fog at 1 PM).
          if (under) { under.draw(pass.camera, model.makeRotationY(turn).setPosition(x, floor, z), there * Math.min(1, high * JARS.air.underBy)); draws += 1; }
          // THE POOL'S BODY IN SHADE (LAB, Dec 15, 2026, 3:52 AM MT; the lead's D1948, pool term 5; JARS.air.heaps.shade.body): a pool's body is lit to a lower limit than
          // its heaps where no direct sun reaches the stage (the frame's uSunShare, the sky's own; read, never written), so the heaps stand lit over a shaded body. The limit
          // is the body's own (`most`), brought down by the light handed to the draw: the body's hue and its cover are as they were. Under a whole sun: the same to the bit.
          const shut = 1 - ((frameLight?.uSunShare?.value as ArrayLike<number> | undefined)?.[0] ?? 1), top = Math.max(light[0]!, light[1]!, light[2]!);
          const dim = pools && own && top > 0 ? Math.min(1, (own.most * (1 - JARS.air.heaps.shade.body * shut)) / (Math.max(...own.colour) * top)) : 1, shaded = dim < 1 ? light.map((v) => v * dim) : light;
          const dark = darkOf(jar, pass.frame.objects);
          if (dark) { dark.draw(pass.camera, stand(turn + sway), seen); draws += 1; }
          if (air) { air.draw(pass.camera, stand(turn + sway), seen * (drifts ? D.share : 1), undefined, shaded); draws += 1; }
          const second = drifts ? airOf(jar, pass.frame.objects, true) : undefined;
          if (second) { second.draw(pass.camera, stand(turn - sway * D.counter), seen * D.share, undefined, shaded); draws += 1; }
          // The pool darkens toward its foot (sinkMesh): over the body and its second, under the heaps and their shades; it stands still with the jar. Less of it where no
          // direct sun reaches the stage (`shut` of it gone under a covered sky, whose light is all round the jar), and less to an eye over the jar, which sees the pool's
          // lit top and not its foot (`high` of it for each 1 of the eye's sine past the heaps' `lower.from`). And by the jar's seat (jarSeat; Dec 15, 2026, 8:40 AM MT;
          // MEASURED on iPad, Fog at 1 PM, Now to Places: in the lifted glass the dark foot stood as a level step of 30, 43 and 46 levels of green in 2 rows at frames
          // 196, 204 and 212; by the seat 19, 32 and 39): the dark is the pool lying on its plate, and comes as the jar comes down on it. Seated: the same to the bit.
          const S = JARS.air.heaps.sink, sunk = pools ? seen * seat * (1 - S.shut * shut) * Math.max(0, 1 - S.high * Math.max(0, high - JARS.air.heaps.lower.from)) : 0;
          const sink = sunk > 0 ? sinkOf(jar, pass.frame.objects) : undefined;
          if (sink) { sink.draw(pass.camera, stand(turn), sunk); draws += 1; }
          // THE HEAPS ROLL (LAB, Dec 14, 2026, late evening; the lead's D1948, pool term 3: "the heaps move: a slow roll that can be followed over 2 s at film size, inside
          // the glass, no hard edge, back at the loop's end"): the heaps are two sets (every other one), each going once round a small upright ring across the eye in
          // JARS.air.heaps.roll.periodBars of the frame's bars (the loop, kit/spec/MOTION.md M5), the second half a turn behind, so one set rises as the other sinks and they
          // pass one another. Their shades first, both sets, then the heaps over them. Still under reduced motion. No clock read here.
          // SEEN FROM ABOVE the heaps stand lower (JARS.air.heaps.lower), so they lie on the floor's round and are not a haze hung over it; an eye near the floor's level: as it was.
          const H = JARS.air.heaps, rolls = pass.frame.reducedMotion ? 0 : 1;
          const rolled = (half: number): Matrix4 => {
            const p = (2 * Math.PI * pass.frame.motionBars) / H.roll.periodBars + half * Math.PI, side = rolls * H.roll.slide * jar.box[0] * Math.cos(p);
            model.makeRotationY(turn).setPosition(x + side * Math.cos(turn), floor + rolls * H.roll.rise * jar.box[1] * Math.sin(p), z - side * Math.sin(turn));
            model.elements[5] = Math.max(H.lower.least, 1 - H.lower.by * Math.max(0, high - H.lower.from));
            return model;
          };
          // THE POOL'S LIT SIDES (sidesMesh; Dec 15, 2026, 7:49 AM MT, then 8:15 AM MT): where direct sun reaches the stage (the frame's uSunShare; none under a covered
          // sky, so Fog at 1 PM is as it was), and less to an eye over the jar by a figure of their own (JARS.air.heaps.sides.high; Dec 15, 2026, 9:15 AM MT: SEEN on
          // iPhone at head ab2c5877, Places page 2 at 7:42 PM: by the pool's dark's figure they were not drawn at all there, 0 px by a knock-out, and the pool stood
          // unlit beside the glass's warm rim). The rim's pale light, broad, on both sides, over the body and its
          // shade and UNDER the heaps and their shades (SEEN at head 7257d14d: over the heaps it was a smooth veil, and the heaps by the glass told less). The sun's
          // warm light LAST, over the heaps, at a lesser cover (SEEN at head 8d8a1fac: under the heaps too, the sides by the glass stood tan and short of the picture's
          // pale pink two and three steps in): the side that looks toward the sun as the sky shows it (uSunDir turned by uSkyTurn, as the sky's shader turns it) the
          // whole of it and the other JARS.air.heaps.sides.sun.least of it. Each is white taken its own `tint` of the way to the sun's hue after the air (the frame's
          // uSunCol): pale at noon, warm at a low sun. Both by the sun's strength up to the whole at 1 over `per` (the greatest channel of uSunCol), cover and light
          // alike: none at night, and no dark veil then. All read, never written.
          const sunCol = frameLight?.uSunCol?.value as ArrayLike<number> | undefined;
          let sidesBy = 0, sidesToward = 0, sidesHue: number[] | undefined;
          if (pools && shut < 1 && sunCol) {
            const L = H.sides, sun = frameLight?.uSunDir?.value as { x: number; z: number } | undefined, sky = (frameLight?.uSkyTurn?.value as ArrayLike<number> | undefined) ?? [1, 0];
            const sx = sun ? sun.x * sky[0]! - sun.z * sky[1]! : 0, sz = sun ? sun.x * sky[1]! + sun.z * sky[0]! : 0, flat = Math.hypot(sx, sz), toward = flat > 0 ? (sx * Math.cos(turn) - sz * Math.sin(turn)) / flat : 0;
            const strong = Math.max(sunCol[0]!, sunCol[1]!, sunCol[2]!), by = Math.min(1, strong * L.per), whole = by * seen * (1 - shut) * Math.max(0, 1 - L.high * Math.max(0, high - H.lower.from));
            const hue = strong > 0 ? [(sunCol[0]! / strong) * by, (sunCol[1]! / strong) * by, (sunCol[2]! / strong) * by] : [0, 0, 0];
            sidesBy = whole; sidesToward = toward; sidesHue = hue;
            if (whole > 0) for (const side of [1, -1] as const) {
              const rim = sidesOf(jar, pass.frame.objects, side, 'rim');
              if (rim) { rim.draw(pass.camera, stand(turn), whole, undefined, hue); draws += 1; }
            }
          }
          for (const half of [0, 1]) { const shades = shadesOf(jar, pass.frame.objects, half); if (shades) { shades.draw(pass.camera, rolled(half), seen); draws += 1; } }
          // THE WISPS AND A HIGH EYE (LAB, Dec 15, 2026, 4:47 AM MT; SEEN on iPhone at head 3b159ad1, the roll's frames 360 and 600: lowered with their heaps, the wisps lay as
          // thin flat lines across them): each set's wisps after its heaps, by the share of the heaps' height a high eye leaves over JARS.air.heaps.wisps.least; an eye near
          // the floor's level has them whole (iPad: the same to the bit as one body with the heaps), an eye that lowers the heaps to that least or under has none and no draw.
          const wispy = seen * Math.max(0, (Math.max(H.lower.least, 1 - H.lower.by * Math.max(0, high - H.lower.from)) - H.wisps.least) / (1 - H.wisps.least));
          for (const half of [0, 1]) {
            const heaps = heapsOf(jar, pass.frame.objects, half), wisps = wispy > 0 ? wispsOf(jar, pass.frame.objects, half) : undefined;
            if (heaps) { heaps.draw(pass.camera, rolled(half), seen, undefined, light); draws += 1; }
            if (wisps) { wisps.draw(pass.camera, rolled(half), wispy, undefined, light); draws += 1; }
          }
          // The sides' sun light, last, over the heaps (see THE POOL'S LIT SIDES above).
          if (sidesBy > 0) for (const side of [1, -1] as const) {
            const S = H.sides.sun, looks = S.least + (1 - S.least) * Math.max(0, side * sidesToward), lit = sidesOf(jar, pass.frame.objects, side, 'sun');
            if (lit) { lit.draw(pass.camera, stand(turn), sidesBy * looks, undefined, sidesHue); draws += 1; }
          }
        }
        // Then the drops on each jar's glass, over its air and what stands inside.
        if (light) for (const jar of jars(pass.frame.objects)) {
          const [x, y, z] = jar.at.position;
          // The beads are the glass's own (LAB, Dec 14, 2026, evening; the lead's eye: "the jars are dry"): they go by the glass's share alone, not by the kept share.
          const there = glassHere(jar);
          model.makeRotationY(Math.atan2(eye.x - x, eye.z - z)).setPosition(x, y - jar.box[1] / 2, z);
          // A bead's dark first, then its bright point over it (LAB, D1776 item 2).
          dropsOf(jar, true).draw(pass.camera, model, there); draws += 1;
          dropsOf(jar).draw(pass.camera, model, there, undefined, light); draws += 1;
        }
        return;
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
    // THE DOOR (kit/03-METHOD.md part 16): a jar's air is made by the valleys' own door, one body a call (a pool's other bodies too, poolOf: LAB, Dec 15, 2026, 4:47 AM MT;
    // FOUND by reading: the heaps, their shades, the dark and the second body were made at their first draw); a storm jar's
    // channel is laid and drawn once where nothing is seen (./door.ts), one jar a call, so its buffers and its two
    // programs are made behind the cover and a frame only fills them.
    warmBuffers(_renderer, _layout, frame) {
      for (const jar of jars(frame?.objects ?? [])) if (airOf(jar, frame?.objects ?? [])?.warm()) return true;
      for (const jar of jars(frame?.objects ?? [])) for (const body of poolOf(jar, frame?.objects ?? [])) if (body?.warm()) return true;
      for (const jar of jars(frame?.objects ?? [])) if (dropsOf(jar).warm() || dropsOf(jar, true).warm()) return true;
      const next = struck(frame?.objects ?? []).find((one) => !bolts.has(one.id));
      if (!next) return false;
      warmScene(context.renderer, boltOf(next, 1, 1).scene);
      return true;
    },
    info: () => ({ draws, lights }),
    dispose: () => { bolts.forEach((bolt) => bolt.dispose()); airs.forEach((air) => air.dispose()); },
  };
};
