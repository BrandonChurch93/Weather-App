// THE SMALL THINGS' SIDE OF THE DOOR BEHIND THE PRELOADER (kit/03-METHOD.md part 16; kit/FAULTS.md 162; the lead's
// order and ruling of Dec 7, 2026, 12:10 and 12:22 AM MT; the world's seam, src/world/index.ts,
// `PartDrawer.warmBuffers`; the pattern is the land's, src/world/land/door.ts, and the glass dress's own door,
// src/world/glass/dress.ts `GlassDress.warmBuffers`). Nothing here draws a pixel and nothing here is a shader's text.
//
// WHAT MAKES A PROGRAM, MEASURED Dec 7, 2026 (tests/small-door.test.ts: the glass's real dress on a renderer that only
// writes down what it is asked to draw; a program is a material's two texts, its defines, its side and whether it
// blends): a dress's text is written from WHICH options it names, its grade, its body, the least radius it is bent by
// and how many pale masses it holds; every other number of a dress is handed to the card with the draw. So a program is
// made by: a code not drawn before; the step from `small` to `medium` at SMALL_PX; a ring's body that clouds over as
// it arrives (a body with no pale mass gains one) and the layout's grade of the tube. No program is made by: the
// mark's level, a step of width inside a size, the eye's step, the sun's step, the light held to the hour, a share
// of an icon box's arrival, the fade. Those make buffers alone.
import type { GlassDressOptions } from '../glass/dress';
import type { FamilyMesh } from '../family/geometry';

/** What a dress is made of for the door: its options, and whether its mesh names pieces (the glass compiles the pieces' text only for such a mesh). */
export interface Wear { opts: GlassDressOptions; pieced: boolean }

/**
 * A name for the program a dress is drawn by, as far as this folder can tell without the glass's own text: the options
 * it names, with every string and yes-or-no as it stands, every list by its length, and every number left out but the
 * two the glass writes into its text (`floorM`, and a list's length for the pale masses) and whether a width in px is
 * over 0 (an edge cover makes the sea's image blend; a grown ring has a program of its own). Two dresses of one name
 * are drawn by the same programs; the test holds that against the glass's real materials for every code, size and grade.
 */
export function programName(wear: Wear): string {
  const shape = (value: unknown, key: string): unknown => {
    if (typeof value === 'number') return key === 'floorM' ? value : key === 'edgeCoverPx' || key === 'edgeRingPx' ? value > 0 : 0;
    if (Array.isArray(value)) return value.every((one) => typeof one === 'number') ? value.length : value.map((one) => shape(one, key));
    if (value && typeof value === 'object') { const out: Record<string, unknown> = {}; for (const name of Object.keys(value).sort()) { const one = (value as Record<string, unknown>)[name]; if (one !== undefined) out[name] = shape(one, name); } return out; }
    return value;
  };
  return `${wear.pieced ? 'pieces' : 'whole'}|${JSON.stringify(shape(wear.opts, ''))}`;
}

/** The least mesh a dress can hold a program with: one face, with a piece's number where the dress is for a mesh of pieces. Never drawn: the door asks the dress for its programs alone. */
export function holderMesh(pieced: boolean): FamilyMesh {
  return { positions: new Float32Array([0, 0, 0, 1, 0, 0, 0, 1, 0]), normals: new Float32Array([0, 0, 1, 0, 0, 1, 0, 0, 1]), indices: new Uint32Array([0, 1, 2]), radius: new Float32Array([1, 1, 1]), along: new Float32Array(3), ...(pieced ? { piece: new Float32Array(3) } : {}) };
}
