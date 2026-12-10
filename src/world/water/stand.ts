// Where the mirrored things stand, read from the frame the stage hands the world (the seam): no depth of the
// config. The sea's mirror read moves a thing's image by how far behind the water point the thing stands.
export const STAND = {
  plateParts: ['platforms', 'dome-plates'], // the parts whose objects are plates lying at the water
  bodyPart: 'glass', // the part of the large sculpture
  bodyId: 'now.sculpture', // and its name, whatever its part (the moons, the suns, the star: src/scenes/plates.ts, SCULPTURE_ID)
  // LAB N3: the bodies that give light, by the ends of their parts' names. Their image is drawn in the close sea from the horizon (the approved Clear
  // Night, Full Moon, Partly Cloudy Night, Northern Lights, Stars, Sunny, Hot, Smoke, Haze); a cloud's, a wind's and the crystal's is not (no approved
  // close view shows one).
  lit: /-(crescent|sphere)$/,
  noneM: 1e-3, // with no plate and no sculpture every mirrored thing is far: both depths at the eye
  fallBeats: 1.25, // the beats a stopped fall is held, and a begun one is young: the stage's FALL_HELD_BEATS (src/scenes/settings.ts; tests/water-kind-cross.test.ts holds the two equal)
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

export interface StoodObject { id?: string; part: string; at: { position: readonly [number, number, number]; scale?: readonly [number, number, number] }; box?: readonly [number, number, number] }

const isBody = (o: StoodObject): boolean => o.part === STAND.bodyPart || o.id === STAND.bodyId;

/** A lit body's lowest point as the water mirrors it: x, y (under the water) and z in m. Null with none (see STAND.lit). */
export function bodyFootMirrored(objects: readonly StoodObject[]): [number, number, number] | null {
  const body = objects.find((o) => o.id === STAND.bodyId && STAND.lit.test(o.part));
  return body ? [body.at.position[0], ((body.box?.[1] ?? 0) * (body.at.scale?.[1] ?? 1)) / 2 - body.at.position[1], body.at.position[2]] : null;
}

/**
 * The depth, along the level line of the view, of the nearest plate's middle and of the sculpture, in m.
 * `eye` is the camera's place on the water plane (x, z) and `axis` the level direction it looks along (x, z).
 * With no plate the first is the sculpture's; with no sculpture the second is the farthest plate's.
 */
export function standDepths(objects: readonly StoodObject[], eye: readonly [number, number], axis: readonly [number, number]): { nearM: number; farM: number } {
  const len = Math.hypot(axis[0], axis[1]) || 1;
  const depth = (o: StoodObject) => ((o.at.position[0] - eye[0]) * axis[0] + (o.at.position[2] - eye[1]) * axis[1]) / len;
  const ahead = (is: (o: StoodObject) => boolean) => objects.filter(is).map(depth).filter((v) => v > STAND.noneM);
  const plates = ahead((o) => STAND.plateParts.includes(o.part)), bodies = ahead(isBody);
  if (plates.length === 0 && bodies.length === 0) return { nearM: STAND.noneM, farM: STAND.noneM };
  const farM = bodies.length > 0 ? Math.min(...bodies) : Math.max(...plates);
  const nearM = plates.length > 0 ? Math.min(...plates) : farM;
  return { nearM: Math.min(nearM, farM), farM: Math.max(nearM, farM) };
}

/** The plates as discs on the water: x, z and radius in m of each, `most` of them, the unused ones of radius 0. */
export function plateDiscs(objects: readonly StoodObject[], most: number): [number, number, number, number][] {
  const discs = objects.filter((o) => STAND.plateParts.includes(o.part)).slice(0, most).map((o): [number, number, number, number] => [o.at.position[0], o.at.position[2], (o.box?.[0] ?? 0) / 2, 0]);
  while (discs.length < most) discs.push([0, 0, 0, 0]);
  return discs;
}
