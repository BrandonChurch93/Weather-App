// THE MAP'S GLASS CLOUDS (kit/spec/MOTION.md 8.2; approved 09): the drawers of the parts `map-clouds` (Denver's rain
// cloud) and `storm-cells` (one over each warned storm). The body is the world's own glass cloud BY IMPORT: the glass's
// lobes (`CLOUD_LOBES`), its fit and its builder (src/world/glass/shape.ts), dressed by the glass (`dressGlass`). Nothing
// of the glass is copied and no text of its own is drawn here.
// WHAT IS THE STAGE'S: where a body hangs, how large its box is and when it is there (`WorldObject.at`, `box`, `arrival`).
// A body is as wide as its box and stands on its box's foot; its depth is the lobes' own. WHAT IS THE LAND'S: a kind's
// height (the lobes' own, or the box's), the joins between its lobes, the lean back to the view, the dress (settings.ts,
// MAP_CLOUDS), the cell's darker vapour and the violet light it holds.
// The bolt in the cell is the world's own channel BY IMPORT (`createBolt`, src/world/light/bolt.ts). NOT HERE: the rain
// under a cloud (the rain's).
import { Euler, Matrix4, Vector2, Vector3, Vector4, type Camera } from 'three';
import { dressGlass, GLASS_OVER_PASS, type GlassDress, type GlassDressOptions, type GlassMesh } from '../glass/dress';
import { CLOUD_LOBES, GLASS } from '../glass/settings';
import { buildCloudGeometry, fitLobes, stretchLobes, type Lobe } from '../glass/shape';
import type { WorldObject } from '../../core/frame';
import type { PartDrawer, PartFactory, PassName } from '../index';
import type { NightGlow } from './night';
import { MAP_CLOUDS } from './settings';
import { boltShare, createBolt } from '../light/bolt';
import { LIGHTNING, strokesOf } from '../light/lightning';
import { lightningTimetable } from '../../motion/clock';
import { BEATS_PER_BAR } from '../../core/settings';
import { burstHour } from './burst';
import { carriedBy, carryInto } from './cross';
import { drawnSize, warmScene } from './door';

const RAD = Math.PI / 180, RIM_FROM = MAP_CLOUDS.arrival.rimFrom, VAPOUR = MAP_CLOUDS.arrival.vapour;

/**
 * The passes a cloud is drawn in: its back faces, then the body in the pass after the scene and its panels, where the
 * picture behind the glass holds the land (in `glass` it holds the sea alone: the land is glass too, drawn in that pass,
 * and a clear cloud over it showed the dark sea under the land). No image in the sea: a cloud stands over the land.
 */
const passesOfACloud = (): readonly [PassName, PassName] => ['glass-back', GLASS_OVER_PASS as PassName];

export type MapCloudKind = 'cloud' | 'cell';

/**
 * A body of one kind for a box `widthM` wide and `heightM` high, about the middle of its own outline, and the lobes it is
 * made of there. Its lobes are its kind's own (`MAP_CLOUDS[kind].lobes`) or, with none, the glass's cloud's. It is as wide as its box. Its height is its kind's (`MAP_CLOUDS[kind].height`): the lobes' own (the
 * glass's cloud as it is heaped), a share of its width (the lobes drawn together to it), or the box's. The joins between
 * its lobes are its kind's.
 */
