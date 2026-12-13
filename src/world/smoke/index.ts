// THE SMOKE'S BILLOWS (`smoke-billows`; kit/spec/MOTION.md 3.14: "brown and black billows of smoke", "Billows roll as
// they travel, turning over on themselves, in at least 4 depth layers, some passing in front of the orb"; approved
// Showcase Smoke). A FIRST FORM, well under the picture: not a march through a body. Upright cards in the box the stage
// hands, one behind another as the eye sees them, and one thin card on the eye's side of the sculpture. Each card reads
// the frame's own noise tile (the vapour's, read and never written) as a field of smoke that travels across with the
// wind and turns over in the tile's depth, each layer at its own speed, the near ones faster. Brown where the smoke is
// thin and lit, black where it is thick; the light climbs each billow (the field read again a step toward the light).
// THE LOOP CLOSES BY TWO READS: the field as it stands this far into the loop and the field as it stood one whole loop
// earlier, mixed by the loop's share, so the last frame of a loop is its first and every speed is free of the tile's
// length. Both reads travel and roll at the layer's speed all the while: the smoke is a stream and never thins in place.
// No lamp of its own: the frame's sky light (the fill at the horizon and overhead) on the smoke's own two colours.
import { Camera, DoubleSide, Euler, Matrix4, Mesh, PlaneGeometry, Quaternion, Scene, ShaderMaterial, Vector3, Vector4, type WebGLRenderer } from 'three';
import type { WorldEvent, WorldFrame, WorldObject } from '../../core/frame';
import type { PartContext, PartDrawer, PartFactory, PartPass, PassName } from '../index';
import { glassOfFrame } from '../glass/dress';
import { exposureOf } from '../sky/air';
import { MOTION } from '../shared/motion';
import { SHADE_GLSL, shadeSceneLine } from '../shared/shade';
import { VEIL, createVeil } from '../haze/veil';

/** One layer of smoke: a card and its read of the tile. */
export interface BillowLayer {
  /** Where the card stands between the eye and the box, as a share of the box's distance (1: at the box). Absent on the card before the sculpture. */
  at: number;
  /** The tile's lengths across the card. */
  across: number;
  /** How far the field travels a loop, in the card's widths, at the wind of `windMph`. */
  travel: number;
  /** How far it turns over a loop, in the tile's depths. */
  roll: number;
  /** Its cover where the smoke is whole. */
  cover: number;
  /** Where in the tile it reads. */
  seed: number;
  /** How far its thick smoke goes from brown to black (1: to black). The far layers stay brown: the air between pales them. */
  dark: number;
}

