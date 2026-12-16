// One call that dresses any closed mesh in the one glass path (kit/03-METHOD.md: glass is ONE code path with two
// bodies, solid and shell, and the cheaper light glass for medium objects). A dressed mesh is drawn by the same shader
// as the large cloud and reads the same picture behind, the same back target, the same panorama, the same light() and
// the same bright lines (lead's ruling D63), so what is improved in the glass reaches every dressed mesh unchanged.
//
// What a dressed mesh does not have yet: a vapour of its own inside a shell (it is clear glass); a lit rim amount; a
// pulse along the body; a mirror image at the full grade. A flat face is drawn as flat, and a body smaller than the
// floor bends by its true radius, only where the dress names `slabM` or `floorM` (the small bodies' glass, D80).
import * as THREE from 'three';
import { FIRE_SWIRL, GLASS } from './settings';
import { MOTION } from '../shared/motion';
import { BACK_FRAG, GLASS_VERT, glassFrag, type GlassOwn } from './shaders';

export type GlassBody = 'solid' | 'shell';
/** full: two surfaces and the picture behind. light: the sky, the sea and the body's own light, no picture. single: one surface, one copy of the picture. */
export type GlassGrade = 'full' | 'light' | 'single';
/** The passes a dressed mesh is drawn in. 'mirror' is its image in the sea, always at the light grade. */
export type GlassPass = 'glass-back' | 'glass' | 'mirror';
export const GLASS_PASSES: readonly GlassPass[] = ['mirror', 'glass-back', 'glass'];
/**
 * The pass after the interface's panels (the pipeline's, O25): what stands on a panel is drawn there, over the scene
 * and its panels. A dressed mesh is drawn in it as in `glass`, with the same material; the picture behind it is then
 * the scene with its panels (the pipeline copies it before the pass).
 */
export const GLASS_OVER_PASS = 'over-glass';

/**
 * The bodies drawn this frame whose dress names the glow's bed (`glowBed`): each one's geometry, its model, the camera it was
 * drawn with, and whether its bed reaches past it (`near`). The pipeline draws them white into small copies the post pass reads,
 * and empties the list.
 */
export const GLOW_BED: { geometry: THREE.BufferGeometry; model: THREE.Matrix4; camera: THREE.Camera; near: boolean }[] = [];

export interface GlassMesh {
  /** Object space, metres. Closed, outward normals, counter-clockwise faces. */
  positions: Float32Array;
  normals: Float32Array;
  indices: Uint16Array | Uint32Array;
  /** Per vertex, metres: the radius of the ball that fits the body at that vertex (a ball: its radius; a lobe: the lobe's radius). One number stands for every vertex. */
  radius: Float32Array | number;
  /**
   * Per vertex, a whole number from 0 to GLASS.piecesMost - 1 (or to the dress's own `piecesMost` - 1): the piece the vertex belongs to. A mesh that names
   * pieces is still one mesh and one draw; `draw` then takes a place for each piece, in the model's own space, and a
   * vertex stands at model x its piece's place. A place is a turn, a shift and an even scale (the normals go by the
   * same matrix). What the glass reads of the body as a whole (its middle, its milk's lobes, its fire) stays the model's.
   * A card (./tornado.ts) takes a place that undoes the model's turn and lean: the card then only shifts and faces the
   * eye, and the masses alone turn and lean.
   */
  piece?: Float32Array;
}

/** The count of pieces a list names (its largest number and one); throws where the list is not whole numbers from 0 to `most` - 1, one for each vertex. */
export function pieceCount(piece: Float32Array, vertices: number, most: number = GLASS.piecesMost): number {
  if (piece.length !== vertices) throw new Error(`GlassMesh.piece holds ${piece.length} numbers for ${vertices} vertices`);
  let top = 0;
  for (let i = 0; i < piece.length; i++) {
    const n = piece[i];
    if (!Number.isInteger(n) || n < 0 || n >= most) throw new Error(`GlassMesh.piece[${i}] is ${n}: a piece is a whole number from 0 to ${most - 1}`);
    if (n > top) top = n;
  }
  return top + 1;
}

/**
 * One light of a body's own for a draw (GlassDress.inner). `at`: its middle in the model's space, metres. `radiusM`:
 * its soft radius (a bell; the light is at a share 1/e of its amount one radius off its middle line). `amount`: 0 is
 * none; 1 adds, where the sight passes through the light's middle, one time the body's sun of light() (linear light,
 * before exposure; the same colour the bright lines are made of), or one time the dress's own colour where it names
 * one. `along`: a half-length in the model's space, which stretches the ball into a band from `at - along` to `at + along`.
 */
export interface GlassInnerLight { at: readonly [number, number, number]; radiusM: number; amount: number; along?: readonly [number, number, number] }

