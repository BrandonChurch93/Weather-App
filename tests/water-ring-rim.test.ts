// The water's: the ring that opens from a plate's rim as its pillar's crown breaks the sea (the lead's ruling D1798, LAB ONLY).
// The stage says which pillars cross (src/motion/settings.ts, CROSSING_KEY); the ring's clock is the pillar's share over the sea.
import { describe, expect, it } from 'vitest';
import { BufferAttribute, InstancedBufferGeometry, ShaderMaterial, type Mesh } from 'three';
import { CROSSING_KEY } from '../src/motion/settings';
import { MOTION } from '../src/world/shared/motion';
import { crossKeep, crossingsOf, footRings } from '../src/world/water/feet';
import { RING_STRIDE } from '../src/world/water/rings';
import { FEET, RINGS } from '../src/world/water/settings';
import { RING_FRAG } from '../src/world/water/shaders';

const C = FEET.cross, tall = 0.3;
// A pillar 0.1 m wide and 0.3 m tall with the share `over` of its height above the resting water, and a plate 0.06 m wide over it.
const pillar = (over: number, word?: number, x = 0) => ({ part: 'pillars', at: { position: [x, tall * (over - 0.5), 0] as const, scale: [1, 1, 1] as const }, box: [0.1, tall, 0.1] as const, ...(word === undefined ? {} : { values: { [C.key]: word } }) });
const plate = (x = 0) => ({ part: C.plates, at: { position: [x, -0.01, 0] as const, scale: [1, 1, 1] as const }, box: [0.06, 0.004, 0.06] as const });

