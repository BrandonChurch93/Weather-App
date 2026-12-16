// The family's shapes, made in code: every one a closed mesh (each edge shared by two triangles), outward normals,
// counter-clockwise faces, in metres about its own middle. Each is handed whole to the one glass (src/world/glass/dress.ts).
import { buildCloudGeometry, type Lobe } from '../glass/shape';
import { BLIZZARD, BOLT, BOW, CLOUD, CRYSTAL, CURTAIN, SPIRAL, DROPS, FLAKE, FOG, FREEZE, ICICLES, MOON, MOON_BALL, PLATE, SMALL_GLASS, SMALL_WEIGHT, SMOKE, STARS, SUN, THERMO, TORNADO, WIND, type PlateTurn, type RibbonSet } from './settings';

export type Scale = 'medium' | 'small';

export interface FamilyMesh {
  positions: Float32Array;
  normals: Float32Array;
  indices: Uint32Array;
  /** Per vertex, metres: the radius of the ball that fits the body there (what the glass bends by). */
  radius: Float32Array;
  /** Per vertex, 0 at the top of a bolt to 1 at its tip; 0 elsewhere. For the pulse, when the glass takes one. */
  along: Float32Array;
  /** Per vertex, a whole number: the piece the vertex belongs to, where one mesh is several bodies that move apart (the glass's `GlassMesh.piece`: one mesh, one draw, a place for each piece). None: one body. */
  piece?: Float32Array;
}

const TURN = 2 * Math.PI;
/** A guest's thin bodies at the small scale: `SMALL_WEIGHT.thick` times as thick (the lead's term D543); at the medium scale as their settings say. */
export const heft = (scale: Scale): number => (scale === 'small' ? SMALL_WEIGHT.thick : 1);

export const triangleCount = (mesh: FamilyMesh): number => mesh.indices.length / 3;

/** A profile of [radius, height, fitted radius] turned about the vertical: from the lower pole outward to the upper pole. */
export function lathe(profile: readonly (readonly [number, number, number])[], steps: number): FamilyMesh {
  const n = profile.length;
  const P: number[] = [], N: number[] = [], R: number[] = [], I: number[] = [], start: number[] = [];
  for (let k = 0; k < n; k++) {
    const [r, y, fit] = profile[k];
    start.push(P.length / 3);
    const a = profile[Math.max(0, k - 1)], b = profile[Math.min(n - 1, k + 1)];
    const dr = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dr, dy) || 1;
    const nr = dy / l, ny = -dr / l;
    if (k === 0 || k === n - 1) {
      P.push(0, y, 0); N.push(0, k === 0 ? -1 : 1, 0); R.push(fit);
      continue;
    }
    for (let j = 0; j < steps; j++) {
      const t = (TURN * j) / steps, c = Math.cos(t), s = Math.sin(t);
      P.push(r * c, y, r * s); N.push(nr * c, ny, nr * s); R.push(fit);
    }
  }
  for (let k = 0; k < n - 1; k++) {
    for (let j = 0; j < steps; j++) {
      const j1 = (j + 1) % steps;
      const lowPole = k === 0, topPole = k + 1 === n - 1;
      const a = lowPole ? start[0] : start[k] + j, b = lowPole ? start[0] : start[k] + j1;
      const c = topPole ? start[n - 1] : start[k + 1] + j, d = topPole ? start[n - 1] : start[k + 1] + j1;
      if (!topPole) I.push(b, c, d);
      if (!lowPole) I.push(a, c, b);
    }
  }
  return { positions: new Float32Array(P), normals: new Float32Array(N), indices: new Uint32Array(I), radius: new Float32Array(R), along: new Float32Array(R.length) };
}

/** Several closed meshes as one mesh (one draw). */
export function merge(meshes: readonly FamilyMesh[]): FamilyMesh {
  const verts = meshes.reduce((sum, m) => sum + m.radius.length, 0), idx = meshes.reduce((sum, m) => sum + m.indices.length, 0);
  const out: FamilyMesh = { positions: new Float32Array(verts * 3), normals: new Float32Array(verts * 3), indices: new Uint32Array(idx), radius: new Float32Array(verts), along: new Float32Array(verts) };
  let v = 0, i = 0;
  for (const m of meshes) {
    out.positions.set(m.positions, v * 3); out.normals.set(m.normals, v * 3); out.radius.set(m.radius, v); out.along.set(m.along, v);
    for (let k = 0; k < m.indices.length; k++) out.indices[i + k] = m.indices[k] + v;
    v += m.radius.length; i += m.indices.length;
  }
  return out;
}

/** Several bodies as one mesh that names its pieces: each keeps its own middle as its origin, and the glass stands each at a place of its own in one draw. */
export function pieced(meshes: readonly FamilyMesh[]): FamilyMesh {
  const out = merge(meshes), piece = new Float32Array(out.radius.length);
  let v = 0;
  meshes.forEach((m, n) => { piece.fill(n, v, v + m.radius.length); v += m.radius.length; });
  return { ...out, piece };
}

/** The rolled rim's radius: half the rim's width; where a row names it (`PlateTurn.rimMostThickShare`), never more than that share of the plate's own thickness. With none the number is the first, to the bit. Metres. */
const rimRoll = (widthM: number, thickM: number, most = Infinity): number => Math.min((widthM * PLATE.rimWidthShare) / 2, thickM * most);

/** The plate: a clear disc with a wide rolled lip standing over a sunk flat top. Its middle is the origin. */
export function plateMesh(widthM: number, thickM: number, turned: PlateTurn = PLATE): FamilyMesh {
  const R = widthM / 2, h = thickM / 2, a = thickM * PLATE.footRoundShare, rr = rimRoll(widthM, thickM, turned.rimMostThickShare), flat = SMALL_GLASS.flatRadiusM;
  const dish = Math.min(widthM * PLATE.dishDepthShare, rr), floor = h - dish;
  const profile: [number, number, number][] = [[0, -h, flat], [(R - a) / 2, -h, flat], [R - a, -h, flat]];
  for (let s = 1; s <= turned.arcSteps; s++) { const t = (Math.PI / 2) * (s / turned.arcSteps - 1); profile.push([R - a + a * Math.cos(t), -(h - a) + a * Math.sin(t), a]); }
  // The side wall between the foot's rounding and the rolled rim: a named count of shallow rounds, one over the other (the lead's order of Dec 6, 2026, 4:47 AM MT, A: the picture's wall carries
  // two or three level lines). Each is an arc that turns a named angle up and down from the level, widest at its middle, so the plate's width is unmoved; where two meet the face turns back: a level line.
  // With no rounds the wall is flat glass, seen through as a slab, as before.
  const lip = Math.min(a, rr) * PLATE.wallLipShare, wallFrom = -(h - a), wallTo = h - rr, rounds = PLATE.wallRounds;
  if (rounds.count > 0 && wallTo > wallFrom) {
    const each = (wallTo - wallFrom) / rounds.count, turn = rounds.turnDeg * (Math.PI / 180), r = each / (2 * Math.sin(turn));
    // The first round begins where the foot's rounding ends and the last ends where the rim begins (both at the full width); two rounds share the ring where they meet, so no face is without area.
    for (let k = 0; k < rounds.count; k++) for (let s = 1; s <= rounds.steps; s++) {
      if (k === rounds.count - 1 && s === rounds.steps) break;
      const t = turn * ((2 * s) / rounds.steps - 1);
      profile.push([R - r + r * Math.cos(t), wallFrom + each * (k + 0.5) + r * Math.sin(t), rounds.lens > 0 ? r * rounds.lens : flat]);
    }
  } else if (h - rr - lip > -(h - a) + lip) profile.push([R, -(h - a) + lip, flat], [R, h - rr - lip, flat]);
  // The rolled rim: a round bead from the side wall over its crown and down to the dish.
  // It turns over past its crown by a named angle and hollows into the dish by a round of its own that ends flat on the floor (no crease); where the dish is too shallow for that round the bead ends on the floor as before.
  const turn = PLATE.lipTurnDeg * (Math.PI / 180), hollow = dish / (1 - Math.sin(turn)) - rr;
  const end = hollow > 0 ? turn : Math.PI - Math.asin(1 - dish / rr);
  const half = turned.rimSteps / 2;
  for (let s = 0; s <= turned.rimSteps; s++) { const t = s <= half ? (Math.PI / 2) * (s / half) : Math.PI / 2 + (end - Math.PI / 2) * ((s - half) / half); profile.push([R - rr + rr * Math.cos(t), h - rr + rr * Math.sin(t), rr]); }
  if (hollow > 0) {
    const fx = R - rr + (rr + hollow) * Math.cos(turn), fy = floor + hollow;
    // The hollow is no ball: it is the thick plate's own face, seen through as the flat top is.
    for (let s = 1; s <= half; s++) { const t = turn + (Math.PI / 2 - turn) * (s / half); profile.push([fx - hollow * Math.cos(t), fy - hollow * Math.sin(t), flat]); }
  }
  // The sunk top: flat from where the lip ends to the middle (no ring on it: the lip's hollow ends where the fine ring stood).
  const flatFrom = R - widthM * PLATE.ringAtShare;
  profile.push([flatFrom, floor, flat], [flatFrom / 2, floor, flat], [0, floor, flat]);
  return lathe(profile, turned.steps);
}

