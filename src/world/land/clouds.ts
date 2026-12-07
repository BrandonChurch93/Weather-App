// THE MAP'S GLASS CLOUDS (kit/spec/MOTION.md 8.2; approved 09): the drawers of the parts `map-clouds` (Denver's rain
// cloud) and `storm-cells` (one over each warned storm). The body is the world's own glass cloud BY IMPORT: the glass's
// lobes (`CLOUD_LOBES`), its fit and its builder (src/world/glass/shape.ts), dressed by the glass (`dressGlass`). Nothing
// of the glass is copied and no text of its own is drawn here.
// WHAT IS THE STAGE'S: where a body hangs, how large its box is and when it is there (`WorldObject.at`, `box`, `arrival`).
// A body is fitted to its box's width and height; its depth is the lobes' own. WHAT IS THE LAND'S: the lean back to the view, the dress (settings.ts,
// MAP_CLOUDS), the cell's darker vapour and the violet light it holds.
// NOT HERE: the bolt in the cell (nobody's yet: its place is left), the rain under a cloud (the rain's).
import { Euler, Matrix4 } from 'three';
import { dressGlass, GLASS_OVER_PASS, type GlassDress, type GlassDressOptions, type GlassMesh } from '../glass/dress';
import { CLOUD_LOBES, GLASS } from '../glass/settings';
import { buildCloudGeometry, fitLobes, stretchLobes, type Lobe } from '../glass/shape';
import type { WorldObject } from '../../core/frame';
import type { PartDrawer, PartFactory, PassName } from '../index';
import type { NightGlow } from './night';
import { MAP_CLOUDS } from './settings';

const RAD = Math.PI / 180;

/**
 * The passes a cloud is drawn in: its back faces, then the body in the pass after the scene and its panels, where the
 * picture behind the glass holds the land (in `glass` it holds the sea alone: the land is glass too, drawn in that pass,
 * and a clear cloud over it showed the dark sea under the land). No image in the sea: a cloud stands over the land.
 */
const PASSES_OF_A_CLOUD = ['glass-back', GLASS_OVER_PASS as PassName] as const;

export type MapCloudKind = 'cloud' | 'cell';
export type MapCloudLevel = 'high' | 'medium' | 'low';