/** The billows' numbers. Starting numbers, read by eye on stills beside the approved picture; none is exact. */
export const BILLOWS = {
  part: 'smoke-billows',
  /**
   * The layers behind the sculpture, far to near. MOTION 3.14's starting numbers: "near smoke 4% of the frame's width per
   * beat, far smoke 1.5%", and a loop is 8 beats: the card is about two frames wide, so 0.06 and 0.16 of the card a loop.
   * "a billow turns over once in 6 to 10 beats": the billow a visitor reads on the screen is the tile's second lump
   * (eight a depth; the first, four a depth, is half a frame wide), so 0.1 to 0.12 of a depth a loop turns it over
   * once in 8 to 10 beats. At a quarter of a depth a loop the small lumps were new every beat and the smoke flickered.
   */
  layers: [
    { at: 1, across: 1.1, travel: 0.06, roll: 0.1, cover: 0.92, seed: 0.13, dark: 0.5 },
    { at: 0.8, across: 0.95, travel: 0.09, roll: 0.1, cover: 0.85, seed: 0.37, dark: 0.75 },
    { at: 0.62, across: 0.8, travel: 0.12, roll: 0.12, cover: 0.8, seed: 0.61, dark: 0.95 },
    { at: 0.46, across: 0.7, travel: 0.16, roll: 0.12, cover: 0.75, seed: 0.83, dark: 1 },
  ] as readonly BillowLayer[],
  /** How many of them a level draws (far ones first to go); a capture draws all. */
  count: { high: 4, medium: 3, low: 2 },
  /** The card before the sculpture ("some passing in front of the orb"): thin, so the orb dims and is never hidden. It stands at this share of the eye's distance to the sculpture's axis. */
  front: { at: 0.5, across: 0.55, travel: 0.2, roll: 0.12, cover: 0.3, seed: 0.29, dark: 0.6 } as BillowLayer,
  /** The wind the travel is written for; the travel goes with the wind over it, held between these two shares. A frame with no wind: the written travel, to the right. */
  windMph: 9, windK: [0.5, 2],
  /** MOTION 3.14, Reduced motion: "smoke at half speed". */
  reducedK: 0.5,
  /**
   * The event `gust` (MOTION 3.14: "smoke × 1.5 for 3 beats"). Read here as more smoke, not a faster stream: a speed
   * that changed for a while would leave the stream out of step with its loop. The field stands higher by `gustField`
   * at the event's height (about half again the thick smoke), and the card before the sculpture thickens by `gustFront`.
   * It rises over the event's first third and falls over its last.
   */
  gust: 'gust', gustField: 0.045, gustFront: 0.8, gustEdge: 1 / 3,
  /**
   * The event `flare` (MOTION 3.14: "a gap in the smoke passes the orb", over 1 beat, held 1 beat, closed over 2 beats;
   * 4 beats in all). The smoke's side of it: the card before the sculpture thins to `flareFront` of itself. The core's
   * brightening is the orb's own.
   */
  flare: 'flare', flareFront: 0.15, flareRise: 0.25, flareHold: 0.5,
  /**
   * The orb's core by the two events (MOTION 3.14: in a `flare` "the core brightens 20%"; it "dims to a dull coal when
   * thick smoke crosses it"). The thick smoke is the event `gust` here, not a read of the field where the orb stands:
   * at the gust's height the core keeps `1 - coreCoal` of its light.
   */
  coreFlare: 0.2, coreCoal: 0.5,
  /** The field: the tile's body, puffs and threads, by these shares; its middle level (measured on the tile: 0.58, a tenth of it under 0.45 and a tenth over 0.69); how far the place is bent by a second read (tiles); how far the field rises a loop (tiles). */
  mix: [0.5, 0.38, 0.12], mean: 0.58, warp: 0.16, rise: 0.04,
  /** The finer read over the first: how many times finer across and up (it is as deep as the first, so it turns over with its billow and no faster), and its share of the field. */
  fine: [2.3, 0.34],
  /** The fray at a billow's rim (SEEN Dec 12, 2026, 2:05 PM MT beside the approved picture: each billow ended on a smooth drawn line, flat sheets of soft cloth where the picture's smoke is torn at every rim; a harder edge alone, tries c1 and c2, stood as cut paper): the tile's grain, read `fine` times finer than the field and `seed` deeper in the tile, travelling with its layer, moves the field's level by `wear` times its distance from its middle (`mid`, the grain's median on the tile), so a rim is worn into threads and holes. Two reads a loop apart, mixed as the field's are, with their spread kept, so the loop closes at any speed. The light on a billow reads `lit` of it (all of it: the light stood as grain). By eye. */
  fray: { fine: 6, mid: 0.502, wear: 0.12, lit: 0.35, seed: 0.31 },
  /** Where the smoke stands on a card: more of it toward the top by `top`, less at the foot by `foot` (under `footV` of the card), more to the left by `left`. */
  top: 0.2, foot: 0.1, footV: 0.35, left: 0.1,
  /**
   * The thinner foot is the day's alone (row 522, SEEN Dec 13, 2026, 1:30 AM MT by knock-out at 8:55 PM and 10 PM: the
   * soft dark lumps in the bank at dusk and by night were not smoke; they were the sky's own low dark bank seen through
   * the holes the thinner foot leaves, pale smoke round a dark hole. By day the same holes show bright sky). The foot is
   * thinner by `foot` with the sun at and over `footSunDeg[1]` (and where the height is not known), not at all at and
   * under `footSunDeg[0]`, eased between, on the degrees the far side's shade leaves by.
   */
  footSunDeg: [-3, 0],
  /** The field's levels between which the cover comes in, between which brown goes to black, and between which the pale thin smoke goes to brown. */
  edge: [0.5, 0.6], core: [0.57, 0.66], thin: [0.5, 0.58],
  /** The light climbing: the step toward the light (tiles), its direction on the card, its gain, and the share of the light a billow's far side keeps. More relief, Dec 12, 2026 (the billows of the mass above were not told one from another): gain 9 to 14, shade 0.3 to 0.2. */
  step: 0.035, toLight: [0.35, 0.94], gain: 14, shade: 0.2,
  /**
   * The far side is the sun's doing (fault row 522, SEEN Dec 12, 2026, 10:40 PM MT at 8:55 PM, the sun 4.1 degrees down,
   * at 3 times the light: the lit band of the bank held upright dark blocks with level tops, and a Moon ball's glass
   * showed them small as a blocky rectangle; by knock-out the blocks were the billows' far sides, lit from above by a
   * sun that had set): the far side keeps `shade` with the sun at and over `shadeSunDeg[1]` (and where the height is
   * not known) and all of the light at and under `shadeSunDeg[0]`, eased between, as the sun's body leaves (D724).
   */
  shadeSunDeg: [-3, 0],
  /**
   * The light by height (SEEN Dec 12, 2026, 12:25 AM MT, the film's close-up beside the approved picture: ours one even
   * brown from top to foot, the picture's a charcoal mass over the orb and a pale glow low, by the horizon): the smoke
   * takes `glow[0]` times its light under the height `glowV[0]` of the card and `glow[1]` times over `glowV[1]`, eased
   * between. By eye. Lighter above, Dec 12, 2026 (SEEN 5:55 AM MT, the same close-up: at 0.19 the mass over the orb was
   * one flat near black with no billow told in it; the picture's is charcoal with lit grey sides): 0.19 to 0.45.
   */
  glow: [1.65, 0.45], glowV: [0.04, 0.32],
  /** Over the glow the brown smoke is ash (the same picture: its dark mass is charcoal grey with grey lit wisps, ours was one brown): the brown goes to `ash` there. */
  ash: [0.3, 0.275, 0.265],
  /** And the ash is not one grey (SEEN Dec 12, 2026, 7:56 AM MT, the same close-up: ours grey beige from side to side; the picture's mass is charcoal at the upper left and a rust red brown at the upper right, where the low light comes through it): from `rustU[0]` to `rustU[1]` across the card the ash goes to `rust`. By eye. */
  rust: [0.5, 0.2, 0.11], rustU: [0.42, 0.8],
  /**
   * The mass round the orb (SEEN Dec 12, 2026, 8:12 AM MT, the same close-up: ours a dark band along the top and thin
   * pale smoke round the orb; the picture's dark mass comes down from the upper left, stands behind the orb and falls
   * to the right of it): inside a leaning oval of the card the field stands higher by `mass`. The oval's middle on the
   * card, its half lengths across and up, how far it falls for each card's width to the right, and the share of its
   * half length inside which it is whole; and it is lit as the mass above is, not as the glow, by `massDark` of the way. By eye.
   */
  mass: 0.12, massAt: [0.52, 0.36], massR: [0.26, 0.3], massFall: 0.6, massWhole: 0.35, massDark: 0.9,
  /**
   * The glow is not level (SEEN Dec 12, 2026, 5:55 AM MT, the close-up beside the approved picture: ours a row of pale
   * lumps along the horizon under one flat dark top; the picture's dark mass stands to the left and over the orb, and to
   * the right the pale lit smoke climbs to over half the frame's height): from `glowU[0]` to `glowU[1]` across the card
   * the height where the glow ends rises from `glowV[1]` to `glowRight`. By eye.
   */
  glowU: [0.5, 0.72], glowRight: 0.6,
  /**
   * And to the right it is whole from the foot up (SEEN Dec 12, 2026, 9:30 AM MT, the same close-up: ours dark brown
   * right of the orb from a third of the card's height, the picture's bright peach there to the frame's side): across
   * the same `glowU` the height where the glow begins to end rises from `glowV[0]` to `glowRightFrom`. Under it there
   * (MEASURED by a picture of the card's own places: the near card covers the frame whole, so the smoke there was
   * thick and brown) the field stands higher by `glowRightStands`, is coloured as smoke thinner by `glowRightPale`,
   * and is lit `glowRightGain` times: by day only, whole with the sun at and over `glowRightSunDeg[1]` (and where the
   * height is not known), none at and under `glowRightSunDeg[0]` (MEASURED 9:58 AM MT with the day's share of the glow
   * in its place: at 7:40 PM the scene's shade is shallow, as the sky behind is dim, and Desktop's type on the bright
   * smoke fell to 1.75 to 1; so toward dusk the right is as it was). And it stands only clear of type (MEASURED 10:17 AM MT: at 5:30 PM, the sun at 38 degrees, Desktop's type on it fell to 1.7 to 1, for the scene's shade is as deep as the SKY behind the type asks and that sky is dim): it goes by the blocks' own nearness (`softShadeStands`), so near type the smoke is as it was. `pxLeast`: the least device px a CSS px the pixel's place is worked by. Behind type the
   * smoke gives up what the scene's one soft shade asks (../shared/shade.ts), so the pale smoke is no ground for type. By eye.
   */
  glowRightFrom: 0.34, glowRightStands: 0.04, glowRightPale: 0.24, glowRightGain: 1.7, glowRightSunDeg: [12, 30], pxLeast: 0.0001,
  /**
   * Where type stands a bank keeps its light up to this level and gives up only what is over it, its hue kept (fault row 567, TOOLS, Dec 13, 2026: iPad Now at 8 PM, frame 600, the hero's small line stood
   * on 0.184 over its ink's 0.141 where the lit rim of the pale bank passes behind it; MEASURED the same day at 7 PM and 7:30 PM, the sun at 15 and 9.6 degrees: two to four lines over at every frame. The
   * scene's soft shade is as deep as the dim SKY behind the type asks, and at dusk that sky asks none while the banks are still lit). The level is the light before the screen's curve: the bank's own
   * light times the sky's exposure at that sun height (`exposureOf`), so one number holds from dusk through the night. By the blocks' own nearness, as the bright right, and only where the bright right
   * does not stand: whole with the sun at or under `glowRightSunDeg`'s first number, none at or over its second. A share in its place had to be near 0.6 at dusk (MEASURED: 0.3 left 0.179 over 0.109).
   */
  /** `wordLuma`: the weights of a linear colour's luminance (Rec. 709, https://en.wikipedia.org/wiki/Relative_luminance), the bank's own light; `wordLeast` guards the division. */
  wordSeen: 0.1, wordLeast: 1e-6, wordLuma: [0.2126, 0.7152, 0.0722] as readonly [number, number, number],
  /** And it is dimmer to the left (the same picture: the dark mass comes down to the sea there; and the hero's small line stands on that ground, MEASURED 3.02 to 1 on main 17a7c00e, the least of the page): left of `glowLeftU[0]` across the card the foot keeps `glowLeft` of its glow over one, whole from `glowLeftU[1]` on. */
  glowLeftU: [0.28, 0.5], glowLeft: 0.35,
  /**
   * The glow low is the day's (SEEN Dec 12, 2026, 1:04 AM MT, at 7:40 PM and 8:45 PM: a pale grey band under the
   * figure, brighter than the hour): whole with the sun at and over `glowSunDeg[1]` (and where the height is not known),
   * none at and under `glowSunDeg[0]`, where the foot takes the light as written (1).
   */
  glowSunDeg: [0, 14],
  /**
   * The smoke's three colours (what it gives back of the light on it: thin and pale, brown, black at the core), the
   * shares of the sky's fill at the horizon and overhead whose hue lights it, and the light's level. The fill gives its
   * hue only (its top channel taken to one, as the vapour's sheet does), so the smoke's level is this one number.
   */
  pale: [0.95, 0.62, 0.42], brown: [0.46, 0.24, 0.13], black: [0.035, 0.032, 0.032], horizon: 0.55, zenith: 0.45, level: 2.4,
  /**
   * After dark (SEEN Dec 11, 2026, 7:56 PM MT, on Now with kind smoke at 10 PM: the whole sky a white-grey sheet and the white
   * type on it not to be read). The level above is a fixed light, and the night's exposure is 12 times the day's
   * (`exposureOf`, the sky's), so the same smoke came out 12 times as bright. Under the sun height `fitSunDeg` the level
   * falls as the exposure rises, by the power `nightFall` (over 1, so the smoke at night is darker on the screen than by
   * day, a dim pall in the night sky's own hue); at and over that height it is the level as written, to the bit. By eye.
   * (`fitSunDeg` was 0 and `nightFall` 2.4: SEEN at 8:20 PM and 8:45 PM, the pall then stood pale and near twice the
   * day's brightness on the screen over a navy sky, since the exposure doubles between 7.5 degrees and the line. The fit
   * stands where the exposure curve's day ends, and the power is the one that leaves the deep night as it was.)
   */
  fitSunDeg: 7.5, nightFall: 1.8,
  /**
   * Its hue in the low sun and after (its WRONG FIRST of Dec 11, 2026, 8:28 PM MT: at 8:45 PM the pall stood a strong blue.
   * SEEN on the hours of an afternoon: brown at 1 PM and 3 PM, pink at 5:40 PM, purple at 6:40 PM, a strong blue at
   * 7:40 PM with the sun 7 degrees up: the thick air swallows the low sun and the fill that is left is the sky's hue at
   * its fullest, on pale smoke). Under the sun height `hueFitDeg` the smoke keeps a falling share of the fill's hue and
   * takes the rest as white light, which leaves it its own brown, down to `duskHue` of the hue at `duskOverDeg` degrees
   * under that height and from there on: a brown pall with the sky's hue in it, not a sheet of the sky's colour. At and
   * over `hueFitDeg` it is the fill's hue whole, to the bit. By eye.
   */
  hueFitDeg: 45, duskHue: 0.3, duskOverDeg: 25,
  /** The card's edges: the share of its width each side fades over, of its height the top, of its height the foot. */
  side: 0.12, topFade: 0.2, footFade: 0.06,
  /** The passes: the cards behind stand in the sea's image and behind the glass; the thin card before the sculpture after the glass. */
  passes: ['mirror', 'behind', 'front'] as readonly PassName[],
} as const;

