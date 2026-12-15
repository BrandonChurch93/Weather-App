// Where the mirrored things stand, read from the frame the stage hands the world (the seam): no depth of the
// config. The sea's mirror read moves a thing's image by how far behind the water point the thing stands.
export const STAND = {
  plateParts: ['platforms', 'dome-plates'], // the parts whose objects are plates lying at the water
  bodyPart: 'glass', // the part of the large sculpture
  // Tonight has neither plate nor sculpture: its hour sculptures stand over the water as the bodies (a foreign line of the small things' builder, the lead's order of Dec 11, 2026, 1:13 PM MT; before it both depths lay at the eye there and the sea put out all of the mirror, so no hour had an image in the water).
  hourPart: 'hour-sculptures',
  handKey: 'ring', // the number each travelling hour bears between Now's ring and its place on Tonight: the stage's word (src/motion/travellers.ts, shareKey), 1 on the ring and 0 at its place
  // The detail pages (Wind, Humidity, Pressure, Sun, Moon) have neither plate nor the large sculpture: their own sculptures stand over
  // the water as the bodies (the water's own, Dec 12, 2026; before it both depths lay at the eye there and the sea put out every image
  // past half a metre: the ring, the drop, the arch and the Moon had no image in the water at all, where approved Desktop 04 to 08 show one).
  // Week's pillars are of the same kind (approved Desktop 03 shows each pillar's image under it): no plate, no large sculpture.
  detailParts: ['instrument-ring', 'drop', 'arch', 'arch-sun', 'moon-ball', 'pillars'] as readonly string[],
  // Between Week and Now the pillars sink into the sea and rise out of it while the plates lie whole in the frame (MEASURED by a staged
  // move, Dec 12, 2026: the plates enter the frame's list on one frame, the pillars sink over about 130): what the sea holds of a pillar
  // goes by how much of its box stands over the water, so no frame of that move steps.
  sinkParts: ['pillars'] as readonly string[],
  slabPart: 'storm-slab', // the storm's slab of glass (Storm and Warning): the sea shows under its near edge at the frame's foot
  slabCarry: ['carryGrow', 'carryX', 'carryZ', 'carryFromX', 'carryFromZ'] as readonly string[], // the five numbers the stage carries the slab by between the Map and Storm: the stage's GROUND_CARRY (src/world/stage/settings.ts; tests/water-slab-foot.test.ts holds the two equal)
  noneM: 1e-3, // with no plate and no sculpture every mirrored thing is far: both depths at the eye
  fallBeats: 1.875, // the beats a stopped fall is held, and a begun one is young: the stage's FALL_HELD_BEATS (src/scenes/settings.ts; tests/water-kind-cross.test.ts holds the two equal)
};

/**
 * How far a thing is here as glass, 0 to 1: whole at rest; in a move its fade times its glass (the stage's `opacity`
 * alone stays 1 while a thing forms, unforms or clouds over, so what the sea holds of it goes by its glass).
 */
export const glassHere = (o: { arrival?: { opacity: number; glass: number } }): number => (o.arrival ? o.arrival.opacity * o.arrival.glass : 1);

/**
 * How far the slush lies under a fall, 0 to 1, by the fall's own two words (the stage's, src/scenes/contract.ts):
 * whole under a fall that runs. Under one whose births have stopped it goes as the last flakes land, at nothing on
 * the frame the stage lets the held fall go (`fallBeats` after the stop); under one just begun it comes over the
 * same beats. So no frame of a move steps, and the Map's live stop and start of the fall are the same reading.
 */
export function slushLies(values: Readonly<Record<string, unknown>>): number {
  const stopped = values.bornStoppedBeats, begun = values.bornStartedBeats;
  return typeof stopped === 'number' ? Math.max(0, 1 - stopped / STAND.fallBeats) : typeof begun === 'number' ? Math.min(1, begun / STAND.fallBeats) : 1;
}

export interface StoodObject { part: string; at: { position: readonly [number, number, number] }; box?: readonly [number, number, number] }

/**
 * The depth, along the level line of the view, of the nearest plate's middle and of the sculpture, in m.
 * `eye` is the camera's place on the water plane (x, z) and `axis` the level direction it looks along (x, z).
 * With no plate the first is the sculpture's; with no sculpture the second is the farthest plate's.
 */