export interface GlassDressOptions {
  body: GlassBody;
  grade: GlassGrade;
  /** The maker's name for the count of programs (the dress's materials are named `dress-<name>-<body>-<grade>`, so each program
   *  carries a SHADER_NAME and a late-made one names its maker: FRAME's ME04 of Dec 11, 2026). It reaches no pixel and is no part
   *  of a program's key: two dresses of one text still share one program, named by the first made. 'glass' where none is given. */
  name?: string;
  /** A shell's wall as a share of the radius; GLASS.wallShare where none is given. Never more than GLASS.wallM. */
  wall?: number;
  /** The glass's own colour as what it takes of red, green and blue per metre of path; GLASS.absorbPerM where none is given. */
  absorbPerM?: readonly [number, number, number];
  /** The sky's mirror image on the front face, as a share of Fresnel's own (1: the plain figure); GLASS.sheen where none is given. Asked by the family's builder for the storm cloud, whose smoke stood bluer than its sea by this mirror alone. */
  sheen?: number;
  /** How much the glass bends the sight through it (its index); GLASS.ior where none is given. 1: no bend at all, the picture behind stands where it stands beside the body. Named by a card of clear glass (./tornado.ts): seen from near, its flat face bent the picture more toward its sides, and its outline stood as a box on the sea (Dec 12, 2026). */
  ior?: number;
  /** The lit rim's tint: its bright lines' light (the sun's and the sky's) times this colour; GLASS.rimTint (none) where none is given. Asked by the small icons' builder for the hour ring's tube, whose rim lines came the sky's blue white where the picture has a warm white (Dec 5, 2026, 10:59 PM MT). */
  rimTint?: readonly [number, number, number];
  /** The lit rim by where the face looks: at `share` 1 the bright lines' light is times the part of the face's outer normal turned to light()'s sun, never under `floor` (so the far side is dim, not gone); at 0 or unset as it was (GLASS.rimFacing). Asked by the small icons' builder for the hour ring's tube, whose lines were equally bright all round. */
  rimFacing?: { share: number; floor: number };
  /** The lit rim swollen on the side turned to light()'s sun: ONE share (0 or unset: the lines as they were, GLASS.rimLit.share; 1: the whole of GLASS.rimLit, a broad bright band where the face looks to the sun, the far side untouched). Its direction is light()'s own, nothing by vertex; dark where light() is dark. The lead's ruling of Dec 6, 2026, 8:55 PM MT, for the crescents. */
  rimLit?: number;
  /** The sky's line on the side turned from light()'s sun: by `share` it leaves the sky's own colour for `rgb` at the line's own brightness (a cream line where the sky's would be blue); unset: as it was (GLASS.rimFar). Request Q56, the hour ring's tube. Nothing when light() is dark. */
  rimFar?: { rgb: readonly [number, number, number]; share: number };
  /**
   * A solid only: the body may hold lights of its own, given for each draw with `GlassDress.inner` (a gleam, a band of
   * light, a swelling core inside the body; no bead, no draw of its own). They are seen inside the body's outline
   * alone and are carried by its milk. Their colour is the body's sun of light(), so they are dark when it is (D63),
   * unless `own` names one, which only what the kit says glows may (METHOD line 73). Unset: none, the text as before.
   */
  inner?: { own?: readonly [number, number, number] };
  /**
   * A mesh of pieces only (GlassMesh.piece): its pieces may differ in look inside the one draw. `draw` then takes, for
   * each piece, two shares: of the body's milk (0: that piece is clear glass, 1: the body's milk) and of the body's
   * absorb colour (0: clear, 1: the dress's colour). A piece given none: 1 and 1, the dress as it is.
   */
  pieceLook?: boolean;
  /**
   * A mesh of pieces only: the most pieces THIS dress's one mesh may name, the length of its own lists of places and
   * looks (the vertex text's GLASS_PIECES). A whole number from 1 to GLASS.piecesCap. Left out: GLASS.piecesMost, as
   * every pieced dress had. Asked by the rain's builder for the snow's flecks (Dec 12, 2026): more flecks to a draw
   * in that one dress, with no other pieced dress's lists made longer.
   */
  piecesMost?: number;
  // The small bodies' glass (lead's ruling D80). Where none of these four is given the mesh is dressed as before.
  /** A small solid only: over how many pixels at its outline the body fades into what is behind it (its own cover: the cure of the rims' stair-steps, D127). 0 or unset: none. */
  edgeCoverPx?: number;
  /** The grown ring (fault 97, way B): over how many pixels outside its outline the body's own edge colour falls to nothing, laid by a few moved copies of the body after its own draw in the glass pass (the sea's mirror material and the back pass take none). 0 or left out: none, and no pixel of the body or beside it moves. A copy is the body as it shows itself, its own `edgeCoverPx` with it: where that cover already fades the edge to nothing the ring adds nothing, and a body that wants the ring whole lowers its cover. A copy stands a little behind the first draw (GLASS.ring.back), so no pixel inside the outline moves; over another body close behind a steep edge the ring may be hidden. */
  edgeRingPx?: number;
  /**
   * A shell that names it takes the large cloud's own forming (shaders.ts, ARRIVAL_OUT; the lead's order of Dec 6,
   * 2026, 6:06 PM MT): it has no vapour of its own, so it forms as clearing glass alone, from where it faces the eye
   * to its outline, and only `spread` is read (left out: GLASS.arrival's). What follows is the small solid's.
   * A small solid: the body may be drawn forming (kit/spec/MOTION.md 9.1 at the small bodies' size; `arrival()`
   * below). Naming it compiles the forming's text for this dress; a dress that leaves it out is drawn by the text it
   * had. `radiusM`: the body's radius about its own origin, metres in the model's frame, by which core and outline are
   * told (a flat plate's face has one turn to the eye all over); left out, the face's turn to the eye tells them.
   * `cover`: the most the gathered vapour hides of what is behind; `sun`: the sun's share in its colour; `fill`: the
   * sky's, as the milk's (`milk.fill`: the zenith's, the horizon's, the sea's shares of light()); `spread`: how soft
   * the gathering's and the clearing's fronts are. Left out: GLASS.smallArrival's (a share of the milk's own fill).
   * `grain`: the cover broken into lumps (the lead's ruling of Dec 8, 2026, 9:21 PM MT; fault 284, a forming body
   * read as a grey husk of its own outline): lumps a metre, how far a lump eats the cover in from the outline, how
   * far it leads the cover's light down, and the width of the cover's soft edge, in the measure of core and outline
   * times the face's turn. `edgeFloor`: the least the outline's fade leaves of the cover (1: the cover is not thinned
   * at the outline, so no dark line stands where one forming body crosses another; its price is a stepped outline,
   * so it is named only beside `grain`). `disc`: see `disc()`; the least share of this body left inside the ball
   * and the share of the ball's radius from which it comes back. Left out: GLASS.smallArrival's, with which the
   * text draws what it drew.
   * `fire`: a body that names a `fire` too lights its own vapour by it while it forms (the lead's D1201 and D1213 of Dec 13, 2026;
   * shaders.ts, FIRE_MIST): how far the vapour's light is changed for the fire's at the body's middle and how wide that is in the
   * ball's radii, how far outside the ball and its reach in radii, the fire's gain, the depth of the body's glass that colours it in
   * radii, the power by which the change goes down as the glass clears, the rim's share and its width in the face's turn, and the radius
   * the outside share begins at. Left out: the vapour is lit by light() alone, as it was.
   * `thin`: the power of the body's opacity its gathered vapour is cut by, over the opacity itself (0 or left out:
   * as it was). A body all vapour at a small opacity still read whole and pale (MEASURED on main 91acc4e9, Now,
   * Hurricane to Blizzard, share 0.371), because light() makes the vapour far brighter than what is behind it.
   * `plain`: a body whose faces have one turn to the eye all over (a plate's top; the lead's order of Dec 6, 2026,
   * 10:05 AM MT): no front. A front by the facing crosses such a face all at once, inside 1 / (1 + spread) of the
   * stage's ramp. With `plain` the glass's and the vapour's shares are the stage's own numbers, the same on every
   * pixel, so the body clears evenly over the whole of the ramp; `spread` and `radiusM` are not read.
   */
  arrival?: { radiusM?: number; cover?: number; sun?: number; spread?: number; fill?: readonly [number, number, number]; plain?: boolean; grain?: readonly [number, number, number, number]; edgeFloor?: number; disc?: readonly [number, number]; thin?: number; fire?: readonly [number, number, number, number, number, number, number, number, number, number] };
  /** The least radius, metres, a face is bent by; GLASS.floorM where none is given. A body smaller than the floor names its own, so it bends by its true radius. */
  floorM?: number;
  /** A solid only: the body's thickness between its two flat faces, metres. Where the ball that fits a face is thicker than this the face is a slab's: in, across, out by the parallel face, the entering direction kept. A flat face is given a very large radius. */
  slabM?: number;
  /** A solid only: how far behind a slab's far face the picture is read, metres; GLASS.slabReachM where none is given. */
  slabReachM?: number;
  /** A solid only: the least share of the sky's mirror on a slab's flat face (Fresnel's own where that is more); GLASS.slabMirror where none is given. */
  slabMirror?: number;
  /** A solid only: the share of the sky's dome a slab's flat face scatters to the eye (its beads and film); GLASS.slabDew where none is given. */
  slabDew?: number;
  /** A solid only: the share of light()'s nearby lights (a sun's ball standing by it) a slab's wet top scatters to the eye, the light on the face at its own point and normal; 0 or left out: none, the picture as before. */
  slabNear?: number;
  /** A solid slab only: the light the slab leads out by its edge: the share of the sky's dome a face that looks sideways shows, and the share of that at the slab's foot. None where not given. */
  slabEdge?: { share: number; footShare: number; times?: number; /** The edge's own shares of the zenith's, the horizon's and the sea's light of light() (still times `times`); none: the top's fill, as before. */ fill?: readonly [number, number, number]; /** A dark band where the rim rolls: what is seen in the edge is less by `share` in a bell about the face's upward tilt `tilt`, `width` wide in that tilt; none: no band. */ band?: { share: number; tilt: number; width: number } };
  /** A slab's rounded edge carries two bright lines of the sky's own line: `share` of it (0 or none: no line, as before), one where the face's upward tilt is `tilt` (the rim's shoulder), one where it is `footTilt` (the foot's rounding), each a bell `width` wide in that tilt, on the faces that look out from the slab's middle. */
  /** A small solid body's own glint: the sun of light() mirrored on its outer face, with a gain and a tightness of its own (none: no glint, as before). */
  glint?: { gain: number; tight: number; /** LAB (the land's relief, D1257 cell b): a light on a face by its own turn to the sun (the sun's way lifted 30 degrees over the ground), raised to `tight`, added (none: as before). */ crest?: { gain: number; tight: number } };
  /** Fine bright points fixed in a slab's body (shaders.ts, uSlabSpark): `amount` of the sun's light of light() and `sky` of the zenith's each carries; cells `cellM` across, `share` of them holding a point of radius `size` cells (under 0.5); read `depthM` inside the glass along the sight (0 or none: at the face); the dimmest point `least` of the brightest (1 or none: all alike). None: no points, and the text is as before. */
  slabSparkle?: { amount: number; sky?: number; cellM: number; share: number; size: number; depthM?: number; least?: number; /** LAB (the land seat's line, Dec 15, 2026, 6:21 PM MT): on a rolled wall the points stand upright on the SCREEN, not along the body's up axis (shaders.ts, slabUpright). `bands`: soft upright bands in what the wall shows, a share of it (`depth`). None: as before. `lean`, `along`, `bend` and `bands.perM` were read by no text and are gone (Dec 16, 2026, 12:36 AM MT, the lead's D2105 item 2). */ upright?: { bands?: { depth: number } }; /** A cell's height along the body's own up axis, in times of its width: the points stand as upright ticks this many times as tall as wide (1 or none: the round cell, as before). */ tall?: number; /** On the slab's flat faces: the cells `cells` of `cellM` across and the points `times` as bright (none: as in the wall). */ top?: { cells: number; times: number } };
  /** A slab's rolled rim: `wet` is the share of the top's fill and mirror its rolled faces take where they look up (1 or none: the whole, as before; less: a darker, clearer lip). The flat faces are not touched. */
  slabRoll?: { wet: number };
  /**
   * A slab's top by picture (shaders.ts, SLAB_TOP_NORMAL and SLAB_TOP_LINE_LIT; the Map's land), in the eye's own pass alone
   * (the mirror and the back are as before). `normal`: the top's unit normal on the stage, 0 to 1 a part; `lines`: in red a
   * soft bell about each line's middle, e to the minus the square of the distance over `bellTexels`; both `size` texels,
   * the caller's to make and to dispose. `uv`: a point of the stage (x, z, 1) to the pictures' 0 to 1. `tilt`: under the
   * first upward part of the mesh's normal a face is not a top, over the second it wholly is. `linePx`: a line is whole
   * within the first of its middle and none beyond the second, pixels of the frame; the caller's own holder, read at each
   * draw. `line`: the line's colour as shares of the frame's white after the exposure, and how far a line's middle is
   * taken to it. None: no picture, and the text and the uniforms are as before.
   */
  slabTop?: { normal: THREE.Texture; lines: THREE.Texture; size: readonly [number, number]; uv: THREE.Matrix3; tilt: readonly [number, number]; bellTexels: number; linePx: THREE.Vector2; line: readonly [number, number, number, number]; /** The light of each place of the top (shaders.ts, SLAB_TOP_LIGHT; the Map's edge of night): a picture over the same rectangle, the caller's to make, to change and to dispose. In red, green and blue the share of its own colour the body keeps there (255 is `most` times), in alpha the share of their own light the lines keep there and, the same number, the sun's share of the place (the sun of light() on the body falls by it: no glint on the night's side). None: no such light and NO LINES either (the lines are written with the light alone, SLAB_TOP_LINE_LIT; every maker of a top hands its light). */ light?: { picture: THREE.Texture; most: number; lineLeast?: number; /** LAB (the land's layers' cell): the light inside the body. What of the picture's red, green and blue comes out from inside as a light of its own, times the frame's white, through the share of the face that does not mirror; the caller's own vector, changed by the caller; none or 0: no such light. */ glow?: THREE.Vector3; /** The wall by the sun's height (shaders.ts, SLAB_WALL_DAY): the faces that are no flat top keep 1 less `share` of their colour as the sine of the sun's altitude stands from `from` to `to`; under `from` nothing changes. None: the wall as it was. */ wallDay?: { share: number; from: number; to: number; /** The wall by the light of its place too (shaders.ts, SLAB_WALL_LIT; LAB ONLY): the same faces keep `keep` of their red, green and blue as the light of their place stands from `from` to `to`; under `from` nothing changes. None: the wall as it was. */ lit?: { keep: readonly [number, number, number]; from: number; to: number } } } };
  /**
   * The body is cut at the water's level (shaders.ts, WATER_CUT; the Map's land as it rises out of the sea): what stands
   * under `levelM` (the stage's metres; the resting water is the stage's level 0) is not drawn in the eye's pass nor in the
   * mirror's, and the waterline is soft over `softPx` pixels of the frame. The pass of what faces away is left whole: it
   * draws no picture, it holds the far face the eye's pass reads through the glass, and what stands out of the water still
   * has its far face under it. A grown ring (`edgeRingPx`) is not cut. None: no cut, and the text, the uniforms and the
   * materials are as before.
   */
  waterCut?: { levelM: number; softPx: number };
  /** LAB (cell clear, turn 1; never in a head): the body is never darker than what stands straight behind it (./shaders.ts, `GlassOwn.clear`). None: the text is as before. */
  clear?: boolean;
  slabLine?: { share: number; tilt: number; width: number; footTilt: number; /** The share of the two lines on the rolled faces that look in toward the slab's middle (the lip's inner line; 0 or none: no line there, as before). */ inward?: number; /** The lines' share on the edge that looks away from the eye (1 or none: even all round). */ backShare?: number; /** Besides the sky's line, the amount of the horizon's and the sun's own light of light() the lines carry (0 or none). */ warm?: number; /** The sun's own light of light() on the two lines, brightest where the edge looks toward the sun's azimuth and falling round from there by `tight` (a power of the cosine); `amount` of the sun's light. None: no such light. It does not need `share` or `warm`, but it stands on the same two lines (`tilt`, `footTilt`, `width`). */ sunSide?: { amount: number; tight: number; /** A second such place: `share` of the first, turned from the sun's azimuth by `turnDeg` about the up axis. None: one place. */ also?: { share: number; turnDeg: number } }; /** The foot's line's own numbers (the lead's orders of Dec 6, 2026, 10:05 and 10:35 AM MT: the foot's line's sun showed through a plate's top as a warm oval, and a plate's wall could not be paler than its lip's line). `footSun`: its share of `warm` and of `sunSide`; left out: 1, as the rim's line. `footShare`: its own share of the sky's line; left out: `share`. `footWidth`: its own bell's width in N.y; left out: `width`. Named none of the three, the text is as before, to the letter. */ footSun?: number; footShare?: number; footWidth?: number };
  /** A solid slab only: a soft ring of ripples in the flat top's mirror about the slab's middle: the most slope, the wavelength and the reach it falls by e over, metres. Flat where not given. */
  slabRipple?: { slope: number; waveM: number; reachM: number };
  /** A solid slab only: eight drops standing on the flat top by formula (no mesh, no draw): the ring they stand inside and a drop's radius, metres, the most slope of a drop's dome in the top's mirror, and the share of the top's dew gone inside a drop. None where not given. */
  slabDrops?: { ringM: number; radiusM: number; slope: number; clear?: number };
  /** The shares of the zenith's, the horizon's and the sea's light of light() a slab's wet top scatters to the eye (none where not given). */
  slabFill?: readonly [number, number, number];
  /** How far behind the glass the leaving ray is landed on the picture behind, metres. A small solid: behind its round far face, GLASS.smallReachM where none is given. A shell: its own reach in place of the one all shells share (GLASS.reachM, GLASS.singleReachM on the single route), read only where the dress is a shell. */
  reachM?: number;
  /** A small solid ball: the picture seen through it is a small upright one of a wide field: the sight leaves bent away from the ball's middle by this many times the bend the glass gave it toward the middle (0 or none: the glass's own way, as before). */
  seenWide?: number;
  // A small solid with a body (the lead's ruling of 3:48 AM, Dec 5). Where none of these four is given the solid is clear.
  /** A solid only: the share of what is seen through the body that is the sky's and the sea's soft light and no image (0 clear, 1 no image survives). */
  blur?: number;
  /** True: the body writes no depth, so nothing drawn after it is hidden by it (a card of clear glass that carries masses alone, ./tornado.ts: what is drawn later behind its clear part is still seen). */
  noDepth?: boolean;
  /** True: the body is drawn only where a body that wrote its depth stands before it (a card that stands behind the large cloud's glass shows its masses within the cloud's outline alone, ./tornado.ts). */
  inside?: boolean;
  /** A solid only: the bright lines' amount on this body (the lit rim); 1 where none is given. */
  rim?: number;
  /** A solid with a body only: the power that thins its bright lines toward the outline (1: as the glass has them). */
  rimThin?: number;
  /** A small solid's seed bubbles, cast in the glass and fixed in it (the family's; shaders.ts, SMALL_BUBBLES): up to four, each a point in the body's own frame and a radius, metres; `gain` the whole amount, `fill` and `rim` the faint face and the brighter outline, `tight` the hard point's tightness. `light`: the light a bubble shows, shares of the overhead light and of the sun's light of light() (unset: the sun's alone at 1, and the text is as before; Humidity's drop, whose bubbles stood orange at dusk where the picture's are pale). Unset: none, and the text is as before. */
  bubbles?: { at: readonly (readonly [number, number, number, number])[]; gain: number; fill: number; rim: number; tight: number; light?: { sky: number; sun: number } };
  /**
   * A small solid that is a vessel holding water (shaders.ts, SMALL_LEVEL; Humidity's drop, kit/spec/MOTION.md 6.2): under
   * the water's flat top the picture is read through the body as the solid reads it, over it nearer to straight behind
   * (`lens`: the share of the solid's lens kept there, 0 to 1). `top`: the sky's mirror on the top seen from above, times
   * its own Fresnel share. `line` and `dark`: the dark line where the top meets the wall, its half width as a share of the
   * top's radius and how much of the picture it takes. `lit`: the water takes `share` of the light about it, `sky` of the
   * overhead light and `sun` of the sun's light of light(); `gather`: the fan of the sun's light where the sight, bent
   * through the body, leaves toward the sun, its gain and its lobe (left out: none of either). `edge`: `lean`, how far the water's own light leans to the sun on the side toward it and to the overhead light on the far side; `shine` and `wide`, the pale band of the top under its dark line, its gain and its width in half widths of that line. The top itself is given for each draw with `GlassDress.level`;
   * none is drawn until then. Left out: no water, and the text is as before.
   */
  level?: { lens: number; top: number; line: number; dark: number; lit?: { sky: number; sun: number; share: number; tint?: readonly [number, number, number] }; gather?: { gain: number; tight: number }; edge?: { lean: number; shine: number; wide: number }; fine?: { cells: number; size: number; gain: number; ring?: number; dot?: number; day?: number } };
  /**
   * A small solid with gauge marks etched on its wall (shaders.ts, SMALL_MARKS): level strokes one over another from
   * `from` to `to` (shares of the mesh's own height from its lowest point), `gaps` gaps between them, every `every`th
   * one long. A stroke begins `startDeg` round the body from the front (toward +x; a negative turn: on the left) and
   * runs `shortDeg` or `longDeg` on toward the front. `width`: its half height as a share of a gap; `share`: how much
   * of the picture it takes; `pale`: the share of the dome's light of light() it shows there. Left out: none, and the
   * text is as before.
   */
  /**
   * A small solid with mist in the air over the water it holds (shaders.ts, SMALL_MIST; only with `level`): a soft veil
   * of three layers of a noise that repeats, travelling. `cellM`: the first layer's cell, metres; `period`: the cells it
   * repeats over; `fallM` and `high`: the height over the water over which it thins and the share of it that stays high
   * up; `from` and `whole`: the noise's values where it begins and where it is whole; `sky` and `sun`: the shares of
   * the light from overhead and of the sun's light of light() it shows; `most`: the most of
   * the picture it may take. The amount and the travel are given for each draw with `GlassDress.mist`; none is drawn
   * until then. Left out: none, and the text is as before.
   */
  mist?: { cellM: number; period: number; fallM: number; high: number; from: number; whole: number; sky: number; sun: number; most: number };
  /**
   * A small solid whose wall shows thin and crisp (shaders.ts, SMALL_WALL). `sharp`: the power the outline's line is
   * raised to again (over 1: thinner); `at` and `wide`: where a second, soft line stands, as the inner face of a wall
   * would, and how wide it is, shares of the line's own measure (0 head on, 1 at the outline); `share`: its share of
   * the sky's line. Of light() alone, as every line. Left out: none, and the text is as before.
   */
  thinWall?: { sharp: number; at: number; wide: number; share: number };
  marks?: { from: number; to: number; gaps: number; every: number; startDeg: number; shortDeg: number; longDeg: number; width: number; share: number; pale: number };
  /** A small solid with a body, no fire: the inner line of a thick clear rim (a tube): how far in from the outline it stands and how wide it is, shares of the face's radius, and its amount in the lit rim's own measure. Unset: none. */
  tube?: { sunShare?: number; inShare: number; amount: number; wideShare: number; bandShare?: number; /** The rim's width in metres, the same all round (0 or none: `inShare` of each face's radius, as before). */ widthM?: number; /** With `widthM`: the share of it on the faces that look down (1 or none: the same). */ footShare?: number; /** With `widthM`: the width leans by this share with the side a face looks to (wider to +x; 0 or none: the same). */ sideLean?: number; /** With `widthM` and a `milk`: the lobes the hollow is drawn in from are the masses' middles times `centreTimes` and their soft radii times `radiusTimes`, joined roundly over `joinM` metres. */ lobes?: { centreTimes: number; radiusTimes: number; joinM: number } };
  /**
   * A solid only: a fire. The mesh's own origin is the middle of a clear ball of `radiusM`; inside it a coloured body
   * (`bodyShare` of the radius; the glass's own colour is reckoned along the way through it alone) with a skin
   * (`skinShare` of the body thick, `skinTimes` as dense: the darker ring at its outline), and low in it (`low` of the
   * radius under the middle) one inner light `rgb`: full at its level and under it, falling above it as a bell
   * `reach` of the radius wide, coloured by the glass along `climb` times the way up from the body's foot. Clear glass
   * outside the body shows `root` of the light led into it, falling by e over `rootReach` of the radius out from the
   * ball. `glint` and `glintPower`: the sun of light() seen through the ball as one hard glint. `dome`: the least
   * share of the sky's mirror on the body's upper half. `ballRim`, `ballRimThin`: the ball's own bright line, its
   * amount and the power that thins it. Only what the kit says glows may name one (METHOD line 73).
   */
  fire?: { rgb: readonly [number, number, number]; radiusM: number; bodyShare: number; skinShare: number; skinTimes: number; low: number; reach: number; root: number; rootReach: number; climb: number; glint: number; glintPower: number; dome: number; ballRim: number; ballRimThin: number; coreReach?: number; coreLeast?: number; /** The body's glass colours the light more away from the core: this many of the ball's radius of it where the core's bell is nothing (none or 0: as before). */ coreDeep?: number; /** A deeper orange in the body: this share of its red over a floor, up to a span, comes off its blue (none: 0, 0, 0, as before). */ gold?: readonly [number, number, number]; /** The core off the ball's upright axis: x, y, z in shares of the ball's radius, in the body's own frame (none: on it). */ coreAt?: readonly [number, number, number]; /** The core stands where it is as the body turns under it: 1, its place is read in the world's axes and not the body's (none or 0: it turns with the body, as before). */ coreUnturned?: number; /** The core as a soft star: the count of arms, the share by which the bell's width squared rises and falls round it (under 1; 0 or none: round), and the first arm's turn, radians. */ arms?: { count: number; share: number; turn: number }; /** The swirl about the core (GLASS's FIRE_SWIRL, ./settings.ts; only where a core is named): light added inside the body as fine threads on two layers of spirals, a knot at the core and sparks. `amount`: its light, times the fire's (0 or none: no swirl, and nothing of it is run). `threads`: the count of threads of each layer (0: that layer left out). `white`: the share of the threads' light the body does not colour. `ridge`: the power of a thread's strength along its arm (2: even; 4: a few strong, most faint). `tint`: the threads' own colour, times the fire's (none: 1, 1, 1). */ swirl?: { amount: number; threads: readonly [number, number]; white: number; ridge: number; tint?: readonly [number, number, number] }; /** A line of light along a ray's middle (the family's ask of Dec 7, 2026; the lead's yes of 5:22 AM MT): two numbers of the dress handed to the solid's text as `uFireRayLine`, the line's `amount` and its `thin`. The glass reads neither: what they do is the family's, in its own text of the fire (`fireLight`). None named: 0 and 0. */ rayLine?: { amount: number; thin: number }; /** The ball's wall: its bright line as a band from `in` of the ball's radius to the outline, coming in over `rise`, of the colour `tint`; over the ball's top the inner edge goes out to `topIn` and the amount falls to `top` (none: the soft rise, as before). */ wall?: { in: number; rise: number; topIn: number; top: number; tint: readonly [number, number, number] }; /** The clear glass outside the ball (the rays): the share by which its bright lines fall on the edge away from the sun of light(), across the sight (0 or none: both edges alike). */ raySide?: number; /** The sky's mirror on the body's face, times this (1 or none: the glass's own). */ /** The inner light falls under its own level too, as a bell this share of the radius wide (0 or none: full under it). */ under?: number; mirror?: number; /** The led light in the clear glass outside the body: the share of it left uncoloured by the body (0 or none: coloured by the body's middle, as before). */ rootPale?: number; /** And the share of it gathered at the outline of the glass outside the ball, a ray's edges and tip (0 or none: even across it, as before). */ rootEdge?: number };
  /**
   * A solid only: a body of vapour by formula (METHOD part 2, no march): soft masses in the mesh's own space (x, y, z,
   * soft radius, metres), what a metre of it takes of the light, the noise's tile in metres and how deep it eats (0
   * none, 1 all), its brightness, the most it covers of what is behind it (`cover`), and the share of the sun of
   * light() on the side that looks to it (`sun`).
   */
  milk?: { lobes: readonly (readonly [number, number, number, number])[]; sigmaPerM: number; tileM: number; noise: number; bright: number; cover: number; sun: number; /** The fill's shares of the zenith's, the horizon's and the sea's light of light(), the body's own (a small body is fitted to its own picture, not to the large cloud's vapour). Unset: the glass's own named fill (GLASS.milkFill) times its gain. */ fill?: readonly [number, number, number]; thinBright?: number; /** The vapour comes in over this share of a lobe's radius from the tube's inner line (0: a hard edge, as before). */ rimSoft?: number; /** The share by which the vapour is shaded on the side turned from the sun of light() (0: none, as before). */ facet?: number; /** The share of the sun the body takes evenly, whatever side light()'s sun stands on (a body before a sun of its own; the lead's D199). None where not given. */ sunEven?: number; /** The share the body takes of the scene's small lights of light() (`nearby`: a sun's ball beside it), on either side of its billow. None where not given. */ near?: number; /** The masses' near face is lit by its own normal, its slope times this (0 or none: by the side the ray passes on, as before). */ billow?: number; /** The body's own shade: how many times the sun of light() and the horizon's fill are taken to 1/e at the edge of the body away from the sun, across the sight, falling by the square of the way across; the zenith's and the sea's fill stay (0 or none: no shade). */ shade?: number; /** The masses' own colour: what they keep of the light's red, green and blue, each from 0 to 1 (no light of their own). None where not given. */ tint?: readonly [number, number, number]; /** A tinted body's lit heart (./shaders.ts, `milkBody`): how many times the light the lit masses keep at the body's middle, red, green and blue, and the length, metres, over which that falls to its half. None: the tint alone. */ heart?: readonly [number, number, number, number]; /** The body's first masses that only cover: none of the heart's light stands on them (0 where not given). */ unlit?: number; /** What a metre of the lit masses takes of the heart's share. */ litPerM?: number; /** The vapour moves (kit/spec/MOTION.md 8.3): `up` the body's own height, or `out` from its middle both ways along its own x. How far is told for each draw with `GlassDress.milkClimb`. */ flow?: 'up' | 'out'; /** With `flow`: the vapour stands in wisps. The share of its cover cut between them, the two ends of the noise the cut runs over, and the noise's scale along the way it goes (under 1: drawn out). Left out: none. */ wisp?: readonly [number, number, number, number]; /** The body's light stands in streaks along it, as the strands of a rope (./tornado.ts, the funnel): the share of the light between a dark streak and a pale one, the noise's tile across in metres, its scale along the body's height (under 1: drawn out), and the streaks' turn about the body's own upright axis, radians a metre. A second read of the noise. None where not given. */ streak?: readonly [number, number, number, number]; /** The share of the body's light that is the light of light() without its colour (0: none, 1: all): a thick dark vapour stays grey under a blue dusk (./tornado.ts, the funnel). Before `tint`. Left out: none. */ grey?: number };
  /**
   * The model is drawn at a scale that changes (FAMILY's lines, Dec 11, 2026: a row's icon on its way from Now's plate to This Week's pillar is drawn `grow` times as large; its sun stood speckled and
   * its cloud's vapour swung clear and white with the scale): the fire's ball and the vapour's masses go by the model's own scale in each draw. Absent: both as dressed, whatever the model's scale.
   */
  sized?: true;
  /**
   * The glow's bed (the lead's D2006 of Dec 15, 2026: the Map's land, whose bright lines and lit ridges spread a glow over the
   * dark sea beside them that approved 09 does not have). The glow is cut from the whole finished scene and knows no draw; in a
   * frame where a body names this, the glow is added only on the bed: each such body is drawn once more, in plain white with no
   * depth, into a small copy (pipeline.ts, drawGlow), and the post pass adds the glow by it (light/post.ts, uBed). `own`: the
   * body's footprint to its edge (the land). `near`: the footprint and a soft margin round it, one bell of the glow's widest copy
   * (a cloud of the Map, whose halo may reach past the land's edge). With no such body in the frame the glow is added whole, as
   * before.
   */
  glowBed?: 'own' | 'near';
}

