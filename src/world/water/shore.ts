// The surf where the storm's slab ends at the country's coast (Storm under a hurricane, cut about Miami: the slab's
// right end is Florida's own east coast, and the sea beyond it met it as it meets a plate's cut: no wash, no line).
// A FIRST FORM: the land hands the coast's line as it lies on its piece (src/world/land/piece.ts, shoreLines) when a
// body stands; the sea keeps a few straight parts of it and draws, by its own text (./shaders.ts, uShore), a ragged
// band of foam at the slab's wall and a few thin lines that run in toward it and die away seaward.
// The sea side is taken as the side away from the slab's middle (true of a coast at the slab's end, not of a bay
// that turns back on itself). The box's cut sides carry none; a slab with no coast gives nothing and the sea is as it
// was to the bit. No clock: the lines' turn is a whole number of turns in the loop.
import { Vector4 } from 'three';
import { STAND, standSlab } from './stand';
import { STORM } from './storm';

export const SHORE = {
  /** The most straight parts kept of one body's coast. */
  most: 10,
  /** Two ends nearer than this are one point, m (the land traces the line square by square). */
  joinM: 0.0005,
  /** From the land's line out to the slab's wall, m: the line lies 4 texels of 0.006 m in from the coast, and the slab's outline is the coast (src/world/land/settings.ts, STORM_SLAB.shore.insetTexels and texelM; src/world/land/piece.ts). */
  wallM: 0.024,
  /** The wash: foam whole from the wall out to here, m, and the most its ragged edge adds, m. */
  washM: 0.025, raggedM: 0.04,
  /** The wash is foam, not a band of one tone: a web with round holes over its whole width, read from the noise's cells (its G). patch: the cells' tile as a share of the patch; thin: the foam's share where the web is thin, whole only thickBy further up the noise (one tone was paint); turns: the whole turns a loop the web churns by in place (whole, so the loop closes: the noise tiles); under reduced motion it stands still; wall: how much the wall favours web over holes; edge: the two levels the web is cut between. */
  lace: { patch: 1, wall: 0.22, edge: [0.5, 0.58], turns: 1, thin: 0.8, thickBy: 0.16 },
  /** The lines that run in: their gap, m; the share of a gap a line's foam trails over; their share of the wash's white; where they are whole no more and where they end, m from the wall. */
  gapM: 0.035, trail: 0.4, lineShare: 0.7, reachM: [0.05, 0.14] as readonly [number, number],
  /** One line reaches the place of the next in this many shown seconds. */
  beatS: 1.8,
  /** The noise's patch over the surf, m. */
  patchM: 0.06,
  /** The surf's share on a sea that is no storm's. */
  calm: 0.45,
  /** The surf dies away over this length toward an end of the coast's line, m (with none, the foam stood round the line's last point as a cap, in front of the slab's near edge on iPhone); the ends kept of one body. */
  endM: 0.1, ends: 4,
  /** Under reduced motion the lines that run in keep this share (kit/spec/MOTION.md 2.2: half); the wash stays. */
  reduced: 0.5,
} as const;

type V3 = readonly [number, number, number];
interface Stood { part: string; at: { position: V3; rotation?: V3 }; box?: V3; values?: Readonly<Record<string, unknown>>; arrival?: { opacity: number; glass: number } }

/** The land's short parts (four numbers each: from x, z to x, z) joined end to end into runs of points. */
export function shoreRuns(lines: readonly number[], joinM: number = SHORE.joinM): number[][] {
  const left: [number, number, number, number][] = [];
  for (let i = 0; i + 3 < lines.length; i += 4) left.push([lines[i]!, lines[i + 1]!, lines[i + 2]!, lines[i + 3]!]);
  const near = (ax: number, az: number, bx: number, bz: number): boolean => Math.hypot(ax - bx, az - bz) <= joinM;
  const runs: number[][] = [];
  while (left.length) {
    const first = left.pop()!, run = [first[0], first[1], first[2], first[3]];
    for (let grew = true; grew; ) {
      grew = false;
      for (let i = left.length - 1; i >= 0; i--) {
        const s = left[i]!, ex = run[run.length - 2]!, ez = run[run.length - 1]!, bx = run[0]!, bz = run[1]!;
        if (near(ex, ez, s[0], s[1])) run.push(s[2], s[3]);
        else if (near(ex, ez, s[2], s[3])) run.push(s[0], s[1]);
        else if (near(bx, bz, s[2], s[3])) run.unshift(s[0], s[1]);
        else if (near(bx, bz, s[0], s[1])) run.unshift(s[2], s[3]);
        else continue;
        left.splice(i, 1); grew = true;
      }
    }
    runs.push(run);
  }
  return runs;
}

