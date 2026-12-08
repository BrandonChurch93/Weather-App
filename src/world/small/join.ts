// ONE DRAW (the lead's ruling of Dec 6, 2026, 7:58 PM MT, 4c: the table of kit/03-METHOD.md is law, a Small thing is
// one draw). A glyph of several bodies (a ring and its needle, a bar and its half sun) is one mesh that names its
// pieces, under ONE dress: the glass stands each piece at its own place in the draw and, by its own `pieceLook`, gives
// each its share of the dress's pale mass and of its colour (src/world/glass/dress.ts; nothing of the glass is changed
// and no shader text is added). Here: the joined mesh, and where each piece and each light stands in the joined body.
// Pure numbers; nothing here draws.
import { merge, type FamilyMesh } from '../family/geometry';
import type { GlassInnerLight } from '../glass/dress';

/** Where a piece stands in its thing: shares of the span, a turn about the sight, an even size. */
export interface Stand { x: number; y: number; z: number; turn: number; size: number }

/** Several meshes as one that names every piece. A mesh that names pieces of its own keeps them, counted on after the meshes before it. `counts`: the pieces each mesh brings. */
export function joinMeshes(meshes: readonly FamilyMesh[]): { mesh: FamilyMesh; counts: number[] } {
  const out = merge(meshes), piece = new Float32Array(out.radius.length), counts: number[] = [];
  let v = 0, first = 0;
  for (const m of meshes) {
    let count = 1;
    for (let k = 0; k < m.radius.length; k++) { const own = m.piece ? m.piece[k] : 0; piece[v + k] = first + own; count = Math.max(count, own + 1); }
    counts.push(count); v += m.radius.length; first += count;
  }
  return { mesh: { ...out, piece }, counts };
}

/** A piece's place against the joined body's own middle (`anchor`: the piece the dress was made for, whose middle the glass reads its fire and its pale masses from). */
export const against = (stand: Stand | null, anchor: Stand | null): Stand | null => (stand && anchor ? { ...stand, x: stand.x - anchor.x, y: stand.y - anchor.y, z: stand.z - anchor.z } : stand);

/** A light given in a piece's own space, in the joined body's: turned and moved with the piece (`stand`, already against the anchor; null: the piece's space is the body's, moved by the anchor alone). */
export function lightIn(light: GlassInnerLight, stand: Stand | null, anchor: Stand | null, spanM: number): GlassInnerLight {
  if (!stand) return anchor ? { ...light, at: [light.at[0] - anchor.x * spanM, light.at[1] - anchor.y * spanM, light.at[2] - anchor.z * spanM] } : light;
  const c = Math.cos(stand.turn) * stand.size, s = Math.sin(stand.turn) * stand.size;
  const turned = (p: readonly [number, number, number]): [number, number, number] => [c * p[0] - s * p[1], s * p[0] + c * p[1], p[2] * stand.size];
  const at = turned(light.at);
  return { ...light, at: [at[0] + stand.x * spanM, at[1] + stand.y * spanM, at[2] + stand.z * spanM], radiusM: light.radiusM * stand.size, ...(light.along ? { along: turned(light.along) } : {}) };
}
