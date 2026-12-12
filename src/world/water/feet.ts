// The rings at the feet of what stands in the sea (kit/spec/MOTION.md 7.4: small rings at each pillar's foot; 2.2,
// Scales: one soft packet). No second mechanism (D88): a foot's ring is one more stamp of the rain's ring maker, the
// same stamp, the same two shader texts and so the same program, drawn into the same texture of the sea's slope. Only
// the packet's numbers are the feet's own (FEET in ./settings.ts), held by a second copy of the ring's material.
// A foot stamps its packets, each born on its rim, and one stamp more that never ages: a landing's hollow (D227, the
// stamp's third channel) standing about the rim, its ring spent (its age is its class's whole life).
// No state and no clock: the same feet and the same share of the loop give the same stamps.
import { DynamicDrawUsage, InstancedBufferAttribute, InstancedBufferGeometry, Mesh, Vector2, Vector3, Vector4, type ShaderMaterial } from 'three';
import { RING_STRIDE } from './rings';
import { FEET, RINGS } from './settings';

/** A foot standing in the sea: its axis on the resting water and its rim's radius, m. */
export interface Foot { x: number; z: number; r: number }
type V3 = readonly [number, number, number];
interface Stood { part: string; at: { position: V3; scale: V3 }; box: V3 }

/** The feet of a frame (the stage's seam): the objects of `FEET.parts`, in the frame's order, `FEET.most` at most, each by its box's width as it stands. */
export const feetOf = (objects: readonly Stood[]): Foot[] =>
  objects.filter((o) => FEET.parts.includes(o.part)).slice(0, FEET.most).map((o) => ({ x: o.at.position[0], z: o.at.position[2], r: (o.box[0] * o.at.scale[0]) / 2 }));

/** The real seconds after its birth on a rim of radius `r` at which a packet of reach `reachM` draws nothing more: its tail has passed its reach, or its life is over. */
export const footSpentS = (r: number, reachM: number): number => Math.min(FEET.lifeS, (reachM + FEET.crests * FEET.crestGapM - r) / RINGS.speedMS);

/** The most stamps the feet can hold at once: a foot's packets of a loop and its hollow. */
export const footStampsMost = (): number => FEET.most * (FEET.perLoop + 1);

/**
 * The stamps of the feet at the loop's share `loop` (0 to 1), written into `out`: the same four numbers as a landing's
 * stamp (x, z, age in real seconds, a size: 1 a packet, 2 the hollow). A packet's age begins where its front stands
 * on the foot's rim, so the ring leaves the glass. Each foot sends `FEET.perLoop` packets a loop, a share of a
 * packet's period behind the foot before it, so no two feet ring in step. `reachM` is the layout's (FEET.reachM).
 * Returns how many were written.
 */
export function footStamps(feet: readonly Foot[], loop: number, loopS: number, S: number, out: Float32Array, reachM: number): number {
  let n = 0;
  const put = (f: Foot, age: number, size: number) => { out.set([f.x, f.z, age, size], n++ * RING_STRIDE); };
  feet.forEach((f, i) => {
    put(f, FEET.lifeS, 2);
    for (let k = 0; k < FEET.perLoop; k++) {
      const age = ((loop + 1 - (k + i / feet.length) / FEET.perLoop) % 1) * loopS * S;
      if (age < footSpentS(f.r, reachM)) put(f, age + Math.max(f.r - RINGS.frontStartM, 0) / RINGS.speedMS, 1);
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
  const material = ringMat.clone(), D = FEET.dark, tall = FEET.heightM[layout], reach = FEET.reachM[layout];
  // The hollow's stamp is a ring of the second class at the end of its life: wide enough for the hollow, its train as
  // long as its front is far, so the stamp is a whole disc.
  const far = D.reachM * (1 + D.toward), train = (RINGS.frontStartM + RINGS.speedMS * FEET.lifeS) / FEET.crestGapM;
  // Every other holder is the ring's own (the rectangle, the pixel, the eye, the pad follow it).
  Object.assign(material.uniforms, ringMat.uniforms, {
    uReach: { value: new Vector3(reach, far, far) }, uLife: { value: new Vector3(FEET.lifeS, FEET.lifeS, FEET.lifeS) }, uCrests: { value: new Vector3(FEET.crests, train, train) },
    uHeight: { value: new Vector4(tall, 1, 0, tall) }, uClassMm: { value: new Vector2(2, 3) }, uRingFade: { value: FEET.fadeS }, uCrestGap: { value: FEET.crestGapM },
    uHollow: { value: new Vector4(2, D.reachM, D.reachM, D.fillS) }, uHollowDepth: { value: D.depth }, uHollowShape: { value: new Vector2(D.soft, D.toward) },
    // The landings' hollow widens with the camera close (HOLLOW.close); a foot's dark is its own size at every distance: no nearness is read here.
    uClose: { value: new Vector3(0, 1, 2) },
  });
  let feet: Foot[] = [], drawnAt = -1;
  return {
    mesh: new Mesh(geo, material),
    stand(objects: readonly Stood[]): boolean {
      const now = feetOf(objects);
      if (now.length !== feet.length || now.some((f, i) => f.x !== feet[i].x || f.z !== feet[i].z || f.r !== feet[i].r)) { feet = now; drawnAt = -1; }
      return feet.length > 0;
    },
    at(loop: number): void {
      if (drawnAt === loop || feet.length === 0) return;
      drawnAt = loop; geo.instanceCount = footStamps(feet, loop, loopS, S, data, reach); attr.needsUpdate = true;
    },
    dispose(): void { geo.dispose(); material.dispose(); },
  };
}