/** A run with the points left out that lie nearer than `by` to the straight part that passes them. */
function straighter(run: readonly number[], by: number): number[] {
  const n = run.length / 2, keep = new Array<boolean>(n).fill(false);
  keep[0] = keep[n - 1] = true;
  const split = (a: number, b: number): void => {
    let far = 0, at = -1;
    const ax = run[a * 2]!, az = run[a * 2 + 1]!, dx = run[b * 2]! - ax, dz = run[b * 2 + 1]! - az, l2 = dx * dx + dz * dz;
    for (let i = a + 1; i < b; i++) {
      const px = run[i * 2]! - ax, pz = run[i * 2 + 1]! - az, k = l2 > 0 ? Math.min(1, Math.max(0, (px * dx + pz * dz) / l2)) : 0;
      const off = Math.hypot(px - k * dx, pz - k * dz);
      if (off > far) { far = off; at = i; }
    }
    if (at > 0 && far > by) { keep[at] = true; split(a, at); split(at, b); }
  };
  split(0, n - 1);
  const out: number[] = [];
  for (let i = 0; i < n; i++) if (keep[i]) out.push(run[i * 2]!, run[i * 2 + 1]!);
  return out;
}

/** The coast's runs made straighter step by step until they hold no more than `most` straight parts; the shortest runs are let go if they are still too many. */
function shoreThin(lines: readonly number[], most: number): number[][] {
  let runs = shoreRuns(lines);
  const long = (run: readonly number[]): number => { let sum = 0; for (let i = 2; i + 1 < run.length; i += 2) sum += Math.hypot(run[i]! - run[i - 2]!, run[i + 1]! - run[i - 1]!); return sum; };
  runs.sort((a, b) => long(b) - long(a));
  if (runs.length > most) runs = runs.slice(0, most);
  const count = (all: readonly number[][]): number => all.reduce((sum, run) => sum + run.length / 2 - 1, 0);
  let thin = runs;
  for (let by = 0.002; count(thin) > most && by < 100; by *= 1.5) thin = runs.map((run) => straighter(run, by));
  return thin;
}

/** The coast in no more than `most` straight parts (four numbers each), on the piece's own metres. */
export function shoreParts(lines: readonly number[], most: number = SHORE.most): number[] {
  const parts: number[] = [];
  for (const run of shoreThin(lines, most)) for (let i = 2; i + 1 < run.length && parts.length < most * 4; i += 2) parts.push(run[i - 2]!, run[i - 1]!, run[i]!, run[i + 1]!);
  return parts;
}

/** The ends of the coast's runs (x, z each), the longest runs' first, no more than `ends` of them; a run that closes on itself has none. */
export function shoreEnds(lines: readonly number[], most: number = SHORE.most, ends: number = SHORE.ends): number[] {
  const out: number[] = [];
  for (const run of shoreThin(lines, most)) {
    const n = run.length;
    if (Math.hypot(run[0]! - run[n - 2]!, run[1]! - run[n - 1]!) <= SHORE.joinM) continue;
    if (out.length + 4 <= ends * 2) out.push(run[0]!, run[1]!, run[n - 2]!, run[n - 1]!);
  }
  return out;
}

/** A body's coast as the sea keeps it: its parts on the piece's own metres and the turn the piece was cut at, degrees. */
/** Where an end that is not there is put, m: far from any sea drawn. */
const SHORE_FAR = 1e6;
interface Kept { parts: number[]; ends: number[]; turnDeg: number }
let standing: Kept | null = null, leaving: Kept | null = null, come = 1;

/**
 * The land's word that a body stands (src/world/land/storm.ts, stand): its coast's line and the turn of its box. With
 * `keep` the body before it stays and sinks as this one comes (the land's own rule), and its surf goes as it goes.
 */
export function shoreStands(lines: readonly number[], turnDeg: number, keep = false): void {
  leaving = keep ? standing : null;
  standing = { parts: shoreParts(lines), ends: shoreEnds(lines), turnDeg };
  come = keep ? 0 : 1;
}

/** The land's word of how far the standing body has come, 0 to 1 (its own share of the frame): whole, the one that left is let go. */
export function shoreComes(share: number): void {
  come = Math.min(1, Math.max(0, share));
  if (come >= 1) leaving = null;
}

/** For the tests: nothing stands. */
export function shoreNone(): void { standing = null; leaving = null; come = 1; }

/** How many whole turns the lines make in one loop of loopSec shown seconds, never none. */
export const shoreTurns = (loopSec: number): number => Math.max(1, Math.round(loopSec / SHORE.beatS));

