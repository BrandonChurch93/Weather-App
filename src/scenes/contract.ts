// THE SCENE CONTRACT. A unit's staging is one folder, `src/scenes/<unit>/`,
// whose `index.ts` default-exports `defineScene({ unit, parts, stage })`.
// `stage` is a pure function from what it receives (SceneInput) to the
// camera, the air and a flat list of objects (Staged). `stageFrame` in
// `src/scenes/index.ts` adds the format, the two times and the place and
// hands the world one `WorldFrame` (src/core/frame.ts). A scene imports
// nothing of the world and draws nothing: it says what stands where.
//
// A scene is pure. The same input gives the same output: no clock, no random
// number that is not from the seeded streams by name, nothing kept from one
// call to the next. Anything that moves is a formula of `motionBars`.

import type { Address } from '../app/address';
import type { AppConfig, Layout } from '../core/config';
import type { WorldAir, WorldCamera, WorldFormat, WorldIcon, WorldObject, WorldPanel, WorldPlace, WorldShadeBlock, WorldSkyFrom } from '../core/frame';
import type { MotionBars, WorldInstantMs } from '../core/time';
import { WORLD_ID_PREFIX } from './settings';

export type { Address } from '../app/address';
export type { AppConfig, Layout } from '../core/config';
export type * from '../core/frame';

/** One value under a value name: what the value map holds, read by its raw number or word. */
export interface SceneValue {
  raw: number | string | boolean | null;
}

/**
 * The values of the place in view, by the value names of kit/spec/DATA.md
 * 3.12 (`now.temp`, `wind.speed`, `hour[3].icon`). The value map of
 * `src/data/` fits this shape as it is. An absent value is `undefined`.
 */
export interface SceneValues {
  get(name: string): SceneValue | undefined;
  count(of: 'hour' | 'day' | 'city' | 'place' | 'storm' | 'rain'): number;
  ids(of: 'city' | 'place' | 'storm' | 'rain'): readonly string[];
}

/**
 * The icon code a value holds (`day[2].icon`, `hour[5].icon`: the code string of kit/spec/SCREENS.md, I01 to I39): its
 * `raw` when that is a string, else null (the value absent, or no value map yet). A small icon carries it as `values.code`.
 */
export function iconCodeOf(values: SceneValues | null, name: string): string | null {
  const raw = values?.get(name)?.raw;
  return typeof raw === 'string' ? raw : null;
}

/** What a scene receives. */
export interface SceneInput {
  /** The address in view: the route, the place, the kind, the layer and the rest of the state. */
  address: Address;
  /**
   * On Search only: the address of the screen underneath (the screen Search was opened from, with its own queries).
   * Absent or null, Search stands over Now for the address in view (kit/spec/SCREENS.md, screen 15).
   */
  under?: Address | null;
  /** The format of the frame: the layout, W and H in CSS px, the pixel ratio, the tier. `format.layout` picks the staging. */
  format: WorldFormat;
  /** Motion time in bars. */
  motionBars: MotionBars;
  /** World time, ms since the Unix epoch, UTC. */
  worldMs: WorldInstantMs;
  place: WorldPlace;
  /** Null until the value map is wired: a scene then stages from the config's own figures. */
  values: SceneValues | null;
  /**
   * True when `values` is what a data source holds for the address at this instant (the runtime's frames): null then
   * means nothing is on hand, not "not wired". Absent or false, null stages from the config's own figures, as ever.
   * One reader: `noWeatherKnown` of ./index.ts (the lead's ruling D591).
   */
  fromSource?: boolean;
  config: AppConfig;
  /**
   * The hour the pointer or the film has turned the ring to on Now (kit/spec/SCREENS.md R50): an hour of the place's local day, 0 to 24,
   * a fraction allowed, wrapped into that range by the runtime. Null or absent while the hours are not turned: the scene then makes its
   * own choice, and Now stands the ring's mark at the time now. Agreed with the runtime's keeper, Dec 5, 2026.
   */
  hourTouched?: number | null;
  /**
   * The hour ring's own instant on Now, where it is not the frame's (the lead's ruling of Dec 8, 2026, 1:16 PM and 1:19 PM MT): in a
   * move from one kind to another the frame's instant glides between two days, and the ring reads ONE end's instant at a time, the
   * leaving end's up to the hero's swap and the arriving end's after it. Written by whoever holds the move (the runtime,
   * `ringInstantOf` of src/capture/drawn.ts): the instant, the place's offset at it and the state's values at it. Absent or null, the
   * ring stands by `worldMs`, `place.utcOffsetMinutes` and `values`, as at rest. Nothing but the ring reads it.
   */
  ring?: { worldMs: WorldInstantMs; utcOffsetMinutes: number; values: SceneValues | null } | null;
  /** True when the device asks for reduced motion (law M10); absent is false. It is carried to the frame as it is; one staging reads it: Now's row on the way of the close view comes as one fade (`smallBodyAt`). */
  reducedMotion?: boolean;
  /**
   * The weather that ended a short while ago (the lead's order, Dec 5, 2026): the kind that was in view before this one and the beats of
   * motion time since it ended. The stage holds nothing between frames, so whoever holds the state between frames (the runtime) writes
   * it; absent or null, nothing is held. While it is younger than `FALL_HELD_BEATS` the stage keeps that kind's falling parts
   * (`world.rain`, `world.snow`, `world.sleet`) that the kind in view does not hold itself, each with `values.born` 0 and
   * `values.bornStoppedBeats` these beats, so the drops born before the stop fall out and none is born after.
   */
  weatherEnded?: { kind: string; beats: number } | null;
  /**
   * The beats of motion time since the weather in view began, where the runtime knows it: written on every falling part of the frame
   * as `values.bornStartedBeats`. Absent or null, no falling part carries it and the fall is whole.
   */
  weatherStartedBeats?: number | null;
  /**
   * The leaving sky of a move in which the sky crosses over (O27; `WorldSkyFrom` of src/core/frame.ts), written by whoever holds the
   * move (the runtime). It is carried to the frame as it is: no staging reads it. Absent, the frame carries none.
   */
  skyFrom?: WorldSkyFrom | null;
  /** The interface's panels and icon boxes for this frame; empty until it gives them. */
  panels?: readonly WorldPanel[];
  icons?: readonly WorldIcon[];
  /** The interface's text blocks that stand on the open scene, for the soft shade (`WorldShade` of src/core/frame.ts); none until it gives them. */
  shadeBlocks?: readonly WorldShadeBlock[];
}