export function standDepths(objects: readonly StoodObject[], eye: readonly [number, number], axis: readonly [number, number]): { nearM: number; farM: number } {
  const len = Math.hypot(axis[0], axis[1]) || 1;
  const depth = (o: StoodObject) => ((o.at.position[0] - eye[0]) * axis[0] + (o.at.position[2] - eye[1]) * axis[1]) / len;
  const ahead = (part: (p: string) => boolean) => objects.filter((o) => part(o.part)).map(depth).filter((v) => v > STAND.noneM);
  const plates = ahead((p) => STAND.plateParts.includes(p)), bodies = ahead((p) => p === STAND.bodyPart || p === STAND.hourPart);
  // A detail page's sculpture gives the far depth alone: the near depth is the plates' (the near sea's calm and the plates' row go by it), and stays at the eye with no plate.
  const details = ahead((p) => STAND.detailParts.includes(p));
  if (plates.length === 0 && bodies.length === 0 && details.length > 0) return { nearM: STAND.noneM, farM: Math.min(...details) };
  if (plates.length === 0 && bodies.length === 0) return { nearM: STAND.noneM, farM: STAND.noneM };
  // In a move a part that sinks stands with the plates in the frame (Week and Now): the far depth never lies before it, so its image is not cut on the frame the plates come.
  const farM = Math.max(bodies.length > 0 ? Math.min(...bodies) : Math.max(...plates), ...ahead((p) => STAND.sinkParts.includes(p)));
  const nearM = plates.length > 0 ? Math.min(...plates) : farM;
  return { nearM: Math.min(nearM, farM), farM: Math.max(nearM, farM) };
}

/**
 * Tonight's hours as they come into or leave the mirror read's depths in a move (the lead's ruling D1899, Dec 14, 2026), as the large
 * sculpture does by the world's line of Dec 13, 2026 (D1042; src/world/pipeline.ts, leavingDepths). MEASURED on main a9d053c3, 320 wide, cloudy, Now into Tonight,
 * the hours stood in the list whole in the frame after the half and both depths went from the eye to the hours in that frame; 8,207 px
 * moved by 24 levels or more from frame 120 to 121, 3,550 with the hours held out of the read. `left` is how much of them is here by
 * the stage's own share (1 whole, 0 gone; the most of them); with none `going` is empty and `left` is 1.
 */
export function standGoing<T extends StoodObject & { arrival?: { way?: string; share?: number } }>(objects: readonly T[]): { going: T[]; left: number } {
  const going = objects.filter((o) => o.part === STAND.hourPart && (o.arrival?.way === 'unform' || o.arrival?.way === 'form'));
  const left = going.length > 0 ? Math.max(...going.map((o) => Math.min(1, Math.max(0, o.arrival!.way === 'unform' ? 1 - (o.arrival!.share ?? 0) : (o.arrival!.share ?? 1))))) : 1;
  return { going, left };
}

/**
 * Tonight's hours that travel by the stage's hand between Now's ring and their places (the stage's word of Dec 14, 2026: each
 * travelling hour bears the number STAND.handKey, 1 on Now's ring and 0 at its place on Tonight, by the traveller's own ease, both
 * ways, absent at rest). MEASURED on the stage's joint 107fa276, iPad: the six stood in the list whole in the first frame of the
 * move, at the ring's place, and the far depth went from 6.000 m to 4.723 m in that frame, and back in the last. They come into the
 * read by the hand's share, 1 less that number (the most of them), as the formed hours come by theirs (standGoing).
 */
export function standHand<T extends StoodObject & { values?: Readonly<Record<string, unknown>> }>(objects: readonly T[]): { going: T[]; left: number } {
  const ring = (o: T) => o.values?.[STAND.handKey];
  const going = objects.filter((o) => o.part === STAND.hourPart && typeof ring(o) === 'number');
  return { going, left: going.length > 0 ? Math.max(...going.map((o) => Math.min(1, Math.max(0, 1 - (ring(o) as number))))) : 1 };
}

/**
 * The plates as they come into the read and leave it in a move: by what is seen of them (opacity by the greater of vapour and glass,
 * the most of them), as the tight share reads them (standTight). MEASURED on the stage's joint 107fa276, Now into Tonight: the seven
 * plates left the list at a seen share of 0.02 and the near depth went 2.10 m in that frame on iPad, 1.68 m on the phone and 0.78 m
 * on Desktop, under hours whose images stood whole. A plate with no arrival is whole and is not named here.
 */