const B = BILLOWS;
const RAD = Math.PI / 180;
const f = (n: number): string => (Number.isInteger(n) ? n.toFixed(1) : String(n));
const v3 = (c: readonly number[]): string => `vec3(${c.map(f).join(', ')})`;

export const BILLOWS_VERT = /* glsl */ `varying vec2 vUv;
void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`;

// uLayer: the tile's lengths across and up the card, the seed, the cover. uFlow: the travel a loop (tiles, signed),
// the roll a loop (tiles), the loop's share, how much of it shows (the arrival). uDark: how far the thick smoke goes to black. uMore: how much higher the field stands (the event gust).
export const BILLOWS_FRAG = /* glsl */ `precision highp float;
${SHADE_GLSL}
varying vec2 vUv; uniform highp sampler3D uVapourNoise; uniform vec3 uHorizonLight, uZenithLight; uniform vec4 uLayer, uFlow; uniform float uDark, uMore, uLevel, uHue, uGlow, uBright, uShade, uFoot, uWord;
vec3 topOne(vec3 c){ return c / max(max(c.r, c.g), max(c.b, 1e-6)); }
float field(vec2 q, float t){
  vec3 p = vec3(q.x - uFlow.x * t, q.y - ${f(B.rise)} * t, uLayer.z + uFlow.y * t);
  vec4 w = texture(uVapourNoise, p * 0.5 + vec3(0.37, 0.11, 0.53));
  p.xy += ${f(B.warp)} * (w.rg - 0.5);
  vec4 n = texture(uVapourNoise, p), m = texture(uVapourNoise, vec3(p.xy * ${f(B.fine[0])}, p.z) + vec3(0.19, 0.71, 0.43));
  float a = ${f(B.fine[1])};
  return ${f(B.mean)} + (dot(mix(n.rgb, m.rgb, a), ${v3(B.mix)}) - ${f(B.mean)}) / sqrt(a * a + (1.0 - a) * (1.0 - a));
}
// The loop's two reads: this far into the loop, and one whole loop earlier; their mix keeps the field's spread.
float smoke(vec2 q){
  float l = uFlow.z, m = mix(field(q, l), field(q, l - 1.0), l);
  return (m - ${f(B.mean)}) / sqrt(l * l + (1.0 - l) * (1.0 - l)) + ${f(B.mean)};
}
void main(){
  float u = vUv.x, v = vUv.y;
  vec2 q = vec2(u * uLayer.x + uLayer.z * 3.0, v * uLayer.y);
  float stands = ${f(B.top)} * smoothstep(0.0, 0.6, v) - ${f(B.foot)} * uFoot * (1.0 - smoothstep(0.0, ${f(B.footV)}, v)) + ${f(B.left)} * (0.5 - u) * 2.0;
  vec2 o = vec2((u - ${f(B.massAt[0])}) / ${f(B.massR[0])}, (v - ${f(B.massAt[1])} + ${f(B.massFall)} * (u - ${f(B.massAt[0])})) / ${f(B.massR[1])});
  float inMass = 1.0 - smoothstep(${f(B.massWhole)}, 1.0, length(o));
  stands += ${f(B.mass)} * inMass;
  float right = smoothstep(${f(B.glowU[0])}, ${f(B.glowU[1])}, u);
  float high = smoothstep(mix(${f(B.glowV[0])}, ${f(B.glowRightFrom)}, right), mix(${f(B.glowV[1])}, ${f(B.glowRight)}, right), v);
  // The bright right stands only clear of type: the blocks' own nearness at this pixel (CSS px of the frame from its top left), with no depth in it.
  vec2 px = vec2(gl_FragCoord.x, uSoftShadeFrame.x - gl_FragCoord.y) / max(uSoftShadeFrame.y, ${f(B.pxLeast)});
  float typed = softShadeStands(px);
  float peach = right * (1.0 - high) * uBright * (1.0 - typed);
  stands += ${f(B.glowRightStands)} * peach;
  float d = smoke(q);
  // The fray: fine threads and grain wear the billow's rim, so its edge is torn smoke and never a drawn line. Two reads a loop apart, as the field's.
  vec3 fq = vec3(q * ${f(B.fray.fine)}, uLayer.z + ${f(B.fray.seed)});
  vec4 f1 = texture(uVapourNoise, fq - vec3(uFlow.x * uFlow.z * ${f(B.fray.fine)}, 0.0, 0.0)), f2 = texture(uVapourNoise, fq - vec3(uFlow.x * (uFlow.z - 1.0) * ${f(B.fray.fine)}, 0.0, 0.0));
  float fray = (mix(f1.a, f2.a, uFlow.z) - ${f(B.fray.mid)}) / sqrt(uFlow.z * uFlow.z + (1.0 - uFlow.z) * (1.0 - uFlow.z));
  float d0 = d; d += ${f(B.fray.wear)} * fray;
  float x = d + stands + uMore, xc = x - ${f(B.glowRightPale)} * peach;
  float lit = clamp(0.5 + ${f(B.gain)} * (d0 + ${f(B.fray.wear * B.fray.lit)} * fray - smoke(q + ${f(B.step)} * vec2(${f(B.toLight[0])}, ${f(B.toLight[1])}))), 0.0, 1.0);
  vec3 light = uLevel * mix(vec3(1.0), topOne(${f(B.horizon)} * topOne(uHorizonLight) + ${f(B.zenith)} * topOne(uZenithLight)), uHue);
  high = max(high, ${f(B.massDark)} * inMass);
  vec3 brown = mix(${v3(B.brown)}, mix(${v3(B.ash)}, ${v3(B.rust)}, smoothstep(${f(B.rustU[0])}, ${f(B.rustU[1])}, u)), high);
  vec3 body = mix(mix(${v3(B.pale)}, brown, smoothstep(${f(B.thin[0])}, ${f(B.thin[1])}, xc)), mix(brown, ${v3(B.black)}, uDark), smoothstep(${f(B.core[0])}, ${f(B.core[1])}, xc));
  vec3 col = body * light * mix(uShade, 1.0, lit) * mix(1.0 + (uGlow - 1.0) * mix(${f(B.glowLeft)}, 1.0, smoothstep(${f(B.glowLeftU[0])}, ${f(B.glowLeftU[1])}, u)), ${f(B.glow[1])}, high);
  col *= 1.0 + (${f(B.glowRightGain)} - 1.0) * peach;
  col *= 1.0 - typed * (1.0 - uBright) * (1.0 - min(1.0, uWord / max(dot(col, ${v3(B.wordLuma)}), ${f(B.wordLeast)})));
  ${shadeSceneLine('col')}
  float edges = smoothstep(0.0, ${f(B.side)}, u) * smoothstep(0.0, ${f(B.side)}, 1.0 - u) * (1.0 - smoothstep(${f(1 - B.topFade)}, 1.0, v)) * smoothstep(0.0, ${f(B.footFade)}, v);
  gl_FragColor = vec4(col, smoothstep(${f(B.edge[0])}, ${f(B.edge[1])}, x) * edges * uLayer.w * uFlow.w);
}`;

