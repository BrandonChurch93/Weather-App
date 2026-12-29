// WHAT THE WORLD'S HEAVY NUMBERS ARE MADE FROM, apart from the pipeline that takes them (./pipeline.ts), so that what
// makes them ahead of it can ask by the very same rules without holding the pipeline's program: the worker of
// ./prebuild.ts works a layout's ask out by these itself when a page begins the fit and the rain's lists before the
// 3D program is in hand (./early.ts, `layoutNumbersAhead`). The pipeline reads every one of them from here, so the
// two can never ask by two rules. Nothing here draws, reads a clock, or holds a shader.
import * as THREE from 'three';
import { MOTION } from './shared/motion';
import { GLASS, CLOUD_LOBES } from './glass/settings';
import type { CloudFitInput, Lobe } from './glass/shape';
import { RAIN } from './weather/settings';
import { markTriangles } from './weather/flight';
import type { PickAsk, PickKeep } from './weather/picks';
import { CROWN } from './water/settings';
import { seaLight, SEA_COST } from './water/cost';
import type { Level, PipelineConfig, PipelineOptions } from './pipeline';

/** The rungs of the cloud's mesh a pipeline holds: a page keeps every rung its layout names from the start, a capture its level's one. */
export const cloudRungsHeld = (layout: PipelineOptions['layout'] & string, capture: boolean, level: Level): number[] => {
  const levelsHeld: readonly Level[] = capture ? [level] : ['high', 'medium', 'low'];
  const rungsAt = (at: Level): readonly [number, number, number] => (capture ? (at === 'low' ? [1, 1, 1] : [0, 0, 0]) : GLASS.meshBy[layout][at]);
  return [...new Set(levelsHeld.flatMap((at) => [...rungsAt(at)]))].sort((a, b) => a - b);
};
/**
 * What each list of the rain's slots a pipeline holds is made from but the fitted lobes (./weather/slots.ts,
 * `buildSlots`), for a layout: the pipeline's own counts, and what makes the lists ahead of it (./prebuild.ts).
 */
export function slotCountsHeld(config: PipelineConfig, layout: NonNullable<PipelineOptions['layout']>, capture: boolean, level: Level): number[] {
  const loopSec = MOTION.loopBars * MOTION.beatsPerBar * config.motion.liveBeatSeconds;
  const levelsHeld: readonly Level[] = capture ? [level] : ['high', 'medium', 'low'];
  return [...new Set(levelsHeld.map((at) => Math.round(RAIN.bornPerShownSecond * loopSec * Math.max(1, RAIN.layoutCount[layout] * RAIN.levelCount[at]))))];
}
/** The numbers of a list of slots but its count and lobes, as `buildSlots` takes them. */
export const SLOT_REST = { k: GLASS.smoothK, rain: { crownShare: RAIN.crownShare, areaM: RAIN.areaM, areaMidM: (RAIN as { areaMidM?: number[] }).areaMidM }, g: MOTION.g, S: RAIN.S, poolMmH: RAIN.rate.poolMmH };
/** The rain's mirror on the sea holds the heavier drops only; the crowns' lists the drops that raise a crown (CROWN_VERT's own test on `aSlot.w`). */
export const keepMirror = (): PickKeep => ({ sizeMm: RAIN.mirror.fromMm }), keepCrown = (): PickKeep => ({ w: Math.fround(Number(CROWN.fromMm.toFixed(3))) });
/** The rain's one mark and the crown's (a capture's and Desktop's; a live iPad or iPhone draws the crown as the rain's card scaled, ./water/cost.ts). */
export const rainCard = (): THREE.PlaneGeometry => new THREE.PlaneGeometry(1, 1), crownTube = (): THREE.CylinderGeometry => new THREE.CylinderGeometry(1, 1, 1, 16, 2, true);
/**
 * The runs a pipeline cuts its lists of slots into at its making (./weather/picks.ts), for a layout: the strokes',
 * the mirror's strokes' and the crowns' of each count in use among the levels held, as `inst` below asks for them.
 * What makes them ahead of it (./prebuild.ts) asks by this; an asking the pipeline does not make is never taken.
 */
export function flightPickAsks(config: PipelineConfig, layout: NonNullable<PipelineOptions['layout']>, capture: boolean, level: Level): PickAsk[] {
  const loopSec = MOTION.loopBars * MOTION.beatsPerBar * config.motion.liveBeatSeconds;
  const levelsHeld: readonly Level[] = capture ? [level] : ['high', 'medium', 'low'];
  const born = (k: number): number => Math.round(RAIN.bornPerShownSecond * loopSec * k);
  const listOf = new Map(levelsHeld.map((at) => { const k = RAIN.layoutCount[layout] * RAIN.levelCount[at]; return [born(k), born(Math.max(1, k))]; }));
  const cards = seaLight(layout, capture), card = markTriangles(rainCard()), crown = cards ? card : markTriangles(crownTube());
  return [...listOf].flatMap(([inUse, count]): PickAsk[] => [
    { inUse, count, keep: null, parts: RAIN.flight.parts, triangles: card },
    { inUse, count, keep: keepMirror(), parts: RAIN.flight.parts, triangles: card },
    { inUse, count, keep: keepCrown(), parts: cards ? SEA_COST.crownRuns : RAIN.flight.parts, triangles: crown },
  ]);
}
/**
 * What the large cloud's fit is made from (./glass/shape.ts, `fitCloud`), for a layout: the pipeline's own ask, and
 * the ask of whoever makes the fit ahead of it (./prebuild.ts). `heightM`: the height the fit starts from (`fitStartHeightM` on a page).
 */
export function cloudFitInput(config: PipelineConfig, layout: NonNullable<PipelineOptions['layout']>, capture: boolean, level: Level, heightM?: number): CloudFitInput {
  const camCfg = config.camera.now[layout], seen = camCfg.box;
  const W = config.world.sculptureWidthM, LOW = config.world.sculptureLowM;
  return {
    lobes: CLOUD_LOBES as Lobe[], smoothK: GLASS.smoothK, widthM: W, lowM: LOW, heightM: heightM ?? ((seen.y1 - seen.y0) / (seen.x1 - seen.x0)) * W,
    details: cloudRungsHeld(layout, capture, level).map((rung) => Math.round(GLASS.meshDetail * GLASS.meshRungs[rung])),
    boxTop: seen.y0, boxLow: seen.y1, horizonY: camCfg.horizonY, camHeightM: camCfg.heightM, distanceM: camCfg.distanceM, focalPx: config.camera.focalPx[layout],
    passes: GLASS.fitPasses, toleranceM: GLASS.fitToleranceM,
  };
}

/**
 * The height the large cloud's fit to the seen box starts from, metres: a named share of the sculpture's width
 * (GLASS.fitStartShare), the same for every frame. It is never read off a frame, so no frame's picture depends on
 * which sculpture was drawn before it.
 */
export function fitStartHeightM(config: { world: { sculptureWidthM: number } }): number {
  return config.world.sculptureWidthM * GLASS.fitStartShare;
}

/** What the fit and the rain's lists of a page's pipeline are asked by, for a layout (./prebuild.ts): a page holds every level's, so its level changes nothing here. */
export function layoutAsk(config: PipelineConfig, layout: NonNullable<PipelineOptions['layout']>, level: Level): { fit: CloudFitInput; slots: { counts: number[]; picks: PickAsk[] } & typeof SLOT_REST } {
  return {
    fit: cloudFitInput(config, layout, false, level, fitStartHeightM(config)),
    slots: { counts: slotCountsHeld(config, layout, false, level), ...SLOT_REST, picks: flightPickAsks(config, layout, false, level) },
  };
}
