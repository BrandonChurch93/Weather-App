// The vapour's built parts, registered with the world (src/world/index.ts, the one line the lead granted Dec 6, 2026).
// Each is a body of vapour free of glass, drawn by the vapour's own drawer (./body.ts) inside the box its object is
// handed with: the mist round the crescent (`clear-night-mist`, kit/spec/MOTION.md 3.21), the fog's bank (`fog-bank`,
// 3.12), the haze off the hot sea (`hot-haze`, 3.17), the smoke off the cold one (`cold-sea-smoke`, 3.18). No lamp, no tint.
import { Euler, Matrix4, Quaternion, Vector3 } from 'three';
import type { WorldFrame, WorldObject } from '../../core/frame';
import type { PartContext, PartDrawer, PartFactory, PartPass } from '../index';
import { BODY_PASSES, createVapourBody, type BodyGiven, type BodyLobe, type BodyShape, type VapourBody } from './body';
import { handedOn, jarredOn } from './index';
import { JARRED, VAPOUR } from './settings';
import { createShimmerDrawer, shimmerStands } from './shimmer';
import { BANDS, LAYERS, SPILL, SPRAY, VEIL, WISPS, createBandsSheetDrawer, createLayersSheetDrawer, createSpillSheetDrawer, createSpraySheetDrawer, createPlumeSheetDrawer, createVeilSheetDrawer, createWindySheetDrawer, createWispSheetDrawer, createWispsSheetDrawer } from './sheet';

const RAD = Math.PI / 180;

/** The object's own frame to the stage's: its box's middle and its turn. Its scale is in its box (bodyShapeOf). */
export function bodyModel(object: WorldObject, into = new Matrix4()): Matrix4 {
  const [rx, ry, rz] = object.at.rotation;
  return into.compose(new Vector3(...object.at.position), new Quaternion().setFromEuler(new Euler(rx * RAD, ry * RAD, rz * RAD, 'XYZ')), new Vector3(1, 1, 1));
}

/**
 * A body's shape inside the box its object is handed with: the row's masses are shares of that box (x, y and z of its
 * half width, half height and half depth from its middle; the radius of its height), so the body follows whatever box
 * the stage gives and holds no size of its own.
 */
export function bodyShapeOf(object: WorldObject, masses: readonly BodyLobe[]): BodyShape {
  const w = object.box[0] * object.at.scale[0], h = object.box[1] * object.at.scale[1], d = object.box[2] * object.at.scale[2];
  return { widthM: w, heightM: h, lobes: masses.map(([x, y, z, r]) => [x * w / 2, y * h / 2, z * d / 2, r * h] as const) };
}

/** The whole lengths of its read a body travels a loop: the row's own at 3 mph, times the wind over 3, whole, from 1 to 3 times. A row with none: none. */
export function travelOf(travel: number | undefined, windMph: unknown): number {
  return (travel ?? 0) * Math.min(3, Math.round((windMph as number) / 3) || 1);
}

/**
 * THE KEPT SHARE (lab, the lead's D1664 item 1, Dec 14, 2026; D1525: never two bodies whole at once). In a move between Now and Places the
 * chosen place's jar holds Now's kept sculpture while that body thins, and the jar's own puff stood whole beside it (SEEN by the land on
 * iPhone Fog, the joint cell b77d447a, frames 128 and 136: two bodies in one jar). The one who stages the puff hands, among its object's
 * values, `kept`: the share of the kept body still standing in the puff's seat, 0 to 1. The puff is drawn at 1 less it, on the road its own
 * arrival goes (the march thins and its answer falls with the share squared, ../glass/vapour.ts, THE BODY LEAVES EVENLY), so it forms as the
 * kept body thins and the seat never holds two whole. No word, not a number, or 0: none, and the body is drawn as it was, to the bit.
 */
