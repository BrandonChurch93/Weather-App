// The dust's own bodies (the lead's order of Dec 11, 2026, 1:13 PM MT: `dust-heap`, shot 16, in this folder).
// THE HEAP (kit/spec/MOTION.md 3.15): the dust held on the top stream of the wind sculpture, before its curl. A first form:
// a low lumped mound and loose grains, one mesh and one draw, lit by the frame's one light. It lies in the glass's own frame
// and is carried by the glass's own matrix (its hover and its turn, src/world/pipeline.ts), so it never slides off the glass.
// The stage's box `now.heap` says that the heap is in the frame and how far it has arrived; its place is the glass's.
// What it lacks is said in its row of parts/PARTS.json.
// THE RUN (MOTION 3.15, Leading): the dust that runs along the three streams, round their curls and off them downwind. A first
// form: one veil a stream and one plume a curl, one mesh and one draw, behind the glass and carried by the glass's own matrix.
// It reads no depth (`depthTest: false`): the pass `behind` is drawn before the glass, over the sky alone.
// THE GRAINS (MOTION 3.15, Supporting): grains that hop along the top of the three streams and fly off their ends. A first form:
// so many slots a stream, one mesh and one draw over the glass, carried by the glass's own matrix; the top stream's feed the heap.
import { BufferAttribute, BufferGeometry, Camera, DoubleSide, Euler, Matrix4, Mesh, Scene, ShaderMaterial, Vector2, Vector3, Vector4 } from 'three';
import type { WorldFrame, WorldObject } from '../../core/frame';
import { glassOfFrame } from '../glass/dress';
import { STREAMS } from '../glass/streams';
import type { PartContext, PartDrawer, PartFactory, PartPass } from '../index';
import { MOTION } from '../shared/motion';
import { VAPOUR } from '../vapour/settings';
import { hashName } from '../shared/seed';
import { dustEvents } from './events';
import { grainIndices, grainLaps, grainRuns, grainSlots, grainsInto, type GrainRun } from './grains';
import { heapMesh } from './heap';
import { plumeLong, runDrift, runMesh, runPatterns } from './run';
import { DUST_EVENTS, GRAINS, HEAP, RUN } from './settings';
import { GRAIN_FRAG, GRAIN_VERT, HEAP_FRAG, HEAP_VERT, RUN_FRAG, RUN_VERT } from './shaders';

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
    uniforms: { uHeapMove: { value: move }, uHeapWide: { value: 1 }, uHeapLook: { value: new Vector4(H.grainsAcross, H.dark, H.fill, H.key) }, uHeapMatter: { value: matter }, uHeapCreep: { value: H.creepCells }, uHeapHeld: { value: new Vector4(H.held.none, H.held.soft, H.held.haze, H.held.brownFrom) }, uHeapPale: { value: new Vector4(H.film.pale[0], H.film.pale[1], H.film.pale[2], H.film.gain) }, uHeapGain: { value: new Vector3(H.gain, H.film.glint, H.film.glintBy) } },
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
    geometry.setAttribute('aHeap', new BufferAttribute(mesh.heap, 3));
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

/** The seconds of one loop on this page: the loop's bars, the bar's beats, the beat's seconds (`motion.liveBeatSeconds`). */
const loopSecondsOf = (context: PartContext): number => MOTION.loopBars * MOTION.beatsPerBar * context.config.motion.liveBeatSeconds;