export function mapCloudMesh(kind: MapCloudKind, widthM: number, heightM: number, detail: number): GlassMesh & { radius: Float32Array; lobes: Lobe[]; triangles: number; sizeM: readonly [number, number, number] } {
  const look = MAP_CLOUDS[kind], fitted = fitLobes((look.lobes ?? CLOUD_LOBES).map((L): Lobe => [L[0]!, L[1]!, L[2]!, L[3]!]), GLASS.smoothK, widthM, 0);
  const lobes = look.height === 'own' ? fitted : stretchLobes(fitted, look.height === 'box' ? heightM : look.height * widthM);
  // A long low body is built in groups along its width (`groups`; none: one): the glass's builder reads a body outward from its
  // middle, so a ball that stands behind another as the middle sees it is joined to it by a curtain of long faces (the
  // pale wedge at the cell's right end). Each group is round enough to be read whole; a ball near a border is in both.
  const groups = 'groups' in look ? look.groups : null, parts: { p: Float32Array; n: Float32Array; r: Float32Array }[] = [];
  const least = Math.min(...lobes.map((L) => L[0])), span = Math.max(...lobes.map((L) => L[0])) - least;
  for (let g = 0; g < (groups?.count ?? 1); g++) {
    const of = groups ? lobes.filter((L) => { const x = (L[0] - least) / span * groups.count; return x >= g - groups.lap && x <= g + 1 + groups.lap; }) : lobes;
    const { geometry } = buildCloudGeometry(of, look.seamShare * widthM, detail);
    parts.push({ p: geometry.getAttribute('position').array as Float32Array, n: geometry.getAttribute('normal').array as Float32Array, r: geometry.getAttribute('aRadius').array as Float32Array });
    geometry.dispose();
  }
  const join = (key: 'p' | 'n' | 'r'): Float32Array => { const all = new Float32Array(parts.reduce((sum, part) => sum + part[key].length, 0)); let at = 0; for (const part of parts) { all.set(part[key], at); at += part[key].length; } return all; };
  const positions = join('p'), normals = join('n'), radius = join('r');
  const low = [Infinity, Infinity, Infinity], high = [-Infinity, -Infinity, -Infinity];
  for (let i = 0; i < positions.length; i++) { low[i % 3] = Math.min(low[i % 3]!, positions[i]!); high[i % 3] = Math.max(high[i % 3]!, positions[i]!); }
  const middle = [(low[0]! + high[0]!) / 2, (low[1]! + high[1]!) / 2, (low[2]! + high[2]!) / 2];
  for (let i = 0; i < positions.length; i++) positions[i] = positions[i]! - middle[i % 3]!;
  // The builder gives every triangle its own three corners, in order.
  const count = positions.length / 3, indices = new Uint32Array(count);
  for (let i = 0; i < count; i++) indices[i] = i;
  return { positions, normals, radius, indices, triangles: count / 3, lobes: lobes.map((L): Lobe => [L[0] - middle[0]!, L[1] - middle[1]!, L[2] - middle[2]!, L[3]]), sizeM: [high[0]! - low[0]!, high[1]! - low[1]!, high[2]! - low[2]!] };
}

/** The dress of a cloud `widthM` wide made of `lobes` (the land's numbers, settings.ts). */
export function mapCloudDress(kind: MapCloudKind, widthM: number, lobes: readonly Lobe[]): GlassDressOptions {
  const look = MAP_CLOUDS[kind], M = look.milk, T = look.tube;
  const masses = lobes.map((L) => [L[0] * M.drawIn, L[1] * M.drawIn, L[2] * M.drawIn, M.softShare * Math.max(L[3], widthM * M.leastShare)] as const);
  const widest = masses.reduce((most, mass) => Math.max(most, mass[3]), 0);
  return {
    body: 'solid', glowBed: 'near', grade: MAP_CLOUDS.grade, floorM: MAP_CLOUDS.floorM, reachM: MAP_CLOUDS.reachM, edgeCoverPx: MAP_CLOUDS.edgeCoverPx,
    arrival: { cover: MAP_CLOUDS.arrival.cover, fill: MAP_CLOUDS.arrival.fill, sun: MAP_CLOUDS.arrival.sun, spread: MAP_CLOUDS.arrival.spread, radiusM: widthM * VAPOUR.radiusShare, grain: [(2 * Math.PI * VAPOUR.lumps) / widthM, VAPOUR.eat, VAPOUR.dim, VAPOUR.soft] },
    rim: look.rim * MAP_CLOUDS.arrival.rimFrom, rimThin: look.rimThin, blur: look.blur, glint: { ...look.glint },
    tube: { inShare: T.inShare, amount: T.amount, wideShare: T.wideShare, bandShare: T.bandShare, widthM: widthM * T.widthShare, footShare: T.footShare, sideLean: T.sideLean, lobes: { centreTimes: 1 / M.drawIn, radiusTimes: 1 / M.softShare, joinM: widthM * T.joinShare } },
    milk: { lobes: masses, sigmaPerM: M.depthAcross / (Math.sqrt(Math.PI) * widest), tileM: widthM * M.tileShare, noise: M.noise, bright: M.bright, cover: M.cover, sun: M.sun, fill: M.fill, thinBright: M.thinBright, rimSoft: M.rimSoft, billow: M.billow, shade: M.shade, ...('facet' in M ? { facet: M.facet, tint: M.tint, heart: [M.heart[0], M.heart[1], M.heart[2], M.heart[3] * widthM], unlit: M.unlit, litPerM: M.litAcross / widthM } : {}) },
    ...(kind === 'cell' ? { inner: { own: MAP_CLOUDS.cell.inner.colour }, sheen: MAP_CLOUDS.cell.sheen, rimFacing: MAP_CLOUDS.cell.rimFacing } : {}),
  };
}