/** How far the plate's top lies over its middle: the icons' stand, the dish's floor and the rim's crown. `most`: the row's cap on the roll (`PlateTurn.rimMostThickShare`; none: the Week's). Metres. */
export const plateTop = (widthM: number, thickM: number, most?: number): { dish: number; floor: number; lip: number } => ({
  // `dish`: where the icons stand (a named share under the crown, unmoved by the dish's depth); `floor`: the dished top's own floor.
  dish: thickM / 2 - Math.min(widthM * PLATE.standDepthShare, rimRoll(widthM, thickM, most)), floor: thickM / 2 - Math.min(widthM * PLATE.dishDepthShare, rimRoll(widthM, thickM, most)), lip: thickM / 2,
});

/** A closed ring (a torus) in the plane that faces the camera. */
export function ringMesh(atM: number, tubeM: number, steps: number, tubeSteps: number): FamilyMesh {
  const P: number[] = [], N: number[] = [], I: number[] = [];
  for (let i = 0; i < steps; i++) for (let j = 0; j < tubeSteps; j++) {
    const a = (TURN * i) / steps, b = (TURN * j) / tubeSteps;
    N.push(Math.cos(b) * Math.cos(a), Math.cos(b) * Math.sin(a), Math.sin(b));
    P.push((atM + tubeM * Math.cos(b)) * Math.cos(a), (atM + tubeM * Math.cos(b)) * Math.sin(a), tubeM * Math.sin(b));
    const i1 = (i + 1) % steps, j1 = (j + 1) % tubeSteps;
    I.push(i * tubeSteps + j, i1 * tubeSteps + j, i * tubeSteps + j1, i1 * tubeSteps + j, i1 * tubeSteps + j1, i * tubeSteps + j1);
  }
  return { positions: new Float32Array(P), normals: new Float32Array(N), indices: new Uint32Array(I), radius: new Float32Array(P.length / 3).fill(tubeM), along: new Float32Array(P.length / 3) };
}

/** The sun's ball: the clear glass ball the amber body stands in. `widthM` is the whole sun, ray tip to ray tip. */
/** What a kind's sun at the sculpture's size may shape of its own (`KIND_SUNS`); what it leaves unsaid is the icon's (`SUN`). Shares of the sun's whole width. */
export type SunShape = { /** How many rays (unsaid: the icon's, `SUN.rays`). */ rays?: number; ballShare?: number; rayFromShare?: number; /** The rays' far end (unsaid: `SUN.rayToShare`). */ rayToShare?: number; rayFootShare?: number; rayTipShare?: number; /** Where along a ray it is widest (unsaid: the icon's club, `SUN.rayBelly`; 0: widest at its foot, a kind's sun). */ rayBelly?: number; /** A ray's width where it leaves the ball over its widest (unsaid: the icon's, `SUN.rayNeck`). */ rayNeck?: number; /** A ray's own reach by its number, 0 the first (unsaid for a ray: `SUN.reach`'s). */ reach?: Readonly<Record<number, number>>; /** A ray's foot as a round shoulder, this many foot radii high (unsaid or 0: a flat foot, the icon's). */ rayShoulder?: number; /** The ball's rings from pole to pole (unsaid: the size's, `SUN.rings`). */ rings?: number; };

export function sunBallMesh(widthM: number, scale: Scale, fine = 1, shape: SunShape = {}): FamilyMesh {
  const ball = widthM * (shape.ballShare ?? SUN.ballShare), rings = (shape.rings ?? SUN.rings[scale]) * fine;
  const half: [number, number, number][] = [];
  for (let k = 0; k <= rings; k++) { const t = Math.PI * (k / rings) - Math.PI / 2; half.push([k === 0 || k === rings ? 0 : ball * Math.cos(t), ball * Math.sin(t), ball]); }
  return lathe(half, SUN.steps[scale] * fine);
}

/**
 * A half ball, closed (the pearl of I37 to I39): a dome over a flat face, the edge between the two rounded (`MOON_BALL.roundShare`), about the whole ball's middle. Its dome looks right (+x),
 * turned `turnDeg` about the vertical toward the eye (+z): 0, a half disc on the right; 90, the whole disc.
 */
export function halfBallMesh(radiusM: number, turnDeg: number, scale: Scale): FamilyMesh {
  const R = radiusM, a = R * MOON_BALL.roundShare, c = Math.sqrt(Math.max((R - a) * (R - a) - a * a, 0)), meet = Math.atan2(a, c), flat = SMALL_GLASS.flatRadiusM;
  const profile: [number, number, number][] = [[0, 0, flat], [c / 2, 0, flat], [c, 0, flat]];
  for (let s = 1; s <= MOON_BALL.roundSteps[scale]; s++) { const t = -Math.PI / 2 + (meet + Math.PI / 2) * (s / MOON_BALL.roundSteps[scale]); profile.push([c + a * Math.cos(t), a + a * Math.sin(t), a]); }
  for (let k = 1; k <= MOON_BALL.rings[scale]; k++) { const e = meet + (Math.PI / 2 - meet) * (k / MOON_BALL.rings[scale]); profile.push([k === MOON_BALL.rings[scale] ? 0 : R * Math.cos(e), R * Math.sin(e), R]); }
  const mesh = lathe(profile, MOON_BALL.steps[scale]), t = (turnDeg * Math.PI) / 180, co = Math.cos(t), si = Math.sin(t);
  // The lathe's axis (up) laid over to the right, then turned about the vertical toward the eye: two turns, so the faces keep their winding.
  for (const set of [mesh.positions, mesh.normals]) for (let v = 0; v < set.length; v += 3) { const x = set[v + 1], y = -set[v], z = set[v + 2]; set[v] = x * co - z * si; set[v + 1] = y; set[v + 2] = x * si + z * co; }
  return mesh;
}

/** Rings in a shouldered ray's round foot. */
const SHOULDER_STEPS = 5;
/**
 * The one reach every ray of a sun takes, as a share of the longest: THE REACH OF THE SUN'S BOX. Of its own list (`reach`: a kind's or a row's own, a ray it leaves out taking the icon's,
 * `SUN.reach`), on each of the box's four sides (top, right, bottom, left) the longer of the two rays that stand nearest that side at the loop's middle (the showcase's still frame: the ring
 * half a ray spacing on, so the ray that stood on the side and the next one clockwise stand either side of it); the mean of the four. So the sun stands tip to tip as wide and as tall as it
 * did with its rays uneven (the lead's D1214 item 2 (b) of Dec 13, 2026: a head that mends motion may not give the suns' width back). The mean of the whole list, which D1188's first head
 * took, stood 3 to 4 in 100 narrower (MEASURED Desktop 2816x1584, Sunny at frame 240, the box of the rays' bright cores: 553 by 548 px with the rays uneven, 534 by 534 px at the mean).
 */
export function sunReach(rays: number = SUN.rays, reach?: Readonly<Record<number, number>>): number {
  const of = (r: number): number => reach?.[r % rays] ?? SUN.reach[r % rays];
  let sum = 0;
  for (let side = 0; side < 4; side++) { const on = Math.round((side * rays) / 4); sum += Math.max(of(on), of(on + 1)); }
  return sum / 4;
}

