// The fine bubbles inside Tonight's tube (settings: TUBE_BUBBLES; kit/spec/MOTION.md 7.3, Ambient). One draw of small soft
// rounds after the glass, the pillars' bubbles' own speck program (src/world/weather/shaders.ts, by import). No object of
// their own: they read the frame's tube pieces (the stage's part, read and never written), so a speck is where the tube is.
import { BufferAttribute, Camera, InstancedBufferAttribute, InstancedBufferGeometry, Mesh, Scene, ShaderMaterial, Vector3, Vector4 } from 'three';
import type { WorldFrame, WorldObject } from '../../core/frame';
import { glassOfFrame } from '../glass/dress';
import type { PartContext, PartDrawer, PartPass } from '../index';
import { lightOf } from '../light/frame';
import { stream } from '../shared/seed';
import { MOTION } from '../shared/motion';
import { ribbonHeightAt } from '../stage';
import { BUBBLE_FRAG } from '../weather/shaders';
import { OWN_SPECK_VERT, nightSpeckLight } from './specks';
import { TUBE_BUBBLES } from './settings';

/** A speck's own seeds, each 0 to 1: where along the tube it is born, how far off the tube's line it stands (and to which side), when in the loop, and its size and light. */
export interface TubeSpeck { along: number; off: number; birth: number; own: number }

/** The pool of specks from the seed (one named stream; nothing else reads it). */
export function tubeSpecks(seed: number, count: number = TUBE_BUBBLES.most): TubeSpeck[] {
  const next = stream(seed, 'tonight.tube-bubbles');
  return Array.from({ length: count }, () => ({ along: next(), off: next() * 2 - 1, birth: next(), own: next() }));
}

const smooth = (x: number): number => { const t = Math.min(1, Math.max(0, x)); return t * t * (3 - 2 * t); };
const share = (x: number): number => ((x % 1) + 1) % 1;

/**
 * A speck at `loop` (0 to 1) of the loop: where it stands east between the tube's ends (metres), how far off the tube's line (a
 * share of the tube's radius, signed), its width (a share of the tube's width) and its light. It is born at a seeded place,
 * drifts `driftSteps` of an hour-step (`stepM`) east in `lifeBars`, coming and going over `ends` of that life, and is born
 * anew at another place: the lives of a loop are whole in number, so every speck closes with the loop.
 */
export function tubeSpeckAt(speck: TubeSpeck, loop: number, west: number, east: number, stepM: number): { x: number; off: number; wide: number; light: number } {
  const B = TUBE_BUBBLES, lives = Math.max(1, Math.round(MOTION.loopBars / B.lifeBars)), t = share(loop - speck.birth) * lives, nth = Math.min(lives - 1, Math.floor(t)), u = t - nth;
  const drift = stepM * B.driftSteps, own = Math.pow(speck.own, B.skew);
  return {
    x: west + share(speck.along + nth * B.stride) * Math.max(0, east - west - drift) + u * drift,
    off: speck.off * B.inner,
    wide: B.sizes[0] + (B.sizes[1] - B.sizes[0]) * own,
    light: (B.light[0] + (B.light[1] - B.light[0]) * own) * smooth(u / B.ends) * smooth((1 - u) / B.ends),
  };
}

/** The tube as the specks read it: its two ends east, its width, the mean way between two hours of the row, and how much of it stands (its arrival). Null where the frame holds no tube. */
export function tubeOf(frame: WorldFrame): { pieces: WorldObject[]; west: number; east: number; wideM: number; stepM: number; here: number } | null {
  const pieces = frame.objects.filter((object) => object.part === TUBE_BUBBLES.tube);
  if (!pieces.length) return null;
  const end = (piece: WorldObject, side: number): number => piece.at.position[0] + (Math.cos((piece.at.rotation[2] * Math.PI) / 180) * piece.box[0] * side) / 2;
  const west = end(pieces[0]!, -1), east = end(pieces[pieces.length - 1]!, 1), wideM = pieces[pieces.length >> 1]!.box[1];
  const hours = frame.objects.filter((object) => object.part === TUBE_BUBBLES.hours).map((object) => object.at.position[0]);
  const stepM = hours.length > 1 ? (Math.max(...hours) - Math.min(...hours)) / (hours.length - 1) : (east - west) / 10;
  const arrival = pieces[pieces.length >> 1]!.arrival;
  return { pieces, west, east, wideM, stepM, here: arrival ? arrival.glass * arrival.opacity : 1 };
}