/** A cloud's body for a box `widthM` wide and `heightM` high, about the middle of its own outline, and the lobes it is made of there. */
export function mapCloudMesh(widthM: number, heightM: number, detail: number): GlassMesh & { radius: Float32Array; lobes: Lobe[]; triangles: number; sizeM: readonly [number, number, number] } {
  const lobes = stretchLobes(fitLobes(CLOUD_LOBES as Lobe[], GLASS.smoothK, widthM, 0), heightM);
  const { geometry } = buildCloudGeometry(lobes, GLASS.smoothK, detail);
  const positions = geometry.getAttribute('position').array as Float32Array, normals = geometry.getAttribute('normal').array as Float32Array, radius = geometry.getAttribute('aRadius').array as Float32Array;
  geometry.dispose();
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
export function mapCloudDress(kind: MapCloudKind, widthM: number, lobes: readonly Lobe[], level: MapCloudLevel): GlassDressOptions {
  const look = MAP_CLOUDS[kind], M = look.milk, T = look.tube;
  const masses = lobes.map((L) => [L[0] * M.drawIn, L[1] * M.drawIn, L[2] * M.drawIn, M.softShare * Math.max(L[3], widthM * M.leastShare)] as const);
  const widest = masses.reduce((most, mass) => Math.max(most, mass[3]), 0);
  return {
    body: 'solid', grade: MAP_CLOUDS.grade[level], floorM: MAP_CLOUDS.floorM, reachM: MAP_CLOUDS.reachM, edgeCoverPx: MAP_CLOUDS.edgeCoverPx,
    arrival: { cover: MAP_CLOUDS.arrival.cover, fill: MAP_CLOUDS.arrival.fill, sun: MAP_CLOUDS.arrival.sun, spread: MAP_CLOUDS.arrival.spread },
    rim: look.rim, rimThin: look.rimThin, blur: look.blur, glint: { ...look.glint },
    tube: { inShare: T.inShare, amount: T.amount, wideShare: T.wideShare, bandShare: T.bandShare, widthM: widthM * T.widthShare, footShare: T.footShare, sideLean: T.sideLean, lobes: { centreTimes: 1 / M.drawIn, radiusTimes: 1 / M.softShare, joinM: widthM * T.joinShare } },
    milk: { lobes: masses, sigmaPerM: M.depthAcross / (Math.sqrt(Math.PI) * widest), tileM: widthM * M.tileShare, noise: M.noise, bright: M.bright, cover: M.cover, sun: M.sun, fill: M.fill, thinBright: M.thinBright, rimSoft: M.rimSoft, billow: M.billow, shade: M.shade },
    ...(kind === 'cell' ? { inner: { own: MAP_CLOUDS.cell.inner.colour } } : {}),
  };
}

/** The drawer of the Map's clouds of one kind: each object of the part is one body, kept by its size and the level. */
export function mapCloudPart(kind: MapCloudKind): PartFactory {
  return (context): PartDrawer => {
    const kept = new Map<string, { dress: GlassDress; triangles: number; widthM: number }>();
    const model = new Matrix4(), euler = new Euler(), lean = new Matrix4().makeRotationX(-MAP_CLOUDS.leanDeg * RAD);
    let draws = 0, triangles = 0, bodies = 0;
    return {
      passes: PASSES_OF_A_CLOUD,
      draw(pass) {
        if (pass.name === PASSES_OF_A_CLOUD[0]) { draws = 0; triangles = 0; bodies = pass.objects.length; }
        const tier = pass.frame.format.tier, level: MapCloudLevel = tier === 'final' ? 'high' : tier;
        for (const object of pass.objects) {
          const arrival = object.arrival;
          // Not there yet (or gone): nothing of it is drawn.
          if (arrival && arrival.opacity * Math.max(arrival.vapour, arrival.glass) <= 0) continue;
          const widthM = object.box[0] * object.at.scale[0], heightM = object.box[1] * object.at.scale[1];
          const key = `${Math.round(widthM * 1e5)} ${Math.round(heightM * 1e5)} ${level}`;
          let one = kept.get(key);
          if (!one) {
            const mesh = mapCloudMesh(widthM, heightM, MAP_CLOUDS.detail[level]);
            one = { dress: dressGlass(context.renderer, mesh, mapCloudDress(kind, widthM, mesh.lobes, level)), triangles: mesh.triangles, widthM };
            kept.set(key, one);
          }
          if (arrival) one.dress.arrival(arrival.glass, arrival.vapour, arrival.opacity); else one.dress.arrival(1, 1, 1);
          if (kind === 'cell') {
            const I = MAP_CLOUDS.cell.inner;
            one.dress.inner([{ at: [I.at[0] * widthM, I.at[1] * widthM, I.at[2] * widthM], radiusM: I.radiusShare * widthM, amount: I.amount }]);
          }
          // Where the stage hangs it and as the stage turns it; then the land's own lean back, so its side faces the pitched view.
          const turn = object.at.rotation;
          model.makeRotationFromEuler(euler.set(turn[0] * RAD, turn[1] * RAD, turn[2] * RAD, 'ZYX')).multiply(lean).setPosition(object.at.position[0], object.at.position[1], object.at.position[2]);
          if (one.dress.draw(pass, model)) { draws += 1; triangles += one.triangles; }
        }
      },
      info: () => ({ bodies, draws, triangles, kept: kept.size }),
      dispose() { for (const one of kept.values()) one.dress.dispose(); kept.clear(); },
    };
  };
}

/**
 * The light each cloud of a frame throws on the land under it (kit/spec/MOTION.md 8.2: the rain's blue white patch under
 * a rain cloud, the violet light under a cell), for the land's picture of its light (./night.ts): at the place right
 * under the body's middle, by the land's pictures' own matrix (`uvOfModel`: a stage point's x and z to u and v).
 */
export function cloudGlows(objects: readonly WorldObject[], uvOfModel: ArrayLike<number>, width: number, height: number): NightGlow[] {
  const glows: NightGlow[] = [];
  for (const object of objects) {
    const kind = object.part === 'map-clouds' ? 'cloud' : object.part === 'storm-cells' ? 'cell' : null;
    if (!kind) continue;
    const G = MAP_CLOUDS[kind].glow, there = object.arrival ? object.arrival.opacity * object.arrival.vapour : 1;
    if (there <= 0) continue;
    const x = object.at.position[0], z = object.at.position[2] + G.nearShare * object.box[0] * object.at.scale[0];
    // A texel is as wide in metres as the matrix's first row says: one over its length times the width.
    const texelM = 1 / (Math.hypot(uvOfModel[0]!, uvOfModel[1]!) * width);
    glows.push({ u: (uvOfModel[0]! * x + uvOfModel[1]! * z + uvOfModel[2]!) * width, v: (uvOfModel[3]! * x + uvOfModel[4]! * z + uvOfModel[5]!) * height, radius: (G.radiusShare * object.box[0] * object.at.scale[0]) / texelM, more: [G.more[0] * there, G.more[1] * there, G.more[2] * there] });
  }
  return glows;
}