export function keptShareOf(object: Pick<WorldObject, 'values'>): number {
  const kept = object.values.kept;
  return typeof kept === 'number' && kept > 0 ? Math.min(kept, 1) : 0;
}
/**
 * THE RISE (lab, the lead's D1757, Dec 14, 2026: under Fog the jar read nearly empty from frame 214 to 229 of Now to Places and a pale puff
 * then came in over 9 frames; the jar may not read empty at any frame; the kept body's fall and the puff's rise overlap as ONE vapour that
 * starts at the kept body's slate and pales). The one who stages the puff hands `rise` among its object's values: 0 at the puff's first
 * frame to 1 at the last before rest, even in time, 0.033 a frame at most (the land's: from frame 200, where it was 223). Where the word
 * stands the puff is marched whole and is FORMED by the rise over `VAPOUR.kept.full`, held at 1, by `VAPOUR.kept.rise` (bodyFormedOf below; its size and its answer's
 * share, settings.ts, THE PUFF COMES IN WHOLE AND SWELLS), and no longer thinned by 1 less the kept share: the two overlap, the puff at the kept body's tone while that
 * body is whole. No word, or not a number: none, and the share goes by the kept share as before.
 */
export function riseOf(object: Pick<WorldObject, 'values'>): number | null {
  const rise = object.values.rise;
  return typeof rise === 'number' && rise === rise ? Math.min(1, Math.max(0, rise)) : null;
}
/** The tone a free body is drawn at by its object's kept share (settings.ts, THE KEPT BODY'S TONE): none where nothing is kept, or the body's row has no kept tone. */
export function bodyToneOf(object: Pick<WorldObject, 'values'>, keptTone: readonly [number, number, number] | undefined): BodyGiven['tone'] {
  const kept = keptShareOf(object), rise = riseOf(object);
  if (!keptTone || (rise === null && kept === 0)) return null;
  const [r, g, b] = keptTone;
  // No rise handed: held whole at the kept tone while the kept body is whole, and let go as it falls: slowly at first (`lift`, the power
  // on what has fallen), because the frame's own curve steepens the dark end and a straight line went most of the way to the eye in its
  // first frames.
  if (rise === null) return [r, g, b, 1 - (1 - kept) ** VAPOUR.kept.lift];
  // BY THE RISE ALONE (lab, the lead's D1757 item 2 and D1834, Dec 14, 2026): a body that rises starts at the kept tone and pales as it
  // rises, by `pale`, the power on the rise, whatever is kept: the kept body's cover may end long before the rise does (the lead's D1834:
  // by frame 214), and a tone that read the kept share turned the heap pale at that frame. Held whole at that tone till the kept body
  // fell, it stood slate on the slate sea behind an iPhone's jar and drew nothing (MEASURED by knock-out, iPhone Fog 1 PM, frame 216: 0 px).
  return [r, g, b, 1 - rise ** VAPOUR.kept.pale];
}
/** How far a free body has formed (settings.ts, THE PUFF COMES IN WHOLE AND SWELLS): the rise over `VAPOUR.kept.full`, held at 1, by `VAPOUR.kept.rise`; whole where no rise is handed. */
export function bodyFormedOf(object: Pick<WorldObject, 'values'>): number {
  const rise = riseOf(object);
  return rise === null ? 1 : Math.min(1, rise / VAPOUR.kept.full) ** VAPOUR.kept.rise;
}
/** What a free body's march is handed of its object's arrival: the arrival's own three, its vapour whole where a rise is handed (the forming is bodyFormedOf's), else less the kept share; none where there is none of the three. */
export function bodyArrivalOf(object: { values: WorldObject['values']; arrival?: { glass: number; vapour: number; opacity: number } | null }): BodyGiven['arrival'] {
  const a = object.arrival, kept = keptShareOf(object), rise = riseOf(object);
  if (!a && kept === 0 && rise === null) return null;
  return { glass: a ? a.glass : 1, vapour: (a ? a.vapour : 1) * (rise !== null ? 1 : 1 - kept), opacity: a ? a.opacity : 1 };
}

