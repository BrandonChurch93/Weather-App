// The sea of `sunny` (the lead, Dec 7, 12:59 AM MT, on the look beside approved Showcase Sunny): the blue of the
// sea, by kind. The picture's near sea is a bright blue (40, 85, 121 at the near left, 28, 74, 111 at the near
// right, at 2816x1584) where ours fell to navy (18, 60, 93) in the close view and to near black (6, 13, 27) at the
// frame's foot on Desktop Now. Two numbers of this kind's own, set into the sea's own uniforms and no other's: the
// deep colour, times by channel, and the cosine the sky's share falls over toward the frame's foot, times. Every
// other kind reads the sea's own deep colour and fall.
type Vec3 = readonly [number, number, number];

export const SUNNY_SEA = {
  kind: 'sunny',
  // The sea's deep colour for this kind, times the sea's own (WATER.deep by the light's share) by channel: what the
  // frame's foot reads on Now, a deep blue and never near black.
  deepTimes: [1.5, 2.75, 3.15] as Vec3,
  // The sky's share on the sea falls toward the frame's foot over this many times the layout's own cosine
  // (WATER.steepFall), so the near sea keeps the sky's blue.
  fallOverTimes: 2.4,
} as const;

const OWN: Vec3 = [1, 1, 1];

/** The sea's deep colour by kind, times the sea's own by channel: 1, 1, 1 for every kind but `sunny`. */
export function seaDeepTimes(kind: string | null): Vec3 {
  return kind === SUNNY_SEA.kind ? SUNNY_SEA.deepTimes : OWN;
}

/** The cosine the sky's share falls over toward the frame's foot, by kind, times the layout's own: 1 for every kind but `sunny`. */
export function seaFallOverTimes(kind: string | null): number {
  return kind === SUNNY_SEA.kind ? SUNNY_SEA.fallOverTimes : 1;
}
