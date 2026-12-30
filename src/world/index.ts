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
import type { Layout } from '../core/config';
import type { Vec3, WorldFrame, WorldObject } from '../core/frame';
import { shippedPictureAddress, shippedReader } from '../data/shipped';
import { mapLandGiven } from '../scenes/map/land';
import { groundCarry, stormSlabGiven } from '../scenes/storm/land';
import { mapStagingOf } from '../scenes/map/chips';
import type { LandFields } from '../scenes/map/land';
import type { NearUniforms } from './light/bodies';
import { createStandInDrawer } from './standin';
import { ALONE_GROUND_COLOUR } from './standin/settings';
import { registerPanelParts } from './panels';
import { landPart } from './land';
import { mapCloudPart } from './land/clouds';
import { stormSlabPart } from './land/storm';
import { createFramePipeline, layoutByShape, registerWorldParts } from './pipeline';
import { registerSmallParts } from './small';
import { registerWeatherParts } from './weather/parts';
import { registerDustParts } from './dust';
import { registerVapourParts } from './vapour/parts';
import { registerSmokeParts } from './smoke';
import { registerHazeParts } from './haze';
import { registerBankParts } from './cloud-banks';
import { registerStageParts } from './stage';
import { createOpeningBlueDrawer } from './stage/opening';
import { OPENING_LAID } from './stage/settings';
import { groundRiders, seaRidden, type GroundOf } from './stage/ride';
import { domesPart } from './land/domes';
import { DOME_PLATES, domePlatesPart } from './land/dome-plates';
import { DOME_WEATHER, domeInsidePart, jarIconsPart, jarIconsSmallPart } from './land/dome-inside';
import { JARS } from './land/settings';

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
 * what lies behind it; what is in front of the glass; the interface's own
 * glass over the whole picture; and last `over-glass`, what stands on that
 * glass (the world's builder's; no picture changes until a drawer uses it). Until the pipeline
 * runs them, the world draws the one pass `behind` into the frame.
 */
export const PASSES = ['stamp', 'mirror', 'behind', 'glass-back', 'glass', 'front', 'over', 'over-glass'] as const;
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
  /** What the pipeline shares with every drawer; each is null until the pipeline makes it. `near` (the near field's uniforms) is the pipeline's to hand, absent where it hands none. */
  shared: { behind: Texture | null; mirror: Texture | null; light: LightOfFrame | null; near?: NearUniforms | null; /** Row 486 (the world's line): the pipeline's dim of the seen picture; a drawer that lays a dim over the whole frame calls it with the share kept, and where the pipeline hands none it lays its own. */ dim?: (keep: number) => void; /** A number that goes by the sun's height, as the picture has it this frame: at the frame's sun at rest, the two ends' mixed by the leaving picture's part in a move between two skies (the pipeline's `byAlt`). Absent where the pipeline hands none. (The family's line, Dec 12, 2026.) */ bySun?: (of: (altitudeDeg: number) => number) => number };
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
  /**
   * What the drawer asked for and draws nothing without (the Map's land reads its files the first time it is handed the slab):
   * the ONE promise of that read, the same object on every call, settled when it has come or failed; null before anything is
   * asked. A drawer holds nothing that depends on WHEN it came: the frame drawn after it settled is the frame.
   */
  settled?(): Promise<void> | null;
  /**
   * Handed every frame the pipeline has drawn, after it: a drawer may here begin a read it will want on a later screen (the
   * Map's land, src/scenes/map/land.ts). It draws nothing and changes nothing a frame shows; on a capture page it does nothing.
   */
  ahead?(frame: WorldFrame): void;
  /**
   * WHAT STANDS ON THIS PART GOES BY IT (the stage's, for the Map's land that comes late): an object of another part as it is to
   * be drawn in the frame being drawn, by what this drawer learned in its own first pass. Asked of every object a stand-in draws,
   * in `behind`, which comes after the glass's first pass (`mirror`), and of every object another part's built drawer is handed,
   * in each of its passes (a pass before this drawer's first is handed the last frame's). An object it does not carry comes back as it is.
   */
  riding?(object: WorldObject): WorldObject;
  /**
   * THE DOOR BEHIND THE PRELOADER (kit/03-METHOD.md, part 16: every buffer the card will need is made behind the preloader;
   * three.js makes a geometry's buffers at its first draw). Called for every registered part through the world's
   * `warmBuffers()`, before a frame is shown: a drawer makes here what its first draw would otherwise make in a frame the
   * visitor sees, for `layout`, the size in hand (part 16's warm-up list is the list of the size in hand). It changes
   * nothing a frame shows: what it draws it draws into a target of its own, and the target that was bound is put back
   * after it by the world. A slice is 50 ms at most (part 16): a door with more to make than one slice holds does a
   * slice's worth and answers `true`, "more", and the world meets the same part again on its next call; any other
   * answer, or none, says the part is done for this layout. After a change of layout every part is met again. Not the
   * land's `warm(frame)`, which is its work ahead in slices. `'wait'`: more is left and this call did NO work (the card
   * is still linking a program it was handed): the caller yields a frame and meets the part again. `frame`: where the
   * door is asked by name before a frame is drawn (`World.warmPart`), the frame that will be drawn, so a door can make
   * what THAT frame's objects need and not what the frame last handed needed; absent through `World.warmBuffers`.
   * `step` (WarmStep, the lead's word of Dec 7, 2026, 4:29 AM MT; absent through `World.warmBuffers` and where the
   * driver names none): `'empty'`, behind the cover: MAKE everything (programs linked, buffers, targets and textures
   * at their final size, left empty where their filling is long); `'fill'`, after the cover: only FILL what was made
   * empty, making nothing. A door that does not split its work does it all at `'empty'` and with no step, and owes
   * the answer done with nothing made at `'fill'` (the step is handed to every door; one that works again when it is
   * called again must read it).
   */
  warmBuffers?(renderer: WebGLRenderer, layout: Layout, frame?: WorldFrame, step?: WarmStep): boolean | 'wait' | void;
  dispose(): void;
}

