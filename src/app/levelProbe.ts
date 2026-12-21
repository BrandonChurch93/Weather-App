// The probe that picks the level a live page starts at (kit/03-METHOD.md, part 16; fault 147): a small test scene
// drawn `tiers.probeFrames` times before the page's first frame, off the page (into a target of the drawing's own
// size, so nothing of it is ever shown), and the rate the card drew it at. The rule is src/app/level.ts; this file
// is the card's side. It reads no clock: it is handed the injected one's seconds and the page's next tick.
import { Mesh, OrthographicCamera, PlaneGeometry, Scene, ShaderMaterial, Vector2, WebGLRenderTarget } from 'three';
import type { Level } from '../core/config';
import type { CoreRenderer } from '../core/renderer';
import { createProbeCount, probeMostSeconds, type LevelProbe } from './level';

/** The test scene: a sheet of this many squares a side over the whole frame (two triangles a square), each pixel marched this many steps. */
export const PROBE_SQUARES = 64;
export const PROBE_STEPS = 24;
/**
 * The sheet is drawn this many times a frame. One sheet was far lighter than a frame of the page: read Dec 11, 2026
 * on software drawing (LIVE WINDOW), the probe drew 13 to 28 a second where the page drew 0.1 to 0.6, and a frame
 * of Now at rest held 69 to 93 draws, 48 to 57 of them into a picture of the whole frame's size. A starting number
 * of the frame's builder, held well under the page's own weight on purpose: the probe may start a card too heavy
 * (the rule then steps it down), and must never start a card lighter than the page it can hold.
 */
export const PROBE_PASSES = 8;

const PROBE_VERTEX = /* glsl */ `
  varying vec2 vAt;
  void main() {
    vAt = uv;
    gl_Position = vec4(position.xy, 0.0, 1.0);
  }
`;

const PROBE_FRAGMENT = /* glsl */ `
  uniform float uFrame;
  varying vec2 vAt;
  float probeHash(vec2 at) {
    return fract(sin(dot(at, vec2(127.1, 311.7))) * 43758.5453);
  }
  void main() {
    vec2 at = vAt * 8.0;
    float sum = 0.0;
    for (int step = 0; step < ${PROBE_STEPS}; step++) {
      at = at * 1.07 + vec2(0.31, 0.17) + uFrame * 0.01;
      sum += probeHash(floor(at * 16.0));
    }
    gl_FragColor = vec4(vec3(sum / ${PROBE_STEPS}.0), 1.0);
  }
`;

/**
 * Draws the test scene until the probe's count ends (src/app/level.ts, `createProbeCount`) and resolves with what
 * it found. One frame is in flight at a time: the next is drawn at the first tick that finds the last one's fence
 * ended, so the rate is the card's own and not the ticks'. Everything made here is disposed before it resolves.
 * `wasHidden` says, once, that the page was out of sight since it was last asked (a tab opened behind another has
 * no ticks): the probe then begins again from nothing, so the time out of sight is never read as a slow card.
 */
export function runLevelProbe(
  renderer: CoreRenderer, frames: number, floors: Record<Level, number>, seconds: () => number, nextTick: (step: () => void) => void,
  wasHidden: () => boolean = () => false,
  signal?: AbortSignal,
): Promise<LevelProbe | null> {
  if (signal?.aborted) return Promise.resolve(null);
  const three = renderer.three, gl = renderer.gl;
  const buffer = three.getDrawingBufferSize(new Vector2());
  const target = new WebGLRenderTarget(Math.max(1, buffer.x), Math.max(1, buffer.y), { depthBuffer: false });
  const material = new ShaderMaterial({ vertexShader: PROBE_VERTEX, fragmentShader: PROBE_FRAGMENT, uniforms: { uFrame: { value: 0 } }, depthTest: false, depthWrite: false });
  const geometry = new PlaneGeometry(2, 2, PROBE_SQUARES, PROBE_SQUARES);
  const scene = new Scene();
  scene.add(new Mesh(geometry, material));
  const camera = new OrthographicCamera(-1, 1, 1, -1, 0, 1);
  let start = seconds();
  let count = createProbeCount(frames, floors, start);
  const most = probeMostSeconds(frames, floors);
  let fence: WebGLSync | null = null;
  let drawn = 0;
  const draw = () => {
    const before = three.getRenderTarget();
      try {
        three.setRenderTarget(target);
    for (let pass = 0; pass < PROBE_PASSES; pass += 1) {
      material.uniforms.uFrame.value = drawn + pass / PROBE_PASSES;
      three.render(scene, camera);
    }
      } finally {
        three.setRenderTarget(before);
      }
    drawn += 1;
    fence = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
    gl.flush();
  };
  return new Promise((resolve) => {
    let finished = false;
    const abort = () => end(null);
    const end = (found: LevelProbe | null) => {
      if (finished) return;
      finished = true;
      signal?.removeEventListener('abort', abort);
      if (fence !== null) gl.deleteSync(fence);
      geometry.dispose();
      material.dispose();
      target.dispose();
      resolve(found);
    };
    signal?.addEventListener('abort', abort, { once: true });
    if (signal?.aborted) return abort();
    const tick = () => {
      if (finished || signal?.aborted) return abort();
      const now = seconds();
      const lost = gl.isContextLost();
      if (wasHidden()) {
        if (fence !== null) gl.deleteSync(fence);
        fence = null;
        drawn = 0;
        start = now;
        count = createProbeCount(frames, floors, start);
      }
      if (fence !== null && !lost && gl.getSyncParameter(fence, gl.SYNC_STATUS) !== gl.SIGNALED) {
        // The frame in flight has not ended. Past the probe's longest time it never counts: the probe is cut here.
        if (now - start >= most) { end({ frames: drawn - 1, seconds: now - start, rate: (drawn - 1) / (now - start), cut: true }); return; }
        nextTick(tick);
        return;
      }
      if (fence !== null) {
        gl.deleteSync(fence);
        fence = null;
        const found = count.drew(now);
        if (found !== null || lost) { end(found ?? { frames: drawn, seconds: now - start, rate: now > start ? drawn / (now - start) : 0, cut: true }); return; }
      }
      draw();
      nextTick(tick);
    };
    nextTick(tick);
  });
}
