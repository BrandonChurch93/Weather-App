// The vapour's built parts, registered with the world (src/world/index.ts, the one line the lead granted Dec 6, 2026).
// Each is a body of vapour free of glass, drawn by the vapour's own drawer (./body.ts) inside the box its object is
// handed with: the mist round the crescent (`clear-night-mist`, kit/spec/MOTION.md 3.21), the fog's bank (`fog-bank`,
// 3.12), the haze off the hot sea (`hot-haze`, 3.17), the smoke off the cold one (`cold-sea-smoke`, 3.18). No lamp, no tint.
import { Euler, Matrix4, Quaternion, Vector3 } from 'three';
import type { WorldFrame, WorldObject } from '../../core/frame';
import type { PartContext, PartDrawer, PartFactory, PartPass } from '../index';
import { BODY_PASSES, createVapourBody, type BodyGiven, type BodyLobe, type BodyShape, type VapourBody } from './body';
import { VAPOUR } from './settings';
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
/** The tone a free body is drawn at by its object's kept share and its row's kept tone (settings.ts, THE KEPT BODY'S TONE): none where nothing is kept or the row names none. */
export function bodyToneOf(object: Pick<WorldObject, 'values'>, keptTone?: readonly [number, number, number] | null): BodyGiven['tone'] {
  const kept = keptShareOf(object);
  if (kept === 0 || !keptTone) return null;
  // By a power, so the steps are even to the eye from the kept tone up to the body's own (a straight mix went most of the way in its first frames);
  // and that power eased (`ease`), because the frame's own curve flattens a bright body: MEASURED at a straight share the body was near white by
  // a kept share of 0.3 (iPhone Fog, the brightest tenth of its box 215 of 255 with the kept share at 0.315, 240 at rest).
  const s = Math.min(1, kept / VAPOUR.kept.by) ** VAPOUR.kept.ease, [r, g, b] = keptTone;
  return [r ** s, g ** s, b ** s];
}
/**
 * The share a free body is drawn at over a kept body of the share `kept`, its own arrival's vapour being `own` (the lead's D1732 item 3,
 * Dec 14, 2026: body and puff together cover at every frame). Two blended bodies leave the ground showing by (1 - kept) times (1 - this
 * share): at 1 less the kept share that was a quarter at the half (MEASURED 0.68 covered at frame 165 of Now to Places, iPhone Fog). So
 * the free body LEADS: 1 less the kept share to the power `lead`, none while the kept body is whole (D1525: never two whole at once),
 * nearly whole before the kept one is half gone. Its own arrival comes back in as the kept share falls under `own`, so the frame after
 * the last kept one is no step.
 */
export function keptCoverOf(kept: number, own: number): number {
  const K = VAPOUR.kept;
  return (1 - kept ** K.lead) * (own + (1 - own) * Math.min(1, kept / K.own));
}
/** What a free body's march is handed of its object's arrival: the arrival's own three, its vapour by the kept share (keptCoverOf); none where there is neither. */
export function bodyArrivalOf(object: { values: WorldObject['values']; arrival?: { glass: number; vapour: number; opacity: number } | null }): BodyGiven['arrival'] {
  const a = object.arrival, kept = keptShareOf(object);
  if (!a && kept === 0) return null;
  const own = a ? a.vapour : 1;
  return { glass: a ? a.glass : 1, vapour: kept > 0 ? keptCoverOf(kept, own) : own, opacity: a ? a.opacity : 1 };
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
        // THE TRAVEL (MOTION 3.12: the layers' speeds are for 3 mph, times the wind over 3, held to 3 times): whole
        // lengths a loop, so the loop closes; never none, so a bank never only thins in place.
        one.given.travel = travelOf(row.travel, object.values.windMph);
        one.body.draw(pass, bodyModel(object, model), one.given);
        const info = one.body.info(); triangles += info.triangles; draws += info.draws;
      }
      last = { bodies: pass.objects.length, triangles, draws };
    },
    info: () => ({ part: name, ...last }),
    dispose() { for (const one of bodies.values()) one.body.dispose(); bodies.clear(); spare?.dispose(); spare = null; },
  };
}

/** Gives the vapour's built parts their drawers. */
export function registerVapourParts(register: (name: string, factory: PartFactory, without?: (frame: WorldFrame) => boolean) => void): void {
  for (const name of Object.keys(VAPOUR.bodies)) if (VAPOUR.bodies[name].masses) register(name, (context) => createFreeBodyDrawer(context, name));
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
