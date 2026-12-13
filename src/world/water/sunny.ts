// The sea of `sunny` (the lead, Dec 7, 12:59 AM MT, on the look beside approved Showcase Sunny): the blue of the
// sea, by kind. The picture's near sea is a bright blue (40, 85, 121 at the near left, 28, 74, 111 at the near
// right, at 2816x1584) where ours fell to navy (18, 60, 93) in the close view and to near black (6, 13, 27) at the
// frame's foot on Desktop Now. Two numbers of this kind's own, set into the sea's own uniforms and no other's: the
// deep colour, times by channel, and the cosine the sky's share falls over toward the frame's foot, times. Every
// other kind reads the sea's own deep colour and fall.
import { GUARD } from '../shared/glsl';
import { stream } from '../shared/seed';
import { isWarmKind } from './dusk';
import { f } from './num';
import { seaStorm } from './storm';

type Vec3 = readonly [number, number, number];

export const SUNNY_SEA = {
  kind: 'sunny',
  // The sea's deep colour for this kind, times the sea's own (WATER.deep by the light's share) by channel: what the
  // frame's foot reads on Now, a deep blue and never near black.
  deepTimes: [1.5, 2.75, 3.15] as Vec3,
  // The sky's share on the sea falls toward the frame's foot over this many times the layout's own cosine
  // (WATER.steepFall), so the near sea keeps the sky's blue.
  fallOverTimes: 2.4,
  // With the camera come close (the lead, Dec 9, 2026, 3:59 and 6:09 AM MT, on the close view beside approved
  // Showcase Sunny: "aim the sea at the road's sides at the picture's 92 and its deeper blue", by the camera's
  // nearness alone, so that Now does not pay for the close view). MEASURED at 2816x1584, the close view, frame 1,
  // the sea at the road's sides 10 to 39 rows under the line and at the frame's foot (r, g, b and luma of 255),
  // then the relief (the luma's 10th to 90th in 100) 10 to 39 and 40 to 139 rows under the line: the picture 50,
  // 99, 137 (92) and 21, 68, 106 (61), relief 37 and 77; before 132, 159, 179 (155) and 99, 131, 155 (126), relief
  // 5 and 14: a pale flat sheet, the low haze given back whole. The picture's sea is steep swells seen from just
  // over them: the faces turned to the eye show the deep blue, the faces turned away give back the sky well over
  // the haze. So, turned in by the nearness (`closeOf`, ./curtains.ts) and whole on the close view: `fallFrom`,
  // the share kept of the cosine the sky's share begins to fall from, and `fallOver`, the cosine it falls over (0
  // and wide: Fresnel's law alone, no fall); `skyLow`, the share of the mirrored ray's height the sky is read at
  // (the layout's 0.35 reads the haze); `swellGain` and `swellLonger`, the close swell's gain and length, times
  // (WATER.closeSwell). As set: 58, 101, 140 (95) and 19, 66, 106 (59), relief 22 and 51. Trials: the fall begun at
  // the line and narrow (0.007 to 0.03) with the deep colour raised met the levels as a flat slab with pale
  // streaks (relief 4 to 8); the swell's gain alone (12, the length as it was) 98 and 62, relief 13 and 59, a
  // denser ripple than the picture's; the footprint's softening at 0.4 of its own put fine sparks under the line.
  // NOT MET: the band under the line is fine level lines where the picture's swells run up to it, and the crests
  // are thin light lines where the picture's are soft shoulders. On a layout's own screen the nearness is 0 and
  // every number here is the old one, to the bit.
  close: { fallFrom: 0, fallOver: 5, skyLow: 2.5, swellGain: 12, swellLonger: 2 },
} as const;