export function standFade<T extends StoodObject & { arrival?: { opacity: number; glass: number; vapour: number } }>(objects: readonly T[]): { going: T[]; left: number } {
  const going = objects.filter((o) => STAND.plateParts.includes(o.part) && o.arrival !== undefined);
  return { going, left: going.length > 0 ? Math.max(...going.map((o) => Math.min(1, Math.max(0, o.arrival!.opacity)) * Math.min(1, Math.max(0, Math.max(o.arrival!.vapour, o.arrival!.glass))))) : 1 };
}

/** How much of a thing stands over the water, 0 to 1: whole, but a part that sinks (`sinkParts`), which goes by its box: its top at the water is none of it. */
export function standsOver(o: StoodObject): number {
  const tall = o.box?.[1] ?? 0;
  return STAND.sinkParts.includes(o.part) && tall > 0 ? Math.min(1, Math.max(0, (o.at.position[1] + tall / 2) / tall)) : 1;
}

/** 1 where a detail page's sculpture stands in the frame (its tight image is quiet under the interface's rows, see settings, tightFoot), 0 elsewhere: Tonight's hours are as they were. */
export function standFoot(objects: readonly StoodObject[]): number {
  return objects.some((o) => STAND.detailParts.includes(o.part)) ? 1 : 0;
}

/** True where Week's pillars stand in the frame: their images are quiet behind the week's words by Week's own band (see settings, tightFoot.week). */
export function standWeek(objects: readonly StoodObject[]): boolean {
  return objects.some((o) => STAND.sinkParts.includes(o.part));
}

/**
 * The share of a standing thing's image that is its tight image, cut by the waves, and not the soft column: 1 on a frame whose standing
 * bodies are Tonight's hours alone (no plate, no sculpture: the approved Tonight pictures show each hour's image under it, broken by the
 * ripples), 0 on every other frame, where the sea is as it was to the bit. A foreign line of the small things' builder (Dec 11, 2026).
 *
 * IN A MOVE (the lead's ruling D1899, Dec 14, 2026; found by the stage's and the world's seats): it was a switch, 0 to 1 in the one frame
 * the last plate or sculpture left the frame's list, and the sea stepped. Now it arrives over frames: the most any hour or detail is seen
 * (its fade times the more of its vapour and its glass, as `plateShares` reads a plate), less by the most any plate or sculpture is still
 * seen, read the same way. By what is seen and not by glass alone: a thing standing as vapour is in the mirror too, and its image through
 * a part share stood as the column's coarse stairs (the water's eye, 320 wide, cloudy, frames 195 and 210 of Now into Tonight). At rest
 * every share is 1 and the result is the same 1 or 0 as before.
 */
export function standTight(objects: readonly (StoodObject & { arrival?: { opacity: number; glass: number; vapour: number } })[]): number {
  const unit = (x: number) => Math.min(1, Math.max(0, x));
  const seen = (o: { arrival?: { opacity: number; glass: number; vapour: number } }) => (o.arrival ? unit(o.arrival.opacity) * unit(Math.max(o.arrival.vapour, o.arrival.glass)) : 1);
  const here = Math.max(0, ...objects.filter((o) => o.part === STAND.hourPart || STAND.detailParts.includes(o.part)).map(seen));
  const over = Math.max(0, ...objects.filter((o) => o.part === STAND.bodyPart || STAND.plateParts.includes(o.part)).map(seen));
  const alone = here * (1 - over);
  return Math.max(alone, ...objects.filter((o) => STAND.sinkParts.includes(o.part)).map(standsOver));
}

/**
 * Week's quiet band where the week's words stand higher than the layout's own (see settings, tightFoot.week): the band
 * lifted, with its own depth, until its lower end (from where down the quiet is whole) is the top of the highest word
 * that stands on the lower half of the frame. Found on main d881decf by the type's builder (Dec 12, 2026, MEASURED with the type judge): on a phone on its
 * side (667x375 and 560x320, the interface's short form on the world's Desktop frame) the day names and temperatures
 * stand right under the pillars, over the layout's band, and the pillars' and icons' images lay under them as bright
 * blots ("MON" 1.92 to 1 at 667x375, "SUN" 2.37 at 560x320). `blocks` are the frame's text blocks (WorldShade of
 * src/core/frame.ts: CSS px from the frame's top left, and the share each stands at in a move, so the band rises with
 * the words and not at one frame); `heightCss` the frame's height in the same px. Only a word whose top
 * stands over the layout's whole band lifts it: where the words stand in or under the band (Desktop, iPad and iPhone at their own
 * sizes, whose bands were fitted to their words), and with no blocks, it is the layout's band to the bit. A first form on iPad
 * lifted its band from a word 0.001 over the band's lower end and changed 37,315 px of its Week by up to 5 of 255 (MEASURED).
 */
