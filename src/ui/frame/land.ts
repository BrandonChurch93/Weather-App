// The chips follow the land (fault 128; the lead's order of Dec 6, 2026, 1:32 PM MT). The Map's land is read from
// files and draws nothing until they have come. Until then the frame holds a sea, and a chip, a dot or a pointer on it
// names a point of land that is not there. So while the land is not whole none of the three is drawn (SCREENS R36,
// `loading`: a slot with no old value is empty; no spinner, no grey box), and when it is whole they come by the
// type's own fade: 1 beat, as a number that lands late (kit/PROGRESS.md O20; late.ts). The headline, the stamp and
// the layer row are type on the sky and stay.
//
// The land says how much of it has come at `info().world.parts['map-slab'].share`, 0 to 1 (0 or 1 only in capture):
// 0 in a frame that has the slab and no body, between while the land comes, 1 when it stands. That readout is the
// land's builder's (src/world/land/index.ts). A land that hands no `share` (its file before that head) is read by
// `asked`, `read` and `failed`: nothing until read, whole from then. Only a part in the frame drawn is read: the land
// may be asked for ahead on another screen, and nothing waits for it there. Pure: no DOM, no clock.

/** The land's part in the world's readout (`info().world.parts`). */
export const LAND_PART = 'map-slab';

/** The beats the chips take to come once the land is whole: the type's own fade (O20: a late number crosses in 1 beat). */
export const LAND_FADE_BEATS = 1;

const isRecord = (value: unknown): value is Record<string, unknown> => typeof value === 'object' && value !== null;
/** A read that failed will not come: what waits on it goes on without it. */
const failed = (part: Record<string, unknown>): boolean => (typeof part.failed === 'string' ? part.failed !== '' : part.failed === true);

/** How much of one part of the world has come, 0 to 1, by its readout; 1 where it asks for nothing or says nothing. */
export function partShare(part: unknown): number {
  if (!isRecord(part)) return 1;
  if (failed(part)) return 1;
  if (typeof part.share === 'number' && Number.isFinite(part.share)) return Math.min(1, Math.max(0, part.share));
  // No share in the readout (the land before its builder's head): nothing until its file is read, whole from then.
  if (part.asked === true) return part.read === true ? 1 : 0;
  return 1;
}

/**
 * Whether one part of the world can draw in the next frame: it stands (`share` at 1), or what it asked for is in
 * (`read`, the world's `settled()`; or `firstRead`, the land's small first body, which stands until the country's own
 * is read), or will not come (`failed`), or it asked for nothing.
 */
export function partCanDraw(part: unknown): boolean {
  if (!isRecord(part)) return true;
  if (failed(part)) return true;
  if (part.asked !== true) return true;
  if (part.read === true || part.firstRead === true) return true;
  return typeof part.share === 'number' && part.share >= 1;
}

/** The parts of the world's readout that were in the frame drawn last (`info().world.last.builtParts`), by name. */
function partsInFrame(info: unknown): Record<string, unknown> {
  const world = isRecord(info) ? info.world : null;
  const parts = isRecord(world) ? world.parts : null;
  const last = isRecord(world) ? world.last : null;
  const names = isRecord(last) && Array.isArray(last.builtParts) ? last.builtParts : [];
  const out: Record<string, unknown> = {};
  if (isRecord(parts)) for (const name of names) if (typeof name === 'string' && name in parts) out[name] = parts[name];
  return out;
}

/**
 * How much of the land has come on the frame drawn last, 0 to 1 (`info()` of the runtime); 1 where the land is not in
 * that frame. `openingOnMap`: the frame is the opening's and the page stands on the Map. The opening leaves the land
 * out of its first frames (the icon's blue and the cloud, src/motion/opening.ts): there the land is not there yet, 0,
 * so nothing that stands on it is drawn over the blue.
 */