// The sea of `rainbow` (the lead, Dec 8, 2026, 11:46 AM and 12:19 PM MT, on the look sample beside approved
// Desktop 01 and iPhone 01). MEASURED at 2816x1584, frame 240, the sea in the gaps of the plates' row: the picture
// 22, 37, 63 (level 35.2 of 255), ours 21, 24, 42 (25.3): dark and grey, where the frame's foot under the week row
// stood at the picture's own level (13.7 against 13.8). Two numbers of this kind's own, by layout, set into the
// sea's own uniforms and no other's. iPad takes none (the lead: two of its three measures went away from its
// picture).
export const RAINBOW_SEA = {
  kind: 'rainbow',
  // The sky's share on the sea falls toward the frame's foot over this many times the layout's own cosine, so the
  // near sea among the plates gives back the low sky's band.
  fallOverTimes: { desktop: 1.4, ipad: 1, iphone: 1.4 },
  // The deep colour's lift toward blue, by channel, as a share of the sea's own deep colour ADDED to it by the
  // sky's own share (`steep` in ./shaders.ts): whole where the sea gives the whole sky back, nothing at the
  // frame's foot, so the foot keeps the picture's level. The red is taken from (never to nothing: over -1).
  deepFarTimes: { desktop: [-0.35, 0.7, 1.0] as Vec3, ipad: [0.9, 2.2, 2.2] as Vec3, iphone: [-0.35, 0.7, 1.0] as Vec3 },
} as const;

// The sea of `dust` and of `smoke` (fault 285; the lead, Dec 8, 2026, 6:04, 7:10 and 7:59 PM MT, on the sky's sheet
// beside the approved showcases). MOTION 3.15 has muddy chop under dust and 3.14 dark water under smoke; ours stood
// the deep navy of every kind. MEASURED at 2816x1584, Now, frame 240, the near sea at the frame's left edge (r, g, b
// of 255): Showcase Dust 84, 54, 24 and ours 8, 14, 28; Showcase Smoke 63, 41, 28 and ours 8, 14, 28. `deepTimes`:
// the kind's deep colour, times the sea's own by channel (the blue falls a little: the navy's blue is over the
// pictures'). `fallOverTimes`: the sky's share falls toward the frame's foot over this many times the layout's own
// cosine. FITTED on the tree's own sky by three things together: the near left against the picture, no line of
// type standing lighter than on the tree, and ripples still seen. Trials, Desktop near left: at reach 1 the near
// sea is an even floor with no ripple (Dust's relief 0.7 of 255); Dust at 2.4 read 92, 70, 50 (grey-blue: the pale
// wall given back) and Smoke at 8 read 87, 69, 53 and put the day labels "SAT" and "WED" over their ink (the type
// judge: 0.145 and 0.149 against 0.141). Smoke's `deepFarTimes` takes the brown off again where the sea stands flat
// to the eye (the far sea and the middle hold the sea's own colour: the two sum to 1, 1, 1): with a brown far sea the
// readings' labels "Steady" and "In 7 h 30 min" stood lighter than on the tree (0.117 and 0.112 for 0.112 and 0.109).
// As set, Desktop near left: Dust 89, 62, 28 (relief 2.0), Smoke 63, 44, 27 (relief 1.3); no line of type differs
// from the tree's on three sizes.
export const DUST_SEA = { kind: 'dust', deepTimes: [12, 5, 0.8] as Vec3, fallOverTimes: 1.5 } as const;
export const SMOKE_SEA = { kind: 'smoke', deepTimes: [7, 3.2, 0.9] as Vec3, deepFarTimes: [-6, -2.2, 0.1] as Vec3, fallOverTimes: 1.5 } as const;

// THE FOOT OF THE FRAME, every kind that has no sea of its own above (KINDS's sweep of Dec 11, 2026, 4:13 PM MT, told to
// the water: on Desktop the foot of the frame under the week's words was ONE flat dark navy, 7 14 28 of 255 with no
// spread at all, in 18 of 25 kinds; the approved pictures' feet are lighter and carry waves). A FIRST FORM (the lead's
// order 278): the sky's share on the sea falls toward the foot over this many times the layout's own cosine, as
// Sunny's does, so the near sea keeps the sky's light and its waves to the foot. iPad and iPhone are not moved, and
// a storm's sea (./storm.ts) keeps its own.
export const FOOT_SEA = { fallOverTimes: { desktop: 2.4, ipad: 1, iphone: 1 } } as const;