export type PartFactory = (context: PartContext) => PartDrawer;

/**
 * Who draws the frame. `pipeline`: the world's frame pipeline, the stand-in drawer inside it for the parts not built
 * yet (the app, always). `standins`: the stand-in drawer alone, every object a flat stand-in on a plain ground and no
 * pipeline made at all; for previews on a machine with no graphics card (the film's blockout), never for a final.
 */
export type WorldDrawer = 'pipeline' | 'standins';

export interface WorldOptions {
  renderer: WebGLRenderer;
  config: AppConfig;
  seed: number;
  /** Absent: `pipeline`. */
  drawer?: WorldDrawer;
}

export interface World {
  draw(frame: WorldFrame): void;
  info(): object;
  /** Whether a drawer of the frame last drawn still waits for something it asked for: that frame is not yet the picture. */
  unsettled(): boolean;
  /**
   * Settles when nothing a drawer asked for is on its way any more (come or failed). Who must not show or record a frame
   * that depends on when a file came draws, and while `unsettled()` waits for this and draws again (src/capture/drawn.ts).
   */
  settled(): Promise<void>;
  /**
   * Behind the preloader, ONE part a call (part 16: the warm-up goes in slices, its bar from a list written ahead, which
   * is `builtParts()`): the next registered part's drawer is made and its `warmBuffers` (`PartDrawer`) called with the
   * layout in hand. Gives how many parts are left, a part whose door answered "more" among them; with none left a call
   * does nothing and gives 0. The stand-in drawer alone has no built part: 0. The layout in hand is `layout` where the
   * caller names one, else the layout of the frame last drawn, else the layout nearest the canvas's own shape
   * (`layoutByShape`, the pipeline's pick for a frame with no layout named). When it is not the layout the parts were
   * met for, every part is left again.
   * A 0 is "nothing left" only where `info().warmReady` is true. `warmReady` is false until a frame was drawn (the
   * pipeline of a size is made by its first frame: before it a door that needs the pipeline's own, the glass dress's,
   * does nothing and answers "more", so the count does not reach 0 through it), and false for good under the stand-in
   * drawer alone, which has no pipeline and nothing to warm: its 0 is "no pipeline", not "done".
   */
  warmBuffers(layout?: Layout): number;
  /**
   * The names `warmPart` may be asked for before `frame` is drawn, with nothing made (no pipeline need stand): first
   * always `'pipeline'` (WARM_PIPELINE), then the registered parts the frame's objects name, in the registry's order,
   * then the registered parts that draw with no object in this frame (`registerPart`'s third word says so for a part).
   * The stand-in drawer alone: none.
   */
  partsOf(frame: WorldFrame): string[];
  /**
   * The door behind the preloader, ONE NAMED part a call (the lead's order of Dec 7, 2026, 3:38 AM MT; agreed with the
   * frame's builder): the part's drawer is made and its door called for the frame's layout, and no other part is met.
   * `'more'`: the door did a slice and has more; `'wait'`: more is left and the call did no work, yield a frame;
   * `'done'`: nothing is left, and so for a name with no drawer and a drawer with no door, at once. `'pipeline'` makes
   * the pipeline of the frame's format with NO draw to the canvas, then links the pipeline's own programs, one a call;
   * `info().warmReady` is true once it answered `'done'`. A part met here is met for `warmBuffers(layout)` too.
   * `step`: `'empty'` behind the cover, `'fill'` after the first frame; it is handed on to the part's door as its fourth
   * word (PartDrawer.warmBuffers). No door splits its work yet: a part is met whole at `'empty'` (or with no step), and
   * at `'fill'` its door owes `'done'` with nothing made. The pipeline's own door makes all it has at
   * `'empty'`: `'fill'` answers `'done'` for it at once.
   */
  warmPart(part: string, frame: WorldFrame, step?: WarmStep): 'done' | 'more' | 'wait';
  dispose(): void;
}

