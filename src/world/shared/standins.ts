// What in the world's shared parts is not yet the kit's method, by name, and what is not built.

export const STAND_INS = [
  'sky: analytic dusk gradient with noise streaks, not the air model of METHOD part 4',
  'sun position: the DATA.md section 5 figure moved by a straight line of world time, not Astronomy Engine',
  'bow colours: six blended colours (the named fallback), not the baked strip of METHOD part 8',
  'bow strength: constant with shimmer, not rain met along the ray times sunlight',
  'wind waves: 8 trains summed in the shader, not the 64-wave spectrum texture',
  'crowns: one 16-segment band; no thrown beads, no jet',
  'noise: value and cell noise, not the Perlin-Worley recipe',
];

export const NOT_BUILT = [
  'light thrown on the water (caustic)', 'bloom', 'far softening (camera.farSoftPx)',
  'beads that run on the glass, seed bubbles', 'mist veil under the cloud', 'half-size vapour on iPad and iPhone',
  'the platforms and the hour ring (not part of the test scene)',
];