type Layout = keyof typeof RAINBOW_SEA.fallOverTimes;

const OWN: Vec3 = [1, 1, 1];
const NONE: Vec3 = [0, 0, 0];

/** The sea's deep colour by kind, times the sea's own by channel: 1, 1, 1 for every kind but `sunny`, `dust` and `smoke`. */
export function seaDeepTimes(kind: string | null): Vec3 {
  return kind === SUNNY_SEA.kind ? SUNNY_SEA.deepTimes : kind === DUST_SEA.kind ? DUST_SEA.deepTimes : kind === SMOKE_SEA.kind ? SMOKE_SEA.deepTimes : OWN;
}

/** The cosine the sky's share falls over toward the frame's foot, by kind, times the layout's own: `sunny`, `dust`, `smoke` and, by layout, `rainbow` have their own; a storm's sea keeps the layout's own (1); every other kind FOOT_SEA's, by layout. */
export function seaFallOverTimes(kind: string | null, layout: Layout): number {
  return kind === SUNNY_SEA.kind ? SUNNY_SEA.fallOverTimes : kind === RAINBOW_SEA.kind ? RAINBOW_SEA.fallOverTimes[layout] : kind === DUST_SEA.kind ? DUST_SEA.fallOverTimes : kind === SMOKE_SEA.kind ? SMOKE_SEA.fallOverTimes : seaStorm(kind) > 0 ? 1 : FOOT_SEA.fallOverTimes[layout];
}

/**
 * The sea with the camera come close, by kind and the nearness (0 to 1): the share kept of the cosine the sky's
 * share begins to fall from, then the close swell's gain and length, times. 1, 1, 1 for every kind but `sunny`, and
 * for `sunny` on a layout's own screen.
 */
export function seaCloseTimes(kind: string | null, close: number): Vec3 {
  if (kind !== SUNNY_SEA.kind) return OWN;
  const to = SUNNY_SEA.close;
  return [1 + (to.fallFrom - 1) * close, 1 + (to.swellGain - 1) * close, 1 + (to.swellLonger - 1) * close];
}

/** The deep colour's lift by the sky's own share, by kind and layout, as a share of the sea's own by channel: 0, 0, 0 for every kind but `rainbow` and `smoke`. */
export function seaDeepFarTimes(kind: string | null, layout: Layout): Vec3 {
  return kind === RAINBOW_SEA.kind ? RAINBOW_SEA.deepFarTimes[layout] : kind === SMOKE_SEA.kind ? SMOKE_SEA.deepFarTimes : NONE;
}

/**
 * The kinds' own deep colours after dark (KINDS's still of Dec 11, 2026, 7:31 PM MT: under Dust at 10 PM the sea stood
 * bright tan under a black sky). The deep colour takes the light there is (./deepLight.ts) and the night's exposure
 * gives it back, so a kind's own colour (Dust's tan, Smoke's brown) stood at its day's level all night. `times` is
 * the six numbers of this file's two reads (the deep colour's three, the far lift's three); `share` is the storm
 * body's (./storm.ts, stormBodyShare): 1 by day, where the numbers pass as they are, to the bit; after dark the
 * deep colour's fall back toward the sea's own (1, 1, 1) and the far lift's toward nothing.
 */
export function seaDeepAfterDark(times: number[], share: number): number[] {
  return share >= 1 ? times : times.map((t, i) => (i < 3 ? 1 + (t - 1) * share : t * share));
}

/** The six numbers of a kind at dusk: a warm kind's (./dusk.ts) fall back toward the sea's own by the dusk's share; every other kind's pass as they are. */
export function seaOwnAtDusk(kind: string | null, times: number[], warmDusk: number): number[] {
  return isWarmKind(kind) ? seaDeepAfterDark(times, warmDusk) : times;
}