/**
 * HOW FAR A BODY HAS COME, by what the stage says of its arrival (the lead's order of Dec 7, 2026, 12:08 AM MT: the rim
 * and the glow rise over the arrival's share and fall over the leaving's, never in one frame; a forming cloud is never a
 * flat grey shape). What STANDS of it, 0 to 1: the mean of the stage's vapour and glass (vapour, then glass: MOTION
 * 2.4). How far it has COME: the lesser of that and the share of its way (a leaving one's left).
 * `body`: how much of the body stands, evenly over its window: vapour in lumps over the first half of it, the clear glass
 * over the second (the draw below; fault 376: a leaving cloud thins to vapour and the vapour thins away, never one frame);
 * a body the stage carries whole with a share (the sculpture handed over to the Map's cloud: vapour 1, glass 1) is whole
 * on every frame.
 * `lines`: the share of its bright lines, never over the body's (they never run ahead of the body they lie on). `glow`: of the light it throws on the land and of the light it holds. Both by
 * how far it has come, so the carried one's go by its share alone. Each over its own window (settings.ts,
 * MAP_CLOUDS.arrival). No arrival: whole.
 */
export interface CloudCome { body: number; lines: number; glow: number; opacity: number }
const WHOLE: CloudCome = { body: 1, lines: 1, glow: 1, opacity: 1 };
const unit = (x: number): number => Math.min(1, Math.max(0, x));
const over = (window: readonly [number, number], of: number): number => { const x = unit((of - window[0]) / (window[1] - window[0])); return x * x * (3 - 2 * x); };
export function cloudCome(arrival: WorldObject['arrival']): CloudCome {
  if (!arrival) return WHOLE;
  const A = MAP_CLOUDS.arrival, way = arrival.way === 'form' ? arrival.share : arrival.way === 'unform' ? 1 - arrival.share : 1;
  const stands = (unit(arrival.vapour) + unit(arrival.glass)) / 2, come = Math.min(stands, unit(way));
  const body = unit((stands - A.body[0]) / (A.body[1] - A.body[0]));
  return { body, lines: Math.min(body, over(A.lines, come)), glow: over(A.glow, come), opacity: unit(arrival.opacity) };
}

/**
 * HOW FAR A CLOUD'S VAPOUR HAS COME TO ITS OWN LIGHT, 0 to 1 (the lead's ruling of Dec 7, 2026, 1:20 AM MT: a hand-over is
 * a move, not a rest). 0, on the frame the part changes: the vapour at the level and tone of the sculpture it is handed
 * from (`milkFrom`); 1, at rest: the kind's own (`milk`, approved 09's). Between, by the share of its way alone (a
 * leaving one's left), eased at both ends so nothing steps (`MAP_CLOUDS.arrival.light`). No arrival: 1.
 */
export function cloudLight(arrival: WorldObject['arrival']): number {
  if (!arrival) return 1;
  return over(MAP_CLOUDS.arrival.light, unit(arrival.way === 'form' ? arrival.share : arrival.way === 'unform' ? 1 - arrival.share : 1));
}

/**
 * HOW FAR A HANDED CLOUD HAS COME TO ITS OWN STAND, 0 to 1 (the lead's ruling of Dec 7, 2026, 5:13 AM MT, way A: the
 * outline does not step on the frame the part changes). 0, on that frame: upright in the stage's box and as high as it,
 * as the sculpture it is handed from stands. 1, at rest: leant back about its foot at its own height. Between, a rigid
 * turn by the share of its way (`MAP_CLOUDS.arrival.stand`). Only a body the stage carries whole (vapour 1, glass 1)
 * is handed: a forming one, a leaving one and one with no arrival stand as at rest.
 */
export function cloudStand(arrival: WorldObject['arrival']): number {
  if (!arrival || arrival.vapour < 1 || arrival.glass < 1) return 1;
  return over(MAP_CLOUDS.arrival.stand, unit(arrival.way === 'form' ? arrival.share : arrival.way === 'unform' ? 1 - arrival.share : 1));
}

const clip = new Vector4(), seen = new Matrix4();