export function landShare(info: unknown, openingOnMap = false): number {
  const parts = partsInFrame(info);
  if (LAND_PART in parts) return partShare(parts[LAND_PART]);
  return openingOnMap ? 0 : 1;
}

/**
 * The parts in the frame drawn last that asked for a file and cannot draw yet, by name. A page that holds draws
 * nothing, so it cannot wait for a share that moves only in frames drawn: it waits for the file.
 */
export function partsLacking(info: unknown): string[] {
  return Object.entries(partsInFrame(info)).filter(([, part]) => !partCanDraw(part)).map(([name]) => name).sort();
}

/** Whether every one of these parts can draw now, by the world's readout, in the frame drawn last or not. */
export function partsCanDraw(info: unknown, names: readonly string[]): boolean {
  const world = isRecord(info) ? info.world : null;
  const parts = isRecord(world) ? world.parts : null;
  return names.every((name) => !isRecord(parts) || partCanDraw(parts[name]));
}

/** Whether the scene in view is in hand: no part in the frame drawn last is lacking. */
export function sceneInHand(info: unknown): boolean {
  return partsLacking(info).length === 0;
}

/**
 * Whether the land in the frame drawn last shows its small first body (`first` in the land's readout,
 * src/world/land/index.ts): the country's own is still to be built, a few slices a frame. False where the land is
 * not in that frame, or its read failed. Under `?land=3d` (src/app/main.tsx, R37) the 3D picture does not come in
 * sight on the Map while it does, so the first body is never what is seen and the country's own never comes after.
 */
export function landFirstInFrame(info: unknown): boolean {
  const land = partsInFrame(info)[LAND_PART];
  return isRecord(land) && land.first === true && !failed(land);
}

/** Whether a part of a screen stands on the land: the Map's chips (each with its dot), a chip that leaves, and the storm pointers. */
export function standsOnLand(route: string, part: { name: string; group?: string }): boolean {
  if (route !== 'map') return false;
  return part.group === 'chips' || part.name.startsWith('chip:') || part.name.startsWith('own:chip-leaving:') || part.name.startsWith('own:storm-pointer:');
}

/**
 * The parts of a screen as the page draws them with the land at `land` (0 to 1): each with how much of it is drawn
 * by the land, 1 for a part that does not stand on it. At 0 what stands on the land is left out whole: it is not on
 * the page, so it takes no press, no focus and no word read aloud.
 */
export function partsOnLand<Part extends { name: string; group?: string }>(route: string, parts: readonly Part[], land: number): { part: Part; byLand: number }[] {
  const out: { part: Part; byLand: number }[] = [];
  for (const part of parts) {
    if (land >= 1 || !standsOnLand(route, part)) out.push({ part, byLand: 1 });
    else if (land > 0) out.push({ part, byLand: land });
  }
  return out;
}

/** The keeper of the chips' coming on one page: how much of them is drawn at each frame shown. */
export interface LandFade {
  /**
   * `share`: the land's share on the frame drawn; `beats`: the page's motion time at that frame, in beats.
   * 0 while the land is not whole (nothing that stands on it is drawn); from the frame it is whole, 0 to 1 over
   * `fadeBeats`; 1 where it was whole when the page first read it (nothing to come).
   */
  read(share: number, beats: number): number;
}

export function createLandFade(fadeBeats: number = LAND_FADE_BEATS): LandFade {
  let waited = false;
  let cameAt: number | null = null;
  return {
    read(share, beats) {
      if (share < 1) {
        waited = true;
        cameAt = null;
        return 0;
      }
      if (!waited) return 1;
      if (cameAt === null) cameAt = beats;
      const strength = fadeBeats > 0 ? Math.min(1, Math.max(0, (beats - cameAt) / fadeBeats)) : 1;
      if (strength >= 1) {
        waited = false;
        cameAt = null;
      }
      return strength;
    },
  };
}

/** In capture a frame is its address and its time alone: no fade, whole or not there. */
export function landStrengthStill(share: number): number {
  return share >= 1 ? 1 : 0;
}