// THE ROAD BY KIND (the lead's order 278, Dec 11, 2026: missing parts first, each as a first form). Hot, Smoke and
// Haze stand a sun's ball as their sculpture too, and their approved pictures show its light on the sea (Showcase
// Hot a blazing road, Showcase Smoke a red one, Showcase Haze a dim warm one); the sea showed none. A first form:
// the same stamps under that kind's own ball. `ball`: the part whose box is the ball; `here`: the share of the
// light; `tint`: the light's colour, times, by channel. Sunny's row is 1 and 1, 1, 1: its frames are as they were.
// NOT MET: the pictures' roads run down to the frame's foot; this is the band on the line that sunny has.
// THE MOON'S ROAD (order 278, the same day): Showcase Full Moon, Clear Night and Partly Cloudy Night show the
// moon's silver light on the sea; the sea showed none. The same stamps under the moon's own part. `grey`: the share
// by which the light gives up its warmth (each channel to the brightest of the three) before the tint: 0 on the
// sun's rows (as they were, to the bit), 1 on the moon's. NOT MET: the pictures' roads are wide ripples of silver
// with the moon's own image in them; this is the stamps' band and discs.
// `here` is the share with the camera at its stand, `hereClose` with it come close (by the sea's own nearness).
// MEASURED on Desktop Now, frame 120, full_moon, the box of 820 by 130 px on the line under the moon (bandlevel.py):
// pixels with every channel at 250 or over: before 0; share 0.8: 6,618; share 0.25: 3,795: on the night's dark sea
// the band on the line is a burnt white slab, so at the stand the moon's share is a twentieth and less.
export interface Road { ball: string; here: number; hereClose: number; tint: Vec3; grey: number; bodyPow?: number }
export const SUN_ROADS: Readonly<Record<string, Road>> = {
  sunny: { ball: 'sunny-orb', here: 1, hereClose: 1, tint: [1, 1, 1], grey: 0 },
  hot: { ball: 'hot-orb', here: 1, hereClose: 1, tint: [1, 0.85, 0.6], grey: 0 },
  smoke: { ball: 'smoke-orb', here: 0.7, hereClose: 0.7, tint: [1, 0.3, 0.15], grey: 0, bodyPow: 3 },
  haze: { ball: 'haze-orb', here: 0.5, hereClose: 0.5, tint: [1, 0.8, 0.55], grey: 0, bodyPow: 3 },
  full_moon: { ball: 'full-moon-sphere', here: 0.05, hereClose: 0.012, tint: [0.78, 0.88, 1], grey: 1 },
  clear_night: { ball: 'clear-night-crescent', here: 0.04, hereClose: 0.016, tint: [0.78, 0.88, 1], grey: 1 },
  partly_cloudy_night: { ball: 'partly-cloudy-night-crescent', here: 0.03, hereClose: 0.012, tint: [0.78, 0.88, 1], grey: 1 },
  // The rest of the pictures that show a light on the sea under the sculpture (the same order, survey 5): the
  // shoulder sun's gold of Partly Cloudy and Showers, the crystal's white of Cold, the star's glint of Clear Night
  // Moon Down, the crescent's of Northern Lights. First forms, as the rows above.
  partly_cloudy: { ball: 'partly-cloudy-sun', here: 1, hereClose: 1, tint: [1, 0.8, 0.5], grey: 0 },
  showers: { ball: 'showers-sun', here: 1, hereClose: 1, tint: [1, 0.8, 0.5], grey: 0 },
  cold: { ball: 'cold-crystal', here: 0.05, hereClose: 0.25, tint: [0.9, 0.95, 1], grey: 1 },
  stars: { ball: 'stars-star', here: 0.02, hereClose: 0.08, tint: [0.78, 0.88, 1], grey: 1 },
  northern_lights: { ball: 'northern-lights-crescent', here: 0.02, hereClose: 0.08, tint: [0.78, 0.88, 1], grey: 1 },
};

