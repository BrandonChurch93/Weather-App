// The rings at the feet of what stands in the sea (kit/spec/MOTION.md 7.4: small rings at each pillar's foot; 2.2,
// Scales: one soft packet). No second mechanism (D88): a foot's ring is one more stamp of the rain's ring maker, the
// same stamp, the same two shader texts and so the same program, drawn into the same texture of the sea's slope. Only
// the packet's numbers are the feet's own (FEET in ./settings.ts), held by a second copy of the ring's material.
// A foot stamps its packets, each born on its rim, and one stamp more that never ages: a landing's hollow (D227, the
// stamp's third channel) standing about the rim, its ring spent (its age is its class's whole life).
// No state and no clock: the same feet and the same share of the loop give the same stamps.
import { DynamicDrawUsage, InstancedBufferAttribute, InstancedBufferGeometry, Mesh, Vector2, Vector3, Vector4, type ShaderMaterial } from 'three';
import { RING_STRIDE } from './rings';
import { beadRing } from './bead';
import { FEET, RINGS } from './settings';

/** A foot standing in the sea: its axis on the resting water and its rim's radius, m. */
/** A foot in the sea: its axis on the resting water and its rim's radius, m; whether its packet is the far one (FEET.point); whether it hangs over the water, so stands in no dark. */
/** `up`: the share of its height that stands over the resting water, for a part that rises out of the sea (FEET.rises); left out, 1. */
export interface Foot { x: number; z: number; r: number; far?: boolean; hangs?: boolean; up?: number }

/** A stamp's size is its class: a near packet (a pillar's), a far packet (FEET.point), the hollow. The copy's two class bounds lie halfway between them. */
const NEAR = 1, FAR = 1.5, HOLLOW = 2;
type V3 = readonly [number, number, number];
interface Stood { part: string; at: { position: V3; scale: V3 }; box: V3; values?: Readonly<Record<string, unknown>> }

/** Whether an object stands in the sea: a part of FEET.parts; of a part made of pieces in a line (FEET.ends: the Sun's arch) only the line's first and last piece, its two legs' ends. */
const stands = (o: Stood): boolean =>
  FEET.parts.includes(o.part) && (!FEET.ends.includes(o.part) || (typeof o.values?.index === 'number' && typeof o.values.of === 'number' && (o.values.index === 0 || o.values.index === o.values.of - 1)));

/** The share of a thing's height that stands over the resting water (the stage's level 0), for the parts that rise out of the sea (FEET.rises), whose place is their box's middle; for every other part nothing is said: it stands whole. */
const upOf = (o: Stood): number | undefined => {
  const tall = o.box[1] * o.at.scale[1];
  return FEET.rises.includes(o.part) && tall > 0 ? Math.min(Math.max((o.at.position[1] + tall / 2) / tall, 0), 1) : undefined;
};

/** The feet of a frame (the stage's seam): the objects of `FEET.parts`, in the frame's order, `FEET.most` at most, each by its box's width as it stands. */
export const feetOf = (objects: readonly Stood[]): Foot[] =>
  objects.filter(stands).slice(0, FEET.most).map((o) => ({
    // An instrument's ring is drawn aside of its box's middle (the scene's asideM): its point's foot is there.
    x: o.at.position[0] + (typeof o.values?.asideM === 'number' ? o.values.asideM : 0), z: o.at.position[2],
    // A part with a point for a foot (FEET.rimM) rings from that point's rim, not from its box's width.
    // A part made of pieces in a line (FEET.ends) lies along its box's first side: its foot is as wide as the box is deep.
    r: FEET.rimM[o.part] ?? (FEET.ends.includes(o.part) ? o.box[2] * o.at.scale[2] : o.box[0] * o.at.scale[0]) / 2, far: FEET.far.includes(o.part), hangs: o.part in FEET.rimM, up: upOf(o),
  }));

/**
 * The square of the sea a frame's feet ring in, with no rain in the frame: [its middle's x, its middle's z, its side],
 * m. Its middle is the feet's own (to the millimetre, so feet about the axis keep the axis), and its side is the
 * rain's square or as much wider as holds every foot's reach inside the square's soft edge (FEET.squareEdge).
 * `reachM` is the layout's (FEET.reachM).
 */
export function footSquare(feet: readonly Foot[], reachM: number): [number, number, number] {
  if (feet.length === 0) return [0, 0, RINGS.squareM];
  const mm = (v: number) => Math.round(v * 1000) / 1000 + 0;
  const x = mm(feet.reduce((sum, f) => sum + f.x, 0) / feet.length), z = mm(feet.reduce((sum, f) => sum + f.z, 0) / feet.length);
  const far = Math.max(...feet.map((f) => Math.max(Math.abs(f.x - x), Math.abs(f.z - z)) + (f.far === true ? reachM * FEET.point.reachTimes : reachM)));
  return [x, z, Math.max(RINGS.squareM, (2 * far) / FEET.squareEdge)];
}