/**
 * The steps of the door by name: make behind the cover, fill after it (`World.warmPart`, `PartDrawer.warmBuffers`).
 * `frame`: the part whole as with no step, but of what a part can EVER wear only what the frame handed wears (a door
 * that lists more than its frame's, the small things': src/world/small/index.ts); the rest at a later call with no step.
 */
export type WarmStep = 'empty' | 'fill' | 'frame';

/** The name of the pipeline's own door in `partsOf` and `warmPart`: no part of parts/PARTS.json has it. */
export const WARM_PIPELINE = 'pipeline';
/** The name of the glow's bed's own door in `warmPart` (./pipeline.ts, `Pipeline.bed`): a visitor's page alone names it, and no part of parts/PARTS.json has it. */
export const WARM_GLOW_BED = 'glow-bed';

/** Reads a file of the app's own address by its path under the app's folder (public/): the page's own address, no other host. */
async function appFile(path: string): Promise<Uint8Array> {
  const answer = await fetch(new URL(path, document.baseURI).href);
  if (!answer.ok) throw new Error(`${path}: ${answer.status}`);
  return new Uint8Array(await answer.arrayBuffer());
}

const registry = new Map<string, PartFactory>();
/** The land's grid as each slab's stage holds it, for a world's config (the carry's door, ./stage/ride.ts): read by whichever has it in. */
const groundFields = new WeakMap<object, ((frame: WorldFrame) => LandFields | null)[]>();
const groundRead = (config: object, read: (frame: WorldFrame) => LandFields | null): void => { groundFields.set(config, [...(groundFields.get(config) ?? []), read]); };
// The parts that draw with no object of their own in a frame, each by its own rule of the frame (`registerPart`).
const drawsWithout = new Map<string, (frame: WorldFrame) => boolean>();

/**
 * The door behind the preloader, the world's half, one part a call: the first part of `parts` that is not in `done` is
 * met, its drawer is made (a drawer is made by being asked for) and its `warmBuffers` called with `layout` where it has
 * one. `part`: the part met now (null: none was left, nothing done); `called`: whether its drawer had the door; `more`:
 * whether the door answered `true` or `'wait'`, so the part is NOT put in `done` and is met again by the next call (`wait`
 * is there, and true, only where the answer was `'wait'`: no work was done); `left`: how many parts of the list are
 * still to be met, that one among them.
 */
export function warmNext(renderer: WebGLRenderer, parts: Iterable<string>, drawerOf: (part: string) => PartDrawer | null, done: Set<string>, layout: Layout, frame?: WorldFrame, step?: WarmStep): { part: string | null; called: boolean; more: boolean; left: number; wait?: boolean } {
  let part: string | null = null;
  let left = 0;
  for (const name of parts) {
    if (done.has(name)) continue;
    if (part === null) part = name; else left += 1;
  }
  if (part === null) return { part, called: false, more: false, left };
  done.add(part); // before the door: a door that throws is not met again for ever
  const drawer = drawerOf(part);
  if (!drawer?.warmBuffers) return { part, called: false, more: false, left };
  const answer = drawer.warmBuffers(renderer, layout, frame, step), more = answer === true || answer === 'wait';
  if (more) done.delete(part);
  return { part, called: true, more, left: left + (more ? 1 : 0), ...(answer === 'wait' ? { wait: true } : {}) };
}