export interface GlassDress {
  /**
   * Draws the mesh in the pass that is bound, by the pass's own camera. `model` is the mesh's place in the world
   * (column-major, 16 numbers). Returns false, and draws nothing, when no pipeline is drawing a frame on this renderer
   * or the pass is not one of GLASS_PASSES. `pieces` is for a mesh that names pieces (GlassMesh.piece): the place of
   * each piece in the model's space, by its number; a piece with no place given stands unmoved. Given to a mesh that
   * names none, it throws.
   */
  draw(pass: { name: string; camera: THREE.Camera; frame?: { motionBars: number; reducedMotion?: boolean } }, model: ArrayLike<number> | THREE.Matrix4, pieces?: readonly (ArrayLike<number> | THREE.Matrix4)[], looks?: readonly (readonly [number, number] | undefined)[]): boolean;
  /**
   * The body's own lights for the draws that follow (until it is called again): at most GLASS.innerMost of them, in the
   * model's space. An empty list: none. Throws where the dress named no `inner`, or where the list is too long.
   */
  inner(lights: readonly GlassInnerLight[]): void;
  /** A touch brightens a small body's rim for the draws that follow (kit/spec/MOTION.md 9.6): its bright lines' amount, and on a slab its glass whole, times this. 1: as dressed; never under 1. Nothing on a body that is not small. */
  rimTimes(times: number): void;
  /**
   * The water's top for the draws that follow (until it is called again), in the model's frame, metres: its height, the
   * lean of its normal along x and along z (the tangent of the tilt), and its radius about the model's upright axis
   * (0: no water). Throws where the dress named no `level`.
   */
  level(heightM: number, leanX: number, leanZ: number, radiusM: number): void;
  /**
   * The body's bubbles for the draws that follow (until it is called again), where they move: up to four, each a point
   * in the body's own frame and a radius, metres (a radius of 0: none). Never called: as dressed. Throws where the dress
   * named no `bubbles`.
   */
  bubbles(at: readonly (readonly [number, number, number, number])[]): void;
  /**
   * The mist over the body's water for the draws that follow (until it is called again): its amount, 0 to 1 (0: none),
   * and its turn (how many times its noise has gone round: whole at the loop's end, so the travel closes). Throws
   * where the dress named no `mist` with a `level`.
   */
  mist(amount: number, turn: number): void;
  /**
   * The body's forming for the draws that follow (until it is called again), as the large cloud reads its own arrival:
   * `vapour` 0 to 1, how far the vapour has gathered into the outline (a soft cover of light()'s own colours, at the
   * outline first, over the core last); `glass` 0 to 1, how far the glass is clear (from its core outward); `opacity`
   * 0 to 1, the whole body's. While glass or opacity is under 1 the body is drawn with its cover as alpha and blends
   * with what is behind it, and its grown ring (`edgeRingPx`) reaches by the lesser of the two. (1, any, 1): the body whole, as it is drawn
   * where this is never called. Throws where the dress named no `arrival`.
   */
  arrival(glass: number, vapour: number, opacity: number): void;
  /** The vapour's light for the draws that follow (until it is called again): the milk's `bright`, `cover`, `sun`, `shade` and `fill`, each as the dress names it, and with `tint` the body's own colour where the dress names one. Nothing on a body with no milk. */
  milkLight(bright: number, cover: number, sun: number, shade: number, fill: readonly [number, number, number], tint?: readonly [number, number, number]): void;
  /** How far the vapour of a dress with `milk.flow` has moved, in tiles of its noise, for the draws that follow (until it is called again). A whole tile is the same picture. Nothing for a dress with no flow. */
  milkClimb(tiles: number): void;
  /** The fire's light for the draws that follow (until it is called again), as a share of the light the dress was made with (`fire.rgb`): one dress serves every level of a sun's fire. Never called: as dressed. Nothing on a body with no fire. */
  /**
   * A ball drawn before this body shows through it (the lead's ruling of Dec 8, 2026, 9:21 PM MT: a sun behind its
   * cloud): its centre in the world and its radius, metres (0: none). Inside the ball, across the sight, the body is
   * thinned to `arrival.disc`'s share in the eye's pass; the sea's image keeps the whole body. A dress that names no
   * `arrival` takes no disc.
   */
  disc(x: number, y: number, z: number, radiusM: number): void;
  fireLight(share: number): void;
  /**
   * THE DRESS'S DOOR BEHIND THE PRELOADER (for a part's own `PartDrawer.warmBuffers`; the lead's order of Dec 6, 2026,
   * 9:38 PM MT): makes what this dress's first draws would make in a frame the visitor sees, without a frame. A call
   * makes the mesh's buffers and ONE of the dress's programs (a slice holds one shader, kit/03-METHOD.md part 16), by
   * a draw of no triangles into what is bound, with nothing cleared: no pixel changes. Answers whether it DREW (the
   * lead's ruling of Dec 7, 2026, 7:52 PM MT): true after a draw, so a part hands the answer on as its own "more" and
   * a loop over several dresses stops at the first that drew (one program a call of the part's door); false when
   * nothing was left, and then the call did nothing. A dress's last program costs one empty call more. Where no
   * pipeline stands on this renderer yet there is nothing to make a program from: nothing is done and the answer is
   * true.
   * `pass` (the family's count of Dec 7, 2026, 9:21 AM MT: a dress drawn in one pass alone met two programs no frame
   * draws): a pass's name as `draw` takes it. The call then meets that pass's material alone (the ring with the glass's)
   * and answers "more" for that pass alone, so a part that walks the passes its frame draws links nothing else. With no
   * word, all of them as before.
   */
  warmBuffers(pass?: string): boolean;
  dispose(): void;
}