/**
 * The square where a part that rises out of the sea stands (FEET.rises: the week's pillars, far from the axis in the
 * move from Now). One law with a rain in the frame and without, so nothing steps on the frame the rain leaves the
 * list. Its middle goes from where it stood before the part came (the axis; with no rain, the other feet's own middle)
 * to the middle of all the feet, by the least share out (`up`) of the rising feet. Its side holds every foot's reach,
 * a rising foot's by its claim (whole at FEET.opens of its height out), and the rain's widest ring about the axis
 * (FEET.axisM) while the least share out is under FEET.holds, less from there to none: the rain's presence is not
 * read for it, so the side is the same on the frame the rain leaves. With every foot whole it is footSquare.
 */
export function riseSquare(feet: readonly Foot[], reachM: number, rain: boolean): [number, number, number] {
  const s = Math.min(1, ...feet.map((f) => f.up ?? 1));
  if (s >= 1) return footSquare(feet, reachM);
  const mm = (v: number) => Math.round(v * 1000) / 1000 + 0, [cx, cz] = footSquare(feet, reachM);
  const [bx, bz] = rain ? [0, 0] : footSquare(feet.filter((f) => f.up === undefined), reachM);
  const x = mm(bx + (cx - bx) * s), z = mm(bz + (cz - bz) * s);
  const held = (Math.max(Math.abs(x), Math.abs(z)) + FEET.axisM) * Math.min((1 - s) / (1 - FEET.holds), 1);
  const far = Math.max(held, ...feet.map((f) => (Math.max(Math.abs(f.x - x), Math.abs(f.z - z)) + (f.far === true ? reachM * FEET.point.reachTimes : reachM)) * (f.up === undefined ? 1 : Math.min(f.up / FEET.opens, 1))));
  return [x, z, Math.max(RINGS.squareM, (2 * far) / FEET.squareEdge)];
}

/** The real seconds after its birth on a rim of radius `r` at which a packet of reach `reachM` draws nothing more: its tail has passed its reach, or its life is over. */
export const footSpentS = (r: number, reachM: number, far = false): number => {
  const of = far ? FEET.point : FEET;
  return Math.min(of.lifeS, (reachM + of.crests * FEET.crestGapM - r) / RINGS.speedMS);
};

/** The most stamps the feet can hold at once: a foot's packets of a loop and its hollow. */
export const footStampsMost = (): number => FEET.most * (FEET.perLoop + 1);

/**
 * The stamps of the feet at the loop's share `loop` (0 to 1), written into `out`: the same four numbers as a landing's
 * stamp (x, z, age in real seconds, a size: 1 a near packet, 1.5 a far packet (FEET.point), 2 the hollow). A packet's age begins where its front stands
 * on the foot's rim, so the ring leaves the glass. Each foot sends `FEET.perLoop` packets a loop, a share of a
 * packet's period behind the foot before it, so no two feet ring in step. `reachM` is the layout's (FEET.reachM).
 * Returns how many were written.
 */
export function footStamps(feet: readonly Foot[], loop: number, loopS: number, S: number, out: Float32Array, reachM: number): number {
  let n = 0;
  const put = (f: Foot, age: number, size: number) => { out.set([f.x, f.z, age, size], n++ * RING_STRIDE); };
  feet.forEach((f, i) => {
    const far = f.far === true, reach = far ? reachM * FEET.point.reachTimes : reachM;
    // A point hangs over the water and stands in no dark of its own: only what stands in the sea has the hollow.
    // A foot that rises out of the sea (`up`): none of it over the water, no stamp; else its dark is as deep as the share
    // of it that stands out (the hollow's age runs back from its fill time), and its packets reach as far as that share
    // of their way, so the rings begin on the rim as the crown breaks the water and spread as it comes up.
    const up = f.up ?? 1;
    if (!(up > 0)) return;
    if (f.hangs !== true) put(f, FEET.lifeS + (1 - up) * FEET.dark.fillS, HOLLOW);
    for (let k = 0; k < FEET.perLoop; k++) {
      const age = ((loop + 1 - (k + i / feet.length) / FEET.perLoop) % 1) * loopS * S;
      if (age < footSpentS(f.r, reach, far) * up) put(f, age + Math.max(f.r - RINGS.frontStartM, 0) / RINGS.speedMS, far ? FAR : NEAR);
    }
  });
  return n;
}

/**
 * The feet's stamps as a mesh of the ring's own stamp shape, its material copied (the program is the rain's ring's
 * own) with the feet's numbers in the copy's uniforms. `stand` takes a frame's objects and says whether a foot
 * stands; `at` writes the stamps of a share of the loop.
 */