/**
 * How far a body has left with the view's tilt: none on a level view, all of it at the row's `gone` degrees (the
 * Map's own tilt) and over, a line between, so no frame of the move steps. A row with none: it never leaves.
 */
export function goneOf(gone: number | undefined, pitchDeg: number | undefined): number {
  return gone ? Math.min(Math.max((pitchDeg ?? 0) / gone, 0), 1) : 0;
}

/** A drawer of free bodies of one row: one body an object, each in its own box. */
export function createFreeBodyDrawer(context: PartContext, name: string): PartDrawer {
  const row = VAPOUR.bodies[name];
  if (!row?.masses) throw new Error(`vapour part: the row '${name}' names no masses`);
  const masses = row.masses;
  const bodies = new Map<string, { body: VapourBody; given: BodyGiven; key: string }>();
  const givenOf = (object: WorldObject): BodyGiven => { const shape = bodyShapeOf(object, masses); return { boxM: [shape.widthM, shape.heightM, object.box[2] * object.at.scale[2]], masses: shape.lobes }; };
  const model = new Matrix4();
  let last = { bodies: 0, triangles: 0, draws: 0 };
  // The door's own body, made behind the preloader with no object in hand and handed to the first object drawn.
  let spare: VapourBody | null = null;
  return {
    passes: BODY_PASSES,
    // THE DOOR BEHIND THE PRELOADER (../index.ts, `warmBuffers`): one thing a call of what a body's first draw would
    // make (./body.ts, `warm`): the renderer's two small targets, the march's program, the lay-up's. True: more.
    warmBuffers(_renderer, layout) {
      const body = bodies.size > 0 ? bodies.values().next().value!.body : (spare ??= createVapourBody(context, name));
      return body.warm(layout);
    },
    draw(pass: PartPass) {
      let triangles = 0, draws = 0;
      for (const object of pass.objects) {
        const key = [...object.box, ...object.at.scale].join(' ');
        let one = bodies.get(object.id);
        if (!one) { one = { body: spare ?? createVapourBody(context, name), given: givenOf(object), key }; spare = null; bodies.set(object.id, one); }
        else if (one.key !== key) { one.given = givenOf(object); one.key = key; }
        if (!(one.given.boxM[0] > 0) || !(one.given.boxM[1] > 0)) continue;
        one.given.arrival = bodyArrivalOf(object);
        one.given.tone = bodyToneOf(object, row.keptTone);
        one.given.formed = bodyFormedOf(object);
        // THE TRAVEL (MOTION 3.12: the layers' speeds are for 3 mph, times the wind over 3, held to 3 times): whole
        // lengths a loop, so the loop closes; never none, so a bank never only thins in place.
        one.given.travel = travelOf(row.travel, object.values.windMph);
        // THE TILT (D1515): a row with `gone` leaves as the camera tilts down to the Map. A pass with no camera of the frame's is level.
        // THE HAND (lab, the lead's D1767 item 3, Dec 14, 2026): and by what the sculpture it streams round is handed on by, the further of the
        // two: the Map takes that seat at one frame with the tilt part of the way.
        one.given.gone = Math.max(goneOf(row.gone, (pass.frame.camera as { pitchDeg?: number } | undefined)?.pitchDeg), row.gone ? Math.max(handedOn(pass.frame.objects), jarredOn(pass.frame.objects)) : 0); // and by the jars' share (./index.ts, jarredOn; lab, D1745 item 3)
        one.body.draw(pass, bodyModel(object, model), one.given);
        const info = one.body.info(); triangles += info.triangles; draws += info.draws;
      }
      last = { bodies: pass.objects.length, triangles, draws };
    },
    info: () => ({ part: name, ...last }),
    dispose() { for (const one of bodies.values()) one.body.dispose(); bodies.clear(); spare?.dispose(); spare = null; },
  };
}

