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
import { standsOver } from './stand';

/** A foot standing in the sea: its axis on the resting water and its rim's radius, m. */
/** A foot in the sea: its axis on the resting water and its rim's radius, m; whether its packet is the far one (FEET.point); whether it hangs over the water, so stands in no dark. */
/** `over`: how much of it stands over the water, 0 to 1 (./stand.ts, standsOver); left out, it stands whole. Its dark goes by it (D1772). */
export interface Foot { x: number; z: number; r: number; far?: boolean; hangs?: boolean; over?: number }

/** A stamp's size is its class: a near packet (a pillar's), a far packet (FEET.point), the hollow. The copy's two class bounds lie halfway between them. */
const NEAR = 1, FAR = 1.5, HOLLOW = 2;
type V3 = readonly [number, number, number];
interface Stood { part: string; at: { position: V3; scale: V3 }; box: V3; values?: Readonly<Record<string, unknown>> }

/** Whether an object stands in the sea: a part of FEET.parts; of a part made of pieces in a line (FEET.ends: the Sun's arch) only the line's first and last piece, its two legs' ends. */
const stands = (o: Stood): boolean =>
  FEET.parts.includes(o.part) && (!FEET.ends.includes(o.part) || (typeof o.values?.index === 'number' && typeof o.values.of === 'number' && (o.values.index === 0 || o.values.index === o.values.of - 1)));

