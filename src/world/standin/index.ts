// STAND-IN. The stand-in drawer (kit/03-METHOD.md, The parts register and
// fallback chain): every part with no built drawer is drawn here as a plain
// unlit shape of its box (a thin slab, or a cone, a sphere or a ring where `SHAPES` names one), turning or bobbing as a formula of motion time; the
// sea is one flat plane and the sky one flat colour that follows the hour.
// Every part it draws is listed in parts/PARTS.json against this file.
//
// It keeps one box, one plane and one material; everything a pixel depends on
// is set again from the `WorldFrame` on every draw.

import { BoxGeometry, BufferAttribute, BufferGeometry, Color, ConeGeometry, EdgesGeometry, LineBasicMaterial, LineSegments, Mesh, MeshBasicMaterial, PlaneGeometry, Scene, SphereGeometry, TorusGeometry } from 'three';
import { STANDINS_COLOUR } from '../../app/settings';
import type { WorldFrame, WorldObject } from '../../core/frame';
import { MINUTES_PER_DAY } from '../../core/settings';
import { minutesOfLocalDay } from '../../core/time';
import type { PartContext, PartDrawer } from '../index';
import { exposureOf } from '../sky';
import { BOB_SHARE, BODY_LIFT, EDGE_SHARE, FACE_SHARES, FLAT_PARTS, LOOP_BARS, MOVES, OTHER_COLOUR, PART_COLOURS, QUIET_SIZE_SHARES, RING_TUBE_SHARE, ROUND_SHADES, ROUND_STEPS, SEA_REACH, SEA_SHARE, SHAPES, SKY_NIGHT, SKY_NOON, SLAB_SHARE, STRIKE_COLOUR, STRIKE_EVENT, STRIKE_PARTS, THIN_CORNER_SHARE, THIN_PIECES, THIN_SEEN_SHARES, TUBE_STEPS, VAPOUR_COLOUR, VAPOUR_SEEN_SHARE } from './settings';

// A stand-in's drawer until Dec 11, 2026: the flag STAND_IN_DRAWER went that day, when the last row of parts/PARTS.json
// drawn here was built (the Sun's arch and its sun) and no page under any kind gave an object without a drawer of its
// own (tests/standin-none-left.test.ts). What is left here is the way a part with no body yet is seen (a flat box by
// `SHAPES`, src/world/index.ts hands such an object over) and the whole picture of the `standins` view.

const RAD = Math.PI / 180;
const TURN = 2 * Math.PI;
const VERTS_PER_FACE = 4;
const HALF = 0.5;
/** A plane is made upright; this lays it flat, facing up. */
const LAID_FLAT_DEG = -90;

/** The share of daylight at a minute of the local day: 0 at midnight, 1 at noon. */
export function daylightShare(minutes: number): number {
  return 0.5 - 0.5 * Math.cos((TURN * minutes) / MINUTES_PER_DAY);
}

/** The flat sky's colour at the frame's hour. */
export function skyColour(frame: WorldFrame): Color {
  const minutes = minutesOfLocalDay(frame.worldMs, frame.place.utcOffsetMinutes);
  return new Color(SKY_NIGHT).lerp(new Color(SKY_NOON), daylightShare(minutes));
}

/** Where a stand-in is at a motion time: its lift in metres and its turn about the vertical in radians. */
export function standInMove(object: WorldObject, motionBars: number): { lift: number; turn: number } {
  const move = MOVES[object.part] ?? 'bob';
  const phase = typeof object.values.phase === 'number' ? object.values.phase : 0;
  const angle = TURN * (motionBars / LOOP_BARS + phase);
  if (move === 'turn') return { lift: 0, turn: angle };
  if (move === 'bob') return { lift: Math.sin(angle) * BOB_SHARE * object.box[1] * object.at.scale[1], turn: 0 };
  return { lift: 0, turn: 0 };
}

/** The share a thin stand-in is seen at, or null where the object is a solid one: a thin part, or a thin piece of a solid part (`THIN_PIECES`). */
export function standInThin(object: WorldObject): number | null {
  const piece = object.values.piece;
  return THIN_SEEN_SHARES[object.part] ?? (typeof piece === 'string' ? THIN_PIECES[object.part]?.[piece] ?? null : null);
}

/**
 * How much of a stand-in is seen: whole, or during a move its opacity times how far it is here, as clear glass or as the vapour
 * standing in its outline (`VAPOUR_SEEN_SHARE` of whole at full vapour). So at the half of a kind's change, where the glass is
 * all vapour, the stand-in is still there, and no frame of a move is empty of its hero. A thin part (`THIN_SEEN_SHARES`) is seen
 * at its share of that.
 */
