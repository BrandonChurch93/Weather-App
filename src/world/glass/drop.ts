// The glass drop of Humidity (MOTION 6.2; the row `drop`): a drop of clear glass, round below and drawn to a point
// above, with a small bead hanging at its foot, ONE closed body turned about the vertical and one draw a pass. The
// bead is of the same profile: the foot draws in to a thin neck and swells again, so nothing crosses and nothing is
// drawn twice. The glass is rigid: it hovers and turns as every sculpture does.
// First make (the order of Dec 11, 2026: a part that is missing is built first): the glass alone. It lacks what the
// picture and MOTION 6.2 have inside and about it: the water to the humidity mark with its rocking top, the gauge
// marks on the glass, the mist over the water and off to the right, the bubbles, and the bead that grows and falls
// (`drip`); the wall is not hollow (the body is solid glass).
// Second make (Dec 12, 2026): THE WATER, kit/spec/MOTION.md 6.2's leading part. The glass reads the body as a vessel
// (./dress.ts, `level`; shaders.ts, SMALL_LEVEL): water under a flat top at the height the staged drop carries (its
// value `level`, src/scenes/humidity/index.ts: the humidity in percent of the marked height), air over it; the top
// rocks by the loop's place alone and stands steady under reduced motion.
// Third make (Dec 12, 2026): THE GAUGE MARKS on the glass (./dress.ts, `marks`; shaders.ts, SMALL_MARKS), etched on the
// wall at the left as the picture has them: one stroke each 2.5% of the marked height from 10% to 100%, a long one each
// 10%.
// Fourth make (Dec 12, 2026): THE BUBBLES that rise through the water (./dress.ts, `bubbles`; shaders.ts, SMALL_BUBBLES,
// the family's seed bubbles, here moved for each draw): four, each crossing the water's height in 3 beats, by the
// loop's place alone.
// Fifth make (Dec 12, 2026): THE DRIP (kit/spec/MOTION.md 2.4 and 6.2, `drip`): a bead of the same glass swells in the
// hanging bead for a beat, lets go and falls to the sea under gravity (`dropBeadMesh`, `dropDrip`). By the loop's place
// alone: none under 40% humidity, one a loop from 40%, two a loop from 80%; none under reduced motion.
// Sixth make (Dec 12, 2026): THE MIST in the air over the water (./dress.ts, `mist`; shaders.ts, SMALL_MIST), a veil
// that travels to the right at 0.05 m/s and closes with the loop, at half that under reduced motion (`dropMist`).
// Still lacking: the mist that spills out of the glass and away to the right and down (the vapour's kind of body);
// the hanging bead itself stays as it is while the other falls; the ring on the sea where it lands is the water's.
import type { GlassDressOptions, GlassMesh } from './dress';
import { lathe } from '../family/geometry';

