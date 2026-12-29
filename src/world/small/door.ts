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
import { Camera, type WebGLRenderer } from 'three';
import type { WorldFrame } from '../../core/frame';
import { dressGlass, type GlassDress, type GlassDressOptions } from '../glass/dress';
import type { FamilyMesh } from '../family/geometry';
import { lightOf } from '../light/frame';
import type { PartPass } from '../index';

/** The door's fourth word after the cover (the world's `WarmStep`): a door of this folder makes everything at `empty` or with no step, so at this one it makes nothing and is done. */
export const FILL = 'fill';

/**
 * The pass a door walks where it is asked by name before a frame is drawn (the world's `warmPart`: the door's third
 * word is the frame that will be drawn): that frame's objects of `part`, a camera that stands nowhere (a door's walk
 * draws nothing) and none of what the pipeline shares, which it has not made yet. So a door makes what THAT frame
 * needs, not what the frame last handed needed; before the first frame there is none.
 */
export const doorPass = (frame: WorldFrame, part: string): PartPass => ({ name: 'glass', mirrored: false, shared: { behind: null, mirror: null, light: lightOf(frame) }, frame, objects: frame.objects.filter((object) => object.part === part), camera: new Camera() });

/** What a dress is made of for the door: its options, and whether its mesh names pieces (the glass compiles the pieces' text only for such a mesh). */
export interface Wear { opts: GlassDressOptions; pieced: boolean }

/**
 * A name for the program a dress is drawn by, as far as this folder can tell without the glass's own text: the options
 * it names, with every string and yes-or-no as it stands, every list by its length, and every number left out but the
 * two the glass writes into its text (`floorM`, and a list's length for the pale masses) and whether a width in px is
 * over 0 (an edge cover makes the sea's image blend; a grown ring has a program of its own). Two dresses of one name
 * are drawn by the same programs; the test holds that against the glass's real materials for every code, size and grade.
 * `UNREAD`: the one option whose naming changes no text (the lit rim's tint is a number of the glass's, with or without
 * a dress's word): left out, so a tinted dress asks the door for no holder of its own (the lead's ruling of Dec 7, 2026,
 * 7:50 AM MT: the ring's whole sun made four).
 */
const UNREAD = 'rimTint';
export function programName(wear: Wear): string {
  const shape = (value: unknown, key: string): unknown => {
    if (typeof value === 'number') return key === 'floorM' ? value : key === 'edgeCoverPx' || key === 'edgeRingPx' ? value > 0 : 0;
    if (Array.isArray(value)) return value.every((one) => typeof one === 'number') ? value.length : value.map((one) => shape(one, key));
    if (value && typeof value === 'object') { const out: Record<string, unknown> = {}; for (const name of Object.keys(value).sort()) { const one = (value as Record<string, unknown>)[name]; if (one !== undefined && name !== UNREAD) out[name] = shape(one, name); } return out; }
    return value;
  };
  return `${wear.pieced ? 'pieces' : 'whole'}|${JSON.stringify(shape(wear.opts, ''))}`;
}

/** The least mesh a dress can hold a program with: one face, with a piece's number where the dress is for a mesh of pieces. Never drawn: the door asks the dress for its programs alone. */
export function holderMesh(pieced: boolean): FamilyMesh {
  return { positions: new Float32Array([0, 0, 0, 1, 0, 0, 0, 1, 0]), normals: new Float32Array([0, 0, 1, 0, 0, 1, 0, 0, 1]), indices: new Uint32Array([0, 1, 2]), radius: new Float32Array([1, 1, 1]), along: new Float32Array(3), ...(pieced ? { piece: new Float32Array(3) } : {}) };
}

/**
 * THE DOOR OF A DRAWER OF FEW BODIES (the night bodies, the ice crystals): `rest` gives the dresses of the frame at
 * rest in turn, each made where there is none; `wears` what else the drawer can ever wear (a body arriving, a star
 * alone). ONE PIECE a call, true while one is left: a dress of `rest` made, one program of it (its own door, with its
 * mesh's buffers), a holder of one face made for a wear whose programs none of them has, one program of a holder.
 * None of these dresses names `arrival`, so none blends and the dress's own door makes every program it is drawn by.
 */
export function plainDoor(renderer: WebGLRenderer): { step(rest: readonly { dress: () => GlassDress; wear: Wear }[], wears: readonly Wear[]): boolean; dispose(): void } {
  const holders = new Map<string, GlassDress>(), seen = new WeakSet<GlassDress>();
  /** The dress of the frame at rest first seen under each name. */
  const first = new Map<string, GlassDress>();
  return {
    step(rest, wears) {
      const known = new Set<string>(holders.keys());
      const asked = rest.map((one) => one.dress());
      for (const [at, one] of rest.entries()) {
        const dress = asked[at]!;
        if (!seen.has(dress)) {
          seen.add(dress);
          // A BODY THAT MOVES BETWEEN TWO CALLS IS ANOTHER DRESS AT EACH (the stars bob: `asOne` of ./night.ts keys
          // their one body by where each stands). Behind a page whose frames go on, a call a frame, the door then
          // saw a new dress at every call, began each time anew and never said it was done: MEASURED Dec 28, 2026
          // (software drawing, 390 by 844 at 3, clear night, Now's own doors met behind the simple picture):
          // "clear-night-small-stars@now: its door was given 1600 calls and never said "done"", 33 s of the page's
          // time. Its programs are a name's, not a dress's: a holder of that name makes them, a program a call.
          const name = programName(one.wear), before = first.get(name);
          if (before === undefined) first.set(name, dress);
          else if (!asked.includes(before) && !holders.has(name)) holders.set(name, dressGlass(renderer, holderMesh(one.wear.pieced), one.wear.opts));
          if (!holders.has(name)) return true;
        }
        if (holders.has(programName(one.wear))) { known.add(programName(one.wear)); continue; }
        if (dress.warmBuffers()) return true;
        known.add(programName(one.wear));
      }
      for (const wear of wears) { const name = programName(wear); if (!known.has(name)) { holders.set(name, dressGlass(renderer, holderMesh(wear.pieced), wear.opts)); return true; } }
      for (const holder of holders.values()) if (holder.warmBuffers()) return true;
      return false;
    },
    dispose() { for (const holder of holders.values()) holder.dispose(); holders.clear(); },
  };
}
