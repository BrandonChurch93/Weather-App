// The scenes, by unit, and `stageFrame`: the one way a `WorldFrame` is made.
// A scene is added by one import and one line in SCENES.

import type { AppConfig, Layout } from '../core/config';
import type { WorldFrame } from '../core/frame';
import type { SceneDefinition, SceneInput } from './contract';
import rainbow from './rainbow';
import { FALLBACK_UNIT, SHOWCASE_KIND, STAGINGS } from './settings';

const SCENES: readonly SceneDefinition[] = [rainbow];

const byUnit = new Map<string, SceneDefinition>(SCENES.map((scene) => [scene.unit, scene]));
if (byUnit.size !== SCENES.length) throw new Error('Two scenes stage one unit.');

/** The units that have a scene of their own. */
export function stagedUnits(): string[] {
  return [...byUnit.keys()];
}

export function sceneOf(unit: string): SceneDefinition | undefined {
  return byUnit.get(unit);
}

/** The unit an address shows: its kind's, or the showcase moment's when it names none. */
export function unitOf(input: Pick<SceneInput, 'address'>): string {
  return input.address.kind ?? SHOWCASE_KIND;
}

/**
 * The staging of a frame: the layout the interface names when it is one of
 * the three, else the reference frame whose shape is nearest (a short or
 * very small window still gets a whole picture).
 */
export function stagingOf(layoutName: string, width: number, height: number, config: AppConfig): Layout {
  const named = STAGINGS.find((layout) => layout === layoutName);
  if (named) return named;
  let best = STAGINGS[0];
  let least = Infinity;
  for (const layout of STAGINGS) {
    const size = config.sizes[layout];
    const off = Math.abs(Math.log(width / height / (size.width / size.height)));
    if (off < least) {
      least = off;
      best = layout;
    }
  }
  return best;
}

/** Stages one frame: the unit's scene gives the camera, the air and the objects; the rest is handed through. */
export function stageFrame(input: SceneInput): WorldFrame {
  const unit = unitOf(input);
  const scene = byUnit.get(unit) ?? byUnit.get(FALLBACK_UNIT)!;
  const staged = scene.stage(input);
  return {
    format: input.format,
    motionBars: input.motionBars,
    worldMs: input.worldMs,
    place: input.place,
    unit,
    stagedBy: scene.unit,
    camera: staged.camera,
    air: staged.air,
    objects: staged.objects,
    panels: input.panels ?? [],
    icons: input.icons ?? [],
  };
}
