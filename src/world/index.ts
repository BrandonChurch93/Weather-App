// THE WORLD'S ENTRY (the lead's ruling D16). `createWorld` draws one frame
// from one plain object, a `WorldFrame` (src/core/frame.ts). Each object of
// the frame names a part; a part with a built drawer in the registry is drawn
// by it, and every other part is drawn by the stand-in drawer
// (src/world/standin/).
//
// The picture is a function of the `WorldFrame` alone. A drawer may keep
// resources (geometry, programs, targets) by object id, but nothing that
// reaches a pixel is carried from one frame to the next.

import { Camera, type Texture, type WebGLRenderer } from 'three';
import type { AppConfig } from '../core/config';
import type { Vec3, WorldFrame, WorldObject } from '../core/frame';
import { createStandInDrawer } from './standin';
import { createFramePipeline, registerWorldParts } from './pipeline';

const RAD = Math.PI / 180;

export interface PartContext {
  renderer: WebGLRenderer;
  config: AppConfig;
  seed: number;
}

/**
 * The whole-frame passes of the picture, in their one order (agreed with the
 * world's pipeline, src/world/pipeline.ts, which will own and run them):
 * a part's own offscreen targets; the scene flipped about the water; all that
 * lies behind glass; the glass's back faces; the glass, which reads a copy of
 * what lies behind it; what is in front of the glass. Until the pipeline
 * runs them, the world draws the one pass `behind` into the frame.
 */
export const PASSES = ['stamp', 'mirror', 'behind', 'glass-back', 'glass', 'front'] as const;
export type PassName = (typeof PASSES)[number];

/** The light of one frame, worked out once by the pipeline from the frame's instant, place and heading. */
export interface LightOfFrame {
  /** Toward the sun, in stage space. */
  sunDirection: Vec3;
  [name: string]: unknown;
}

/** What a drawer is handed for one pass of one frame. The target is bound before the call: a drawer binds none and clears nothing. */
export interface PartPass {
  /** The pass being drawn. */
  name: PassName;
  /** True in `mirror`: the camera handed in is already the flipped one. */
  mirrored: boolean;
  /** What the pipeline shares with every drawer; each is null until the pipeline makes it. */
  shared: { behind: Texture | null; mirror: Texture | null; light: LightOfFrame | null };
  frame: WorldFrame;
  /** The frame's objects of this drawer's part, in the frame's order. */
  objects: readonly WorldObject[];
  /** The frame's camera as three.js holds it: level, the horizon put at its row by shifting the frame. */
  camera: Camera;
}

/** Draws every object of one part into the frame being drawn. It clears nothing. */
export interface PartDrawer {
  /** The passes this drawer draws in. Absent means `behind` alone. */
  passes?: readonly PassName[];
  draw(pass: PartPass): void;
  info?(): object;
  dispose(): void;
}

export type PartFactory = (context: PartContext) => PartDrawer;

export interface WorldOptions {
  renderer: WebGLRenderer;
  config: AppConfig;
  seed: number;
}

export interface World {
  draw(frame: WorldFrame): void;
  info(): object;
  dispose(): void;
}

const registry = new Map<string, PartFactory>();

/** Gives a part its built drawer. The name is a part name of parts/PARTS.json. Parts are drawn in the order they were registered. */
export function registerPart(name: string, factory: PartFactory): void {
  if (registry.has(name)) throw new Error(`The part ${name} already has a drawer.`);
  registry.set(name, factory);
}

/** The parts that have a built drawer. */
export function builtParts(): string[] {
  return [...registry.keys()];
}

