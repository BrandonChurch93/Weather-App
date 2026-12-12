// THE OPENING'S BLUE, LAID BY THE WORLD BEHIND THE GLASS (kit/spec/SCREENS.md R47 and kit/spec/MOTION.md 9.3, "Beat 1: the
// icon's deep blue fills the frame, the glass cloud holds where the icon was"; the lead's ruling D578, OP01 (1): no glass
// cloud stood in beat 1). The runtime hands the blue with the frame (`WorldFrame.opening`) and laid it itself OVER the whole
// picture while no world said it had laid it (src/capture/drawn.ts, `worldLaidBlue`), so the cloud under it was never seen.
// Here the world lays it: one flat card over the whole frame in the pass `behind`, the last draw of that pass (it is the
// last part registered, src/world/index.ts), so the sky, the sea and what stands behind the glass are under it and the glass
// pass draws the cloud over it, reading the blue as the picture behind. The world says so in its info (`openingBlueDrawn`).
//
// The card is drawn before the last pass, so its light goes through the frame's exposure, the tone curve and the grade
// (src/world/light/post.ts, `seen`). `OPENING_LAID.scene` is the light, at an exposure of 1, that the last pass shows as
// `OPENING_LAID.colour`, found by measure; the card's light is that over the frame's exposure. A frame whose blue is another
// colour is not laid here (the runtime lays it as before). three.js's own plain material draws it: no shader text of the app.
import { Camera, Mesh, MeshBasicMaterial, PlaneGeometry, Scene, type WebGLRenderer } from 'three';
import type { PartContext, PartDrawer, PartPass } from '../index';
import { exposureOf } from '../sky/air';
import { OPENING_LAID } from './settings';

/** The frame's blue where this drawer lays it: the frame names one, it is the colour the measure was made for, and some of it stands. */
export function openingBlueOf(frame: Pick<PartPass['frame'], 'opening'>): number {
  const opening = frame.opening;
  if (!opening || !(opening.blue > 0)) return 0;
  return opening.colour.every((byte, index) => byte === OPENING_LAID.colour[index]) ? Math.min(1, opening.blue) : 0;
}

/** The card's light for a frame's exposure: what the last pass shows as the blue. */
export const openingLight = (exposure: number): [number, number, number] => [OPENING_LAID.scene[0] / exposure, OPENING_LAID.scene[1] / exposure, OPENING_LAID.scene[2] / exposure];

/** The drawer: with no object, from the frame's own word (`WorldFrame.opening`). */
export function createOpeningBlueDrawer(context: PartContext): PartDrawer {
  const { renderer } = context;
  const material = new MeshBasicMaterial({ transparent: true, depthTest: false, depthWrite: false, toneMapped: false, fog: false });
  const mesh = new Mesh(new PlaneGeometry(2, 2), material); mesh.frustumCulled = false;
  const scene = new Scene(); scene.add(mesh);
  // No turn and no lens: the card's corners are the frame's.
  const flat = new Camera();
  let made = false, laid = 0;
  return {
    passes: [OPENING_LAID.pass],
    draw(pass: PartPass) {
      laid = 0;
      const blue = openingBlueOf(pass.frame), altitude = pass.shared.light?.sunAltitudeDeg;
      if (!(blue > 0) || typeof altitude !== 'number') return;
      const [red, green, deep] = openingLight(exposureOf(altitude));
      material.color.setRGB(red, green, deep);
      material.opacity = blue;
      renderer.render(scene, flat);
      made = true; laid = blue;
    },
    // THE DOOR BEHIND THE PRELOADER (../index.ts, `warmBuffers`; fault 301: a new body gets its door in the head that makes it):
    // one ask with no triangle drawn, so no pixel changes: the program and the card's buffers are made here.
    warmBuffers(_renderer: WebGLRenderer, _layout, _frame, step) {
      if (step === 'fill' || made) return false;
      const auto = renderer.autoClear, geometry = mesh.geometry, keep = { start: geometry.drawRange.start, count: geometry.drawRange.count };
      renderer.autoClear = false; geometry.setDrawRange(0, 0);
      try { renderer.render(scene, flat); made = true; } finally { geometry.setDrawRange(keep.start, keep.count); renderer.autoClear = auto; }
      return false;
    },
    info: () => ({ stage: OPENING_LAID.part, laid }),
    dispose() { material.dispose(); mesh.geometry.dispose(); },
  };
}