/** The sun's rays in the plane that faces the camera: clear fingers with round tips, built alike and evenly spaced (see `sunReach`). One mesh. */
export function sunRaysMesh(widthM: number, scale: Scale, fine = 1, shape: SunShape = {}): FamilyMesh {
  const from = widthM * (shape.rayFromShare ?? SUN.rayFromShare), foot = widthM * (shape.rayFootShare ?? SUN.rayFootShare[scale]), tip = foot * (shape.rayTipShare ?? SUN.rayTipShare);
  const parts: FamilyMesh[] = [], rays = shape.rays ?? SUN.rays;
  // THE RAYS ARE BUILT ALIKE (the lead's ruling D1188 of Dec 13, 2026, 9:28 AM MT, on fault row 584; kit/spec/MOTION.md line 751: "Rays are built alike and evenly spaced so the turn
  // closes."): every ray takes the ONE reach of its own list (`sunReach`: the reach of the sun's box) and none is bent, so the ring turned by one ray spacing is the ring it was and the loop's last frame meets its first.
  // Before it each ray had its own reach and bend, and the ring stepped where the loop began again (MEASURED on main 4b1a69d0, Desktop 1408x792, /?kind=sunny, pixels over 24 of 255 within the
  // rays, 90 to 150 px from the sculpture's middle: 627 from frame 478 to 479, 2,851 from 479 to 480).
  const len = widthM * (shape.rayToShare ?? SUN.rayToShare) * sunReach(rays, shape.reach) - from;
  for (let r = 0; r < rays; r++) {
    // The lead's order of Dec 5, 2026, 9:43 PM MT (ours leaf-shaped, standing off the disc; the approved's widest at the foot, a point at the tip): the ray is widest where it
    // leaves the ball and narrows all the way by a named power (`SUN.rayTaper`; 1: straight sides) to a small round point (`rayTipShare` of the foot): a kind's sun still (belly 0).
    // AN ICON'S RAY IS A CLUB (the lead's ruling of Dec 8, 2026, 10:58 PM MT, item 4 (v); settings, `rayBelly`): it leaves the ball at `SUN.rayNeck` of its widest (the foot's ring), is at its
    // widest at `rayBelly` of the way out, widening straight from the neck to there, and from there narrows by the power `SUN.rayRound` to the round tip.
    const at = shape.rayBelly ?? SUN.rayBelly, power = at ? SUN.rayRound : SUN.rayTaper, neck = shape.rayNeck ?? SUN.rayNeck;
    const wide = (u: number) => u < at ? foot * (neck + (1 - neck) * (u / at)) : tip + (foot - tip) * ((1 - u) / (1 - at)) ** power;
    // A shouldered ray (a kind's sun at the sculpture's size: the picture's rays are stout pins of glass with a round foot): the foot is a dome `rayShoulder` foot radii high, and the taper begins at its top.
    const high = Math.min(foot * (shape.rayShoulder ?? 0), len * 0.5), profile: [number, number, number][] = [[0, 0, foot]];
    if (high > 0) for (let k = 1; k <= SHOULDER_STEPS; k++) { const t = (Math.PI / 2) * (k / SHOULDER_STEPS); profile.push([foot * Math.sin(t), high * (1 - Math.cos(t)), foot]); } else profile.push([at ? foot * neck : foot, 0, foot]);
    // The rings along a ray's side (METHOD part 15's caps: a small thing 1,200 triangles, an hour sculpture 6,000, and I14 stood near both): at medium size four, the icon's twelve rays as a
    // kind's (1,680 triangles); at small size one, at the belly (384 triangles for twelve rays: what the small sun's rays cost before fault 260). An icon's four begin at the belly and share the way from it to the tip, so the widest place is a ring; a kind's (belly 0) stand at fifths.
    for (const u of scale !== 'medium' ? [at] : at ? [0, 1, 2, 3].map((k) => at + ((1 - at) * k) / 4) : [0.2, 0.4, 0.6, 0.8]) profile.push([wide(u), high + (len - high) * u, u < 0.5 ? foot : tip]);
    profile.push([tip, len - tip, tip], [tip * 0.7, len - tip * 0.3, tip], [0, len, tip]);
    const ray = lathe(profile, SUN.raySteps[scale] * fine);
    // Clockwise from the top; the lathe's axis lies along the ray, its x goes toward the camera and its z across the ray, which keeps the faces' turn.
    const t = Math.PI / 2 - (TURN * r) / rays, c = Math.cos(t), s = Math.sin(t);
    const one: FamilyMesh = { ...ray, positions: new Float32Array(ray.positions.length), normals: new Float32Array(ray.normals.length) };
    const put = (src: Float32Array, dst: Float32Array, place: boolean) => {
      for (let v = 0; v < src.length; v += 3) {
        const x = src[v], y = src[v + 1] + (place ? from : 0), z = src[v + 2];
        dst[v] = c * y - s * z; dst[v + 1] = s * y + c * z; dst[v + 2] = x;
      }
    };
    put(ray.positions, one.positions, true); put(ray.normals, one.normals, false);
    parts.push(one);
  }
  return merge(parts);
}

/** The whole sun as one mesh, one draw, at every size: the ball and its rays, one body of glass about the origin. `fine`: how many times finer its rounds are cut (1: the icon's; a kind's sun at the sculpture's size names more, `KIND_SUNS`). */
export const sunMesh = (widthM: number, scale: Scale, fine = 1, shape: SunShape = {}): FamilyMesh => merge([sunBallFacing(widthM, scale, fine, shape), sunRaysMesh(widthM, scale, fine, shape)]);

/**
 * The ball that turns with the rays (one mesh, one draw, the drawer turns the whole): the sun's ball with its lathe's axis laid toward the eye. Cut `SUN.steps` round (a whole multiple of the
 * rays), it is then the same cut after one ray spacing's turn, as the rays are (D1188). Standing on its poles it was not, and its rim stepped where the loop began again (MEASURED on this head
 * before it, FRI's sun on Desktop 1408x792, pixels over 24 of 255 from frame 478 to 479, 479 to 480 and 480 to 481: 66, 97, 65).
 */
export function sunBallFacing(widthM: number, scale: Scale, fine = 1, shape: SunShape = {}): FamilyMesh {
  const mesh = sunBallMesh(widthM, scale, fine, shape);
  // A quarter turn about the line across (y to z, z to minus y): a turn, so the faces keep their winding.
  for (const set of [mesh.positions, mesh.normals]) for (let v = 0; v < set.length; v += 3) { const y = set[v + 1], z = set[v + 2]; set[v + 1] = -z; set[v + 2] = y; }
  return mesh;
}

/**
 * A hanging drop, as icons/platform I12 shows it: a round head that draws up into a thin neck and widens again where it
 * joins the cloud. Its middle is the origin; `heightM` from the head's foot to the neck's top.
 */
export function hangingDropMesh(heightM: number, headM: number, neckM: number, scale: Scale): FamilyMesh {
  const foot = -heightM / 2, c = foot + headM, profile: [number, number, number][] = [[0, foot, headM]];
  const rings = DROPS.rings[scale], lean = DROPS.headLean;
  // The head: a ball from its foot to a little above its widest.
  for (let k = 1; k <= rings; k++) { const t = -Math.PI / 2 + (Math.PI / 2 + lean) * (k / rings); profile.push([headM * Math.cos(t), c + headM * Math.sin(t), headM]); }
  // The draw: from there up to the neck's narrowest, steep at first and then nearly straight.
  const r1 = headM * Math.cos(lean), y1 = c + headM * Math.sin(lean), y2 = Math.max(foot + heightM * DROPS.neckAtShare, y1 + neckM);
  for (let k = 1; k <= DROPS.drawSteps; k++) { const u = k / DROPS.drawSteps, r = neckM + (r1 - neckM) * Math.pow(1 - u, DROPS.drawPower); profile.push([r, y1 + (y2 - y1) * u, Math.max(r, neckM)]); }
  // The join: the neck widens into the cloud's foot.
  const top = heightM / 2, wide = neckM * DROPS.joinTimes;
  profile.push([neckM + (wide - neckM) * 0.3, y2 + (top - y2) * 0.6, neckM * 1.5], [wide, top - neckM * 0.5, wide], [0, top, wide]);
  return lathe(profile, DROPS.steps[scale]);
}

/** A drop: round below, drawn to a point above. Its middle is the origin. */
export function dropMesh(heightM: number, scale: Scale): FamilyMesh {
  const rings = DROPS.rings[scale], widest = heightM * DROPS.radiusShare;
  const shape = (t: number) => Math.sin(t) * Math.pow(Math.cos(t / 2), 1.3);
  let peak = 0;
  for (let k = 1; k < 64; k++) peak = Math.max(peak, shape((Math.PI * k) / 64));
  const profile: [number, number, number][] = [];
  for (let k = 0; k <= rings; k++) { const t = Math.PI * (k / rings); profile.push([k === 0 || k === rings ? 0 : (widest * shape(t)) / peak, (-heightM / 2) * Math.cos(t), widest]); }
  return lathe(profile, DROPS.steps[scale]);
}

/**
 * A thermometer's body: a round bulb below a round-topped tube, turned about the vertical. `footY` and `topY`, metres, its lowest and highest points;
 * `bulbM` and `tubeM` the two radii (the bulb the wider). Closed, round all over (D113). The glass and the liquid in it are both this shape.
 */
export function bulbTubeMesh(footY: number, topY: number, bulbM: number, tubeM: number, steps: number, rings: number): FamilyMesh {
  const c = footY + bulbM, join = Math.acos(Math.min(1, tubeM / bulbM)), profile: [number, number, number][] = [[0, footY, bulbM]];
  // The bulb: a ball from its foot up to where it is as narrow as the tube.
  for (let k = 1; k <= rings; k++) { const t = -Math.PI / 2 + (Math.PI / 2 + join) * (k / rings); profile.push([bulbM * Math.cos(t), c + bulbM * Math.sin(t), bulbM]); }
  // The tube: straight up to its cap's foot (never under the bulb's top).
  const y1 = c + bulbM * Math.sin(join), y2 = Math.max(topY - tubeM, y1 + tubeM * 0.5);
  for (let k = 1; k <= 3; k++) profile.push([tubeM, y1 + (y2 - y1) * (k / 3), tubeM]);
  // The cap: half a ball.
  const cap = Math.max(2, Math.round(rings / 2));
  for (let k = 1; k <= cap; k++) { const t = (Math.PI / 2) * (k / cap); profile.push([k === cap ? 0 : tubeM * Math.cos(t), y2 + tubeM * Math.sin(t), tubeM]); }
  return lathe(profile, steps);
}