describe('the ring from the plate\'s rim (D1798, LAB)', () => {
  it('reads the stage\'s own word and no frame number', () => {
    expect(C.key).toBe(CROSSING_KEY);
  });

  it('draws nothing where the stage says nothing: at rest a pillar has no crossing', () => {
    expect(crossingsOf([pillar(0.1), plate()])).toEqual([]);
    expect(crossingsOf([pillar(0.1, 0), plate()])).toEqual([]);
    expect(crossingsOf([{ ...pillar(0.1, 1), part: 'hour-sculptures' }, plate()])).toEqual([]);
  });

  it('opens from the plate\'s rim, and from the pillar\'s own where no plate stands over it', () => {
    expect(crossingsOf([pillar(0.1, 1), plate()])[0]!.r).toBeCloseTo(0.03, 9);
    expect(crossingsOf([pillar(0.1, 1), plate(0.5)])[0]!.r).toBeCloseTo(0.05, 9);
    expect(crossingsOf([pillar(0.1, 1, 0.5), plate(0), plate(0.5)])[0]).toMatchObject({ x: 0.5, z: 0 });
  });

  it('is never whole in one frame: it comes in with the crown, is whole by inBy, and is gone where the feet\'s rings have grown', () => {
    const at = (over: number) => crossingsOf([pillar(over, 1), plate()])[0]?.tall ?? 0;
    expect(at(0)).toBe(0);
    // MEASURED Dec 14, 2026 on the stage's lab 3ff1ec73e (iPad, Now into This Week): the share over the sea is 0.004 on the first frame
    // of the crown and 0.026 four frames on.
    expect(at(0.004)).toBeGreaterThan(0); expect(at(0.004)).toBeLessThan(0.25);
    for (let over = 0; over < C.inBy; over += 0.004) expect(at(over + 0.004) - at(over)).toBeLessThan(0.5);
    expect(at(C.inBy)).toBe(1); expect(at(C.outFrom)).toBe(1);
    for (let over = C.outFrom; over < C.outBy; over += 0.01) expect(at(over + 0.01)).toBeLessThanOrEqual(at(over));
    expect(at(C.outBy)).toBe(0); expect(at(1)).toBe(0);
    // The stage's word scales it: a half word, a half ring.
    expect(crossingsOf([pillar(0.1, 0.5), plate()])[0]!.tall).toBeCloseTo(0.5, 9);
  });

  it('runs on the share over the sea: a taller crown, an older ring, mirrored on the way back', () => {
    const age = (over: number) => crossingsOf([pillar(over, 1), plate()])[0]!.age;
    expect(age(0.1)).toBeCloseTo(0.1 * C.ageSByShare, 9); expect(age(0.2)).toBeGreaterThan(age(0.1));
  });

  it('keeps each ring to its own foot: it thins along the row and is nothing at the midline to its nearest neighbour (D1882 (a))', () => {
    expect(crossKeep([])).toEqual([0, 0, 0, 0]); expect(crossKeep([{ x: 1, z: 2 }])).toEqual([0, 0, 0, 0]);
    const keep = crossKeep([{ x: 0, z: 0 }, { x: 0.08, z: 0 }, { x: 0.3, z: 0 }]);
    expect(keep[0]).toBeCloseTo(1, 9); expect(keep[1]).toBeCloseTo(0, 9); expect(keep[3]).toBeCloseTo(0.04, 9); expect(keep[2]).toBeCloseTo(0.04 * C.keepFrom, 9);
    expect(C.keepFrom).toBeGreaterThan(0); expect(C.keepFrom).toBeLessThan(1);
    // The ring's program cuts by it, and only where a copy hands it over: the rain's and the feet's copies hold none.
    expect(RING_FRAG).toContain('float keep = uKeep.w > 0.0 ? 1.0 - smoothstep(uKeep.z, uKeep.w, abs(dot(vP, uKeep.xy))) : 1.0;');
    const quad = new InstancedBufferGeometry().setIndex([0, 1, 2]).setAttribute('position', new BufferAttribute(new Float32Array(9), 3));
    const rings = footRings(new ShaderMaterial({ uniforms: { uRingPad: { value: 0.01 } } }), quad as never, 8, MOTION.S, 'ipad');
    const cross = (rings.mesh.children[0] as Mesh<InstancedBufferGeometry, ShaderMaterial>).material.uniforms;
    expect((rings.mesh as Mesh<InstancedBufferGeometry, ShaderMaterial>).material.uniforms.uKeep).toBeUndefined();
    rings.stand([pillar(0.1, 1, 0), pillar(0.1, 1, 0.08), plate(0), plate(0.08)] as never);
    expect(cross.uKeep!.value.toArray()[3]).toBeCloseTo(0.04, 6);
    rings.stand([pillar(0.1, 1, 0), plate(0)] as never);
    expect(cross.uKeep!.value.toArray()).toEqual([0, 0, 0, 0]);
    rings.dispose();
  });

  it('stamps a packet of its own with no hollow, and none at all with no crossing or in reduced motion', () => {
    const quad = new InstancedBufferGeometry().setIndex([0, 1, 2]).setAttribute('position', new BufferAttribute(new Float32Array(9), 3));
    const rings = footRings(new ShaderMaterial({ uniforms: { uRingPad: { value: 0.01 } } }), quad as never, 8, MOTION.S, 'ipad');
    const child = rings.mesh.children[0] as Mesh<InstancedBufferGeometry, ShaderMaterial>, u = child.material.uniforms;
    expect(u.uHollowDepth!.value).toBe(0); expect(u.uCrestGap!.value).toBe(C.crestGapM); expect(u.uCrestGap!.value).toBeLessThan(FEET.crestGapM);
    rings.stand([pillar(0.1), plate()] as never); rings.at(0.25);
    expect(child.geometry.instanceCount).toBe(0);
    rings.stand([pillar(0.1, 1), plate()] as never); rings.at(0.25);
    expect(child.geometry.instanceCount).toBe(1);
    const stamp = Array.from((child.geometry.getAttribute('aRing').array as Float32Array).slice(0, RING_STRIDE));
    expect(stamp[2]).toBeCloseTo(0.1 * C.ageSByShare + (0.03 - RINGS.frontStartM) / RINGS.speedMS, 5);
    expect(stamp[3]).toBeGreaterThan(0); expect(stamp[3]).toBeLessThanOrEqual(1); // a near stamp's size at most: never the hollow's class
    rings.stand([pillar(0.1, 1), plate()] as never, true); rings.at(0.25);
    expect(child.geometry.instanceCount).toBe(0);
    rings.dispose();
  });
});