/**
 * Whether what the stage's points `at` (x, y and z of each) span lies wholly off the camera's frame: every one of them
 * beyond the same side of it, or behind the eye. The frame is taken `over` times as wide and as high as it is, so a
 * line or a soft edge that stands a little outside a body's box is never cut at the frame's side.
 */
export function offFrame(camera: Camera | undefined, at: ArrayLike<number>, over: number = MAP_CLOUDS.offFrameOver): boolean {
  if (!camera?.projectionMatrix) return false;
  seen.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse);
  let sides = 31;
  for (let i = 0; i < at.length && sides; i += 3) {
    clip.set(at[i]!, at[i + 1]!, at[i + 2]!, 1).applyMatrix4(seen);
    const reach = clip.w * over;
    sides &= (clip.x < -reach ? 1 : 0) | (clip.x > reach ? 2 : 0) | (clip.y < -reach ? 4 : 0) | (clip.y > reach ? 8 : 0) | (clip.w <= 0 ? 16 : 0);
  }
  return sides !== 0;
}

/** The drawer of the Map's clouds of one kind: each object of the part is one body, kept by its size. */
export function mapCloudPart(kind: MapCloudKind): PartFactory {
  return (context): PartDrawer => {
    const kept = new Map<string, { dress: GlassDress; triangles: number; widthM: number; tallM: number; halfM: readonly [number, number, number]; light: number; whole: ReturnType<typeof mapCloudMesh> | null; frame: number }>();
    const rest = MAP_CLOUDS[kind].milk, from = MAP_CLOUDS[kind].milkFrom, mix = (a: number, b: number, t: number): number => a + (b - a) * t;
    const model = new Matrix4(), euler = new Euler(), lean = new Matrix4().makeRotationX(-MAP_CLOUDS[kind].leanDeg * RAD), move = new Matrix4(), turned = new Matrix4();
    const passes = passesOfACloud(), corners = new Float32Array(24);
    // THE CELL'S BOLT: the world's own channel (src/world/light/bolt.ts) from the cell's belly to the land under it.
    const bolt = kind === 'cell' && MAP_CLOUDS.cell.bolt ? createBolt() : null, at = new Vector3(), size = new Vector2();
    let draws = 0, triangles = 0, bodies = 0, boltMade = false;
    /** The cell's strike: from `top` in the body to the land under the cell's place (`MAP_CLOUDS.cell.bolt`), by the size of what is drawn into. */
    const strike = (cell: WorldObject, widthM: number, top: [number, number, number], share: number): void => {
      const B = MAP_CLOUDS.cell.bolt!;
      drawnSize(context.renderer, size);
      bolt!.set({ seed: context.seed, startBars: B.shape, top, foot: [cell.at.position[0] + B.foot[0] * widthM, cell.at.position[1] - B.underM, cell.at.position[2] + B.foot[1] * widthM], share, grown: B.grown, exposure: 1, widthPx: size.x, heightPx: size.y, wide: B.wide });
    };
    // ONE BUILD A KIND OF BODY, NOT ONE A FRAME (MEASURED Dec 28, 2026, on a page whose draws were left out so the page's own
    // time is read alone: a move between the Map and another view hands the cloud a box whose width goes over about 0.6% in
    // the move's frames, a new width nearly every frame, so `bodyOf` made a whole body 18 to 26 times a move, each about
    // 45 ms of the page's thread (a cell's about 160 ms in node) and each kept for good with its buffers). The body's
    // builder is similar in its width: MEASURED in node, a body built at a width against the body of a width within 5% of it
    // times their ratio: its places differ by 6 millionths of its width at most, its normals by 4 parts in 10,000. So a
    // width within `SIMILAR` of a body that was built whole takes that body's mesh times the ratio, and its own dress
    // made for its own width as before (`mapCloudDress`). A mesh made so is let go when a frame of the part passes that did
    // not ask for it; the bodies built whole are kept, as they were. The box's height is in the key only where the kind's
    // height is the box's (`MAP_CLOUDS[kind].height`): no other kind reads it in its mesh or its dress.
    const SIMILAR = 0.02, byHeight = MAP_CLOUDS[kind].height === 'box';
    // In capture every body is built whole, as it always was: a computed frame's pixels may not turn on which frame was
    // drawn before it (MEASURED Dec 28, 2026, on the software card at 820 by 1180: a body made from another's differs from
    // the one built whole on 111 to 430 of 995,796 pixels of a frame, by one level of 255 on nearly all, 8 at most). Until
    // a frame is drawn the part does not know which page it is on, and builds whole.
    let exact = true;
    let frames = 0;
    const times = (base: ReturnType<typeof mapCloudMesh>, k: number): ReturnType<typeof mapCloudMesh> => {
      const positions = new Float32Array(base.positions.length), radius = new Float32Array(base.radius.length);
      for (let i = 0; i < positions.length; i++) positions[i] = base.positions[i]! * k;
      for (let i = 0; i < radius.length; i++) radius[i] = base.radius[i]! * k;
      return { positions, normals: base.normals, radius, indices: base.indices, triangles: base.triangles, lobes: base.lobes.map((L): Lobe => [L[0] * k, L[1] * k, L[2] * k, L[3] * k]), sizeM: [base.sizeM[0] * k, base.sizeM[1] * k, base.sizeM[2] * k] };
    };
    // THE BODY A MOVE WILL ASK FOR IS BUILT WHOLE THE FRAME AFTER THE BODY AT REST (MEASURED Dec 29, 2026, the same page, the
    // lines of this builder written to the console: a body at rest is 0.501 wide on the phone, the tablet and the desktop,
    // and a move to or from the Map asks for widths from 0.477 to 0.501 of it, 4.8% under; the body at rest, built whole
    // behind the simple picture, is similar down to 0.491, so the first move to the Map built two more whole in its
    // frames in sight, 33 to 36 ms of the page's thread each, 2 of 2 first comings on the phone; on the tablet and the
    // desktop the changes of view tried behind the simple picture happened to ask for one that covered the rest). So a
    // body built whole because a frame asked for it (`bodyOf`), with no whole body just over its width (to `OVER`: it
    // is then a width of a move itself), is followed the next frame of the part by a whole body `UNDER` of its width,
    // the widest whose range still meets its own: the two are similar to every width from 5.8% under the body at rest
    // to 2% over. One a frame, so no frame builds two; the frames after the first of a page are the changes of view
    // tried behind the simple picture. Not in capture: every body is built whole there, as it always was.
    const UNDER = ((1 - SIMILAR) / (1 + SIMILAR)) * 1.0005, OVER = 1.06;
    const under: { widthM: number; heightM: number }[] = [];
    const similarTo = (widthM: number): { whole: ReturnType<typeof mapCloudMesh>; widthM: number } | null => {
      let near: { whole: ReturnType<typeof mapCloudMesh>; widthM: number } | null = null;
      for (const other of kept.values()) if (other.whole && Math.abs(widthM / other.widthM - 1) <= SIMILAR && (!near || Math.abs(widthM - other.widthM) < Math.abs(widthM - near.widthM))) near = { whole: other.whole, widthM: other.widthM };
      return near;
    };
    const keyOf = (widthM: number, heightM: number): string => byHeight ? `${Math.round(widthM * 1e5)} ${Math.round(heightM * 1e5)}` : `${Math.round(widthM * 1e5)}`;
    const make = (widthM: number, heightM: number, near: { whole: ReturnType<typeof mapCloudMesh>; widthM: number } | null) => {
      const mesh = near ? times(near.whole, widthM / near.widthM) : mapCloudMesh(kind, widthM, heightM, MAP_CLOUDS.detail);
      const one = { dress: dressGlass(context.renderer, mesh, mapCloudDress(kind, widthM, mesh.lobes)), triangles: mesh.triangles, widthM, tallM: mesh.sizeM[1], halfM: [mesh.sizeM[0] / 2, mesh.sizeM[1] / 2, mesh.sizeM[2] / 2] as const, light: 1, whole: near ? null : mesh, frame: frames };
      kept.set(keyOf(widthM, heightM), one);
      return one;
    };
    const bodyOf = (widthM: number, heightM: number) => {
      let one = kept.get(keyOf(widthM, heightM));
      if (!one) {
        const near = !byHeight && !exact ? similarTo(widthM) : null;
        if (!near && !byHeight && !exact) {
          let move = false;
          for (const other of kept.values()) if (other.whole && other.widthM > widthM && other.widthM <= widthM * OVER) move = true;
          if (!move) under.push({ widthM: widthM * UNDER, heightM });
        }
        one = make(widthM, heightM, near);
      }
      one.frame = frames;
      return one;
    };
    /**
     * A frame of the part begins: the meshes made from another's (`times`) that the frame before did not ask for are let
     * go, and the next body under one built whole is built (above), where no whole body is similar to its width yet.
     */
    const begin = (): void => {
      frames += 1;
      for (const [key, one] of kept) if (!one.whole && one.frame < frames - 1) { one.dress.dispose(); kept.delete(key); }
      if (exact) { under.length = 0; return; }
      for (let next = under.shift(); next; next = under.shift()) if (!similarTo(next.widthM)) {
        make(next.widthM, next.heightM, null);
        break;
      }
    };
    return {
      passes,
      draw(pass) {
        if (pass.name === passes[0]) { draws = 0; triangles = 0; bodies = pass.objects.length; exact = (pass.frame as { format?: { capture?: boolean } }).format?.capture === true; begin(); }
        for (const object of pass.objects) {
          const come = cloudCome(object.arrival);
          // Not there yet (or gone): nothing of it is drawn.
          if (come.opacity * come.body <= 0) continue;
          const widthM = object.box[0] * object.at.scale[0], heightM = object.box[1] * object.at.scale[1];
          // One body a size, the same at every level of the device (kit/03-METHOD.md part 16: a change of level makes nothing new).
          const one = bodyOf(widthM, heightM);
          // The body by its coming: its vapour gathers over the first half (MAP_CLOUDS.arrival.vapour), its glass clears over
          // the second; a leaving one the other way round. Its bright lines are dressed at their least (`rimFrom` of the
          // kind's) and raised to the kind's own as it comes.
          one.dress.arrival(unit(2 * come.body - 1), Math.pow(unit(2 * come.body), VAPOUR.power), come.opacity);
          one.dress.rimTimes((RIM_FROM + (1 - RIM_FROM) * come.lines) / RIM_FROM);
          // Its vapour's light by its way: the sculpture's where the part changes, the kind's own at rest (`cloudLight`).
          const light = from ? cloudLight(object.arrival) : 1;
          if (from && light !== one.light) {
            one.light = light;
            one.dress.milkLight(mix(from.bright, rest.bright, light), mix(from.cover, rest.cover, light), mix(from.sun, rest.sun, light), mix(from.shade, rest.shade, light), [mix(from.fill[0], rest.fill[0], light), mix(from.fill[1], rest.fill[1], light), mix(from.fill[2], rest.fill[2], light)]);
          }
          if (kind === 'cell') {
            const I = MAP_CLOUDS.cell.inner, T = I.at, up = cellStrike(context.seed, context.config.motion.liveBeatSeconds, pass.frame.motionBars, pass.frame.reducedMotion, ...indexOf(object)).swell;
            one.dress.inner([{ at: [mix(I.at[0], T[0], up) * widthM, mix(I.at[1], T[1], up) * widthM, mix(I.at[2], T[2], up) * widthM], radiusM: mix(I.radiusShare, CELL_STRIKE.innerRadius, up) * widthM, amount: mix(I.amount, CELL_STRIKE.innerTop, up) * come.glow }]);
          }
          // Where the stage hangs it and as the stage turns it. The body stands on the foot of its box (the stage's hang is
          // the clear way under it) and leans back about that foot, the land's own lean, so its side faces the pitched view.
          const turn = object.at.rotation;
          // A handed one comes to that stand from the sculpture's (`cloudStand`); at rest the line below is as it was.
          const stand = from ? cloudStand(object.arrival) : 1, A = MAP_CLOUDS.arrival;
          if (stand < 1) turned.makeRotationX(-mix(A.leanFromDeg, MAP_CLOUDS[kind].leanDeg, stand) * RAD).multiply(move.makeScale(1, mix(heightM / one.tallM, 1, stand), 1));
          model.makeRotationFromEuler(euler.set(turn[0] * RAD, turn[1] * RAD, turn[2] * RAD, 'ZYX')).multiply(move.makeTranslation(0, -heightM / 2, 0)).multiply(stand < 1 ? turned : lean).multiply(move.makeTranslation(0, one.tallM / 2, 0));
          model.premultiply(move.makeTranslation(object.at.position[0], object.at.position[1], object.at.position[2]));
          // Under a carry (./cross.ts, THE CARRY) it rides the country it stands over: grown and put as the land is, by the
          // numbers the stage hands every object of a carried slab's unit (src/world/stage/ride.ts, `groundRiders`).
          const carried = carriedBy(object);
          if (carried) carryInto(model.elements, carried);
          // A body whose box lies wholly off the frame is not drawn (`offFrame`): the corners of its box, as it stands.
          for (let c = 0; c < 8; c++) { clip.set(c & 1 ? one.halfM[0] : -one.halfM[0], c & 2 ? one.halfM[1] : -one.halfM[1], c & 4 ? one.halfM[2] : -one.halfM[2], 1).applyMatrix4(model); corners[c * 3] = clip.x; corners[c * 3 + 1] = clip.y; corners[c * 3 + 2] = clip.z; }
          if (offFrame(pass.camera, corners)) continue;
          if (one.dress.draw(pass, model)) { draws += 1; triangles += one.triangles; }
          if (bolt && pass.name === passes[1]) {
            const B = MAP_CLOUDS.cell.bolt!, sunUp = pass.shared?.light?.sunDirection[1];
            at.set(B.topAt[0] * widthM, B.topAt[1] * widthM, B.topAt[2] * widthM).applyMatrix4(model);
            // Its light by the hour as the burst's (`burstHour`), so it reads after the exposure as it was fitted.
            const now = cellStrike(context.seed, context.config.motion.liveBeatSeconds, pass.frame.motionBars, pass.frame.reducedMotion, ...indexOf(object));
            strike(object, widthM, [at.x, at.y, at.z], (1 + (CELL_STRIKE.stroke - 1) * now.share) * B.share * come.glow * come.opacity * burstHour(sunUp === undefined ? undefined : (Math.asin(Math.min(1, Math.max(-1, sunUp))) * 180) / Math.PI));
            if (bolt.lit) { bolt.mirrored(false); context.renderer.render(bolt.scene, pass.camera); draws += 2; }
          }
        }
      },
      // THE DOOR (the world's seam, `PartDrawer.warmBuffers`; kit/03-METHOD.md part 16): each body the named frame holds is
      // made whole behind the cover, its mesh and then its dress's buffers and programs by the dress's own door, so the
      // frame that first shows a cloud or a cell makes nothing. A cell's bolt after its bodies, in one call of its own: a
      // strike laid from the cell's place and drawn once where nothing is seen (./door.ts), so its buffers and its two
      // programs are made here and a frame only fills them.
      warmBuffers(_renderer, _layout, frame?: { objects: readonly WorldObject[] }) {
        const own = (frame?.objects ?? []).filter((object) => object.part === (kind === 'cell' ? 'storm-cells' : 'map-clouds'));
        for (const object of own) if (bodyOf(object.box[0] * object.at.scale[0], object.box[1] * object.at.scale[1]).dress.warmBuffers()) return true;
        if (!bolt || boltMade || !own[0]) return false;
        boltMade = true;
        strike(own[0], own[0].box[0] * own[0].at.scale[0], [own[0].at.position[0], own[0].at.position[1], own[0].at.position[2]], MAP_CLOUDS.cell.bolt!.share);
        warmScene(context.renderer, bolt.scene);
        return true;
      },
      info: () => ({ bodies, draws, triangles, kept: kept.size, whole: [...kept.values()].filter((one) => one.whole).length }),
      dispose() { for (const one of kept.values()) one.dress.dispose(); kept.clear(); bolt?.dispose(); },
    };
  };
}