type Uniforms = Record<string, THREE.IUniform>;
const live = new WeakMap<THREE.WebGLRenderer, Uniforms>();
/** The camera of the door's draws of no triangles: none of its numbers reaches a pixel. */
const WARM_CAMERA = new THREE.Camera();

/** The pipeline's side: the glass's uniforms of the frame being drawn on this renderer. */
export function publishGlass(renderer: THREE.WebGLRenderer, uniforms: Uniforms | null): void {
  if (uniforms) live.set(renderer, uniforms); else live.delete(renderer);
}
/** A drawer's side, to read only: the same uniforms (the frame's light, its sky, its panorama, its small lights), the very objects; null where no frame is being drawn. */
export function glassOfFrame(renderer: THREE.WebGLRenderer): Readonly<Record<string, THREE.IUniform>> | null { return live.get(renderer) ?? null; }

const GRADE = { full: 0, light: 1, single: 2 } as const;

/** The smooth step's inverse in closed form: a half less the sine of a third of the arc sine of one less twice the share. */
const PLAIN = { half: 0.5, twice: 2, third: 3 } as const;
/** The swollen lit rim's uniform for a share (GlassDressOptions.rimLit): the share, the facing it grows over, the part of the lines' power it gives up (GLASS.rimLit). */
export function rimLitOf(share: number): THREE.Vector4 {
  return new THREE.Vector4(Math.min(1, Math.max(0, share)), GLASS.rimLit.from, GLASS.rimLit.to, GLASS.rimLit.wide);
}