/**
 * Gives a part its built drawer. The name is a part name of parts/PARTS.json. Parts are drawn in the order they were registered.
 * `without`: for a part that draws with no object of its own (the icons' boxes), whether it draws in this frame; it is asked
 * before the frame is drawn and before any drawer is made (`partsOf`), so it reads the frame alone and makes nothing.
 */
export function registerPart(name: string, factory: PartFactory, without?: (frame: WorldFrame) => boolean): void {
  if (registry.has(name)) throw new Error(`The part ${name} already has a drawer.`);
  registry.set(name, factory);
  if (without) drawsWithout.set(name, without);
}

/** The parts that have a built drawer. */
export function builtParts(): string[] {
  return [...registry.keys()];
}

/** The frame's camera (kit/spec/MOTION.md 12.1): an off-centre projection whose axis meets the frame at `axisX` and the horizon row. */
export function cameraOf(frame: WorldFrame): Camera {
  const { width, height } = frame.format;
  const { focalPx, axisX, near, far, position, yawDeg, pitchDeg } = frame.camera;
  const horizonY = frame.camera.horizonY ?? frame.camera.midRowY ?? height / 2;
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

export function createWorld(options: WorldOptions): World {
  const { renderer } = options;
  const context: PartContext = { renderer, config: options.config, seed: options.seed };
  const standIn = createStandInDrawer(context);
  const drawnBy: WorldDrawer = options.drawer ?? 'pipeline';
  // The stand-in drawer alone makes no pipeline: none of its programs or targets is built.
  const pipeline = drawnBy === 'pipeline' ? createFramePipeline(context) : null;
  const built = new Map<string, PartDrawer>();
  // The door behind the preloader: the parts met by `warmBuffers()`, and those of them whose drawer had the door.
  const warmMet = new Set<string>();
  const warmed: string[] = [];
  // The layout those parts were met for, and the layout of the frame last drawn (null: none yet).
  let warmLayout: Layout | null = null;
  let drawnLayout: Layout | null = null;
  // Whether the pipeline's own door (`warmPart`, WARM_PIPELINE) answered "done" for the layout the parts are met for.
  let stood = false;
  const layoutInHand = (named?: Layout): Layout => {
    if (named) return named;
    if (drawnLayout) return drawnLayout;
    const canvas = renderer.domElement as { width: number; height: number } | undefined;
    return canvas && canvas.width > 0 && canvas.height > 0 ? layoutByShape(options.config as unknown as Parameters<typeof layoutByShape>[0], canvas.width, canvas.height) : 'desktop';
  };
  // `reducedMotion` is the frame's own word as the world received it (law M10), so a check can read what the drawers were handed.
  let last: { unit: string; stagedBy: string; objects: number; reducedMotion: boolean; builtParts: string[]; standInParts: string[]; calls: number; triangles: number } | null = null;

  // What the drawers wait for: each read's own promise, here until it settles. A read met once is never waited for again.
  const waiting = new Set<Promise<void>>();
  const met = new WeakSet<Promise<void>>();
  const meetReads = (): void => {
    for (const drawer of built.values()) {
      const read = drawer.settled?.() ?? null;
      if (!read || met.has(read)) continue;
      met.add(read);
      waiting.add(read);
      const over = (): void => { waiting.delete(read); };
      read.then(over, over);
    }
  };

  // A pass's objects, each as the part it stands on says it is in this frame (`PartDrawer.riding`); the pass itself where none goes by another.
  // The sea's ride (./stage/ride.ts) is laid on them here too: the Map's slab goes under the sea by its arrival.
  // The carry's door (./stage/ride.ts): the two slabs of Map to Storm are handed the similarity they lie on each other by, from
  // the land's grid as either slab's stage holds it; one working out for a place on a layout.
  let groundHeld: { key: string; one: ReturnType<GroundOf> } | null = null;
  const groundOf = (frame: WorldFrame): GroundOf => (lat, lon) => {
    const fields = groundFields.get(context.config)?.find((read) => read(frame) !== null)?.(frame) ?? null;
    if (!fields) return null;
    const layout = mapStagingOf(frame.format, context.config), key = `${layout} ${lat} ${lon}`;
    if (groundHeld?.key !== key) groundHeld = { key, one: groundCarry(context.config, layout, fields, lat, lon) };
    return groundHeld.one;
  };
  const carried = (pass: PartPass): PartPass => {
    const carriers = [...built.values()].filter((drawer) => drawer.riding !== undefined);
    const ground = groundRiders(pass.frame, groundOf(pass.frame));
    const objects = pass.objects.map((object) => seaRidden(ground(carriers.reduce((one, drawer) => drawer.riding!(one), object)), pass.frame));
    return objects.every((one, index) => one === pass.objects[index]) ? pass : { ...pass, objects };
  };
  // A carrier's own pass (the Map's slab): its objects by the sea's ride alone, the pass itself where none rides.
  const ridesAlone = (pass: PartPass): PartPass => {
    const ground = groundRiders(pass.frame, groundOf(pass.frame));
    const objects = pass.objects.map((object) => seaRidden(ground(object), pass.frame));
    return objects.every((one, index) => one === pass.objects[index]) ? pass : { ...pass, objects };
  };
  // The stand-ins are handed them so, and a built drawer that carries nothing itself (a built rider) the same.
  const ridden: PartDrawer = { ...standIn, draw(pass) { standIn.draw(carried(pass)); } };
  const riders = new Map<PartDrawer, PartDrawer>();
  const riderOf = (drawer: PartDrawer): PartDrawer => {
    let one = riders.get(drawer);
    if (!one && drawer.riding) { one = { ...drawer, get passes() { return drawer.passes; }, draw(pass) { drawer.draw(ridesAlone(pass)); } }; riders.set(drawer, one); }
    // A drawer's `passes` may change from frame to frame (the small icons': over the glass only in a frame with a box on a panel), so the rider asks the drawer each time and keeps no copy of it (fault 303).
    if (!one) { one = { ...drawer, get passes() { return drawer.passes; }, draw(pass) { drawer.draw(carried(pass)); } }; riders.set(drawer, one); }
    return one;
  };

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
      drawnLayout = frame.format.layout;
      const camera = cameraOf(frame);
      const byPart = new Map<string, WorldObject[]>();
      const unbuilt: WorldObject[] = [];
      for (const object of frame.objects) {
        if (!registry.has(object.part)) unbuilt.push(object);
        else byPart.set(object.part, [...(byPart.get(object.part) ?? []), object]);
      }
      renderer.info.reset();
      if (!pipeline) {
        // The stand-in drawer alone: one clear, then every object of the frame in the one pass `behind`, to the bound target.
        const autoClear = renderer.autoClear;
        renderer.autoClear = false;
        renderer.setClearColor(ALONE_GROUND_COLOUR, 1);
        // LAB (Dec 18, 2026): the picture's own rectangle is set here on every draw to the canvas, by the pipeline's rule
        // (its last pass: the frame's size times its pixel ratio, rounded). It was left as the renderer had it, and
        // three.js rounds it when the canvas is sized and cuts it down when a target is let go (a move's held still), so
        // where the two differ (an iPad frame at 0.647: 773 x 540 or 772 x 539) a frame's picture hung on whether a move
        // had been drawn on the page since its last sizing (MEASURED, film frame 1600 of shot 5 after frame 1150 or alone).
        if (renderer.getRenderTarget() === null) {
          const { width, height, pixelRatio } = frame.format;
          const own = renderer.getPixelRatio();
          renderer.setViewport(0, 0, Math.round(width * pixelRatio) / own, Math.round(height * pixelRatio) / own);
        }
        renderer.clear(true, true, false);
        standIn.draw({ name: 'behind', mirrored: false, shared: { behind: null, mirror: null, light: null }, frame, objects: frame.objects, camera });
        renderer.autoClear = autoClear;
        last = {
          unit: frame.unit,
          stagedBy: frame.stagedBy,
          objects: frame.objects.length,
          reducedMotion: frame.reducedMotion,
          builtParts: [],
          standInParts: [...new Set(frame.objects.map((object) => object.part))].sort(),
          calls: renderer.info.render.calls,
          triangles: renderer.info.render.triangles,
        };
        return;
      }
      // The pipeline owns the targets and the pass order; the stand-ins are drawn in `behind`, right after the sky.
      // It takes any camera: a view with no horizon row (the Map, pitched down) goes the same way.
      // Every registered drawer is handed over, also with no object: the bow and the light draw from the air and the instant.
      pipeline.run(frame, camera, [
        { standIn: true, part: null, drawer: ridden, objects: unbuilt },
        ...[...registry.keys()].map((part) => ({ standIn: false, part, drawer: riderOf(drawerOf(part)!), objects: byPart.get(part) ?? [] })),
      ]);
      for (const drawer of built.values()) drawer.ahead?.(frame);
      meetReads();
      last = {
        unit: frame.unit,
        stagedBy: frame.stagedBy,
        objects: frame.objects.length,
        reducedMotion: frame.reducedMotion,
        builtParts: [...byPart.keys()].sort(),
        standInParts: [...new Set(unbuilt.map((object) => object.part))].sort(),
        calls: renderer.info.render.calls,
        triangles: renderer.info.render.triangles,
      };
    },
    // `parts` (O24): each built drawer's own readout of the frame just drawn, by its part's name, where the drawer has an `info()`;
    // a part with none is absent. A measuring page reads a drawer through here, and needs no name on the page.
    info: () => ({
      world: 'stage',
      drawer: drawnBy,
      registered: builtParts(),
      warmed: [...warmed],
      warmLayout,
      // `warmReady` is NOT "the list is met": it says the pipeline stands for the layout (a frame was drawn, or the
      // pipeline's own door answered "done"). The list is met where `warmReady && warmLeft === 0`.
      warmReady: pipeline !== null && (drawnLayout !== null || stood),
      warmLeft: pipeline ? builtParts().length - (layoutInHand() === warmLayout ? warmMet.size : 0) : 0,
      last,
      // The opening's blue was laid behind the glass on the frame drawn last (./stage/opening.ts): the runtime then lays none over the picture (src/capture/drawn.ts, `worldLaidBlue`).
      openingBlueDrawn: Number((built.get(OPENING_LAID.part)?.info?.() as { laid?: number } | undefined)?.laid ?? 0) > 0,
      pipeline: pipeline ? pipeline.info() : null,
      parts: Object.fromEntries([...built].filter(([, drawer]) => drawer.info !== undefined).map(([part, drawer]) => [part, drawer.info!()])),
    }),
    unsettled: () => waiting.size > 0,
    settled: () => Promise.allSettled([...waiting]).then(() => undefined),
    warmBuffers(layout) {
      if (!pipeline) return 0;
      const hand = layoutInHand(layout);
      if (hand !== warmLayout) { warmMet.clear(); warmed.length = 0; warmLayout = hand; stood = false; }
      const target = renderer.getRenderTarget();
      try {
        const now = warmNext(renderer, registry.keys(), drawerOf, warmMet, hand);
        if (now.part !== null && now.called && !warmed.includes(now.part)) warmed.push(now.part);
        return now.left;
      } finally { renderer.setRenderTarget(target); }
    },
    partsOf(frame) {
      if (!pipeline) return [];
      const named = new Set(frame.objects.map((object) => object.part)), parts = [...registry.keys()];
      return [WARM_PIPELINE, ...parts.filter((part) => named.has(part)), ...parts.filter((part) => !named.has(part) && drawsWithout.get(part)?.(frame) === true)];
    },
    warmPart(part, frame, step) {
      if (!pipeline) return 'done';
      const hand = frame.format.layout;
      if (hand !== warmLayout) { warmMet.clear(); warmed.length = 0; warmLayout = hand; stood = false; }
      const target = renderer.getRenderTarget();
      try {
        if (part === WARM_PIPELINE) { if (step !== 'fill') stood = !pipeline.warm(frame); return stood || step === 'fill' ? 'done' : 'more'; }
        if (part === WARM_GLOW_BED) { pipeline.bed?.(frame); return 'done'; }
        // One name in the list: the same meeting as `warmBuffers(layout)`'s, so a part met here is met there.
        const one = new Set(warmMet); one.delete(part);
        // The door is met with a target of the pipeline's own bound, as a frame draws the part: a program linked with the
        // canvas bound differs from the frame's in the output's colour space, and the first frame linked it again (MEASURED
        // by the small icons, Dec 7, 2026: ten of the 22 programs of iPhone thunderstorm's first frame).
        const into = pipeline.doorTarget?.(frame); if (into) renderer.setRenderTarget(into);
        const now = warmNext(renderer, [part], drawerOf, one, hand, frame, step);
        if (now.more) { warmMet.delete(part); return now.wait ? 'wait' : 'more'; }
        if (registry.has(part)) warmMet.add(part); // an unknown name is done at once and is no part met
        if (now.called && !warmed.includes(part)) warmed.push(part);
        return 'done';
      } finally { renderer.setRenderTarget(target); }
    },
    dispose() {
      pipeline?.dispose();
      standIn.dispose();
      for (const drawer of built.values()) drawer.dispose();
      built.clear();
    },
  };
}