/**
 * `born` (D48; kit/spec/MOTION.md 9.3): every falling part of the world (`world.rain`, `world.snow`, `world.sleet`) carries `values.born`,
 * a number 0 to 1, the share of its own full birth rate; the stager always writes 1, the part multiplies its rate by it and lets what is
 * already in the air land. Only the mover (`stageMove` in `src/motion/stageMove.ts`) writes another number: in a kind change between two
 * different sculptures it holds the old kind's values with `born` 0 until the beat the new weather starts, then gives the new kind's values
 * with `born` 1, and the part never gets an `arrival`; with one sculpture at both ends the values ease across the whole move and `born` stays 1.
 */
/** What a scene gives back. */
export interface Staged {
  camera: WorldCamera;
  air: WorldAir;
  objects: WorldObject[];
}

export interface SceneDefinition {
  /** The unit this folder stages (`units` in the config). */
  unit: string;
  /** Every part name the scene may place, each a name in parts/PARTS.json. */
  parts: readonly string[];
  stage(input: SceneInput): Staged;
  /**
   * How this screen stages a falling part of the world where it is not as Now stages it (left out: as Now does). The Map says one:
   * its rain stands in its own box under Denver's cloud (./map/fall.ts). The scene's own staging uses it, and so does the hold of
   * a fall after its weather ends (`withFallsHeld`, ./index.ts), so a held fall stays where it fell.
   */
  fallOf?(input: SceneInput, object: WorldObject): WorldObject;
}

/** The staging layout of a scene: one of the three reference layouts. */
export type SceneLayout = Layout;

/**
 * Declares a scene. It checks what can be checked without the world: the
 * unit has a name, the parts are named once each, and every object staged
 * names one of them (but the world's own, which every screen carries) and
 * has an id of its own.
 */
export function defineScene(definition: SceneDefinition): SceneDefinition {
  if (!definition.unit) throw new Error('A scene names its unit.');
  const parts = new Set(definition.parts);
  if (parts.size !== definition.parts.length) throw new Error(`The scene ${definition.unit} names a part twice.`);
  return {
    unit: definition.unit,
    parts: definition.parts,
    ...(definition.fallOf ? { fallOf: definition.fallOf } : {}),
    stage(input) {
      const staged = definition.stage(input);
      const ids = new Set<string>();
      for (const object of staged.objects) {
        // The world's own objects (D47) are the kind's in view, the same on every screen: the kind's scene lists their parts, not the screen's.
        if (!object.id.startsWith(WORLD_ID_PREFIX) && !parts.has(object.part)) throw new Error(`The scene ${definition.unit} stages ${object.id} as the part ${object.part}, which it does not list.`);
        if (ids.has(object.id)) throw new Error(`The scene ${definition.unit} stages two objects named ${object.id}.`);
        ids.add(object.id);
      }
      return staged;
    },
  };
}