/**
 * The share a plain arrival hands the text for a share `x` of the stage (0 to 1): the text's smooth step of it is `x`
 * again (the smooth step's inverse; 0 at 0, a half at a half, 1 at 1), so a plain body's mix is the stage's own number.
 */
export function plainShare(x: number): number {
  // The ends are handed whole: a body that is whole is drawn by the text it had before, and one not begun is not glass at all.
  if (!(x > 0)) return 0;
  if (x >= 1) return 1;
  return PLAIN.half - Math.sin(Math.asin(1 - PLAIN.twice * x) / PLAIN.third);
}

/**
 * One geometry to a mesh OBJECT, however many dresses it wears (seam (world), the lead's ruling of Dec 7, 2026,
 * 10:57 PM MT, on the small icons' reading: a thing forming through its levels wears a dress a level, and each dress
 * made the same four or five buffers again at its first draw, in sight). The card takes a mesh's buffers once; the
 * geometry is ended with the mesh's last dress. Every pass of a dress draws this one geometry and writes nothing into
 * it but the door's range, given back inside the same call. A mesh's arrays are not replaced or rewritten while a
 * dress of it stands; a copy of equal numbers is another mesh and shares nothing.
 */
const SHARED = new WeakMap<GlassMesh, { geometry: THREE.BufferGeometry; dresses: number }>();