export function standInHere(object: WorldObject): number {
  const thin = standInThin(object) ?? 1;
  if (!object.arrival) return thin;
  const vapour = Math.min(1, Math.max(0, object.arrival.vapour)) * VAPOUR_SEEN_SHARE;
  return thin * Math.min(1, Math.max(0, object.arrival.opacity * Math.max(object.arrival.glass, vapour)));
}

/** How far a stand-in's colour is the vapour's pale one: by the vapour in its outline where its glass is not clear, 0 to 1. */
export function standInPale(object: WorldObject): number {
  if (!object.arrival) return 0;
  return Math.min(1, Math.max(0, object.arrival.vapour * (1 - object.arrival.glass)));
}

/**
 * How much of its own colour a stand-in's body keeps under the frame's exposure (`BODY_LIFT`): 1 while the exposure lifts it by no
 * more than the most allowed at the sun's height, less where the night's exposure would lift it further. Its colour times this,
 * times the exposure, is the body as the frame shows it before the tone curve.
 */
export function standInSeen(sunAltitudeDeg: number, exposure: number): number {
  const under = Math.min(1, Math.max(0, -sunAltitudeDeg / BODY_LIFT.fallDeg));
  const most = BODY_LIFT.most + (BODY_LIFT.night - BODY_LIFT.most) * under;
  return exposure > most ? most / exposure : 1;
}

/** How much of a strike's colour a struck body takes under the frame's exposure: lit to the most a body is lifted to, no further. */
export function standInStruck(exposure: number): number {
  return exposure > BODY_LIFT.most ? BODY_LIFT.most / exposure : 1;
}

/**
 * The lines of a thin part: the unit box's eight corners, three ticks at each, each `THIN_CORNER_SHARE` of the edge it lies along,
 * as pairs of points (x, y, z). No line runs the length of an edge or across a face, so none crosses a row of type from side to side.
 */
export function standInCorners(): number[] {
  const points: number[] = [];
  const ends = [-HALF, HALF];
  for (const x of ends) for (const y of ends) for (const z of ends) {
    points.push(x, y, z, x - Math.sign(x) * THIN_CORNER_SHARE, y, z);
    points.push(x, y, z, x, y - Math.sign(y) * THIN_CORNER_SHARE, z);
    points.push(x, y, z, x, y, z - Math.sign(z) * THIN_CORNER_SHARE);
  }
  return points;
}

/** The colour of a stand-in box's edges: its own colour times `EDGE_SHARE`, so the box is told from a ground of its own colour. */
export function standInEdge(colour: Color): Color {
  return colour.clone().multiplyScalar(EDGE_SHARE);
}

/** How far a strike lights the frame's stand-ins: the strongest running `STRIKE_EVENT`, its strength times what is left of it, 0 to 1. */
export function standInStrike(frame: Pick<WorldFrame, 'events'>): number {
  let lit = 0;
  for (const event of frame.events ?? []) {
    if (event.name !== STRIKE_EVENT || event.waiting) continue;
    lit = Math.max(lit, Math.min(1, Math.max(0, event.strength * (1 - event.share))));
  }
  return lit;
}

