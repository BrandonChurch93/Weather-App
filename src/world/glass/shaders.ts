// Glass: one code path, three routes of its own (kit/03-METHOD.md, part 1).
// Guarded maths only: no bare pow, normalize, asin, acos or atan (kit/03-METHOD.md, part 16).
import { GUARD } from '../shared/glsl';
import { ENV_PANO } from '../light/env';
import { VAPOUR } from './vapour';
import { FIRE_SWIRL, FIRE_WALL, GLASS } from './settings';

// With GLASS_PIECES defined (a dressed mesh that names pieces, ./dress.ts) each vertex stands at the model's place
// times its own piece's: one mesh, one draw, its pieces moved by the frame. Without it nothing is read but the model.
// The grown ring (the lead's ruling of Dec 6, 2026, 2:02 AM MT, fault 97, way B: the small bodies' pass has one sample
// a pixel and more samples on the target cost 2.3 times the frame). A dress that asks (`edgeRingPx`, ./dress.ts) is
// drawn again a few times after its own draw, each copy moved by a share of a pixel (uRingShift, clip units; compiled
// only under GLASS_RING, so every other program's text is what it was), a little behind its first draw and writing no
// depth: a copy shows only outside the body's own outline, where it lays the body's own edge colour (never over white
// after the exposure, RING_OUT: a line many times white would stay white at a quarter's share and the body would only
// grow) at a constant share (uRing.y). The copies that reach a pixel grow fewer with the distance from the outline, so
// the ring falls to nothing across about `edgeRingPx` pixels.
export const GLASS_VERT = /* glsl */ `
attribute float aRadius;
#ifdef GLASS_PIECES
attribute float aPiece; uniform mat4 uPiece[GLASS_PIECES];
#endif
#ifdef GLASS_PIECE_LOOK
uniform vec2 uPieceLook[GLASS_PIECES]; varying vec2 vPieceLook;
#endif
varying vec3 vWp, vN; varying float vR;
#ifdef GLASS_RING
uniform vec2 uRingShift;
#endif
void main(){
#ifdef GLASS_PIECE_LOOK
  vPieceLook = uPieceLook[int(aPiece + 0.5)];
#endif
#ifdef GLASS_PIECES
  mat4 own = modelMatrix * uPiece[int(aPiece + 0.5)];
#else
  mat4 own = modelMatrix;
#endif
  vec4 wp = own * vec4(position, 1.0);
  vWp = wp.xyz; vN = mat3(own) * normal; vR = aRadius;
  gl_Position = projectionMatrix * viewMatrix * wp;
#ifdef GLASS_RING
  gl_Position.xy += uRingShift * gl_Position.w;
#endif
}`;

export const BACK_FRAG = /* glsl */ `
${GUARD}
varying vec3 vWp, vN; varying float vR;
void main(){ gl_FragColor = vec4(safeNormalize(vN), length(vWp - cameraPosition)); }`;

// The solid body as it stands for every large solid (the sun's ball, the moon, the ring): unchanged by the small bodies' glass below.
const SOLID_BODY = /* glsl */ `  // A body with no hollow: in by the near face, across the glass, out by the far face of the ball that fits it here.
  vec3 C = vWp - N * R;
  vec3 dg = refract(V, N, 1.0 / uIor);
  float chord = 2.0 * R * max(dot(-N, dg), 0.0);
  vec3 P2 = vWp + dg * chord; vec3 N2 = safeNormalize(P2 - C);
  vec3 dout = refract(dg, -N2, uIor);
  if(dot(dout, dout) < 0.5) dout = reflect(dg, -N2);
  float path = chord; float F2 = 0.0; vec3 refl2 = vec3(0.0);
#if ROUTE == 1
  vec3 trans = env(dout);
#else
  vec2 uvs = proj(P2 + dout * uReach);
  vec3 trans = inFrame(uvs) ? texture2D(uBehind, uvs).rgb : beyond(uvs, dout);
#endif
  // sunLine by the path again: the path is shortest for the ray that grazes the outline, and the line stands there.
  float chordEdge = 2.0 * R * sqrt(1.0 - 1.0 / (uIor * uIor));
  float sunShare = safePow(clamp((2.0 * R - chord) / max(2.0 * R - chordEdge, 1e-6), 0.0, 1.0), uSunLine.w);
  float skyShare = sunShare;
`;

// The small bodies' glass (lead's ruling D80; the family's builder keeps it). A solid that knows three things more:
// its true radius under the floor (the floor is the dress's named setting), a slab where the ball that fits a face is
// thicker than the body (in at one face, across the thickness, out by the parallel face, so the leaving ray keeps the
// entering direction and the body shows what is under and behind it, shifted a little), and a reach of its own for
// each of the two ways out. Its tint is what the glass takes along the path it truly crosses.
// The small solid's read of the picture behind it, and the same for a ball that holds a small upright picture of a wide
// field (the dress's seenWide; the Moon screen's ball, the lead's ruling D672 of Dec 12, 2026): the sight leaves bent
// away from the ball's middle by uSeenWide times the bend the glass gave it toward the middle (a slab never). The wide
// sight reads the picture only well inside the frame and goes to the sky's soft copy and the sea under it toward the
// frame's side (GLASS.wideJoin, a share of the frame; GLASS.wideSoft, how soft that copy is read): turned over at the
// frame's foot, the picture put the rings of the sea under the ball into the ball's foot as a pale oval, and the sky's
// own rule put a white disc and its image in the sea into the ball as two round points (both SEEN Dec 12, 2026, Moon,
// Desktop, frame 0). A frame narrower than GLASS.wideFrame (its width over its height) is read squeezed about the ball's
// own middle by the share it is narrower, so the ball holds the frame's whole width on every size: unsqueezed, a
// phone's tall frame stood in the ball as an upright box of sea with the soft sky around it (SEEN Dec 12, 2026, Moon,
// iPhone, frame 0). Under the level sight the picture gives way to the sea of the sky's soft copy, wholly from
// GLASS.wideSea down (the sight's own fall): the picture's sea put the ball's own image in the sea into the ball as a
// dark flat shape with an uneven edge (SEEN Dec 12, 2026, Moon, iPhone, 1 PM by day; main has none, the lead's term of
// 7:15 PM MT). The wide text stands only in the program of a dress that names it; every other text is as before.
const SMALL_READ = '  vec2 uvs = proj(P2 + dout * (isSlab ? uSlabReach : uOwnReach));\n  vec3 trans = inFrame(uvs) ? texture2D(uBehind, uvs).rgb : beyond(uvs, dout);\n';
const WIDE_READ = `  vec3 dsee = isSlab ? dout : safeNormalize(V + uSeenWide * (V - dout));
  vec2 uvs = proj(P2 + dsee * (isSlab ? uSlabReach : uOwnReach));
  if(!isSlab){ float mid = proj(C).x; uvs.x = mid + (uvs.x - mid) * min(1.0, uRT.x / uRT.y / ${GLASS.wideFrame.toFixed(2)}); }
  vec3 trans = inFrame(uvs) ? texture2D(uBehind, uvs).rgb : beyond(uvs, dsee);
  if(!isSlab) trans = mix(envLod(dsee, ${GLASS.wideSoft.toFixed(1)}), trans, smoothstep(0.0, ${GLASS.wideJoin.toFixed(2)}, min(min(uvs.x, 1.0 - uvs.x), min(uvs.y, 1.0 - uvs.y))) * smoothstep(${(-GLASS.wideSea).toFixed(2)}, 0.0, dsee.y));
`;
const seenWide = (text: string): string => { if (text.split(SMALL_READ).length !== 2) throw new Error('glass: the small solid has not its one read to widen'); return text.replace(SMALL_READ, WIDE_READ); };
const SMALL_SOLID = /* glsl */ `
  vec3 C = vWp - N * R;
  vec3 dg = refract(V, N, 1.0 / uIor);
  float cg = max(dot(-N, dg), 0.0);
  float chord = 2.0 * R * cg;
  float across = uSlabM / max(cg, 0.05);
  bool isSlab = uSlabM > 0.0 && across < chord;
  if(isSlab) chord = across;
  vec3 P2 = vWp + dg * chord; vec3 N2 = isSlab ? N : safeNormalize(P2 - C);
  vec3 dout = refract(dg, -N2, uIor);
  if(dot(dout, dout) < 0.5) dout = reflect(dg, -N2);
  // A slab's flat face that looks up mirrors the sky by at least its named share (still water with a film and beads on it mirrors more than bare glass).
  // With a named fill (uSlabFill) the rolled rim's crown is wet as the top is: it mirrors and scatters as the top does where it looks up, nothing where it turns to the side (so the wall stays seen through).
  float slabUp = max(N.y, 0.0) * (isSlab ? 1.0 : step(1e-6, uSlabFill.x + uSlabFill.y + uSlabFill.z) * smoothstep(0.2, 0.8, N.y));
  if(uSlabM > 0.0) F = max(F, uSlabMirror * slabUp);
  float path = chord; float F2 = 0.0; vec3 refl2 = vec3(0.0);
#if ROUTE == 1
  vec3 trans = env(dout);
#else
${SMALL_READ}#endif
  // sunLine by the path, as the large solid has it; a slab's flat face carries no line (its rolled rim does).
  float chordEdge = 2.0 * R * sqrt(1.0 - 1.0 / (uIor * uIor));
  float sunShare = isSlab ? 0.0 : safePow(clamp((2.0 * R - chord) / max(2.0 * R - chordEdge, 1e-6), 0.0, 1.0), uSunLine.w);
  // A slab's flat face that looks up carries beads and a film: they scatter the sky's whole dome by a named share (0: bare glass).
  float skyShare = isSlab ? uSlabDew * max(N.y, 0.0) : sunShare;
  vec3 rdSmall = rd;
  if(uSlabM > 0.0){
    // A slab leads the light it gathers by its flat faces out by its edge: a face that looks sideways shows a named
    // share of the sky's light as its flat top has it (uSlabEdge.x), less toward the slab's foot (uSlabEdge.y of it there), times a named amount (uSlabEdge.z: the top gathers more sky than the side shows). 0: none.
    vec3 so = vWp - modelMatrix[3].xyz;
    // With a named fill the edge shows the same light the wet top scatters (uSlabFill), not the dome's colour.
    // The blend is held in 0 to 1: past 1 it led the wall's colour past the fill and under nothing (the family's fault of Dec 6, 2026, 12:55 AM MT, footShare 80).
    float fillOn = step(1e-6, uSlabFill.x + uSlabFill.y + uSlabFill.z);
    trans = mix(trans, mix(skyLight(vec3(0.0, 1.0, 0.0), V), L.zenith * uSlabFill.x + L.horizon * uSlabFill.y + L.seaUp * uSlabFill.z, fillOn) * uSlabEdge.z, clamp(uSlabEdge.x * (1.0 - abs(N.y)) * mix(uSlabEdge.y, 1.0, clamp(0.5 + so.y / uSlabM, 0.0, 1.0)), 0.0, 1.0));
    // The slab's rounded edge carries two bright lines of the sky's own line (uSlabLine.x their share of it; 0: none, as before): one on the shoulder of its rim, where the face's
    // upward tilt N.y passes a named value (.y), and one under it on the foot's rounding (.w), each a bell a named width in N.y (.z), on the faces that look out from the slab's middle only.
    // They are brightest where the edge looks to the eye and fall round the back to a named share (uSlabLineMore.x; 1: even all round, as before); and besides the sky's line they may
    // carry the horizon's and the sun's own light of light() by a named amount (.y; 0: none, as before): warm when the sun is low.
    if((uSlabLine.x > 0.0 || uSlabLineMore.y > 0.0) && !isSlab && dot(N.xz, so.xz) > 0.0){
      float sl1 = (N.y - uSlabLine.y) / uSlabLine.z; float sl2 = (N.y - uSlabLine.w) / uSlabLine.z;
      float slBell = (exp(-sl1 * sl1) + exp(-sl2 * sl2)) * mix(uSlabLineMore.x, 1.0, smoothstep(-0.3, 0.9, dot(safeNormalize(vec3(N.x, 0.0, N.z)), safeNormalize(vec3(-V.x, 0.0, -V.z)))));
      skyShare += uSlabLine.x * slBell;
      trans += (L.horizon + sunNow) * (uSlabLineMore.y * slBell);
    }
    // The flat top's mirror carries a soft ring of ripples about the slab's middle: a named slope, wavelength and reach (metres). 0: flat.
    // Drops stand on the flat top by formula (no mesh, no draw): eight round beads on a sunflower's places inside a named ring (uSlabDrops.x, metres),
    // each a named radius (.y) and the most slope of its dome (.z; 0: none), bending the top's mirror as a bead of glass does and letting the sight through it (.w of the dew gone inside a bead).
    float slabWet = 1.0;
    if(isSlab && N.y > 0.5 && (uSlabRipple.x > 0.0 || uSlabDrops.z > 0.0)){
      float sr = length(so.xz); vec2 sd = so.xz / max(sr, 1e-6);
      vec2 sb = sd * (uSlabRipple.x * sin(6.2832 * sr / uSlabRipple.y) * exp(-sr / uSlabRipple.z));
      if(uSlabDrops.z > 0.0){
        float bead = 0.0;
        for(int i = 0; i < 8; i++){
          float fi = float(i); float da = 2.39996 * fi + 0.7; vec2 dp = uSlabDrops.x * sqrt((fi + 0.5) / 8.0) * vec2(cos(da), sin(da));
          vec2 dd = (so.xz - dp) / uSlabDrops.y; float d2 = dot(dd, dd);
          if(d2 < 1.0){ sb += dd * (uSlabDrops.z / sqrt(max(1.0 - 0.75 * d2, 0.25))); bead = max(bead, 1.0 - smoothstep(0.7, 1.0, d2)); }
        }
        skyShare *= 1.0 - uSlabDrops.w * bead;
        slabWet = 1.0 - uSlabDrops.w * bead;
      }
      vec3 Nr = safeNormalize(N + vec3(sb.x, 0.0, sb.y));
      vec3 rdr = reflect(V, Nr);
      refl = env(rdr) * uSheen + sunNow * glintLobe(rdr, L.sunDir); rdSmall = rdr;
    }
    // The wet top scatters the light of light() by named shares of the zenith, the horizon and the sea (uSlabFill; none by default), less inside a bead.
    refl += (L.zenith * uSlabFill.x + L.horizon * uSlabFill.y + L.seaUp * uSlabFill.z) * (slabUp * slabWet);
    // The wet top scatters the scene's small lights of light() too (its nearby: a sun's ball standing on the plate), by a named share (uSlabNear; 0: none, as before): the light on the face at its own point and normal.
    if(uSlabNear > 0.0) refl += L.nearby * (uSlabNear * slabUp * slabWet);
    // A touch brightens the slab (kit/spec/MOTION.md 9.6): its rim and the wet top that mirrors beside it, by the amount named for the draw (uSlabFill.w; 1: none), the bright lines with it (the dress scales them).
    trans *= uSlabFill.w; refl *= uSlabFill.w;
  }
  // The small body's own glint: the sun of light() alone, still times F at the end; the last line that touches refl here (a ripple's own mirrored sight where a ripple made it).
  refl += sunNow * smallGlint(rdSmall, L.sunDir, N);
`;

// A slab's further options (the lead's order of Dec 6, 2026, 2:46 AM MT, named by the family's builder: its plates read
// matte, not clear glass). Compiled only in the text of a dress that names one of them (./dress.ts: `slabEdge.fill`,
// `slabEdge.band`, `slabLine.sunSide`, `slabSparkle`), as the seed bubbles are: every other small body's text is the same to the letter.
// uSlabEdgeFill: the edge's own three shares of the zenith's, the horizon's and the sea's light of light() (.w 1 where
// the dress names them, 0: the top's fill as before), still times uSlabEdge.z and laid by uSlabEdge.x as before.
// uSlabBand: a dark band where the rim rolls: what is seen in the edge is less by a named share (.x; 0: none) in a bell
// about a named upward tilt of the face (.y) a named width in N.y (.z), on the rolled faces only (not the flat ones).
// uSlabSun: the sun's own light of light() on the edge's two lines (the same two bells), brightest where the edge looks
// toward the sun's azimuth and falling round from there by a named tightness (.y); .x its amount (0: none); and a second
// such place turned from the sun's azimuth about the up axis by a named angle (.w, radians) at a named share of the first
// (.z; 0: none). Dark when the light is dark (the lead's D63); it does not follow the eye as the lines' `warm` does.
// uSlabSpark, uSlabSparkMore: fine bright points in the slab's body (the lead's line of Dec 6, 2026, 2:53 AM MT: "fine bright
// points in a slab's body. It IS in the picture's plates"). The body's own space is cut in cells of a named size (.y, metres,
// along the body's own axes, so the points ride with it as it moves and turns); a named share of the cells (.z) holds one
// small ball at a place of the cell's own, of a named radius in cells (.w); the face shows the balls it cuts, read a named
// depth (More.x, metres) along the sight inside the glass, so they shift against the outline as the eye moves. Each is lit
// by the one sun of light() (.x its amount) and by the zenith's light of light() (More.y), dimmer from point to point down
// to a named least share (More.z): dark when the light is dark (D63). Fixed in the glass: no clock, no chance beyond the
// cell's own place. On the slab's flat faces the cells are a named share of that size (uSlabSparkTop.x; 1: the same) and the
// points a named times as bright (.y; 1: the same): the picture's grain is finer over the top than in the wall. Its edge is softened over the pixel's own reach, so a point finer than a pixel dims and does not flicker hard.
// uSlabSparkTall (the lead's leave of Dec 6, 2026, 1:59 PM MT; the family's builder's line): a cell's height along the body's own up axis, in times of its width, so a point stands as an
// upright tick that many times as tall as it is wide (the picture's plate has short upright ticks along its wall, not round beads). 1: the round cell, the text's sums as before.
const SLAB_MORE_UNIFORMS = 'uniform vec4 uSlabEdgeFill; uniform vec3 uSlabBand; uniform vec4 uSlabSun; uniform vec4 uSlabSpark; uniform vec3 uSlabSparkMore; uniform vec2 uSlabSparkTop;\n'
  + 'uniform float uSlabSparkTall;\n'
  + 'float slabSpark(vec3 p){\n  vec3 q = p / uSlabSpark.y; q.y /= uSlabSparkTall; vec3 c = floor(q); float fw = 0.7 * length(fwidth(q));\n'
  + '  vec4 h = fract(sin(vec4(dot(c, vec3(127.1, 311.7, 74.7)), dot(c, vec3(269.5, 183.3, 246.1)), dot(c, vec3(113.5, 271.9, 124.6)), dot(c, vec3(419.2, 371.9, 17.3)))) * 43758.5453);\n'
  + '  if(h.w > uSlabSpark.z) return 0.0;\n'
  + '  float d = length(q - c - mix(vec3(uSlabSpark.w), vec3(1.0 - uSlabSpark.w), h.xyz));\n'
  + '  return (1.0 - smoothstep(uSlabSpark.w - fw, uSlabSpark.w + fw, d)) * mix(1.0, uSlabSparkMore.z, h.w / max(uSlabSpark.z, 1e-6));\n}\n';
// The words of the small solid's text the options stand on (each there once; the lines about them are the family's builder's
// and may change beside these words): the edge's light, the end of what it is made of, the lines' condition, the lines' own light.
const SLAB_EDGE_FROM = '    trans = mix(trans, mix(skyLight(vec3(0.0, 1.0, 0.0), V), ';
const SLAB_EDGE_TO = 'L.seaUp * uSlabFill.z, fillOn) * uSlabEdge.z';
const SLAB_LINE_IF = 'uSlabLineMore.y > 0.0) && !isSlab';
const SLAB_WARM_LINE = '      trans += (L.horizon + sunNow) * (uSlabLineMore.y * slBell);\n';
const SLAB_BAND_LINE = '    if(uSlabBand.x > 0.0 && !isSlab){ float sbn = (N.y - uSlabBand.y) / uSlabBand.z; trans *= 1.0 - uSlabBand.x * exp(-sbn * sbn); }\n';
const SLAB_SPARK_LINE = '    if(uSlabSpark.x > 0.0 || uSlabSparkMore.y > 0.0){ vec3 sq = so + dg * (uSlabSparkMore.x / max(cg, 0.3)); trans += (sunNow * uSlabSpark.x + L.zenith * uSlabSparkMore.y) * ((isSlab ? uSlabSparkTop.y : 1.0) * slabSpark(vec3(dot(sq, safeNormalize(modelMatrix[0].xyz)), dot(sq, safeNormalize(modelMatrix[1].xyz)), dot(sq, safeNormalize(modelMatrix[2].xyz))) / (isSlab ? uSlabSparkTop.x : 1.0))); }\n';
const SLAB_SUN_LINE = '      if(uSlabSun.x > 0.0){ vec2 ssN = safeNormalize(vec3(N.x, 0.0, N.z)).xz; vec2 ssS = safeNormalize(vec3(L.sunDir.x, 0.0, L.sunDir.z)).xz; trans += sunNow * (uSlabSun.x * (exp(-sl1 * sl1) + exp(-sl2 * sl2)) * (safePow(max(dot(ssN, ssS), 0.0), uSlabSun.y) + uSlabSun.z * safePow(max(dot(ssN, vec2(ssS.x * cos(uSlabSun.w) - ssS.y * sin(uSlabSun.w), ssS.x * sin(uSlabSun.w) + ssS.y * cos(uSlabSun.w))), 0.0), uSlabSun.y))); }\n';
const slabMore = (text: string): string => {
  for (const words of [SLAB_EDGE_FROM, SLAB_EDGE_TO, SLAB_LINE_IF, SLAB_WARM_LINE]) if (text.split(words).length !== 2) throw new Error('glass: words the slab\'s options stand on are not in the small solid\'s text once');
  const edgeEnd = text.indexOf('\n', text.indexOf(SLAB_EDGE_TO)) + 1;
  return (text.slice(0, edgeEnd) + SLAB_BAND_LINE + SLAB_SPARK_LINE + text.slice(edgeEnd))
    .replace(SLAB_EDGE_FROM, SLAB_EDGE_FROM.replace('mix(trans, mix(skyLight', 'mix(trans, mix(mix(skyLight'))
    .replace(SLAB_EDGE_TO, SLAB_EDGE_TO.replace('fillOn)', 'fillOn), L.zenith * uSlabEdgeFill.x + L.horizon * uSlabEdgeFill.y + L.seaUp * uSlabEdgeFill.z, uSlabEdgeFill.w)'))
    .replace(SLAB_LINE_IF, SLAB_LINE_IF.replace('uSlabLineMore.y > 0.0)', 'uSlabLineMore.y > 0.0 || uSlabSun.x > 0.0)'))
    .replace(SLAB_WARM_LINE, SLAB_WARM_LINE + SLAB_SUN_LINE);
};

// A slab's rolled rim (the lead's order of Dec 6, 2026, 5:27 AM MT, asked by the family's builder: with a named fill the
// rim's crown took the top's whole fill and mirror wherever it looks up, so a plate's lip could not be darker or clearer
// than its top; and the two lines stood only on the faces that look out from the slab's middle). Compiled only in the
// text of a dress that names `slabRoll` or `slabLine.inward` (./dress.ts), over the further options' text: every other
// small body's text is the same to the letter.
// uSlabRoll: .x the share of the top's fill and mirror the rolled faces take where they look up (1: the whole, as
// before); .y the share of the two lines' bells on the rolled faces that look in toward the slab's middle (0: none, as
// before), the sun's side of them with it. The flat faces and every other body are not touched.
const SLAB_ROLL_UNIFORMS = 'uniform vec2 uSlabRoll;\n';
// The foot's line with numbers of its own (the lead's orders of Dec 6, 2026, 10:05 and 10:35 AM MT, asked by the
// family's builder: one share, one width and one sun served the rim's line and the foot's together, so a plate's wall
// could not be made paler without its lip's line, nor the lip's glint sharper without the wall's; and the foot's sun
// showed through a plate's top as a warm oval). Compiled only in the text of a dress that names `slabLine.footSun`,
// `footShare` or `footWidth` (./dress.ts), over the other options' text: every other small body's text is the same to
// the letter.
// uSlabFoot: .x the share the foot's bell takes of the lines' warm (`warm`) and of the sun's side (`sunSide`); 1: as the
// rim's. .y the foot's own share of the sky's line (the rim's is uSlabLine.x). .z the foot's bell's own width in N.y
// (the rim's is uSlabLine.z).
const SLAB_FOOT_UNIFORMS = 'uniform vec3 uSlabFoot;\n';
const SLAB_FOOT_IF = '    if((uSlabLine.x > 0.0 || ';
const SLAB_FOOT_WIDTH = 'float sl2 = (N.y - uSlabLine.w) / uSlabLine.z;';
const SLAB_FOOT_SKY = '      skyShare += uSlabLine.x * slBell;\n';
const SLAB_FOOT_WARM = '(uSlabLineMore.y * slBell);';
const SLAB_FOOT_SUN = 'exp(-sl2 * sl2)) * (safePow(';
const slabFoot = (text: string): string => {
  for (const words of [SLAB_FOOT_IF, SLAB_FOOT_WIDTH, SLAB_FOOT_SKY, SLAB_FOOT_WARM]) if (text.split(words).length !== 2) throw new Error('glass: words the foot\'s own numbers stand on are not in the small solid\'s text once');
  if (text.split(SLAB_FOOT_SUN).length > 2) throw new Error('glass: the sun\'s side of the slab\'s lines is in the small solid\'s text more than once');
  return text
    .replace(SLAB_FOOT_IF, SLAB_FOOT_IF + 'uSlabFoot.y > 0.0 || ')
    .replace(SLAB_FOOT_WIDTH, 'float sl2 = (N.y - uSlabLine.w) / uSlabFoot.z;')
    .replace(SLAB_FOOT_SKY, '      float slBoth = max(exp(-sl1 * sl1) + exp(-sl2 * sl2), 1e-6); float slFoot = (exp(-sl1 * sl1) + uSlabFoot.x * exp(-sl2 * sl2)) / slBoth;\n      skyShare += slBell * (uSlabLine.x * exp(-sl1 * sl1) + uSlabFoot.y * exp(-sl2 * sl2)) / slBoth;\n')
    .replace(SLAB_FOOT_WARM, '(uSlabLineMore.y * slBell * slFoot);')
    .replace(SLAB_FOOT_SUN, 'uSlabFoot.x * ' + SLAB_FOOT_SUN);
};
const SLAB_ROLL_UP = 'smoothstep(0.2, 0.8, N.y));';
const SLAB_ROLL_OUT = ' && dot(N.xz, so.xz) > 0.0){';
const SLAB_ROLL_BELL = 'float slBell = (';
const SLAB_ROLL_SUN = 'trans += sunNow * (uSlabSun.x * (';
const slabRoll = (text: string): string => {
  for (const words of [SLAB_ROLL_UP, SLAB_ROLL_OUT, SLAB_ROLL_BELL, SLAB_ROLL_SUN]) if (text.split(words).length !== 2) throw new Error('glass: words the slab\'s rolled rim stands on are not in the small solid\'s text once');
  return text
    .replace(SLAB_ROLL_UP, 'smoothstep(0.2, 0.8, N.y) * uSlabRoll.x);')
    .replace(SLAB_ROLL_OUT, ' && (dot(N.xz, so.xz) > 0.0 || uSlabRoll.y > 0.0)){ float slIn = dot(N.xz, so.xz) > 0.0 ? 1.0 : uSlabRoll.y;')
    .replace(SLAB_ROLL_BELL, 'float slBell = slIn * (')
    .replace(SLAB_ROLL_SUN, 'trans += sunNow * (slIn * uSlabSun.x * (');
};