/**
 * The light each cloud of a frame throws on the land under it (kit/spec/MOTION.md 8.2: the rain's blue white patch under
 * a rain cloud, the violet light under a cell), for the land's picture of its light (./night.ts): at the place right
 * under the body's middle, by the matrix the glass reads the land's pictures with (`uvOfStage`: a stage point's x and z
 * to u and v, 0 to 1).
 */
/** The schedule's length in beats (kit/spec/MOTION.md 2.1: 8 bars). */
const SCHEDULE_BEATS = 8 * BEATS_PER_BAR;
/** The cell's light between strikes (1: as it stands) and in a stroke (`stroke` times it); the inner light's amount and its radius (a share of the cell's width) in a stroke, at the belly; a stroke's afterglow (`tail` of the stroke, gone in `tailBeats`); the beats a strike is looked for; the swell's steps; with reduced motion the light's swell (`calm` of full, over `calmBeats`). */
export const CELL_STRIKE = { rest: 1, stroke: 2, innerTop: 2.5, innerRadius: 0.10, tail: 0.35, tailBeats: 0.25, overBeats: 1, steps: 40, perSchedule: 4, screen: 'map', calm: 0.09, calmBeats: 2 } as const;
export interface CellStrike { light: number; swell: number; share: number; grown: number; shape: number }
const tables = new Map<string, number[]>();
/**
 * The cell's strike at this frame: the screen's one timetable (`lightningTimetable`), strike n to the cell whose index
 * is n by the count of cells. `light`: the cell's own light, `rest` between strikes, up to `stroke` with a stroke and down
 * again over `overBeats`; `swell`: how far of that way, 0 to 1. `share`, `grown`, `shape`: the channel's.
 */
