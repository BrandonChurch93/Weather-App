// THE LAND'S SIDE OF THE DOOR BEHIND THE PRELOADER (kit/03-METHOD.md part 16; kit/FAULTS.md 149; the world's seam,
// src/world/index.ts, `PartDrawer.warmBuffers`): three.js makes a body's buffers and its program at its first draw, and
// a picture's storage at its first use. A body of the land's own (./valleys.ts, ./towns.ts) is drawn here once into a
// target of the land's own, a single texel nothing reads, so the frame that first shows it makes nothing; a picture of
// the land's own is handed to the renderer to be stored. The target that was bound is put back.
import { Camera, WebGLRenderTarget, type Scene, type Texture, type WebGLRenderer } from 'three';
import type { InjectedClock } from '../../core/time';
import { WARM } from './settings';

const targets = new WeakMap<WebGLRenderer, WebGLRenderTarget>();
const eye = new Camera();
const stored = new WeakSet<Texture>();

/** Draws `scene` once where nothing is seen, so its buffers and its program are made now. */
export function warmScene(renderer: WebGLRenderer, scene: Scene): void {
  let target = targets.get(renderer);
  if (!target) { target = new WebGLRenderTarget(1, 1, { depthBuffer: false }); targets.set(renderer, target); }
  const kept = renderer.getRenderTarget();
  renderer.setRenderTarget(target);
  renderer.render(scene, eye);
  renderer.setRenderTarget(kept);
}

/** Has the renderer store a picture now; true where it had not been handed over before (one picture a call of the door). */
export function warmPicture(renderer: WebGLRenderer | null, picture: Texture): boolean {
  if (stored.has(picture)) return false;
  stored.add(picture);
  if (renderer) renderer.initTexture(picture);
  return true;
}

/**
 * One call's piece of the door's work in slices (part 16: a slice of the warm-up is 50 ms at most): slices of `step`
 * (true: nothing is left of it) while they have taken under `WARM.doorMs` by the app's one clock, one at least; with no
 * clock, `WARM.doorSlices` of them. True where `step` ended in this call.
 */
export function doorPiece(clock: InjectedClock | null, step: () => boolean): boolean {
  const from = clock ? clock.seconds() : 0;
  for (let slices = 1; ; slices++) {
    if (step()) return true;
    if (clock ? (clock.seconds() - from) * 1000 >= WARM.doorMs : slices >= WARM.doorSlices) return false;
  }
}