/** The feet of a frame (the stage's seam): the objects of `FEET.parts`, in the frame's order, `FEET.most` at most, each by its box's width as it stands. */
export const feetOf = (objects: readonly Stood[]): Foot[] =>
  objects.filter(stands).slice(0, FEET.most).map((o) => ({
    // An instrument's ring is drawn aside of its box's middle (the scene's asideM): its point's foot is there.
    x: o.at.position[0] + (typeof o.values?.asideM === 'number' ? o.values.asideM : 0), z: o.at.position[2],
    // A part with a point for a foot (FEET.rimM) rings from that point's rim, not from its box's width.
    // A part made of pieces in a line (FEET.ends) lies along its box's first side: its foot is as wide as the box is deep.
    r: FEET.rimM[o.part] ?? (FEET.ends.includes(o.part) ? o.box[2] * o.at.scale[2] : o.box[0] * o.at.scale[0]) / 2, far: FEET.far.includes(o.part), hangs: o.part in FEET.rimM,
    // A week pillar rises out of the sea and sinks into it (the stage's move): its dark is as much of itself as the pillar is over the water.
    ...(standsOver(o) < 1 ? { over: standsOver(o) } : {}),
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
 * `riseBy` is the power the rings' shader raises a packet's size to for its height (uHeight.z). Returns how many were written.
 */
export function footStamps(feet: readonly Foot[], loop: number, loopS: number, S: number, out: Float32Array, reachM: number, riseBy = 1): number {
  let n = 0;
  const put = (f: Foot, age: number, size: number) => { out.set([f.x, f.z, age, size], n++ * RING_STRIDE); };
  const unit = (x: number) => Math.min(1, Math.max(0, x));
  feet.forEach((f, i) => {
    const far = f.far === true, reach = far ? reachM * FEET.point.reachTimes : reachM;
    // A point hangs over the water and stands in no dark of its own: only what stands in the sea has the hollow.
    // The lead's ruling D1772 (Dec 14, 2026): the dark was stamped whole for any pillar in the frame, however little of it stood over the
    // sea, a dark oval under a plate before its pillar showed. Its depth and its reach go by the foot's share over the water: none with the
    // pillar's top at the water, whole at its rest, no step between. The share rides in the stamp's size, above the hollow's class (the
    // stamp's ring is spent, so its size draws nothing else): HOLLOW at rest, as before to the bit, up to HOLLOW + 1 at none.
    if (f.hangs !== true && unit(f.over ?? 1) > 0) put(f, FEET.lifeS, HOLLOW + 1 - unit(f.over ?? 1));
    const over = unit(f.over ?? 1);
    for (let k = 0; k < FEET.perLoop; k++) {
      const age = ((loop + 1 - (k + i / feet.length) / FEET.perLoop) % 1) * loopS * S;
      // A sinking foot rings by its share over the water (D1789): none wholly under; its packet's size is the share to 1 / riseBy, so its height is the share.
      if (over > 0 && age < footSpentS(f.r, reach, far)) put(f, age + Math.max(f.r - RINGS.frontStartM, 0) / RINGS.speedMS, far ? FAR : NEAR * Math.pow(over, 1 / riseBy));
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
  // The feet's own field (the lead's ruling D1798 (4), Dec 14, 2026): its middle's x and z and its side, m; a side of 0 while they have none.
  const own = new Vector3(0, 0, 0);
  const material = ringMat.clone(), D = FEET.dark, P = FEET.point, tall = FEET.heightM[layout], reach = FEET.reachM[layout];
  // The hollow's stamp is a ring of the last class at the end of its life: wide enough for the hollow, its train as
  // long as its front is far, so the stamp is a whole disc.
  const far = D.reachM * (1 + D.toward), train = (RINGS.frontStartM + RINGS.speedMS * FEET.lifeS) / FEET.crestGapM;
  // Every other holder is the ring's own (the rectangle, the pixel, the eye, the pad follow it).
  // The rain's own stamps read no share (their hollow is whole): the holder is set on the rain's material here, before the copy takes its own.
  ringMat.uniforms.uHollowBy ??= { value: new Vector2(0, 0) };
  Object.assign(material.uniforms, ringMat.uniforms, {
    uReach: { value: new Vector3(reach, reach * P.reachTimes, far) }, uLife: { value: new Vector3(FEET.lifeS, P.lifeS, FEET.lifeS) }, uCrests: { value: new Vector3(FEET.crests, P.crests, train) },
    uHeight: { value: new Vector4(tall, NEAR, Math.log(P.tallTimes[layout]) / Math.log(FAR / NEAR), tall * P.tallTimes[layout]) }, uClassMm: { value: new Vector2((NEAR + FAR) / 2, (FAR + HOLLOW) / 2) }, uRingFade: { value: FEET.fadeS }, uCrestGap: { value: FEET.crestGapM },
    uHollow: { value: new Vector4((FAR + HOLLOW) / 2, D.reachM, D.reachM, D.fillS) }, uHollowDepth: { value: D.depth }, uHollowShape: { value: new Vector2(D.soft, D.toward) }, uHollowBy: { value: new Vector2(HOLLOW, 1) },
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
  return {
    mesh: new Mesh(geo, material),
    /** The square of the sea the feet's stamps are drawn in: its middle's x and z and its side, m (the sea reads the rings there while no rain stands). */
    square,
    /** The square of the feet's own field, read by the sea beside the rain's (./shaders.ts, uFeetRect); its side is 0 while the feet are stamped with the rain's rings or with no rain. */
    own,
    /** The ring of the bead that last met the sea (./bead.ts): x, z, age in real seconds, strength; the sea reads it (uBeadRing). */
    bead,
    stand(objects: readonly Stood[], reducedMotion = false): boolean {
      stood = objects; still = reducedMotion;
      const now = feetOf(objects);
      if (now.length !== feet.length || now.some((f, i) => f.x !== feet[i].x || f.z !== feet[i].z || f.r !== feet[i].r || f.over !== feet[i].over)) { feet = now; drawnAt = -1; }
      // A far packet's rings travel far and so fade slowly (FEET.point.fadeS); the fade is one number for the whole copy, so it is the far packet's while a far foot stands.
      material.uniforms.uRingFade.value = feet.some((f) => f.far === true) ? P.fadeS : FEET.fadeS;
      // With a rain in the frame the square is the rain's (about the axis, RINGS.squareM); with none it stands about the feet.
      // A foot that stands outside the rain's square was not drawn at all (MEASURED Dec 14, 2026: This Week's pillars stand 2.08 m off the axis on
      // the iPad and 1.67 m on the iPhone while Now's rain is still in the frame, 0 px of their rings and dark in the move). Then the feet are
      // stamped in a square about themselves, into a field of their own (`own`), and are not here for the rain's field.
      const rain = objects.some((o) => o.part === 'rain');
      const apart = rain && feet.some((f) => Math.max(Math.abs(f.x), Math.abs(f.z)) + f.r > RINGS.squareM / 2);
      const [x, z, side] = rain && !apart ? [0, 0, RINGS.squareM] : footSquare(feet, reach);
      square.set(x, z, side); own.set(x, z, apart ? side : 0); material.uniforms.uRingPad.value = (ringMat.uniforms.uRingPad.value * side) / RINGS.squareM;
      return feet.length > 0 && !apart;
    },
    at(loop: number): void {
      bead.fromArray(beadRing(stood, loop, loopS, still));
      if (drawnAt === loop || feet.length === 0) return;
      drawnAt = loop; geo.instanceCount = footStamps(feet, loop, loopS, S, data, reach, Math.log(P.tallTimes[layout]) / Math.log(FAR / NEAR)); attr.needsUpdate = true;
    },
    dispose(): void { geo.dispose(); material.dispose(); },
  };
}
