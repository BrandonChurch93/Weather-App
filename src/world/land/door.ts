// THE LAND'S SIDE OF THE DOOR BEHIND THE PRELOADER (kit/03-METHOD.md part 16; kit/FAULTS.md 149; the world's seam,
// src/world/index.ts, `PartDrawer.warmBuffers`): three.js makes a body's buffers and its program at its first draw, and
// a picture's storage at its first use. A body of the land's own (./valleys.ts, ./towns.ts) is drawn here once into a
// target of the land's own, a single texel nothing reads, so the frame that first shows it makes nothing; a picture of
// the land's own is handed to the renderer to be stored. The target that was bound is put back.
import { Camera, WebGLRenderTarget, type DataTexture, type Scene, type Texture, type Vector2, type WebGLRenderer } from 'three';
import type { GlassMesh } from '../glass/dress';
import { WARM } from './settings';

const targets = new WeakMap<WebGLRenderer, WebGLRenderTarget>();
const eye = new Camera();
// A picture handed to the renderer, by the mark it had then: one marked again since (its numbers laid in) is handed again.
const stored = new WeakMap<Texture, number>();

/**
 * THE HOLDERS (kit/03-METHOD.md part 16: every program is linked behind the preloader; kit/FAULTS.md 149). three.js
 * lets a program go when the last material drawn by it is let go, and links it again for the next: a body let go at a
 * step of layout, or the small first body when the country's own takes its place, took the land's programs with it.
 * A holder is a dress of this one face with a body's own options, never drawn and kept for the drawer's life: its
 * materials hold every program the land's bodies are drawn by, so each is linked once, with no file of the land in.
 */
export const HOLDER: GlassMesh = { positions: new Float32Array(9), normals: new Float32Array(9), indices: new Uint16Array(3), radius: 0 };

/**
 * A picture kept for the drawer's life, WITH NO NUMBERS YET: the renderer stores it at its size and lays nothing in
 * (three.js: a source whose data is not ready). Made behind the cover; `fillPicture` lays a body's numbers into it.
 */
export function emptyPicture<T extends DataTexture>(picture: T): T {
  picture.source.dataReady = false;
  return picture;
}

/** A body's numbers for a kept picture of the same size: laid into the storage it has (the next hand-over to the renderer, or the next frame that reads it). */
export function fillPicture(picture: DataTexture, bytes: Uint8Array): void {
  picture.image.data = bytes; picture.source.dataReady = true; picture.needsUpdate = true;
}

/** The size in pixels of what the renderer draws into now (its target, or its own buffer), laid in `into`. */
export function drawnSize(renderer: WebGLRenderer, into: Vector2): Vector2 {
  const target = renderer.getRenderTarget();
  return target ? into.set(target.width, target.height) : renderer.getDrawingBufferSize(into);
}

/** Draws `scene` once where nothing is seen, so its buffers and its program are made now. */
export function warmScene(renderer: WebGLRenderer, scene: Scene): void {
  let target = targets.get(renderer);
  if (!target) { target = new WebGLRenderTarget(1, 1, { depthBuffer: false }); targets.set(renderer, target); }
  const kept = renderer.getRenderTarget();
  renderer.setRenderTarget(target);
  renderer.render(scene, eye);
  renderer.setRenderTarget(kept);
}

/** Has the renderer store a picture now; true where it had not been handed over as it is marked now (one picture a call of the door). */
export function warmPicture(renderer: WebGLRenderer | null, picture: Texture): boolean {
  if (stored.get(picture) === picture.version) return false;
  stored.set(picture, picture.version);
  if (renderer) renderer.initTexture(picture);
  return true;
}

/**
 * THE HOLDERS' DOORS, ONE A CALL (part 16: a slice holds one shader). A dress's door says no more in the call that makes
 * its last program, so the next door waits for the next call: the first of `doors` is asked, let go when it says no
 * more, and the answer is "more" while one is left.
 */
export function oneDoor(doors: (() => boolean)[]): boolean {
  if (!doors.length) return false;
  if (!doors[0]!()) doors.shift();
  return true;
}

/**
 * One call's piece of the door's work: `WARM.doorSlices` slices of `step` (true: nothing is left of it), by count and
 * by no clock, so the door's calls are the same on every page (part 16: a slice of the warm-up is 50 ms at most; who
 * calls the door packs its calls into its own slice of time). True where `step` ended in this call.
 */
export function doorPiece(step: () => boolean): boolean {
  for (let slices = 1; ; slices++) {
    if (step()) return true;
    if (slices >= WARM.doorSlices) return false;
  }
}