export function footRings(ringMat: ShaderMaterial, ringGeo: InstancedBufferGeometry, loopS: number, S: number, layout: keyof typeof FEET.heightM) {
  const data = new Float32Array(footStampsMost() * RING_STRIDE), attr = new InstancedBufferAttribute(data, RING_STRIDE).setUsage(DynamicDrawUsage);
  const geo = new InstancedBufferGeometry().setIndex(ringGeo.index).setAttribute('position', ringGeo.attributes.position).setAttribute('aRing', attr);
  geo.instanceCount = 0;
  const square = new Vector3(0, 0, RINGS.squareM);
  const material = ringMat.clone(), D = FEET.dark, P = FEET.point, tall = FEET.heightM[layout], reach = FEET.reachM[layout];
  // The hollow's stamp is a ring of the last class at the end of its life: wide enough for the hollow, its train as
  // long as its front is far, so the stamp is a whole disc.
  const far = D.reachM * (1 + D.toward), train = (RINGS.frontStartM + RINGS.speedMS * FEET.lifeS) / FEET.crestGapM;
  // Every other holder is the ring's own (the rectangle, the pixel, the eye, the pad follow it).
  Object.assign(material.uniforms, ringMat.uniforms, {
    uReach: { value: new Vector3(reach, reach * P.reachTimes, far) }, uLife: { value: new Vector3(FEET.lifeS, P.lifeS, FEET.lifeS) }, uCrests: { value: new Vector3(FEET.crests, P.crests, train) },
    uHeight: { value: new Vector4(tall, NEAR, Math.log(P.tallTimes[layout]) / Math.log(FAR / NEAR), tall * P.tallTimes[layout]) }, uClassMm: { value: new Vector2((NEAR + FAR) / 2, (FAR + HOLLOW) / 2) }, uRingFade: { value: FEET.fadeS }, uCrestGap: { value: FEET.crestGapM },
    uHollow: { value: new Vector4((FAR + HOLLOW) / 2, D.reachM, D.reachM, D.fillS) }, uHollowDepth: { value: D.depth }, uHollowShape: { value: new Vector2(D.soft, D.toward) },
    // The landings' hollow widens with the camera close (HOLLOW.close); a foot's dark is its own size at every distance: no nearness is read here.
    uClose: { value: new Vector3(0, 1, 2) },
    // The square the feet's stamps are drawn in (footSquare): the copy's own, read by the sea where no rain stands.
    uRingRect: { value: square }, uRingPad: { value: ringMat.uniforms.uRingPad.value },
    // The program is the rain's ring's own, and a holder the copy lacks keeps the value the rain's stamps last wrote: a foot's stamp never rings boldly (RINGS.bold), whatever its size.
    uBold: { value: 0 },
  });
  let feet: Foot[] = [], drawnAt = -1;
  // The ring where Humidity's bead lands (./bead.ts): the sea's holder uBeadRing is this vector, written with the feet's stamps.
  const bead = new Vector4(); let stood: readonly Stood[] = [], still = false;
  let pad = ringMat.uniforms.uRingPad.value as number, padSet = pad;
  return {
    mesh: new Mesh(geo, material),
    /** The square of the sea the feet's stamps are drawn in: its middle's x and z and its side, m (the sea reads the rings there while no rain stands). */
    square,
    /** The ring of the bead that last met the sea (./bead.ts): x, z, age in real seconds, strength; the sea reads it (uBeadRing). */
    bead,
    stand(objects: readonly Stood[], reducedMotion = false): boolean {
      stood = objects; still = reducedMotion;
      const now = feetOf(objects);
      if (now.length !== feet.length || now.some((f, i) => f.x !== feet[i].x || f.z !== feet[i].z || f.r !== feet[i].r || f.up !== feet[i].up)) { feet = now; drawnAt = -1; }
      // A far packet's rings travel far and so fade slowly (FEET.point.fadeS); the fade is one number for the whole copy, so it is the far packet's while a far foot stands.
      material.uniforms.uRingFade.value = feet.some((f) => f.far === true) ? P.fadeS : FEET.fadeS;
      // With a rain in the frame the square is the rain's (about the axis, RINGS.squareM); with none it stands about the feet; where a part rises out of the sea it is riseSquare, with a rain and without.
      const rain = objects.some((o) => o.part === 'rain'), rises = feet.some((f) => f.up !== undefined);
      const [x, z, side] = rises ? riseSquare(feet, reach, rain) : rain ? [0, 0, RINGS.squareM] : footSquare(feet, reach);
      // The rain's own stamps are drawn in the same square (their rectangle and their pad are the ring's holders): the pad the pipeline set is read back whenever it is not the one written here.
      if (ringMat.uniforms.uRingPad.value !== padSet) pad = ringMat.uniforms.uRingPad.value;
      const stamped = ringMat.uniforms.uRingRect.value as Vector3;
      square.set(x, z, side); material.uniforms.uRingPad.value = (pad * side) / RINGS.squareM;
      if (rain) stamped.copy(square); else stamped.set(0, 0, RINGS.squareM);
      ringMat.uniforms.uRingPad.value = padSet = (pad * stamped.z) / RINGS.squareM;
      return feet.length > 0;
    },
    at(loop: number): void {
      bead.fromArray(beadRing(stood, loop, loopS, still));
      if (drawnAt === loop || feet.length === 0) return;
      drawnAt = loop; geo.instanceCount = footStamps(feet, loop, loopS, S, data, reach); attr.needsUpdate = true;
    },
    dispose(): void { geo.dispose(); material.dispose(); },
  };
}