/** The frame's camera (kit/spec/MOTION.md 12.1): an off-centre projection whose axis meets the frame at `axisX` and the horizon row. */
export function cameraOf(frame: WorldFrame): Camera {
  const { width, height } = frame.format;
  const { focalPx, axisX, near, far, position, yawDeg, pitchDeg } = frame.camera;
  const horizonY = frame.camera.horizonY ?? height / 2;
  const camera = new Camera();
  const ox = (2 * axisX) / width - 1;
  const oy = 1 - (2 * horizonY) / height;
  camera.projectionMatrix.set((2 * focalPx) / width, 0, -ox, 0, 0, (2 * focalPx) / height, -oy, 0, 0, 0, (far + near) / (near - far), (2 * far * near) / (near - far), 0, 0, -1, 0);
  camera.projectionMatrixInverse.copy(camera.projectionMatrix).invert();
  camera.position.set(position[0], position[1], position[2]);
  camera.rotation.set(-pitchDeg * RAD, yawDeg * RAD, 0, 'YXZ');
  camera.updateMatrixWorld(true);
  camera.matrixWorldInverse.copy(camera.matrixWorld).invert();
  return camera;
}

/** A stand-in: a view with no horizon row is drawn by the stand-in drawer alone, not through the pipeline. Listed in parts/PARTS.json as `pitched-view`. */
export const STAND_IN_PITCHED_VIEW = true;

export function createWorld(options: WorldOptions): World {
  const { renderer } = options;
  const context: PartContext = { renderer, config: options.config, seed: options.seed };
  const standIn = createStandInDrawer(context);
  const pipeline = createFramePipeline(context);
  const built = new Map<string, PartDrawer>();
  let last: { unit: string; stagedBy: string; objects: number; builtParts: string[]; standInParts: string[]; calls: number; triangles: number } | null = null;

  const drawerOf = (part: string): PartDrawer | null => {
    const factory = registry.get(part);
    if (!factory) return null;
    let drawer = built.get(part);
    if (!drawer) {
      drawer = factory(context);
      built.set(part, drawer);
    }
    return drawer;
  };

  return {
    draw(frame) {
      const camera = cameraOf(frame);
      const byPart = new Map<string, WorldObject[]>();
      const unbuilt: WorldObject[] = [];
      for (const object of frame.objects) {
        if (!registry.has(object.part)) unbuilt.push(object);
        else byPart.set(object.part, [...(byPart.get(object.part) ?? []), object]);
      }
      renderer.info.reset();
      if (STAND_IN_PITCHED_VIEW && frame.camera.horizonY === null) {
        // A view with no horizon row (the Map looks down): the pipeline's sky and sea are drawn for a level camera,
        // so until it takes a pitch this view is drawn by the stand-in drawer alone, straight to the bound target.
        const autoClear = renderer.autoClear;
        renderer.autoClear = false;
        renderer.setClearColor(0x000000, 1);
        renderer.clear(true, true, false);
        standIn.draw({ name: 'behind', mirrored: false, shared: { behind: null, mirror: null, light: null }, frame, objects: frame.objects, camera });
        renderer.autoClear = autoClear;
        last = { unit: frame.unit, stagedBy: frame.stagedBy, objects: frame.objects.length, builtParts: [], standInParts: [...new Set(frame.objects.map((object) => object.part))].sort(), calls: renderer.info.render.calls, triangles: renderer.info.render.triangles };
        return;
      }
      // The pipeline owns the targets and the pass order; the stand-ins are drawn in `behind`, right after the sky.
      // Every registered drawer is handed over, also with no object: the bow and the light draw from the air and the instant.
      pipeline.run(frame, camera, [
        { standIn: true, part: null, drawer: standIn, objects: unbuilt },
        ...[...registry.keys()].map((part) => ({ standIn: false, part, drawer: drawerOf(part)!, objects: byPart.get(part) ?? [] })),
      ]);
      last = {
        unit: frame.unit,
        stagedBy: frame.stagedBy,
        objects: frame.objects.length,
        builtParts: [...byPart.keys()].sort(),
        standInParts: [...new Set(unbuilt.map((object) => object.part))].sort(),
        calls: renderer.info.render.calls,
        triangles: renderer.info.render.triangles,
      };
    },
    info: () => ({ world: 'stage', registered: builtParts(), last, pipeline: pipeline.info() }),
    dispose() {
      pipeline.dispose();
      standIn.dispose();
      for (const drawer of built.values()) drawer.dispose();
      built.clear();
    },
  };
}

// The world's built parts (sky, light, rainbow, glass, water, rain): registered once the registry exists.
registerWorldParts(registerPart);