export function dressGlass(renderer: THREE.WebGLRenderer, mesh: GlassMesh, opts: GlassDressOptions): GlassDress {
  const count = mesh.positions.length / 3;
  const kept = SHARED.get(mesh) ?? { geometry: new THREE.BufferGeometry(), dresses: 0 }, geometry = kept.geometry;
  kept.dresses += 1;
  if (kept.dresses === 1) {
    SHARED.set(mesh, kept);
    geometry.setAttribute('position', new THREE.BufferAttribute(mesh.positions, 3));
    geometry.setAttribute('normal', new THREE.BufferAttribute(mesh.normals, 3));
    geometry.setAttribute('aRadius', new THREE.BufferAttribute(typeof mesh.radius === 'number' ? new Float32Array(count).fill(mesh.radius) : mesh.radius, 1));
    geometry.setIndex(new THREE.BufferAttribute(mesh.indices, 1));
    if (mesh.piece) geometry.setAttribute('aPiece', new THREE.BufferAttribute(mesh.piece, 1));
  }
  // One mesh with moved pieces: the vertex's piece, and a place for each of them (the whole list, unmoved until drawn).
  const most = opts.piecesMost ?? GLASS.piecesMost; // the dress's own count where it names one
  if (!Number.isInteger(most) || most < 1 || most > GLASS.piecesCap) throw new Error(`dressGlass: \`piecesMost\` is ${most}: a whole number from 1 to ${GLASS.piecesCap}`);
  if (opts.piecesMost !== undefined && !mesh.piece) throw new Error('dressGlass: `piecesMost` is for a mesh of pieces (GlassMesh.piece)');
  const pieces = mesh.piece ? pieceCount(mesh.piece, count, most) : 0;
  const pieceU = { value: Array.from({ length: most }, () => new THREE.Matrix4()) };
  if (opts.pieceLook && pieces === 0) throw new Error('dressGlass: `pieceLook` is for a mesh of pieces (GlassMesh.piece)');
  const lookU = { value: Array.from({ length: most }, () => new THREE.Vector2(1, 1)) };
  const pieced: THREE.ShaderMaterialParameters = pieces > 0 ? { defines: { GLASS_PIECES: most } } : {};
  if (opts.pieceLook && pieced.defines) pieced.defines.GLASS_PIECE_LOOK = 1;
  const own: Uniforms = {
    uWall: { value: opts.wall ?? GLASS.wallShare },
    uFloorM: { value: opts.floorM ?? GLASS.floorM },
    uAbsorb: { value: new THREE.Vector3(...(opts.absorbPerM ?? GLASS.absorbPerM)) },
  };
  if (opts.sheen !== undefined) own.uSheen = { value: opts.sheen };
  if (opts.ior !== undefined) own.uIor = { value: opts.ior };
  if (opts.rimTint !== undefined) own.uRimTint = { value: new THREE.Vector3(...opts.rimTint) };
  if (opts.rimFacing !== undefined) own.uRimFacing = { value: new THREE.Vector2(opts.rimFacing.share, opts.rimFacing.floor) };
  if (opts.rimLit !== undefined) own.uRimLit = { value: rimLitOf(opts.rimLit) };
  if (opts.rimFar !== undefined) own.uRimFar = { value: new THREE.Vector4(opts.rimFar.rgb[0], opts.rimFar.rgb[1], opts.rimFar.rgb[2], opts.rimFar.share) };
  if (pieces > 0) own.uPiece = pieceU;
  if (opts.pieceLook) own.uPieceLook = lookU;
  // The body's own lights: the lists' whole length, none of them lit until `inner` is called.
  if (opts.inner && opts.body !== 'solid') throw new Error('dressGlass: `inner` is for a solid body');
  const gleamAt = Array.from({ length: GLASS.innerMost }, () => new THREE.Vector4());
  const gleamAlong = Array.from({ length: GLASS.innerMost }, () => new THREE.Vector4());
  const gleamCount = { value: 0 };
  let lights: readonly GlassInnerLight[] = [];
  if (opts.inner) {
    own.uGleam = { value: gleamAt };
    own.uGleamAlong = { value: gleamAlong };
    own.uGleamCount = gleamCount;
    own.uGleamOwn = { value: new THREE.Vector4(...(opts.inner.own ?? [0, 0, 0]), opts.inner.own ? 1 : 0) };
  }
  // The small bodies' branch is taken only where a solid names one of its settings; a shell may name its floor alone.
  const bodied = opts.body === 'solid' && (opts.blur !== undefined || opts.rim !== undefined || opts.fire !== undefined || opts.milk !== undefined);
  const small = bodied || (opts.body === 'solid' && (opts.floorM !== undefined || opts.slabM !== undefined || opts.slabReachM !== undefined || opts.reachM !== undefined || opts.slabMirror !== undefined || opts.slabDew !== undefined));
  // A slab's further options are compiled only for a dress that names one of them (shaders.ts, slabMore).
  const slabMore = small && (opts.slabEdge?.fill !== undefined || opts.slabEdge?.band !== undefined || opts.slabLine?.sunSide !== undefined || opts.slabSparkle !== undefined);
  // The slab's rolled rim is compiled only for a dress that names it (shaders.ts, slabRoll), over the further options' text.
  const slabRoll = small && (opts.slabRoll !== undefined || opts.slabLine?.inward !== undefined);
  // The points upright on the screen are compiled only for a dress that names them (shaders.ts, slabUpright), over the further options' text.
  const slabUpright = small && opts.slabSparkle?.upright !== undefined;
  // The foot's line's own numbers are compiled only for a dress that names one of them (shaders.ts, slabFoot), over the other options' text.
  const slabFoot = small && (opts.slabLine?.footSun !== undefined || opts.slabLine?.footShare !== undefined || opts.slabLine?.footWidth !== undefined);
  const glassOwn: GlassOwn = { ...(opts.clear ? { clear: true } : {}), ...(opts.floorM !== undefined ? { floorM: opts.floorM } : {}), ...(opts.inner ? { gleam: GLASS.innerMost } : {}), ...(opts.body === 'shell' && opts.arrival !== undefined ? { arrival: true } : {}), ...(opts.pieceLook ? { pieceLook: true } : {}), ...(small && opts.seenWide !== undefined && opts.seenWide > 0 ? { wide: true } : {}), ...(small ? { small: true } : {}), ...(small && opts.bubbles ? { bubbles: true } : {}), ...(small && opts.bubbles?.light ? { bubbleLight: true } : {}), ...(small && opts.level ? { level: true } : {}), ...(small && opts.marks ? { marks: true } : {}), ...(small && opts.thinWall ? { thinWall: true } : {}), ...(small && opts.level && opts.mist ? { mist: true } : {}), ...(slabMore ? { slabMore: true } : {}), ...(slabRoll ? { slabRoll: true } : {}), ...(slabFoot ? { slabFoot: true } : {}), ...(slabUpright ? { slabUpright: true } : {}), ...(small && opts.arrival ? { smallArrival: true } : {}), ...(bodied ? { body: opts.milk?.lobes.length ?? 0 } : {}), ...(bodied && opts.fire ? { fire: true } : {}), ...(bodied && small && opts.fire && opts.arrival?.fire ? { fireMist: true } : {}), ...(opts.noDepth ? { card: true } : {}), ...(bodied && opts.milk?.tint ? { tint: true, unlit: opts.milk.unlit ?? 0 } : {}), ...(bodied && opts.milk?.flow ? { flow: opts.milk.flow } : {}), ...(bodied && opts.milk?.streak ? { streak: true } : {}), ...(bodied && opts.milk?.grey ? { grey: true } : {}) };
  if (small) {
    own.uSlabM = { value: opts.slabM ?? 0 };
    own.uSlabReach = { value: opts.slabReachM ?? GLASS.slabReachM };
    own.uOwnReach = { value: opts.reachM ?? GLASS.smallReachM };
    if (opts.seenWide !== undefined && opts.seenWide > 0) own.uSeenWide = { value: opts.seenWide };
    own.uSlabMirror = { value: opts.slabMirror ?? GLASS.slabMirror };
    own.uSlabDew = { value: opts.slabDew ?? GLASS.slabDew };
    own.uSlabNear = { value: opts.slabNear ?? 0 };
    own.uEdgeCover = { value: opts.edgeCoverPx ?? 0 };
    own.uSlabEdge = { value: new THREE.Vector3(opts.slabEdge?.share ?? 0, opts.slabEdge?.footShare ?? 1, opts.slabEdge?.times ?? 1) };
    own.uSlabLine = { value: new THREE.Vector4(opts.slabLine?.share ?? 0, opts.slabLine?.tilt ?? 0, opts.slabLine?.width ?? 1, opts.slabLine?.footTilt ?? 0) };
    own.uSlabLineMore = { value: new THREE.Vector2(opts.slabLine?.backShare ?? 1, opts.slabLine?.warm ?? 0) };
    if (slabFoot) own.uSlabFoot = { value: new THREE.Vector3(opts.slabLine?.footSun ?? 1, opts.slabLine?.footShare ?? opts.slabLine?.share ?? 0, opts.slabLine?.footWidth ?? opts.slabLine?.width ?? 1) };
    if (slabUpright) own.uSlabSparkUpMore = { value: opts.slabSparkle!.upright!.bands?.depth ?? 0 };
    if (slabRoll) own.uSlabRoll = { value: new THREE.Vector2(opts.slabRoll?.wet ?? 1, opts.slabLine?.inward ?? 0) };
    if (slabMore || slabRoll) {
      own.uSlabEdgeFill = { value: new THREE.Vector4(...(opts.slabEdge?.fill ?? [0, 0, 0]), opts.slabEdge?.fill ? 1 : 0) };
      own.uSlabBand = { value: new THREE.Vector3(opts.slabEdge?.band?.share ?? 0, opts.slabEdge?.band?.tilt ?? 0, opts.slabEdge?.band?.width ?? 1) };
      own.uSlabSun = { value: new THREE.Vector4(opts.slabLine?.sunSide?.amount ?? 0, opts.slabLine?.sunSide?.tight ?? 1, opts.slabLine?.sunSide?.also?.share ?? 0, THREE.MathUtils.degToRad(opts.slabLine?.sunSide?.also?.turnDeg ?? 0)) };
      own.uSlabSpark = { value: new THREE.Vector4(opts.slabSparkle?.amount ?? 0, opts.slabSparkle?.cellM ?? 1, opts.slabSparkle?.share ?? 0, opts.slabSparkle?.size ?? 0) };
      own.uSlabSparkMore = { value: new THREE.Vector3(opts.slabSparkle?.depthM ?? 0, opts.slabSparkle?.sky ?? 0, opts.slabSparkle?.least ?? 1) };
      own.uSlabSparkTop = { value: new THREE.Vector2(opts.slabSparkle?.top?.cells ?? 1, opts.slabSparkle?.top?.times ?? 1) };
      own.uSlabSparkTall = { value: opts.slabSparkle?.tall ?? 1 };
    }
    own.uSmallGlint = { value: new THREE.Vector4(opts.glint?.gain ?? 0, opts.glint?.tight ?? 1, opts.glint?.crest?.gain ?? 0, opts.glint?.crest?.tight ?? 1) };
    if (opts.level) {
      own.uLevel = { value: new THREE.Vector4(0, 0, 0, 0) };
      own.uLevelLook = { value: new THREE.Vector4(opts.level.lens, opts.level.top, opts.level.line, opts.level.dark) };
      own.uLevelFine = { value: new THREE.Vector3(opts.level.fine?.cells ?? 1, opts.level.fine?.size ?? 0, opts.level.fine?.gain ?? 0) };
      own.uLevelRing = { value: new THREE.Vector3(opts.level.fine?.ring ?? 0, opts.level.fine?.dot ?? 1, opts.level.fine?.day ?? 0) };
      own.uLevelTint = { value: new THREE.Vector3(...(opts.level.lit?.tint ?? [1, 1, 1])) };
      own.uLevelLit = { value: new THREE.Vector3(opts.level.lit?.sky ?? 0, opts.level.lit?.sun ?? 0, opts.level.lit?.share ?? 0) };
      own.uLevelSun = { value: new THREE.Vector2(opts.level.gather?.gain ?? 0, opts.level.gather?.tight ?? 1) };
      own.uLevelEdge = { value: new THREE.Vector3(opts.level.edge?.lean ?? 0, opts.level.edge?.shine ?? 0, opts.level.edge?.wide ?? 1) };
    }
    if (opts.level && opts.mist) {
      own.uMist = { value: new THREE.Vector4(0, 0, opts.mist.cellM, opts.mist.period) };
      own.uMistFall = { value: new THREE.Vector4(opts.mist.fallM, opts.mist.high, opts.mist.from, opts.mist.whole) };
      own.uMistLook = { value: new THREE.Vector3(opts.mist.sky, opts.mist.sun, opts.mist.most) };
    }
    if (opts.thinWall) own.uSmallWall = { value: new THREE.Vector4(opts.thinWall.sharp, opts.thinWall.at, opts.thinWall.wide, opts.thinWall.share) };
    if (opts.marks) {
      const m = opts.marks, rad = Math.PI / 180;
      let low = Infinity, high = -Infinity;
      for (let k = 1; k < mesh.positions.length; k += 3) { low = Math.min(low, mesh.positions[k]!); high = Math.max(high, mesh.positions[k]!); }
      own.uMarks = { value: new THREE.Vector4(low + m.from * (high - low), low + m.to * (high - low), m.gaps, m.every) };
      own.uMarkAt = { value: new THREE.Vector4(Math.sin(m.startDeg * rad), Math.cos(m.startDeg * rad), Math.sin(m.shortDeg * rad), Math.sin(m.longDeg * rad)) };
      own.uMarkLook = { value: new THREE.Vector4(m.width, m.share, m.pale, 0) };
    }
    if (opts.bubbles) {
      const b = opts.bubbles;
      own.uSmallBubble = { value: [0, 1, 2, 3].map((k) => new THREE.Vector4(...(b.at[k] ?? [0, 0, 0, 0]))) };
      own.uSmallBubbleLook = { value: new THREE.Vector4(b.gain, b.fill, b.rim, b.tight) };
      own.uSmallBubbleStill = { value: opts.fire?.swirl && FIRE_SWIRL.flow > 0 ? 1 : 0 }; // with a swirl that flows the bubbles stand with it (shaders.ts)
      if (b.light) own.uSmallBubbleLight = { value: new THREE.Vector2(b.light.sky, b.light.sun) };
    }
    own.uSlabRipple = { value: new THREE.Vector3(opts.slabRipple?.slope ?? 0, opts.slabRipple?.waveM ?? 1, opts.slabRipple?.reachM ?? 1) };
    own.uSlabDrops = { value: new THREE.Vector4(opts.slabDrops?.ringM ?? 1, opts.slabDrops?.radiusM ?? 1, opts.slabDrops?.slope ?? 0, opts.slabDrops?.clear ?? 0) };
    own.uSlabFill = { value: new THREE.Vector4(opts.slabFill?.[0] ?? 0, opts.slabFill?.[1] ?? 0, opts.slabFill?.[2] ?? 0, 1) };
  }
  const inverse = new THREE.Matrix4();
  const spot = new THREE.Vector3();
  if (bodied) {
    own.uBodyRead = { value: new THREE.Vector4(opts.blur ?? 0, GLASS.bodyLod, opts.rim ?? 1, opts.fire?.dome ?? 0) };
    own.uBodyThin = { value: opts.rimThin ?? 1 };
    own.uBodyTube = { value: new THREE.Vector4(opts.tube?.inShare ?? 0, opts.tube?.amount ?? 0, opts.tube?.wideShare ?? 1, opts.tube?.bandShare ?? 0) };
    own.uTubeSun = { value: opts.tube?.sunShare ?? 1 };
    own.uBodyForm = { value: new THREE.Vector4(opts.milk?.billow ?? 0, opts.milk && opts.tube?.lobes ? opts.tube.widthM ?? 0 : 0, opts.tube?.footShare ?? 1, opts.tube?.sideLean ?? 0) };
    if (opts.milk) own.uBodyLobe = { value: new THREE.Vector4(opts.tube?.lobes?.centreTimes ?? 1, opts.tube?.lobes?.radiusTimes ?? 1, opts.tube?.lobes?.joinM ?? 1, opts.milk.shade ?? 0) };
    if (opts.fire) {
      const f = opts.fire;
      own.uFire = { value: new THREE.Vector4(...f.rgb, f.radiusM) };
      own.uFireBody = { value: new THREE.Vector4(f.bodyShare, f.skinShare, f.skinTimes, f.low) };
      own.uFireLook = { value: new THREE.Vector4(f.reach, f.root, f.glint, f.glintPower) };
      own.uFireMore = { value: new THREE.Vector4(f.climb, f.ballRim, f.ballRimThin, f.rootReach) };
      own.uFireCore = { value: new THREE.Vector3(f.coreReach ?? 0, f.coreLeast ?? 1, f.coreDeep ?? 0) };
      own.uFireGold = { value: new THREE.Vector3(...(f.gold ?? [0, 0, 0])) };
      own.uFireCoreAt = { value: new THREE.Vector3(...(f.coreAt ?? [0, 0, 0])) };
      own.uFireArms = { value: new THREE.Vector3(f.arms?.count ?? 0, f.arms?.share ?? 0, f.arms?.turn ?? 0) };
      own.uFireSwirl = { value: new THREE.Vector4(f.swirl?.amount ?? 0, f.swirl?.threads[0] ?? 0, f.swirl?.threads[1] ?? 0, f.swirl?.white ?? 0) };
      own.uFireSwirlTint = { value: new THREE.Vector4(...(f.swirl?.tint ?? [1, 1, 1]), f.swirl?.ridge ?? 2) };
      own.uFireSwirlFlow = { value: new THREE.Vector2(0, f.swirl ? FIRE_SWIRL.flow / (FIRE_SWIRL.arms[0] * FIRE_SWIRL.twist[0]) : 0) }; // .x: the loop's share, set at each draw; .y: the run a loop in e-folds (shaders.ts)
      own.uFireRayLine = { value: new THREE.Vector2(f.rayLine?.amount ?? 0, f.rayLine?.thin ?? 0) };
      own.uFireWall = { value: new THREE.Vector4(f.wall?.in ?? 0, f.wall?.rise ?? 0, f.wall?.topIn ?? 0, f.wall?.top ?? 0) };
      own.uFireWallTint = { value: new THREE.Vector3(...(f.wall?.tint ?? [1, 1, 1])) };
      own.uFireEdge = { value: new THREE.Vector4(f.raySide ?? 0, f.coreUnturned ?? 0, f.mirror ?? 1, f.under ?? 0) }; // .y: the core's place unturned (it was the rays' dark edge, given back Dec 7, 2026, and read by no shader until Dec 9)
      own.uFireRay = { value: new THREE.Vector2(f.rootPale ?? 0, f.rootEdge ?? 0) };
    }
    if (opts.milk) {
      own.uMilkLobe = { value: opts.milk.lobes.map((lobe) => new THREE.Vector4(...lobe)) };
      own.uMilk = { value: new THREE.Vector4(opts.milk.sigmaPerM, opts.milk.tileM, opts.milk.noise, opts.milk.bright) };
      own.uMilkLook = { value: new THREE.Vector4(opts.milk.cover, opts.milk.sun, opts.milk.thinBright ?? 0, opts.milk.facet ?? 0) };
      own.uMilkEven = { value: opts.milk.sunEven ?? 0 };
      if (opts.milk.tint) { own.uMilkTint = { value: new THREE.Vector4(...opts.milk.tint, opts.milk.litPerM ?? 0) }; own.uMilkHeart = { value: new THREE.Vector4(...(opts.milk.heart ?? [0, 0, 0, 1])) }; }
      own.uMilkNear = { value: opts.milk.near ?? 0 };
      if (opts.milk.flow) own.uMilkClimb = { value: 0 };
      if (opts.milk.flow) own.uMilkWisp = { value: new THREE.Vector4(...(opts.milk.wisp ?? [0, 0, 1, 1])) };
      if (opts.milk.streak) own.uMilkStreak = { value: new THREE.Vector4(...opts.milk.streak) };
      if (opts.milk.grey) own.uMilkGrey = { value: opts.milk.grey };
      own.uMilkFill = { value: new THREE.Vector4(...(opts.milk.fill ?? [GLASS.milkFill.zenith * GLASS.milkFill.gain, GLASS.milkFill.horizon * GLASS.milkFill.gain, GLASS.milkFill.sea * GLASS.milkFill.gain]), opts.milk.rimSoft ?? 0) };
      own.uInvModelOwn = { value: inverse };
    }
  }
  const mirrorCoverPx = small ? opts.edgeCoverPx ?? 0 : 0;
  // A dress that names `arrival`: its forming's uniforms (whole until `arrival()` says otherwise), the mirror's own
  // cover figure (the sea's image takes the forming by its alpha, so while the body forms it is drawn with one even
  // where the dress asked no edge cover), and the blend of a forming draw (the colour times its cover over what is behind).
  const arrives = small && opts.arrival !== undefined;
  // A shell that names `arrival`: the large cloud's own forming, by its one uniform (how far the glass is clear, the
  // body's opacity, the front's spread); whole until `arrival()` says otherwise.
  const shellArrives = opts.body === 'shell' && opts.arrival !== undefined;
  if (opts.body === 'shell' && opts.reachM !== undefined) own.uReach = { value: opts.reachM }; // a shell's own reach: its own uniform stands in place of the shared one in its own materials alone
  if (shellArrives) own.uArrival = { value: new THREE.Vector3(1, 1, opts.arrival?.spread ?? GLASS.arrival.spread) };
  const forming = { glass: 1, opacity: 1, disc: 0 };
  const mirrorCover = { value: -mirrorCoverPx };
  // A whole body's blend: none by name where it is drawn plain, three's own where it is drawn with alpha (a cut mirror, a soft outline).
  const unblended = (transparent: boolean): THREE.Blending => (transparent ? THREE.NormalBlending : THREE.NoBlending);
  const FORMING_BLEND = { blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor, blendSrcAlpha: THREE.OneFactor, blendDstAlpha: THREE.OneMinusSrcAlphaFactor };
  if (arrives) {
    own.uSmallArrival = { value: new THREE.Vector4(1, 0, 1, opts.arrival?.plain ? 0 : opts.arrival?.spread ?? GLASS.smallArrival.spread) };
    own.uSmallArrivalLook = { value: new THREE.Vector4(opts.arrival?.cover ?? GLASS.smallArrival.cover, opts.arrival?.sun ?? GLASS.smallArrival.sun, GLASS.smallArrival.sunFloor, opts.arrival?.plain ? 0 : opts.arrival?.radiusM ?? 0) };
    own.uSmallGrain = { value: new THREE.Vector4(...(opts.arrival?.grain ?? GLASS.smallArrival.grain)) };
    own.uSmallDisc = { value: new THREE.Vector4() };
    own.uSmallCover = { value: new THREE.Vector3(...(opts.arrival?.disc ?? GLASS.smallArrival.disc), opts.arrival?.edgeFloor ?? GLASS.smallArrival.edgeFloor) };
    own.uSmallThin = { value: opts.arrival?.thin ?? 0 };
    if (bodied && opts.fire && opts.arrival?.fire) {
      const f = opts.arrival.fire; own.uSmallFireMist = { value: new THREE.Vector4(f[0], f[1], f[2], f[3]) }; own.uSmallFireLit = { value: new THREE.Vector3(f[4], f[5], f[6]) }; own.uSmallFireRing = { value: new THREE.Vector3(f[7], f[8], f[9]) };
    }
    const fillShare = GLASS.milkFill.gain * GLASS.smallArrival.fill;
    own.uSmallArrivalFill = { value: new THREE.Vector3(...(opts.arrival?.fill ?? [GLASS.milkFill.zenith * fillShare, GLASS.milkFill.horizon * fillShare, GLASS.milkFill.sea * fillShare])) };
  }
  // A slab's top by picture: its own uniforms, for the eye's pass alone and only where the dress names it. Its white is the scene's (uRing.x: white after the exposure).
  const top: Uniforms | null = opts.slabTop ? {
    uSlabTopNormal: { value: opts.slabTop.normal }, uSlabTopLines: { value: opts.slabTop.lines }, uSlabTopUv: { value: opts.slabTop.uv },
    uSlabTopTilt: { value: new THREE.Vector2(...opts.slabTop.tilt) }, uSlabTopPx: { value: opts.slabTop.linePx },
    uSlabTopBell: { value: new THREE.Vector3(opts.slabTop.bellTexels, ...opts.slabTop.size) }, uSlabTopLine: { value: new THREE.Vector4(...opts.slabTop.line) },
    uSlabTopWhite: { value: new THREE.Vector2(1, 0) },
    ...(opts.slabTop.light ? { uSlabTopLight: { value: opts.slabTop.light.picture }, uSlabTopLightMost: { value: new THREE.Vector2(opts.slabTop.light.most, opts.slabTop.light.lineLeast ?? 0) }, uSlabTopGlow: { value: opts.slabTop.light.glow ?? new THREE.Vector3() }, ...(opts.slabTop.light.wallDay ? { uSlabWallDay: { value: new THREE.Vector3(opts.slabTop.light.wallDay.share, opts.slabTop.light.wallDay.from, opts.slabTop.light.wallDay.to) }, ...(opts.slabTop.light.wallDay.lit ? { uSlabWallLit: { value: new THREE.Vector3(...opts.slabTop.light.wallDay.lit.keep) }, uSlabWallLitAt: { value: new THREE.Vector2(opts.slabTop.light.wallDay.lit.from, opts.slabTop.light.wallDay.lit.to) } } : {}) } : {}) } : {}),
  } : null;
  // A body cut at the water's level: one uniform, for the eye's pass and the mirror's, only where the dress names it.
  const cut: Uniforms | null = opts.waterCut ? { uWaterCut: { value: new THREE.Vector2(opts.waterCut.levelM, opts.waterCut.softPx) } } : null;
  const made = new WeakMap<Uniforms, Record<GlassPass, THREE.ShaderMaterial>>();
  const all: THREE.ShaderMaterial[] = [];
  const mk = (o: THREE.ShaderMaterialParameters) => { const m = new THREE.ShaderMaterial(o); m.name = `dress-${opts.name ?? 'glass'}-${opts.body}-${opts.grade}`; m.toneMapped = false; if (opts.noDepth) m.depthWrite = false; if (opts.inside) m.depthFunc = THREE.GreaterDepth; all.push(m); return m; };
  const materials = (u: Uniforms) => {
    let m = made.get(u);
    if (!m) {
      const uniforms = { ...u, ...own };
      const topOwn: GlassOwn = top ? { ...glassOwn, slabTop: true, ...(opts.slabTop?.light ? { slabLight: true } : {}), ...(opts.slabTop?.light?.wallDay ? { slabWallDay: true } : {}), ...(opts.slabTop?.light?.wallDay?.lit ? { slabWallLit: true } : {}) } : glassOwn;
      const eyeOwn: GlassOwn = cut ? { ...topOwn, waterCut: 'eye' } : topOwn;
      const eyeUniforms = top ? { ...uniforms, ...top, uSlabTopWhite: u.uRing ?? top.uSlabTopWhite } : uniforms;
      // A cut body's mirror hands out its waterline as alpha (shaders.ts, WATER_CUT_MIRROR): it is drawn with the blend and holds the cut's uniform beside its own.
      const cutMirror = (material: THREE.ShaderMaterial): THREE.ShaderMaterial => { if (cut) { material.transparent = true; material.uniforms = { ...material.uniforms, ...cut }; } return material; };
      m = {
        'glass-back': mk({ vertexShader: GLASS_VERT, fragmentShader: BACK_FRAG, side: THREE.BackSide, ...pieced, ...(pieces > 0 ? { uniforms: { uPiece: pieceU, ...(opts.pieceLook ? { uPieceLook: lookU } : {}) } } : {}) }),
        glass: mk({ vertexShader: GLASS_VERT, fragmentShader: glassFrag(GRADE[opts.grade], false, opts.body, false, eyeOwn), uniforms: cut ? { ...eyeUniforms, ...cut } : eyeUniforms, ...pieced, ...(arrives || shellArrives ? FORMING_BLEND : {}) }),
        // The mirror is drawn before the picture behind the glass is: a small body's own cover at its outline reads that
        // picture, which in this pass still holds the frame before (a frame after another was not the frame drawn fresh:
        // twice-same caught it). So the mirror's small body takes no cover of that kind; every other body's uniforms are the same object as before.
        // Its outline in the sea is softened by the blend instead: with an edge cover asked, the mirror's material is drawn
        // with alpha and hands out the share of the pixel it covers (uEdgeCover with a minus before it: the same width in pixels; MIRROR_COVER).
        mirror: cutMirror(mk({ vertexShader: GLASS_VERT, fragmentShader: glassFrag(GRADE.light, false, opts.body, false, cut ? { ...glassOwn, waterCut: 'mirror' } : glassOwn), side: THREE.BackSide, transparent: mirrorCoverPx > 0, uniforms: 'uEdgeCover' in own ? { ...uniforms, uEdgeCover: mirrorCover } : uniforms, ...pieced })),
      };
      if (shellArrives) Object.assign(m.mirror, FORMING_BLEND); // a forming shell's image in the sea blends by its cover too
      if (arrives || shellArrives) { m.glass.blending = THREE.NoBlending; m.mirror.blending = unblended(m.mirror.transparent); } // as the first whole draw leaves them: the door links the program the frames draw
      made.set(u, m);
    }
    return m;
  };
  // The grown ring's material, made only for a dress that asks one: the scene's own text under GLASS_RING, the body's
  // own uniforms (its cover with them), behind the first draw, no depth written, laid by its constant share; the
  // target's alpha is left as it is.
  const ringPx = opts.edgeRingPx ?? 0;
  const ringShift = { value: new THREE.Vector2() };
  const ringMade = new WeakMap<Uniforms, THREE.ShaderMaterial>();
  const ringOf = (u: Uniforms): THREE.ShaderMaterial => {
    let m = ringMade.get(u);
    if (!m) {
      m = mk({ vertexShader: GLASS_VERT, fragmentShader: glassFrag(GRADE[opts.grade], false, opts.body, false, glassOwn), uniforms: { ...u, ...own, uRingShift: ringShift }, defines: { ...(pieced.defines ?? {}), GLASS_RING: 1 }, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: GLASS.ring.back, polygonOffsetUnits: GLASS.ring.back, blending: THREE.CustomBlending, blendSrc: THREE.SrcAlphaFactor, blendDst: THREE.OneMinusSrcAlphaFactor, blendSrcAlpha: THREE.ZeroFactor, blendDstAlpha: THREE.OneFactor });
      ringMade.set(u, m);
    }
    return m;
  };
  const object = new THREE.Mesh(geometry);
  object.frustumCulled = false; object.matrixAutoUpdate = false; object.matrixWorldAutoUpdate = false;
  const scene = new THREE.Scene(); scene.matrixWorldAutoUpdate = false; scene.add(object);

  function draw(pass: { name: string; camera: THREE.Camera; frame?: { motionBars: number; reducedMotion?: boolean } }, model: ArrayLike<number> | THREE.Matrix4, places?: readonly (ArrayLike<number> | THREE.Matrix4)[], looks?: readonly (readonly [number, number] | undefined)[]): boolean {
    if (looks && !opts.pieceLook) throw new Error('GlassDress.draw: looks given for pieces, but the dress named no `pieceLook`');
    if (places && pieces === 0) throw new Error('GlassDress.draw: places given for pieces, but the mesh names none (GlassMesh.piece)');
    const u = live.get(renderer);
    const as = pass.name === GLASS_OVER_PASS ? 'glass' : (pass.name as GlassPass);
    if (!u || !GLASS_PASSES.includes(as)) return false;
    for (let i = 0; i < pieces; i++) {
      const place = places?.[i];
      if (!place) pieceU.value[i].identity(); else if (place instanceof THREE.Matrix4) pieceU.value[i].copy(place); else pieceU.value[i].fromArray(place);
      const look = looks?.[i];
      lookU.value[i].set(look?.[0] ?? 1, look?.[1] ?? 1);
    }
    // The swirl's own flow (shaders.ts, uFireSwirlFlow): the loop's share by the frame's bars; reduced motion runs it over two loops (kit/spec/MOTION.md 2.4: swirls at half speed; as the vapour's loop, pipeline.ts).
    // A pass that carries no frame draws the loop's start.
    const flow = own.uFireSwirlFlow?.value as THREE.Vector2 | undefined;
    if (flow && flow.y > 0) flow.x = ((((pass.frame?.motionBars ?? 0) / ((pass.frame?.reducedMotion === true ? 2 : 1) * MOTION.loopBars)) % 1) + 1) % 1;
    object.material = materials(u)[as];
    if (arrives) {
      // A body with a ball behind it is thinned inside the ball, so it blends as a forming body does, whole or not.
      (own.uSmallDisc!.value as THREE.Vector4).w = as === 'glass' ? forming.disc : 0;
      const whole = forming.glass >= 1 && forming.opacity >= 1 && !(as === 'glass' && forming.disc > 0);
      // Whole, the body is drawn with no blend by NAME (NoBlending), not as a plain material: three writes a word into a
      // plain material's program that an arriving one's has not, and the arrival then linked every text a second time.
      if (as === 'glass') { object.material.blending = whole ? THREE.NoBlending : THREE.CustomBlending; object.material.transparent = !whole; }
      if (as === 'mirror') { mirrorCover.value = -(whole ? mirrorCoverPx : Math.max(mirrorCoverPx, GLASS.smallArrival.mirrorPx)); object.material.transparent = mirrorCoverPx > 0 || !whole || cut !== null; object.material.blending = unblended(object.material.transparent); }
    }
    if (shellArrives && (as === 'glass' || as === 'mirror')) {
      // A forming shell puts out its colour times its cover, and blends; whole, it is drawn as it always was.
      const whole = forming.glass >= 1 && forming.opacity >= 1;
      object.material.transparent = !whole || (as === 'mirror' && cut !== null); object.material.blending = whole ? unblended(object.material.transparent) : THREE.CustomBlending;
    }
    if (model instanceof THREE.Matrix4) object.matrix.copy(model); else object.matrix.fromArray(model);
    object.matrixWorld.copy(object.matrix);
    if (opts.milk) inverse.copy(object.matrix).invert();
    // A model drawn at a scale, where the dress asks it (`sized`). Two lengths of the dress stand in the world about places the model moves (shaders.ts): the fire's clear ball's radius (`fRb`, about the
    // model's own middle) and each soft mass's radius of the vapour (`ms`, its middle by the model). Each goes by the model's scale, as the lights' radii below do (a model's scale is even). A model with
    // no scale (a turn alone: 1 to the last bit or two) keeps both as they were made, to the bit.
    if (opts.sized && (opts.fire || opts.milk)) {
      const e = object.matrix.elements, s = Math.hypot(e[0], e[1], e[2]), times = Math.abs(s - 1) < 1e-9 ? 1 : s;
      if (opts.fire) (own.uFire!.value as THREE.Vector4).w = opts.fire.radiusM * times;
      if (opts.milk) { const masses = own.uMilkLobe!.value as THREE.Vector4[]; opts.milk.lobes.forEach((lobe, n) => { masses[n].w = lobe[3] * times; }); }
    }
    if (opts.inner) {
      // The lights stand in the model's space: their middles go by the model, their half-lengths by its turn and
      // scale, their radii by its scale (the length of its first column: a model's scale is even).
      const e = object.matrix.elements, scale = Math.hypot(e[0], e[1], e[2]);
      gleamCount.value = lights.length;
      lights.forEach((light, i) => {
        spot.set(light.at[0], light.at[1], light.at[2]).applyMatrix4(object.matrix);
        gleamAt[i].set(spot.x, spot.y, spot.z, light.radiusM * scale);
        spot.set(light.along?.[0] ?? 0, light.along?.[1] ?? 0, light.along?.[2] ?? 0).transformDirection(object.matrix).multiplyScalar(Math.hypot(light.along?.[0] ?? 0, light.along?.[1] ?? 0, light.along?.[2] ?? 0) * scale);
        gleamAlong[i].set(spot.x, spot.y, spot.z, light.amount);
      });
    }
    renderer.render(scene, pass.camera);
    if (opts.glowBed && as === 'glass') GLOW_BED.push({ geometry: object.geometry, model: object.matrix.clone(), camera: pass.camera, near: opts.glowBed === 'near' });
    if (ringPx > 0 && as === 'glass') {
      // A forming body's grown ring reaches as far as the body has formed (the lesser of its glass and its opacity):
      // none while the glass has not begun to clear, whole on the whole body, so the ring grows with the body and
      // never arrives in one frame (fault 374: skipped while forming, it stood whole on the frame the move ended).
      const reachPx = ringPx * Math.min(forming.glass, forming.opacity);
      if (reachPx <= 0) return true;
      const size = u.uRT.value as THREE.Vector2;
      object.material = ringOf(u);
      for (const [x, y] of GLASS.ring.shifts) {
        ringShift.value.set((2 * x * reachPx) / size.x, (2 * y * reachPx) / size.y);
        renderer.render(scene, pass.camera);
      }
    }
    return true;
  }

  function inner(list: readonly GlassInnerLight[]): void {
    if (!opts.inner) throw new Error('GlassDress.inner: the dress named no `inner`');
    if (list.length > GLASS.innerMost) throw new Error(`GlassDress.inner: ${list.length} lights, the most is ${GLASS.innerMost}`);
    lights = list;
  }

  // The door: how many of the dress's materials it has met, by the pipeline's uniforms they were made from.
  const warmMet = new WeakMap<Uniforms, Set<THREE.ShaderMaterial>>();
  function warmBuffers(pass?: string): boolean {
    const u = live.get(renderer);
    if (!u) return true;
    const as = pass === GLASS_OVER_PASS ? 'glass' : pass;
    const m = materials(u), met = warmMet.get(u) ?? new Set<THREE.ShaderMaterial>();
    const left = GLASS_PASSES.filter((name) => !as || name === as).flatMap((name) => [m[name], ...(name === 'glass' && ringPx > 0 ? [ringOf(u)] : [])]).filter((one) => !met.has(one));
    if (left.length === 0) return false;
    const keep = { autoClear: renderer.autoClear, start: geometry.drawRange.start, count: geometry.drawRange.count };
    renderer.autoClear = false; geometry.setDrawRange(0, 0);
    try { object.material = left[0]!; renderer.render(scene, WARM_CAMERA); } finally { geometry.setDrawRange(keep.start, keep.count); renderer.autoClear = keep.autoClear; }
    warmMet.set(u, met.add(left[0]!));
    return true;
  }

  let gone = false; // a dress let go twice gives its share of the geometry back once
  function dispose(): void { if (!gone && (kept.dresses -= 1) === 0) { SHARED.delete(mesh); geometry.dispose(); } gone = true; for (const m of all) m.dispose(); all.length = 0; }
  function rimTimes(times: number): void {
    const t = Math.max(1, times);
    if (own.uBodyRead) (own.uBodyRead.value as THREE.Vector4).z = (opts.rim ?? 1) * t;
    if (own.uSlabFill) (own.uSlabFill.value as THREE.Vector4).w = t;
  }
  function level(heightM: number, leanX: number, leanZ: number, radiusM: number): void {
    if (!own.uLevel) throw new Error('GlassDress.level: the dress named no `level`');
    (own.uLevel.value as THREE.Vector4).set(heightM, leanX, leanZ, Math.max(0, radiusM));
  }
  function bubbles(at: readonly (readonly [number, number, number, number])[]): void {
    if (!own.uSmallBubble) throw new Error('GlassDress.bubbles: the dress named no `bubbles`');
    (own.uSmallBubble.value as THREE.Vector4[]).forEach((v, k) => v.set(...(at[k] ?? ([0, 0, 0, 0] as const))));
  }
  function mist(amount: number, turn: number): void {
    if (!own.uMist) throw new Error('GlassDress.mist: the dress named no `mist` with a `level`');
    const u = own.uMist.value as THREE.Vector4;
    u.x = Math.min(1, Math.max(0, amount)); u.y = turn;
  }
  function arrival(glass: number, vapour: number, opacity: number): void {
    const unit = (x: number) => Math.min(1, Math.max(0, x));
    // A shell has no vapour of its own: the glass's share and the body's opacity are all its forming reads.
    if (shellArrives) { forming.glass = unit(glass); forming.opacity = unit(opacity); (own.uArrival!.value as THREE.Vector3).set(forming.glass, forming.opacity, opts.arrival?.spread ?? GLASS.arrival.spread); return; }
    if (!arrives) throw new Error('GlassDress.arrival: the dress named no `arrival`');
    forming.glass = unit(glass); forming.opacity = unit(opacity);
    const set = own.uSmallArrival!.value as THREE.Vector4;
    // A plain body: the text eases the share it is handed (with no spread, by the smooth step alone); it is handed the share whose ease is the stage's own number.
    const share = opts.arrival?.plain ? plainShare : (x: number) => x;
    set.x = share(forming.glass); set.y = share(unit(vapour)); set.z = forming.opacity;
  }
  function disc(x: number, y: number, z: number, radiusM: number): void {
    if (!arrives) return;
    (own.uSmallDisc!.value as THREE.Vector4).set(x, y, z, 0); forming.disc = radiusM;
  }
  function milkLight(bright: number, cover: number, sun: number, shade: number, fill: readonly [number, number, number], tint?: readonly [number, number, number]): void {
    if (!own.uMilk) return;
    if (tint && own.uMilkTint) { const of = own.uMilkTint.value as THREE.Vector4; of.x = tint[0]; of.y = tint[1]; of.z = tint[2]; }
    (own.uMilk.value as THREE.Vector4).w = bright; (own.uMilkLook!.value as THREE.Vector4).x = cover; (own.uMilkLook!.value as THREE.Vector4).y = sun;
    (own.uBodyLobe!.value as THREE.Vector4).w = shade; const to = own.uMilkFill!.value as THREE.Vector4; to.x = fill[0]; to.y = fill[1]; to.z = fill[2];
  }
  function milkClimb(tiles: number): void {
    if (own.uMilkClimb) own.uMilkClimb.value = tiles;
  }
  function fireLight(share: number): void {
    if (!opts.fire) return;
    const to = own.uFire!.value as THREE.Vector4, rgb = opts.fire.rgb; to.x = rgb[0] * share; to.y = rgb[1] * share; to.z = rgb[2] * share;
  }
  return { draw, dispose, inner, rimTimes, level, bubbles, mist, arrival, disc, milkLight, milkClimb, fireLight, warmBuffers };
}
