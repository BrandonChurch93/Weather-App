// Where the mirrored things stand, read from the frame the stage hands the world (the seam): no depth of the
// config. The sea's mirror read moves a thing's image by how far behind the water point the thing stands.
export const STAND = {
  plateParts: ['platforms', 'dome-plates'], // the parts whose objects are plates lying at the water
  bodyPart: 'glass', // the part of the large sculpture
  noneM: 1e-3, // with no plate and no sculpture every mirrored thing is far: both depths at the eye
};

/**
 * How far a thing is here as glass, 0 to 1: whole at rest; in a move its fade times its glass (the stage's `opacity`
 * alone stays 1 while a thing forms, unforms or clouds over, so what the sea holds of it goes by its glass).
 */
export const glassHere = (o: { arrival?: { opacity: number; glass: number } }): number => (o.arrival ? o.arrival.opacity * o.arrival.glass : 1);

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
  const plates = ahead((p) => STAND.plateParts.includes(p)), bodies = ahead((p) => p === STAND.bodyPart);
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