export function createRunDrawer(context: PartContext): PartDrawer {
  const R = RUN, loopSeconds = loopSecondsOf(context);
  const move = new Vector4(0, 1, R.pattern, 1), wall = new Vector4(R.wall.row - 0.5, 0, R.wall.pattern, R.wall.laps), wallLight = new Vector4(R.wall.lit, R.wall.shade, 0, R.wall.foot), wallUnit = new Vector4(1, (R.wall.y[0] + R.wall.y[1]) / 2, R.wall.step * R.wall.toLight[0], R.wall.step * R.wall.toLight[1]), glassAt = new Vector3(), wallForm = new Vector3(R.wall.forms[0], R.wall.forms[1], 1);
  const material = new ShaderMaterial({
    uniforms: {
      uRunGust: { value: 0 }, uRunDrift: { value: 0 }, uRunWave: { value: new Vector3(R.plume.wave, R.plume.waves, 0) }, uRunMove: { value: move },
      uRunLook: { value: new Vector4(R.cells[0], R.cells[1], R.fine, R.dense) }, uRunMatter: { value: new Vector4(R.albedo[0], R.albedo[1], R.albedo[2], R.soft) },
      uRunBrown: { value: new Vector4(R.brown[0], R.brown[1], R.brown[2], R.thin) }, uRunLight: { value: new Vector4(R.fill * R.gain, R.fill * R.brownGain, R.key, R.grain.dark) },
      uRunGrain: { value: new Vector4(R.grain.along, R.grain.across, R.grain.specks, R.grain.hides) },
      uRunPlume: { value: new Vector4(R.plumeCells, R.plumeRound, R.tear, R.clump.brown) }, uRunSpeck: { value: new Vector2(R.grain.round[0], R.grain.round[1]) }, uRunFade: { value: R.cloud.full * (1 + DUST_EVENTS.gust.more) }, uRunBank: { value: new Vector4(3 * STREAMS.three.length - 0.5, R.bank.body, R.bank.shade, R.bank.weight) }, uRunBankShade: { value: R.bank.shadeFrom }, uRunPale: { value: R.plumeBrown }, uRunSmokeLeast: { value: R.dark.smoke.least }, uRunSmokeWord: { value: R.dark.smoke.word }, uRunSmokePale: { value: R.dark.smoke.pale }, uRunLesser: { value: R.dark.lesser.core }, uRunLesserTear: { value: R.dark.lesser.tear }, uRunDrawn: { value: new Vector3(R.dark.smoke.drawn[0], R.dark.smoke.drawn[1], R.dark.smoke.drawn[2]) }, uRunDrawnBy: { value: new Vector3(R.dark.smoke.drawnBy[0], R.dark.smoke.drawnBy[1], R.dark.smoke.drawnBy[2]) }, uRunQuick: { value: new Vector3(R.dark.carried.quick[0], R.dark.carried.quick[1], R.dark.smoke.spray.chip[1]) }, uRunSpray: { value: new Vector4(R.dark.smoke.spray.to, R.dark.smoke.stain[0], R.dark.smoke.spray.cut, R.dark.smoke.spray.chip[0]) }, uRunGrit: { value: new Vector4(R.dark.smoke.spray.cells[0], R.dark.smoke.spray.cells[1], R.dark.smoke.stain[1], R.dark.smoke.rootFrom) }, uRunHaze: { value: new Vector3(R.dark.smoke.haze[0], R.dark.smoke.haze[1], R.dark.smoke.haze[2]) }, uRunLull: { value: new Vector4(0, 1, R.dark.carried.soft, R.dark.carried.thin) }, uRunPlumeHere: { value: 0 }, uRunEach: { value: new Vector4(STREAMS.three.length - 0.5, 2 * STREAMS.three.length - 0.5, R.dark.every ? 1 : 0, R.dark.apart) }, uRunShade: { value: new Vector4(R.dark.smoke.shade[0], R.dark.smoke.shade[1], R.dark.smoke.shade[2], R.dark.smoke.shade[3]) }, uRunThrownUnder: { value: new Vector3(R.dark.smoke.thrownUnder[0], R.dark.smoke.thrownUnder[1], R.dark.smoke.strand.wider) }, uRunThrown: { value: new Vector4(R.dark.smoke.thrown[0], R.dark.smoke.thrown[1], R.dark.smoke.thrown[2], R.dark.smoke.rootHold) }, uRunSmokeUmber: { value: new Vector3(R.dark.smoke.umber[0], R.dark.smoke.umber[1], R.dark.smoke.umber[2]) }, uRunSmokeRoot: { value: new Vector4(R.dark.smoke.rootTo, R.dark.smoke.rootFull, R.dark.smoke.toneFibre, R.dark.smoke.rootIn) }, uRunTear: { value: new Vector4(R.dark.smoke.strand.tear[0], R.dark.smoke.strand.tear[1], R.dark.smoke.strand.tear[2], R.dark.smoke.strand.next) }, uRunFibre: { value: new Vector4(R.dark.smoke.strand.fibre[0], R.dark.smoke.strand.fibre[1], R.dark.smoke.strand.fibre[2], R.dark.smoke.strand.fibre[3]) }, uRunPowder: { value: new Vector4(R.dark.smoke.strand.powder[0], R.dark.smoke.strand.powder[1], R.dark.smoke.strand.powder[2], R.dark.smoke.strand.powder[3]) }, uRunTearMix: { value: new Vector3(R.dark.smoke.strand.mix[0], R.dark.smoke.strand.mix[1], R.dark.smoke.strand.mix[2]) }, uRunStrand: { value: new Vector4(R.dark.smoke.strand.bend, R.dark.smoke.strand.second, R.dark.smoke.strand.span, R.dark.smoke.strand.lesser) }, uRunSmokeForm: { value: new Vector4(R.dark.smoke.feather[0], R.dark.smoke.feather[1], R.dark.smoke.band[0], R.dark.smoke.band[1]) }, uRunSmokeOff: { value: R.dark.smoke.under }, uRunRootWide: { value: R.dark.smoke.rootWide }, uRunSmoke: { value: new Vector4(R.dark.smoke.from, R.dark.smoke.to, R.dark.smoke.core, R.dark.smoke.thin) }, uRunHeld: { value: new Vector4(R.dark.held[0], R.dark.held[1], R.dark.heldBrown, R.dark.smoke.deep) }, uRunDark: { value: new Vector4(STREAMS.three.length + R.dark.stream, R.dark.brown, R.dark.smoke.sweep, R.dark.smoke.tear) }, uRunVeil: { value: new Vector4(R.veil.threads, R.veil.fine, R.veil.between, R.veil.grain) }, uRunGlint: { value: new Vector3(R.speck.pale, R.speck.glint, R.veil.brown) }, uRunWisp: { value: new Vector4(R.cloud.threads, R.cloud.wind, R.cloud.fine, R.cloud.between) }, uRunGold: { value: new Vector3(R.cloud.gold[0], R.cloud.gold[1], R.cloud.gold[2]) }, uRunFinger: { value: new Vector2(R.cloud.streaks, R.cloud.reach) }, uRunBend: { value: new Vector3(R.cloud.lean, R.cloud.bend, R.cloud.tear) }, uRunEnd: { value: new Vector3(R.plumeSoft, R.grain.plumeSpecks, 0) }, uRunCloud: { value: new Vector4(R.cloud.cells, R.cloud.least, R.cloud.cover, R.cloud.light) }, uRunClump: { value: new Vector3(R.clump.at, R.clump.to, R.grain.plume) },
      uRunWall: { value: wall }, uRunWallTile: { value: new Vector4(R.wall.cells / VAPOUR.noise.bodyPeriods[0], R.wall.tile.gain, R.wall.tile.bend, R.wall.tile.seed) }, uRunWallMid: { value: new Vector4(R.wall.tile.mid[0], R.wall.tile.mid[1], R.wall.tile.fine, R.wall.tile.deeper) }, uRunWallShare: { value: new Vector4(R.wall.tile.tear[0], R.wall.tile.tear[1], R.wall.tile.tear[2], R.wall.tile.grain) }, uRunWallLie: { value: new Vector4(R.wall.at, R.wall.lean, R.wall.tear, R.wall.soft) }, uRunWallLook: { value: new Vector4(R.wall.cells, R.wall.deep, R.wall.thin, R.wall.thick) }, uRunWallLight: { value: wallLight }, uRunWallLow: { value: new Vector4(R.wall.low.rise[0], R.wall.low.rise[1], R.wall.low.share, R.wall.low.tear) }, uRunWallLowLeft: { value: new Vector4(R.wall.low.left, R.wall.low.from, R.wall.low.to, R.wall.low.air) }, uRunWallPlume: { value: new Vector4(R.wall.low.plume.at, R.wall.low.plume.wide, R.wall.low.plume.lean, R.wall.low.plume.high) }, uRunWallPlumeGold: { value: new Vector3(...R.wall.low.plume.gold) }, uRunWallPlumeUp: { value: new Vector4(R.wall.low.plume.tall, R.wall.low.plume.wisp, R.wall.low.plume.lit, R.wall.low.plume.spray) }, uRunWallLowLight: { value: new Vector3(R.wall.low.shade, R.wall.low.lit, R.wall.low.gain) }, uRunWallSpray: { value: new Vector4(R.wall.low.plume.grains.cell, R.wall.low.plume.grains.most, R.wall.low.plume.grains.across, R.wall.low.plume.grains.tall) }, uRunWallCore: { value: new Vector3(R.wall.low.plume.core.tall, R.wall.low.plume.core.narrow, R.wall.low.plume.core.gain) }, uRunWallSprayEase: { value: new Vector4(R.wall.low.plume.grains.ease, R.wall.low.plume.grains.tone[0], R.wall.low.plume.grains.tone[1], R.wall.low.plume.grains.whole) }, uRunWallSprayLook: { value: new Vector4(R.wall.low.plume.grains.size[0], R.wall.low.plume.grains.size[1], R.wall.low.plume.grains.lit, R.wall.low.plume.grains.rise) }, uRunWallUnit: { value: wallUnit }, uRunWallPale: { value: new Vector3(R.wall.fringe[0], R.wall.fringe[1], R.wall.fringe[2]) }, uRunWallForm: { value: wallForm }, uRunWallAir: { value: new Vector4(R.wall.air.hides, R.wall.air.shade, R.wall.air.lit, R.wall.air.gain) }, uRunWallAirPale: { value: new Vector3(R.wall.air.pale[0], R.wall.air.pale[1], R.wall.air.pale[2]) }, uRunWallWord: { value: new Vector3(R.wall.word.fringe, R.wall.word.air, R.wall.pxLeast) },
    },
    vertexShader: RUN_VERT, fragmentShader: RUN_FRAG, transparent: true, premultipliedAlpha: true, depthTest: false, depthWrite: false, side: DoubleSide,
  });
  material.toneMapped = false;
  const geometry = new BufferGeometry(), body = new Mesh(geometry, material), scene = new Scene(), door = new Camera();
  body.frustumCulled = false; body.matrixAutoUpdate = false; scene.add(body);
  let wideM = 0, windM = Number.NaN, triangles = 0, held: object | null = null, made = false, last = { shown: 0, triangles: 0, draws: 0, patterns: 0 };
  /** The mesh for a width and a wind, made when either is first met or changes. */
  const fit = (wide: number, windMph: number): void => {
    if (wide === wideM && windMph === windM) return;
    const mesh = runMesh(wide, windMph);
    material.uniforms.uRunWave.value.z = plumeLong(windMph) * R.dark.waveTo * wide; // LAB: the wave grows no higher past this way from the curl
    geometry.setAttribute('position', new BufferAttribute(mesh.positions, 3));
    geometry.setAttribute('aRun', new BufferAttribute(mesh.run, 4));
    geometry.setAttribute('aPlume', new BufferAttribute(mesh.plume, 2));
    geometry.setAttribute('aOff', new BufferAttribute(mesh.off, 1));
    geometry.setAttribute('aWide', new BufferAttribute(mesh.wide, 1));
    geometry.setIndex(new BufferAttribute(mesh.indices, 1));
    wideM = wide; windM = windMph; triangles = mesh.indices.length / 3;
  };
  const lit = (): boolean => {
    const frame = glassOfFrame(context.renderer);
    if (frame && frame !== held) { Object.assign(material.uniforms, frame); material.needsUpdate = true; held = frame; }
    return !!frame;
  };
  const windOf = (object: WorldObject | undefined): number => (typeof object?.values.windMph === 'number' ? object.values.windMph : 0);
  return {
    passes: [R.pass] as PartDrawer['passes'],
    draw(pass: PartPass) {
      last = { shown: 0, triangles: 0, draws: 0, patterns: 0 };
      const run = pass.objects[0], glass = heapGlass(pass.frame);
      if (!run || !glass || !lit()) return;
      const here = run.arrival ? run.arrival.glass * run.arrival.opacity : 1;
      if (!(here > 0)) return;
      const wide = glass.box[0] * glass.at.scale[0], wind = windOf(run);
      fit(wide, wind);
      // The stream travels a whole number of pattern lengths a cycle (MOTION 3.15, Loop), so the loop closes; the cycle is the heap's (half as fast under reduced motion).
      // An event carries it whole patterns ahead or behind over its length, lengthens the plume (gust) or thins the dust (lull): src/world/dust/events.ts.
      const events = dustEvents(pass.frame.events, pass.frame.reducedMotion === true), patterns = runPatterns(wind, wide, loopSeconds);
      const cycle = heapCycle(pass.frame), drift = runDrift(patterns);
      move.x = cycle + events.ahead(patterns) / patterns; move.y = patterns; move.w = Math.min(here, 1) * (1 - events.clear);
      (material.uniforms.uRunEnd!.value as Vector3).z = events.more;
      material.uniforms.uRunDrift!.value = cycle * drift + events.ahead(drift);
      material.uniforms.uRunGust!.value = events.plume;
      // LAB: in a lull the curl gives no dust: the torn plumes' near end leaves the curl and is carried off past their far end over `off` of the lull; over its last `back` they grow out from the curl again; either front goes slowly by the curl and quickly down the thin far end (`grow`).
      const carried = material.uniforms.uRunLull!.value as Vector4;
      material.uniforms.uRunPlumeHere!.value = Math.min(here, 1);
      carried.x = R.dark.lull * Math.min(events.through / R.dark.carried.off, 1) ** R.dark.carried.grow; carried.y = events.through > 0 ? Math.max(1 - (1 - events.through) / R.dark.carried.back, 0) ** R.dark.carried.grow : 1;
      heapModel(glass, pass.frame.motionBars, body.matrix); body.matrixWorld.copy(body.matrix);
      // The wall's own place in the cycle (no event carries it); its measure, the frame's height at the glass in widths of the box (the eye's
      // distance to the glass over the camera's own scale up the frame); and the horizon's height (the eye's own: the camera is level) in the glass's frame in that measure: the wall ends under it.
      const e = body.matrix.elements, far = -glassAt.set(e[12]!, e[13]!, e[14]!).applyMatrix4(pass.camera.matrixWorldInverse).z;
      wall.y = cycle; wallForm.z = Math.min(here, 1); wallUnit.x = Math.max((2 * far) / (pass.camera.projectionMatrix.elements[5]! * wide), 1e-6); wallLight.z = (pass.frame.camera.position[1] - e[13]!) / (e[5]! * wide * wallUnit.x) - R.wall.foot;
      context.renderer.render(scene, pass.camera); made = true;
      last = { shown: 1, triangles, draws: 1, patterns: move.y };
    },
    info: () => ({ part: R.part, ...last }),
    warmBuffers(renderer, _layout, frame, step) {
      if (step === 'fill' || made) return false;
      if (!lit()) return true;
      const glass = frame ? heapGlass(frame) : null;
      fit(glass ? glass.box[0] * glass.at.scale[0] : wideM || 1, windOf(frame?.objects.find((object) => object.part === R.part)));
      const auto = renderer.autoClear;
      renderer.autoClear = false;
      try { renderer.render(scene, door); made = true; } finally { renderer.autoClear = auto; }
      return false;
    },
    dispose() { geometry.dispose(); material.dispose(); },
  };
}