/**
 * `cold`'s crystal about its own middle, `heightM` from point to point (settings: CRYSTAL): six arms in the plane that faces the camera, the first straight up,
 * each a spine with twigs in pairs leaning outward (blades: narrow at the root, widest near the middle, a point at the end; longest about the arm's middle, the longer ones with a pair of smaller ones), and a small round hub. Every finger is closed (a cap at its root, hidden in the body it grows from) and round; one mesh, one draw.
 */
export function crystalMesh(heightM: number): FamilyMesh {
  const C = CRYSTAL, L = heightM / 2, parts: FamilyMesh[] = [];
  // A round finger along +y from its root: widest at the root, narrowing by a power to a small round point.
  const finger = (len: number, foot: number, tip: number, taper: number): FamilyMesh => {
    const wide = (u: number) => tip + (foot - tip) * Math.pow(1 - u, taper);
    const profile: [number, number, number][] = [[0, 0, foot], [foot, 0, foot]];
    for (const u of [0.25, 0.5, 0.75]) profile.push([wide(u), len * u, wide(u)]);
    profile.push([tip, len - tip, tip], [tip * 0.7, len - tip * 0.3, tip], [0, len, tip]);
    return lathe(profile, C.steps);
  };
  // Stands a lathe with its axis along the angle `t` from the point (ox, oy): the lathe's x goes toward the camera (and is made shallower), its z across the finger, which keeps the faces' turn.
  const stand = (mesh: FamilyMesh, ox: number, oy: number, t: number): FamilyMesh => {
    const c = Math.cos(t), s = Math.sin(t), one: FamilyMesh = { ...mesh, positions: new Float32Array(mesh.positions.length), normals: new Float32Array(mesh.normals.length), radius: mesh.radius.map((r) => r * C.depthShare) };
    for (let v = 0; v < mesh.positions.length; v += 3) {
      const x = mesh.positions[v], y = mesh.positions[v + 1], z = mesh.positions[v + 2];
      one.positions[v] = ox + c * y - s * z; one.positions[v + 1] = oy + s * y + c * z; one.positions[v + 2] = x * C.depthShare;
      const nx = mesh.normals[v] / C.depthShare, ny = mesh.normals[v + 1], nz = mesh.normals[v + 2], l = Math.hypot(nx, ny, nz) || 1;
      one.normals[v] = (c * ny - s * nz) / l; one.normals[v + 1] = (s * ny + c * nz) / l; one.normals[v + 2] = nx / l;
    }
    return one;
  };
  // A blade along +y from its root: narrow where it leaves the arm, swelling to its widest near the middle, then down to a small round point.
  const blade = (len: number, steps: number = C.steps, rows: readonly number[] = C.twig.rows): FamilyMesh => {
    const wide = len * C.twig.wideShare, root = wide * C.twig.rootShare, tip = Math.min(L * C.twig.tipShare, root), profile: [number, number, number][] = [[0, 0, root], [root, 0, root]];
    for (const u of rows) { const r = Math.max(tip, root * (1 - u) + (wide - root) * Math.pow(Math.sin(Math.PI * u), C.twig.swell)); profile.push([r, len * u, r]); }
    profile.push([tip, len - tip, tip], [tip * 0.7, len - tip * 0.3, tip], [0, len, tip]);
    return lathe(profile, steps);
  };
  const hub = L * C.hubShare, ball: [number, number, number][] = [];
  for (let k = 0; k <= 6; k++) { const t = -Math.PI / 2 + (Math.PI * k) / 6; ball.push([k === 0 || k === 6 ? 0 : hub * Math.cos(t), hub * Math.sin(t), hub]); }
  parts.push(stand(lathe(ball, C.steps * 2), 0, 0, Math.PI / 2));
  const lean = (C.twig.deg * Math.PI) / 180;
  for (let a = 0; a < C.arms; a++) {
    const t = Math.PI / 2 - (TURN * a) / C.arms, c = Math.cos(t), s = Math.sin(t);
    parts.push(stand(finger(L, L * C.spine.footShare, L * C.spine.tipShare, C.spine.taper), 0, 0, t));
    for (const [at, long] of C.twigs) for (const side of [-1, 1]) {
      const ox = c * L * at, oy = s * L * at, tb = t + side * lean, len = L * long;
      parts.push(stand(blade(len), ox, oy, tb));
      // The longer twigs carry a pair of smaller ones, as the picture's side branches do.
      if (long >= C.sub.from) for (const turn of [-1, 1]) parts.push(stand(blade(len * C.sub.longShare, C.sub.steps, C.sub.rows), ox + Math.cos(tb) * len * C.sub.at, oy + Math.sin(tb) * len * C.sub.at, tb + (turn * C.sub.deg * Math.PI) / 180));
    }
  }
  return merge(parts);
}

/**
 * One star of I07 about its own middle: eight round points (four long: up, down and the two sides; four short on the diagonals), each a spike of its own that tapers from
 * its root at the star's middle to a blunt tip, wider than it is deep (settings: STARS). Each spike is closed (a cap at its root, hidden inside the others); they stand
 * through one another at the middle, as the picture's points do, with a valley between two. The normals are the mean of the faces about each corner (round, D113).
 */
export function starMesh(spanM: number, scale: Scale): FamilyMesh {
  const M = STARS.around[scale], rings = STARS.rings[scale], P: number[] = [], I: number[] = [], Rad: number[] = [];
  for (let k = 0; k < 8; k++) {
    // Counter-clockwise from straight up, seen from the front.
    const a = Math.PI / 2 + (k * TURN) / 8, ux = Math.cos(a), uy = Math.sin(a), long = k % 2 === 0;
    const reach = spanM * (!long ? STARS.diagonal : k === 0 ? STARS.up : k === 4 ? STARS.down : STARS.side), wide = spanM * (long ? STARS.wide : STARS.wideDiagonal), deep = wide * STARS.deep;
    const base = P.length / 3, ring = (r: number, m: number): number => base + 1 + r * M + (m % M);
    P.push(0, 0, 0); Rad.push(Math.min(wide, deep));
    for (const [along, share] of rings) for (let m = 0; m < M; m++) {
      const t = (m * TURN) / M, across = wide * share * Math.cos(t);
      // Across the point lies at right angles to it in the star's plane: (uy, -ux).
      P.push(ux * reach * along + uy * across, uy * reach * along - ux * across, deep * share * Math.sin(t)); Rad.push(Math.min(wide, deep) * share);
    }
    const tip = P.length / 3; P.push(ux * reach, uy * reach, 0); Rad.push(Math.min(wide, deep) * rings[rings.length - 1][1]);
    for (let m = 0; m < M; m++) {
      I.push(base, ring(0, m), ring(0, m + 1), tip, ring(rings.length - 1, m + 1), ring(rings.length - 1, m));
      for (let r = 0; r + 1 < rings.length; r++) I.push(ring(r, m), ring(r + 1, m + 1), ring(r, m + 1), ring(r, m), ring(r + 1, m), ring(r + 1, m + 1));
    }
  }
  return { positions: new Float32Array(P), normals: meanNormals(P, I), indices: new Uint32Array(I), radius: new Float32Array(Rad), along: new Float32Array(Rad.length) };
}

/** The five stars of I07 as one mesh (one draw), each at its place of `STARS.at` from the group's middle. */
export function starsMesh(spanM: number, scale: Scale): FamilyMesh {
  const one = starMesh(spanM, scale);
  return merge(STARS.at.map((at) => ({ ...one, positions: one.positions.map((p, i) => p + at[i % 3] * spanM) })));
}

/** The corners' normals of a closed mesh with shared corners: the mean of the faces about each, by their size (round, D113). */
function meanNormals(P: readonly number[], I: readonly number[]): Float32Array {
  const count = P.length / 3, N = new Float32Array(count * 3);
  for (let t = 0; t < I.length; t += 3) {
    const [a, b, c] = [I[t] * 3, I[t + 1] * 3, I[t + 2] * 3];
    const ux = P[b] - P[a], uy = P[b + 1] - P[a + 1], uz = P[b + 2] - P[a + 2], vx = P[c] - P[a], vy = P[c + 1] - P[a + 1], vz = P[c + 2] - P[a + 2];
    const n = [uy * vz - uz * vy, uz * vx - ux * vz, ux * vy - uy * vx];
    for (const at of [a, b, c]) { N[at] += n[0]; N[at + 1] += n[1]; N[at + 2] += n[2]; }
  }
  for (let v = 0; v < count; v++) { const l = Math.hypot(N[v * 3], N[v * 3 + 1], N[v * 3 + 2]) || 1; N[v * 3] /= l; N[v * 3 + 1] /= l; N[v * 3 + 2] /= l; }
  return N;
}