/** The road's row of a kind; null where the kind lights none. */
export const sunRoad = (kind: string | null): Road | null => (kind !== null && Object.hasOwn(SUN_ROADS, kind) ? SUN_ROADS[kind] : null);

/**
 * The road's share by the sun's height: the lesser of the fire's share and the body's (the family's two, handed in).
 * A kind whose row names a power (Smoke, Haze) takes the body's share to it: the road's light stands far over white,
 * so a tenth of it still burns out, and the road must thin away while the body is still seen (fault row 514).
 */
export const roadShare = (kind: string | null, day: number, body: number): number => Math.min(day, Math.pow(Math.max(0, body), sunRoad(kind)?.bodyPow ?? 1));

// THE GLITTER under the sun's sculpture (the lead, Dec 7, 12:59 AM and 2:45 AM MT, way C). The sky's sun of this
// kind stands behind the eye (the stage's measure), so the one light the sea can show in frame is the sculpture's
// ball. It is taken as a light in the direction the eye sees it, and a face of the sea is lit where its slope
// sends the eye's ray into the ball's disc: one rule. The picture's sparks are that glint seen out of focus: round
// discs, large because they are near. So the sparks are STAMPS, as the rings and the crowns are: a named count of
// spots at hashed places that stay on the sea, in the ball's road; each lit by the long waves alone at its own
// place, so it lives as long as the long wave there shows the ball; each a round soft disc of added light, as
// large as it is near. One draw. No painted dab, no second picture of the body, no read of the mirror, and no
// line in the sea's own program.
export const SUNNY_GLITTER = {
  ball: 'sunny-orb', // the part of the frame whose box is the ball: a read alone, its place and its width
  // The spots: `count` of them (their places from `seed`: a hash, no clock, no random number). Their places run
  // from the ball's foot away from the eye to `farM`, thick by the foot and thinner by the distance (even steps of
  // the distance's logarithm past `stepM`); the road is `wideM` to each side at the foot and wider by `wideBy` of
  // the distance; `gather`: how far they gather to the road's middle (0: even across it). None on the eye's side
  // of the foot: the close view sees none of that sea, and on Now they stood as stray flecks among the row.
  seed: 4107, count: 2000, stepM: 0.08, farM: 120, wideM: 0.3, wideBy: 0.14, gather: 0.5,
  // The rule. `gain`: how many times steeper the long waves are taken (the picture's sea is short sharp crests;
  // ours is low). `level`: the level of the sea's texture the long set is read at. `wide`: the ball's disc in the
  // slope a face needs, times its true size. `key`: the hit from which and by which a spot is whole.
  // `sideBy`: the share of the slope a face needs across the view that counts (the waves' own slope across it is
  // not read, so the road would be a narrow column near the eye; under 1 it fans as the picture's does);
  // `sideLine`: the same share on the line, where the band is no wider than the ball's own road.
  sideBy: 0.2, sideLine: 0.6, gain: 16, level: 1, wide: 2, key: [0.1, 0.9] as [number, number],
  // The light on the line: within `bandFall` of the line (the ray's fall) the waves are too far to tell apart, so
  // along the view the ball's disc is `band` times wider and the spots stand thick; across the view it is the
  // ball's own, so the strip is as wide as the ball's road and its light falls to the sides with no edge.
  band: 80, bandFall: [0.006, 0.03] as [number, number],
  // The disc: its radius is the angle `lineRad` and `sizeM` over its distance from the eye, so it is small on the
  // line and large near; never drawn under `leastPx` of radius (its light falls by the area instead). It is a
  // bright heart in a warm disc (the lead, Dec 7, 3:27 AM MT: "a bright heart with a soft warm fall to a gold edge,
  // not a flat fill"): the disc's own light `fill` in display white, cream on the line (`line`) to pale gold near
  // the eye (`near`, over `nearFall` of the ray's fall), soft over its outer share past `edge`, and it hides the share `cover` of the sea
  // under it (light added to this sea's blue reads grey, not gold; none on the line, where the discs run together); the heart's light
  // `strength`, of the colour `heart`, falling from the middle over `heartR` of the radius.
  // THE WARMTH (the lead's yes of Dec 7, 2026, 7:37 AM MT, on the close view beside the picture and on Now). The
  // picture's discs are warm light ADDED to the sea (MEASURED: a disc at half light is the sea plus about 54, 29, 9
  // of 255), not a cover. A disc that hid 0.8 of the sea and laid deep gold over it read tan at its soft rim, where
  // half of it lay over blue. So `cover` is small, and the warmth is the heart's: `heart` is a deep warm light that
  // is never seen as written, since `strength` times it is white at the middle (every channel at least 1) and it
  // falls through cream to peach. MEASURED on the close view, pixels 210 to 235 at their brightest channel: the
  // picture 222, 192, 178; before 215, 208, 199; now 218, 203, 185; no pixel more orange than before.
  lineRad: 0.003, sizeM: 0.007, leastPx: 1, fill: 1.1, rich: 2.5, cover: 0.1, edge: 0.1, strength: 4, heartR: 0.32,
  heart: [1.0, 0.62, 0.26] as Vec3, line: [1.0, 0.88, 0.66] as Vec3, near: [1.0, 0.8, 0.45] as Vec3, nearFall: [0.005, 0.05] as [number, number],
  // A spot's own share (a hash, the third number of its list): "a few blazing (a white heart in a wide soft bloom),
  // most dimmer, some half clear". The heart is the share to the power `blazePow` (so few have one); a blazing
  // disc is `bloom` wider and soft from its middle; the dimmest disc keeps `dimLeast` of the fill. On the line the
  // discs blaze by `bandBlaze` whatever their share, so they run together into one bright band. `loose`: how much
  // more of the hit a spot of no share needs than one of a whole share, so the road and the band thin out to
  // loose discs at their sides and ends and have no edge.
  blazePow: 2.5, bloom: 0.8, dimLeast: 0.5, bandBlaze: 1, loose: 0.15,
  // `greyBand`: the share of its light a grey road (a moon's, a crystal's, a star's) gives up at the line, where the
  // discs run together: under a moon the band on the line stays under white. A warm road (grey 0) keeps all of it.
  greyBand: 0.6,
  // With the camera at its stand (Now and the screens beside it) the focus is deep and the ball far: the light is
  // a band on the line and no road (the lead, Dec 7, 3:27 and 3:53 AM MT: small discs down a road read as salt).
  // By the ball's width as the eye sees it, on every layout: the ball's disc in slope is `awayDisc` of it over the
  // ball's rise over the line, so the band's light reaches 0.68 of the ball's width (twice the disc times the rise
  // times the reach of the rule's own fall across the view, to `key`'s foot); the band ends `awayEnd` of the
  // ball's width under the line, so it is 4.3 times wider than tall ("at least 4 wide to 1 tall"), fading out
  // downward over its last `endFade` and to its ends by the rule's own fall, clear of the week's icons; a disc's
  // radius on the line is `awaySize` of the band's height
  // (so none is over a quarter of it with its bloom). `awayRise`: the least rise of the ball over the line that
  // the width is reckoned by. With the camera close (the sea's own nearness, closeOf) the disc is the ball's own
  // times `wide`, a disc's size is whole and the road ends at `closeEnd`: not in frame.
  awayDisc: 0.1746, awayEnd: 0.1591, awaySize: 0.063, awayRise: 0.01, closeEnd: 1, endFade: 1 / 3,
} as const;

