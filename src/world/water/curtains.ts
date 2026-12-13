// The curtains' image on the sea (see WATER.curtainsImage): the sea gives the sky back and the curtains are the
// sky's own, so the image is two of the sea's numbers turned with the camera's nearness, in the one kind whose sky
// holds the curtains. Nothing of the curtains is copied and the sea's program is not touched.
import { WATER } from './settings';
import { SUNNY_SEA, seaFallOverTimes } from './sunny';
import { stormCloseSky } from './storm';

type Layout = keyof typeof WATER.skyLow;

/** The camera's nearness as the sea's program reads it (`close` in shaders.ts): 0 on every layout's own screen. */
export function closeOf(camX: number, camZ: number, standM: number): number {
  const near = 1 - Math.min(Math.hypot(camX, camZ) / Math.max(standM, 1e-4), 1);
  const t = Math.min(Math.max((near - WATER.closeNear[0]) / Math.max(WATER.closeNear[1] - WATER.closeNear[0], 1e-6), 0), 1);
  return t * t * (3 - 2 * t);
}

/**
 * The height the sky is read at with the camera close, the width of the fall toward the frame's foot, and the kind's
 * share of the night's dark band under the line (`WATER.farLift`): nothing under the curtains (under 0 there, so a
 * change of kind is out of it early; the pipeline holds it at 0), whole under every other kind; and how much higher
 * the sky given back is read (`skyLift`): the layout's own, the curtains' kind its own.
 */
export function curtainsRead(kind: string, layout: Layout, close: number): { skyLow: number; fallOver: number; farLift: number; skyLift: number } {
  const fall = WATER.steepFall[layout][1] * seaFallOverTimes(kind, layout); // the layout's own, wider for the kind whose near sea keeps the sky's blue (./sunny.ts)
  // `sunny`, with the camera close: the sky read higher and no fall (./sunny.ts, SUNNY_SEA.close); the layout's own at nearness 0, to the bit.
  if (kind === SUNNY_SEA.kind) return { skyLow: WATER.skyLow[layout] + (SUNNY_SEA.close.skyLow - WATER.skyLow[layout]) * close, fallOver: fall + (SUNNY_SEA.close.fallOver - fall) * close, farLift: 1, skyLift: WATER.skyLift[layout] };
  // A storm kind with a close sky of its own (./storm.ts, closeSky): the layout's own at nearness 0, to the bit.
  const high = stormCloseSky(kind);
  if (high != null) return { skyLow: WATER.skyLow[layout] + (high - WATER.skyLow[layout]) * close, fallOver: fall, farLift: 1, skyLift: WATER.skyLift[layout] };
  if (kind !== WATER.curtainsImage.kind) return { skyLow: WATER.skyLow[layout], fallOver: fall, farLift: 1, skyLift: WATER.skyLift[layout] };
  return { skyLow: WATER.curtainsImage.skyLow, fallOver: fall + (WATER.curtainsImage.fallOver - fall) * close, farLift: WATER.curtainsImage.farLift, skyLift: WATER.curtainsImage.skyLift[layout] };
}

/** The curtains' image read softly across the bearing (`WATER.curtainsImage.across`): the half width, in turns of the panorama; 0 under every other kind. */
export function curtainsAcross(kind: string): number {
  return kind === WATER.curtainsImage.kind ? WATER.curtainsImage.across.soft : 0;
}

/** The share of the night's level streaks on the sea's colour (see WATER.nightSwell); 0 under a kind not named. */
export function swellLow(kind: string): number {
  return WATER.nightSwell.share[kind] ?? 0;
}

/** The air of a frame as the motion hands it in a move (src/motion/stageMove.ts): the two kinds it is between, and how far. */
export interface AirBetween { kind: string; kindFrom?: string | null; kindTo?: string | null; kindShare?: number }

/**
 * The sea state's numbers by kind across a change of kind (the lead's fault and ruling of Dec 8, 2026, 1:03 AM MT:
 * they moved whole on the one frame the word changed hands). `of` is read for the two kinds the air is between and
 * crossed by the air's own share, over the whole bar (kit/spec/MOTION.md, "Kind to kind"). At rest, and in a move
 * with one kind at both ends, it is `of` of the frame's kind, to the bit.
 */
export function acrossKinds(air: AirBetween, of: (kind: string) => readonly number[]): number[] {
  const { kindFrom, kindTo, kindShare } = air;
  if (kindFrom == null || kindTo == null || kindFrom === kindTo || typeof kindShare !== 'number') return [...of(air.kind)];
  const to = of(kindTo);
  return of(kindFrom).map((from, i) => from + (to[i] - from) * kindShare);
}
