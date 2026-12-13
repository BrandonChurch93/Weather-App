// The fine bubbles in Wind's streams (settings: WIND_BUBBLES; kit/spec/MOTION.md 6.1, Leading). One draw of small soft rounds after
// the glass, the pillars' bubbles' own speck program (src/world/weather/shaders.ts, by import), as Tonight's tube has them (./tube.ts).
// No object of their own: they read the frame's figure (the stage's part, read and never written) and the streams' own lines
// (./windstream.ts), so a speck is where a stream is and goes as the streams' light goes.
import { BufferAttribute, Camera, Euler, InstancedBufferAttribute, InstancedBufferGeometry, Matrix4, Mesh, Scene, ShaderMaterial, Vector3, Vector4 } from 'three';
import type { WorldFrame, WorldObject } from '../../core/frame';
import { glassOfFrame } from '../glass/dress';
import type { PartContext, PartDrawer, PartPass } from '../index';
import { lightOf } from '../light/frame';
import { stream } from '../shared/seed';
import { MOTION } from '../shared/motion';
import { STREAMS } from '../stage/streams';
import { BUBBLE_FRAG } from '../weather/shaders';
import { OWN_SPECK_VERT, nightSpeckLight } from './specks';
import { WIND_BUBBLES, WIND_STREAM } from './settings';
import { LINES, along, streamPasses } from './windstream';

/** A speck's own seeds, each 0 to 1: where along its stream it stands at the loop's start, how far off the stream's line (and to which side), and its size and light. */
export interface StreamSpeck { along: number; off: number; own: number }

/** The pool of specks of one stream from the seed (one named stream of numbers a stream of glass; nothing else reads it). */
export function streamSpecks(seed: number, line: number, count: number = WIND_BUBBLES.perStream): StreamSpeck[] {
  const next = stream(seed, `wind.stream-bubbles.${line}`);
  return Array.from({ length: count }, () => ({ along: next(), off: next() * 2 - 1, own: next() }));
}

const smooth = (x: number): number => { const t = Math.min(1, Math.max(0, x)); return t * t * (3 - 2 * t); };
const share = (x: number): number => ((x % 1) + 1) % 1;
const RAD = Math.PI / 180;

/** The tube's radius at `s` of stream `line` (0 the tail, 1 the curl's inner end), a share of the ring's radius: thin at the tail, full along the lead, less in the curl (the stage's own make, STREAMS). */
export function streamRadius(line: number, s: number): number {
  const from = LINES[line]!.curlFrom;
  return STREAMS.thick * (STREAMS.tail + (1 - STREAMS.tail) * smooth(s / (from * STREAMS.swell))) * (1 - (1 - STREAMS.end) * smooth((s - from) / (1 - from)));
}

/**
 * A speck of stream `line` at `loop` (0 to 1) of the loop, its copy `copy` of `WIND_STREAM.each`: where it stands in the figure's own plane (shares of the ring's radius, the wind
 * going east), its width (a share of the ring's radius) and its light. It runs from tail to curl as the streams' light does: `passes` ÷ each of the stream a loop, and `push` passes more in
 * a `gust`; the copies stand a light's spacing apart, so the picture closes with the loop.
 */
export function streamSpeckAt(speck: StreamSpeck, line: number, copy: number, passes: number, loop: number, push = 0): { x: number; y: number; wide: number; light: number } {
  const B = WIND_BUBBLES, each = WIND_STREAM.each, s = share(speck.along + (copy + push) / each + (passes / each) * loop);
  const { path, lengths } = LINES[line]!, { at, way } = along(path, lengths, s), r = streamRadius(line, s), own = Math.pow(speck.own, B.skew);
  return {
    x: at[0] - way[1] * speck.off * B.inner * r,
    y: at[1] + way[0] * speck.off * B.inner * r,
    wide: 2 * r * (B.sizes[0] + (B.sizes[1] - B.sizes[0]) * own),
    light: (B.light[0] + (B.light[1] - B.light[0]) * own) * smooth(s / B.ends[0]) * smooth((1 - s) / B.ends[1]),
  };
}