/** The loop's share of a frame, 0 to 1. */
export const loopOf = (frame: WorldFrame): number => (((frame.motionBars / MOTION.loopBars) % 1) + 1) % 1;

/** The travel's share and side by the frame's wind: across the eye's view, to the right for a wind from the left; the written travel where the frame has no wind. */
export function billowWind(air: { windFromDeg: number | null; windMph: number | null }, headingDeg: number | null): number {
  if (air.windMph === null || air.windFromDeg === null || headingDeg === null) return 1;
  const across = -Math.sin((air.windFromDeg - headingDeg) * RAD);
  return (across < 0 ? -1 : 1) * Math.min(B.windK[1], Math.max(B.windK[0], air.windMph / B.windMph));
}

const ease = (t: number): number => { const x = Math.min(1, Math.max(0, t)); return x * x * (3 - 2 * x); };
/** The most any running event of a name gives: two of one name may overlap on the schedule, and the higher one leads, so nothing jumps where one ends inside another. */
const most = (events: readonly WorldEvent[] | undefined, name: string, of: (event: WorldEvent) => number): number => (events ?? []).reduce((top, one) => (one.name === name && !one.waiting ? Math.max(top, of(one) * one.strength) : top), 0);

/** The event `gust` as a share, 0 to 1: up over its first third, held, down over its last; 0 with no gust. */
export function gustAt(events: readonly WorldEvent[] | undefined): number {
  return most(events, B.gust, (event) => ease(event.share / B.gustEdge) * ease((1 - event.share) / B.gustEdge));
}