/** A moon's phase as a crescent's form: `hollow`, the half width of the terminator's ellipse as a share of the radius (1 less twice the lit share of the face), and where the hollow looks, degrees from the right. */
export interface MoonPhase { hollow: number; openDeg: number }
/**
 * The crescent's form about its outer circle's middle, radius `R`: the direction its hollow looks (`axis`, radians), how far round from it each horn stands (`horn`), its width at the
 * widest (`widest`) and how far the hollow's edge stands from the middle in a direction `a` round from the hollow's (`innerAt`). With no `phase`, I06's: the hollow is a circle
 * (`MOON.inner`) and the horns stand where the two circles cross (the law of cosines). With one, a true phase: the hollow's edge is the terminator's half ellipse, so the horns stand a
 * quarter turn round and the lit share of the face is the phase's own by area.
 */
export function crescentForm(R: number, phase?: MoonPhase): { axis: number; horn: number; widest: number; innerAt: (a: number) => number } {
  const d = R * MOON.inner.off, ri = R * MOON.inner.radius;
  return {
    axis: ((phase ? phase.openDeg : MOON.openDeg) * Math.PI) / 180,
    horn: phase ? Math.PI / 2 : Math.acos((R * R + d * d - ri * ri) / (2 * R * d)),
    widest: phase ? R * (1 - phase.hollow) : R - (ri - d),
    innerAt: (a) => (phase ? (R * phase.hollow) / Math.hypot(Math.cos(a), phase.hollow * Math.sin(a)) : d * Math.cos(a) + Math.sqrt(Math.max(0, d * d * Math.cos(a) * Math.cos(a) - (d * d - ri * ri)))),
  };
}

/**
 * The crescent of I06 about the middle of its outer circle: between the outer circle and the hollow's (settings: MOON), a round body whose section at each place from horn to
 * horn is an oval, as wide as the crescent is there and as deep as `depthShare` allows (falling with the width's root, so the horns come to points). Closed; the horns are one
 * corner each. `fine`: the stations from horn to horn and the points round a section, where a moon is not alone on its plate (I09: half behind its cloud, so a lighter mesh; none: I06's own).
 */
export function moonMesh(spanM: number, scale: Scale, fine?: { stations: number; around: number }, phase?: MoonPhase): FamilyMesh {
  const R = spanM * MOON.radiusShare, { axis, horn, widest, innerAt } = crescentForm(R, phase);
  const K = fine?.stations ?? MOON.stations[scale], M = fine?.around ?? MOON.around[scale], deep = R * MOON.depthShare;
  const P: number[] = [R * Math.cos(axis + horn), R * Math.sin(axis + horn), 0], Rad: number[] = [0];
  for (let k = 1; k <= K; k++) {
    const a = horn + (k / (K + 1)) * (TURN - 2 * horn), ux = Math.cos(axis + a), uy = Math.sin(axis + a);
    const inner = innerAt(a);
    const wide = Math.max(0, R - inner), mid = (R + inner) / 2, h = deep * Math.sqrt(wide / widest);
    for (let m = 0; m < M; m++) { const t = (m * TURN) / M, r = mid + (wide / 2) * Math.cos(t); P.push(r * ux, r * uy, h * Math.sin(t)); Rad.push(Math.min(wide / 2, h)); }
  }
  const last = P.length / 3; P.push(R * Math.cos(axis - horn), R * Math.sin(axis - horn), 0); Rad.push(0);
  const ring = (k: number, m: number): number => 1 + (k - 1) * M + (m % M), I: number[] = [];
  for (let m = 0; m < M; m++) {
    I.push(0, ring(1, m), ring(1, m + 1), last, ring(K, m + 1), ring(K, m));
    for (let k = 1; k < K; k++) I.push(ring(k, m), ring(k + 1, m), ring(k + 1, m + 1), ring(k, m), ring(k + 1, m + 1), ring(k, m + 1));
  }
  // The thinnest the glass is told a corner's ball: a share of the widest, so a horn's tip is not a ball of no size.
  const least = Math.min(widest / 2, deep) * 0.1;
  return { positions: new Float32Array(P), normals: meanNormals(P, I), indices: new Uint32Array(I), radius: new Float32Array(Rad.map((r) => Math.max(r, least))), along: new Float32Array(Rad.length) };
}

/** Cuts a simple counter-clockwise outline into triangles (ears). */
export function ears(outline: readonly (readonly [number, number])[]): number[] {
  const left = outline.map((_, i) => i), out: number[] = [];
  const cross = (a: number, b: number, c: number) => (outline[b][0] - outline[a][0]) * (outline[c][1] - outline[a][1]) - (outline[b][1] - outline[a][1]) * (outline[c][0] - outline[a][0]);
  let guard = outline.length * outline.length;
  while (left.length > 3 && guard-- > 0) {
    for (let i = 0; i < left.length; i++) {
      const a = left[(i + left.length - 1) % left.length], b = left[i], c = left[(i + 1) % left.length];
      if (cross(a, b, c) <= 0) continue;
      if (left.some((p) => p !== a && p !== b && p !== c && cross(a, b, p) >= 0 && cross(b, c, p) >= 0 && cross(c, a, p) >= 0)) continue;
      out.push(a, b, c); left.splice(i, 1);
      break;
    }
  }
  out.push(left[0], left[1], left[2]);
  return out;
}

/**
 * `ice`'s icicles for a box `widthM` by `heightM` by `depthM` (`ICICLES`): each a turned rod, widest at its root and ridged, hung point down from the box's top; one closed mesh each, all in one mesh.
 * The box's middle is the origin. The ridges' places differ from one to the next by a fixed step (no chance in it).
 */
export function iciclesMesh(widthM: number, heightM: number, depthM: number): FamilyMesh {
  const K = ICICLES, top = heightM / 2 + K.buryShare * widthM;
  return merge(K.list.map(([x, long, root, z], n) => {
    const L = long * widthM + K.buryShare * widthM, R = root * widthM, tip = R * K.tipShare, waves = K.ridges.perWidth * (L / widthM), shift = (n * 0.618034) % 1;
    const at = (u: number) => Math.max(tip, R * Math.pow(u, K.taper) * (1 + K.ridges.amount * Math.sin(TURN * (waves * u + shift))));
    const profile: [number, number, number][] = [[0, -L - tip, tip]];
    for (let k = 0; k <= K.rings; k++) { const u = k / K.rings; profile.push([at(u), -L + L * u, Math.max(at(u), tip)]); }
    profile.push([0, R * 0.5, R]);
    const one = lathe(profile, K.steps);
    for (let v = 0; v < one.positions.length; v += 3) { one.positions[v] += x * widthM; one.positions[v + 1] += top; one.positions[v + 2] += z * depthM; }
    return one;
  }));
}

