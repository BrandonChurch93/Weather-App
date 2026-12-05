// A preview's choice, never the final's (`npm run film -- --standins`, tools/film.mjs): the app inside the film is
// drawn by the world's stand-in drawer alone, not through the world's pipeline of passes (src/world/pipeline.ts).
// Measured Dec 5, 2026 in software drawing: through the pipeline the app's frame costs about 1 s to 1.5 s, which
// puts a whole preview well over 40 minutes; the blockout is allowed stand-ins.
//
// How: for that build alone the tool hands the world's entry (src/world/index.ts) this module where it asks for
// `./pipeline`. Nothing under src/world/ is changed. Everything the pipeline's module exports is passed on; the two
// names the entry uses are replaced: no part is registered, so every object of the frame is the stand-in drawer's,
// and a frame is one clear and that drawer's one pass, as the entry itself draws a view with no horizon row.
// It goes when the world's entry takes a switch of its own for this (asked of the seam's keeper).

import type { Camera } from 'three';
import type { WorldFrame, WorldObject } from '../core/frame';
import type { PartContext, PartDrawer } from '../world/index';

export * from '../world/pipeline';

/** One drawer and its objects, as the world's entry hands them to `run`. */
interface HandedDrawer {
  standIn: boolean;
  part: string | null;
  drawer: PartDrawer;
  objects: readonly WorldObject[];
}

export function createFramePipeline(context: PartContext) {
  const { renderer } = context;
  return {
    run(frame: WorldFrame, camera: Camera, drawers: readonly HandedDrawer[]): void {
      const standIn = drawers.find((one) => one.standIn);
      if (!standIn) throw new Error('The world handed the film\'s stand-in preview no stand-in drawer (src/film/standin-world.ts).');
      const autoClear = renderer.autoClear;
      renderer.autoClear = false;
      renderer.setClearColor(0x000000, 1);
      renderer.clear(true, true, false);
      standIn.drawer.draw({ name: 'behind', mirrored: false, shared: { behind: null, mirror: null, light: null }, frame, objects: frame.objects, camera });
      renderer.autoClear = autoClear;
    },
    info: (): object => ({ standInsOnly: true, by: 'src/film/standin-world.ts' }),
    dispose(): void {},
  };
}

/** No part is registered: every object goes to the stand-in drawer. */
export function registerWorldParts(): void {}