/**
 * The surf of this frame: the parts on the stage's metres (`most` of the standing body's, then `most` of the leaving
 * one's; unused ones all 0), the slab's middle (x, z), its size under a carry, the lines' turn (0 to 1), and the two
 * bodies' shares. Placed as the land places the body: turned by the slab's turn less the piece's, set at the slab's
 * middle, grown and moved by the stage's carry. The third number of `by` is the running lines' share: whole, or
 * SHORE.reduced under reduced motion. churn: how far the wash's web has turned in place (SHORE.lace.turns whole turns
 * a loop; 0 and still under reduced motion).
 */
export function shoreNow(objects: readonly Stood[], loop: number, loopSec: number, reducedMotion = false): { parts: number[]; ends: number[]; at: [number, number, number, number]; by: [number, number, number]; churn: number } {
  const parts = new Array<number>(SHORE.most * 8).fill(0), ends = new Array<number>(SHORE.ends * 4).fill(SHORE_FAR);
  const o = objects.find((one) => one.part === STAND.slabPart), here = standSlab(objects);
  if (!o || !standing || !(here > 0)) return { parts, ends, at: [0, 0, 1, 0], by: [0, 0, 0], churn: 0 };
  const [grow, x, z, fromX, fromZ] = STAND.slabCarry.map((key) => { const n = o.values?.[key]; return typeof n === 'number' && Number.isFinite(n) ? n : null; });
  const carried = grow !== null && grow! > 0 && x !== null && z !== null && fromX !== null && fromZ !== null;
  const g = carried ? grow! : 1, shift = carried ? [x! - g * fromX!, z! - g * fromZ!] : [0, 0];
  const cx = o.at.position[0], cz = o.at.position[2];
  const lay = (kept: Kept | null, from: number): boolean => {
    if (!kept || !kept.parts.length) return false;
    const turn = (((o.at.rotation?.[1] ?? 0) - kept.turnDeg) * Math.PI) / 180, c = Math.cos(turn), s = Math.sin(turn);
    const put = (of: readonly number[], into: number[], at: number): void => {
      for (let i = 0; i + 1 < of.length; i += 2) {
        const px = of[i]!, pz = of[i + 1]!;
        into[at + i] = g * (c * px + s * pz + cx) + shift[0]!;
        into[at + i + 1] = g * (-s * px + c * pz + cz) + shift[1]!;
      }
    };
    put(kept.parts, parts, from); put(kept.ends, ends, (from / (SHORE.most * 4)) * SHORE.ends * 2);
    return true;
  };
  const one = lay(standing, 0), two = lay(leaving, SHORE.most * 4);
  const turn = shoreTurns(loopSec) * loop;
  return { parts, ends, at: [g * cx + shift[0]!, g * cz + shift[1]!, g, turn - Math.floor(turn)], by: [one ? here * come : 0, two ? here * (1 - come) : 0, !one && !two ? 0 : reducedMotion ? SHORE.reduced : 1], churn: reducedMotion ? 0 : SHORE.lace.turns * loop };
}

/** The sea's holder of the surf (uShore, uShoreAt, uShoreBy) and its writer, called once a frame. */
export function seaShore(): { parts: Vector4[]; ends: Vector4[]; at: Vector4; by: Vector4; set(objects: readonly Stood[], loop: number, loopSec: number, reducedMotion?: boolean): void } {
  const parts = Array.from({ length: SHORE.most * 2 }, () => new Vector4()), ends = Array.from({ length: SHORE.ends }, () => new Vector4(SHORE_FAR, SHORE_FAR, SHORE_FAR, SHORE_FAR)), at = new Vector4(0, 0, 1, 0), by = new Vector4();
  return { parts, ends, at, by, set(objects, loop, loopSec, reducedMotion = false) { const now = shoreNow(objects, loop, loopSec, reducedMotion); parts.forEach((v, i) => v.fromArray(now.parts, i * 4)); ends.forEach((v, i) => v.fromArray(now.ends, i * 4)); at.fromArray(now.at); by.set(now.by[0], now.by[1], now.by[2], now.churn); } };
}

const f = (v: number) => v.toFixed(4);

/** The sea's uniforms of the surf. */
export const SHORE_UNIFORMS_GLSL = /* glsl */ `
uniform vec4 uShore[${SHORE.most * 2}]; // the coast's straight parts on the water (./shore.ts): from (x, z) to (x, z), m; the standing body's, then the leaving one's
uniform vec4 uShoreEnds[${SHORE.ends}]; // the ends of the coast's line, two points each (x, z, x, z): the standing body's, then the leaving one's; far away where there is none
uniform vec4 uShoreAt;     // the slab's middle (x, z), its size under a carry, the lines' turn
uniform vec4 uShoreBy;     // the share of the standing body's surf and of the leaving one's (both 0 with no coast on the slab), the running lines' share, and how far the wash's web has turned in place
`;