export function cellStrike(seed: number, beatS: number, motionBars: number, reducedMotion: boolean, index = 0, of = 1): CellStrike {
  const key = `${seed} ${beatS}`;
  let table = tables.get(key);
  if (!table) { table = lightningTimetable(seed, CELL_STRIKE.screen, CELL_STRIKE.perSchedule, beatS); tables.set(key, table); }
  const beat = (((motionBars * BEATS_PER_BAR) % SCHEDULE_BEATS) + SCHEDULE_BEATS) % SCHEDULE_BEATS;
  for (let n = 0; n < table.length; n++) {
    const since = beat - table[n]!;
    if (n % Math.max(1, of) !== index % Math.max(1, of) || since < 0 || since >= (reducedMotion ? CELL_STRIKE.calmBeats : CELL_STRIKE.overBeats)) continue;
    // Reduced motion (kit/spec/MOTION.md 441): no stroke and no bolt; the light swells and fades over `calmBeats` by `calm` of full.
    if (reducedMotion) return { light: CELL_STRIKE.rest + CELL_STRIKE.calm * Math.sin((Math.PI * since) / CELL_STRIKE.calmBeats), swell: 0, share: 0, grown: 0, shape: 0 };
    const sinceS = since * beatS, strokes = strokesOf(seed, LIGHTNING.strike, table[n]! / BEATS_PER_BAR), share = boltShare(strokes, sinceS);
    let most = 0;
    // The cloud's light is the strokes' own: each falls in the channel's time (`LIGHTNING.fadeS`) to a short afterglow.
    for (const stroke of strokes) { const d = sinceS - stroke.atS; if (d >= 0) most = Math.max(most, stroke.share * Math.max(1 - d / LIGHTNING.fadeS, CELL_STRIKE.tail * (1 - d / (CELL_STRIKE.tailBeats * beatS)))); }
    const swell = Math.round(most * CELL_STRIKE.steps) / CELL_STRIKE.steps;
    return { light: CELL_STRIKE.rest + (CELL_STRIKE.stroke - CELL_STRIKE.rest) * swell, swell, share, grown: 0, shape: 0 };
  }
  return { light: CELL_STRIKE.rest, swell: 0, share: 0, grown: 0, shape: 0 };
}
const indexOf = (object: WorldObject): [number, number] => [typeof object.values.index === 'number' ? object.values.index : 0, typeof object.values.of === 'number' ? object.values.of : 1];