// The points upright on the SCREEN (`slabSparkle.upright`; the land seat's lab line of Dec 15, 2026, 6:21 PM MT, with the world seat's yes of 6:05 PM; LAB ONLY). The points stand
// along the body's own up axis (uSlabSparkTall), and an eye that looks down on a slab sees those lean toward the point under it (the Map's eye looks down 60 degrees: SEEN
// on Desktop Map Rain at the south-west coast, the other way east of the middle), where approved 09 has the wall's strokes upright on the screen everywhere.
// On the rolled wall alone the point read is moved along the wall's level tangent by its height times the lean a line upright on the screen has there (suA, from the eye's place
// and the view's axes), so a cell's column stands upright on the screen. The points fade where that lean is large (uSlabSparkUp.x to .y: the wall runs up the screen), where the
// wall is seen along its length (.z to .w, the cosine between the wall's level normal and the sight's level part) and where the lean changes fast from pixel to pixel
// (uSlabSparkUpMore.x to .y, in cells: a sharp bend of the coast, where the cells broke into a hatch). uSlabSparkUpMore.z, .w: soft upright bands in what the wall shows, a
// share of it by two sines of the same moved point across the screen (.w: radians a metre), so the face is not one flat tone; 0: none. Compiled only for a dress that names it.
// LAB of Dec 15, 2026, 7:02 PM MT (the lead's D2026 b: no picket of thin even strokes; a few broad warm and cyan glints of unequal width and spacing): the cells' points are
// OFF on the wall (suK 0) and the fades above are gone. One field of the moved point, the product of two sines along the wall's two level diagonals (suG, -1 to 1), now
// carries all of it: what the wall shows is lit and dimmed by uSlabSparkUpMore.z of it (0.25 less by day, the sun's height 0.15 to 0.3), the sun's colour stands where it is
// over 0.55 (uSlabSpark.x) and the zenith's where it is under -0.65 (uSlabSparkMore.y), and by day 0.12 of the zenith's lies on the whole wall. The field is of the body's own
// place, so a glint holds to the wall; the lean still turns it upright on the screen (bound: uSlabSparkUp.y). NOT READ by this text: uSlabSparkUp.x, .z, .w and
// uSlabSparkUpMore.x, .y, .w (the dress's lean[0], along, bend, bands.perM): to be dropped or renamed if the look passes. The numbers in the text are a trial's.
// LAB of Dec 15, 2026, 7:58 PM MT (the lead's D2042: the glints stood as blocks the wall's whole height): the two colours now stand by the face's upward tilt (suH, from 0.1
// to 0.28 of the roll's 0 at the foot to 0.3 at the top), so a glint is short and lies near the top edge, and their edges are softer (the field from 0.35 and 0.45 to 0.9, 0.95).
// LAB of Dec 15, 2026, 9:15 PM MT (the lead's D2062: crisp glints in place of smudged tiles): the field of the place is GONE. The lights now stand by the wall's own FACING: suG is
// the sine of 9 times the level angle of the face's normal, so a light stands where the coast turns through one of 9 directions: thin on a sharp bend, wide on a slow one, none on a
// straight run, and it holds to the wall. The sun's colour stands where suG passes 0.95 to 0.985, with a soft skirt (0.2 of its 8th power); the zenith's the same on -suG; what the
// wall shows is lit and dimmed by uSlabSparkUpMore.z of suG, so the face reads as facets. By day 0.04 of the zenith's lies on the whole wall (0.12 stood as a white band). A light
// follows the wall's own upright lines, which lean on the screen toward the point under the eye: the upright move of the place is no longer in this text, and uSlabSparkUp is
// GONE from this text and from the dress (Dec 15, 2026, 9:57 PM MT, the lead's D2086 item 4: the dead word out; the options' `upright.lean` and `along` are read by nothing now) (a trial that stood the lights upright by the screen's own slopes of the normal broke into specks: the wall's faces are 2 to 3 pixels wide). A trial's numbers.
// LAB of Dec 15, 2026, 10:09 PM MT (the lead's D2086 b and c: lights that stand upright on the screen, not along the wall's own lines; Florida's west coast stood corrugated): the
// place is moved along the coast (suT) to the point of the wall's top that lies straight above on the SCREEN (suW: the plane through the eye, the view's up and the sight; suL the
// move for each unit of height, bound at 1.4), and one soft field of that place (suP: two sines along the level diagonals) now dims and lights the FACE in upright bands; the
// lights stand at the bands' cores (0.45 to 0.55 of suP), the sun's colour on the facings where suG is over 0 and the zenith's where it is under. Where the wall runs up the
// screen (suL from 0.7 to 1.4) the field fades to nothing: the face there is plain glass, no slanted stripes. The facing (suG) only chooses the colour now.
// LAB of Dec 15, 2026, 11:17 PM MT (the lead's D2086 b, the land's own next step: the lights stood as a few flat rectangles, far from approved 09's thin strokes): the lights
// are now thin upright STROKES (suS): the crests of one fast sine across the moved place (300 a unit along x + 0.4 z, so no coast's run holds it still), its phase pushed by
// 2 of the bands' field so the spacing is uneven, cut at 0.55 to 0.75 and weighted by the band's light half (max(suP, 0)): strokes stand in the lighter bands, wider at a
// band's core. The strokes run the wall's whole height (suH is gone from this text). The facing (suG) still only chooses the colour. A trial's numbers.
// LAB of Dec 15, 2026, 11:55 PM MT: the field fades sooner where the wall runs up the screen (suL 0.4 to 0.9, was 0.7 to 1.4): Florida's west coast held broken, leaning strokes.
// LAB of Dec 16, 2026, 12:36 AM MT (the lead's D2105 item 2; the world's term, the unread uniforms gone): uSlabSparkUpMore is ONE number now, the bands' share (it was the third of four;
// the other three were read by nothing).
const SLAB_UPRIGHT_UNIFORMS = 'uniform float uSlabSparkUpMore;\n';
const SLAB_UPRIGHT_AT = 'vec3 sq = so + dg * (uSlabSparkMore.x / max(cg, 0.3)); trans += ';
const slabUpright = (text: string): string => {
  if (text.split(SLAB_UPRIGHT_AT).length !== 2) throw new Error('glass: the words the upright points stand on are not in the small solid\'s text once');
  return text.replace(SLAB_UPRIGHT_AT, 'vec3 sq = so + dg * (uSlabSparkMore.x / max(cg, 0.3)); float suK = 1.0; if(!isSlab){ suK = 0.0; float suY = smoothstep(0.15, 0.3, L.sunDir.y); float suG = sin(safeAtan(N.z, N.x) * 9.0); vec3 suT = vec3(-N.z, 0.0, N.x); vec3 suW = cross(vec3(viewMatrix[0][1], viewMatrix[1][1], viewMatrix[2][1]), vWp - cameraPosition); float suD = dot(suT, suW); float suL = -suW.y / (abs(suD) > 1e-4 ? suD : 1e-4); sq -= suT * (clamp(suL, -1.4, 1.4) * sq.y); float suP = sin((sq.x + sq.z) * 39.0) * sin((sq.x - sq.z) * 61.0 + 1.3) * (1.0 - smoothstep(0.4, 0.9, abs(suL))); trans *= 1.0 + (uSlabSparkUpMore - 0.25 * suY) * suP; float suS = smoothstep(0.8, 0.9, sin((sq.x + 0.4 * sq.z) * 300.0 + 4.0 * suP)) * max(suP, 0.0) * smoothstep(0.1, 0.28, N.y); trans += sunNow * (uSlabSpark.x * suS * smoothstep(0.0, 0.3, suG)) + L.zenith * (uSlabSparkMore.y * (0.04 * suY + suS * smoothstep(0.0, 0.3, -suG))); } trans += suK * ');
};

const glslFloat = (v: number): string => (Number.isInteger(v) ? v.toFixed(1) : String(v));