export const DROP = {
  // Read on picture Desktop 05 Humidity at 1056 by 594: the body from its tip (y 125) to its foot (y 518), widest
  // (222 px) at y 400, the tip round with a radius near 11 px, the bead under the foot 15 px across. In shares of the
  // whole height, bead and all (407 px).
  // The body's outline: sin(t) times cos(t/2) to this power, t from the foot to the tip (the family's drop is the
  // same curve at 1.3): at 1.5 the whole, bead and all, is widest 0.33 of the way up at the high cut, where the
  // picture's is 0.32 (132 of 407 px).
  power: 1.5,
  // The tip's round end, the bead's radius, the neck's (between the bead and the foot) and the neck's length.
  tip: 0.027, bead: 0.019, neck: 0.016, neckLong: 0,
  // The rings of the body, of the bead and of the tip's round end, and the steps round, at high, medium and low.
  cut: { high: [56, 10, 8, 72], medium: [36, 8, 6, 48], low: [22, 6, 4, 28] },
  // The dress: clear solid glass that takes next to nothing of the light on its way through, what is behind it read
  // close behind it, a broad light on the side turned to the sun, its forming named (the wind sculpture's own).
  // The water (kit/spec/MOTION.md 6.2). `rockDeg` and `rockPerLoop`: the top tilts by this much, this many times a loop
  // (once per 4 beats: a loop is 2 bars of 4 beats); `swayDeg`: the slower sway laid over it, once a loop. `noLevel`: the
  // top's height, a share of the box's height from its lowest point, where the staged drop carries none. The look is the
  // dress's `level` below (starting numbers, set by eye on Desktop 05 beside the picture: the air over the water keeps a
  // quarter of the solid's lens, the top mirrors the sky by its own Fresnel share, the line where the top meets the
  // wall is 1.6% of the top's radius either way and takes three quarters of the picture).
  water: { rockDeg: 1.5, rockPerLoop: 2, swayDeg: 0.5, noLevel: 0.5 },
  // The gauge marks (the dress's `marks` below). `from` and `to`: 10% and 100% of the marked height the stage reads the
  // humidity on (src/scenes/instruments.settings.ts, LAB_DROP_WATER: 0% at 0.044 of the box's height, 100% at 0.713),
  // 36 gaps of 2.5% between them, every fourth stroke (each 10%) long. Read on picture Desktop 05 at 2816 wide: a stroke
  // begins about 8 px inside the left outline where the body is near 230 px in radius (75 degrees round from the
  // front), a short one runs 25 px (16 degrees), a long one 55 px (28 degrees). Its look: starting numbers by eye;
  // `pale` 7 (Dec 12, 2026: at 0.35 the strokes stood dark, the picture's are pale).
  // `width` 0.045 (Dec 12, 2026: at 0.09 a stroke stood 5 px tall on Desktop at 2816 wide, the picture's are 2; now 3).
  marks: { from: 0.1109, to: 0.713, gaps: 36, every: 4, startDeg: -60, shortDeg: 9, longDeg: 18, width: 0.03, share: 0.9, pale: 7 },
  // The bubbles (kit/spec/MOTION.md 6.2: a bubble crosses the water's height in 3 beats). Four slots, each born
  // `perLoop` times a loop of `loopBeats` beats at its own seeded place in it (`born`), rising for `beats` beats from
  // the floor of the water to its top and gone for the rest. `across` and `deep`: where it stands, shares of the half
  // width, along x and along z; `radius`: shares of the box's height (the picture's are near 0.003; the first form's
  // were near 0.007 and stood as rings, Dec 12, 2026: now the picture's size); `grow` and `end`: the shares of its rise over which it swells from
  // nothing and is taken by the top. `floor`: the lowest water, a share of the box's height from its lowest point
  // (the stage's 0% mark). The look is the dress's `bubbles` below (a tenth of the family's seed bubbles' gain: at
  // theirs, 400, each stood as a lamp in the water on the first trial; the face nearly as bright as the outline, so
  // a bubble this small is a speck and not a ring).
  bubbles: { loopBeats: 8, perLoop: 2, beats: 3, born: [0, 0.31, 0.57, 0.83], across: [-0.22, 0.12, 0.3, -0.05], deep: [0.1, -0.15, 0.05, 0.2], radius: [0.0035, 0.0025, 0.004, 0.002], grow: 0.1, end: 0.04, floor: 0.044 },
  // The mist (kit/spec/MOTION.md 6.2). `amount`: where the staged drop carries none (its value `mist`), the picture's own:
  // 1 minus (64 minus 54 degrees) / `spanF`, 0.67. It travels `perLoop` times round its noise a loop, once under reduced
  // motion (half speed): the noise repeats over `period` cells of `cellM`, 0.2 m, so a loop of 8 s carries it 0.4 m,
  // 0.05 m/s. The look is the dress's `mist` below (starting numbers by eye on Desktop 05 beside the picture).
  mist: { amount: 0.67, spanF: 30, perLoop: 2, stillPerLoop: 1 },
  // The drip (the event `drip`). `at`: where in its turn a bead is born (a share of the loop, or of half of it where two
  // fall a loop); `swellBeats` of the loop's `loopBeats`: how long it swells before it lets go; `one` and `two`: the
  // humidity (a share of the marked height) from which one falls a loop and two do. MOTION 6.2 names 2 per schedule from
  // 40%, 4 from 60% (one every 2 bars: one a loop) and 8 from 80%; a count under one a loop cannot be told by the
  // loop's place alone, so from 40% to 59% one falls a loop here too. `rings`, `steps`: the ball's cut.
  drip: { at: 0.3, swellBeats: 1, loopBeats: 8, one: 0.4, two: 0.8, rings: 12, steps: 24 },
  // The water is lit (`level.lit`, `level.gather`, `level.edge`): it takes `share` of the light about it, bluer than
  // the mist's (more of the overhead light, less of the sun), leaning to the sun on the side the bent sight leaves
  // toward it and to the overhead light on the far side (`lean`); it gathers the sun on that side, a soft warm fan and
  // no disc; and its top shows as a pale band under the dark line (`shine`, `wide`). Of light() alone: dark at night.
  // Starting numbers by eye on Desktop 05 beside the picture, whose water is paler still and bluer at the left.
  // The wall (`thinWall`): the picture's is thin and crisp, a bright outline and a soft second line a little inside it
  // (the wall's inner face), clear between them; the lines as every solid has them stood as a wide pale rim
  // (Dec 12, 2026). Starting numbers by eye on Desktop 05 beside the picture.
  // Dec 12, 2026, read on Desktop at 2816 wide: at sharp 5, wide 0.03, share 0.18 the outline fell over 10 px and the
  // second line stood 12 px wide, one soft pale band together; the picture's outline is 2 px and its inner line 6.
  // Now sharp 30, wide 0.015, share 0.3: an outline of about 4 px, a dark gap, a second line of about 5.
  // The fine bubbles (`level.fine`, row 492, Dec 12, 2026): as plain soft dots (22 cells, size 0.18, gain 3) they read
  // as white specks, and by night like the stars outside the drop. Now each is a dark ring (`ring`: the share it takes)
  // with a small bright dot high in it (`dot`: its share of the bubble), larger and fewer (14 cells, size 0.25); under
  // the light `day` the dot dims with the light once more, so by night the ring is what is seen.
  dress: { name: 'drop', body: 'solid', grade: 'full', absorbPerM: [0.12, 0.06, 0.04], reachM: 0.3, rimLit: 0.6, thinWall: { sharp: 30, at: 0.87, wide: 0.015, share: 0.3 }, arrival: {}, level: { lens: 0.25, top: 1, line: 0.016, dark: 0.75, lit: { sky: 11, sun: 0.08, share: 0.42, tint: [0.5, 0.74, 1] }, gather: { gain: 0.6, tight: 30 }, edge: { lean: 0.6, shine: 0.8, wide: 1.5 }, fine: { cells: 14, size: 0.25, gain: 14, ring: 0.6, dot: 0.5, day: 0.2 } }, marks: { from: 0.1109, to: 0.713, gaps: 36, every: 4, startDeg: -60, shortDeg: 9, longDeg: 18, width: 0.03, share: 0.9, pale: 7 }, bubbles: { at: [], gain: 40, fill: 0.45, rim: 0.55, tight: 40, light: { sky: 30, sun: 0.3 } }, mist: { cellM: 0.05, period: 4, fallM: 0.12, high: 0.35, from: 0.05, whole: 0.8, sky: 8, sun: 0.14, most: 0.8 } } as GlassDressOptions,
} as const;