export function weekQuietBand(band: readonly number[], blocks: readonly { rect: { y: number; height: number }; share?: number }[] | null | undefined, heightCss: number): [number, number] {
  let lift = 0;
  if (blocks && heightCss > 0) for (const b of blocks) {
    if (b.rect.y + b.rect.height * 0.5 <= heightCss * 0.5) continue; // a word on the sky's half: the page's name and note
    const top = 1 - b.rect.y / heightCss;
    if (top > band[1]) lift = Math.max(lift, (top - band[0]) * Math.min(Math.max(b.share ?? 1, 0), 1));
  }
  return lift > 0 ? [band[0] + lift, band[1] + lift] : [band[0], band[1]];
}

/**
 * How far each plate is here as a body, 0 to 1, in the order of `plateDiscs`: whole at rest; in a move its fade times the more of its vapour
 * and its glass (the family's foreign line, Dec 12, 2026, the lead's order of Dec 11, 2026, 1:13 PM MT: the dark the sea holds close under a
 * plate was whole under a plate nearly gone, a dark disc on the sea that cut in one frame, MEASURED Places to Now by the value map's builder).
 */
export function plateShares(objects: readonly (StoodObject & { arrival?: { opacity: number; glass: number; vapour: number } })[], most: number): number[] {
  const unit = (x: number) => Math.min(1, Math.max(0, x));
  const shares = objects.filter((o) => STAND.plateParts.includes(o.part)).slice(0, most).map((o) => (o.arrival ? unit(o.arrival.opacity) * unit(Math.max(o.arrival.vapour, o.arrival.glass)) : 1));
  while (shares.length < most) shares.push(0);
  return shares;
}

/**
 * How far the storm's slab is here, 0 to 1 (see settings, slabFoot): 1 where it stands whole, its glass's share while it comes or goes
 * in a move, 0 on every frame without it, where the sea is as it was to the bit.
 */
export function standSlab(objects: readonly (StoodObject & { arrival?: { opacity: number; glass: number } })[]): number {
  return Math.max(0, ...objects.filter((o) => o.part === STAND.slabPart).map(glassHere));
}

/**
 * The slab's near edge on the water, for its image in the sea (see settings, slabFoot): the level normal of its near face (x, z; the face
 * of its box toward +z, turned with it about the upright), how far along that normal the face lies, m, and the height of its top over
 * the water, m. All 0 with no slab. Between the Map and Storm the stage carries the slab (`STAND.slabCarry`, the stage's GROUND_CARRY;
 * the land draws every point of it grown about one point and moved, heights grown about the sea's level: src/world/land/cross.ts), and
 * the edge and the top go with it, so the image lies under the edge drawn.
 */
export function slabEdge(objects: readonly (StoodObject & { at: { rotation?: readonly [number, number, number] }; values?: Readonly<Record<string, unknown>> })[]): [number, number, number, number] {
  const o = objects.find((one) => one.part === STAND.slabPart);
  if (!o || !o.box) return [0, 0, 0, 0];
  const turn = ((o.at.rotation?.[1] ?? 0) * Math.PI) / 180, nx = Math.sin(turn), nz = Math.cos(turn);
  const [grow, x, z, fromX, fromZ] = STAND.slabCarry.map((key) => { const n = o.values?.[key]; return typeof n === 'number' && Number.isFinite(n) ? n : null; });
  const carried = grow !== null && grow! > 0 && x !== null && z !== null && fromX !== null && fromZ !== null;
  const g = carried ? grow! : 1, shift = carried ? [x! - g * fromX!, z! - g * fromZ!] : [0, 0];
  return [nx, nz, g * (nx * o.at.position[0] + nz * o.at.position[2] + o.box[2] / 2) + nx * shift[0]! + nz * shift[1]!, g * (o.at.position[1] + o.box[1] / 2)];
}

/** The plates as discs on the water: x, z and radius in m of each, `most` of them, the unused ones of radius 0. */
export function plateDiscs(objects: readonly StoodObject[], most: number): [number, number, number, number][] {
  const discs = objects.filter((o) => STAND.plateParts.includes(o.part)).slice(0, most).map((o): [number, number, number, number] => [o.at.position[0], o.at.position[2], (o.box?.[0] ?? 0) / 2, 0]);
  while (discs.length < most) discs.push([0, 0, 0, 0]);
  return discs;
}
