// LAB, scratch, never a head as it stands: what stands inside a jar of Places besides the body. The bolt from the storm's
// body to the plate (the world's own channel BY IMPORT, src/world/light/bolt.ts) and the jars' small lights (light()'s
// near lights, src/world/light/bodies.ts; a group of their own in the stated order, src/world/light/near.ts), so the
// plate and the inside of the glass take the weather's light.
import { Vector2 } from 'three';
import { createBolt } from '../light/bolt';
import { setNear, type NearLight } from '../light/bodies';
import type { PartDrawer, PartFactory } from '../index';
import type { WorldObject } from '../../core/frame';

/**
 * LAB numbers. `lights`: a kind's colour at its ball's face and where it hangs in the box (0 the floor, 1 the body's
 * base); two kinds at most (the 2:56 PM ruling, d). `bolt`: from `topShare` of the box (over 1: in the body's belly)
 * to the plate, `share` of the flash's light, `wide` of the channel's width.
 */
export const DOME_INSIDE = {
  radiusM: 0.06, times: 0.5,
  lights: {
    thunderstorm: { colour: [130, 70, 300], at: 0.6 },
    sunny: { colour: [60, 30, 9], at: 1.35 },
  } as Record<string, { colour: readonly [number, number, number]; at: number }>,
  bolt: { kinds: ['thunderstorm'], topShare: 1.12, share: 5, shape: 3, sideM: 0.02, wide: 1.6 },
} as const;

/** The jars' lights of a frame: one for each jar whose kind has one. */
function jarLights(objects: readonly WorldObject[]): NearLight[] {
  const near: NearLight[] = [];
  for (const one of objects) {
    const L = DOME_INSIDE.lights[String(one.values.kind)];
    if (L) near.push({ centreM: [one.at.position[0], one.at.position[1] + (L.at - 0.5) * one.box[1], one.at.position[2]], radiusM: DOME_INSIDE.radiusM, colour: [L.colour[0] * DOME_INSIDE.times, L.colour[1] * DOME_INSIDE.times, L.colour[2] * DOME_INSIDE.times] });
  }
  return near;
}
/** How many places the jars' lights ask for this frame (the pipeline opens the book with it). */
export const jarLightsAsked = (objects: readonly WorldObject[]): number => jarLights(objects).length;

export const domeInsidePart: PartFactory = (context): PartDrawer => {
  const bolts = new Map<string, ReturnType<typeof createBolt>>(), size = new Vector2();
  let draws = 0, lights = 0;
  return {
    // `stamp` is the frame's first pass: the lights are entered there, before any body reads them.
    passes: ['stamp', 'glass'],
    draw(pass) {
      if (pass.name === 'stamp') {
        const near = jarLights(pass.objects);
        lights = near.length;
        if (pass.shared.near) setNear(pass.shared.near, near);
        return;
      }
      draws = 0;
      for (const one of pass.objects) {
        if (!(DOME_INSIDE.bolt.kinds as readonly string[]).includes(String(one.values.kind))) continue;
        let bolt = bolts.get(one.id);
        if (!bolt) bolts.set(one.id, (bolt = createBolt()));
        const [x, y, z] = one.at.position, h = one.box[1], B = DOME_INSIDE.bolt;
        context.renderer.getDrawingBufferSize(size);
        const target = context.renderer.getRenderTarget();
        bolt.set({ seed: context.seed, startBars: B.shape, top: [x - B.sideM, y + (B.topShare - 0.5) * h, z], foot: [x + B.sideM, y - h / 2, z], share: B.share, grown: 1, exposure: 1, widthPx: target?.width ?? size.x, heightPx: target?.height ?? size.y, wide: B.wide });
        if (bolt.lit) { bolt.mirrored(false); context.renderer.render(bolt.scene, pass.camera); draws += 2; }
      }
    },
    info: () => ({ draws, triangles: 0, bodies: lights }),
    dispose() { bolts.clear(); },
  };
};
