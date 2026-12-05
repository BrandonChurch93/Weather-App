// What in the world's shared parts is built at a plainer level than the kit's method names, by name, and what is not
// built. Neither list is the count of stand-ins: a stand-in is a plain unlit placeholder, or a code path standing for
// a seam not made, and those are the rows of parts/PARTS.json in the state `stand-in` (the lead's D235, item 1).
// What stands here is drawn, lit and in the picture; it is the method at a plainer level. Given by `info()` as
// `plainLevel` and `notBuilt`.

export const PLAIN_LEVEL = [
  'wall of the glass: one path through a wall of GLASS.wallM weighted by a named share (GLASS.wallShare), not every bounce inside the wall; its bright lines, the lens of the wall and the sheen over a face are closed forms on the wall\'s place with named numbers, not what a traced wall gives',
  'sky: the air is the closed form of one even layer (Rayleigh, haze, ozone, one second scattering), not the tables of Hillaire 2020; the sky\'s cloud is one flat layer met by the ray, not the 24-step march; cloud cover, the band\'s bearing and the deck\'s distances are named starting numbers fitted to Desktop 01, not yet the data\'s',
  'bow colours: six blended colours (the named fallback), not the baked strip of METHOD part 8',
  'bow strength: constant with shimmer, not rain met along the ray times sunlight',
  'crowns: one 16-segment band; no thrown beads, no jet',
  'noise: the shared tiling texture (./noise.ts) is value and cell noise, not the Perlin-Worley recipe; the large cloud\'s vapour reads its own Perlin-Worley texture (../vapour/noise.ts)',
];

export const NOT_BUILT = [
  'the moon in the sky (its place and phase are worked out; nothing draws it)', 'stars', 'the skies of the other weather kinds',
  'light thrown on the water (caustic)', 'far softening (camera.farSoftPx)',
  'beads that run on the glass, seed bubbles',
];
