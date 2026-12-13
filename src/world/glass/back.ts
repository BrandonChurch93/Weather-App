// The second glass cloud of Cloudy (MOTION 3.3; the row `cloudy-back-cloud`): the large cloud's own mesh, drawn a
// second time at the object's place and width through the glass's own dress (./dress.ts) as a body with dark slate
// masses by formula inside it (`milk`). It is lit by the one sun and the sky of light() like every other body: no
// lamp, no colour of its own; where light() is dark it is dark. It stands behind the sculpture, so the glass pass
// draws it before the cloud and the cloud's clear glass shows it (pipeline.ts, GLASS.behindShare).
import type { GlassDressOptions, GlassMesh } from './dress';

export const BACK = {
  // The slate masses inside the body: x, y, z from the body's middle and the soft radius, shares of the body's height.
  masses: [[0.1, -0.1, 0, 0.44], [-0.3, -0.22, 0, 0.26], [0.42, -0.2, 0, 0.26]] as const,
  // What a metre of a mass takes of the light, the noise's tile in metres and how deep it eats into a mass.
  perM: 16,
  tileM: 0.22,
  noise: 0.5,
  // The most a mass covers, its brightness, the sun's share on the side toward it, and the fill's shares of the
  // zenith's, the horizon's and the sea's light: a dark slate, well under the front cloud's vapour. `bright` 0.05 is
  // fit to the picture (Showcase Cloudy, the back cloud's slate: 53 77 97 where it is lit, 27 42 55 at its darkest,
  // sRGB): at 0.3 the darkest of ours stood at 90 115 136, at 0.1 at 59 81 102, at 0.05 between the picture's two
  // (MEASURED on Cloudy, Desktop, frame 240, Dec 6, 2026; the lead's order of 7:22 PM MT). The fill's hue stands: a
  // larger share of the zenith's made it less blue, not more.
  cover: 0.97,
  bright: 0.05,
  sun: 0.1,
  fill: [0.3, 5, 0] as const,
  // The bright lines' amount on the body, and what is left of the image behind it (1: none, the sky's soft light).
  rim: 1,
  blur: 1,
  // Its forming (row 562, Dec 13, 2026): the body leaves and comes by its own object's arrival, as the front cloud does. With none named it stood whole
  // until the one frame it left the list (MEASURED on main e078f60d, Now to This Week under Cloudy, frames 119 to 120). The gathered vapour is the slate's own
  // dark, not the small bodies' pale cover: with GLASS.smallArrival's numbers the body turned white as it clouded (seen at frame 60). cover: the
  // masses' own; sun: the masses' sun times their brightness; fill: the masses' fill times twice their brightness; spread 2: a soft front; grain: the
  // land's own lump (2 pi times 4 over 0.6 m, 41.9 a metre), eating 0.3 in from the outline, so the leaving mass is no flat disc of its own outline;
  // edgeFloor 1 beside it. By eye on iPad 1194x834, Now to This Week and back, frames 30 to 210: a first fit.
  arrival: { cover: 0.97, sun: 0.005, fill: [0.03, 0.5, 0], spread: 2, grain: [41.9, 0.3, 0.2, 0.3], edgeFloor: 1 },
} as const;

/** The cloud's own triangles as a mesh the dress takes (three points a face where the geometry names no index). */
export function backMesh(positions: ArrayLike<number>, normals: ArrayLike<number>, radius: ArrayLike<number>, index: ArrayLike<number> | null): GlassMesh {
  const count = positions.length / 3;
  return { positions: Float32Array.from(positions), normals: Float32Array.from(normals), indices: index ? Uint32Array.from(index) : Uint32Array.from({ length: count }, (_, i) => i), radius: Float32Array.from(radius) };
}

/** How the body is dressed, for a cloud `heightM` high whose middle stands `middleY` up in its own frame. */
export function backDress(heightM: number, middleY: number): GlassDressOptions {
  return {
    name: 'cloud-back', body: 'solid', grade: 'light', rim: BACK.rim, blur: BACK.blur, arrival: BACK.arrival,
    milk: { lobes: BACK.masses.map(([x, y, z, soft]) => [x * heightM, middleY + y * heightM, z * heightM, soft * heightM] as const), sigmaPerM: BACK.perM, tileM: BACK.tileM, noise: BACK.noise, bright: BACK.bright, cover: BACK.cover, sun: BACK.sun, fill: BACK.fill },
  };
}
