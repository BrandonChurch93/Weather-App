// Fault 161 (the lead's order of Dec 6, 2026, 10:57 PM MT): the stand-in drawer made a line's material for every box
// at every draw, and a copy of a face's material for every body that fades, and freed them after the draw. With the
// last material of a kind freed, three.js frees its program, so every live frame with a stand-in in it compiled a
// program again. The materials are kept by the drawer and set: a second draw of a frame hands the renderer the very
// materials of the first, none is made and none is freed until the drawer is.
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import type { Camera, Material, Object3D, Scene, WebGLRenderer } from 'three';
import type { WorldFrame, WorldObject } from '../src/core/frame';
import { createStandInDrawer } from '../src/world/standin';

interface Seen { is: string; id: number; colour: number; opacity: number; clear: boolean; depthWrite: boolean }

/** A renderer that keeps the materials it is handed, and counts every one of them that is freed. */
function keeper(): { renderer: WebGLRenderer; last: () => Seen[]; all: () => Set<Material>; freed: () => number } {
  let last: Seen[] = [];
  let freed = 0;
  const all = new Set<Material>();
  const renderer = {
    setClearColor() {},
    clear() {},
    render(scene: Scene) {
      last = scene.children.map((child: Object3D, n) => {
        const material = (child as unknown as { material: Material & { color: { getHex(): number } } }).material;
        if (!all.has(material)) { all.add(material); material.addEventListener('dispose', () => { freed += 1; }); }
        return { is: `${child.type} ${n}`, id: material.id, colour: material.color.getHex(), opacity: material.opacity, clear: material.transparent, depthWrite: material.depthWrite };
      });
    },
  } as unknown as WebGLRenderer;
  return { renderer, last: () => last, all: () => all, freed: () => freed };
}

const object = (part: string, x: number, more: Partial<WorldObject> = {}): WorldObject =>
  ({ id: `${part}-${x}`, part, box: [1, 1, 1], at: { position: [x, 0, 0], rotation: [0, 0, 0], scale: [1, 1, 1] }, values: {}, ...more }) as unknown as WorldObject;
const passing = (opacity: number): Partial<WorldObject> => ({ arrival: { opacity, glass: 1, vapour: 0 } }) as Partial<WorldObject>;

const frame = { format: { diagnostic: null }, worldMs: 0, place: { utcOffsetMinutes: 0 }, camera: { far: 100, position: [0, 0, 5] }, motionBars: 25, events: [] } as unknown as WorldFrame;
const camera = {} as Camera;
// A night's light: every body is dimmed, so every body takes a material of its own for the draw.
const night = { behind: null, mirror: null, light: { sunAltitudeDeg: -30 } };

// Three boxes of three colours, and two passing through a move (see-through).
const OBJECTS = [object('glass', 0), object('rain', 1), object('platforms', 2), object('pillars', 3, passing(0.5)), object('domes', 4, passing(0.25))];

describe('the stand-in drawer keeps its materials', () => {
  for (const [name, shared] of [['by day', undefined], ['under a night\'s light, where every body takes its own', night]] as const) {
    it(`${name}: a second and a third draw hand the renderer the first draw's materials, and none is freed`, () => {
      const { renderer, last, all, freed } = keeper();
      const drawer = createStandInDrawer({ renderer, config: {} as never, seed: 1 });
      drawer.draw({ frame, objects: OBJECTS, camera, shared } as never);
      const first = last();
      const made = all().size;
      expect(first.length).toBeGreaterThanOrEqual(OBJECTS.length);
      for (let n = 0; n < 2; n++) {
        drawer.draw({ frame, objects: OBJECTS, camera, shared } as never);
        expect(last()).toEqual(first);
      }
      expect(all().size).toBe(made);
      expect(freed()).toBe(0);
      drawer.dispose();
      expect(freed()).toBe(made);
    });
  }

  it('sets a kept material anew at every draw: what a used drawer hands over is what a fresh one does', () => {
    const used = keeper();
    const drawer = createStandInDrawer({ renderer: used.renderer, config: {} as never, seed: 1 });
    // Another picture first, with more bodies passing and other shares: the rows hold more than the next draw takes.
    drawer.draw({ frame, objects: [object('domes', 0, passing(0.9)), object('pillars', 1, passing(0.1)), object('arch', 2, passing(0.6)), ...OBJECTS].reverse(), camera, shared: night } as never);
    drawer.draw({ frame, objects: OBJECTS, camera } as never);
    const fresh = keeper();
    createStandInDrawer({ renderer: fresh.renderer, config: {} as never, seed: 1 }).draw({ frame, objects: OBJECTS, camera } as never);
    const look = (seen: Seen[]) => seen.map(({ is, colour, opacity, clear, depthWrite }) => ({ is, colour, opacity, clear, depthWrite }));
    expect(look(used.last())).toEqual(look(fresh.last()));
    expect(used.freed()).toBe(0);
  });

  it('by the text: no material is made in a draw but through the two rows, and none is freed there', () => {
    const src = readFileSync(join(__dirname, '..', 'src', 'world', 'standin', 'index.ts'), 'utf8');
    const draw = src.slice(src.indexOf('    draw({ frame, objects, camera, shared }) {'), src.indexOf('    info: () => ({ standIn: true, drawn }),'));
    expect(draw.match(/new LineBasicMaterial\(/g)?.length).toBe(1);
    expect(draw.match(/new MeshBasicMaterial\(/g)?.length).toBe(1);
    expect(draw).not.toContain('material.clone()');
    expect(draw).not.toContain('.dispose()');
  });
});