/** The bolt: its outline given depth, the caps' edges leaning outward. Its middle is the origin. */
export function boltMesh(heightM: number): FamilyMesh {
  // LAB (D1511 item 4): a rounded edge. Each cap is a flat face (the outline drawn in by `rimShare` of the height, its normals straight out of the cap) inside a band that falls back to the
  // outline (`rimDrop` of the half depth) with the outline's outward lean, so the bolt is a thick solid with an edge that turns all round, not one pane whose whole face leans.
  const o = BOLT.outline, n = o.length, half = (heightM * BOLT.depthShare) / 2;
  const mesh: FamilyMesh = { positions: new Float32Array(n * 12), normals: new Float32Array(n * 12), indices: new Uint32Array(0), radius: new Float32Array(n * 4).fill((heightM * BOLT.narrowShare) / 2), along: new Float32Array(n * 4) };
  const inner: [number, number][] = [];
  for (let i = 0; i < n; i++) {
    const p = o[(i + n - 1) % n], q = o[(i + 1) % n], c = o[i];
    // The outline's outward direction at a corner: the mean of its two edges' outward normals.
    const e0 = [c[1] - p[1], p[0] - c[0]], e1 = [q[1] - c[1], c[0] - q[0]];
    const l0 = Math.hypot(e0[0], e0[1]) || 1, l1 = Math.hypot(e1[0], e1[1]) || 1;
    const sx = e0[0] / l0 + e1[0] / l1, sy = e0[1] / l0 + e1[1] / l1;
    const ol = Math.hypot(sx, sy) || 1, ox = (sx / ol) * BOLT.bevel, oy = (sy / ol) * BOLT.bevel;
    const nl = Math.hypot(ox, oy, 1);
    // The corner drawn in: along the mitre, so each edge of the inner outline stands `rimShare` inside its own (no further than `rimMitre` times that at a sharp tip).
    const mitre = Math.min(2 / (ol * ol), BOLT.rimMitre / ol) * BOLT.rimShare;
    inner.push([c[0] - sx * mitre, c[1] - sy * mitre]);
    for (const side of [0, 1]) {
      const v = (i + side * n) * 3, w = (i + (2 + side) * n) * 3, z = side === 0 ? 1 : -1;
      mesh.positions.set([c[0] * heightM, c[1] * heightM, z * half * (1 - BOLT.rimDrop)], v);
      mesh.normals.set([ox / nl, oy / nl, z / nl], v);
      mesh.positions.set([inner[i][0] * heightM, inner[i][1] * heightM, z * half], w);
      mesh.normals.set([0, 0, z], w);
      mesh.along[i + side * n] = 0.5 - c[1]; mesh.along[i + (2 + side) * n] = 0.5 - inner[i][1];
    }
  }
  const cap = ears(inner), I: number[] = [];
  for (let t = 0; t < cap.length; t += 3) { I.push(cap[t] + 2 * n, cap[t + 1] + 2 * n, cap[t + 2] + 2 * n); I.push(cap[t] + 3 * n, cap[t + 2] + 3 * n, cap[t + 1] + 3 * n); }
  for (let i = 0; i < n; i++) {
    const j = (i + 1) % n;
    I.push(i, j, i + 2 * n, j, j + 2 * n, i + 2 * n); // the front band, outline to the flat face
    I.push(i + n, i + 3 * n, j + n, j + n, i + 3 * n, j + 3 * n); // the back band
    I.push(i, i + n, j, j, i + n, j + n);
  }
  mesh.indices = new Uint32Array(I);
  return mesh;
}

/**
 * The small cloud: the large cloud's own lobe builder, at the large cloud's size, welded to shared vertices and scaled
 * to `widthM` about the middle of its outline. A shell for the glass; `radius` is each vertex's lobe radius.
 * `detail`: how fine the builder cuts it (the cells across a lobe); a caller may pass its own (the lead's word of Dec 6, 2026, 9:35 AM MT, 4: the hours list's small cloud by its builder), the default is the scale's (`CLOUD.detail`), as before.
 */
export function cloudMesh(widthM: number, scale: Scale, detail: number = CLOUD.detail[scale], form?: CloudForm, up = 0): FamilyMesh & { heightM: number; lobes: [number, number, number, number][] } {
  const built = cloudBuilt(detail, form), k = widthM / built.width;
  const mesh = { positions: built.mesh.positions.map((v, i) => v * k + (i % 3 === 1 ? up : 0)), normals: built.mesh.normals, indices: built.mesh.indices, radius: built.mesh.radius.map((v) => v * k), along: built.mesh.along }; // LAB (I17 sitting 59): `up`, metres: the mesh and its balls told this far over their own middle
  // The balls the cloud is made of, in the mesh's own space: what its white body is summed through (METHOD part 2, no march).
  return { ...mesh, heightM: built.height * k, lobes: built.lobes.map((L) => [L[0] * k, L[1] * k + up, L[2] * k, L[3] * k]) };
}

/** LAB (I17 sitting 9; the jar lab's `CloudForm`, D1777 A): a cloud of another form by the same builder: how roundly the lobes join (`smoothShare`; `CLOUD.smoothShare` where none is given). */
export type CloudForm = { smoothShare: number };
const builtClouds = new Map<number | string, { mesh: FamilyMesh; width: number; height: number; lobes: Lobe[] }>();
function cloudBuilt(detail: number, form?: CloudForm) {
  const tag = form ? `${detail}|${form.smoothShare}` : detail, kept = builtClouds.get(tag);
  if (kept) return kept;
  const lobes = CLOUD.lobes.map((L): Lobe => [L[0] * CLOUD.builtWidthM, L[1] * CLOUD.builtWidthM, L[2] * CLOUD.builtWidthM, L[3] * CLOUD.builtWidthM]);
  const { geometry } = buildCloudGeometry(lobes, (form ? form.smoothShare : CLOUD.smoothShare) * CLOUD.builtWidthM, detail);
  const p = geometry.getAttribute('position').array as Float32Array, nn = geometry.getAttribute('normal').array as Float32Array, rr = geometry.getAttribute('aRadius').array as Float32Array;
  // Weld: the builder gives each triangle its own corners; corners at one place become one vertex.
  const cell = CLOUD.weldM * 4, grid = new Map<string, number[]>();
  const P: number[] = [], N: number[] = [], R: number[] = [], I: number[] = [];
  for (let v = 0; v < rr.length; v++) {
    const x = p[v * 3], y = p[v * 3 + 1], z = p[v * 3 + 2];
    const cx = Math.floor(x / cell), cy = Math.floor(y / cell), cz = Math.floor(z / cell);
    let found = -1;
    for (let dx = -1; dx <= 1 && found < 0; dx++) for (let dy = -1; dy <= 1 && found < 0; dy++) for (let dz = -1; dz <= 1 && found < 0; dz++) {
      for (const w of grid.get(`${cx + dx},${cy + dy},${cz + dz}`) ?? []) if (Math.hypot(P[w * 3] - x, P[w * 3 + 1] - y, P[w * 3 + 2] - z) <= CLOUD.weldM) { found = w; break; }
    }
    if (found < 0) {
      found = R.length;
      P.push(x, y, z); N.push(nn[v * 3], nn[v * 3 + 1], nn[v * 3 + 2]); R.push(rr[v]);
      const key = `${cx},${cy},${cz}`;
      grid.set(key, [...(grid.get(key) ?? []), found]);
    }
    I.push(found);
  }
  geometry.dispose();
  let x0 = Infinity, x1 = -Infinity, y0 = Infinity, y1 = -Infinity, z0 = Infinity, z1 = -Infinity;
  for (let v = 0; v < R.length; v++) { x0 = Math.min(x0, P[v * 3]); x1 = Math.max(x1, P[v * 3]); y0 = Math.min(y0, P[v * 3 + 1]); y1 = Math.max(y1, P[v * 3 + 1]); z0 = Math.min(z0, P[v * 3 + 2]); z1 = Math.max(z1, P[v * 3 + 2]); }
  for (let v = 0; v < R.length; v++) { P[v * 3] -= (x0 + x1) / 2; P[v * 3 + 1] -= (y0 + y1) / 2; P[v * 3 + 2] -= (z0 + z1) / 2; }
  const made = { mesh: { positions: new Float32Array(P), normals: new Float32Array(N), indices: new Uint32Array(I), radius: new Float32Array(R), along: new Float32Array(R.length) }, width: x1 - x0, height: y1 - y0 , lobes: lobes.map((L): Lobe => [L[0] - (x0 + x1) / 2, L[1] - (y0 + y1) / 2, L[2] - (z0 + z1) / 2, L[3]]) };
  builtClouds.set(tag, made);
  return made;
}


/**
 * A round tube along a middle line in the icon's own plane (x right, y up), closed by a round end at each end: `path` the line's points, `radius` the tube's at each; `around` the points round it;
 * `depth` its share toward the eye (1: round). The make of the guest codes' bodies (the fog's bars, the wind's ribbons, the bow's bands, a flake's arms): a first form.
 */