/**
 * The rows with masses of their own, in the order their parts are registered, which is the order the pipeline draws them in.
 * THE JARS' BODIES COME LAST (Dec 14, 2026, 7:05 AM MT, order 278; SEEN on main, Places under Fog at 1 PM on iPhone, at rest: the
 * fog's bank goes across the jar's puff as a level grey band and cuts it in two; MEASURED by knock-out: the band goes with the
 * bank's part off). A free body is drawn with no test of depth (./body.ts), so of two in one pass the later is before the
 * earlier. A jar stands on the stage, before every body of the world behind it: its rows (`JARRED`) are registered after them.
 */
export function bodyRowsInOrder(): string[] {
  const rows = Object.keys(VAPOUR.bodies).filter((name) => VAPOUR.bodies[name].masses);
  return [...rows.filter((name) => !JARRED.includes(name)), ...rows.filter((name) => JARRED.includes(name))];
}

/** Gives the vapour's built parts their drawers. */
export function registerVapourParts(register: (name: string, factory: PartFactory, without?: (frame: WorldFrame) => boolean) => void): void {
  for (const name of bodyRowsInOrder()) register(name, (context) => createFreeBodyDrawer(context, name));
  // The pillars' wisp has no object of its own: it stands in the frame's pillars and draws wherever one is staged. Its word
  // is yes on every frame, so every page's warm list names it and its program is made at the page's door (the lead's order
  // of Dec 10, 2026, 2:36 AM MT): a move to This Week from a page with no pillar links nothing of it. Where no pillar
  // stands it draws nothing (./sheet.ts).
  register('pillar-wisp', createWispSheetDrawer, () => true);
  // The blizzard's plume: the sheet's text on the cards of its own row, in the box the stage hands.
  register('blizzard-plume', createPlumeSheetDrawer);
  // Windy's vapour: the sheet's text on a card a stream of the wind sculpture, read from the frame's own streams.
  register('windy-vapour', createWindySheetDrawer);
  // The hurricane's cloud bands: the sheet's text on cards along the glass arms, read from the frame's own spirals (Now and the Map): it has no
  // object of its own, so its word is yes where a spiral stands.
  register('hurricane-bands', createBandsSheetDrawer, (frame) => frame.objects.some((one) => one.part === BANDS.of));
  // The fog's veil before the glass: the sheet's text on two cards before the sculpture's lower third; no object of its own, so its word is yes where a fog bank stands.
  register('fog-veil', createVeilSheetDrawer, (frame) => frame.objects.some((one) => one.part === VEIL.of));
  // Hot's heat shimmer (MOTION 3.17): rings of bent light round the orb, the picture behind read at a bent place (./shimmer.ts); no object of its own, so its word is yes where an orb of Hot stands.
  register('hot-shimmer', createShimmerDrawer, shimmerStands);
  // The tornado's two wisps (MOTION 3.19): the sheet's text on two cards that go round the funnel; no object of its own, so its word is yes where a funnel stands.
  register('tornado-wisps', createWispsSheetDrawer, (frame) => frame.objects.some((one) => one.part === WISPS.of));
  // The drop's spill (MOTION 6.2, Supporting): the sheet's text on two cards off Humidity's drop, going right and down; no object of its own, so its word is yes where a drop stands.
  register('drop-spill', createSpillSheetDrawer, (frame) => frame.objects.some((one) => one.part === SPILL.of));
  // The fog's middle layers (MOTION 3.12, Leading): the sheet's text on two rows of cards behind the glass, each at its own depth and speed; no object of its own, so its word is yes where a fog bank stands.
  register('fog-layers', createLayersSheetDrawer, (frame) => frame.objects.some((one) => one.part === LAYERS.of));
  // The gust's spray on the hurricane's sea (MOTION 3.20, Events): the sheet's text on one low card a running gust, crossing the frame on the sea; no object of its own, so its word is yes where a spiral stands.
  register('hurricane-spray', createSpraySheetDrawer, (frame) => frame.objects.some((one) => one.part === SPRAY.of));
}
