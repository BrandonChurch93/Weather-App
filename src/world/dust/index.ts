// The dust's own bodies (the lead's order of Dec 11, 2026, 1:13 PM MT: `dust-heap`, shot 16, in this folder).
// THE HEAP (kit/spec/MOTION.md 3.15): the dust held on the top stream of the wind sculpture, before its curl. A first form:
// a low lumped mound and loose grains, one mesh and one draw, lit by the frame's one light. It lies in the glass's own frame
// and is carried by the glass's own matrix (its hover and its turn, src/world/pipeline.ts), so it never slides off the glass.
// The stage's box `now.heap` says that the heap is in the frame and how far it has arrived; its place is the glass's.
// What it lacks is said in its row of parts/PARTS.json.
import { BufferAttribute, BufferGeometry, Camera, DoubleSide, Euler, Matrix4, Mesh, Scene, ShaderMaterial, Vector4 } from 'three';
import type { WorldFrame, WorldObject } from '../../core/frame';
import { glassOfFrame } from '../glass/dress';
import { STREAMS } from '../glass/streams';
import type { PartContext, PartDrawer, PartFactory, PartPass } from '../index';
import { MOTION } from '../shared/motion';
import { hashName } from '../shared/seed';
import { heapMesh } from './heap';
import { HEAP } from './settings';
import { HEAP_FRAG, HEAP_VERT } from './shaders';

const RAD = Math.PI / 180;

/** The share of the loop a frame stands at, 0 to 1. */
const loopOf = (bars: number): number => (((bars / MOTION.loopBars) % 1) + 1) % 1;

/** The heap's place in its own cycle: one cycle a loop; under reduced motion at `HEAP.reducedK` of that (one in two loops). */
export function heapCycle(frame: Pick<WorldFrame, 'motionBars' | 'reducedMotion'>): number {
  return loopOf(frame.motionBars * (frame.reducedMotion === true ? HEAP.reducedK : 1));
}

/** The glass the heap lies on in a frame: the first object of the part `HEAP.on`; null where none stands. */
export function heapGlass(frame: Pick<WorldFrame, 'objects'>): WorldObject | null {
  return frame.objects.find((object) => object.part === HEAP.on) ?? null;
}

/** The glass's own matrix in a frame, as the pipeline draws the dust's streams (its hover, its turn, Dust's shift and height). */
const TURN = new Matrix4(), TALL = new Matrix4(), EULER = new Euler();
export function heapModel(glass: WorldObject, motionBars: number, into: Matrix4 = new Matrix4()): Matrix4 {
  const wide = glass.box[0] * glass.at.scale[0], at = glass.at, by = 2 * Math.PI * (loopOf(motionBars) + HEAP.hoverPhase);
  return into.makeTranslation(at.position[0] + STREAMS.dust.across * wide, at.position[1] + glass.box[1] * at.scale[1] * MOTION.hoverShare * Math.sin(by), at.position[2])
    .multiply(TURN.makeRotationFromEuler(EULER.set(at.rotation[0] * RAD, at.rotation[1] * RAD - MOTION.turnDeg * RAD * Math.cos(by), at.rotation[2] * RAD, 'XYZ')))
    .multiply(TALL.makeScale(1, STREAMS.dust.tall, 1));
}

export function createHeapDrawer(context: PartContext): PartDrawer {
  const H = HEAP, seed = hashName(context.seed, H.part);
  const move = new Vector4(0, H.slide, H.slides, 0), matter = new Vector4(H.albedo[0], H.albedo[1], H.albedo[2], 1);
  const material = new ShaderMaterial({
    uniforms: { uHeapMove: { value: move }, uHeapWide: { value: 1 }, uHeapLook: { value: new Vector4(H.grainsAcross, H.dark, H.fill, H.key) }, uHeapMatter: { value: matter }, uHeapCreep: { value: H.creepCells } },
    vertexShader: HEAP_VERT, fragmentShader: HEAP_FRAG, transparent: true, premultipliedAlpha: true, depthTest: true, depthWrite: true, side: DoubleSide,
  });
  material.toneMapped = false;
  const geometry = new BufferGeometry(), body = new Mesh(geometry, material), scene = new Scene(), door = new Camera();
  body.frustumCulled = false; body.matrixAutoUpdate = false; scene.add(body);
  let wideM = 0, triangles = 0, held: object | null = null, made = false, last = { shown: 0, triangles: 0, draws: 0 };
  /** The mesh for a width, made when the width is first met or changes. */
  const fit = (wide: number): void => {
    if (wide === wideM) return;
    const mesh = heapMesh(wide, seed);
    geometry.setAttribute('position', new BufferAttribute(mesh.positions, 3));
    geometry.setAttribute('normal', new BufferAttribute(mesh.normals, 3));
    geometry.setAttribute('aHeap', new BufferAttribute(mesh.heap, 2));
    geometry.setIndex(new BufferAttribute(mesh.indices, 1));
    wideM = wide; triangles = mesh.indices.length / 3;
    material.uniforms.uHeapWide!.value = wide; move.w = H.tall * wide;
  };
  // The frame's own light and sky: the glass's very uniforms, read and never written (glassOfFrame), as the bubbles read them.
  const lit = (): boolean => {
    const frame = glassOfFrame(context.renderer);
    if (frame && frame !== held) { Object.assign(material.uniforms, frame); material.needsUpdate = true; held = frame; }
    return !!frame;
  };
  return {
    passes: [H.pass] as PartDrawer['passes'],
    draw(pass: PartPass) {
      last = { shown: 0, triangles: 0, draws: 0 };
      const heap = pass.objects[0], glass = heapGlass(pass.frame);
      if (!heap || !glass || !lit()) return;
      const here = heap.arrival ? heap.arrival.glass * heap.arrival.opacity : 1;
      if (!(here > 0)) return;
      fit(glass.box[0] * glass.at.scale[0]);
      move.x = heapCycle(pass.frame); matter.w = Math.min(here, 1);
      heapModel(glass, pass.frame.motionBars, body.matrix); body.matrixWorld.copy(body.matrix);
      context.renderer.render(scene, pass.camera); made = true;
      last = { shown: 1, triangles, draws: 1 };
    },
    info: () => ({ part: H.part, ...last }),
    // THE DOOR BEHIND THE PRELOADER: the mesh of the frame's own glass where a frame is named, and the program linked by one
    // draw with a camera that shows nothing. It makes nothing at `fill`.
    warmBuffers(renderer, _layout, frame, step) {
      if (step === 'fill' || made) return false;
      if (!lit()) return true;
      const glass = frame ? heapGlass(frame) : null;
      fit(glass ? glass.box[0] * glass.at.scale[0] : wideM || 1);
      const auto = renderer.autoClear;
      renderer.autoClear = false;
      try { renderer.render(scene, door); made = true; } finally { renderer.autoClear = auto; }
      return false;
    },
    dispose() { geometry.dispose(); material.dispose(); },
  };
}

/** The dust's built parts, registered with the world (one line in src/world/index.ts). */
export function registerDustParts(register: (name: string, factory: PartFactory) => void): void {
  register(HEAP.part, createHeapDrawer);
}