export function createGrainsDrawer(context: PartContext): PartDrawer {
  const G = GRAINS, loopSeconds = loopSecondsOf(context), slots = grainSlots(hashName(context.seed, G.part));
  const matter = new Vector4(G.albedo[0], G.albedo[1], G.albedo[2], 1);
  const material = new ShaderMaterial({
    uniforms: { uGrainMatter: { value: matter }, uGrainLight: { value: new Vector4(G.fill, G.key, 0, 0) } },
    vertexShader: GRAIN_VERT, fragmentShader: GRAIN_FRAG, transparent: true, premultipliedAlpha: true, depthTest: true, depthWrite: false, side: DoubleSide,
  });
  material.toneMapped = false;
  // The grains' places are written anew every frame: four corners a grain.
  const positions = new BufferAttribute(new Float32Array(12 * slots.length), 3), look = new BufferAttribute(new Float32Array(16 * slots.length), 4);
  const geometry = new BufferGeometry(), body = new Mesh(geometry, material), scene = new Scene(), door = new Camera();
  geometry.setAttribute('position', positions); geometry.setAttribute('aGrain', look); geometry.setIndex(new BufferAttribute(grainIndices(slots.length), 1));
  body.frustumCulled = false; body.matrixAutoUpdate = false; scene.add(body);
  let wideM = 0, runs: GrainRun[] = [], held: object | null = null, made = false, last = { shown: 0, triangles: 0, draws: 0, laps: 0 };
  const fit = (wide: number): void => { if (wide !== wideM) { runs = grainRuns(wide); wideM = wide; } };
  const lit = (): boolean => {
    const frame = glassOfFrame(context.renderer);
    if (frame && frame !== held) { Object.assign(material.uniforms, frame); material.needsUpdate = true; held = frame; }
    return !!frame;
  };
  const windOf = (object: WorldObject | undefined): number => (typeof object?.values.windMph === 'number' ? object.values.windMph : 0);
  return {
    passes: [G.pass] as PartDrawer['passes'],
    draw(pass: PartPass) {
      last = { shown: 0, triangles: 0, draws: 0, laps: 0 };
      const grains = pass.objects[0], glass = heapGlass(pass.frame);
      if (!grains || !glass || !lit()) return;
      const here = grains.arrival ? grains.arrival.glass * grains.arrival.opacity : 1;
      if (!(here > 0)) return;
      const wide = glass.box[0] * glass.at.scale[0], wind = windOf(grains);
      fit(wide);
      // Each stream's grains go a whole number of ways a cycle (MOTION 3.15, Loop); the cycle is the heap's (half as fast under reduced motion).
      const laps = runs.map((run) => grainLaps(wind, run.lengthM / (run.crest ? G.shed.onGlass : G.onGlass), loopSeconds));
      const events = dustEvents(pass.frame.events, pass.frame.reducedMotion === true), cycle = heapCycle(pass.frame);
      grainsInto(runs, slots, laps.map((ways) => cycle + events.ahead(ways) / ways), laps, wide, positions.array as Float32Array, look.array as Float32Array);
      positions.needsUpdate = true; look.needsUpdate = true; matter.w = Math.min(here, 1) * (1 - events.clear);
      heapModel(glass, pass.frame.motionBars, body.matrix); body.matrixWorld.copy(body.matrix);
      context.renderer.render(scene, pass.camera); made = true;
      last = { shown: slots.length, triangles: 2 * slots.length, draws: 1, laps: laps[0] };
    },
    info: () => ({ part: G.part, ...last }),
    warmBuffers(renderer, _layout, _frame, step) {
      if (step === 'fill' || made) return false;
      if (!lit()) return true;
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
  register(RUN.part, createRunDrawer);
  register(GRAINS.part, createGrainsDrawer);
}
