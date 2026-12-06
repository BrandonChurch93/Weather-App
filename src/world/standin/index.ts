// STAND-IN. The stand-in drawer (kit/03-METHOD.md, The parts register and
// fallback chain): every part with no built drawer is drawn here as a plain
// unlit shape of its box (a thin slab, or a cone, a sphere or a ring where `SHAPES` names one), turning or bobbing as a formula of motion time; the
// sea is one flat plane and the sky one flat colour that follows the hour.
// Every part it draws is listed in parts/PARTS.json against this file.
//
// It keeps one box, one plane and one material; everything a pixel depends on
// is set again from the `WorldFrame` on every draw.

import { BoxGeometry, BufferAttribute, type BufferGeometry, Color, ConeGeometry, EdgesGeometry, LineBasicMaterial, LineSegments, Mesh, MeshBasicMaterial, PlaneGeometry, Scene, SphereGeometry, TorusGeometry } from 'three';
import { STANDINS_COLOUR } from '../../app/settings';
import type { WorldFrame, WorldObject } from '../../core/frame';
import { MINUTES_PER_DAY } from '../../core/settings';
import { minutesOfLocalDay } from '../../core/time';
import type { PartContext, PartDrawer } from '../index';
import { BOB_SHARE, EDGE_SHARE, FACE_SHARES, FLAT_PARTS, LOOP_BARS, MOVES, OTHER_COLOUR, PART_COLOURS, QUIET_SIZE_SHARES, RING_TUBE_SHARE, ROUND_SHADES, ROUND_STEPS, SEA_REACH, SEA_SHARE, SHAPES, SKY_NIGHT, SKY_NOON, SLAB_SHARE, STRIKE_BOLT, STRIKE_COLOUR, STRIKE_EVENT, STRIKE_PARTS, THIN_SEEN_SHARES, TUBE_STEPS, VAPOUR_COLOUR, VAPOUR_SEEN_SHARE } from './settings';

/** Flags the stand-in drawer for the stand-in count and the `standins` view. */
export const STAND_IN_DRAWER = true;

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

/**
 * How much of a stand-in is seen: whole, or during a move its opacity times how far it is here, as clear glass or as the vapour
 * standing in its outline (`VAPOUR_SEEN_SHARE` of whole at full vapour). So at the half of a kind's change, where the glass is
 * all vapour, the stand-in is still there, and no frame of a move is empty of its hero. A thin part (`THIN_SEEN_SHARES`) is seen
 * at its share of that.
 */
export function standInHere(object: WorldObject): number {
  const thin = THIN_SEEN_SHARES[object.part] ?? 1;
  if (!object.arrival) return thin;
  const vapour = Math.min(1, Math.max(0, object.arrival.vapour)) * VAPOUR_SEEN_SHARE;
  return thin * Math.min(1, Math.max(0, object.arrival.opacity * Math.max(object.arrival.glass, vapour)));
}

/** How far a stand-in's colour is the vapour's pale one: by the vapour in its outline where its glass is not clear, 0 to 1. */
export function standInPale(object: WorldObject): number {
  if (!object.arrival) return 0;
  return Math.min(1, Math.max(0, object.arrival.vapour * (1 - object.arrival.glass)));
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
  let drawn = 0;

  return {
    draw({ frame, objects, camera }) {
      if (objects.length === 0) return;
      const flagged = frame.format.diagnostic === 'standins';
      const flag = new Color(STANDINS_COLOUR);
      const sky = skyColour(frame);
      const scene = new Scene();
      const passing: MeshBasicMaterial[] = [];
      const lining: LineBasicMaterial[] = [];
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
        if (here < 1) {
          material = material.clone();
          // A thin part is its box's lines alone: where the frame's light is turned up (a night kind), a see-through face is still a
          // bright slab, and lines hide nothing.
          material.wireframe = object.part in THIN_SEEN_SHARES;
          material.transparent = true;
          material.opacity = here;
          // The vapour state: the same box, paler.
          if (!flagged) material.color.lerp(new Color(VAPOUR_COLOUR), standInPale(object));
          material.depthWrite = false;
          passing.push(material);
        }
        // A strike: the part is lit by it, and the bolt stands under its box.
        if (strike > 0 && STRIKE_PARTS.has(object.part) && !flagged) {
          const lit = material.clone();
          lit.color.lerp(new Color(STRIKE_COLOUR), strike);
          passing.push(lit);
          material = lit;
          const tall = object.box[1] * object.at.scale[1];
          const across = object.box[0] * object.at.scale[0] * STRIKE_BOLT.widthShare;
          const bolt = new Mesh(box, materialOf(new Color(STRIKE_COLOUR), false));
          bolt.position.set(object.at.position[0], object.at.position[1] + lift - tall * HALF * (1 + STRIKE_BOLT.lengthShare), object.at.position[2]);
          bolt.scale.set(across, tall * STRIKE_BOLT.lengthShare, across);
          placed(bolt);
        }
        // A cone and a sphere are flattened to the object's own plane like a slab, so the outline seen is the staged one; a ring keeps its depth.
        const shape = SHAPES[object.part];
        const mesh = new Mesh(shape ? shapes[shape] : box, material);
        mesh.position.set(object.at.position[0], object.at.position[1] + lift, object.at.position[2]);
        mesh.rotation.set(object.at.rotation[0] * RAD, object.at.rotation[1] * RAD + turn, object.at.rotation[2] * RAD, 'XYZ');
        const quiet = QUIET_SIZE_SHARES[object.part] ?? 1;
        mesh.scale.set(object.box[0] * object.at.scale[0] * quiet, object.box[1] * object.at.scale[1] * quiet, object.box[2] * object.at.scale[2] * quiet * (shape === 'ring' || FLAT_PARTS.has(object.part) ? 1 : SLAB_SHARE));
        placed(mesh);
        // A box's edges are drawn darker than its faces, as far here as the box is; a thin part is its lines already, and a flagged one is flat.
        if (!shape && !flagged && !material.wireframe) {
          const line = new LineBasicMaterial({ color: standInEdge(material.color), transparent: here < 1, opacity: here, depthWrite: false });
          lining.push(line);
          const outline = new LineSegments(edges, line);
          outline.position.copy(mesh.position);
          outline.rotation.copy(mesh.rotation);
          outline.scale.copy(mesh.scale);
          outlines.push(outline);
        }
      }
      for (const outline of outlines) placed(outline);
      renderer.render(scene, camera);
      for (const material of passing) material.dispose();
      for (const line of lining) line.dispose();
      drawn = objects.length;
    },
    info: () => ({ standIn: true, drawn }),
    dispose() {
      box.dispose();
      edges.dispose();
      for (const geometry of Object.values(shapes)) geometry.dispose();
      plane.dispose();
      for (const material of materials.values()) material.dispose();
      materials.clear();
    },
  };
}