// A small solid may have a body (the lead's ruling of 3:48 AM, Dec 5: glass with a body, not a new material), each
// part a named amount of the dress and none of it compiled in where the dress names none:
// - the read may be blurred until no image survives (uBodyRead.x of the read is the sky's soft copy at level .y);
// - the bright lines may be more or less (uBodyRead.z, the lit rim's amount) and thinner (uBodyThin, a power: 1 as the glass has them);
// - a fire (only the small sun names one; METHOD line 73, the sun sculpture's glow): the mesh's own origin is the
//   middle of a clear ball (uFire.w its radius); inside it stands a coloured body (uFireBody.x of the radius, so a
//   thin clear shell is left round it) whose skin (uFireBody.y of it thick, uFireBody.z times as dense) is the darker
//   ring at its outline; low in it (uFireBody.w) sits the one inner light (uFire.rgb): full at its own level and
//   under it, falling above it as a bell (uFireLook.x of the radius wide), and coloured by the glass's own colour
//   along the way it climbs from the body's foot (uFireMore.x times that way), so the body runs from dark at its top
//   through its full colour to pale at its foot. Glass outside the body is clear and shows the light led into it by
//   a named share (uFireLook.y, falling by e over uFireMore.w of the radius out from the ball: a warm root, nothing
//   far out). The body turns the sun of light() seen through the ball into one hard glint (uFireLook.z its amount,
//   .w its power), its upper half mirrors the dome by at least a named share (uBodyRead.w), and the ball's own
//   bright line has its own amount and thinness (uFireMore.y, .z). The path the glass's colour is reckoned along is
//   the body's alone. A formula of the ball, no march;
// - a body of vapour by formula (METHOD part 2: no march). The body is the dress's own soft masses (a middle and a
//   soft radius each, well inside the glass so the rim stays clear); what the eye's own straight ray crosses of each
//   is a formula, summed, and shaped by one noise read. Its light is the sky's fill of light() with the sun of light()
//   on the side that looks to it (uMilkLook.y), and at its thickest it covers no more than a named share
//   (uMilkLook.x) of what is behind it. One pass, no steps.
// `tint`: the masses have a colour of their own (uMilkTint: what they keep of the light's red, green and blue; no light of their own). Only a dress that names one carries the line.
// A tinted body may be dark with a lit heart (Tornado's spiral, ./tornado.ts): its first `unlit` masses only cover, the others are summed apart (`lit`), and where they stand the body keeps more of the
// light (uMilkHeart.rgb, times as much, over the tint), the more the nearer the body's own middle: by 1 over 1 plus the square of the way from it, in the body's own frame, in lengths of uMilkHeart.w;
// uMilkTint.w is what a metre of the lit masses takes of that share. Still the light of light() alone: no lamp. A dress with no heart gives it nought and keeps the tint alone.
// `flow`: the vapour moves (kit/spec/MOTION.md 8.3: it climbs the tower and spreads outward under the flat top). The one noise read is carried by uMilkClimb, in tiles of the noise: `up`, along the body's own
// height; `out`, away from the body's own middle both ways along its x (the read is mirrored there, so both halves leave it). A whole tile is the same picture, so a whole count a loop closes. Only a dress that names one carries the line.
const milkBody = (lobes: number, tint = false, unlit = 0, flow: '' | 'up' | 'out' = '', streak = false, grey = false): string => lobes > 0 ? /* glsl */ `
  // A body of pieces whose pieces differ in look (a dress that names pieceLook) defines above, by the name asked for here, that piece's share of the mass (0: clear glass, 1: the body's own). No such dress: 1, the picture as before.
#ifndef PIECE_MILK
#define PIECE_MILK 1.0
#endif
  {
    // Each mass is soft (thickest at its middle, nothing at its edge), so what the eye's own straight ray crosses of
    // it is a formula, and the sum of all of them has no seam between one and the next.
    float thick = 0.0; float midT = 0.0; vec3 side = vec3(0.0); vec3 bump = vec3(0.0);
${tint ? '    float lit = 0.0;\n' : ''}    for(int i = 0; i < ${lobes}; i++){
      vec3 oc = vWp - (modelMatrix * vec4(uMilkLobe[i].xyz, 1.0)).xyz; float ms = uMilkLobe[i].w;
      float bq = dot(oc, V); vec3 pp = oc - V * bq;
      float g = 1.7725 * ms * exp(-dot(pp, pp) / (ms * ms));
      thick += g; midT -= g * bq; side += pp * (g / ms); bump += pp * (g / (ms * ms));
${tint ? `      if(i >= ${unlit}) lit += g;\n` : ''}    }
    if(thick > 1e-9){
      // The place its light is reckoned at: the middle of what the ray crosses, each mass by its share; and the side of
      // the body the ray passes on, in the masses' own radii (0 through the middle, about 1 at the edge).
      vec3 Pm = vWp + V * (midT / thick); side /= thick;
      // A billow (uBodyForm.x; 0: none, as before): the masses' near face is a field of heights, half of what the ray crosses, and its slope is a formula too;
      // so the light takes that face's own normal, each mass a round billow and a crease where two meet. No read more, no step.
      // The body shades itself: the sun of light() comes in on its own side, so the side of the body away from it, across the sight, loses the sun by a named amount and keeps the sky's fill (uBodyLobe.w; 0: none).
      vec3 sunAcross = L.sunDir - V * dot(L.sunDir, V); float ownFar = clamp(0.5 - 0.5 * dot(side, safeNormalize(sunAcross)), 0.0, 1.0); float ownShade = exp(-uBodyLobe.w * ownFar * ownFar);
      // A billowed body takes the sun as vapour does, by the side of it the light comes in on across the sight, not by a face's cosine (which, with the sun behind the body, stands at the foot of its curve and swings many times over with the body's place in the frame).
      float sunFace = smoothstep(-1.0, 1.0, dot(side, L.sunDir));
      if(uBodyForm.x > 0.0){ side = safeNormalize(bump * uBodyForm.x - V); sunFace = smoothstep(-1.0, 1.0, dot(side, safeNormalize(sunAcross))); }
${flow === '' ? '      thick *= mix(1.0 - uMilk.z, 1.0, vNoise((uInvModelOwn * vec4(Pm, 1.0)).xyz / uMilk.y).r);\n' : `      vec3 mq = (uInvModelOwn * vec4(Pm, 1.0)).xyz / uMilk.y; ${flow === 'up' ? 'mq.y = mq.y * uMilkWisp.w - uMilkClimb;' : 'mq.x = abs(mq.x) * uMilkWisp.w - uMilkClimb;'}\n      float mn = vNoise(mq).r; thick *= mix(1.0 - uMilk.z, 1.0, mn);\n`}      float hm = clamp(0.5 + 0.5 * side.y, 0.0, 1.0);
      // The horizon's fill comes in on the sun's side of the sky as the sun does, so the body's own shade takes it too; the zenith's and the sea's stay, the far side's blue grey (ownShade is 1 with no shade named: as before).
      vec3 fill = L.zenith * uMilkFill.x * mix(0.6, 1.0, hm) + L.horizon * uMilkFill.y + L.seaUp * uMilkFill.z * (1.0 - hm);
      fill -= L.horizon * (uMilkFill.y * (1.0 - ownShade));
      // Grey by the sky's fill; the sun of light() only on the side that looks to it, by a named share.
      // A body that stands before a sun of its own takes the sun by a named share evenly (uMilkEven; 0: none, as before), not by the side light()'s sun stands on: so it does not swing with its place in the frame.
      vec3 Lm = fill + L.sun * (uMilkLook.y * mix(ownShade * sunFace, 1.0, uMilkEven));
      // The scene's small lights of light() (its nearby: a sun's ball that stands by the body) by a named share (uMilkNear; 0: none, as before). Vapour is no face: it takes the light on whichever side of the billow it comes in, so it is asked for both.
      if(uMilkNear > 0.0) Lm += (light(Pm, side).nearby + light(Pm, -side).nearby + light(Pm, vec3(0.0, 1.0, 0.0)).nearby + light(Pm, vec3(0.0, -1.0, 0.0)).nearby) * uMilkNear;
      // It never closes: at its thickest it still lets a named share of what is behind it through.
      float deep = 1.0 - exp(-uMilk.x * thick); float am = uMilkLook.x * deep * hollowIn * PIECE_MILK;
${flow === '' ? '' : '      // A moving vapour stands in wisps (uMilkWisp: the share of its cover cut between them, the two ends of the noise the cut runs over, and how far the noise is drawn out along the way it goes; 0, 0, 1, 1: none), by the same one read of the noise: so the eye has something to follow as it climbs.\n      am *= mix(1.0 - uMilkWisp.x, 1.0, smoothstep(uMilkWisp.y, uMilkWisp.z, mn));\n'}      // Lit from outside, it is palest where it is thin and shaded where the sight goes through its thick middle, by a named share (uMilkLook.z; 0: even).
      Lm *= 1.0 + uMilkLook.z * (1.0 - deep);
      // A faceted body (the small icons' gems): the light takes the face's own outer normal by a named share (uMilkLook.w; 0: none), so a facet turned from the sun is dark beside one turned to it.
      Lm *= mix(1.0, smoothstep(-0.2, 0.8, dot(N, L.sunDir)), uMilkLook.w);
${streak ? '      // The light stands in streaks along the body (uMilkStreak: the share of the light between a dark streak and a pale one, the tile of the noise across in metres, its scale along the height, and the turn of the streaks about the upright axis of the body in radians a metre, as the strands of a rope). Read on the near face of the masses (half of what the ray crosses before its middle), in the frame of the body, so the streaks turn with it. A second read of the noise, for a dress that names it alone.\n      { vec3 sq = (uInvModelOwn * vec4(Pm - V * (0.5 * thick), 1.0)).xyz; float sa = sq.y * uMilkStreak.w; float sc = cos(sa), ss = sin(sa); Lm *= max(1.0 + uMilkStreak.x * (2.0 * vNoise(vec3(sq.x * sc - sq.z * ss, sq.y * uMilkStreak.z, sq.x * ss + sq.z * sc) / uMilkStreak.y).r - 1.0), 0.0); }\n' : ''}${grey ? '      // A grey body (uMilkGrey: the share of its light that is the light of light() without its colour; 0: none, 1: all): a thick dark vapour under a blue dusk is grey, not blue. By the light of light() alone: its brightness is kept, only its colour is given up. Before the tint, so a body may still name a colour of its own.\n      Lm = mix(Lm, vec3(dot(Lm, vec3(0.2126, 0.7152, 0.0722))), uMilkGrey);\n' : ''}${tint ? '      { vec3 hp = (uInvModelOwn * vec4(Pm, 1.0)).xyz / uMilkHeart.w; Lm *= uMilkTint.rgb + uMilkHeart.rgb * ((1.0 - exp(-uMilkTint.w * lit)) / (1.0 + dot(hp, hp))); }\n' : ''}      trans = trans * (1.0 - am) + Lm * (am * uMilk.w);
    }
  }
` : '';
// The swirl about the fire's core (FIRE_SWIRL, ./settings.ts; the family's sheets 47 and 48; the lead's order of Dec 7, 2026, 3:38 AM MT). It stands inside the core's own braces, so it reads the core's place (fcd) and
// is met only where a dress names a core; where a dress names no swirl (uFireSwirl.x 0) nothing of it is run and the fire is as before to the bit. It only ADDS light to the fire, which is seen inside the body alone
// (bodyIn). The place is the sight's nearest point to the core, in the body's own frame, over the body's radius; a thread is never finer than the drawn pixel (fwidth). The angle is taken by the guarded arctangent,
// one line of text, once a layer (each layer bends the place by its own waves, which is what keeps the two from reading as one pinwheel). Chance is fireHash, by the place alone: no sine of a large number, no clock.
// The threads' strength is gathered into broad arms and the sparks stand along the threads (the family's lab lines of sheet 49, taken as its patch; the lead's ruling of Dec 7, 2026, 4:06 AM MT).
// THE SWIRL'S OWN FLOW (uFireSwirlFlow; kit/spec/MOTION.md 3.1: "Its bright pattern flows along the swirl's arms, one arm spacing per loop"; the lead's order D1165 of Dec 13, 2026). .x: the loop's share gone, .y: how far
// the threads' strengths and the sparks run out along their own threads in a loop, in e-folds of the radius (0: no flow, the place is in the body's frame and the text runs as before, to the bit). With a flow the place
// is taken in the world's axes at the body's own size, so the body's turn (the rays') does not carry the threads; the strengths along a thread repeat every run (a whole count of their steps, `vp`; the sparks' cells
// `qp`), so a thread that has run one loop stands as it began and the loop's last frame steps to its first as any frame to the next. No second run, no fade.
const SW = FIRE_SWIRL;
const FIRE_SWIRL_TEXT = /* glsl */ `      if(uFireSwirl.x > 0.0){
        vec2 sq0 = (uFireSwirlFlow.y > 0.0 ? fcd.xy * length(modelMatrix[0].xyz) : (fcd * mat3(modelMatrix)).xy) / fRa; bool flows = uFireSwirlFlow.y > 0.0; float spx = length(fwidth(sq0)); float thr = 0.0; float e = 0.0;
        for(int k = 0; k < 2; k++){
          float c = float(k) * 2.0; float n = floor(k == 0 ? uFireSwirl.y : uFireSwirl.z); float tw = k == 0 ? ${glslFloat(SW.twist[0])} : ${glslFloat(SW.twist[1])}; float am = k == 0 ? 1.0 : ${glslFloat(SW.second)};
          if(n < 1.0) continue;
          vec2 sq = sq0 + ${glslFloat(SW.bend)} * (sin(${glslFloat(SW.waves)} * sq0.yx + vec2(1.3, 2.9) + c) + 0.5 * sin(${glslFloat(SW.waves)} * vec2(2.1, 1.9) * sq0 + vec2(4.1, 0.7) + c) + 0.2 * sin(${glslFloat(SW.waves)} * vec2(3.7, 4.3) * sq0.yx + vec2(0.0, 1.9) + c * vec2(3.1, 2.3)));
          float sr = length(sq) + 1e-4; float slr = log(sr);
          float u = n * (safeAtan(sq.y, sq.x) / 6.2831853 + tw * slr); float id = mod(floor(u), n); float f = fract(u) - 0.5;
          if(k == 0){ e = 0.5 + 0.5 * cos(6.2831853 * u * ${glslFloat(SW.arms[0])} / n + 1.0); e *= e; }
          float vp = max(floor(uFireSwirlFlow.y * ${glslFloat(SW.along)} + 0.5), 1.0); float qp = max(floor(uFireSwirlFlow.y * n * ${glslFloat(SW.sparks.along)} + 0.5), 1.0);
          float v = slr * ${glslFloat(SW.along)} + id * 7.31 - uFireSwirlFlow.x * vp; float vc = flows ? mod(floor(v), vp) : floor(v); float vi = id * 12.9898 + vc * 78.233 + c * 1.85;
          float s = mix(fireHash(vi), fireHash(flows ? id * 12.9898 + mod(vc + 1.0, vp) * 78.233 + c * 1.85 : vi + 78.233), smoothstep(0.0, 1.0, fract(v)));
          float s2 = 0.25 * uFireSwirlTint.w * uFireSwirlTint.w * safePow(s, uFireSwirlTint.w);
          float w0 = min(${glslFloat(SW.width)} * am * (0.6 + 1.4 * min(s2, 1.0)) * n / (6.2831853 * sr), ${glslFloat(SW.cell)}); float w = max(w0, n * spx / sr * tw);
          float q = slr * n * ${glslFloat(SW.sparks.along)} + id * 3.7 - uFireSwirlFlow.x * qp; float dl = (fract(q) - 0.5) * ${glslFloat(0.3 / SW.sparks.along)}; float dot0 = max(${glslFloat(SW.sparks.size)}, n * spx / sr * ${glslFloat(SW.sparks.pixel)});
          thr += (am * s2 * exp(-f * f / (w * w)) * (w0 / w) * (${glslFloat(SW.arms[1])} + e) + (k == 0 ? ${glslFloat(SW.broad)} * e : 0.0) + (fireHash((flows ? mod(floor(q), qp) : floor(q)) * 37.7 + id * 91.3 + c) > ${glslFloat(SW.sparks.none)} ? ${glslFloat(SW.sparks.light * SW.sparks.size)} / dot0 * exp(-(f * f + dl * dl) / (dot0 * dot0)) : 0.0)) * exp(-sr * sr / ${glslFloat(SW.fade * SW.fade)});
        }
        fire += uFire.rgb * uFireSwirlTint.rgb * mix(exp(-uAbsorb * (uFireMore.x * fup)), vec3(1.0), uFireSwirl.w) * uFireSwirl.x * (thr + ${glslFloat(SW.knot[1])} * exp(-dot(sq0, sq0) / ${glslFloat(SW.knot[0] * SW.knot[0])}));
      }
`;
const fireShape = /* glsl */ `
  vec3 fCb = modelMatrix[3].xyz; float fRb = uFire.w; float fRa = fRb * uFireBody.x; float fRk = fRa * (1.0 - uFireBody.y);
  vec3 foc = vWp - fCb; float fb = dot(foc, dg); float fc2 = dot(foc, foc) - fb * fb;
  float fha = fRa * fRa - fc2; float amberLen = 0.0; float skinLen = 0.0;
  if(fha > 0.0){
    float sa = sqrt(fha); amberLen = max(min(-fb + sa, chord) - max(-fb - sa, 0.0), 0.0);
    float hk = fRk * fRk - fc2; float coreLen = 0.0;
    if(hk > 0.0){ float sk = sqrt(hk); coreLen = max(min(-fb + sk, chord) - max(-fb - sk, 0.0), 0.0); }
    skinLen = amberLen - coreLen;
  }
  float bodyIn = smoothstep(0.0, 0.5 * uFireBody.y * fRa, amberLen);
  path = amberLen + skinLen * (uFireBody.z - 1.0);
  vec3 fireWall = vec3(1.0);
`;
const fireLight = /* glsl */ `
  {
    // The light sits low in the body: full at its own level and under it, falling above it as a bell; the body
    // colours it by the way it climbs from the body's foot.
    vec3 fPm = vWp + dg * clamp(-fb, 0.0, chord);
    float fup = clamp(fPm.y - (fCb.y - fRa), 0.0, 2.0 * fRa);
    float fg = max(fPm.y - (fCb.y - uFireBody.w * fRb), 0.0) / max(uFireLook.x * fRb, 1e-6);
    vec3 fire = uFire.rgb * exp(-fg * fg) * exp(-uAbsorb * (uFireMore.x * fup));
    // The light may fall under its own level too, as a bell a named share of the radius wide (uFireEdge.w; 0: full under it, as before): a band across the body, a deeper colour below.
    if(uFireEdge.w > 0.0){ float fgu = max((fCb.y - uFireBody.w * fRb) - fPm.y, 0.0) / (uFireEdge.w * fRb); fire *= exp(-fgu * fgu); }
    // A core: the light is brightest where the sight passes nearest its own place and falls round it as a bell
    // (uFireCore.x of the ball's radius wide; 0: none, even across the body) to a named share (.y) at the body's edge.
    // The core may stand off the ball's upright axis (uFireCoreAt, shares of the ball's radius in the body's own frame; 0, 0, 0: on it, as before) and be a soft star, not a round spot (uFireArms: the count of arms, the share
    // by which the bell's width squared rises and falls round the core across x and y, and the turn of the first arm, radians; share 0: round, as before). At the core's own middle the bell is whole whatever the arms say
    // (exp(0)), and the arms' term is left out there, so atan is never asked for the angle of nothing. (The builder of the family, agreed with the builder of the world Dec 6, 2026, 12:16 AM MT.)
    // Off the axis the core turns with the body, as before, or by a named share stands where it is as the body turns under it (uFireEdge.y: 1, in the world's axes, at the body's own size; 0: with the body).
    // A swirl with its own flow (uFireSwirlFlow.y above 0) stands in the world's axes, and its core with it: a core off the axis that went round with the body carried the swirl's middle round and back at the loop's seam.
    // Away from the core the light may also be coloured by more of the body's own glass (uFireCore.z, times the ball's radius of it where the bell is nothing, none at the core's middle; 0: none, as before).
    if(uFireCore.x > 0.0){ vec3 fcd = fPm - (fCb - vec3(0.0, uFireBody.w * fRb, 0.0) + mix(mat3(modelMatrix) * uFireCoreAt * fRb, uFireCoreAt * (fRb * length(modelMatrix[0].xyz)), max(uFireEdge.y, uFireSwirlFlow.y > 0.0 ? 1.0 : 0.0))); float fcw = uFireCore.x * uFireCore.x * fRb * fRb; if(uFireArms.y != 0.0 && fcd.x * fcd.x + fcd.y * fcd.y > 1e-12) fcw *= 1.0 + uFireArms.y * cos(uFireArms.x * safeAtan(fcd.y, fcd.x) + uFireArms.z); float fcb = exp(-dot(fcd, fcd) / fcw); fire *= mix(uFireCore.y, 1.0, fcb) * exp(-uAbsorb * (fRa * uFireCore.z * (1.0 - fcb)));
${FIRE_SWIRL_TEXT}    }
    // Clear glass outside the body shows the light led into it, coloured by the body's middle, falling with the way out from the ball.
    // Two named shares of the family's (uFireRay; 0 and 0: as before): by .x the led light is left uncoloured (a pale ray, not the body's own colour);
    // by .y it is gathered, outside the ball, where the sight goes through the least glass (a ray's two edges and its tip), so its middle stays clear.
    vec3 led = uFire.rgb * mix(exp(-uAbsorb * (uFireMore.x * fRa)), vec3(1.0), uFireRay.x) * (uFireLook.y * exp(-max(length(foc) - fRb, 0.0) / max(uFireMore.w * fRb, 1e-6)));
    if(dot(foc, foc) >= 1.02 * fRb * fRb) led *= mix(1.0, sunShare, uFireRay.y);
    trans += mix(led, fire, bodyIn);
    trans += sunNow * (uFireLook.z * bodyIn * safePow(max(dot(dout, L.sunDir), 0.0), uFireLook.w));
    // The dome on the body's upper half: the sky's soft light on the side the face looks to, in the mirror's place where it is the more.
    // The sky's mirror on the body, times a named share (uFireEdge.z; 1: the glass's own, as before): a body lit from inside shows less of the sky on its face.
    F *= mix(1.0, uFireEdge.z, bodyIn);
    float dm = uBodyRead.w * bodyIn * smoothstep(0.0, 1.0, N.y);
    refl = mix(skyDome(N), refl, clamp(F / max(dm, 1e-6), 0.0, 1.0)); F = max(F, dm);
    // The ball's own bright line: thinner than a finger's (a named power) and of its own amount.
    if(dot(foc, foc) < 1.02 * fRb * fRb){ sunShare = safePow(sunShare, uFireMore.z) * uFireMore.y; skyShare = safePow(skyShare, uFireMore.z) * uFireMore.y;
      // The ball's wall by dress (uFireWall; .y 0: none, the soft rise above alone, as before; the lead's ruling of Dec 7, 2026, 6:32 AM MT). The rise above stays, so the wall is brightest at the outline and falls inward; the dress
      // cuts it inside a named share of the ball's radius across the sight (.x), coming in over a named width (.y), and gives it its own colour (uFireWallTint, apart from the rays' uRimTint). Over the ball's top (FIRE_WALL.top, by the
      // height round the outline) the cut goes out to another share (.z) and the amount falls to a named share (.w): the outer line alone. A flat band of one amount in place of the rise was tried first and read as a painted ring.
      if(uFireWall.y > 0.0){ vec3 wo = foc - V * dot(foc, V); float wl = max(length(wo), 1e-6); float wt = smoothstep(${glslFloat(FIRE_WALL.top[0])}, ${glslFloat(FIRE_WALL.top[1])}, wo.y / wl); sunShare *= mix(1.0, uFireWall.w, wt) * smoothstep(0.0, uFireWall.y, wl / fRb - mix(uFireWall.x, uFireWall.z, wt)); skyShare = sunShare; fireWall = uFireWallTint; }
    }
    // Outside the ball the glass is clear (the rays): the body's colour is the body's alone, so nothing is taken along the way.
    // A ray is lit along one edge: its lines are full on the edge the sun of light() stands on, across the sight, and fall on the other by a named share (uFireEdge.x; 0: both edges alike, as before).
    else {
      float rayLit = 0.5 + 0.5 * dot(safeNormalize(N - V * dot(N, V)), safeNormalize(L.sunDir - V * dot(L.sunDir, V)));
      float rayEdge = safePow(sunShare, uBodyThin);
      sunShare = rayEdge * uBodyRead.z * mix(1.0, rayLit, uFireEdge.x); skyShare = sunShare; path = 0.0;
      // A ray's middle line by dress (uFireRayLine; .x 0: none, a ray as before; the lead's order (a) of Dec 7, 2026, the text the family's builder's, agreed with the builder of the world at 8:11 AM MT). foc runs along a ray's
      // axis, so the normal's share across it as the eye sees it is 0 on the ray's middle and 1 at its two outlines: one less it, to a named power (.y), is the line. The body's own colour at its edges and the sun of light() at its
      // middle (the line cubed), both times a named amount (.x). No number of its own.
      if(uFireRayLine.x > 0.0){ float rl = safePow(max(1.0 - abs(dot(N, safeNormalize(cross(foc, V)))), 0.0), uFireRayLine.y); trans += (uFire.rgb * exp(-uAbsorb * (uFireMore.x * fRa)) + sunNow * (rl * rl)) * (uFireRayLine.x * rl); }
    }
  }
`;
// A body with a tube (the dress's `tube`; the lead's D145: the cloud is a clear shell with a thick rim, not a solid lens)
// is hollow inside its rim: past the tube's inner line the sight goes straight on, so the middle shows what is behind
// it where it stands (a solid ball would show the sky upside down there), and only the rim bends. No tube: as before.
const HOLLOW = /* glsl */ `
  float bodyIn = 1.0; float hollowIn = 1.0;
  // The rim's width is a share of the face's radius (uBodyTube.x), or, in a body of masses where a width is named (uBodyForm.y, metres; 0: none, as before), that width
  // all round, times a named share on the faces that look down (uBodyForm.z): the picture's rim is one width on a large lobe and a small one, and thin under the foot.
  float tubeX = uBodyTube.x;
  float tubeAt = 2.0 * R * sqrt(max(tubeX * (2.0 - tubeX), 0.0)); float tubeIn = (2.0 * R * abs(dot(N, V)) - tubeAt) / max(uBodyTube.z * R, 1e-6);
  float rimS = 2.0 * R * abs(dot(N, V)) - tubeAt;
  // LOBE_RIM
  if(!isSlab && uBodyTube.y > 0.0){
    float hollow = smoothstep(0.0, 1.5, tubeIn); hollowIn = hollow;
    // MILK_SOFT
#if ROUTE == 1
    trans = mix(trans, env(V), hollow);
#else
    trans = mix(trans, texture2D(uBehind, gl_FragCoord.xy / uRT).rgb, hollow);
#endif
  }
`;
// A body of masses with a named rim width (uBodyForm.y) is hollow by its lobes, not by each face's own ball: the hollow is
// every lobe drawn in by that width, joined roundly (uBodyLobe.z, metres), so the inner line is one outline that follows
// the body's own at one distance, with no ring where a small lobe meets a large one. The lobes are the masses' own
// middles and soft radii, times two named numbers (uBodyLobe.x, .y). The width is a named share on the faces that look down
// (uBodyForm.z) and leans by a named share with the side a face looks to (uBodyForm.w). A formula of the eye's straight ray; no read, no step.
const lobeRim = (lobes: number): string => /* glsl */ `
  if(uBodyForm.y > 0.0){
    float rimD = uBodyForm.y * mix(1.0, uBodyForm.z, smoothstep(0.2, 0.9, -N.y)) * (1.0 + uBodyForm.w * N.x); float rimAcc = 0.0;
    for(int i = 0; i < ${lobes}; i++){
      vec3 oc = vWp - (modelMatrix * vec4(uMilkLobe[i].xyz * uBodyLobe.x, 1.0)).xyz; vec3 pp = oc - V * dot(oc, V);
      rimAcc += exp(clamp((uMilkLobe[i].w * uBodyLobe.y - rimD - length(pp)) / uBodyLobe.z, -40.0, 40.0));
    }
    rimS = uBodyLobe.z * log(max(rimAcc, 1e-30)); tubeIn = rimS / max(uBodyTube.z * R, 1e-6);
  }
`.slice(1);
const smallBody = (own: GlassOwn): string => own.body === undefined ? '' : /* glsl */ `
${own.fire ? fireShape.slice(1) + '  float hollowIn = 1.0;\n' : HOLLOW.slice(1).replace('  // LOBE_RIM\n', own.body > 0 ? lobeRim(own.body) : '').replace('    // MILK_SOFT\n', own.body > 0 ? '    // The vapour does not start at the inner line as a cut edge: it comes in over a named share of the radius (uMilkFill.w; 0: at the line).\n    if(uMilkFill.w > 0.0) hollowIn = smoothstep(0.0, uMilkFill.w * R, rimS);\n' : '')}  trans = mix(trans, envLod(dout, uBodyRead.y), uBodyRead.x * bodyIn);${milkBody(own.body, own.tint, own.unlit, own.flow ?? '', own.streak === true, own.grey === true)}${own.fire ? fireLight : '\n  // A thick clear rim reads as a tube: besides the line at the outline a second, inner line stands where the sight has gone a named share of the face\'s radius in from it (uBodyTube.x), of its own amount (.y; 0: none) and width (.z of the radius, along the path); the band between the two keeps a named share of that line (.w; 0: dark between them). The lines of the sky take about a third of the tube and the lines of the sun all of it, so the tube is brightest on the side that looks to the sun.\n  if(!isSlab){ float tube = uBodyTube.y * max(exp(-tubeIn * tubeIn), tubeIn < 0.0 ? uBodyTube.w : 0.0); sunShare = safePow(sunShare, uBodyThin) * uBodyRead.z + tube * uTubeSun; skyShare = safePow(skyShare, uBodyThin) * uBodyRead.z + tube * 0.35; }'}
`;
// A small body's own cover at its outline (the lead's D127 item 4: the rims' stair-steps). A small body is a few tens
// of pixels wide and its brightest light sits on its outline, many times white: a pixel there is all line or none,
// and more samples on the target do not cure it (the mean of a line 20 times white with the sea is still white).
// So the body fades into what is behind it over its last uEdgeCover pixels (0: no fade, as before), by the square
// of the face's turn to the eye, which falls to nothing at the outline in step with the distance to it.
const EDGE_COVER = /* glsl */ `
  if(uEdgeCover > 0.0){
    float eq = dot(N, V); eq *= eq;
    float cover = clamp(eq / max(fwidth(eq) * uEdgeCover, 1e-6), 0.0, 1.0);
    col = mix(texture2D(uBehind, gl_FragCoord.xy / uRT).rgb, col, cover);
  }
`;
// A small body's image in the sea (the 'mirror' pass) cannot take EDGE_COVER: that reads the picture behind the glass,
// which in the mirror's pass still holds the frame before. Its outline is softened there by the blend instead: the
// mirror's material of a small body with an edge cover is drawn with alpha (see dress.ts), and what it hands out as
// alpha is the share of the pixel the body covers, by the same figure as EDGE_COVER's (the face's turn from the sight
// against its change over one pixel). On the mirror's material uEdgeCover is the cover's width in pixels with a minus
// before it (so the cover above stays off and no new uniform is needed); on every other it is zero or more and the
// alpha stays 1. It reads nothing of the frame. (Asked by the family's builder, whose plates' and icons' images in the
// sea kept stair-stepped outlines; the figure is its own to change.)
// A large body's cover at its outline (the lead's piece 14, Dec 5, 2026: the target gives no partial cover, so the
// outline stood stepped by one device pixel). The face fades into the picture behind over its last `px` pixels by the
// square of its turn to the eye, which falls to nothing at the outline in step with the distance to it (the small
// bodies' own measure, EDGE_COVER). Only where no part of the body stands behind the point (seamAt, the seams' own
// measure): a lobe's outline before another lobe keeps its whole pixel, or the picture behind the body would show
// through as a thin line inside it. It reads the picture behind, so the mirror's text must not ask for it.
const outlineCover = (px: number): string => /* glsl */ `  { float oq = dot(N, V); oq *= oq; float oc = max(clamp(oq / max(fwidth(oq) * ${px.toFixed(2)}, 1e-6), 0.0, 1.0), seamAt); col = mix(texture2D(uBehind, gl_FragCoord.xy / uRT).rgb, col, oc); }
`;
const MIRROR_COVER = /* glsl */ `
  if(uEdgeCover < 0.0){ float mq = dot(N, V); mq *= mq; gl_FragColor = vec4(col, clamp(mq / max(fwidth(mq) * -uEdgeCover, 1e-6), 0.0, 1.0)); return; }
`;
// A small body whose drawer leans it (a sheared model matrix: the stage's shear of a plate group, the lead's D111)
// needs its own normal matrix: the shared vertex text turns normals by the model's own 3 by 3, which is right for a
// turn and an even scale only. Where the model's x and z axes are not square to each other the face's normal is put
// right here; where they are (every body not leaned) nothing is done and no pixel moves.
const LEAN_NORMAL = /* glsl */ `
  if(abs(dot(modelMatrix[0].xyz, modelMatrix[2].xyz)) > 1e-6){ mat3 leanInv = inverse(mat3(modelMatrix)); N = safeNormalize(transpose(leanInv) * (leanInv * N)); }
`;
// Seed bubbles cast in a small solid (kit/spec/MOTION.md, "seed bubbles and flecks cast in the glass are fixed in it;
// they only glint as the sculpture turns"; the builder of the family, agreed with the builder of the world Dec 5, 2026,
// 11:36 PM MT). Up to four, each a point of the body's own frame (uSmallBubble.xyz, brought to the world by the model
// as the milk's lobes are) and a radius, metres (.w; 0: none). A bubble is a small mirror ball seen along the sight:
// inside its outline it gives the sun of light() by a faint fill (uSmallBubbleLook.y), a brighter rim (.z) and one hard
// point where the ball mirrors the sun to the eye (tightness .w), all times one gain (.x). It adds to the mirrored light
// only, beside the small glint, so it is still times F at the end and feeds the one bloom; it reads nothing of the frame.
// Compiled only where a dress names bubbles: every other text is as before.
// The water a small solid holds (./dress.ts, level): the body is a vessel, water under a flat top and air over it.
// uLevel: the top in the frame of the model (its height, the lean of its normal along x and along z, its radius; a
// radius of 0: no water, the body as it was). The sight runs on inside the glass along dg from the face. Where the
// face stands under the top, or the sight meets the top inside its rim, the picture is read through water, as the
// solid reads it (a full lens). Elsewhere the vessel is hollow: the picture is read nearer to straight behind
// (uLevelLook.x: the share of the lens kept). The top seen from above mirrors the sky by its own Fresnel share times
// uLevelLook.y, and the line where the top meets the wall is dark (uLevelLook.z: its half width as a share of the
// radius of the top; uLevelLook.w: how dark; found here, it is taken off the body's whole colour where that is made,
// so it runs to the outline through the mirror and the lines there). Every colour here is the sky, the picture
// behind or the light of light(): none written in.
const SMALL_LEVEL = /* glsl */ `
  float lvLine = 0.0; float lvAir = 0.0; float lvOver = 0.0; vec3 lvShine = vec3(0.0);
  if(uLevel.w > 0.0){
    float lvUnit = length(modelMatrix[1].xyz);
    vec3 lvN = safeNormalize(mat3(modelMatrix) * vec3(uLevel.y, 1.0, uLevel.z));
    vec3 lvC = (modelMatrix * vec4(0.0, uLevel.x, 0.0, 1.0)).xyz;
    float lvH = dot(lvN, vWp - lvC), lvD = dot(lvN, dg);
    float lvT = -lvH / (abs(lvD) > 1e-5 ? lvD : 1e-5);
    float lvQ = length(vWp + dg * lvT - lvC) / (uLevel.w * lvUnit);
    float lvQw = max(fwidth(lvQ), 1e-4);
    float lvTop = step(0.0, lvT) * (1.0 - smoothstep(1.0 - lvQw, 1.0 + lvQw, lvQ));
    // The top is seen only where the sight meets it before it leaves the body: past that the plane was still found,
    // and the edge of that far find stood as a thin dotted ring under the tip (Dec 12, 2026).
    lvTop *= step(lvT, chord);
    float lvHw = max(fwidth(lvH), 1e-7);
    float lvUnder = 1.0 - smoothstep(-lvHw, lvHw, lvH);
    float lvWet = max(lvUnder, lvTop);
    // The air on the sight: none under the water; where the sight meets the top inside the body, the share of its way
    // that lies over the top (so the mist thins toward the near edge of the top and is not cut along its far edge).
    lvAir = (1.0 - lvUnder) * mix(1.0, clamp(lvT / max(chord, 1e-6), 0.0, 1.0), lvTop); lvOver = lvH;
#if ROUTE == 1
    trans = mix(env(safeNormalize(mix(V, dout, uLevelLook.x))), trans, lvWet);
#else
    vec2 lvUv = mix(gl_FragCoord.xy / uRT, uvs, uLevelLook.x);
    trans = mix(inFrame(lvUv) ? texture2D(uBehind, lvUv).rgb : beyond(lvUv, dout), trans, lvWet);
#endif
    float lvF = 0.02 + 0.98 * safePow(1.0 - min(abs(lvD), 1.0), 5.0);
    trans = mix(trans, env(reflect(dg, lvN)), lvTop * (1.0 - lvUnder) * min(lvF * uLevelLook.y, 1.0));
    lvLine = uLevelLook.w * (1.0 - smoothstep(0.0, uLevelLook.z * uLevel.w * lvUnit, abs(lvH)));
    // The water is lit: it takes a share of the light about it (uLevelLit.z of the overhead light times uLevelLit.x plus
    // the sun times uLevelLit.y), and it gathers the sun where the sight, bent through the body, leaves toward it
    // (uLevelSun: the gain and the lobe of that fan). Both are of light() alone: dark when it is.
    // It leans (uLevelEdge.x): the side whose bent sight leaves toward the sun takes more of the sun, the far side more
    // of the overhead light. Under the dark line the top shows as a pale band of the same light (uLevelEdge.y: its
    // gain; uLevelEdge.z: its width in half widths of the dark line), added where the whole colour of the body is made.
    float lvSide = uLevelEdge.x * (2.0 * max(dot(dout, L.sunDir), 0.0) - 1.0);
    vec3 lvLit = L.zenith * (uLevelLit.x * (1.0 - lvSide)) + sunNow * (uLevelLit.y * (1.0 + lvSide));
    trans = mix(trans, mix(trans, lvLit, uLevelLit.z) * uLevelTint, lvWet);
    float lvW = uLevelLook.z * uLevel.w * lvUnit;
    lvShine = lvLit * (uLevelEdge.y * (1.0 - smoothstep(0.0, uLevelEdge.z * lvW, abs(lvH + (1.0 + uLevelEdge.z) * lvW))));
    trans += sunNow * (uLevelSun.x * lvWet * safePow(max(dot(dout, L.sunDir), 0.0), uLevelSun.y));
    // The fine bubbles on the wall under the water (uLevelFine: cells across the radius of the top, the size of a bubble
    // in cells, its gain): fixed in the glass, one in every second cell, lit by the light the water takes.
    // A bubble is a dark ring about a clear middle with a small bright dot high in it (uLevelRing: the share the ring
    // takes of the light behind it, the dot as a share of the bubble, the light at which the dot is whole: under it the
    // dot dims with the light once more, so by night it does not read as a star). At 0, 1, 0 it is the plain soft dot.
    if(uLevelFine.z > 0.0){
      vec3 fq = vWp - modelMatrix[3].xyz;
      fq = vec3(dot(fq, modelMatrix[0].xyz), dot(fq, modelMatrix[1].xyz), dot(fq, modelMatrix[2].xyz)) * (uLevelFine.x / (uLevel.w * lvUnit * lvUnit));
      // Each upright row of cells stands at its own height, so near the limb, where the rows stand one behind another,
      // the bubbles do not line up as rungs (SEEN Dec 12, 2026, Desktop, x about 1837, y 1185 to 1245).
      fq.y += fract(sin(dot(floor(fq.xz), vec2(12.9898, 78.233))) * 43758.5453);
      vec3 fc = floor(fq);
      vec3 fh = fract(sin(vec3(dot(fc, vec3(127.1, 311.7, 74.7)), dot(fc, vec3(269.5, 183.3, 246.1)), dot(fc, vec3(113.5, 271.9, 124.6)))) * 43758.5453);
      float fw = uLevelFine.y * (0.4 + 0.6 * fh.y);
      vec3 fo = (fq - fc - 0.25 - 0.5 * fh) / fw;
      float fd = length(fo), fon = lvUnder * step(0.5, fh.x);
      trans *= 1.0 - uLevelRing.x * fon * smoothstep(0.45, 0.75, fd) * (1.0 - smoothstep(0.8, 1.0, fd));
      float fday = uLevelRing.z > 0.0 ? min(dot(lvLit, vec3(0.3333)) / uLevelRing.z, 1.0) : 1.0;
      trans += lvLit * (uLevelFine.z * fon * fday * (1.0 - smoothstep(0.5 * uLevelRing.y, uLevelRing.y, length(fo - (1.0 - uLevelRing.y) * vec3(-0.3, 0.4, 0.0)))));
    }
  }
`;
// The mist in the air over the water a small solid holds (./dress.ts, mist; it needs the level): a soft veil that
// travels, never one that thins in place. Three layers of a soft noise that repeats (so the travel closes with the
// loop), each twice as fine as the one before and turned, so each goes its own way, are read at the middle of the sight through the body, in
// metres from the body's own middle (the mist is the body's and moves with it). uMist: the amount (0: none), the turn
// (how many times the noise has gone round, given for each draw by the loop's place alone), the cell of the first
// layer in metres and the cells it repeats over. uMistFall: the height over the water over which the mist thins, the
// share of it that stays high up, and the noise's values where the mist begins and where it is whole. uMistLook: the
// share of the light from overhead and of the sun's light of light() the
// mist shows (dark when they are) and the most of the picture it may take.
const SMALL_MIST_HEAD = /* glsl */ `
uniform vec4 uMist; uniform vec4 uMistFall; uniform vec3 uMistLook;
float mistHash(vec2 c, float period){
  uvec2 q = uvec2(ivec2(mod(c, period)));
  uint h = q.x * 1597334677u ^ q.y * 3812015801u; h ^= h >> 16; h *= 2246822519u; h ^= h >> 13;
  return float(h & 16777215u) / 16777215.0;
}
float mistNoise(vec2 p, float period){
  vec2 i = floor(p); vec2 f = fract(p); f = f * f * (3.0 - 2.0 * f);
  return mix(mix(mistHash(i, period), mistHash(i + vec2(1.0, 0.0), period), f.x), mix(mistHash(i + vec2(0.0, 1.0), period), mistHash(i + vec2(1.0, 1.0), period), f.x), f.y);
}
`;
const SMALL_MIST = /* glsl */ `
  if(uMist.x > 0.0 && lvAir > 0.0){
    vec2 mtQ = (vWp + dg * (0.5 * chord) - modelMatrix[3].xyz).xy / uMist.z;
    float mtGo = uMist.y * uMist.w;
    vec2 mtQ2 = mat2(0.8, 0.6, -0.6, 0.8) * mtQ * 2.0; vec2 mtQ3 = mat2(0.6, -0.8, 0.8, 0.6) * mtQ * 4.0;
    float mtN = 0.5 * mistNoise(mtQ - vec2(mtGo, 0.0), uMist.w) + 0.3 * mistNoise(mtQ2 - vec2(2.0 * mtGo, 0.0), 2.0 * uMist.w) + 0.2 * mistNoise(mtQ3 - vec2(4.0 * mtGo, 0.0), 4.0 * uMist.w);
    float mtD = uMist.x * smoothstep(uMistFall.z, uMistFall.w, mtN) * mix(uMistFall.y, 1.0, exp(-max(lvOver, 0.0) / max(uMistFall.x, 1e-6))) * lvAir;
    trans = mix(trans, L.zenith * uMistLook.x + sunNow * uMistLook.y, min(mtD * uMistLook.z, 1.0));
  }
`;
// A small solid may show its wall thin and crisp (./dress.ts, `thinWall`). uSmallWall: the power the outline's line is
// raised to again (over 1: thinner), then a second, soft line where the inner face of a wall would stand: its place
// and its width, shares of the line's own measure (0 where the sight meets the face head on, 1 at the outline), and
// its share of the sky's line. The sun's line takes the thin outline alone. Not on a slab's flat face.
const SMALL_WALL = /* glsl */ `
  if(!isSlab){
    float wlOld = sunShare; float wlAt = safePow(sunShare, 1.0 / max(uSunLine.w, 1e-6));
    sunShare = safePow(sunShare, uSmallWall.x);
    float wlIn = (wlAt - uSmallWall.y) / max(uSmallWall.z, 1e-6);
    skyShare += sunShare - wlOld + uSmallWall.w * exp(-wlIn * wlIn);
  }
`;
// The gauge marks etched on the wall of a small solid (./dress.ts, marks): short level strokes one over another, every
// uMarks.w th one longer. uMarks: the lowest and the highest stroke (heights in the frame of the model), the count of
// gaps between them (0: none, the body as it was), and which strokes are long. uMarkAt: where a stroke begins round
// the body (the sine and the cosine of its turn from the front toward +x) and how far round it runs (the sine of the
// turn of a short one and of a long one). uMarkLook: a stroke's half height as a share of a gap, the share of the
// body's whole colour it takes (the picture through it, its mirror and its lines alike), and the share of the dome's
// light of light() it shows in its place (dark when that is). Here the stroke is found; it is laid over the body's
// colour where that is made (the line after col).
const SMALL_MARKS = /* glsl */ `
  float mkOn = 0.0; vec3 mkPale = vec3(0.0);
  if(uMarks.z > 0.0){
    vec3 mkO = vWp - modelMatrix[3].xyz;
    vec3 mkP = vec3(dot(modelMatrix[0].xyz, mkO) / dot(modelMatrix[0].xyz, modelMatrix[0].xyz), dot(modelMatrix[1].xyz, mkO) / dot(modelMatrix[1].xyz, modelMatrix[1].xyz), dot(modelMatrix[2].xyz, mkO) / dot(modelMatrix[2].xyz, modelMatrix[2].xyz));
    float mkS = (mkP.y - uMarks.x) / max(uMarks.y - uMarks.x, 1e-6) * uMarks.z;
    float mkK = floor(mkS + 0.5);
    float mkSw = max(fwidth(mkS), 1e-5);
    float mkRow = (1.0 - smoothstep(uMarkLook.x - mkSw, uMarkLook.x + mkSw, abs(mkS - mkK))) * step(-0.5, mkS) * step(mkS, uMarks.z + 0.5);
    vec2 mkU = mkP.xz / max(length(mkP.xz), 1e-6);
    float mkA = mkU.x * uMarkAt.y - mkU.y * uMarkAt.x;
    float mkEnd = mix(uMarkAt.z, uMarkAt.w, step(mod(mkK, uMarks.w), 0.5));
    float mkAw = max(fwidth(mkA), 1e-5);
    mkOn = uMarkLook.y * mkRow * step(0.0, dot(mkU, uMarkAt.xy)) * smoothstep(-mkAw, mkAw, mkA) * (1.0 - smoothstep(mkEnd - mkAw, mkEnd + mkAw, mkA));
    mkPale = skyLight(vec3(0.0, 1.0, 0.0), V) * uMarkLook.z;
  }
`;
// uSmallBubbleStill (1: the body's swirl has its own flow, uFireSwirlFlow): the bubbles stand in the world's axes at the body's own size and place, as that swirl and its core do, so the body's turn (the
// rays') does not carry them round and back at the loop's seam (MEASURED Dec 13, 2026, Desktop, reduced motion, 479 to 480: 137 of the 190 px over 24 in the ball were the four bubbles' old and new
// places). A mirrored model (the sea's image) keeps its own side up. 0: by the model, as before.
const SMALL_BUBBLES = 'uniform vec4 uSmallBubble[4]; uniform vec4 uSmallBubbleLook; uniform float uSmallBubbleStill;\nfloat smallBubbles(vec3 P, vec3 V, vec3 S){\n  float sum = 0.0; float unit = length(modelMatrix[0].xyz);\n  for(int i = 0; i < 4; i++){\n    vec3 c = (uSmallBubbleStill > 0.5 ? modelMatrix[3].xyz + uSmallBubble[i].xyz * vec3(unit, unit * sign(determinant(mat3(modelMatrix))), unit) : (modelMatrix * vec4(uSmallBubble[i].xyz, 1.0)).xyz) - P; vec3 off = c - V * dot(c, V);\n    float q = length(off) / max(uSmallBubble[i].w * unit, 1e-6); float w = max(fwidth(q), 1e-4);\n    float disc = (1.0 - smoothstep(1.0 - w, 1.0 + w, q)) * step(1e-6, uSmallBubble[i].w);\n    vec3 bn = safeNormalize(-off / max(uSmallBubble[i].w * unit, 1e-6) - V * sqrt(max(1.0 - q * q, 0.0)));\n    sum += disc * (uSmallBubbleLook.y + uSmallBubbleLook.z * smoothstep(0.5, 1.0, q) + safePow(max(dot(reflect(V, bn), S), 0.0), uSmallBubbleLook.w));\n  }\n  return uSmallBubbleLook.x * sum;\n}\n';
const smallUniforms = (own: GlassOwn): string => !own.small ? '' : 'uniform float uTubeSun; uniform float uSlabM, uSlabReach, uOwnReach, uSlabMirror, uSlabDew, uSlabNear, uEdgeCover; uniform vec3 uSlabEdge; uniform vec4 uSlabLine; uniform vec2 uSlabLineMore; uniform vec3 uSlabRipple; uniform vec4 uSlabDrops; uniform vec4 uSlabFill; uniform vec4 uSmallGlint; uniform mat4 modelMatrix;\n// The glint of a small body (the builder of the family, agreed with the builder of the world Dec 5, 2026, 10:56 PM MT): the sun of light() mirrored on the outer face, as glintLobe has it, with a gain and a tightness of its own (uSmallGlint; gain 0: none, as before).\nfloat smallGlint(vec3 rd, vec3 S, vec3 n){ return uSmallGlint.x * safePow(max(dot(rd, S), 0.0), uSmallGlint.y) + uSmallGlint.z * safePow(max(dot(n, safeNormalize(vec3(S.x, 0.0, S.z)) * 0.8660 + vec3(0.0, 0.5, 0.0)), 0.0), uSmallGlint.w); }\n' + (own.wide ? 'uniform float uSeenWide;\n' : '') + (own.bubbles ? SMALL_BUBBLES + (own.bubbleLight ? 'uniform vec2 uSmallBubbleLight;\n' : '') : '') + (own.level ? 'uniform vec4 uLevel; uniform vec4 uLevelLook; uniform vec3 uLevelLit; uniform vec2 uLevelSun; uniform vec3 uLevelEdge; uniform vec3 uLevelTint; uniform vec3 uLevelFine; uniform vec3 uLevelRing;\n' : '') + (own.marks ? 'uniform vec4 uMarks; uniform vec4 uMarkAt; uniform vec4 uMarkLook;\n' : '') + (own.thinWall ? 'uniform vec4 uSmallWall;\n' : '') + (own.mist ? SMALL_MIST_HEAD.slice(1) : '') + (own.slabMore || own.slabRoll ? SLAB_MORE_UNIFORMS : '') + (own.slabRoll ? SLAB_ROLL_UNIFORMS : '') + (own.slabFoot ? SLAB_FOOT_UNIFORMS : '') + (own.slabUpright ? SLAB_UPRIGHT_UNIFORMS : '') + (own.body === undefined ? '' : 'uniform vec4 uBodyRead; uniform float uBodyThin; uniform vec4 uBodyTube; uniform vec4 uBodyForm;\n' + (own.fire ? 'uniform vec4 uFire, uFireBody, uFireLook, uFireMore; uniform vec3 uFireCore, uFireCoreAt, uFireArms, uFireGold; uniform vec4 uFireEdge; uniform vec2 uFireRay;\nuniform vec4 uFireSwirl, uFireSwirlTint; uniform vec2 uFireSwirlFlow; uniform vec2 uFireRayLine; uniform vec4 uFireWall; uniform vec3 uFireWallTint;\nfloat fireHash(float x){ x = fract(x * 0.1031); x *= x + 33.33; return fract((x + x) * x); }\n' : '') + (own.body > 0 ? `uniform mat4 uInvModelOwn; uniform vec4 uMilkLobe[${own.body}]; uniform vec4 uMilk; uniform vec4 uMilkLook; uniform float uMilkEven, uMilkNear; uniform vec4 uMilkFill; uniform vec4 uBodyLobe;${own.tint ? ' uniform vec4 uMilkTint, uMilkHeart;' : ''}${own.flow ? ' uniform float uMilkClimb; uniform vec4 uMilkWisp;' : ''}${own.streak ? ' uniform vec4 uMilkStreak;' : ''}${own.grey ? ' uniform float uMilkGrey;' : ''}\n` : ''));