export function tubeMesh(path: readonly (readonly [number, number])[], radius: readonly number[], around: number, depth = 1): FamilyMesh {
  const n = path.length, P: number[] = [], N: number[] = [], R: number[] = [], I: number[] = [];
  const dir = (k: number): [number, number] => { const a = path[Math.max(0, k - 1)], b = path[Math.min(n - 1, k + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return [(b[0] - a[0]) / l, (b[1] - a[1]) / l]; };
  // A ring about a point of the line: its own radius, and how far its normals lean along the line (a round end's).
  const rings: { at: readonly [number, number]; t: [number, number]; ring: number; lean: number; fit: number }[] = [];
  const cap = Math.SQRT1_2, t0 = dir(0), t1 = dir(n - 1), r0 = radius[0], r1 = radius[n - 1];
  rings.push({ at: [path[0][0] - t0[0] * r0 * cap, path[0][1] - t0[1] * r0 * cap], t: t0, ring: r0 * cap, lean: -cap, fit: r0 });
  for (let k = 0; k < n; k++) rings.push({ at: path[k], t: dir(k), ring: radius[k], lean: 0, fit: radius[k] });
  rings.push({ at: [path[n - 1][0] + t1[0] * r1 * cap, path[n - 1][1] + t1[1] * r1 * cap], t: t1, ring: r1 * cap, lean: cap, fit: r1 });
  for (const one of rings) for (let j = 0; j < around; j++) {
    const a = (TURN * j) / around, c = Math.cos(a), s = Math.sin(a), nx = -one.t[1], ny = one.t[0], flat = Math.sqrt(1 - one.lean * one.lean);
    P.push(one.at[0] + one.ring * c * nx, one.at[1] + one.ring * c * ny, one.ring * s * depth);
    N.push(flat * c * nx + one.lean * one.t[0], flat * c * ny + one.lean * one.t[1], flat * s); R.push(one.fit * Math.min(1, depth));
  }
  const first = P.length / 3; P.push(path[0][0] - t0[0] * r0, path[0][1] - t0[1] * r0, 0); N.push(-t0[0], -t0[1], 0); R.push(r0 * Math.min(1, depth));
  const last = first + 1; P.push(path[n - 1][0] + t1[0] * r1, path[n - 1][1] + t1[1] * r1, 0); N.push(t1[0], t1[1], 0); R.push(r1 * Math.min(1, depth));
  for (let k = 0; k + 1 < rings.length; k++) for (let j = 0; j < around; j++) { const j1 = (j + 1) % around, a = k * around + j, b = k * around + j1, c = (k + 1) * around + j, d = (k + 1) * around + j1; I.push(a, b, c, b, d, c); }
  for (let j = 0; j < around; j++) { const j1 = (j + 1) % around, e = (rings.length - 1) * around; I.push(first, j1, j, last, e + j, e + j1); }
  const mesh: FamilyMesh = { positions: new Float32Array(P), normals: new Float32Array(N), indices: new Uint32Array(I), radius: new Float32Array(R), along: new Float32Array(R.length) };
  // The faces turn counter-clockwise seen from outside, whichever way the line runs.
  if (volume(mesh) < 0) for (let t = 0; t < mesh.indices.length; t += 3) { const b = mesh.indices[t + 1]; mesh.indices[t + 1] = mesh.indices[t + 2]; mesh.indices[t + 2] = b; }
  return mesh;
}

/**
 * Round-ended rods lying across, one mesh, about the icon's middle: each [its middle across, its height, its length] in shares of the span; `thickShare` a rod's thickness. (I27's bars, I28's.)
 * The mesh names each rod as a piece (`pieced`), each where it lies in the icon, so the drawer may slide each one by a shift of its own in the one draw (settings: GUEST_MOVES.bars).
 */
export function barsMesh(spanM: number, bars: readonly (readonly [number, number, number])[], thickShare: number, around: number): FamilyMesh {
  const r = (spanM * thickShare) / 2;
  return pieced(bars.map(([x, y, long]) => tubeMesh([[(x - long / 2) * spanM + r, y * spanM], [(x + long / 2) * spanM - r, y * spanM]], [r, r], around)));
}

/** I27's three bars (`FOG.bars`). */
export function fogBarsMesh(spanM: number, scale: Scale): FamilyMesh {
  return barsMesh(spanM, FOG.bars, FOG.thickShare, FOG.around[scale]);
}

/**
 * A ribbon's middle line (`WIND`'s shape of row), in shares of the span about the icon's middle: the shallow bow from its tail, then the curl about a middle a radius over (or under) the line's
 * end, round `W.turns` turns, drawing in. The mesh is drawn on it (`ribbonsMesh`) and the light that runs along a ribbon stands on it (motion.ts, `ribbonRun`).
 */
export function ribbonLine(W: RibbonSet, n: number, lineSteps: number, curlSteps: number): [number, number][] {
  const { from, to, curl, sag } = W.ribbons[n], line: [number, number][] = [], up = Math.sign(curl), R = Math.abs(curl);
  for (let k = 0; k < lineSteps; k++) { const u = k / lineSteps; line.push([from[0] + (to[0] - from[0]) * u, from[1] + (to[1] - from[1]) * u + sag * Math.sin(Math.PI * u)]); }
  for (let k = 0; k <= curlSteps; k++) { const v = k / curlSteps, a = up * (-Math.PI / 2 + TURN * W.turns * v), rr = R * (1 - (1 - W.curlIn) * v); line.push([to[0] + Math.cos(a) * rr, to[1] + up * R + Math.sin(a) * rr]); }
  return line;
}

/** A set of ribbons (`WIND`'s shape of row): each a tube from a thin tail on the left along a shallow bow to a curl that winds in on itself, one mesh, about the icon's middle. */
export function ribbonsMesh(spanM: number, scale: Scale, W: RibbonSet): FamilyMesh {
  const lineSteps = W.lineSteps[scale], curlSteps = W.curlSteps[scale];
  return merge(W.ribbons.map((_, n) => {
    const path = ribbonLine(W, n, lineSteps, curlSteps).map(([x, y]): [number, number] => [x * spanM, y * spanM]), radius: number[] = [], thick = (spanM * W.thickShare * heft(scale)) / 2;
    for (let k = 0; k < lineSteps; k++) radius.push(thick * (W.tailShare + (1 - W.tailShare) * Math.min(1, k / lineSteps / W.swellBy)));
    for (let k = 0; k <= curlSteps; k++) radius.push(thick * (1 - (1 - W.endShare) * (k / curlSteps)));
    return tubeMesh(path, radius, W.around[scale], W.depth);
  }));
}

/** I25's ribbons (`WIND`). */
export function windMesh(spanM: number, scale: Scale): FamilyMesh {
  return ribbonsMesh(spanM, scale, WIND);
}

/** A mesh moved across and up in the icon's plane. */
export function movedMesh(mesh: FamilyMesh, x: number, y: number): FamilyMesh {
  const positions = new Float32Array(mesh.positions);
  for (let k = 0; k < positions.length; k += 3) { positions[k] += x; positions[k + 1] += y; }
  return { ...mesh, positions };
}

/**
 * I21's flakes (`BLIZZARD.flakes`): I20's flake at each place, [across, up, height] in shares of the span, one mesh about the icon's middle. The mesh names each flake as a piece (`pieced`),
 * each where the picture has it, so the drawer may carry each one along its ribbon by a place of its own in the one draw (settings: BLIZZARD.ride).
 */
export function blizzardFlakesMesh(spanM: number, scale: Scale): FamilyMesh {
  return pieced(BLIZZARD.flakes.map(([x, y, tall]) => movedMesh(flakeMesh(tall * spanM, scale), x * spanM, y * spanM)));
}

/** I24's icicles (`FREEZE.icicles`): each a rod hung point down from `FREEZE.top`, widest at its root, [across, length, root radius] in shares of the span; one mesh about the icon's middle. */
export function hungIciclesMesh(spanM: number, scale: Scale): FamilyMesh {
  const F = FREEZE, steps = F.steps[scale];
  return merge(F.icicles.map(([x, long, root]) => {
    const path: [number, number][] = [], radius: number[] = [];
    for (let k = 0; k <= steps; k++) { const u = k / steps; path.push([x * spanM, (F.top - long * u) * spanM]); radius.push(spanM * root * heft(scale) * Math.max(F.tipShare, Math.pow(1 - u, F.taper))); }
    return tubeMesh(path, radius, F.around[scale]);
  }));
}

/**
 * I33's funnel (`TORNADO`): a cone turned about the vertical, its mouth up at `top` and its point down, with one ridge winding round it from the point to the mouth (a coil), upright about the icon's
 * middle line (the drawer leans it about its mouth and turns it: settings, GUEST_MOVES.funnel). The cone is turned (`lathe`), then each corner is moved out by the ridge where the coil passes it; its normals are the mean of its faces.
 */
export function funnelMesh(spanM: number, scale: Scale): FamilyMesh {
  const T = TORNADO, n = T.rings[scale] * T.per[scale], tall = T.tall * spanM, R = T.mouth * spanM, foot = (T.top - T.tall) * spanM, profile: [number, number, number][] = [[0, foot, R * T.tip]];
  for (let k = 1; k <= n; k++) { const u = k / n, r = R * (T.tip + (1 - T.tip) * Math.pow(u, T.taper)); profile.push([r, foot + tall * u, r]); }
  profile.push([0, T.top * spanM + R * T.cap, R]);
  const mesh = lathe(profile, T.steps[scale]), P = mesh.positions;
  for (let v = 0; v < P.length; v += 3) {
    const u = Math.min(1, Math.max(0, (P[v + 1] - foot) / tall)), r = Math.hypot(P[v], P[v + 2]);
    // The ridge: highest where the coil's own line passes (the way up times the turns, less the way round), nothing a half pitch off it.
    const ridge = r > 0 ? Math.pow(0.5 + 0.5 * Math.cos(TURN * (u * T.turns[scale] - Math.atan2(P[v + 2], P[v]) / TURN)), T.sharp) : 0, out = 1 + T.step * ridge;
    P[v] *= out; P[v + 2] *= out;
  }
  return { ...mesh, normals: meanNormals(Array.from(P), Array.from(mesh.indices)) };
}

/** A small thermometer of an icon (`THERMO`): `bulbTubeMesh` in the icon's own shares, its foot at `footY`; `inner` the liquid, drawn in by the wall and standing to `level` of the tube. About the piece's own place. */
export function iconThermoMesh(spanM: number, scale: Scale, inner: boolean, level = 1): FamilyMesh {
  const T = THERMO, foot = T.foot * spanM, top = (T.foot + T.tall) * spanM, bulb = T.bulb * spanM, tube = T.tube * spanM, wall = T.wall[scale] * spanM;
  if (!inner) return bulbTubeMesh(foot, top, bulb, tube, T.steps[scale], T.rings[scale]);
  const L = iconThermoLiquid(spanM, scale, level);
  return bulbTubeMesh(L.foot, L.top, bulb - wall, tube - wall, T.steps[scale], T.rings[scale]);
}
/** Where an icon's liquid stands, about the piece's own place, m: its foot, its top at `level`, and the length of the tube the level is counted on. */
export function iconThermoLiquid(spanM: number, scale: Scale, level: number): { foot: number; top: number; tube: number } {
  const T = THERMO, foot = T.foot * spanM, top = (T.foot + T.tall) * spanM, bulb = T.bulb * spanM, wall = T.wall[scale] * spanM;
  const low = foot + wall + 2 * (bulb - wall), high = top - wall;
  return { foot: foot + wall, top: low + (high - low) * level, tube: high - low };
}

/** I34's and I35's body (`SPIRAL`): the eye's ring and two arms a half turn apart, each a tube along a spiral that swells and is drawn to a point; one mesh about the icon's middle. */
export function spiralMesh(spanM: number, scale: Scale, code: 'I34' | 'I35'): FamilyMesh {
  const S = SPIRAL, K = S[code], steps = S.steps[scale];
  const arm = (turnDeg: number): FamilyMesh => {
    const path: [number, number][] = [], radius: number[] = [];
    for (let k = 0; k <= steps; k++) {
      const u = k / steps, a = ((K.startDeg + turnDeg + K.sweepDeg * u) * Math.PI) / 180, r = (K.from + (K.to - K.from) * u) * spanM;
      path.push([Math.cos(a) * r, Math.sin(a) * r]);
      radius.push(spanM * K.thick * heft(scale) * (u < K.peak ? S.root + (1 - S.root) * Math.sin((Math.PI / 2) * (u / K.peak)) : Math.max(S.tip, Math.cos((Math.PI / 2) * ((u - K.peak) / (1 - K.peak))))));
    }
    return tubeMesh(path, radius, S.around[scale], S.depth);
  };
  return merge([ringMesh(K.eye * spanM, K.tube * spanM * heft(scale), S.eyeSteps[scale], S.eyeAround[scale]), arm(0), arm(180)]);
}

/** I36's folds of one tint (`CURTAIN.folds`, `tint` their third number): each an upright tube that sways once along its height; one mesh about the icon's middle. */
export function curtainMesh(spanM: number, scale: Scale, tint: number): FamilyMesh {
  const C = CURTAIN, steps = C.steps[scale];
  return merge(C.folds.flatMap(([x, half, which], n) => {
    if (which !== tint) return [];
    const path: [number, number][] = [];
    for (let k = 0; k <= steps; k++) { const u = k / steps; path.push([(x + C.wave * Math.sin(TURN * (u + n * C.phase))) * spanM, (C.foot + half + (C.top - C.foot - 2 * half) * u) * spanM]); }
    return [tubeMesh(path, path.map(() => half * spanM), C.around[scale], C.depth)];
  }));
}

/** I29's strands (`SMOKE.strands`): each a tube rising from its foot in a wave, pointed at its foot and at its top (the cut's form), [foot across, foot up, height, wave's reach, which way it first leans] in shares of the span; one mesh. */
export function strandsMesh(spanM: number, scale: Scale): FamilyMesh {
  const S = SMOKE, steps = S.steps[scale], waves = scale === 'small' ? S.small.waves : S.waves;
  return merge(S.strands.map(([x, y, tall, wave, lean]) => {
    const path: [number, number][] = [], radius: number[] = [], thick = (spanM * (scale === 'small' ? S.small.thickShare : S.thickShare)) / 2;
    for (let k = 0; k <= steps; k++) {
      const u = k / steps;
      path.push([(x + (scale === 'small' && S.small.oneLean ? 1 : lean) * wave * Math.sin(TURN * waves * u)) * spanM, (y + tall * u) * spanM]);
      radius.push(thick * Math.min(S.footShare + (1 - S.footShare) * Math.min(1, u / S.swellBy), S.endShare + (1 - S.endShare) * Math.min(1, (1 - u) / (1 - S.tipFrom))));
    }
    return tubeMesh(path, radius, S.around[scale], S.depth);
  }));
}

/** One band of I16's bow (`BOW`): an arc of a circle about the bow's own middle, a tube; `band` 0 the outermost. About the icon's middle. */
export function bowBandMesh(spanM: number, scale: Scale, band: number): FamilyMesh {
  const B = BOW, r = (spanM * B.bandShare) / 2, R = spanM * (B.radiusShare - band * B.bandShare * B.stepShare), steps = B.steps[scale], path: [number, number][] = [];
  for (let k = 0; k <= steps; k++) { const a = ((B.fromDeg + ((B.toDeg - B.fromDeg) * k) / steps) * Math.PI) / 180; path.push([B.at[0] * spanM + Math.cos(a) * R, B.at[1] * spanM + Math.sin(a) * R]); }
  return tubeMesh(path, path.map(() => r), B.around[scale], B.depth);
}

/** I20's flake (`FLAKE`): six arms from its middle, each with its pairs of twigs, all round tubes made shallow toward the eye, one mesh about its own middle. */
export function flakeMesh(heightM: number, scale: Scale, large = false): FamilyMesh {
  // `large` (I32's one flake, the icon's main body). At the medium scale the approved cut's form (settings: FLAKE.large): fat even arms and two pairs of twigs an arm. At the small scale as it was
  // (its twigs, its arms `heft` times as thick: the lead's term D543, it read as a thin star): the cut's form with its gloss stood there as a clutter of broken outlines (iPhone, one still, 1:24 PM MT, Dec 12, 2026).
  const F = FLAKE, G = large && scale === 'medium' ? F.large : null, L = heightM / 2, parts: FamilyMesh[] = [], around = (G ?? F).around[scale], by = large && !G ? heft(scale) : 1, twigs = G ? G.twigs : large ? F.twigs.medium : F.twigs[scale];
  const foot = G ? G.footShare : F.footShare * by, tip = G ? G.tipShare : F.tipShare, twig = G ? G.twigShare : F.twigShare * by, twigTip = G ? G.twigTip : F.tipShare * by, end = G ? G.tipShare : F.tipShare * by;
  for (let a = 0; a < F.arms; a++) {
    const t = Math.PI / 2 + (TURN * a) / F.arms, c = Math.cos(t), s = Math.sin(t);
    parts.push(tubeMesh([[0, 0], [c * L * (1 - tip), s * L * (1 - tip)]], [L * foot, L * end], around, F.depth));
    for (const [at, long] of twigs) for (const side of [-1, 1]) {
      const tb = t + (side * F.twigDeg * Math.PI) / 180, ox = c * L * at, oy = s * L * at;
      parts.push(tubeMesh([[ox, oy], [ox + Math.cos(tb) * L * long, oy + Math.sin(tb) * L * long]], [L * twig, L * twigTip], around, F.depth));
    }
  }
  return merge(parts);
}

/** Each edge of a closed mesh is shared by exactly two triangles, once each way. Returns the count of edges that are not. */
export function openEdges(mesh: FamilyMesh): number {
  const seen = new Map<string, number>();
  const I = mesh.indices;
  for (let t = 0; t < I.length; t += 3) for (let e = 0; e < 3; e++) {
    const a = I[t + e], b = I[t + ((e + 1) % 3)];
    seen.set(`${a}>${b}`, (seen.get(`${a}>${b}`) ?? 0) + 1);
  }
  let open = 0;
  for (const [key, count] of seen) { const [a, b] = key.split('>'); if (count !== 1 || seen.get(`${b}>${a}`) !== 1) open += 1; }
  return open;
}

/** The volume inside the mesh, cubic metres: positive when the faces turn counter-clockwise seen from outside. */
export function volume(mesh: FamilyMesh): number {
  const P = mesh.positions, I = mesh.indices;
  let sum = 0;
  for (let t = 0; t < I.length; t += 3) {
    const a = I[t] * 3, b = I[t + 1] * 3, c = I[t + 2] * 3;
    sum += P[a] * (P[b + 1] * P[c + 2] - P[b + 2] * P[c + 1]) - P[a + 1] * (P[b] * P[c + 2] - P[b + 2] * P[c]) + P[a + 2] * (P[b] * P[c + 1] - P[b + 1] * P[c]);
  }
  return sum / 6;
}