/** The event `flare` as a share, 0 to 1: the gap opens over the event's first quarter, is held to its half and closes over the rest; 0 with no flare. */
export function flareAt(events: readonly WorldEvent[] | undefined): number {
  return most(events, B.flare, (event) => (event.share < B.flareRise ? ease(event.share / B.flareRise) : event.share < B.flareHold ? 1 : 1 - ease((event.share - B.flareHold) / (1 - B.flareHold))));
}

/** The level of the orb's core by the smoke's events, as a factor on its light: up by `coreFlare` in a `flare`, down by `coreCoal` in a `gust`; 1 with neither. */
export function coreLevel(events: readonly WorldEvent[] | undefined): number {
  return (1 + B.coreFlare * flareAt(events)) * (1 - B.coreCoal * gustAt(events));
}

/** The most of its own light a bank keeps where type stands at a sun height: `wordSeen` over the sky's exposure there; where the height is not known the bright right stands whole and this is not read. */
export function billowWord(sunDeg: unknown): number {
  return typeof sunDeg !== 'number' || !Number.isFinite(sunDeg) ? 1 : B.wordSeen / exposureOf(sunDeg);
}
/** The share of its written level the smoke's light keeps at a sun height: 1 at and over `fitSunDeg` (and where the height is not known); under it, the exposure at that height over the exposure now, to the power `nightFall`. */
export function billowNight(sunDeg: unknown): number {
  if (typeof sunDeg !== 'number' || !Number.isFinite(sunDeg)) return 1;
  return Math.min(1, exposureOf(B.fitSunDeg) / exposureOf(sunDeg)) ** B.nightFall;
}

