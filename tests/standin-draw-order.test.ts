// The stand-ins' order of drawing is the frame's own (the lead's mend order of Dec 5, 2026): a drawer's first draw of a frame and
// every later draw of it hand the renderer the same order. The renderer draws solid things by `renderOrder`, then by the order
// their materials were made; a box's material is made once and kept, an edge's on every draw, so with no `renderOrder` the first
// draw drew each box's edges before the next box and every later draw drew them after all the boxes. The page proof of the same,
// in pixels, is `tests/standin-first-draw.mjs`.
import { describe, expect, it } from 'vitest';
import type { Camera, Object3D, Scene, WebGLRenderer } from 'three';
import type { WorldFrame, WorldObject } from '../src/core/frame';
import { createStandInDrawer } from '../src/world/standin';

interface Drawn { is: string; order: number; made: number; clear: boolean }

/** A renderer that keeps what it is handed. */
function keeper(): { renderer: WebGLRenderer; last: () => Drawn[] } {
  let last: Drawn[] = [];
  const renderer = {
    setClearColor() {},
    clear() {},
    render(scene: Scene) {
      last = scene.children.map((child: Object3D, n) => {
        const material = (child as unknown as { material: { id: number; transparent: boolean } }).material;
        return { is: `${child.type} ${n}`, order: child.renderOrder, made: material.id, clear: material.transparent };
      });
    },
  } as unknown as WebGLRenderer;
  return { renderer, last: () => last };
}

/** The order the renderer draws solid things in: by `renderOrder`, then by the order their materials were made. */
const solidOrder = (drawn: Drawn[]): string[] =>
  drawn.filter((one) => !one.clear).sort((a, b) => a.order - b.order || a.made - b.made).map((one) => one.is);

const object = (part: string, x: number, more: Partial<WorldObject> = {}): WorldObject =>
  ({ id: `${part}-${x}`, part, box: [1, 1, 1], at: { position: [x, 0, 0], rotation: [0, 0, 0], scale: [1, 1, 1] }, values: {}, ...more }) as unknown as WorldObject;

const frame = { format: { diagnostic: null }, worldMs: 0, place: { utcOffsetMinutes: 0 }, camera: { far: 100, position: [0, 0, 5] }, motionBars: 25, events: [] } as unknown as WorldFrame;
const camera = {} as Camera;

// Three boxes of three colours (three kept materials), and one that is passing through a move (see-through).
const OBJECTS = [object('glass', 0), object('rain', 1), object('platforms', 2), object('pillars', 3, { arrival: { opacity: 0.5, glass: 1, vapour: 0 } } as Partial<WorldObject>)];

describe('the order the stand-ins are drawn in', () => {
  it('is the same on a drawer\'s first draw of a frame and on every later one', () => {
    const { renderer, last } = keeper();
    const drawer = createStandInDrawer({ renderer, config: {} as never, seed: 1 });
    drawer.draw({ frame, objects: OBJECTS, camera } as never);
    const first = solidOrder(last());
    drawer.draw({ frame, objects: OBJECTS, camera } as never);
    const second = solidOrder(last());
    drawer.draw({ frame, objects: OBJECTS, camera } as never);
    expect(first.length).toBe(6);
    expect(second).toEqual(first);
    expect(solidOrder(last())).toEqual(first);
  });

  it('is the frame\'s list: every solid shape, then every solid edge line; no two share a place', () => {
    const { renderer, last } = keeper();
    createStandInDrawer({ renderer, config: {} as never, seed: 1 }).draw({ frame, objects: OBJECTS, camera } as never);
    const solid = last().filter((one) => !one.clear);
    expect(new Set(solid.map((one) => one.order)).size).toBe(solid.length);
    const shapes = solid.filter((one) => one.is.startsWith('Mesh')).map((one) => one.order);
    const lines = solid.filter((one) => one.is.startsWith('LineSegments')).map((one) => one.order);
    expect(shapes).toEqual([1, 2, 3]);
    expect(lines).toEqual([4, 5, 6]);
  });

  it('leaves a see-through stand-in to the renderer\'s far to near order', () => {
    const { renderer, last } = keeper();
    createStandInDrawer({ renderer, config: {} as never, seed: 1 }).draw({ frame, objects: OBJECTS, camera } as never);
    const clear = last().filter((one) => one.clear);
    expect(clear.length).toBe(2);
    expect(clear.every((one) => one.order === 0)).toBe(true);
  });

  it('does not depend on what the drawer drew before', () => {
    const { renderer, last } = keeper();
    const drawer = createStandInDrawer({ renderer, config: {} as never, seed: 1 });
    // Another picture first: its colours' materials are made in another order.
    drawer.draw({ frame, objects: [...OBJECTS].reverse(), camera } as never);
    drawer.draw({ frame, objects: OBJECTS, camera } as never);
    const after = solidOrder(last());
    const fresh = keeper();
    createStandInDrawer({ renderer: fresh.renderer, config: {} as never, seed: 1 }).draw({ frame, objects: OBJECTS, camera } as never);
    expect(after).toEqual(solidOrder(fresh.last()));
  });
});