/** What the small bodies' glass is told when a shader is made. Nothing given: the glass as every large body has it. */
// A dressed body's own lights for a draw (./dress.ts, `inner`): a gleam, a band of light, a swelling core inside the
// body. Each is a soft ball about a middle (world space, metres) that a half-length may stretch into a band. It is
// read along the sight from the body's face inward: the nearest the sight passes to the light's middle line, through
// a bell of the light's soft radius. x, y, z and the radius in uGleam; the half-length and the amount in uGleamAlong.
// The colour is the body's sun of light() (so it is dark when that is), unless the dress names one of its own
// (uGleamOwn, its fourth 1), which only what the kit says glows may.
const gleamText = (most: number): string => /* glsl */ `
#define GLEAM_MOST ${most}
uniform vec4 uGleam[GLEAM_MOST]; uniform vec4 uGleamAlong[GLEAM_MOST]; uniform vec4 uGleamOwn; uniform int uGleamCount;
float gleamAt(vec3 ro, vec3 rd){
  float sum = 0.0;
  for(int i = 0; i < GLEAM_MOST; i++){
    if(i >= uGleamCount) break;
    vec3 h = uGleamAlong[i].xyz; vec3 w0 = ro - uGleam[i].xyz;
    float hh = dot(h, h); float b = dot(rd, h); float d = dot(rd, w0); float e = dot(h, w0);
    float den = hh - b * b; float s = den > 1e-12 ? clamp((e - b * d) / den, -1.0, 1.0) : 0.0;
    float t = max(b * s - d, 0.0);
    vec3 q = w0 + rd * t - h * s; float r = max(uGleam[i].w, 1e-6);
    sum += uGleamAlong[i].w * exp(-dot(q, q) / (r * r));
  }
  return sum;
}
`;
// A slab's top by picture (./dress.ts, `slabTop`; the Map's land). The dress hands two pictures the size of the body's top
// and the matrix from a point of the stage to them: the top's normal, which stands in the mesh's own place where the face
// looks up (between the two tilts of uSlabTopTilt), and its lines, each a soft bell about the line's middle (uSlabTopBell.x
// its width in texels, .yz the picture's size), so the distance to the middle is read back between texels. A line is as wide
// as the frame's pixels say (whole within uSlabTopPx.x of its middle, none beyond .y), not as the texel is shown, and is
// laid over the body's colour in a steady light of its own (uSlabTopLine: its colour times the frame's white after the
// exposure, uSlabTopWhite.x, and its share). Every number is the dress's. Compiled only for a dress that names it.
const SLAB_TOP_UNIFORMS = 'uniform sampler2D uSlabTopNormal, uSlabTopLines; uniform mat3 uSlabTopUv; uniform vec2 uSlabTopTilt, uSlabTopWhite, uSlabTopPx; uniform vec3 uSlabTopBell; uniform vec4 uSlabTopLine; float slabTopLineAt = 0.0;\n';
const SLAB_TOP_NORMAL = /* glsl */ `
  {
    vec2 stUv = (uSlabTopUv * vec3(Wp.x, Wp.z, 1.0)).xy;
    float stTop = smoothstep(uSlabTopTilt.x, uSlabTopTilt.y, N.y);
    N = safeNormalize(mix(N, texture2D(uSlabTopNormal, stUv).xyz * 2.0 - 1.0, stTop));
    vec2 stTexel = stUv * uSlabTopBell.yz;
    float stPerPx = sqrt(abs(dFdx(stTexel).x * dFdy(stTexel).y - dFdx(stTexel).y * dFdy(stTexel).x)); // texels to a pixel of the frame
    float stBell = texture2D(uSlabTopLines, stUv).r;
    float stFar = uSlabTopBell.x * sqrt(-log(max(stBell, 1.0 / 255.0))) / max(stPerPx, 1e-4); // pixels to the line's middle (the picture holds 255 steps)
    // The keeper's line, Dec 12, 2026: where the picture reads its lowest steps no line is near, so none is drawn, however many texels a
    // pixel holds (a land under 362 pixels wide was lit white as one: the Map on a Short frame, 667 x 375 at ratio 1). Under 5.28 texels to
    // a pixel the factor is 1 wherever the line had any share: the same picture to the bit.
    slabTopLineAt = (1.0 - smoothstep(uSlabTopPx.x, uSlabTopPx.y, stFar)) * stTop * smoothstep(1.0 / 255.0, 2.0 / 255.0, stBell);
  }
`;
// LAB (cell clear): the soft greater of two colours (the world's lab function `labSoftMax`, carried by hand) and its softness.
const LAB_CLEAR_SOFT = 0.25;
const LAB_CLEAR_MAX = 'vec3 labSoftMax(vec3 a, vec3 b, float k){ vec3 e = b * k + 1e-4; return 0.5 * (a + b + sqrt((a - b) * (a - b) + e * e)); }\n';
// A body cut at the water's level (./dress.ts, `waterCut`; the Map's land as it rises out of the sea). The sea is a picture
// and hides nothing, so a body that stands partly under the resting water is cut there: a point under the level
// (uWaterCut.x, the stage's metres) is not drawn, and the cut's edge is soft over uWaterCut.y pixels of the frame (the
// height over the level against its change over one pixel), so the waterline has no stairs. In the eye's pass the edge
// is laid over the picture behind the glass; the mirror's pass may not read that picture (it still holds the frame
// before), so there the edge is the alpha the text hands out and the dress draws the mirror's material with a blend.
// The soft edge is the end of the text's: a text that leaves earlier (a small body's own covers, a vapour's pass) is cut
// hard. Both numbers are the dress's. Compiled only for a dress that names it.
const WATER_CUT_UNIFORMS = 'uniform vec2 uWaterCut; float waterCutAt = 1.0;\n';
const WATER_CUT_IN = '  waterCutAt = clamp((vWp.y - uWaterCut.x) / max(fwidth(vWp.y) * uWaterCut.y, 1e-6) + 0.5, 0.0, 1.0); if(waterCutAt <= 0.0) discard; // under the water: not drawn\n';
const WATER_CUT_EYE = '  gl_FragColor.rgb = mix(texture2D(uBehind, gl_FragCoord.xy / uRT).rgb, gl_FragColor.rgb, waterCutAt); // the waterline: soft over the picture behind\n';
const WATER_CUT_MIRROR = '  gl_FragColor.a *= waterCutAt; // the waterline in the sea\'s image: soft by the blend\n';
// The light of each place on such a top (./dress.ts, `slabTop.light`; the Map's edge of night): a third picture over the same
// rectangle, read at the same point of the stage. In red, green and blue the share of its own colour the body keeps there
// (255 is uSlabTopLightMost times), laid before the lines; in alpha the share of their own light the lines keep there,
// and the same alpha is the sun's share of the place: the sun of light() on the body falls by it before the body's
// glint and its lit sides are made (SLAB_TOP_SUN, the land's seam), so no glint stands on the night's side.
// Compiled only for a dress that names it.
const SLAB_TOP_LIGHT_UNIFORMS = 'uniform sampler2D uSlabTopLight; uniform vec2 uSlabTopLightMost; uniform vec3 uSlabTopGlow; vec3 stMirrorWas = vec3(0.0); vec3 stFillWas = vec3(0.0); float stClear = 0.0;\n';
// What the top mirrors, kept apart before the covers, so the light picture can leave it clear (SLAB_TOP_LIGHT). The flat top only (no drops on it: slabWet is 1).
// The wall of such a slab by the sun's height (./dress.ts, `slabTop.light.wallDay`; asked by the land's builder, Dec 12, 2026: the
// Map's rolled wall of clear glass shows the bright day behind it and the land's own light, so at 8 AM it stood as a pale pink
// outline round the whole country, brighter than the land's crests; approved Desktop 09 shows the wall at dusk only). The faces
// that are no flat top (the rolled wall: `isSlab` false) keep 1 less a named share of their colour (.x) as the sun of light()
// stands from a named height (.y) to another (.z), the sine of its altitude; under the first height nothing changes, so a dusk
// and a night are as they were. The top's lines are laid after it and keep their own light. Compiled only for a dress that names it.
const SLAB_WALL_DAY_UNIFORMS = 'uniform vec3 uSlabWallDay; float stWallIs = 0.0;\n';
const SLAB_WALL_DAY_IS = '  stWallIs = isSlab ? 0.0 : 1.0;\n';
const SLAB_WALL_DAY = '  gl_FragColor.rgb *= 1.0 - stWallIs * uSlabWallDay.x * smoothstep(uSlabWallDay.y, uSlabWallDay.z, L.sunDir.y); // the wall by the sun\'s height\n';
// The wall by the light of its place (./dress.ts, `slabTop.light.wallDay.lit`; asked by the land's builder, Dec 15, 2026, 4:22 PM MT:
// the wall takes the light of its place as the top does, so on the Map's dusk side it stood lavender and several times as light as
// on the night side, where approved Desktop 09 holds it dark glass on both). The same faces keep a named share of each of their
// three colours (uSlabWallLit) as the light of their place (stLight.a) stands from one named level to another (uSlabWallLitAt);
// under the first nothing changes. Compiled only for a dress that names it; LAB ONLY.
const SLAB_WALL_LIT_UNIFORMS = 'uniform vec3 uSlabWallLit; uniform vec2 uSlabWallLitAt;\n';
const SLAB_WALL_LIT = '  gl_FragColor.rgb *= mix(vec3(1.0), uSlabWallLit, stWallIs * smoothstep(uSlabWallLitAt.x, uSlabWallLitAt.y, stLight.a) * (1.0 - smoothstep(uSlabWallDay.y, uSlabWallDay.z, L.sunDir.y))); // the wall by the light of its place\n';
const SLAB_TOP_CLEAR = '  stClear = 1.0 * step(1e-6, uSlabTopGlow.x + uSlabTopGlow.y + uSlabTopGlow.z) * (isSlab ? smoothstep(0.0, 0.5, N.y) : 0.0); stMirrorWas = refl * F; stFillWas = (L.zenith * uSlabFill.x + L.horizon * uSlabFill.y + L.seaUp * uSlabFill.z) * (slabUp * uSlabFill.w * F);\n';
const SLAB_TOP_SUN = '  sunNow *= texture2D(uSlabTopLight, (uSlabTopUv * vec3(Wp.x, Wp.z, 1.0)).xy).a; // the sun of its place\n';
// The light of its place by the slope of the land against the sun: a sun held 30 degrees up on its own side (so a level top is lit the same at every hour of the day), a lit side at most 1.6 of level ground, a side turned from the light keeping a blue floor of its place's light, and the top's mirror taking 0.6 of the hue of its place. The lab's switches that chose these (Dec 11, 2026) are taken out: one text, the one every page hands the driver.
const SLAB_TOP_LIGHT = '  vec4 stLight = texture2D(uSlabTopLight, (uSlabTopUv * vec3(Wp.x, Wp.z, 1.0)).xy);\n  float stTopAt = smoothstep(0.3, 0.7, safeNormalize(vN).y); float stLitRaw = L.sunDir.y > 0.0 ? clamp(dot(N, (safeNormalize(vec3(L.sunDir.x, 0.0, L.sunDir.z)) * 0.8660 + vec3(0.0, 0.5, 0.0))) / max(0.5, 1e-3), 0.0, 1.6) : 1.0; vec3 stLit = mix(vec3(0.075, 0.135, 0.20), vec3(1.0), stLitRaw);\n  gl_FragColor.rgb = (gl_FragColor.rgb - stMirrorWas) * (stLight.rgb * uSlabTopLightMost.x) * mix(vec3(1.0), stLit, stTopAt) + (stMirrorWas - stClear * stFillWas) * mix((stLight.rgb * uSlabTopLightMost.x), vec3(1.0), stClear) * mix(vec3(1.0), stLight.rgb / max(max(stLight.r, max(stLight.g, stLight.b)), 1e-4), stTopAt * 0.6) + stLight.rgb * uSlabTopLightMost.x * uSlabTopGlow * (uSlabTopWhite.x * (1.0 - min(F, 1.0)) * mix(1.0, 2.0, 1.0 - smoothstep(0.3, 0.7, safeNormalize(vN).y)) * mix(vec3(1.0 - 0.8 * (1.0 - smoothstep(-0.3, 0.5, dot(N, L.sunDir)))), stLit, stTopAt)); // LAB candidate: the light of its place by the slope of the land against the sun\n';
const SLAB_TOP_LINE_LIT = '  gl_FragColor.rgb = mix(gl_FragColor.rgb, uSlabTopLine.rgb * (uSlabTopWhite.x * mix(uSlabTopLightMost.y, 1.0, stLight.a)), slabTopLineAt * uSlabTopLine.a); // the top\'s lines: a light of their own, as much of it as their place keeps\n';
export interface GlassOwn {
  /**
   * LAB (cell clear, turn 1; the lead's order of Dec 10, 2026, 5:31 PM MT, D413 and D418; never in a head): clear glass is never darker
   * than what stands straight behind it. In the eye's pass (ROUTE 0, where the world's lab line stands; the pass of what faces away is
   * left whole) the body's finished pixel is the soft greater (`LAB_CLEAR_MAX`, the world's lab function carried by hand) of itself and
   * what is drawn straight behind it (TURN 2, the lead's ruling A1 of 6:00 PM MT: the frame behind at the pixel's own place, the
   * world's second way; turn 1 took the sky along the sight by its own function, which under the horizon is a mirrored sea that is
   * not behind the body), `LAB_CLEAR_SOFT` its softness. Left out: the text is as before.
   */
  clear?: boolean;
  /** A card (./tornado.ts): a face that shows nothing of its own, so it mirrors nothing. */
  card?: boolean;
  /** The body's masses have a colour of their own (`milk.tint`, ./dress.ts). */
  tint?: boolean;
  /** The body's vapour moves: up its own height or out from its middle (`milk.flow`, ./dress.ts). A word of the text. */
  flow?: 'up' | 'out';
  /** The body's light stands in streaks (`milk.streak`, ./dress.ts). A word of the text. */
  streak?: boolean;
  /** A body of vapour by formula only: its light gives up a named share of its colour (uMilkGrey; ./dress.ts, `milk.grey`). Left out: none, and the text is as before. */
  grey?: boolean;
  /** How many of a tinted body's first masses only cover and carry none of its heart's light (`milk.unlit`, ./dress.ts). A word of the text, with `tint` alone. */
  unlit?: number;
  /**
   * The least radius, metres, a face is bent by. GLASS.floorM where none is given. It is no word of the text: the
   * dress hands it as a value (uFloorM; the lead's ruling of Dec 7, 2026, 1:54 PM MT), so two bodies that differ by
   * their floor alone are drawn by one program. The option only tells a small body's dress from a large one's.
   */
  floorM?: number;
  /** True for a solid drawn by the small bodies' branch (true radius, slab, reaches of its own). */
  small?: boolean;
  /** A small solid with a body (a blurred read, a rim amount, an inner light, a white body): the count of the white body's balls, 0 where it has none. Left out: clear glass. */
  body?: number;
  /** A small solid ball that holds a small upright picture of a wide field (./dress.ts, `seenWide`). Left out: the glass's own read, and the text is as before. */
  wide?: boolean;
  /** A small solid with seed bubbles cast in it (./dress.ts, `bubbles`). Left out: none, and the text is as before. */
  bubbles?: boolean;
  /** The bubbles show a named share of the overhead light beside the sun (./dress.ts, bubbles.light): one line of the small solid differs, only in the text of a dress that names it. */
  bubbleLight?: boolean;
  /** A small solid that holds water to a level (./dress.ts, `level`). Left out: none, and the text is as before. */
  level?: boolean;
  /** A small solid with gauge marks etched on its wall (./dress.ts, `marks`). Left out: none, and the text is as before. */
  marks?: boolean;
  /** A small solid whose wall shows thin and crisp, with a soft inner line (./dress.ts, `thinWall`). Left out: none, and the text is as before. */
  thinWall?: boolean;
  /** A small solid with mist in the air over its water (./dress.ts, `mist`; only with `level`). Left out: none, and the text is as before. */
  mist?: boolean;
  /** A small solid whose dress names one of the slab's further options (./dress.ts: `slabEdge.fill`, `slabEdge.band`, `slabLine.sunSide`, `slabSparkle`). Left out: none, and the text is as before. */
  slabMore?: boolean;
  /** A small solid whose dress names the slab's rolled rim (./dress.ts: `slabRoll`, `slabLine.inward`): the further options' text with the rim's two shares in it. Left out: none, and the text is as before. */
  slabRoll?: boolean;
  /** A small solid whose dress names a number of the foot's line's own (./dress.ts: `slabLine.footSun`, `footShare`, `footWidth`): the text with the three in it. Left out: none, and the text is as before. */
  slabFoot?: boolean;
  /** A small solid whose dress names `slabSparkle.upright` (./dress.ts): the points upright on the screen (slabUpright), over the further options' text. Left out: none, and the text is as before. */
  slabUpright?: boolean;
  /** A small solid whose dress names `arrival` (./dress.ts): it may be drawn forming, by a cover of light()'s colours (SMALL_ARRIVAL). Left out: the text is as before. */
  smallArrival?: boolean;
  /** A forming small solid with a fire lights its own vapour (FIRE_MIST; ./dress.ts, `arrival.fire`). Left out: the text is as before. */
  fireMist?: boolean;
  /** A small solid with a body that carries a fire (the small sun): a coloured body with one inner light inside a clear ball about the mesh's own origin. */
  fire?: boolean;
  /** A dressed body that may hold lights of its own for a draw (./dress.ts, `inner`): the most of them. Left out: none, and the text is as before. */
  gleam?: number;
  /**
   * A dressed body of pieces whose pieces differ in look inside one draw (./dress.ts, `pieceLook`): each piece's share
   * of the body's milk (PIECE_MILK, read by the solid's milk) and of its absorb colour. Left out: the text is as before.
   */
  pieceLook?: boolean;
  /**
   * The large cloud's vapour at a share of the frame's size (METHOD part 2 and 16; the vapour's seam, D109). Left out:
   * the glass marches its own vapour where it stands. 'march': this text draws the march alone, premultiplied colour
   * and cover, from the same start on the inner wall and the same bent ray as the glass, into a smaller target.
   * 'key': it draws in red how far from the eye that start lies, metres, less uVHalfRef (0 where the ray enters no hollow).
   * 'lift': the glass reads the two with vapourLift in place of marching.
   */
  vapour?: 'march' | 'key' | 'lift';
  /** A large body's cover at its outline, device pixels (outlineCover). Left out or 0: none, the text as before. Never for a text drawn into the mirror. */
  outlinePx?: number;
  /**
   * The large body reads its arrival (MOTION 9.1 and 9.3; WorldArrival in src/core/frame.ts) from uArrival: x how far
   * the glass is clear (1 the glass as it stands, 0 no glass, the vapour alone), y the whole body's opacity, z how far
   * the clouding runs ahead at the outline (GLASS.arrival.spread). The text then puts out premultiplied colour and
   * cover, so its material blends while an arrival runs. Left out: the text is as before.
   */
  arrival?: boolean;
  /** A slab whose top is given by picture (./dress.ts, `slabTop`): its normal and, with its light (`slabLight`), its lines (SLAB_TOP_NORMAL, SLAB_TOP_LINE_LIT). Left out: none, and the text is as before. */
  slabTop?: boolean;
  /** With `slabTop`: the top's light by picture too (SLAB_TOP_LIGHT). Left out: none, and the text is as with `slabTop` alone. */
  slabLight?: boolean;
  /** With `slabLight`: the wall by the sun's height too (SLAB_WALL_DAY). Left out: none, and the text is as with `slabLight` alone. */
  slabWallDay?: boolean;
  /** With `slabWallDay`: the wall by the light of its place too (SLAB_WALL_LIT). Left out: none, and the text is as with `slabWallDay` alone. */
  slabWallLit?: boolean;
  /** A body cut at the water's level (./dress.ts, `waterCut`; WATER_CUT): the eye's text or the mirror's. Left out: no cut, and the text is as before. */
  waterCut?: 'eye' | 'mirror';
}