const G = SUNNY_GLITTER;

/** The spots' own numbers, three a spot: across the road (-1 to 1), along it (0 to 1), its own share (0 to 1). From the settings' count and seed alone: the same list every time. */
export function glitterSpots(): Float32Array {
  const next = stream(G.seed, 'sunny-glitter');
  return Float32Array.from({ length: G.count * 3 }, (_, n) => (n % 3 ? next() : next() * 2 - 1));
}

/** The stamp: a card at the spot's place on the sea, turned to the eye. Reads the sea's slope texture (`uSea`, `uTile`), the long set alone. */
export const GLITTER_VERT = /* glsl */ `
${GUARD}
attribute vec3 aSpot;
uniform sampler2D uSea; uniform vec4 uTile;
uniform vec4 uGlitter;     // the direction from the eye to the ball; how far the ball is here (0: none)
uniform vec4 uGlitterAt;   // the ball's foot on the sea, x and z; the ball's disc in slope; the ray's fall where the road ends
uniform vec3 uGlitterTint; // the light's colour by kind, times (SUN_ROADS)
uniform float uGlitterGrey; // the share by which the light gives up its warmth, by kind (SUN_ROADS)
uniform vec3 uGlitterPx;   // the focal length in drawn pixels; a disc's share of its size; the long set's drawn gain (the sea's own, by layout and nearness) over the texture's own
varying vec4 vOff; varying vec3 vLit, vHeart;
void main(){
  float run = ${f(G.stepM)} * (exp(aSpot.y * ${f(Math.log(1 + G.farM / G.stepM))}) - 1.0);
  vec2 way = uGlitterAt.xy - cameraPosition.xz; way /= max(length(way), 1e-5); // the road runs from the eye through the ball's foot
  vec2 at = uGlitterAt.xy + way * run + vec2(-way.y, way.x) * ((${f(G.wideM)} + ${f(G.wideBy)} * run) * aSpot.x * mix(1.0, abs(aSpot.x), ${f(G.gather)}));
  vec3 from = vec3(at.x, 0.0, at.y) - cameraPosition; float far = max(length(from), 1e-4); vec3 d = from / far;
  vec3 gH = uGlitter.xyz - d; gH /= max(length(gH), 1e-5); // the face that sends the eye's ray to the ball
  vec2 need = -gH.xz / max(gH.y, 1e-3);
  vec2 along = d.xz / max(length(d.xz), 1e-5);
  // The waves' slope is taken along the view alone (a swell that runs aslant would lean the road); across it the face is level.
  float across = dot(need, vec2(-along.y, along.x)), base = dot(need - (textureLod(uSea, at * uTile.x, ${f(G.level)}).rg - 0.5) * (uGlitterPx.z * ${f(G.gain)}), along);
  float band = 1.0 - smoothstep(${f(G.bandFall[0])}, ${f(G.bandFall[1])}, -d.y);
  float disc = max(uGlitterAt.z * uGlitterAt.z, 1e-7);
  float lit = smoothstep(${f(G.key[0])}, ${f(G.key[1])}, exp(-(base * base / (1.0 + ${f(G.band)} * band) + across * across * mix(${f(G.sideBy)}, ${f(G.sideLine)}, band)) / disc) - (1.0 - aSpot.z) * ${f(G.loose)});
  lit *= uGlitter.w * (1.0 - smoothstep(uGlitterAt.w * ${f(1 - G.endFade)}, uGlitterAt.w, -d.y));
  lit *= 1.0 - uGlitterGrey * band * ${f(G.greyBand)};
  float blaze = mix(safePow(aSpot.z, ${f(G.blazePow)}), 1.0, band * ${f(G.bandBlaze)});
  float px = (${f(G.lineRad, 5)} + ${f(G.sizeM, 5)} / far) * uGlitterPx.y * (1.0 + ${f(G.bloom)} * blaze), drawn = max(px, ${f(G.leastPx)} / uGlitterPx.x); // angles: the disc's radius, and the least drawn
  lit *= (px * px) / (drawn * drawn);
  float dim = mix(${f(G.dimLeast)}, 1.0, aSpot.z) * lit;
  vOff = vec4(position.xy, ${f(G.edge)} * (1.0 - blaze), ${f(G.cover)} * min(dim, 1.0) * (1.0 - band));
  vec3 warm = mix(vec3(${G.line.map((v) => f(v, 3)).join(', ')}), vec3(${G.near.map((v) => f(v, 3)).join(', ')}), smoothstep(${f(G.nearFall[0])}, ${f(G.nearFall[1])}, -d.y));
  vLit = vec3(safePow(warm.r, ${f(G.rich)}), safePow(warm.g, ${f(G.rich)}), safePow(warm.b, ${f(G.rich)})) * (${f(G.fill)} * dim);
  vHeart = vec3(${G.heart.map((v) => f(v, 3)).join(', ')}) * (${f(G.strength)} * blaze * lit);
  vLit = mix(vLit, vec3(max(vLit.r, max(vLit.g, vLit.b))), uGlitterGrey); vHeart = mix(vHeart, vec3(max(vHeart.r, max(vHeart.g, vHeart.b))), uGlitterGrey);
  vLit *= uGlitterTint; vHeart *= uGlitterTint;
  vec4 clip = projectionMatrix * viewMatrix * vec4(at.x, 0.0, at.y, 1.0);
  clip.xy += position.xy * drawn * vec2(projectionMatrix[0][0], projectionMatrix[1][1]) * clip.w;
  gl_Position = lit > 1e-4 ? clip : vec4(2.0, 2.0, 2.0, 1.0); // a spot with no light is no card
}`;