/** The sea's text for the surf, laid over the colour col at the place p: nothing read with no coast on the slab. */
export const SHORE_GLSL = /* glsl */ `
    if(uShoreBy.x + uShoreBy.y > 0.0){
      float shoreFoam = 0.0;
      vec2 shoreP = (p.xz - uShoreAt.xy) / uShoreAt.z;
      float shoreRag = textureLod(uNoise, vec3(shoreP / ${f(SHORE.patchM)}, 0.37), 0.0).r;
      float shoreGaps = textureLod(uNoise, vec3(shoreP / ${f(SHORE.patchM * 2.5)}, 0.71), 0.0).r;
      float shoreFine = 1.0 - textureLod(uNoise, vec3(shoreP / ${f(SHORE.patchM * SHORE.lace.patch)}, 0.13 + uShoreBy.w), 0.0).g;
            for(int body = 0; body < 2; body++){
        float shoreBy = body == 0 ? uShoreBy.x : uShoreBy.y;
        if(shoreBy > 0.0){
          float sd = 1e3; vec2 sq = uShoreAt.xy;
          for(int i = 0; i < ${SHORE.most}; i++){
            vec4 part = uShore[body * ${SHORE.most} + i]; vec2 ab = part.zw - part.xy; float l2 = dot(ab, ab);
            if(l2 > 1e-10){ vec2 q = part.xy + ab * clamp(dot(p.xz - part.xy, ab) / l2, 0.0, 1.0); float dd = distance(p.xz, q); if(dd < sd){ sd = dd; sq = q; } }
          }
          float off = sd / uShoreAt.z - ${f(SHORE.wallM)}; // metres out from the slab's wall, at the slab's own size
          float seaSide = step(0.0, dot(p.xz - sq, sq - uShoreAt.xy));
          float endAt = 1e3; // how far along the coast the place lies from an end of its line
          for(int e = 0; e < ${SHORE.ends / 2}; e++){ vec4 two = uShoreEnds[body * ${SHORE.ends / 2} + e]; endAt = min(endAt, min(distance(sq, two.xy), distance(sq, two.zw))); }
          seaSide *= smoothstep(0.0, ${f(SHORE.endM)}, endAt / uShoreAt.z);
          float wash = 1.0 - smoothstep(${f(SHORE.washM)}, ${f(SHORE.washM)} + ${f(SHORE.raggedM)} * shoreRag, off);
          wash *= smoothstep(${f(SHORE.lace.edge[0])}, ${f(SHORE.lace.edge[1])}, shoreFine + ${f(SHORE.lace.wall)} * (1.0 - clamp(off / ${f(SHORE.washM + SHORE.raggedM)}, 0.0, 1.0)));
          wash *= mix(${f(SHORE.lace.thin)}, 1.0, smoothstep(${f(SHORE.lace.edge[1])}, ${f(SHORE.lace.edge[1] + SHORE.lace.thickBy)}, shoreFine + ${f(SHORE.lace.wall)} * (1.0 - clamp(off / ${f(SHORE.washM + SHORE.raggedM)}, 0.0, 1.0))));
          float along = fract(off / ${f(SHORE.gapM)} + uShoreAt.w + 0.5 * shoreRag);
          float line = smoothstep(0.0, 0.06, along) * (1.0 - smoothstep(0.06, ${f(SHORE.trail)}, along)) * smoothstep(0.35, 0.6, shoreGaps);
          line *= 1.0 - smoothstep(${f(SHORE.reachM[0])}, ${f(SHORE.reachM[1])}, off);
          shoreFoam = max(shoreFoam, shoreBy * seaSide * max(wash, ${f(SHORE.lineShare)} * uShoreBy.z * line));
        }
      }
      shoreFoam *= mix(${f(SHORE.calm)}, 1.0, uStorm);
      if(shoreFoam > 0.0){
        Light Ls = light(p, n);
        vec3 shoreLit = vec3(${f(STORM.foam.white[0])}, ${f(STORM.foam.white[1])}, ${f(STORM.foam.white[2])})
          * (skySoft(safeNormalize(vec3(d.x, ${f(STORM.foam.lowSky)}, d.z))) * ${f(STORM.foam.lift)} + Ls.sun * (${f(STORM.foam.sun)} * max(dot(n, Ls.sunDir), 0.0)));
        col = mix(col, shoreLit, min(shoreFoam, 1.0) * (1.0 - under));
      }
    }
`;