export function cloudGlows(objects: readonly WorldObject[], uvOfStage: ArrayLike<number>, width: number, height: number, layout = '', strikeOf?: (index: number, of: number) => CellStrike): NightGlow[] {
  const glows: NightGlow[] = [];
  for (const object of objects) {
    const kind = object.part === 'map-clouds' ? 'cloud' : object.part === 'storm-cells' ? 'cell' : null;
    if (!kind) continue;
    const own = MAP_CLOUDS[kind].glow, G = { ...own, ...own.by?.[layout] }, come = cloudCome(object.arrival), there = come.opacity * come.glow * (kind === 'cell' && strikeOf ? strikeOf(...indexOf(object)).light : 1);
    if (there <= 0) continue;
    const x = object.at.position[0] + G.sideShare * object.box[0] * object.at.scale[0], z = object.at.position[2] + G.nearShare * object.box[0] * object.at.scale[0];
    // A texel is as wide in metres as the matrix's first row says: one over its length times the width.
    const texelM = 1 / (Math.hypot(uvOfStage[0]!, uvOfStage[1]!) * width);
    glows.push({ u: (uvOfStage[0]! * x + uvOfStage[1]! * z + uvOfStage[2]!) * width, v: (uvOfStage[3]! * x + uvOfStage[4]! * z + uvOfStage[5]!) * height, radius: (G.radiusShare * object.box[0] * object.at.scale[0]) / texelM, wide: G.wideTimes ?? 1, to: G.to, share: G.share * there });
  }
  return glows;
}