export function createStandInDrawer(context: PartContext): PartDrawer {
  const { renderer } = context;
  const box = new BoxGeometry(1, 1, 1);
  const shares = new Float32Array(FACE_SHARES.length * VERTS_PER_FACE * 3);
  FACE_SHARES.forEach((share, face) => shares.fill(share, face * VERTS_PER_FACE * 3, (face + 1) * VERTS_PER_FACE * 3));
  box.setAttribute('color', new BufferAttribute(shares, 3));
  const plane = new PlaneGeometry(1, 1);
  // The lines of the box's twelve edges, so a pale box is told from a pale ground (fault 18).
  const edges = new EdgesGeometry(box);
  // A thin part's lines: at each of the box's eight corners, a short tick along each of the three edges that meet there.
  const corners = new BufferGeometry().setAttribute('position', new BufferAttribute(new Float32Array(standInCorners()), 3));
  // The round shapes, each one unit wide, tall and deep about its middle, shaded from foot to top.
  const shaded = <G extends BufferGeometry>(geometry: G): G => {
    const at = geometry.getAttribute('position');
    const colours = new Float32Array(at.count * 3);
    for (let n = 0; n < at.count; n++) colours.fill(ROUND_SHADES[0] + (ROUND_SHADES[1] - ROUND_SHADES[0]) * (at.getY(n) + HALF), n * 3, n * 3 + 3);
    geometry.setAttribute('color', new BufferAttribute(colours, 3));
    return geometry;
  };
  const shapes = {
    // A funnel: wide at the top, its point at the foot.
    cone: shaded(new ConeGeometry(HALF, 1, ROUND_STEPS).rotateZ(Math.PI)),
    sphere: shaded(new SphereGeometry(HALF, ROUND_STEPS, ROUND_STEPS / 2)),
    ring: shaded(new TorusGeometry(HALF - RING_TUBE_SHARE, RING_TUBE_SHARE, TUBE_STEPS, ROUND_STEPS).scale(1, 1, HALF / RING_TUBE_SHARE)),
  };
  const materials = new Map<number, MeshBasicMaterial>();
  const materialOf = (colour: Color, faces: boolean): MeshBasicMaterial => {
    const key = colour.getHex() * 2 + (faces ? 1 : 0);
    let material = materials.get(key);
    if (!material) {
      material = new MeshBasicMaterial({ color: colour, vertexColors: faces });
      materials.set(key, material);
    }
    return material;
  };
  // THE MATERIALS OF A DRAW ARE KEPT AND SET, NOT MADE (fault 161; the lead's order of Dec 6, 2026, 10:57 PM MT). A draw
  // made a line's material for every box and a copy of a face's material for every body that fades, is dimmed by the
  // night or is lit by a strike, and freed them all after: with the last of a kind freed its program was freed too, so
  // every live frame with a stand-in in it compiled a program again. They stand in rows now, taken in the frame's
  // order from the row's start and made only where a frame needs more than any before it. A row holds one kind: in
  // three.js a see-through material and a solid one are two programs, as are a face with its own shades and one
  // without, and a material keeps the program it was first drawn with.
  const kept = { clearLines: [] as LineBasicMaterial[], solidLines: [] as LineBasicMaterial[], faces: new Map<string, MeshBasicMaterial[]>() };
  let drawn = 0;

  return {
    draw({ frame, objects, camera, shared }) {
      if (objects.length === 0) return;
      const flagged = frame.format.diagnostic === 'standins';
      // Under the lit frame's exposure a body keeps its named grey: the night does not lift it to white, and it throws no glow.
      // Drawn alone (no light of the frame) and in the flagged view the colours are the settings' own.
      const sunDeg = shared?.light?.sunAltitudeDeg;
      const seen = !flagged && typeof sunDeg === 'number' ? standInSeen(sunDeg, exposureOf(sunDeg)) : 1;
      const struck = typeof sunDeg === 'number' ? standInStruck(exposureOf(sunDeg)) : 1;
      const flag = new Color(STANDINS_COLOUR);
      const sky = skyColour(frame);
      const scene = new Scene();
      const taken = { clearLines: 0, solidLines: 0, faces: new Map<string, number>() };
      // A line's material from its row, set to this colour and share.
      const lineOf = (colour: Color, opacity: number, clear: boolean): LineBasicMaterial => {
        const row = clear ? kept.clearLines : kept.solidLines;
        const n = clear ? taken.clearLines++ : taken.solidLines++;
        let line = row[n];
        if (!line) { line = new LineBasicMaterial({ transparent: clear, depthWrite: false }); row.push(line); }
        line.color.copy(colour);
        line.opacity = opacity;
        return line;
      };
      // A body's own copy of a face's material for this draw (a fade, the night's dimming, a strike): its colour is the
      // face's, to be changed by the caller; see-through at the share `here` where the body is not wholly here.
      const faceOf = (of: MeshBasicMaterial, here: number): MeshBasicMaterial => {
        const clear = here < 1;
        const key = `${of.vertexColors ? 'shaded' : 'plain'} ${clear ? 'clear' : 'solid'}`;
        const row = kept.faces.get(key) ?? [];
        if (!kept.faces.has(key)) kept.faces.set(key, row);
        const n = taken.faces.get(key) ?? 0;
        taken.faces.set(key, n + 1);
        let face = row[n];
        if (!face) { face = new MeshBasicMaterial({ vertexColors: of.vertexColors, transparent: clear, depthWrite: !clear }); row.push(face); }
        face.color.copy(of.color);
        face.opacity = clear ? here : 1;
        return face;
      };
      // The order of drawing is given here, from the frame's own list alone: every solid shape in the list's order, then every solid
      // edge line in the list's order. Left to the renderer, solid things are drawn in the order their materials were made, and a
      // material is made on a page's first draw of a colour and kept, while an edge's is made on every draw: so a page's first draw
      // drew a box's edges before the boxes behind it, which then covered the half pixel of each line that stands outside its box,
      // and every later draw drew the edges last. A see-through thing keeps the renderer's order, far to near, which is the frame's.
      let order = 0;
      const outlines: LineSegments[] = [];
      const placed = <T extends Mesh | LineSegments>(thing: T): T => {
        if (!(thing.material as MeshBasicMaterial | LineBasicMaterial).transparent) thing.renderOrder = ++order;
        scene.add(thing);
        return thing;
      };
      const strike = standInStrike(frame);
      for (const object of objects) {
        if (object.part === 'sky') {
          renderer.setClearColor(flagged ? flag : sky, 1);
          renderer.clear(true, false, false);
          continue;
        }
        if (object.part === 'water') {
          const sea = new Mesh(plane, materialOf(flagged ? flag : sky.clone().multiplyScalar(SEA_SHARE), false));
          const reach = 2 * SEA_REACH * frame.camera.far;
          sea.rotation.x = LAID_FLAT_DEG * RAD;
          sea.scale.set(reach, reach, 1);
          sea.position.set(frame.camera.position[0], object.at.position[1], frame.camera.position[2]);
          placed(sea);
          continue;
        }
        const { lift, turn } = standInMove(object, frame.motionBars);
        // An object arriving or leaving in a move keeps its size and shows through by how far its glass is here.
        const here = standInHere(object);
        if (here <= 0) continue;
        let material = materialOf(flagged ? flag : new Color(PART_COLOURS[object.part] ?? OTHER_COLOUR), !flagged);
        // A strike: the part is lit by it, as far as a body is lifted and no further. No bolt is drawn: the bar that stood under
        // the box is left out until a sculpture can hold a bolt (the lead's ruling b of Dec 6, 2026, 6:14 AM MT).
        const lit = strike > 0 && STRIKE_PARTS.has(object.part) && !flagged;
        if (here < 1 || seen < 1 || lit) {
          // The body's own colour for this draw, on one kept material: paler as it fades, dimmed by the night, then lit by the strike.
          material = faceOf(material, here);
          // The vapour state: the same box, paler.
          if (here < 1 && !flagged) material.color.lerp(new Color(VAPOUR_COLOUR), standInPale(object));
          if (seen < 1) material.color.multiplyScalar(seen);
          if (lit) material.color.lerp(new Color(STRIKE_COLOUR).multiplyScalar(struck), strike);
        }
        // A cone and a sphere are flattened to the object's own plane like a slab, so the outline seen is the staged one; a ring keeps its depth.
        const shape = SHAPES[object.part];
        // A thin part is its box's corners alone: where the frame's light is turned up (a night kind), a see-through face is still a
        // bright slab, and a whole edge or a face's diagonal is a line through the type before it.
        const thin = standInThin(object) !== null;
        let mesh: Mesh | LineSegments;
        if (thin) {
          mesh = new LineSegments(corners, lineOf(material.color, here, true));
        } else mesh = new Mesh(shape ? shapes[shape] : box, material);
        mesh.position.set(object.at.position[0], object.at.position[1] + lift, object.at.position[2]);
        mesh.rotation.set(object.at.rotation[0] * RAD, object.at.rotation[1] * RAD + turn, object.at.rotation[2] * RAD, 'XYZ');
        const quiet = QUIET_SIZE_SHARES[object.part] ?? 1;
        mesh.scale.set(object.box[0] * object.at.scale[0] * quiet, object.box[1] * object.at.scale[1] * quiet, object.box[2] * object.at.scale[2] * quiet * (shape === 'ring' || FLAT_PARTS.has(object.part) ? 1 : SLAB_SHARE));
        placed(mesh);
        // A box's edges are drawn darker than its faces, as far here as the box is; a thin part is its lines already, and a flagged one is flat.
        if (!shape && !flagged && !thin) {
          const outline = new LineSegments(edges, lineOf(standInEdge(material.color), here, here < 1));
          outline.position.copy(mesh.position);
          outline.rotation.copy(mesh.rotation);
          outline.scale.copy(mesh.scale);
          outlines.push(outline);
        }
      }
      for (const outline of outlines) placed(outline);
      renderer.render(scene, camera);
      drawn = objects.length;
    },
    info: () => ({ standIn: true, drawn }),
    dispose() {
      box.dispose();
      edges.dispose();
      corners.dispose();
      for (const geometry of Object.values(shapes)) geometry.dispose();
      plane.dispose();
      for (const material of materials.values()) material.dispose();
      materials.clear();
      for (const line of [...kept.clearLines, ...kept.solidLines]) line.dispose();
      for (const row of kept.faces.values()) for (const face of row) face.dispose();
      kept.clearLines.length = 0; kept.solidLines.length = 0; kept.faces.clear();
    },
  };
}