/** The share of the fill's hue the smoke keeps at a sun height: 1 at and over `hueFitDeg` (and where the height is not known), falling evenly to `duskHue` at `duskOverDeg` degrees under it, and that from there on. */
export function billowHue(sunDeg: unknown): number {
  if (typeof sunDeg !== 'number' || !Number.isFinite(sunDeg)) return 1;
  const under = Math.min(1, Math.max(0, (B.hueFitDeg - sunDeg) / B.duskOverDeg));
  return 1 - (1 - B.duskHue) * under;
}

/** The share of the light a billow's far side keeps at a sun height: `shade` at and over `shadeSunDeg[1]` (and where the height is not known), all of it at and under `shadeSunDeg[0]`, eased between. */
export function billowShade(sunDeg: unknown): number {
  if (typeof sunDeg !== 'number' || !Number.isFinite(sunDeg)) return B.shade;
  const t = Math.min(1, Math.max(0, (sunDeg - B.shadeSunDeg[0]) / (B.shadeSunDeg[1] - B.shadeSunDeg[0])));
  const day = t * t * (3 - 2 * t);
  return B.shade * day + (1 - day);
}

/** The share of the foot's thinning the smoke keeps at a sun height: all of it at and over `footSunDeg[1]` (and where the height is not known), none at and under `footSunDeg[0]`, eased between. */
export function billowFoot(sunDeg: unknown): number {
  if (typeof sunDeg !== 'number' || !Number.isFinite(sunDeg)) return 1;
  const t = Math.min(1, Math.max(0, (sunDeg - B.footSunDeg[0]) / (B.footSunDeg[1] - B.footSunDeg[0])));
  return t * t * (3 - 2 * t);
}