export const GLITTER_FRAG = /* glsl */ `
varying vec4 vOff; varying vec3 vLit, vHeart;
void main(){
  float r = length(vOff.xy), body = 1.0 - smoothstep(vOff.z, 1.0, r);
  gl_FragColor = vec4(vLit * body + vHeart * exp(-r * r / ${f(G.heartR * G.heartR)}), vOff.w * body); // its light, and the share of the sea under it that it hides (the heart's bell is nothing by the disc's edge: no cut)
}`;

/**
 * The glitter's numbers for a frame: the direction from the eye to the ball, how far the ball is here (0: none),
 * the ball's foot on the sea, the ball's disc in slope (half its angle from the eye, times `wide`), the ray's fall
 * where the road ends, and a disc's share of its size. `ball` is the centre and the width of the part's box, null
 * where the frame has none; `here` how far the ball is here as glass (`glassHere`, ./stand.ts: a ball that forms or clouds over lights no road), 0 to 1; `close` the camera's nearness
 * (closeOf).
 */
export function glitterRead(kind: string | null, close: number, eye: Vec3, ball: { centre: Vec3; widthM: number } | null, here: number): { toward: Vec3; here: number; foot: [number, number]; disc: number; end: number; size: number; tint: Vec3; grey: number } {
  const road = sunRoad(kind);
  if (!road || !ball || !(here > 0)) return { toward: [0, 1, 0], here: 0, foot: [0, 0], disc: 0, end: 0, size: 0, tint: [1, 1, 1], grey: 0 };
  const to: Vec3 = [ball.centre[0] - eye[0], ball.centre[1] - eye[1], ball.centre[2] - eye[2]];
  const far = Math.max(Math.hypot(to[0], to[1], to[2]), 1e-6), near = Math.min(Math.max(close, 0), 1);
  // Away: by the ball's width as the eye sees it. The road ends `awayEnd` of it under the line, a disc is a share
  // of that height, and the disc in slope is `awayDisc` of it over the ball's rise over the line (so the light
  // reaches the same share of the ball's width on every layout).
  const seen = ball.widthM / far, end = G.awayEnd * seen, size = (G.awaySize * end) / G.lineRad;
  const disc = (G.awayDisc * seen) / Math.max(to[1] / far, G.awayRise), closeDisc = (Math.atan(ball.widthM / 2 / far) / 2) * G.wide;
  return { toward: [to[0] / far, to[1] / far, to[2] / far], here: here * (road.here + (road.hereClose - road.here) * near), tint: road.tint, grey: road.grey, foot: [ball.centre[0], ball.centre[2]], disc: disc + (closeDisc - disc) * near, end: end + (G.closeEnd - end) * near, size: size + (1 - size) * near };
}