/** The figure as the specks read it: the staged object and how much of it stands (its arrival). Null where the frame holds no figure. */
export function figureOf(frame: WorldFrame): { figure: WorldObject; here: number } | null {
  const figure = frame.objects.find((object) => object.part === WIND_BUBBLES.figure);
  if (!figure) return null;
  const arrival = figure.arrival;
  return { figure, here: arrival ? arrival.glass * arrival.opacity : 1 };
}

/** How many seeded specks a stream shows: all, half with reduced motion. */
export const streamSpeckCount = (reduced: boolean, pool: number = WIND_BUBBLES.perStream): number => Math.round(pool * (reduced ? WIND_BUBBLES.reducedK : 1));

/** The streams' bubbles: every speck in ONE draw after the glass, one program made in the door behind the preloader; nothing is drawn where the frame holds no figure. */
export function createWindBubblesDrawer(context: PartContext): PartDrawer {
  const B = WIND_BUBBLES, each = WIND_STREAM.each, pools = LINES.map((_, line) => streamSpecks(context.seed, line)), most = LINES.length * B.perStream * each;
  // One triangle about the speck's round, drawn once a speck (the speck program's own shape).
  const place = new Float32Array(most * 3), bub = new Float32Array(most * 4), geometry = new InstancedBufferGeometry();
  geometry.setAttribute('position', new BufferAttribute(new Float32Array([-Math.sqrt(3), -1, 0, Math.sqrt(3), -1, 0, 0, 2, 0]), 3));
  geometry.setAttribute('aAt', new InstancedBufferAttribute(place, 3)); geometry.setAttribute('aBub', new InstancedBufferAttribute(bub, 4));
  const own = new Vector4(0, B.fill, B.key, B.soft);
  // The speck's own light by night (./specks.ts, settings NIGHT_SPECKS): the pillars' vertex text with one more light, given anew each draw.
  const night = new Vector3();
  const material = new ShaderMaterial({ uniforms: { uBub: { value: own }, uOwn: { value: night } }, vertexShader: OWN_SPECK_VERT, fragmentShader: BUBBLE_FRAG, transparent: true, depthWrite: false, premultipliedAlpha: true });
  const rounds = new Mesh(geometry, material), scene = new Scene(), door = new Camera();
  rounds.frustumCulled = false; scene.add(rounds); geometry.instanceCount = 0;
  const model = new Matrix4(), turn = new Matrix4(), euler = new Euler(), point = new Vector3();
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
      const frame = pass.frame, found = figureOf(frame), loop = share(frame.motionBars / MOTION.loopBars), reduced = frame.reducedMotion === true;
      night.fromArray(nightSpeckLight(pass.shared?.light?.sunAltitudeDeg ?? lightOf(frame).sunAltitudeDeg));
      let n = 0;
      if (found && found.here > 0) {
        const { figure } = found, R = figure.box[1] / 2, passes = streamPasses(figure.values.mph, reduced), push = !reduced && typeof figure.values.gustPush === 'number' ? figure.values.gustPush : 0;
        // The figure's own stand and turn, as the stage's drawer lays its body (src/world/stage/index.ts, createMarksDrawer, turned).
        model.makeTranslation(figure.at.position[0] + Number(figure.values.asideM ?? 0), figure.at.position[1], figure.at.position[2])
          .multiply(turn.makeRotationFromEuler(euler.set(figure.at.rotation[0] * RAD, figure.at.rotation[1] * RAD, figure.at.rotation[2] * RAD, 'XYZ')));
        // Every speck on the sun's side: a stream is thin, and its grain is lit as the stream is.
        const sun = lightOf(frame).sunDirection, flat = Math.hypot(sun[0], sun[2]) || 1, count = streamSpeckCount(reduced);
        own.x = 2 * STREAMS.thick * R * B.lift;
        for (let line = 0; line < LINES.length; line++) for (let id = 0; id < count; id++) for (let copy = 0; copy < each; copy++) {
          const now = streamSpeckAt(pools[line]![id]!, line, copy, passes, loop, push);
          if (!(now.light > 0)) continue;
          point.set(now.x * R, now.y * R, 0).applyMatrix4(model);
          place.set([point.x, point.y, point.z], n * 3); bub.set([sun[0] / flat, sun[2] / flat, now.wide * R, now.light * found.here], n * 4); n += 1;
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