// The vapour's ray. At rest it starts on the inner wall and runs as the wall bends it. While the glass clouds the
// bend goes with the glass: the start eases to the outer face and the way to the straight sight line, so the vapour
// does not jump on the screen when the last of the glass is gone and it meets the wall's straight ray (below).
// Where the ray cannot leave the wall into the hollow no vapour is marched, and at rest the wall's own lines stand
// there. While the glass clouds the wall hides nothing: the vapour of the body behind this wall is read on the
// straight ray from the face, in the march, in its key and in the glass that lifts them, or a seam would stand as
// an empty line across the vapour. At rest (clear glass) no line of this runs.
const VAPOUR_RAY = /* glsl */ `
  vec3 vapourFrom = P2, vapourDir = dc;
  if(uArrival.x < 1.0){ vapourFrom = mix(Wp, P2, uArrival.x); vapourDir = safeNormalize(mix(V, dc, uArrival.x)); }
`;
// The wall of the large cloud reads the vapour on the straight sight line from its face, where the ray cannot enter
// the hollow. `when` is the text's own test: at a seam (the glass runs on into the body behind it, and the wall
// stood as a dark line of bare sky across the mass) and, in a text that reads its arrival, while the glass clouds.
const wallVapour = (when: string, arrival: boolean): string => /* glsl */ `
    vec4 wallVap = vec4(0.0);
    if(${when}){
#if VAPOUR_AT == 2
      gl_FragColor = marchVapour(Wp, V, uVSteps, ign(gl_FragCoord.xy)); return;
#elif VAPOUR_AT == 3
      gl_FragColor = vec4(length(Wp - cameraPosition) - uVHalfRef, 0.0, 0.0, 1.0); return;
#elif VAPOUR_AT == 1
      wallVap = vapourLift(uVHalf, uVHalfKey, suv, uVHalfSize, length(Wp - cameraPosition) - uVHalfRef);
#else
      wallVap = marchVapour(Wp, V, uVSteps, ign(gl_FragCoord.xy));
#endif
    }
${arrival ? '    if(uArrival.x < 1.0) vapourAlone = wallVap;\n' : ''}    massCover = wallVap.a;
`;
// A seam before the mass (the lead's order, Dec 5, 2026: a front lobe before a back one reads as one body, a bright
// rim and no dark line beside it across the mass). The seam's wall shows the mass behind it on the straight ray.
const SEAM_MASS_WALL = /* glsl */ `
    seen = seen * (1.0 - wallVap.a * seamAt * uSeamMass.x) + wallVap.rgb * (seamAt * uSeamMass.x);
`;

// The end of a text that reads its arrival. Whole (both 1) takes no line of it. The glass clears from its core
// outward, so it clouds from the outline inward: by the face's turn to the eye the wall, its lines and the bent
// picture go first at the outline and last where the body faces the eye, and what stands in their place is the
// vapour's own colour and cover over what lies under the body (the blend's, not a read of the picture behind).
// A small body's arrival (kit/spec/MOTION.md 9.1 at the small bodies' size; fault 100, the lead's ruling of Dec 6,
// 2026: by a cover of light()'s own colours inside the outline, NOT the vapour's march: the bodies are small and many).
// uSmallArrival: how far the glass is clear, how far the vapour has gathered, the body's opacity, and how soft the two
// fronts are. The vapour is a soft cover that gathers inward: it stands at the outline first and closes over the core
// last. The glass clears from its core outward, as the large body's does (ARRIVAL_OUT): at the core first, at the
// outline last. The measure of core and outline is the face's turn to the eye, or, where the dress names the body's
// radius (uSmallArrivalLook.w, metres in the model's frame; a flat plate's face has one turn all over), the pixel's
// distance across the sight from the model's own origin against that radius. The cover's colour is a white body lit by
// light(): the sky's fill by the milk's own formula (uSmallArrivalFill: the zenith's, the horizon's, the sea's shares)
// and the ONE sun on the side that looks to it (uSmallArrivalLook.y, with a floor .z away from it), so it is dark when
// light() is; at its most it hides a named share (.x) of what is behind. Cover out: the pixel's colour is handed out
// times its cover and the cover as alpha, so the body blends while the arrival runs (the dress sets the blend for that
// draw); whole (glass 1, opacity 1) the text hands out what it did before and no pixel moves. In the sea's image the
// same, by the straight alpha that image is laid with. Compiled only where a dress names `arrival`: every other text
// is as before.
// THE COVER'S LUMPS (uSmallGrain: lumps a metre, eat, light, soft; .w 0: none and the text draws what it drew; fault
// 284, the lead's ruling of Dec 8, 2026, 9:21 PM MT): an even cover inside the outline read as a grey husk of the
// body. Two bent sines of the pixel's place about the body's origin give lumps that stand still in the body; the
// cover is eaten from the outline inward by the measure of core and outline times the face's turn less the lump, so
// its edge is soft and uneven and a far point of the body (a ray) thins to wisps; the lump leads the cover's light
// down. A cover times the lumps alone was a marbled ball with a hard outline, and is not this.
// THE OUTLINE'S FLOOR (uSmallCover.z): the least the outline's fade leaves of the cover; 0: the fade as it was.
// A BALL BEHIND THE BODY (uSmallDisc: its centre in the world and its radius, metres; .w 0: none; uSmallCover.xy):
// inside the ball, across the sight, the body is thinned to a share, coming back from a share of the ball's radius
// to its edge. The pixel's distance from the centre is taken across the sight in the world, so it needs no target.
const SMALL_ARRIVAL_UNIFORMS = 'uniform vec4 uSmallArrival, uSmallArrivalLook, uSmallGrain, uSmallDisc; uniform vec3 uSmallArrivalFill; uniform vec3 uSmallCover;\n' + 'uniform float uSmallThin;\n';
const SMALL_ARRIVAL = /* glsl */ `
  float arrGlass = 1.0; vec4 arrMist = vec4(0.0);
  vec3 arrOff = uSmallDisc.xyz - vWp; arrOff -= V * dot(arrOff, V);
  float arrBody = uSmallArrival.z * mix(uSmallCover.x, 1.0, smoothstep(uSmallCover.y, 1.0, length(arrOff) / max(uSmallDisc.w, 1e-6)));
  if(uSmallArrival.x < 1.0 || uSmallArrival.z < 1.0){
    arrOff = modelMatrix[3].xyz - vWp; vec3 arrAt = arrOff * uSmallGrain.x; arrOff -= V * dot(arrOff, V);
    float core = uSmallArrivalLook.w > 0.0 ? 1.0 - clamp(length(arrOff) / (uSmallArrivalLook.w * length(modelMatrix[0].xyz)), 0.0, 1.0) : abs(dot(N, V));
    arrGlass = smoothstep(0.0, 1.0, uSmallArrival.x * (1.0 + uSmallArrival.w) - (1.0 - core) * uSmallArrival.w);
    float gather = smoothstep(0.0, 1.0, uSmallArrival.y * (1.0 + uSmallArrival.w) - core * uSmallArrival.w) * uSmallArrivalLook.x;
    float arrUp = 0.5 + 0.5 * N.y;
    vec3 arrLit = L.zenith * uSmallArrivalFill.x * mix(0.6, 1.0, arrUp) + L.horizon * uSmallArrivalFill.y + L.seaUp * uSmallArrivalFill.z * (1.0 - arrUp) + L.sun * (uSmallArrivalLook.y * mix(uSmallArrivalLook.z, 1.0, max(dot(N, L.sunDir), 0.0)));
    // FIRE_MIST
    if(uSmallGrain.w > 0.0){
      float grain = 0.5 + 0.5 * sin(arrAt.x + 1.5 * sin(arrAt.y + arrAt.z)) * sin(arrAt.y + 1.5 * sin(arrAt.z - arrAt.x));
      gather *= smoothstep(0.0, uSmallGrain.w, core * abs(dot(N, V)) - uSmallGrain.y * grain); arrLit *= 1.0 - uSmallGrain.z * grain;
    }
    // The cover's own outline is soft by the body's edge cover where the dress asks one (EDGE_COVER's figure).
    if(uEdgeCover > 0.0){ float aq = dot(N, V); aq *= aq; gather *= max(uSmallCover.z, clamp(aq / max(fwidth(aq) * uEdgeCover, 1e-6), 0.0, 1.0)); }
    // The gathered vapour thins with the body (uSmallThin: the power of the opacity its cover is cut by; 0: as it was). Lit by light() it is far brighter than what is behind it, so a share of it by the opacity alone still reads whole.
    gather *= safePow(uSmallArrival.z, uSmallThin);
    arrMist = vec4(arrLit * gather, gather);
  }
`;
// A FORMING BODY WITH A FIRE LIGHTS ITS OWN VAPOUR (the lead's D1201 and D1213 of Dec 13, 2026: at glass 0 a forming sun stood as a flat
// grey disc with grey rays, its fire all inside the glass's share). The vapour's light is changed for the fire's own (uFire.rgb, as the
// drawer tells its level, times uSmallFireLit.x, coloured by the body's own glass over uSmallFireLit.y of the ball's radius): by a bell
// about the body's own origin across the sight (uSmallFireMist.x at its middle, .y of the ball's radius wide) and a share that falls
// away outside the ball (.z, by .w of the radius; from uSmallFireRing.z of the radius outward, under 0: everywhere), so the core glows
// through the vapour and the rays are lit from their roots; and at the rim, where the face turns from the eye (uSmallFireRing.x, over .y
// of that turn), so the ball has a ring. The
// change goes down as the glass clears (the power uSmallFireLit.z of what is left of the vapour; 0: it does not). Compiled only where a
// dress names both a fire and `arrival.fire`; a whole body (glass 1, opacity 1) never runs it.
const FIRE_MIST = /* glsl */ `
    { float fmd = length(arrOff) / max(uFire.w, 1e-6);
      float fmk = clamp(uSmallFireMist.x * exp(-fmd * fmd / max(uSmallFireMist.y * uSmallFireMist.y, 1e-6)) + uSmallFireMist.z * smoothstep(uSmallFireRing.z, uSmallFireRing.z + 0.2, fmd) * exp(-max(fmd - 1.0, 0.0) / max(uSmallFireMist.w, 1e-6)) + uSmallFireRing.x * (1.0 - smoothstep(0.0, max(uSmallFireRing.y, 1e-6), abs(dot(N, V)))), 0.0, 1.0);
      arrLit = mix(arrLit, uFire.rgb * exp(-uAbsorb * (uFireMore.x * uFire.w * uSmallFireLit.y)) * uSmallFireLit.x, fmk * safePow(1.0 - arrGlass, uSmallFireLit.z)); }
`;
const SMALL_ARRIVAL_MIRROR = /* glsl */ `
  if(uEdgeCover < 0.0){
    float mq = dot(N, V); mq *= mq; float arrAll = arrGlass + arrMist.a * (1.0 - arrGlass);
    gl_FragColor = vec4((col * arrGlass + arrMist.rgb * (1.0 - arrGlass)) / max(arrAll, 1e-6), clamp(mq / max(fwidth(mq) * -uEdgeCover, 1e-6), 0.0, 1.0) * arrAll * uSmallArrival.z); return;
  }
`;
const SMALL_ARRIVAL_OUT = /* glsl */ `
  gl_FragColor = vec4((col * arrGlass + arrMist.rgb * (1.0 - arrGlass)) * arrBody, (arrGlass + arrMist.a * (1.0 - arrGlass)) * arrBody);
`;
const ARRIVAL_OUT = /* glsl */ `
  float cover = 1.0;
  if(uArrival.x < 1.0 || uArrival.y < 1.0){
    float turn = abs(dot(N, V));
    float shell = smoothstep(0.0, 1.0, uArrival.x * (1.0 + uArrival.z) - (1.0 - turn) * uArrival.z);
    shell *= mix(vapourAlone.a, 1.0, uArrival.x); // the vapour's builder's line, Dec 11, 2026 (the lead's order of 6:41 PM MT): where no vapour stands under it the bare shell comes with the glass's own share, so a lobe with no body in it (the cloud's lee lobe) does not stand alone on the sky before the rest
    col = (col * shell + vapourAlone.rgb * (1.0 - shell)) * uArrival.y;
    cover = (shell + vapourAlone.a * (1.0 - shell)) * uArrival.y;
  }
  gl_FragColor = vec4(col, cover);
`;