/** The drop's outline for a box `widthM` wide and `heightM` tall, its middle the origin: [radius, height, the lathe's third] from the bead's foot up to the tip. */
export function dropProfile(widthM: number, heightM: number, level: keyof typeof DROP.cut): [number, number, number][] {
  const D = DROP, [rings, beadRings, tipRings] = D.cut[level], half = widthM / 2, foot = -heightM / 2, top = heightM / 2;
  const bead = heightM * D.bead, neck = heightM * D.neck, tip = heightM * D.tip;
  const profile: [number, number, number][] = [[0, foot, bead]];
  // The bead: a ball from its foot up to where it is as thin as the neck.
  const beadY = foot + bead, beadTo = Math.acos(neck / bead);
  for (let k = 1; k <= beadRings; k++) { const a = -Math.PI / 2 + (Math.PI / 2 + beadTo) * (k / beadRings); profile.push([bead * Math.cos(a), beadY + bead * Math.sin(a), bead]); }
  // The body: from where it is as thin as the neck, a neck's length over the bead, up to where the round tip takes over.
  const shape = (t: number) => Math.sin(t) * Math.cos(t / 2) ** D.power;
  let peak = 0;
  for (let k = 1; k < 256; k++) peak = Math.max(peak, shape((Math.PI * k) / 256));
  const radius = (t: number) => (half * shape(t)) / peak;
  let from = 0;
  while (radius(from) < neck) from += 0.001;
  let to = Math.PI;
  while (radius(to) < tip) to -= 0.001;
  // The body's own height is what is left between the neck and the tip's round end.
  const bodyFoot = beadY + bead * Math.sin(beadTo) + heightM * D.neckLong, tipY = top - tip;
  const share = (t: number) => (1 - Math.cos(t)) / 2, tall = (tipY - bodyFoot) / (share(to) - share(from));
  for (let k = 0; k <= rings; k++) { const t = from + (to - from) * (k / rings); profile.push([radius(t), bodyFoot + tall * (share(t) - share(from)), half]); }
  // The tip's round end, a half ball on the body's last ring.
  for (let k = 1; k < tipRings; k++) { const a = (Math.PI / 2) * (k / tipRings); profile.push([tip * Math.cos(a), tipY + tip * Math.sin(a), tip]); }
  profile.push([0, top, tip]);
  return profile;
}

