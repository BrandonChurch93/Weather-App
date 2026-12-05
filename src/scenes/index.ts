// The scenes, by unit, and `stageFrame`: the one way a `WorldFrame` is made.
// A scene is found by its folder: `src/scenes/<unit>/index.ts`, whose default
// export is a `defineScene(...)`. There is no list to edit; adding a folder
// adds the scene.

import type { AppConfig, Layout } from '../core/config';
import type { WorldFrame } from '../core/frame';
import type { SceneDefinition, SceneInput } from './contract';
import type { Address } from '../app/address';
import { FALLBACK_UNIT, NO_SCENE_KEEPS_WORLD, ROUTE_UNITS, SEARCH_HAS_SCENE, SEARCH_STANDS_OVER, SHOWCASE_KIND, STAGINGS, WORLD_ID_START } from './settings';

const found = import.meta.glob<{ default?: SceneDefinition }>('./*/index.ts', { eager: true });

/** Every folder's scene, in the order of the folders' paths, so the order is fixed. */
function scenesOf(modules: Record<string, { default?: SceneDefinition }>): SceneDefinition[] {
  return Object.keys(modules)
    .sort()
    .map((path) => {
      const folder = path.split('/')[1];
      const scene = modules[path].default;
      if (!scene || typeof scene.stage !== 'function' || !scene.unit) throw new Error(`The folder src/scenes/${folder}/ has no scene: its index.ts must default-export defineScene(...).`);
      if (scene.unit !== folder) throw new Error(`The folder src/scenes/${folder}/ stages the unit ${scene.unit}: a scene's folder has its unit's name.`);
      return scene;
    });
}

const SCENES: readonly SceneDefinition[] = scenesOf(found);

const byUnit = new Map<string, SceneDefinition>(SCENES.map((scene) => [scene.unit, scene]));

/** The units that have a scene of their own. */
export function stagedUnits(): string[] {
  return [...byUnit.keys()];
}

export function sceneOf(unit: string): SceneDefinition | undefined {
  return byUnit.get(unit);
}

/**
 * The address whose screen the scene is of. Search shows the screen underneath, not moved (kit/spec/SCREENS.md,
 * screen 15): `input.under` is that screen's address; with none given, Search stands over Now for the address in view.
 */
export function sceneAddress(input: Pick<SceneInput, 'address' | 'under'>): Address {
  if (input.address.route !== 'search') return input.address;
  const under = input.under && input.under.route !== 'search' ? input.under : null;
  return under ?? { ...input.address, route: SEARCH_STANDS_OVER };
}

/** Whether the address has a scene on this layout: Search on iPhone has none, a plain dark screen (SCREENS 15). */
export function hasScene(input: Pick<SceneInput, 'address' | 'format' | 'config'>): boolean {
  if (input.address.route !== 'search') return true;
  return SEARCH_HAS_SCENE[stagingOf(input.format.layout, input.format.width, input.format.height, input.config)];
}

/**
 * The unit an address shows. Now shows its kind's unit, or the showcase
 * moment's when it names none. Every other route shows that screen's unit;
 * Warning and Sources show the world that stands behind them (`ROUTE_UNITS`)
 * and Search the unit of the screen underneath. The kind still reaches the
 * scene through `address.kind`.
 */
export function unitOf(input: Pick<SceneInput, 'address' | 'under'>): string {
  const address = sceneAddress(input);
  const behind = ROUTE_UNITS[address.route];
  return behind ?? address.kind ?? SHOWCASE_KIND;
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
  // Search is staged as the screen underneath, at that screen's own address, so nothing moves when it opens.
  const staged = scene.stage({ ...input, address: sceneAddress(input) });
  // No scene: the camera and the air stay the screen's underneath (nothing to move to) and no object of a screen is
  // staged; the world's own stay while `NO_SCENE_KEEPS_WORLD` holds.
  const objects = hasScene(input) ? staged.objects : NO_SCENE_KEEPS_WORLD ? staged.objects.filter((object) => object.id.startsWith(WORLD_ID_START)) : [];
  return {
    format: input.format,
    motionBars: input.motionBars,
    worldMs: input.worldMs,
    place: input.place,
    unit,
    stagedBy: scene.unit,
    camera: staged.camera,
    air: staged.air,
    objects,
    panels: input.panels ?? [],
    icons: input.icons ?? [],
  };
}