// ROUTE 0: full glass (two surfaces, reads the picture behind). 1: light glass (sky, sea and its own inside,
// no picture). 2: single surface with one copy of the picture (the named fallback).
// body: the cloud's own shell where nothing is said; 'solid' is a body with no hollow (platforms, the sun's ball, the
// moon, the ring). ownShape: true for the large cloud alone, whose lobes and vapour the shader knows; a mesh dressed
// through ./dress.ts takes its faces from its own normals and has no vapour inside yet.
export function glassFrag(route: number, split: boolean, body: 'shell' | 'solid' = 'shell', ownShape = true, own: GlassOwn = {}): string { return /* glsl */ `
#define ROUTE ${route}
#define SOLID ${body === 'solid' ? 1 : 0}
#define OWN_SHAPE ${ownShape ? 1 : 0}
#define SPLIT ${split ? 1 : 0}
#define VAPOUR_AT ${own.vapour === 'lift' ? 1 : own.vapour === 'march' ? 2 : own.vapour === 'key' ? 3 : 0}
${own.vapour === 'march' ? '#define VAPOUR_HALF\n' : '' /* the vapour's own word: its step rule reads it in the small draw alone */}${GUARD}${ENV_PANO}${VAPOUR}
varying vec3 vWp, vN; varying float vR;
${own.pieceLook ? 'varying vec2 vPieceLook;\n#define PIECE_MILK vPieceLook.x\n' : ''}${own.gleam ? gleamText(own.gleam).slice(1) : ''}uniform sampler2D uBehind, uBack; uniform vec2 uRT; uniform mat4 uViewProj;
#ifdef GLASS_RING
uniform vec2 uRing;
#endif
uniform sampler2D uVHalf, uVHalfKey; uniform vec2 uVHalfSize; uniform float uVHalfRef;
${own.slabTop ? SLAB_TOP_UNIFORMS + (own.slabLight ? SLAB_TOP_LIGHT_UNIFORMS + (own.slabWallDay ? SLAB_WALL_DAY_UNIFORMS + (own.slabWallLit ? SLAB_WALL_LIT_UNIFORMS : '') : '') : '') : ''}${own.waterCut ? WATER_CUT_UNIFORMS : ''}${own.arrival ? 'uniform vec3 uArrival;\n' : ''}#if OWN_SHAPE == 1
uniform vec3 uSeamMass;
// uNearLine: the weather's own short-lived light on the large cloud's glass (lightning: light()'s nearby lights, entered by the pipeline while a flash runs).
// .x its share on the wall's bright lines, .y on the rims seen through the body; both 0 while no flash gives light: nothing is read and the frame is as it was.
uniform vec2 uNearLine;
#endif
uniform vec3 uSeam; uniform float uSeamFace, uSeamThrough, uSeamLine, uWallM, uWall, uFloorM, uIor, uReach, uSplit, uVSteps, uInner, uSheen, uNormalStep; uniform mat4 uModel; uniform vec3 uAbsorb;
uniform vec4 uSunLine, uSunShares; uniform vec2 uSunGlint; uniform vec4 uSunCore; uniform float uSunCoreLift, uSunCoreSeam; uniform vec2 uSunCoreAt;
uniform vec4 uSkyLine, uLineWall, uLineFirst, uWallLayers; uniform vec3 uCurve, uLineShares; uniform vec3 uWallCarve; uniform vec2 uWallLayersAt; uniform vec2 uLineSecond, uSkyFace, uSunWide; uniform vec3 uSkyDome, uSunFill, uLinePeak; uniform vec4 uSeamOut; uniform vec3 uSunFar; uniform float uSkyThere, uSkyUnder, uSeamSoft;
uniform vec4 uFaceSky, uWallWave, uWallPool; uniform vec2 uWallLens, uWallTurn, uBody; uniform vec4 uFaceLook; uniform vec4 uFaceBand; uniform vec3 uFaceClear; uniform float uWallBehind; uniform vec2 uHollowEdge; uniform vec2 uFaceWall, uFaceUnder; uniform vec4 uLineBreak; uniform vec3 uFaceSun;
// Rec. 709's weights of a colour's brightness.
const vec3 LUMA = vec3(0.2126, 0.7152, 0.0722);
${smallUniforms(own)}${own.small && own.smallArrival ? SMALL_ARRIVAL_UNIFORMS + (own.fireMist ? 'uniform vec4 uSmallFireMist; uniform vec3 uSmallFireLit, uSmallFireRing;\n' : '') : ''}// The glass's bright lines (lead's ruling D63): all three are the ONE body of light(), its colour, its direction and
// its strength of the instant as light() gives them; nothing here gives light when that body gives none. What the
// sky's cover takes from the sun belongs in light() itself, so the vapour, the rain and these lines dim as one.
${own.clear && route === 0 ? LAB_CLEAR_MAX : ''}vec3 bodyLight(Light L){ return L.sun; }
// sunLine's lobe, a closed form and not a traced path: the wall turns the ray outward by a named share of the face's
// own direction; the line is bright where that turned ray points at the sun, so the body's side toward the sun is the bright one.
float lineLobe(vec3 V, vec3 N, vec3 S){ return safePow(max(dot(safeNormalize(V + N * uSunLine.z), S), 0.0), uSunLine.y); }
// skyLine (an addition to D63): the wall's second light, the sky's whole dome, read from the panorama's soft copy at
// its named level (a few texels for the whole dome) on the side the face looks to, lifted toward the zenith by its
// named share (always above the horizon, so the read is the sky's own and is exactly zero when the sky is black).
// Not a constant: no sky, no line.
vec3 skyDome(vec3 N){ return envLod(safeNormalize(vec3(N.x, abs(N.y) + uSkyDome.z, N.z)), uSkyDome.x); }
// How much of the sky's line a face carries: all of it where it looks up, its named shares where it stands upright
// and where it looks down (the dome lights the top of the body; the sides and the underside carry less of it).
float skyFace(vec3 N){ return N.y > 0.0 ? mix(uSkyFace.x, 1.0, N.y) : mix(uSkyFace.x, uSkyFace.y, -N.y); }
// The sky's own value behind a place: the panorama's soft copy along the view ray (lifted the same way, so it is the
// sky's and is exactly zero when the sky is black), at its named level.
vec3 skyThere(vec3 V){ return envLod(safeNormalize(vec3(V.x, abs(V.y) + uSkyDome.y, V.z)), uSkyThere); }
// skyLine's light: the dome's colour on the side the face looks to, at the brightness of the sky that stands behind
// the place. The line's gain is so a share of the sky's own value there: the sky rises, the line rises with it.
// The wall is a lens laid along the outline: across it the world stands turned over. At the outline it looks to the
// body's side of the view ray, where the hollow begins it looks outward, by a named bend. So the wall's lines take
// the sky's light of the side they look to: on the sun's side the inner lines are the bright ones, on the far side
// the one line at the outline is, and at the top they stay near the sky behind.
vec3 wallLook(vec3 V, vec3 Ns, float s){ return safeNormalize(V - Ns * (uWallLens.x * (1.0 - 2.0 * clamp(s, 0.0, 1.0)))); }
// skyLine's light: the sky where the wall looks (look), its own colour by a named share and for the rest the dome's
// colour on the side the face looks to at that brightness. A share of the sky's own value: the sky rises, the line rises with it.
vec3 skyLight(vec3 N, vec3 look){ vec3 d = skyDome(N); vec3 t = skyThere(look); return mix(d * (dot(t, LUMA) / max(dot(d, LUMA), 1e-6)), t, uWallLens.y); }
// The colour of the sky's line on the cloud's wall: white where light() is lit, going to the sun's own hue where the
// face turns toward it (uLineHue: share, the hue's share, the facing from and to; uLineHueDark: under that much of
// light() the line keeps the sky's own colour). Its brightness stays the sky's line's: nothing is lit that was dark.
uniform vec4 uLineHue; uniform float uLineHueDark;
vec3 lineSky(vec3 N, vec3 look, vec3 sunNow, vec3 S){
  vec3 c = skyLight(N, look); float sn = dot(sunNow, LUMA);
  float toward = smoothstep(uLineHue.z, uLineHue.w, dot(N, S));
  return mix(c, dot(c, LUMA) * mix(vec3(1.0), sunNow / max(sn, 1e-6), toward * uLineHue.y), uLineHue.x * smoothstep(0.0, uLineHueDark, sn));
}
// faceSky: the sky's light over the whole face of a lobe, not only in its wall. A blown bulb turns the low sky
// through itself: each face shows the panorama's soft copy on the side it is turned to across the view ray (Ns times
// the sine, so the middle of a face looks straight on), leaned forward by a named share and held toward the low sky
// by another: warm and bright on the faces turned to the low sun's sky, deep blue on those turned away. It stands
// over the hollow (from the second line inward) and by a named share over the wall too (so the wall is dark between
// its lines only where the sky it looks to is dark), a named share of it in the middle of the face and all of its
// gain toward the rim. The sky's own light: nothing when the sky is black.
vec3 faceClearBand = vec3(0.0); // the band's light where the body is clear (written by faceSky); the caller takes it off by the vapour's cover
vec3 faceSky(vec3 V, vec3 N, float ci, float place, vec3 sun, vec3 S){
  vec3 side = N - V * dot(N, V);
  vec3 d = safeNormalize(vec3(side.x, side.y * uFaceLook.y, side.z) + V * uFaceLook.x);
  // A named share of it is the sky in the far wall's mirror, seen through the body: the far wall is hollow toward the
  // eye, so its mirror looks across to the other side (the side of the look turned over). The lobe turned from the
  // low sun so carries the sun's side of the sky, warm, and the lobe turned to it the cool side.
  vec3 db = safeNormalize(vec3(-side.x, side.y * uFaceLook.y, -side.z) + V * uFaceLook.x);
  // With it the ONE sun of light() (D63), broad and warm on the faces whose look is toward it: its own colour and
  // strength of the instant, zero when light() gives none.
  // Over the wall itself the sky's part keeps only a named share (the wall is clear glass, not frost) and the sun's
  // part its own: the rim turned to the low sun glows warm across its whole wall, the rim turned away stays clear.
  float past = smoothstep(uLineSecond.x, uLineSecond.x + uFaceLook.z, place);
  vec3 sky = mix(envLod(d, uFaceSky.x), envLod(db, uFaceSky.x), uFaceLook.w) * (uFaceSky.y * mix(uFaceWall.x, 1.0, past));
  vec3 warm = sun * (uFaceSun.x * safePow(max(dot(d, S), 0.0), uFaceSun.y) * mix(uFaceWall.y, 1.0, past));
  // Its share over the face: a soft band just inside the second line (the bulb's own pale band, as wide as the wall
  // is thick there), a rise toward the rim beyond it, and a small named share left in the middle of the face.
  // The sun's part keeps to the rim by its own tighter power alone: it has no share in the middle and none of the
  // band (with the band it stood as a warm sheet half across a lobe, cut off where its lobe ended): the face of a
  // lobe is clear, the sky's cool light alone, with no warm sheen across it.
  // The band is the dome's: whole where the face looks up across the view ray, its named share where it stands
  // upright or looks down (the top of a lobe carries the pale band; its sides stay clear).
  float band = uFaceBand.x * mix(uFaceBand.w, 1.0, max(safeNormalize(side).y, 0.0)) * (1.0 - smoothstep(uFaceBand.y, uFaceBand.y + uFaceBand.z, place));
  // Where the body is clear between the second line and the vapour the picture's glass is lit (about twice the sky
  // behind it on the tall and the narrow frame) and ours stood as a navy band inside the outline: a wider band of the
  // same sky's light with its own gain and reach, kept apart so that the caller takes it off by the vapour's cover
  // and no veil lies on the vapour. The sky's light alone: nothing when light() is dark.
  faceClearBand = sky * (uFaceClear.x * mix(uFaceBand.w, 1.0, max(safeNormalize(side).y, 0.0)) * past * (1.0 - smoothstep(uFaceClear.y, uFaceClear.y + uFaceClear.z, place)));
  return sky * (uFaceSky.z + safePow(1.0 - ci, uFaceSky.w) + band) + warm * safePow(1.0 - ci, uFaceSun.z);
}
// The wall is blown, not turned on a lathe: thin at the top of the body, pooled thick low on it, and swelling and
// thinning slowly over it (two slow waves of the place on the body, a formula and no noise).
// With it (y) two more slow waves' product, 0 to 1: where the inner lines stand full and where they break off (see uLineBreak).
vec2 wallUneven(vec3 p){
  vec3 pl = (uInvModel * vec4(p, 1.0)).xyz;
  float h = clamp((pl.y - uBody.x) / max(uBody.y, 1e-6), 0.0, 1.0);
  return vec2(mix(uWallPool.x, uWallPool.y, h) * (1.0 + uWallPool.w * pl.x) * (1.0 + uWallPool.z * sin(dot(pl, uWallWave.xyz)) * sin(dot(pl.zxy, uWallWave.xyz) + uWallWave.w)),
    0.5 + 0.5 * sin(dot(pl, uWallWave.yzx) * uLineBreak.y + uWallWave.w) * sin(dot(pl.yzx, uWallWave.xyz) * uLineBreak.y));
}
// The wall's place under a pixel: 0 at the outline, 1 where the hollow begins, more than 1 over the hollow: how far
// inside the outline the pixel stands, in walls. On a face of radius Rc that is Rc * (1 - sin) / w, sin being the sine
// between the view ray and the face. Rc is the face's own radius of bend toward the eye (faceRadius), read from the
// field, not the lobe's nominal one, so the lines keep one width on the picture all round the body and thin out in a
// valley between lobes. Three soft shapes stand on it: the first line at the outline, the wall's own band, and the
// second line where the hollow begins; between the band and the second line the wall is left darker (the thin dark
// line of a thick wall).
float wallPlace(float ci, float Rc, float w){ return Rc * (1.0 - sqrt(max(1.0 - ci * ci, 0.0))) / max(w, 1e-6); }
// The first line's crisp part: full to its named place, gone a named step further in.
float firstCrisp(float s){ return 1.0 - smoothstep(uLineFirst.x, uLineFirst.x + uLineFirst.y, s); }
vec3 wallShapes(float s){
  float so = (s - uLineSecond.x) / max(uLineSecond.y, 1e-6);
  float first = uLineShares.y * (1.0 - smoothstep(uLineFirst.z - uLineFirst.w, uLineFirst.z, s)) + (1.0 - uLineShares.y) * firstCrisp(s);
  float band = smoothstep(uLineWall.x, uLineWall.y, s) * (1.0 - smoothstep(uLineWall.z, uLineWall.w, s)) * (uLineShares.z + (1.0 - uLineShares.z) * (1.0 - smoothstep(uLinePeak.x, uLinePeak.x + uLinePeak.y, s)));
  return vec3(first, band, exp(-so * so));
}
// The band's bright leading part alone, without its plateau.
float wallPeak(float s){ return smoothstep(uLineWall.x, uLineWall.y, s) * (1.0 - smoothstep(uLinePeak.x, uLinePeak.x + uLinePeak.y, s)); }
// sunCore: the sun's heart on the rim, for the glow to stand round. Where the outline faces the sun's side
// across the view ray (raised toward the top of the outline by a named share, FITTED to where the picture's two flares
// stand) a soft spot inside the wall, a named half angle along the outline and a named reach into the wall about a
// named place, carries the sun's light at a named gain: a point of glare with a long tail (one over the square of one
// plus a named tightness times the squared distance), gone at its bound, so on the picture it runs from pale through
// the sun's own colour to nothing with no cut line.
// Only a sun that stands ahead of the eye shows through the rim. The ONE sun of light():
// its colour and strength, zero when it gives none.
// farHeart: the heart of the sun on the far rim of the large cloud (GLASS.farHeart). The light of the low sun crosses the hollow
// body and gathers in the wall on the side turned from it, below the middle of the lobe: the third flare of the picture.
// The form of sunCore about the place straight across from the sun (lowered by a named share of the up direction),
// with its own gain, half angle, tightness and place in the wall (GLASS.farHeart.at) and the reach of sunCore. The ONE sun of light().
// Its numbers stand at 0 on every body but the wall of the large cloud, so nothing is drawn there.
uniform vec4 uFarHeart;
uniform float uSunFarLift;
uniform vec4 uWallUnder;
uniform vec4 uNearFill; uniform vec4 uNearFillAt;
float farHeart(vec3 V, vec3 Ns, vec3 S, float place){
  vec3 side = S - V * dot(S, V); vec3 up = vec3(0.0, 1.0, 0.0) - V * V.y;
  vec3 at = safeNormalize(safeNormalize(up) * uFarHeart.z - safeNormalize(side));
  float q = max(2.0 * (1.0 - dot(Ns, at)), 0.0) * uFarHeart.y + (place - ${glslFloat(GLASS.farHeart.at)}) * (place - ${glslFloat(GLASS.farHeart.at)}) * uSunCore.z;
  return uFarHeart.x * max(dot(S, V), 0.0) * step(1e-6, dot(side, side)) * (1.0 / ((1.0 + uFarHeart.w * q) * (1.0 + uFarHeart.w * q))) * (1.0 - smoothstep(1.0 - uSunCoreAt.y, 1.0, sqrt(q)));
}
float sunCore(vec3 V, vec3 Ns, vec3 S, float place){
  vec3 side = S - V * dot(S, V); vec3 up = vec3(0.0, 1.0, 0.0) - V * V.y;
  vec3 at = safeNormalize(safeNormalize(side) + safeNormalize(up) * uSunCoreLift);
  // A soft spot: its distance from the heart, squared, counted along the outline (the angle, against the half angle)
  // and into the wall (the place from the heart's own, against the reach); a long-tailed fall of it, gone at 1 over a named last share.
  float q = max(2.0 * (1.0 - dot(Ns, at)), 0.0) * uSunCore.y + (place - uSunCoreAt.x) * (place - uSunCoreAt.x) * uSunCore.z;
  return uSunCore.x * max(dot(S, V), 0.0) * step(1e-6, dot(side, side)) * (1.0 / ((1.0 + uSunCore.w * q) * (1.0 + uSunCore.w * q))) * (1.0 - smoothstep(1.0 - uSunCoreAt.y, 1.0, sqrt(q)));
}
// sunGlint: the sun's own mirror image on the outer face, where the face turns it to the eye.
float glintLobe(vec3 rd, vec3 S){ return uSunGlint.x * safePow(max(dot(rd, S), 0.0), uSunGlint.y); }
// The shell's own surface, lobe by lobe, so a seam between two lobes is as sharp as the shape and not as the mesh.
float lobeSdf(vec3 pl){ float d = 1e3; for(int i = 0; i < NL; i++){ d = sminf(d, length(pl - uLobe[i].xyz) - uLobe[i].w, uLobeK); } return d; }
// insideLobes: how far inside the whole body's outline the view ray through a point passes, in metres: each lobe's
// nearest approach to the ray inside its own round outline, joined by the same smooth minimum as the shape. On a
// lone lobe it is the distance in from that lobe's own outline; where another lobe's outline reaches further out
// on the picture (a crease between two lobes, a notch where two outlines cross) it is more.
float insideLobes(vec3 q, vec3 V){
  vec3 ql = (uInvModel * vec4(q, 1.0)).xyz; vec3 vl = safeNormalize((uInvModel * vec4(V, 0.0)).xyz);
  float d = 1e3;
  for(int i = 0; i < NL; i++){ vec3 c = uLobe[i].xyz - ql; d = sminf(d, length(c - vl * dot(c, vl)) - uLobe[i].w, uLobeK); }
  return -d;
}
#if OWN_SHAPE == 1
// innerRimLight: each lobe's own rim seen through the clear body (GLASS.innerRim). The front row's lobes are joined
// by the shape's own smooth minimum on the picture (each lobe's nearest approach to the view ray, less its radius),
// so their rim is one long arc; a back lobe's rim stands alone, fainter, and the vapour before it takes its share.
// The line is light added to the wall's lines, nothing is taken away beside it. Its colour is the sky's and the
// sun's line on a face turned across the view ray, outward from the lobe.
// It looks where the wall's outline looks by the shared bend (GLASS.wallLens.bend), whatever bend the large cloud's
// own wall takes by layout (GLASS.wallBy).
// nearRim: lightning on the rims (GLASS.nearLine.hoop). Set by the shell before innerRimLight while a flash gives light: .xyz the point
// of the shell the rim is seen through, .w the rim's share of light()'s nearby lights; .w 0: none, and nothing is read.
vec4 nearRim = vec4(0.0);
uniform float uClearBlue; // GLASS.clearBlue: its gain by the height of the sun, written each frame
vec3 innerRimLine(float g, vec3 n, vec3 V, vec3 sunNow, vec3 S, float two, float massCover){
  float s = -g / ${glslFloat(GLASS.innerRim.widthM)};
  float line = smoothstep(0.0, ${glslFloat(GLASS.innerRim.peak)}, s) * (1.0 - smoothstep(${glslFloat(GLASS.innerRim.peak)}, 1.0, s));
  line *= ${glslFloat(GLASS.innerRim.gain)};
  // two: 1 the front row, 0 a back lobe. The front row's wall is one broad soft band (GLASS.innerRim.band); a back
  // lobe's rim stays the one thin line (a second line of its own stood as a third ring in the dome).
  float sb = -g / ${glslFloat(GLASS.innerRim.band.widthM)};
  // Over the clear body (no vapour behind: massCover 0) the band keeps its clear share and a thin line at its outer
  // edge stands in it (edge, the share of the thin line), both in the hue named; over the vapour the band stands whole and the thin line stands at its outer edge too (edgeMass).
  float thin = line;
  line = mix(line, ${glslFloat(GLASS.innerRim.band.gain)} * smoothstep(0.0, ${glslFloat(GLASS.innerRim.band.rise)}, sb) * (1.0 - smoothstep(${glslFloat(GLASS.innerRim.band.fall)}, 1.0, sb)), two);
  float clearBody = two * (1.0 - massCover);
  line = line * mix(1.0, ${glslFloat(GLASS.innerRim.band.clear)}, clearBody) + thin * (${glslFloat(GLASS.innerRim.band.edge)} * clearBody + ${glslFloat(GLASS.innerRim.band.edgeMass)} * two * massCover);
  if(line <= 0.0) return vec3(0.0);
  vec3 nW = safeNormalize(mat3(uModel) * n);
  vec3 rimLight = (sunNow * (uSunLine.x * ${glslFloat(GLASS.innerRim.sun)} * lineLobe(V, nW, S)) + lineSky(nW, safeNormalize(V - nW * ${glslFloat(GLASS.wallLens.bend)}), sunNow, S) * (uSkyLine.x * ${glslFloat(GLASS.innerRim.sky)}));
  // A rim is a thin edge of glass: it takes the lightning from either side of it.
  if(nearRim.w > 0.0) rimLight += (light(nearRim.xyz, nW).nearby + light(nearRim.xyz, -nW).nearby) * nearRim.w;
  return line * rimLight * mix(vec3(1.0), vec3(${GLASS.innerRim.band.hue.map(glslFloat).join(', ')}), clearBody);
}
vec3 innerRimLight(vec3 q, vec3 V, vec3 sunNow, vec3 S, float massCover){
  vec3 ql = (uInvModel * vec4(q, 1.0)).xyz; vec3 vl = safeNormalize((uInvModel * vec4(V, 0.0)).xyz);
  float whole = 1e3;
  for(int i = 0; i < NL; i++){ vec3 c = uLobe[i].xyz - ql; whole = sminf(whole, length(c - vl * dot(c, vl)) - uLobe[i].w, uLobeK); }
  float inner = smoothstep(${glslFloat(GLASS.innerRim.in[0])} * uWallM, ${glslFloat(GLASS.innerRim.in[1])} * uWallM, -whole);
  if(inner <= 0.0) return vec3(0.0);
  vec3 light = vec3(0.0);
  float g = 1e3; vec3 n = vec3(0.0); float fk = uLobeK * ${glslFloat(GLASS.innerRim.frontJoin)};
${GLASS.innerRim.front.map((i) => `  { vec3 c = uLobe[${i}].xyz - ql; vec3 off = c - vl * dot(c, vl); float len = length(off); float d = len - uLobe[${i}].w; g = sminf(g, d, fk); n -= off / max(len, 1e-6) * exp(-clamp(d / fk, -4.0, 20.0)); }`).join('\n')}
  light += innerRimLine(g, n, V, sunNow, S, 1.0, massCover);
  float back = ${glslFloat(GLASS.innerRim.backShare)} * (1.0 - massCover * ${glslFloat(GLASS.innerRim.overMass)}) * mix(1.0, ${glslFloat(GLASS.innerRim.behindFront)}, smoothstep(0.0, ${glslFloat(GLASS.innerRim.widthM)}, -g));
  // The back row is one body too: inside a neighbour of its own row a back lobe's rim is no rim (the dome's right
  // foot lies inside the shoulder; it stood as a pale upright bar, fault 76).
  // Each back lobe alone: its rim runs creaseM into a neighbour of its own row and is gone by then (a crease).
${GLASS.innerRim.back.map((i) => `  { vec3 c = uLobe[${i}].xyz - ql; vec3 off = c - vl * dot(c, vl); float len = length(off); float keep = back;
${GLASS.innerRim.back.filter((j) => j !== i).map((j) => `    { vec3 cj = uLobe[${j}].xyz - ql; keep *= smoothstep(-${glslFloat(GLASS.innerRim.creaseM)}, 0.0, length(cj - vl * dot(cj, vl)) - uLobe[${j}].w); }`).join('\n')}
    light += innerRimLine(len - uLobe[${i}].w, -off / max(len, 1e-6), V, sunNow, S, 0.0, massCover) * keep; }`).join('\n')}
  // The clear body holds the blue of the sky above (GLASS.clearBlue): light added where no vapour stands behind,
  // growing with the depth inside the outline. The picture has no place inside the cloud as dark as the sky beside it.
  light += envLod(vec3(0.0, 1.0, 0.0), uFaceSky.x) * vec3(${GLASS.clearBlue.hue.map(glslFloat).join(', ')}) * (uClearBlue * (1.0 - massCover) * smoothstep(${glslFloat(GLASS.clearBlue.depthM[0])}, ${glslFloat(GLASS.clearBlue.depthM[1])}, -whole));
  return light * inner;
}
// seedLight: seed bubbles cast in the glass (GLASS.seeds): points of the body's own frame (uSeed.xyz) with a radius
// (.w; 0: none), each a small disc about the view ray, brighter at its rim, in the light of the sky above. A speck
// smaller than a pixel is drawn a pixel wide and as much dimmer. Light added to the wall's lines; nothing is taken away.
uniform vec4 uSeed[${GLASS.seeds.count}]; uniform vec4 uSeedLook; uniform vec4 uLineWarm;
vec3 seedLight(vec3 q, vec3 V, vec3 sunNow, vec3 S, float massCover){
  if(uSeedLook.x <= 0.0) return vec3(0.0);
  vec3 ql = (uInvModel * vec4(q, 1.0)).xyz; vec3 vl = safeNormalize((uInvModel * vec4(V, 0.0)).xyz);
  vec3 o = ql - vl * dot(ql, vl); float px = max(0.5 * (length(dFdx(o)) + length(dFdy(o))), 1e-6);
  float sum = 0.0;
  for(int i = 0; i < ${GLASS.seeds.count}; i++){
    vec3 c = uSeed[i].xyz - ql; float d = length(c - vl * dot(c, vl)); float r = max(uSeed[i].w, 0.75 * px);
    sum += clamp((r - d) / px + 0.5, 0.0, 1.0) * (uSeed[i].w * uSeed[i].w / (r * r)) * mix(uSeedLook.y, 1.0, min(1.0, smoothstep(0.6, 1.0, d / r) + step(r, 1.5 * px)));
  }
  // The dust (GLASS.seeds.dust): fine seeds in flat layers of the dome, one to a cell of the body's own frame.
  vec3 c0 = uLobe[0].xyz; float r0 = uLobe[0].w; float cell = r0 * ${glslFloat(GLASS.seeds.dust.cell)}; float dust = 0.0;
  vec2 dc = c0.xy + r0 * vec2(${glslFloat(GLASS.seeds.dust.at * Math.cos((GLASS.seeds.lean.turnDeg * Math.PI) / 180))}, ${glslFloat(GLASS.seeds.dust.at * Math.sin((GLASS.seeds.lean.turnDeg * Math.PI) / 180))});
  float vz = abs(vl.z) > 1e-3 ? vl.z : 1e-3;
  for(int k = 0; k < ${GLASS.seeds.dust.layers}; k++){
    vec3 p = ql + vl * ((c0.z + r0 * (${glslFloat(GLASS.seeds.dust.depth[0])} + ${glslFloat(GLASS.seeds.dust.depth[1])} * float(k)) - ql.z) / vz);
    vec2 g = p.xy / cell + 37.0 * float(k + 1); vec2 id = floor(g);
    vec3 h = fract(sin(vec3(dot(id, vec2(127.1, 311.7)), dot(id, vec2(269.5, 183.3)), dot(id, vec2(113.5, 271.9)))) * 43758.5453);
    vec2 off = p.xy - dc; float dens = exp(-dot(off, off) / (r0 * r0 * ${glslFloat(GLASS.seeds.dust.spread * GLASS.seeds.dust.spread)})) * step(length(p - c0), r0 * ${glslFloat(GLASS.seeds.dust.inside)});
    float rt = r0 * (${glslFloat(GLASS.seeds.dust.sizeR[0])} + ${glslFloat(GLASS.seeds.dust.sizeR[1])} * h.z * h.z); float r = max(rt, 0.75 * px);
    float d = length(g - id - (0.2 + 0.6 * h.xy)) * cell;
    dust += step(fract(h.z * 7.31 + h.x), ${glslFloat(GLASS.seeds.dust.keep)} * dens) * clamp((r - d) / px + 0.5, 0.0, 1.0) * (rt * rt / (r * r));
  }
  sum += ${glslFloat(GLASS.seeds.dust.gain)} * dust;
  vec3 up = safeNormalize(vec3(0.0, 1.0, 0.0) - V);
  // Where the sight runs toward the sun (the span of the warm lines) a seed takes the sun's own light too.
  // The sun's hue at the sky line's own brightness, never the sun's own strength.
  vec3 sky = lineSky(up, up, sunNow, S); float sn = dot(sunNow, LUMA);
  return (sky + dot(sky, LUMA) * sunNow / max(sn, 1e-6) * (uSeedLook.w * smoothstep(uLineWarm.y, uLineWarm.z, dot(V, S)) * smoothstep(0.0, uLineHueDark, sn))) * (uSeedLook.x * uSkyLine.x * sum * (1.0 - uSeedLook.z * massCover));
}
#endif
uniform float uRadiusBlend;
// behindLobes: how much further along the view ray from a point on the shell the lobes still stand than the point's
// own lobe does: the farthest way out of any lobe the ray passes through, less the way out of the lobe whose face
// the point stands on (the nearest face). Both are the lobes' own spheres, so a face's blended radius beside a seam
// names no body behind it that is not there.
float behindLobes(vec3 p, vec3 V){
  vec3 pl = (uInvModel * vec4(p, 1.0)).xyz; vec3 vl = safeNormalize((uInvModel * vec4(V, 0.0)).xyz);
  // The point's own lobe is no hard choice of the nearest face (the answer jumped where two faces stand equally near,
  // and a seam showed that jump as a hard edge): each lobe's way out counts by how near its face is, over the same
  // named distance the face's radius turns by (see lobeRadius). A lobe the ray only grazes counts for less and one it
  // misses for nothing, or its empty way out would be read as body behind the point.
  float far = 0.0; float near = 1e3;
  for(int i = 0; i < NL; i++){ near = min(near, abs(length(uLobe[i].xyz - pl) - uLobe[i].w)); }
  float ws = 0.0; float own = 0.0;
  for(int i = 0; i < NL; i++){
    vec3 c = uLobe[i].xyz - pl; float tc = dot(c, vl); float h = uLobe[i].w * uLobe[i].w - dot(c, c) + tc * tc;
    float out_ = step(0.0, h) * (tc + sqrt(max(h, 0.0)));
    // A lobe the ray has only just entered is not yet body behind the point: its way out counts by how far inside its
    // own round outline the ray passes, whole a named share of the roundness of a join in (GLASS.seamBehindSoft), so the
    // answer at a seam rises over a few pixels at the outline of the lobe behind and cuts no hard piece there.
    far = max(far, out_ * smoothstep(0.0, uLobeK * ${glslFloat(GLASS.seamBehindSoft)}, uLobe[i].w - sqrt(max(dot(c, c) - tc * tc, 0.0))));
    float wt = exp(-(abs(length(c) - uLobe[i].w) - near) / max(uRadiusBlend, 1e-5)) * smoothstep(0.0, uRadiusBlend, sqrt(max(h, 0.0))); ws += wt; own += wt * out_;
  }
  return far - own / max(ws, 1e-6);
}
// The radius of the lobe a point of the shell belongs to, read from the lobes themselves and not from the mesh's
// corners (which hand it on in flat triangles, torn where two lobes of unlike size meet): each lobe's radius by how
// near its own face is, blended over a named distance, so it turns smoothly from one lobe's to the next through a seam.
uniform vec2 uCrease;
float lobeRadius(vec3 p){
  vec3 pl = (uInvModel * vec4(p, 1.0)).xyz; float dmin = 1e3;
  for(int i = 0; i < NL; i++){ dmin = min(dmin, length(pl - uLobe[i].xyz) - uLobe[i].w); }
  float ws = 0.0; float rs = 0.0;
  for(int i = 0; i < NL; i++){ float w = exp(-(length(pl - uLobe[i].xyz) - uLobe[i].w - dmin) / max(uRadiusBlend, 1e-5)); ws += w; rs += w * uLobe[i].w; }
  return rs / max(ws, 1e-6);
}
vec3 lobeNormal(vec3 p){
  vec3 pl = (uInvModel * vec4(p, 1.0)).xyz; vec2 e = vec2(uNormalStep, -uNormalStep);
  vec3 g = e.xyy * lobeSdf(pl + e.xyy) + e.yyx * lobeSdf(pl + e.yyx) + e.yxy * lobeSdf(pl + e.yxy) + e.xxx * lobeSdf(pl + e.xxx);
  return safeNormalize(mat3(uModel) * g);
}
// The face's radius of bend toward the eye: how far one must go along the face for its direction to turn by one
// radian, read over a named step. Held between named shares of the lobe's own radius.
// The whole body as one lens. Each lobe bends the world behind it by its own round face, so a line far behind (the
// bow) would jump where two lobes meet. For the world far behind, past the wall's own lines, the body is read as one
// smooth shape instead: the lobes joined over a named wide roundness (uLens.x), its face at the point in front and
// at the point behind, and a wall of the named share of the radius on both. uLens: the roundness in metres, the
// share of this reading, and the wall's places from and to which it comes in.
uniform vec4 uLens;
vec3 lensNormal(vec3 p){
  vec3 pl = (uInvModel * vec4(p, 1.0)).xyz; vec2 e = vec2(uNormalStep, -uNormalStep); vec4 f = vec4(1e3);
  for(int i = 0; i < NL; i++){
    vec3 c = uLobe[i].xyz; float r = uLobe[i].w;
    f = vec4(sminf(f.x, length(pl + e.xyy - c) - r, uLens.x), sminf(f.y, length(pl + e.yyx - c) - r, uLens.x), sminf(f.z, length(pl + e.yxy - c) - r, uLens.x), sminf(f.w, length(pl + e.xxx - c) - r, uLens.x));
  }
  return safeNormalize(mat3(uModel) * (e.xyy * f.x + e.yyx * f.y + e.yxy * f.z + e.xxx * f.w));
}
// A crease inside the body. Where two lobes' faces meet and both are turned to the eye, the shading reads the face
// of a rounder join than the outline's (uMelt.x, metres), so the light, the mirror and the ray through the wall turn
// through a soft valley and the body reads as one; the shape, its outline and its depth are not moved. A join one
// of whose faces stands across the sight is a front lobe's edge before a back lobe, or the outline: it keeps its
// own face. So the measure is the turn to the eye of the least turned face among the lobes that stand at the point
// (within uMelt.y of the nearest face; beyond the roundness itself the round face is the lobe's own anyway).
// uMelt: the roundness, the reach, the turn from and to which the round face comes in. uMeltShare: how much of the
// round face is taken, how much of the fold's line is dropped. Returns the face for the shading and the measure.
// uMeltRow: how far apart in depth (a share of the nearest lobe's radius) two lobes are of one row and of two, and
// the turn from and to which the round face comes in between lobes of one row.
uniform vec4 uMelt; uniform vec2 uMeltShare; uniform vec4 uMeltRow;
vec4 meltNormal(vec3 p, vec3 V, vec3 N){
  vec3 pl = (uInvModel * vec4(p, 1.0)).xyz; vec3 vl = safeNormalize((uInvModel * vec4(V, 0.0)).xyz);
  vec2 e = vec2(uNormalStep, -uNormalStep); vec4 f = vec4(1e3); float d1 = 1e3; vec4 nearest = uLobe[0];
  for(int i = 0; i < NL; i++){ float di = length(pl - uLobe[i].xyz) - uLobe[i].w; if(di < d1){ d1 = di; nearest = uLobe[i]; } }
  float open = 1.0; float otherRow = 0.0;
  for(int i = 0; i < NL; i++){
    vec3 c = uLobe[i].xyz; float r = uLobe[i].w; vec3 o = pl - c; float ol = length(o);
    f = vec4(sminf(f.x, length(pl + e.xyy - c) - r, uMelt.x), sminf(f.y, length(pl + e.yyx - c) - r, uMelt.x), sminf(f.z, length(pl + e.yxy - c) - r, uMelt.x), sminf(f.w, length(pl + e.xxx - c) - r, uMelt.x));
    float stands = 1.0 - smoothstep(uMelt.x, uMelt.y, ol - r - d1);
    open = min(open, mix(1.0, max(dot(-vl, o) / max(ol, 1e-6), 0.0), stands));
    otherRow = max(otherRow, stands * smoothstep(uMeltRow.x, uMeltRow.y, abs(c.z - nearest.z) / nearest.w));
  }
  // Lobes of one row (the front body's three) are one body: their crease melts from a lower turn than a crease
  // where a lobe of another row stands, which is a front lobe's edge before the back and keeps its own face.
  float melt = smoothstep(mix(uMeltRow.z, uMelt.z, otherRow), mix(uMeltRow.w, uMelt.w, otherRow), open);
  vec3 Nr = safeNormalize(mat3(uModel) * (e.xyy * f.x + e.yyx * f.y + e.yxy * f.z + e.xxx * f.w));
  return vec4(safeNormalize(mix(N, Nr, melt * uMeltShare.x)), melt);
}
// A ray's way through one wall of a round shell whose wall is the share ws of its radius: in by the outer face
// (n the face toward the ray) and out by the inner one, or out from the hollow by the inner face (n the face ahead)
// and the outer one. A ray the wall cannot pass keeps its way.
vec3 intoWall(vec3 d, vec3 n, float ws){
  vec3 dg = refract(d, n, 1.0 / uIor); float b = dot(n, dg); float ri = 1.0 - ws;
  float t = -b - sqrt(max(b * b - (1.0 - ri * ri), 0.0));
  vec3 o = refract(dg, (n + dg * t) / ri, uIor); return dot(o, o) < 0.5 ? d : o;
}
vec3 outOfWall(vec3 d, vec3 n, float ws){
  vec3 dg = refract(d, -n, 1.0 / uIor); float ri = 1.0 - ws; float b = ri * dot(n, dg);
  float t = -b + sqrt(max(b * b + (1.0 - ri * ri), 0.0));
  vec3 o = refract(dg, -safeNormalize(n * ri + dg * t), uIor); return dot(o, o) < 0.5 ? d : o;
}
// The lens's face held. intoWall lets a ray pass only while its face is turned from the ray by less than the hollow's
// own share of the radius; past it the ray kept its way, whole from one pixel to the next: low in the large cloud's
// hollow, where the one lens turns under, the world behind stood squeezed to a thin dark curve and then jumped back
// to straight along a second, stepped one. The turn is held under a named share of that limit over a named knee, so
// the bend runs on at its last value and nothing jumps.
vec3 lensHeld(vec3 d, vec3 n){
  vec3 t = n + d * dot(n, -d); float s = length(t); float most = (1.0 - uWall) * ${glslFloat(GLASS.lens.hold.most)}; float knee = most * ${glslFloat(GLASS.lens.hold.knee)};
  float h = s <= most - knee ? s : most - knee * exp(-(s - (most - knee)) / knee);
  return safeNormalize(-d * sqrt(max(1.0 - h * h, 0.0)) + t * (h / max(s, 1e-6)));
}
// A fold between two lobes: the lobes are joined by a round whose bend starts at a hard line (the join is smooth in
// its slope, not in its bend), so a width read from the face's bend jumped there and a seam showed hard edges. x: how
// far the point stands off its nearest lobe's own round face (nothing outside a fold, most along its middle); y: how
// much further off the next lobe's face is (under the join's roundness inside a fold).
uniform vec3 uFold; uniform vec3 uFoldLine; uniform vec2 uFoldThird; uniform vec4 uFoldOwn; uniform vec2 uFoldUp;
vec3 foldAt(vec3 p){
  vec3 pl = (uInvModel * vec4(p, 1.0)).xyz; float d1 = 1e3; float d2 = 1e3; float d3 = 1e3;
  for(int i = 0; i < NL; i++){ float d = length(pl - uLobe[i].xyz) - uLobe[i].w; d3 = min(d3, max(d, d2)); d2 = min(d2, max(d, d1)); d1 = min(d1, d); }
  return vec3(max(d1, 0.0), d2 - d1, d3 - d1);
}
float faceRadius(vec3 p, vec3 V, vec3 N, float R){
  vec3 u = N * dot(V, N) - V; float ul = length(u); if(ul < 1e-4) return R;
  vec3 N2 = lobeNormal(p + u / ul * uCurve.x);
  return clamp(uCurve.x / max(length(N2 - N), 1e-6), uCurve.y * R, uCurve.z * R);
}
vec2 proj(vec3 p){ vec4 c = uViewProj * vec4(p, 1.0); return c.xy / max(c.w, 1e-5) * 0.5 + 0.5; }
// A touch (MOTION 9.6), read by the one body that is touched; a body that is handed none of the three reads zeros
// and is at rest. uTouchRim: how much brighter the wall's lines stand (0 at rest). uTouchRing: the ring of light of
// a press: its middle on the frame (x and y as shares, from the lower left), its radius and its strength; lengths
// in frame heights. Its light is the sun's of light() and the sky's own picture: dark where they are dark.
uniform float uTouchRim, uTouchWide; uniform vec4 uTouchRing; uniform vec3 uRimTint; uniform vec2 uRimFacing; uniform vec4 uRimFar; uniform vec4 uRimLit; uniform float uRimLitGain;
float touchRing(vec2 at){
  if(uTouchRing.w <= 0.0) return 0.0;
  float x = (length((at - uTouchRing.xy) * vec2(uRT.x / uRT.y, 1.0)) - uTouchRing.z) / max(uTouchWide, 1e-4);
  return uTouchRing.w * exp(-x * x);
}
bool inFrame(vec2 u){ return u.x > 0.0 && u.x < 1.0 && u.y > 0.0 && u.y < 1.0; }
// A sight that the glass bends past the side of the frame has no picture to read. It reads the picture turned over at
// that side (a body cut by the frame keeps the sea and the sky that stand beside it) and goes to the formula of the
// sky only far outside (GLASS.edgeHold, shares of the frame). Before, the formula stood from the side on: a plain
// upright band with a dark wedge in the outermost pillars of This Week (SEEN Dec 12, 2026, iPhone, frame 600).
vec3 beyond(vec2 u, vec3 d){
  float o = max(max(-u.x, u.x - 1.0), max(-u.y, u.y - 1.0));
  if(o >= ${GLASS.edgeHold[1].toFixed(2)}) return env(d);
  vec3 over = texture2D(uBehind, clamp(1.0 - abs(1.0 - abs(u)), 0.0, 1.0)).rgb;
  if(o <= ${GLASS.edgeHold[0].toFixed(2)}) return over;
  return mix(over, env(d), smoothstep(${GLASS.edgeHold[0].toFixed(2)}, ${GLASS.edgeHold[1].toFixed(2)}, o));
}
void main(){
${own.waterCut ? WATER_CUT_IN : ''}  vec3 Wp = vWp;
  vec3 V = safeNormalize(Wp - cameraPosition);
#if OWN_SHAPE == 1
  // The mesh is flat triangles and stands in steps in a crease between two lobes: the point is moved along the view
  // ray onto the lobes' own smooth shape (a named count of steps, each no longer than the seam's roundness), so the
  // wall, its lines and the ray through it are the shape's and not the mesh's.
  for(int i = 0; i < ${GLASS.ontoShape}; i++){ Wp += V * clamp(lobeSdf((uInvModel * vec4(Wp, 1.0)).xyz), -uLobeK, uLobeK); }
  vec3 N = lobeNormal(Wp); if(dot(N, vN) < 0.0) N = safeNormalize(vN);
  // A crease inside the body is shaded as a soft valley (meltNormal); the wall's lines keep their place by the
  // face's own turn to the eye, so no line of an edge is moved.
  vec3 Nown = N; vec4 melted = meltNormal(Wp, V, N); N = melted.xyz;
#else
  vec3 N = safeNormalize(vN);
#endif
${own.slabTop ? SLAB_TOP_NORMAL.slice(1) : ''}${own.small ? LEAN_NORMAL.slice(1) : ''}  float ci = max(dot(-V, N), 0.0);
  float ciW = ci; // the turn to the eye the wall's lines stand by
#if OWN_SHAPE == 1
  ciW = max(dot(-V, Nown), 0.0);
#endif
  float F = ${own.card ? '0.0' : '0.04 + 0.96 * safePow(1.0 - ci, 5.0)'};
  vec3 rd = reflect(V, N);
  Light L = light(vWp, N); vec3 sunNow = bodyLight(L);
${own.slabTop && own.slabLight ? SLAB_TOP_SUN : ''}  vec3 refl = env(rd) * uSheen + sunNow * glintLobe(rd, L.sunDir);
#if OWN_SHAPE == 1
  float R = lobeRadius(Wp); // a mean of the lobes' own radii, never under the smallest lobe's: the floor is the varying's alone
#else
  float R = max(vR, uFloorM);
#endif
  float w = min(uWall * R, uWallM);
#if OWN_SHAPE == 1
  float Rc = faceRadius(Wp, V, Nown, R);
  // In a fold and a named count of its roundness beside it the lines' width is the lobe's own radius's, which turns
  // smoothly from one lobe to the next; the fold itself carries one soft line of light along its middle.
  vec3 foldD = foldAt(Wp);
  Rc = mix(Rc, R, 1.0 - smoothstep(uLobeK, uLobeK * uFold.x, foldD.y));
  float fold = smoothstep(0.0, uLobeK * 0.25, foldD.x) * (1.0 - smoothstep(0.0, uFoldLine.x, foldD.y)) * smoothstep(uFoldThird.x, uFoldThird.y, foldD.z) * (1.0 - melted.w * uMeltShare.y); // a melted crease carries no line of its own
  // The fold's own light (the lead's ruling of Dec 6, 2026, 2:02 AM MT): the sun's light carried through the body
  // comes out along the fold as one thin warm line, whatever way the fold's face looks (by the face's lobe it stood
  // dark at the notch, which looks away from the sun). The one sun's of light(): dark when that is dark. It stands
  // near the WHOLE body's outline alone (brightest at the rim, gone a named length in), not at a lobe's own outline
  // inside the body.
  float foldOwn = smoothstep(0.0, uLobeK * 0.25, foldD.x) * (1.0 - smoothstep(0.0, uFoldOwn.y, foldD.y)) * smoothstep(uFoldThird.x, uFoldThird.y, foldD.z) * (1.0 - melted.w * uMeltShare.y);
  if(foldOwn > 0.0) foldOwn *= 1.0 - smoothstep(uFoldOwn.z, uFoldOwn.w, insideLobes(Wp, V));
#else
  float fold = 0.0;
  float foldOwn = 0.0;
  float Rc = R;
#endif
  float whole = 1.0;
#if OWN_SHAPE == 1
  vec2 uneven = wallUneven(Wp); w *= uneven.x;
  // The inner lines of a blown wall are not drawn all round: they stand full over a part of the body and break off
  // to a named share over the next, by a slow wave of the place on the body.
  whole = mix(uLineBreak.x, 1.0, smoothstep(uLineBreak.z, uLineBreak.w, uneven.y));
#endif
  float seamAt = 0.0;
  float massCover = 0.0; // the vapour's cover behind this pixel (the large cloud's; none elsewhere)
  float sunFar = 0.0;
  float farGlow = 0.0;
  float sunHeart = 0.0;
  vec3 face = vec3(0.0); vec3 look = V; float faceLow = 1.0;
${own.arrival ? '  vec4 vapourAlone = vec4(0.0); // the vapour of this pixel, premultiplied colour and cover; none where the ray enters no hollow\n' : ''}  // The pixel's place in the frame, for every route (the single route's lift of the smaller vapour reads it too).
#if VAPOUR_AT >= 2
  vec2 suv = gl_FragCoord.xy / uVHalfSize; // drawn into the smaller target: the pixel's place in it is its place in the frame
#else
  vec2 suv = gl_FragCoord.xy / uRT;
#endif
#if ROUTE == 0
  // One cast body: the wall's long path shows at the body's outer outline only. Where more of the body stands behind
  // this lobe on the same view ray, the lobe's edge is a seam, a thin bright line with a thin dark one beside it.
  vec4 bk = texture2D(uBack, suv);
#if OWN_SHAPE == 1
  // The large cloud asks its lobes how far the body reaches behind this point (the drawn back faces are flat
  // triangles, and their corners would show as steps in the wall's width beside a seam).
  float bodyBehind = behindLobes(Wp, V);
  // Since the First look's faults 65 and 66 the large cloud is ONE body with round joins: no lobe's edge is a seam by
  // what stands behind it (the hard pieces at the joins were this answer's); the crease's own smooth measure below holds.
  bodyBehind *= ${glslFloat(GLASS.seamBehindCloud)};
#else
  float bodyBehind = bk.a - length(Wp - cameraPosition) - 2.0 * R * ci;
#endif
  seamAt = smoothstep(uSeam.y, uSeam.z, bodyBehind);
  // A crease between two lobes side by side has no body behind it on the view ray, yet it is not the outline either:
  // one step outward across the view ray, past where this face's own outline would stand, the body is still there.
  // Asked only where lines are drawn (within the named count of walls of the face's own outline).
  float inM = Rc * (1.0 - sqrt(max(1.0 - ciW * ciW, 0.0)));
  vec3 No = safeNormalize(N - V * dot(N, V));
#if OWN_SHAPE == 1
  // The large cloud knows its lobes: the point is at a seam by how much further in from the whole body's outline it
  // stands than from its own lobe's. No step outward and no hard answer: the measure rises smoothly from nothing
  // where two outlines cross, so the wall's bands draw together into the seam's one line and no wedge is cut from them.
  float bodyBeside = smoothstep(uCrease.x, uCrease.y, insideLobes(Wp, V) - R * (1.0 - sqrt(max(1.0 - ciW * ciW, 0.0))));
  seamAt = max(seamAt, bodyBeside);
#else
  // Four reads a named count of pixels apart, so the answer has a soft edge and not a stair.
  vec2 ub = proj(Wp + No * (inM * uSeamOut.x + uSeamOut.y)); vec2 ud = vec2(uSeamSoft) / uRT;
  float bodyBeside = 0.25 * (step(0.001, texture2D(uBack, ub + ud).a) + step(0.001, texture2D(uBack, ub - ud).a) + step(0.001, texture2D(uBack, ub + vec2(ud.x, -ud.y)).a) + step(0.001, texture2D(uBack, ub + vec2(-ud.x, ud.y)).a));
  seamAt = max(seamAt, bodyBeside * (1.0 - smoothstep(uSeamOut.z * w, uSeamOut.w * w, inM)));
#endif
  w = mix(w, min(w, uSeam.x), seamAt);
#endif
#if SOLID == 1
${own.small ? (own.wide ? seenWide : (text: string) => text)((own.slabUpright ? slabUpright : (text: string) => text)((own.slabFoot ? slabFoot : (text: string) => text)(own.slabRoll ? slabRoll(slabMore(SMALL_SOLID)) : own.slabMore ? slabMore(SMALL_SOLID) : SMALL_SOLID))).slice(1) + (own.thinWall ? SMALL_WALL.slice(1) : '') + (own.bubbles ? (own.bubbleLight ? '  refl += (L.zenith * uSmallBubbleLight.x + sunNow * uSmallBubbleLight.y) * smallBubbles(vWp, V, L.sunDir);\n' : '  refl += sunNow * smallBubbles(vWp, V, L.sunDir);\n') : '') + (own.level ? SMALL_LEVEL.slice(1) : '') + (own.level && own.mist ? SMALL_MIST.slice(1) : '') + (own.marks ? SMALL_MARKS.slice(1) : '') + smallBody(own).slice(1) : SOLID_BODY}#else
  float Ri = R - w;
  vec3 C = Wp - N * R;
  vec3 dg = refract(V, N, 1.0 / uIor);
  float b = R * dot(N, dg);
  float t1 = -b - sqrt(max(b * b - (R * R - Ri * Ri), 0.0));
  vec3 P2 = Wp + dg * t1; vec3 N2 = (P2 - C) / Ri;
  vec3 dc = refract(dg, N2, uIor);
  float path = t1; vec3 trans; float F2 = 0.0; vec3 refl2 = vec3(0.0);
  // How near the ray inside the wall stands to the angle at which it can no longer leave into the hollow: under 0 it
  // is thrown back (the wall's branch below), over 0 it enters the hollow. Its change across one pixel is read here,
  // before the branch, so the hollow's last pixels can run into the wall's look (uHollowEdge).
  float leaveIn = max(dot(-dg, N2), 0.0); float leave = 1.0 - uIor * uIor * (1.0 - leaveIn * leaveIn); float leaveW = fwidth(leave);
  // The lines by the wall's place (see wallPlace): the sun's and the sky's take the same three shapes, each with its own shares.
  // The lines' width on the picture follows the face's turn by a named share: wide on a slow curve, tight in a crease.
  float place = wallPlace(ciW, mix(Rc, uWallTurn.x, uWallTurn.y), w); vec3 shp = wallShapes(place);
  // A seam is one soft bright line with a soft dark one beside it: there the band and the second line are not drawn
  // and the first line keeps its named share.
  vec3 keep = mix(vec3(1.0), vec3(uSeamLine, 0.0, 0.0), seamAt) * vec3(1.0, whole, whole);
  // The sun's light is many times the sky's: its lines take the thin parts of the shapes alone (the first line's
  // crisp part, the band's leading peak, the second line), so no shoulder or plateau of them clips to a pale band
  // and the wall stays clear between its lines on the sun's side too.
  vec3 thin = vec3(firstCrisp(place), mix(wallPeak(place), smoothstep(uLineWall.x, uLineWall.y, place) * (1.0 - smoothstep(uSunWide.x, uSunWide.x + uSunWide.y, place)), uLinePeak.z), shp.z) * keep;
  shp *= keep;
  float sunShare = uSunShares.x * thin.x * step(place, 1.0) + uSunShares.y * thin.y + uSunShares.z * thin.z + uSunShares.w * (1.0 - smoothstep(uLineSecond.x, uLineSecond.x + uLineSecond.y, place));
  // Which side of the body the pixel stands on: the face's direction across the view ray (up at the top of the
  // outline, level at its sides, down under it), whatever the face's lean toward the eye.
  vec3 Ns = safeNormalize(N - V * dot(N, V));
  // Where a face is seen head-on that direction is no direction: round that point it turns through every side, and
  // what read it alone (the hollow's sky light, the face's light under the body) stood as a pale cone and a dark
  // notch with their tips there (fault 76, the stray marks). Inside the second line the direction is taken with its
  // own length, the sine of the face's turn from the eye: nothing at the head-on point, whole at the outline. In the
  // wall it is the unit direction as before.
  vec3 Nh = Ns * mix(1.0, length(N - V * dot(N, V)), smoothstep(uLineSecond.x, uLineSecond.x + uLineSecond.y, place));
  // Under the body (dn) the wall is no ring: it keeps the first line's crisp part and shows the bright sky behind it
  // at its own named share; the shoulder, the band and the second line fade out as the face turns down.
  float dn = max(-Nh.y, 0.0);
  // The wall's own floor of sky light does not stop short where the hollow begins (it left a hard dark band between
  // there and the second line): it runs on and fades into the second line.
  float skyFloor = mix(uLineShares.x, uSkyUnder, dn) * (1.0 - smoothstep(1.0, uLineSecond.x, place)) * skyFace(Ns); // the wall's floor of sky light, by itself (a seam before the mass takes it off)
  // The wall's band is carved into thin bright curves with the sky between them (GLASS.wallBy, carve: how many, how
  // deep, how thin), not a filled ribbon. None under the body. Depth 0: the band as it was.
  if(uWallCarve.y > 0.0) shp.y *= mix(1.0, safePow(0.5 - 0.5 * cos(6.2831853 * uWallCarve.x * clamp((place - uLineWall.x) / max(uLineWall.w - uLineWall.x, 1e-6), 0.0, 1.0)), uWallCarve.z), uWallCarve.y * (1.0 - dn));
  float skyShare = (mix(shp.x, shp.x * firstCrisp(place), dn) * step(place, 1.0) + mix(uLineShares.x, uSkyUnder, dn) * (1.0 - smoothstep(1.0, uLineSecond.x, place)) + (uSkyLine.y * shp.y + uSkyLine.z * shp.z) * (1.0 - dn)) * skyFace(Ns) + uSkyLine.w * smoothstep(uLineSecond.x, uLineSecond.x + uLineSecond.y, place);
  // The wall's layers (GLASS.wallBy, layers): thin bright curves across the wall, the sky between them. None under the
  // body and none at a seam.
  if(uWallLayers.y > 0.0 || uWallLayers.w > 0.0){
    float lt = clamp((place - uWallLayersAt.x) / max(uWallLayersAt.y - uWallLayersAt.x, 1e-6), 0.0, 1.0);
    float layer = safePow(0.5 - 0.5 * cos(6.2831853 * uWallLayers.x * lt), uWallLayers.z) * keep.y * (1.0 - dn);
    skyShare += uWallLayers.y * layer * skyFace(Ns); sunShare += uWallLayers.w * layer;
  }
  // The sun stands behind the body: its light crosses the glass and comes out in the first line on the side of the
  // outline that faces away from it, a narrow warm line there with a named share of its shoulder. The sun's own light, zero when light() gives none.
  fold *= 1.0 - smoothstep(uFoldLine.y, uFoldLine.z, place);
  sunShare += uFold.z * fold; skyShare += uFold.y * fold;
  foldOwn *= smoothstep(uFoldUp.x, uFoldUp.y, Ns.y); // on the body's upper side and its flanks, not under it: the picture's lower outline carries no warm ticks
  // At a seam the wall is not kept clear of the face's light (its lines are cut there, and a clear wall stood as a
  // dark sliver along a front lobe's edge): by a named share it reads the face's light as just past the second line.
  float facePlace = mix(place, max(place, uLineSecond.x + uFaceLook.z), seamAt * uSeamFace);
  look = wallLook(V, Nh, place); faceLow = mix(1.0, uFaceUnder.x, dn) * mix(1.0, uFaceUnder.y, seamAt * (1.0 - max(Ns.y, 0.0))); face = faceSky(V, N, ci, facePlace, sunNow, L.sunDir) * faceLow;
  sunHeart = sunCore(V, Ns, L.sunDir, place) * (1.0 - seamAt * uSunCoreSeam);
  farGlow = farHeart(V, Ns, L.sunDir, place) * (1.0 - seamAt); // the heart of the far rim: on the free outline alone
  // With it a warm fill of the whole wall there (falling off over the last named share of the wall), kept more closely
  // to the point straight across from the sun: the picture's far rim glows warm through its wall low on that side only.
  // On the large cloud the middle of the line may stand lower or higher than straight across (uSunFarLift, a share of the
  // up direction as for uFarHeart; 0 on every other body: straight across, as before).
  float farAt = max(dot(Ns, safeNormalize(safeNormalize(vec3(0.0, 1.0, 0.0) - V * V.y) * uSunFarLift - safeNormalize(L.sunDir - V * dot(L.sunDir, V)))), 0.0);
  sunFar = uSunFar.x * (safePow(farAt, uSunFar.y) * shp.x * mix(firstCrisp(place), 1.0, uSunFar.z) * step(place, 1.0) + safePow(farAt, uSunFill.z) * uSunFill.x * (1.0 - smoothstep(1.0 - uSunFill.y, 1.0, place)));
${own.arrival ? VAPOUR_RAY.slice(1) : ''}  if(dot(dc, dc) < 0.5){
#if OWN_SHAPE == 1
${wallVapour(own.arrival ? 'seamAt > 0.0 || uArrival.x < 1.0' : 'seamAt > 0.0', own.arrival === true).slice(1)}#endif
    // The ray cannot leave the wall into the hollow: it is thrown back by the inner wall, crosses the wall again
    // and leaves by the outer face further round. By the shell's symmetry the way out is as long as the way in.
    vec3 dr = reflect(dg, N2);
    vec3 P3r = P2 + dr * t1; vec3 N3r = safeNormalize(P3r - C);
    vec3 dor = refract(dr, -N3r, uIor);
    if(dot(dor, dor) < 0.5) dor = reflect(dr, -N3r);
    // Where that ray leaves toward the far side it shows the picture behind, bent, as the rest of the glass does;
    // where it is thrown back toward the eye's side it shows the sky or the sea there.
    vec3 seen = env(dor);
#if ROUTE != 1
    vec2 uvr = proj(P3r + dor * uReach);
    // A landing further from the pixel than a share of the frame (GLASS.farHold; row 318) is not read, the sky stays: past
    // it the under wall of the storm cloud read the lit land far off as dotted white rows.
    if(dot(dor, V) > 0.0 && inFrame(uvr) && length(uvr - suv) < ${GLASS.farHold.toFixed(2)}) seen = texture2D(uBehind, uvr).rgb;
    // At a seam the wall does not end in air: the glass runs on into the body behind it, so nothing is thrown back
    // there (it stood as a dark hard-edged sliver along a front lobe's edge) and the sight goes on straight.
    // The clear wall is never darker than a named share of the sky straight behind it. Thrown back, it showed the
    // sky from higher up: on the tall and the narrow frame, where the sky behind the body is lighter than the sky
    // above it, that stood as a navy band all round inside the outline. The sky is read along the sight (env), not
    // from the picture behind: that picture holds the rain and the bow, and they stood unbent and sharp in the wall
    // under the body (the lead's fault 98). Black when the sky is black.
    vec3 behindHere = texture2D(uBehind, suv).rgb;
    vec3 seenBare = seen;
    seen = max(seen, env(V) * uWallBehind);
    // Under the large cloud the floor is a lower one (uWallUnder: its share of the sky, whether it is on, the
    // downward facing it comes in from and is whole by; all 0 on every other body, nothing changed there).
    seen = mix(seen, max(seenBare, env(V) * uWallUnder.x), uWallUnder.y * clamp((dn - uWallUnder.z) / max(uWallUnder.w - uWallUnder.z, 1e-6), 0.0, 1.0));
    seen = mix(seen, behindHere, seamAt * uSeamThrough);
#endif
#if OWN_SHAPE == 1
${SEAM_MASS_WALL.slice(1)}#endif
    trans = seen;
    path += t1;
  } else {
#if ROUTE == 1
    trans = env(dc);
#if OWN_SHAPE == 1
#if VAPOUR_AT == 2
    vec4 vp = marchVapour(${own.arrival ? 'vapourFrom, vapourDir' : 'P2, dc'}, uVSteps, ign(gl_FragCoord.xy)); gl_FragColor = vp; return;
#elif VAPOUR_AT == 3
    vec4 vp = vec4(length(${own.arrival ? 'vapourFrom' : 'P2'} - cameraPosition) - uVHalfRef, 0.0, 0.0, 1.0); gl_FragColor = vp; return;
#elif VAPOUR_AT == 1
    vec4 vp = vapourLift(uVHalf, uVHalfKey, suv, uVHalfSize, length(${own.arrival ? 'vapourFrom' : 'P2'} - cameraPosition) - uVHalfRef);
#else
    vec4 vp = marchVapour(${own.arrival ? 'vapourFrom, vapourDir' : 'P2, dc'}, uVSteps, ign(gl_FragCoord.xy));
#endif
    trans = trans * (1.0 - vp.a) + vp.rgb;
    massCover = vp.a;
${own.arrival ? '    vapourAlone = vp;\n' : ''}#endif
    path += t1;
#elif ROUTE == 2
    vec2 uv = proj(P2 + dc * uReach);
    trans = inFrame(uv) ? texture2D(uBehind, uv).rgb : beyond(uv, dc);
    path += t1;
#else
    float cav = max(bk.a - length(Wp - cameraPosition) - 2.0 * w, 0.0);
    vec3 P3 = P2 + dc * cav;
#if OWN_SHAPE == 1
    // The large cloud's far wall turns as its lobes do: the face there is asked of the shape, not read from the
    // drawn back faces, whose one answer a pixel the wall's bend would spread into stepped bands near the outline.
    vec3 Nb = lobeNormal(P3);
#else
    vec4 bk3 = texture2D(uBack, proj(P3)); if(bk3.a < 0.001) bk3 = bk;
    vec3 Nb = dot(bk3.xyz, bk3.xyz) > 0.01 ? safeNormalize(bk3.xyz) : dc;
#endif
    if(dot(Nb, dc) < 0.0) Nb = -Nb;
    vec3 dg2 = refract(dc, -Nb, 1.0 / uIor);
    float b2 = Ri * dot(Nb, dg2);
    float t2 = -b2 + sqrt(max(b2 * b2 + (R * R - Ri * Ri), 0.0));
    vec3 P4 = P3 + dg2 * t2; vec3 N4 = safeNormalize(P4 - (P3 - Nb * Ri));
    vec3 dout = refract(dg2, -N4, uIor);
    if(dot(dout, dout) < 0.5) dout = reflect(dg2, -N4);
    path += t2;
#if OWN_SHAPE == 1
    // The world far behind the large cloud, past its wall's lines, is bent by the whole body as one lens (see
    // lensNormal), so the bow crosses a seam between two lobes in one piece.
    vec3 dcw = intoWall(V, lensHeld(V, lensNormal(Wp)), uWall); vec3 Nbw = lensNormal(P3); if(dot(Nbw, dcw) < 0.0) Nbw = -Nbw;
    vec2 uv = proj(P4 + safeNormalize(mix(dout, outOfWall(dcw, Nbw, uWall), uLens.y * smoothstep(uLens.z, uLens.w, place))) * uReach);
#else
    vec2 uv = proj(P4 + dout * uReach);
#endif
    if(inFrame(uv)){
#if SPLIT == 1
      vec2 dv = (uv - suv) * uSplit;
      trans = vec3(texture2D(uBehind, uv - dv).r, texture2D(uBehind, uv).g, texture2D(uBehind, uv + dv).b);
#else
      trans = texture2D(uBehind, uv).rgb;
#endif
    } else { trans = beyond(uv, dout); }
    // The glass's own inside is read where it is, from the inner wall (as the light route reads it), and only the
    // world behind is read far off: the inside keeps its true size (the check glass-bend).
#if OWN_SHAPE == 1
#if VAPOUR_AT == 2
    vec4 vp = marchVapour(${own.arrival ? 'vapourFrom, vapourDir' : 'P2, dc'}, uVSteps, ign(gl_FragCoord.xy)); gl_FragColor = vp; return;
#elif VAPOUR_AT == 3
    vec4 vp = vec4(length(${own.arrival ? 'vapourFrom' : 'P2'} - cameraPosition) - uVHalfRef, 0.0, 0.0, 1.0); gl_FragColor = vp; return;
#elif VAPOUR_AT == 1
    vec4 vp = vapourLift(uVHalf, uVHalfKey, suv, uVHalfSize, length(${own.arrival ? 'vapourFrom' : 'P2'} - cameraPosition) - uVHalfRef);
#else
    vec4 vp = marchVapour(${own.arrival ? 'vapourFrom, vapourDir' : 'P2, dc'}, uVSteps, ign(gl_FragCoord.xy));
#endif
    trans = trans * (1.0 - vp.a) + vp.rgb;
    massCover = vp.a;
${own.arrival ? '    vapourAlone = vp;\n' : ''}#endif
#endif
    // The inner wall mirrors the sky too: the second rim line of a thick shell, one wall inside the first.
    float ci2 = max(dot(-dg, N2), 0.0);
    // Seen from inside the glass the inner wall turns to a full mirror at the angle where the ray can no longer leave,
    // not at grazing: the mirror strength is read by the angle the ray would leave at, in the hollow.
    float ct2 = sqrt(max(1.0 - uIor * uIor * (1.0 - ci2 * ci2), 0.0));
    F2 = uInner * (0.04 + 0.96 * safePow(1.0 - ct2, 5.0));
#if OWN_SHAPE == 1
    // At a seam before the mass there is no hollow's edge to mirror the sky: the inner wall's mirror (it stood as the
    // dark line beside the seam's bright one) falls off by the mass's cover behind it. It is wholly off from a named
    // small share of the seam on (GLASS.seamMass.innerFull), not only at the whole seam: at a saddle where three lobes
    // meet the seam's measure is a wide soft field, and where it stood at a part the mirror's peak at the hollow's
    // last pixel (the dim mirrored sky, narrower than a pixel) stayed at a part too, as a hard thin dark dotted
    // outline round the saddle's pocket across the pale mass (the lead's fault of Dec 6, 2026, 11:16 AM MT).
    F2 *= 1.0 - min(seamAt / ${glslFloat(GLASS.seamMass.innerFull)}, 1.0) * massCover * uSeamMass.z;
#endif
    // The mirrored ray's true way: thrown back by the inner wall, across the wall again and out by the outer face.
    vec3 ri = reflect(dg, N2);
    vec3 Nri = safeNormalize(P2 + ri * t1 - C);
    vec3 ro = refract(ri, -Nri, uIor);
    if(dot(ro, ro) < 0.5) ro = reflect(ri, -Nri);
    refl2 = env(ro) * uSheen;
    // The switch between the wall and the hollow is decided whole for each pixel: it stood as one-pixel stairs along
    // the hollow's lower edge, with dark pixels on them (the inner wall's mirror at its peak, narrower than a pixel,
    // showing the dim mirrored sky). Over the hollow's last named pixels before the switch the pixel runs into what
    // the wall's branch shows there (the same thrown-back ray, the same floor of sky), so the edge is a ramp.
    // Not at a seam, and never further into the hollow than a named measure of that angle: where two lobes meet the
    // measure jumps from one pixel to the next, and a ramp as wide as the jump stood as a dark hairline along the seam.
    float wallOn = (1.0 - clamp(leave / max(min(leaveW * uHollowEdge.x, uHollowEdge.y), 1e-6), 0.0, 1.0)) * (1.0 - seamAt);
    if(wallOn > 0.0){
      vec3 wallSeen = env(ro);
#if ROUTE != 1
      vec2 uvw = proj(P2 + ri * t1 + ro * uReach);
      if(dot(ro, V) > 0.0 && inFrame(uvw)) wallSeen = texture2D(uBehind, uvw).rgb;
      vec3 wallBare = wallSeen;
      wallSeen = max(wallSeen, env(V) * uWallBehind);
      wallSeen = mix(wallSeen, max(wallBare, env(V) * uWallUnder.x), uWallUnder.y * clamp((dn - uWallUnder.z) / max(uWallUnder.w - uWallUnder.z, 1e-6), 0.0, 1.0)); // the lower floor under the large cloud
      wallSeen = mix(wallSeen, texture2D(uBehind, suv).rgb, seamAt * uSeamThrough);
#endif
      refl2 = mix(refl2, wallSeen, wallOn); F2 = mix(F2, 1.0, wallOn); massCover *= 1.0 - wallOn;
    }
  }
#endif
#if OWN_SHAPE == 1 && ROUTE == 0
  // So does the wall's own floor of sky light (a pale band along the seam, over the mass).
  skyShare -= skyFloor * seamAt * massCover * uSeamMass.y;
#endif
#if OWN_SHAPE == 1 && ROUTE == 0
  vec3 skyCol = lineSky(N, look, sunNow, L.sunDir);
#else
  vec3 skyCol = skyLight(N, look);
#endif
  // The sky's line on the side turned from light()'s sun may leave the sky's own colour for a named one at the line's
  // own brightness (uRimFar: a colour and a share; share 0 where none is named, nothing changed). Not when light() is dark.
  skyCol = mix(skyCol, dot(skyCol, LUMA) * uRimFar.rgb, uRimFar.w * (1.0 - smoothstep(uLineHue.z, uLineHue.w, dot(N, L.sunDir))) * smoothstep(0.0, uLineHueDark, dot(sunNow, LUMA)));
  // A dress may swell its lit rim on the side turned to light()'s sun (uRimLit: its share, the facing it grows over, the part of the lines' power it gives up; GLASS.rimLit where it names none: share 0, nothing changed).
  float litSide = uRimLit.x * smoothstep(uRimLit.y, uRimLit.z, dot(N, L.sunDir));
  if(litSide > 0.0){ skyShare = safePow(max(skyShare, 0.0), 1.0 - uRimLit.w * litSide); sunShare = safePow(max(sunShare, 0.0), 1.0 - uRimLit.w * litSide); }
  vec3 lines = sunNow * (uSunLine.x * (lineLobe(V, N, L.sunDir) * sunShare + sunFar) + sunHeart * vec3(${GLASS.sunCore.hue.map(glslFloat).join(', ')})) + skyCol * (uSkyLine.x * skyShare);
  lines += sunNow * (sunHeart * smoothstep(${glslFloat(GLASS.sunCore.white[0] * GLASS.sunCore.gain)}, ${glslFloat(GLASS.sunCore.white[1] * GLASS.sunCore.gain)}, sunHeart)) * (vec3(1.0) - vec3(${GLASS.sunCore.hue.map(glslFloat).join(', ')})); // the heart goes to the sun light whole at its middle: a white core, the hue round it (GLASS.sunCore.white)
  lines += sunNow * farGlow * vec3(${GLASS.farHeart.hue.map(glslFloat).join(', ')}); // the heart of the far rim in its own hue (GLASS.farHeart)
  lines += sunNow * (uSunLine.x * uFoldOwn.x * foldOwn * min(skyShare, 1.0)); // on the wall's own lines: a curl along the outline, not a stick
  lines *= uRimTint; // a dress may tint its lit rim (GLASS.rimTint where it names none: 1, 1, 1, nothing changed)
${own.fire ? '  lines *= fireWall;\n' : ''}  lines *= mix(1.0, max(uRimFacing.y, dot(N, L.sunDir)), uRimFacing.x); // a dress may dim its lit rim where the face turns from light()'s sun (GLASS.rimFacing where it names none: share 0, nothing changed)
  lines *= 1.0 + uRimLitGain * litSide;
#if OWN_SHAPE == 1
  // Lightning (METHOD, One sky, one light): the wall's lines show light()'s nearby lights where the wall's inner face is turned to them, by the sky's
  // line's own shape; the rims seen through the body show them too (nearRim). After the sun's facing: this light is not the sun's.
  if(uNearLine.x > 0.0) lines += light(Wp, -N).nearby * (uNearLine.x * skyShare);
  if(uNearLine.y > 0.0) nearRim = vec4(Wp, uNearLine.y);
#endif
#if OWN_SHAPE == 1 && ROUTE == 0
  lines += innerRimLight(Wp, V, sunNow, L.sunDir, massCover); // each lobe's own rim, seen through the clear body
#endif
#if OWN_SHAPE == 1 && ROUTE == 0
  lines += seedLight(Wp, V, sunNow, L.sunDir, massCover); // seed bubbles cast in the glass
#endif
#if OWN_SHAPE == 1 && ROUTE == 0
  { // the lines near the sun on the picture take the sun's hue (GLASS.lineWarm)
    float sn = dot(sunNow, LUMA); float through = uLineWarm.x * smoothstep(uLineWarm.y, uLineWarm.z, dot(V, L.sunDir)) * smoothstep(0.0, uLineHueDark, sn);
    lines = mix(lines, dot(lines, LUMA) * sunNow / max(sn, 1e-6), through) * (1.0 + uLineWarm.w * through);
  }
  // The wall on the side of the outline turned to the sun is no clear glass between its lines: it holds a pale fill
  // of the light of the sky line (uNearFill: the share of the outer band, the share of the inner band, the facing across
  // the sight it comes in from and is whole by; uNearFillAt: where the outer band ends, by the place in the wall, a thin dark
  // line there, and where the inner band ends). None at a seam, none under the body, none when light() is dark; all 0
  // on every other body, nothing changed there. After the lines near the sun take the hue of the sun: the fill keeps its own.
  if(uNearFill.x > 0.0){
    float nearSide = smoothstep(uNearFill.z, uNearFill.w, dot(Ns, safeNormalize(L.sunDir - V * dot(L.sunDir, V))));
    float nearOuter = uNearFill.x * smoothstep(0.0, 0.06, place) * (1.0 - smoothstep(uNearFillAt.x, uNearFillAt.y, place));
    float nearInner = uNearFill.y * smoothstep(uNearFillAt.y, uNearFillAt.y + 0.1, place) * (1.0 - smoothstep(uNearFillAt.z, uNearFillAt.w, place));
    // Each band in its own named hue at the brightness of the sky line (as the far rim does): black when that is black.
    lines += (uSkyLine.x * dot(skyCol, LUMA) * nearSide * (1.0 - seamAt) * (1.0 - dn)) * (nearOuter * vec3(${GLASS.nearFill.outerHue.map(glslFloat).join(', ')}) + nearInner * vec3(${GLASS.nearFill.innerHue.map(glslFloat).join(', ')}));
  }
#endif
  lines = lines * (1.0 + uTouchRim) + (sunNow + skyLight(N, look)) * touchRing(proj(Wp));
  vec3 col = mix((mix(trans, refl2, min(F2, 1.0)) + lines) * exp(-uAbsorb * ${own.pieceLook ? '(path * vPieceLook.y)' : 'path'}), refl, F) + face;
${own.level ? '  col *= 1.0 - lvLine; // the dark line where the water meets the wall\n  col += lvShine; // the pale band of the top under it\n' : ''}${own.marks ? '  col = mix(col, mkPale, mkOn); // the gauge marks, over the body\n' : ''}${own.slabTop && own.slabLight ? SLAB_TOP_CLEAR + (own.slabWallDay ? SLAB_WALL_DAY_IS : '') : ''}${own.fire /* a fire's body: a share (uFireGold.x) of its red over a floor (.y), up to a span (.z), comes off its blue (0: none, as before); the last pass takes a blue under 0 */ ? '  col.b -= uFireGold.x * clamp(col.r - uFireGold.y, 0.0, uFireGold.z) * bodyIn;\n' : ''}${own.clear && route === 0 ? `  col = labSoftMax(col, texture2D(uBehind, suv).rgb, ${LAB_CLEAR_SOFT.toFixed(2)}); // LAB (cell clear): never darker than what stands straight behind\n` : ''}#if OWN_SHAPE == 1
  col += faceClearBand * (faceLow * (1.0 - massCover)); // the large cloud's clear band, off where its vapour covers
#endif
${own.gleam ? '  col += mix(sunNow, uGleamOwn.rgb, uGleamOwn.w) * gleamAt(Wp, V) * (1.0 - min(F, 1.0)); // the body\'s own lights, after its milk: the body carries them to the eye\n' : ''}#if VAPOUR_AT == 2
  gl_FragColor = vec4(0.0); // the ray entered no hollow: no vapour
#elif VAPOUR_AT == 3
  gl_FragColor = vec4(0.0); // no start: the cleared target's zero stands, far from every key (they start a share of the width off)
#else
${own.small ? (own.smallArrival ? SMALL_ARRIVAL.slice(1).replace('    // FIRE_MIST\n', own.fireMist ? FIRE_MIST.slice(1) : '') : '') + EDGE_COVER.slice(1) + (own.smallArrival ? SMALL_ARRIVAL_MIRROR : MIRROR_COVER).slice(1) : own.outlinePx ? outlineCover(own.outlinePx) : ''}${own.arrival ? ARRIVAL_OUT.slice(1) : own.small && own.smallArrival ? SMALL_ARRIVAL_OUT.slice(1) : '  gl_FragColor = vec4(col, 1.0);\n'}#endif
${own.slabTop && own.slabLight ? SLAB_TOP_LIGHT + (own.slabWallDay ? SLAB_WALL_DAY + (own.slabWallLit ? SLAB_WALL_LIT : '') : '') + SLAB_TOP_LINE_LIT : ''}${own.waterCut === 'eye' ? WATER_CUT_EYE : own.waterCut === 'mirror' ? WATER_CUT_MIRROR : ''}#ifdef GLASS_RING
  gl_FragColor = vec4(gl_FragColor.rgb * min(1.0, uRing.x / max(max(gl_FragColor.r, gl_FragColor.g), max(gl_FragColor.b, 1e-6))), uRing.y); // RING_OUT
#endif
}`; }