/** The drop and its bead as one closed mesh for a box `widthM` wide and `heightM` tall, its middle the origin, cut for a level. */
export function dropGlassMesh(widthM: number, heightM: number, level: keyof typeof DROP.cut): GlassMesh {
  return lathe(dropProfile(widthM, heightM, level), DROP.cut[level][3]);
}

/** The body's radius at a height of the mesh's own frame (the high cut's outline, straight between its rings); 0 under the foot and over the tip. */
export function dropRadiusAt(widthM: number, heightM: number, y: number): number {
  const p = dropProfile(widthM, heightM, 'high');
  for (let k = 1; k < p.length; k++) {
    const a = p[k - 1]!, b = p[k]!;
    if (y >= a[1] && y <= b[1]) return b[1] > a[1] ? a[0] + (b[0] - a[0]) * ((y - a[1]) / (b[1] - a[1])) : Math.max(a[0], b[0]);
  }
  return 0;
}

/**
 * The water's top for `GlassDress.level`, in the frame of a mesh made `widthM` wide and `heightM` tall: its height (the
 * share `level` of the box's height from its lowest point), the lean of its normal along x (the tangent of the tilt:
 * `rockDeg` at `rockPerLoop` turns a loop and `swayDeg` at one, by the loop's place `loop`, 0 to 1, alone; none where
 * `still`, law M10), none along z, and the body's radius at that height.
 */
export function dropWater(widthM: number, heightM: number, level: number, loop: number, still: boolean): [number, number, number, number] {
  const W = DROP.water, y = -heightM / 2 + Math.min(1, Math.max(0, level)) * heightM, turn = 2 * Math.PI * loop;
  const deg = still ? 0 : W.rockDeg * Math.sin(W.rockPerLoop * turn) + W.swayDeg * Math.sin(turn);
  return [y, Math.tan((deg * Math.PI) / 180), 0, dropRadiusAt(widthM, heightM, y)];
}

const BEGINS = new Map<string, number[]>();
/**
 * The water's bubbles for `GlassDress.bubbles`, in the frame of a mesh made `widthM` wide and `heightM` tall: four,
 * [x, y, z, radius], by the loop's place `loop` (0 to 1) alone. Each rises straight from where the body is wide enough
 * to hold it, at the floor of the water or over it, to the water's top at the share `level` of the box's height, in
 * `beats` beats; outside its rise its radius is 0 (none drawn).
 */