/** How far the right of the orb is bright at a sun height: whole at and over `glowRightSunDeg[1]` (and where the height is not known), none at and under `glowRightSunDeg[0]`, eased between. */
export function billowBright(sunDeg: unknown): number {
  if (typeof sunDeg !== 'number' || !Number.isFinite(sunDeg)) return 1;
  const t = Math.min(1, Math.max(0, (sunDeg - B.glowRightSunDeg[0]) / (B.glowRightSunDeg[1] - B.glowRightSunDeg[0])));
  return t * t * (3 - 2 * t);
}

/** The factor on the smoke's light at a card's foot at a sun height: `glow[0]` at and over `glowSunDeg[1]` (and where the height is not known), 1 at and under `glowSunDeg[0]`, eased between. */
export function billowGlow(sunDeg: unknown): number {
  if (typeof sunDeg !== 'number' || !Number.isFinite(sunDeg)) return B.glow[0];
  const t = Math.min(1, Math.max(0, (sunDeg - B.glowSunDeg[0]) / (B.glowSunDeg[1] - B.glowSunDeg[0])));
  return 1 + (B.glow[0] - 1) * t * t * (3 - 2 * t);
}

/** How many of the layers behind a level draws. */
export function billowLayers(tier: 'final' | keyof typeof BILLOWS.count): number {
  return B.count[tier === 'final' ? 'high' : tier];
}

/**
 * A card's model: the box's own frame (its middle, its turn), drawn nearer the eye by `share` of the way and smaller by
 * the same share, so every card fills the same part of the view from where the eye stands and they part only as it moves.
 */
export function cardModel(object: WorldObject, eye: readonly [number, number, number], share: number, into = new Matrix4()): Matrix4 {
  const [rx, ry, rz] = object.at.rotation, [px, py, pz] = object.at.position;
  const w = object.box[0] * object.at.scale[0] * share, h = object.box[1] * object.at.scale[1] * share;
  const at = new Vector3(eye[0] + (px - eye[0]) * share, eye[1] + (py - eye[1]) * share, eye[2] + (pz - eye[2]) * share);
  return into.compose(at, new Quaternion().setFromEuler(new Euler(rx * RAD, ry * RAD, rz * RAD, 'XYZ')), new Vector3(w, h, 1));
}