// The world's built parts (sky, light, rainbow, glass, water, rain): registered once the registry exists.
registerWorldParts(registerPart);
registerVapourParts(registerPart);
registerSmokeParts(registerPart);   // src/world/smoke/: the smoke's billows
registerHazeParts(registerPart); // src/world/haze/: the haze's band, behind the glass and after the sky
registerBankParts(registerPart);    // src/world/cloud-banks/: the Map's cloud banks, on its Cloud layer
registerWeatherParts(registerPart); // src/world/weather/parts.ts: the weather's built parts (the snow), after the world's
registerDustParts(registerPart); // src/world/dust/: the dust's heap on the wind sculpture's top stream (the kinds' stager's, the lead's order of Dec 11, 2026), over the glass it lies on
// THE MAP'S LAND (src/world/land/, the land's builder's), hung in place of the stage's box: the part `map-slab`, laid by the
// stage's one function (src/scenes/map/land.ts says what it is given). Its files are the app's own (public/land/), read by
// their path under the app's folder the first time a frame holds the slab; its grid is the shipped meta its sheet names.
// With the world's parts and before the panels, so the interface's glass is drawn over it.
// THE READ AHEAD: the stage's, laid over the land's drawer (`ahead`); the drawer's readout carries what it has done (`ahead`).
// THE STORM'S PIECE OF THE LAND (src/world/land/storm.ts), hung in place of the stage's box: the part `storm-slab`, given by the Storm stage (src/scenes/storm/land.ts).
registerPart('storm-slab', (context) => {
  const given = stormSlabGiven(context.config, { file: appFile, shipped: shippedReader });
  groundRead(context.config, (frame) => given.fields(frame));
  return stormSlabPart(given)(context);
});
registerPart('map-slab', (context) => {
  const given = mapLandGiven(context.config, { file: appFile, shipped: shippedReader, picture: async (path) => { const at = await shippedPictureAddress(path); return at === null ? null : appFile(at); } });
  groundRead(context.config, (frame) => given.fields(frame));
  const drawer = landPart(given)(context);
  return {
    ...drawer,
    // After every frame: the read ahead, and once it has begun one slice of the land's work ahead in each frame at rest.
    ahead: (frame) => { given.ahead(frame); if (given.mayWarm(frame)) drawer.warm(frame); },
    riding: (object) => given.riding(object),
    info: () => ({ ...drawer.info?.(), readAhead: given.aheadInfo() }),
  };
});
// THE MAP'S GLASS CLOUDS (src/world/land/clouds.ts), hung in place of the stage's boxes after the land they stand over: Denver's rain cloud and the warned storms' cells, the world's own cloud by import.
registerPart('map-clouds', mapCloudPart('cloud'));
registerPart('storm-cells', mapCloudPart('cell'));
// THE BELL JARS OF PLACES (src/world/land/domes.ts), hung in place of the stage's boxes: the family's lathe and the glass's dress by import.
registerPart('domes', domesPart);
registerPart(DOME_PLATES, domePlatesPart);
// What stands inside a jar (src/world/land/dome-inside.ts): the bolt and the lights by the stage's boxes, the icons by the family's and the small things' drawers.
registerPart(DOME_WEATHER, domeInsidePart);
registerPart(JARS.icons, jarIconsPart);
registerPart(JARS.iconsSmall, jarIconsSmallPart);
// THE STAGE'S BUILT BODIES (src/world/stage/, the lead's grant of Dec 6, 2026, 3:08 PM MT): the Storm page's rod, in the glass's passes.
registerStageParts(registerPart);
registerPanelParts(registerPart);   // src/world/panels/: the interface's glass panels, over the scene and under the small icons
// The small things (the interface's icon boxes and the hour ring's sculptures, src/world/small/): after the world's, so they are drawn over it.
registerSmallParts(registerPart);
// THE OPENING'S BLUE (src/world/stage/opening.ts; D578): the LAST part registered, so it is the last draw of the pass `behind` and the glass pass draws over it.
registerPart(OPENING_LAID.part, createOpeningBlueDrawer);