export function dropBubbles(widthM: number, heightM: number, level: number, loop: number): [number, number, number, number][] {
  const B = DROP.bubbles, low = -heightM / 2, top = low + Math.min(1, Math.max(0, level)) * heightM;
  // Where each begins is the body's own and is found once for a size.
  const size = `${widthM}:${heightM}`;
  let begins = BEGINS.get(size);
  if (!begins) {
    begins = B.born.map((_, k) => {
      const reach = Math.hypot(B.across[k]! * widthM, B.deep[k]! * widthM) / 2 + 2 * B.radius[k]! * heightM;
      let from = low + B.floor * heightM;
      while (from < heightM / 2 && dropRadiusAt(widthM, heightM, from) < reach) from += heightM / 256;
      return from;
    });
    BEGINS.set(size, begins);
  }
  return B.born.map((born, k) => {
    const x = (B.across[k]! * widthM) / 2, z = (B.deep[k]! * widthM) / 2, r = B.radius[k]! * heightM, from = begins![k]!;
    const turn = loop * B.perLoop + born, life = ((turn - Math.floor(turn)) * B.loopBeats) / B.perLoop / B.beats;
    if (life >= 1 || from >= top - r) return [x, from, z, 0];
    const swell = Math.min(1, life / B.grow) * Math.min(1, (1 - life) / B.end);
    return [x, from + (top - r - from) * life, z, r * swell];
  });
}

/** The falling bead: a ball of the hanging bead's radius for a drop `heightM` tall, its middle the origin. */
export function dropBeadMesh(heightM: number): GlassMesh {
  const r = heightM * DROP.bead, n = DROP.drip.rings, profile: [number, number, number][] = [];
  for (let k = 0; k <= n; k++) { const a = -Math.PI / 2 + (Math.PI * k) / n; profile.push([k === 0 || k === n ? 0 : r * Math.cos(a), r * Math.sin(a), r]); }
  return lathe(profile, DROP.drip.steps);
}

/** The falling bead's dress: the drop's own (one text, one program), with no marks on it; its water and bubbles are never given. */
export const DROP_BEAD_DRESS: GlassDressOptions = { ...DROP.dress, marks: { ...DROP.marks, gaps: 0 } };

/**
 * The drip at the loop's place `loop` (0 to 1) for the water at the share `level` of the box's height: [how far the
 * bead has fallen from the hanging bead's middle, metres; its size, 0 to 1], or null where none is on its way (the
 * humidity under `one`, or under reduced motion `still`: MOTION 6.2, no `drip`). It swells where it hangs for
 * `swellBeats`, then falls from rest under `g` at the shown speed `S` of real time; the loop is `loopSec` long. The
 * caller ends it at the sea.
 */
export function dropDrip(level: number, loop: number, loopSec: number, g: number, S: number, still: boolean): [number, number] | null {
  const D = DROP.drip, percent = (level - DROP.bubbles.floor) / (DROP.marks.to - DROP.bubbles.floor);
  const count = still || percent < D.one ? 0 : percent < D.two ? 1 : 2;
  if (count === 0) return null;
  const turn = loop * count - D.at, since = ((turn - Math.floor(turn)) * loopSec) / count, swell = (D.swellBeats * loopSec) / D.loopBeats;
  if (since < swell) { const x = since / swell; return [0, x * x * (3 - 2 * x)]; }
  const t = (since - swell) * S;
  return [0.5 * g * t * t, 1];
}

/** The mist's amount by the air: 1 minus (temperature minus dew point) over `spanF` degrees Fahrenheit, held in 0 to 1 (MOTION 6.2). */
export function dropMistAmount(temperatureF: number, dewPointF: number): number {
  return Math.min(1, Math.max(0, 1 - (temperatureF - dewPointF) / DROP.mist.spanF));
}

/** The mist for `GlassDress.mist` at the loop's place `loop` (0 to 1): its amount (the staged one, or the picture's where none is staged) and its turn, whole at the loop's end; half the travel where `still` (law M10: mist at half speed). */
export function dropMist(amount: number | undefined, loop: number, still: boolean): [number, number] {
  return [amount === undefined ? DROP.mist.amount : Math.min(1, Math.max(0, amount)), loop * (still ? DROP.mist.stillPerLoop : DROP.mist.perLoop)];
}