/** How many specks a tube holds: by its length in its own widths, half with reduced motion, never more than the pool. */
export const tubeSpeckCount = (lengthM: number, wideM: number, reduced: boolean, pool: number = TUBE_BUBBLES.most): number =>
  Math.min(pool, Math.round((lengthM / Math.max(wideM, 1e-9)) * TUBE_BUBBLES.perWidth * (reduced ? TUBE_BUBBLES.reducedK : 1)));

/** The tube's bubbles: every speck in ONE draw after the glass, one program made in the door behind the preloader; nothing is drawn where the frame holds no tube. */
export function createTubeBubblesDrawer(context: PartContext): PartDrawer {
  const B = TUBE_BUBBLES, specks = tubeSpecks(context.seed);
  // One triangle about the speck's round, drawn once a speck (the speck program's own shape).
  const place = new Float32Array(B.most * 3), bub = new Float32Array(B.most * 4), geometry = new InstancedBufferGeometry();
  geometry.setAttribute('position', new BufferAttribute(new Float32Array([-Math.sqrt(3), -1, 0, Math.sqrt(3), -1, 0, 0, 2, 0]), 3));
  geometry.setAttribute('aAt', new InstancedBufferAttribute(place, 3)); geometry.setAttribute('aBub', new InstancedBufferAttribute(bub, 4));
  const own = new Vector4(0, B.fill, B.key, B.soft);
  // The speck's own light by night (./specks.ts, settings NIGHT_SPECKS): the pillars' vertex text with one more light, given anew each draw.
  const night = new Vector3();
  const material = new ShaderMaterial({ uniforms: { uBub: { value: own }, uOwn: { value: night } }, vertexShader: OWN_SPECK_VERT, fragmentShader: BUBBLE_FRAG, transparent: true, depthWrite: false, premultipliedAlpha: true });
  const rounds = new Mesh(geometry, material), scene = new Scene(), door = new Camera();
  rounds.frustumCulled = false; scene.add(rounds); geometry.instanceCount = 0;
  let held: object | null = null, shown = 0, made = false;
  // The frame's own light, sky and size: the glass's very uniforms, read and never written (glassOfFrame).
  const lit = (): boolean => {
    const frame = glassOfFrame(context.renderer);
    if (frame && frame !== held) { Object.assign(material.uniforms, frame); material.needsUpdate = true; held = frame; }
    return !!frame;
  };
  return {
    passes: [B.pass] as PartDrawer['passes'],
    draw(pass: PartPass) {
      if (!lit()) return;
      const frame = pass.frame, tube = tubeOf(frame), loop = share(frame.motionBars / MOTION.loopBars);
      night.fromArray(nightSpeckLight(pass.shared?.light?.sunAltitudeDeg ?? lightOf(frame).sunAltitudeDeg));
      let n = 0;
      if (tube && tube.here > 0) {
        const count = tubeSpeckCount(tube.east - tube.west, tube.wideM, frame.reducedMotion === true, specks.length), z = tube.pieces[0]!.at.position[2];
        // Every speck on the sun's side: the tube is thin, and its grain is lit as the tube is.
        const sun = lightOf(frame).sunDirection, flat = Math.hypot(sun[0], sun[2]) || 1;
        own.x = tube.wideM * B.lift;
        for (let id = 0; id < count; id++) {
          const now = tubeSpeckAt(specks[Math.floor((id * specks.length) / count)]!, loop, tube.west, tube.east, tube.stepM);
          if (!(now.light > 0)) continue;
          place.set([now.x, ribbonHeightAt(tube.pieces, now.x) + (now.off * tube.wideM) / 2, z], n * 3); bub.set([sun[0] / flat, sun[2] / flat, now.wide * tube.wideM, now.light * tube.here], n * 4); n += 1;
        }
      }
      geometry.attributes.aAt!.needsUpdate = true; geometry.attributes.aBub!.needsUpdate = true; geometry.instanceCount = shown = n;
      // A frame with no speck asks the renderer for nothing; the program is the door's (warmBuffers).
      if (n) { context.renderer.render(scene, pass.camera); made = true; }
    },
    info: () => ({ part: B.part, shown, draws: shown ? 1 : 0 }),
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
