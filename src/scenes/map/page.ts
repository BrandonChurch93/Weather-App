// THE MAP'S LAND IS THE PAGE'S OWN ON A VISITOR'S PAGE (the lead's order of Dec 30, 2026, 1:07 AM MST: "One map only
// on phone Map, checked at phone, tablet and desktop sizes"). A visitor's Map is the page's own flat map
// (src/ui/lightMap/: its land, its towns, its layers and its hours), laid over the canvas at every level
// (src/app/main.tsx, `lightMap`, where `canvasGlass` is false on every visitor's page). Under it the canvas went on
// staging the Map's own 3D land, its glass cloud and its cells (./index.ts), so on the 3D picture a visitor saw two
// maps: SEEN Dec 30, 2026 on the round-34 pictures of a rented Tesla T4 (a phone's window, the Map: the glass land
// and its towns' lights round the flat map, the glass cloud over its north edge), and MEASURED the same night on a
// software-drawn browser at the phone's, the tablet's and the desktop's sizes (the 3D land stood out of the flat map
// at all three, most on the phone).
//
// WITH THE WORD (`page`, written once by a visitor's page where it starts, before any frame is staged) the Map's
// staging on a live page is the world's sky and sea alone, under the Map's own camera: the page's flat map is the one
// map. The land is then never asked for, read ahead or made (./land.ts, `ahead`; src/app/main.tsx, the land made
// behind the simple picture finds no slab one tap away). `?land=slab` in a visitor's address writes no word, so a
// check can compare the two. A capture and the film never write it, and a capture's frame never reads it: every frame
// of theirs is staged as it was.

/** The name the word is written under, on the page's global object. */
export const MAP_LAND_WORD = '__mapLandWord';

export type MapLandWord = 'page';

/**
 * The word a visitor's page writes: `page`, unless its address says `land=slab` (a check's word: the 3D land as before)
 * or `land=3d` (`visitorMapLand3d`, below).
 */
export function visitorMapLandWord(search: string): MapLandWord | null {
  return /[?&]land=(?:slab|3d)(?:&|#|$)/.test(search) ? null : 'page';
}

/**
 * THE MAP'S OWN 3D LAND, BEHIND A CHECK'S WORD (`?land=3d`; the lead's order of Dec 30, 2026, 2:12 AM MST: "build the
 * 3D land back behind a NEW flag ?land=3d: the relief, the glass Denver cloud, the Atlanta storm, all chips and the
 * headline, with exactly one map at every size and no flat slab under or over it"; the default is not turned to it
 * before the lead's word). With it no word is written, so the Map stages its own land, its glass cloud and its cells as
 * a capture does (./index.ts); and where the 3D picture is in sight the page lays no flat map of its own
 * (src/app/main.tsx, `mapIsPages`): the Map's screen (src/ui/screens/map.tsx: its title, its chips, its headline, its
 * time bar) stands over the world's land as the other screens stand over theirs. Where the 3D picture is not in sight
 * (the simple pictures, or before the picture comes) the flat map stays the one map, as without the word.
 */
export function visitorMapLand3d(search: string): boolean {
  return /[?&]land=3d(?:&|#|$)/.test(search);
}

/** Whether the Map's land is the page's own for a frame staged with this format: a live page that wrote the word. */
export function mapLandIsPage(format: { capture: boolean }): boolean {
  return !format.capture && (globalThis as Record<string, unknown>)[MAP_LAND_WORD] === 'page';
}