/** The drawer: the cards of every object of the part. */
export function createBillowsDrawer(context: PartContext): PartDrawer {
  const { renderer } = context;
  const material = new ShaderMaterial({ vertexShader: BILLOWS_VERT, fragmentShader: BILLOWS_FRAG, transparent: true, depthWrite: false, depthTest: true, side: DoubleSide,
    uniforms: { uLayer: { value: new Vector4() }, uFlow: { value: new Vector4() }, uDark: { value: 1 }, uMore: { value: 0 }, uLevel: { value: B.level }, uHue: { value: 1 }, uGlow: { value: B.glow[0] }, uBright: { value: 1 }, uShade: { value: B.shade }, uFoot: { value: 1 }, uWord: { value: 1 } } });
  const mesh = new Mesh(new PlaneGeometry(1, 1), material); mesh.frustumCulled = false; mesh.matrixAutoUpdate = false;
  const scene = new Scene(); scene.add(mesh);
  const door = new Camera();
  let made = false, cards = 0;
  const veil = createVeil(renderer);
  // The frame's own light and noise: the glass's very uniforms, read and never written (glassOfFrame).
  const lit = (): boolean => {
    const frame = glassOfFrame(renderer), u = material.uniforms;
    if (!frame?.uHorizonLight || !frame.uZenithLight || !frame.uVapourNoise) return false;
    u.uHorizonLight = frame.uHorizonLight; u.uZenithLight = frame.uZenithLight; u.uVapourNoise = frame.uVapourNoise;
    // The scene's soft shade: the frame's own holders, by name (every `uSoftShade` the frame carries).
    for (const name of Object.keys(frame)) if (name.startsWith('uSoftShade')) u[name] = frame[name]!;
    return true;
  };
  const card = (pass: PartPass, object: WorldObject, layer: BillowLayer, share: number, flow: number, slow: number, loop: number, show: number, more: number): void => {
    const u = material.uniforms, w = object.box[0] * object.at.scale[0], h = object.box[1] * object.at.scale[1];
    (u.uLayer!.value as Vector4).set(layer.across, layer.across * h / w, layer.seed, layer.cover);
    (u.uFlow!.value as Vector4).set(layer.travel * layer.across * flow * slow, layer.roll * slow, loop, show);
    u.uDark!.value = layer.dark; u.uMore!.value = more;
    cardModel(object, pass.frame.camera.position, share, mesh.matrix);
    renderer.render(scene, pass.camera); made = true; cards += 1;
  };
  return {
    passes: B.passes,
    draw(pass: PartPass) {
      if (pass.name === 'mirror') cards = 0;
      if (pass.objects.length === 0 || !lit()) return;
      const frame = pass.frame, loop = loopOf(frame);
      const flow = billowWind(frame.air, frame.camera.headingDeg), slow = frame.reducedMotion === true ? B.reducedK : 1;
      const gust = gustAt(frame.events), flare = flareAt(frame.events), more = B.gustField * gust;
      const sunDeg = (pass.shared.light as { sunAltitudeDeg?: number } | null)?.sunAltitudeDeg;
      material.uniforms.uLevel!.value = B.level * billowNight(sunDeg);
      material.uniforms.uHue!.value = billowHue(sunDeg);
      material.uniforms.uGlow!.value = billowGlow(sunDeg);
      material.uniforms.uBright!.value = billowBright(sunDeg);
      material.uniforms.uShade!.value = billowShade(sunDeg);
      material.uniforms.uFoot!.value = billowFoot(sunDeg);
      material.uniforms.uWord!.value = billowWord(sunDeg);
      // D687 (lab): after the glass, the warm veil before the Moon (../haze/veil.ts).
      if (pass.name === VEIL.pass) veil.draw(pass, VEIL.kinds.smoke);
      for (const object of pass.objects) {
        const w = object.box[0] * object.at.scale[0], h = object.box[1] * object.at.scale[1];
        if (!(w > 0) || !(h > 0)) continue;
        const show = object.arrival ? object.arrival.vapour * object.arrival.opacity : 1;
        if (!(show > 0)) continue;
        if (pass.name === 'front') {
          // The thin card before the sculpture: at a share of the eye's distance to the sculpture's axis, as a share of the eye's distance to the box.
          const eye = frame.camera.position, [px, py, pz] = object.at.position;
          const toBox = Math.hypot(px - eye[0], py - eye[1], pz - eye[2]), toAxis = Math.hypot(eye[0], eye[2]);
          if (toBox > 0 && toAxis > 0) card(pass, object, B.front, B.front.at * toAxis / toBox, flow, slow, loop, show * (1 + B.gustFront * gust) * (1 - (1 - B.flareFront) * flare), more);
          continue;
        }
        const layers = B.layers.slice(B.layers.length - billowLayers(frame.format.tier));
        for (const layer of layers) card(pass, object, layer, layer.at, flow, slow, loop, show, more);
      }
    },
    info: () => ({ part: B.part, cards }),
    // THE DOOR BEHIND THE PRELOADER (../index.ts, `warmBuffers`): one ask with the card at no size, so no pixel is
    // drawn: the program and the card's buffers are made here, and none on the frame where the smoke arrives.
    warmBuffers(_renderer: WebGLRenderer, _layout, _frame, step) {
      if (step === 'fill' || made) return false;
      if (!lit()) return true;
      const auto = renderer.autoClear;
      renderer.autoClear = false; mesh.matrix.makeScale(0, 0, 0);
      try { renderer.render(scene, door); made = true; } finally { renderer.autoClear = auto; }
      return false;
    },
    dispose() { material.dispose(); mesh.geometry.dispose(); veil.dispose(); },
  };
}

/** Gives the smoke's built parts their drawers. */
export function registerSmokeParts(register: (name: string, factory: PartFactory, without?: (frame: WorldFrame) => boolean) => void): void {
  register(B.part, createBillowsDrawer);
}
