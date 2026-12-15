// The pillars' bubbles (kit/spec/MOTION.md 7.4: "Bubbles rise inside each pillar", "A bubble climbs in 3 beats";
// approved 03: fine soft specks, thick along both walls and into the dome, warm by the lit wall and less warm by the
// other). The lead's rulings of Dec 7, 2026, 11:13 PM and 11:49 PM MT and of Dec 8, 12:22 AM MT: a shader material of
// the rain's own and one draw, no points object; no speck where the pillar's glass is not; the colour from light()'s
// sun and zenith alone; the births even through the loop; no image in the sea; half the count under reduced motion.
import { readFileSync } from 'node:fs';
import type { Camera, InstancedBufferGeometry, Mesh, Scene, WebGLRenderer } from 'three';
import { describe, expect, it } from 'vitest';
import { parseAddress } from '../src/app/address';
import type { AppConfig } from '../src/core/config';
import type { WorldFormat, WorldObject } from '../src/core/frame';
import { stageFrame } from '../src/scenes';
import { FIRST_PLACE_AT } from '../src/scenes/settings';
import { MOTION } from '../src/world/shared/motion';
import { publishGlass } from '../src/world/glass/dress';
import type { PartPass } from '../src/world/index';
import { bubbleAt, createBubblesDrawer, crownOut, snowBox } from '../src/world/weather/parts';
import { BUBBLES } from '../src/world/weather/settings';
import { BUBBLE_FRAG, BUBBLE_VERT } from '../src/world/weather/shaders';
import { slotsAlone } from '../src/world/weather/slots';

const config = JSON.parse(readFileSync('config/showcase.json', 'utf8')) as AppConfig;
const B = BUBBLES, BEAT_S = config.motion.liveBeatSeconds, LOOP_S = MOTION.loopBars * MOTION.beatsPerBar * BEAT_S;
const slots = slotsAlone(config.seed, B.pool, B.slots, undefined, 'week.bubbles');
const text = readFileSync('src/world/weather/parts.ts', 'utf8');
const drawer = text.slice(text.indexOf('export function createBubblesDrawer'), text.indexOf('export function emberAt'));
// The bubbles' own lines of their vertex text, after the guard and the light's text it reads (ENV, the light's seat's).
const OWN_VERT = BUBBLE_VERT.slice(BUBBLE_VERT.indexOf('attribute vec3 aAt'));
const law = text.slice(text.indexOf('export function bubbleAt'), text.indexOf('export function createBubblesDrawer'));

/** A screen's frame as the stage hands it on Desktop, at the loop's start. */
const frameOf = (route: string) => {
  const at = config.sizes.desktop;
  const format: WorldFormat = { layout: 'desktop', width: at.width, height: at.height, pixelRatio: 1, tier: 'final', capture: true, diagnostic: null };
  return stageFrame({ address: parseAddress(`/${route}?size=desktop`, config), format, motionBars: 0, worldMs: Date.parse(config.showcase.moment), place: { id: 'denver-co', ...FIRST_PLACE_AT, utcOffsetMinutes: -360 }, values: null, config });
};
/** This Week's pillars as the stage hands them on Desktop: the objects of the part the specks stand in. */
const pillars: WorldObject[] = frameOf('week').objects.filter((object) => object.part === 'pillars');
const highOf = (object: WorldObject): number => object.box[1] * object.at.scale[1];
/** The specks a pillar holds at a share of the loop, as the drawer reads them: its count by its height, spread over the pool. */
const specksOf = (pillar: number, loop: number, k = 1) => {
  const object = pillars[pillar]!, box = snowBox(object), highM = highOf(object), count = Math.min(Math.round(B.perM * highM * k), slots.length);
  const out = [];
  for (let id = 0; id < count; id++) {
    const now = bubbleAt(slots[Math.floor((id * slots.length) / count)]!, pillar, loop, LOOP_S, BEAT_S, box, highM);
    if (now) out.push(now);
  }
  return out;
};

describe("the pillars' bubbles", () => {
  it('stand in the stage\'s own pillars: seven of them, each with the round top the specks\' dome is read from', () => {
    expect(pillars.length).toBe(7);
    // The dome the wall closes by is half the pillar's width high: the stage's top is round by its whole share.
    for (const object of pillars) expect(object.values.round).toBe(1);
    // The specks have no object of their own: the drawer and its rule of when it draws read the frame's pillars, one way.
    expect(text).toContain('const pillarsOf = (frame: WorldFrame): WorldObject[] => frame.objects.filter((object) => object.part === \'pillars\');');
    expect(drawer).toContain('pillarsOf(frame).forEach(');
    expect(drawer).not.toContain('pass.objects');
    expect(text).toContain("register('pillar-bubbles', createBubblesDrawer, (frame) => pillarsOf(frame).length > 0);");
  });

  it('climb in 3 beats from the foot to the dome\'s crown, only upward, and are gone between two climbs', () => {
    expect(B.climbBeats).toBe(3);
    const object = pillars[3]!, box = snowBox(object), highM = highOf(object), climbS = B.climbBeats * BEAT_S;
    for (const slot of slots.slice(0, 60)) {
      // The slot's first birth after the loop's start, and its climb in 30 steps.
      const born = slot.birth + 3 * B.pillar, at = (share: number) => bubbleAt(slot, 3, born + (share * climbS) / LOOP_S, LOOP_S, BEAT_S, box, highM);
      let last = -Infinity;
      for (let i = 0; i <= 30; i++) {
        const now = at(0.001 + 0.998 * (i / 30));
        expect(now).not.toBeNull();
        expect(now!.y).toBeGreaterThan(last); last = now!.y;
      }
      expect(at(0.001)!.y - (box.top - highM)).toBeLessThan(0.002 * highM); expect(at(0.001)!.y).toBeGreaterThanOrEqual(box.top - highM);
      expect(last).toBeLessThanOrEqual(box.top); expect(last).toBeGreaterThan(box.top - 0.002 * highM);
      expect(at(1.001)).toBeNull();
    }
  });

  it('never leave the glass: inside the round wall, under the dome, over the foot, on every pillar through the loop', () => {
    for (let pillar = 0; pillar < pillars.length; pillar++) {
      const box = snowBox(pillars[pillar]!), highM = highOf(pillars[pillar]!), half = box.w / 2;
      for (const loop of [0, 0.13, 0.37, 0.5, 0.71, 0.96]) for (const now of specksOf(pillar, loop)) {
        const out = Math.hypot(now.x - box.x, now.z - box.z), overLine = now.y - (box.top - half);
        expect(now.y).toBeGreaterThanOrEqual(box.top - highM); expect(now.y).toBeLessThanOrEqual(box.top);
        expect(out).toBeLessThanOrEqual(half * B.inner + 1e-12);
        if (overLine > 0) expect(Math.hypot(out, overLine)).toBeLessThanOrEqual(half + 1e-12);
      }
    }
    // And some do rise into the dome (approved 03 has them there).
    const box = snowBox(pillars[3]!);
    expect(specksOf(3, 0.25).filter((now) => now.y > box.top - box.w / 2).length).toBeGreaterThan(20);
  });

  it('crowd to the two walls the eye sees, a few left across the face, and as many by one wall as by the other', () => {
    const all = pillars.flatMap((_, pillar) => specksOf(pillar, 0.25));
    const byWall = all.filter((now) => Math.abs(now.across) > 0.8).length / all.length, left = all.filter((now) => now.across < 0).length / all.length;
    expect(byWall).toBeGreaterThan(0.6); expect(byWall).toBeLessThan(0.95);
    expect(left).toBeGreaterThan(0.45); expect(left).toBeLessThan(0.55);
    expect(B.rim).toBeGreaterThan(1);
  });

  it('are born evenly through the loop: the count in the air and in each third of a pillar holds at every instant', () => {
    const object = pillars[3]!, box = snowBox(object), highM = highOf(object);
    const thirds = (loop: number) => { const got = [0, 0, 0]; for (const now of specksOf(3, loop)) got[Math.min(Math.floor(((now.y - box.top + highM) / highM) * 3), 2)]! += 1; return got; };
    const at = [0, 0.125, 0.25, 0.5, 0.75, 0.999].map(thirds);
    for (const band of [0, 1, 2]) {
      const counts = at.map((got) => got[band]!), mean = counts.reduce((a, b) => a + b, 0) / counts.length;
      for (const count of counts) { expect(count).toBeGreaterThan(mean * 0.85); expect(count).toBeLessThan(mean * 1.15); }
    }
  });

  it('are slots: the same again a loop on, the picture at the loop\'s end the picture at its start, and no pillar the pattern of its neighbour', () => {
    const object = pillars[2]!, box = snowBox(object), highM = highOf(object);
    for (const slot of slots.slice(0, 200)) for (const loop of [0, 0.3, 0.77]) {
      const now = bubbleAt(slot, 2, loop, LOOP_S, BEAT_S, box, highM), again = bubbleAt(slot, 2, loop + 1, LOOP_S, BEAT_S, box, highM);
      expect(again === null).toBe(now === null);
      if (now && again) for (const key of ['x', 'y', 'z', 'wideM', 'light'] as const) expect(again[key]).toBeCloseTo(now[key], 9);
    }
    const same = slots.slice(0, 200).filter((slot) => {
      const a = bubbleAt(slot, 2, 0.3, LOOP_S, BEAT_S, box, highM), b = bubbleAt(slot, 3, 0.3, LOOP_S, BEAT_S, box, highM);
      return a && b && Math.abs(a.y - b.y) < 1e-6;
    }).length;
    expect(same).toBeLessThan(5);
    expect(law).not.toMatch(/Math\.random|Date\.|performance\./);
    expect(drawer).not.toMatch(/Math\.random|Date\.|performance\./);
  });

  it('are a fine dust of unequal light: a speck 0.3 to 0.72 mm wide, 6,400 of them for a metre of a pillar, most of them small and faint', () => {
    const all = specksOf(3, 0.25);
    for (const now of all) { expect(now.wideM).toBeGreaterThanOrEqual(B.sizeM[0]); expect(now.wideM).toBeLessThanOrEqual(B.sizeM[1]); expect(now.light).toBeLessThanOrEqual(B.light[1]); }
    // The lead's ruling of Dec 8, 2026, 6:17 AM MT on the lab cell beside approved 03: twice the count at 0.6 of the size, the same on every layout.
    expect(B.sizeM[0]).toBe(0.0003); expect(B.sizeM[1]).toBe(0.00072); expect(B.perM).toBe(6400);
    const inAir = pillars.reduce((sum, _, pillar) => sum + specksOf(pillar, 0.25).length, 0);
    expect(inAir).toBeGreaterThan(9500); expect(inAir).toBeLessThanOrEqual(B.most);
    const mid = (B.sizeM[0] + B.sizeM[1]) / 2;
    expect(all.filter((now) => now.wideM < mid).length / all.length).toBeGreaterThan(0.75);
  });

  it('are half as many under reduced motion (MOTION 7.3, read for the pillars as well), by the drawer\'s own count', () => {
    expect(B.reducedK).toBe(0.5);
    expect(drawer).toContain('frame.reducedMotion === true ? B.reducedK : 1');
    const whole = pillars.reduce((sum, _, pillar) => sum + specksOf(pillar, 0.25).length, 0), half = pillars.reduce((sum, _, pillar) => sum + specksOf(pillar, 0.25, B.reducedK).length, 0);
    expect(half / whole).toBeGreaterThan(0.48); expect(half / whole).toBeLessThan(0.52);
    // No pillar asks for more than the pool holds or the one buffer keeps, at either count.
    for (const object of pillars) expect(Math.round(B.perM * highOf(object))).toBeLessThanOrEqual(B.pool);
    expect(pillars.reduce((sum, object) => sum + Math.min(Math.round(B.perM * highOf(object)), B.pool), 0)).toBeLessThanOrEqual(B.most);
  });

  it('are one draw of the rain\'s own shader material after the glass, with no points object and no image in the sea', () => {
    expect(B.pass).toBe('front');
    expect(drawer).toContain('passes: [B.pass]');
    expect(drawer.match(/new ShaderMaterial\(/g)?.length).toBe(1);
    expect(drawer.match(/context\.renderer\.render\(/g)?.length).toBe(1);
    expect(drawer).not.toMatch(/\bPoints\b|PointsMaterial|MeshBasicMaterial|MeshStandardMaterial|LineBasicMaterial/);
    expect(BUBBLE_VERT.indexOf('attribute vec3 aAt')).toBeGreaterThan(0);
    expect(BUBBLE_VERT + BUBBLE_FRAG).not.toMatch(/gl_PointSize|gl_PointCoord/);
    // Nothing made after the door: one geometry, one material, no key that moves with a level or a share.
    expect(drawer.match(/new InstancedBufferGeometry\(/g)?.length).toBe(1);
    expect(drawer).not.toMatch(/new Map\(|\.clone\(\)/);
    expect(drawer).toContain('warmBuffers(');
  });

  it('draw nothing on a frame that holds no pillar (another screen, the opening before they arrive), and once where pillars stand', () => {
    // The drawer itself, on a renderer that only counts what it is asked to draw and how many specks the ask holds; the
    // frame's light as the pipeline publishes it.
    const asked: number[] = [];
    const renderer = { render: (scene: Scene) => { asked.push(((scene.children[0] as Mesh).geometry as InstancedBufferGeometry).instanceCount); } } as unknown as WebGLRenderer;
    const specks = createBubblesDrawer({ renderer, config, seed: config.seed }), told = () => specks.info!() as { part: string; shown: number; draws: number };
    const passOf = (frame: ReturnType<typeof frameOf>): PartPass => ({ name: B.pass, frame, objects: [], camera: {} as Camera }) as unknown as PartPass;
    const now = frameOf('now'), week = frameOf('week');
    expect(now.objects.filter((object) => object.part === 'pillars')).toEqual([]);
    // No frame being drawn yet (no light published): nothing, and nothing made.
    specks.draw(passOf(week));
    expect(asked).toEqual([]);
    publishGlass(renderer, {});
    // A FRAME THAT HOLDS NO PILLAR ASKS FOR NOTHING, the first frame of all too (the lead's ruling of Dec 8, 2026,
    // 11:08 PM MT: no part's rule says it draws where it does not; a capture page at #/now lists no pillar, meets no
    // door of this part, and its first frame must ask the card for no program: tests/warm-door.mjs).
    specks.draw(passOf(now));
    expect(asked).toEqual([]); expect(told()).toEqual({ part: 'pillar-bubbles', shown: 0, draws: 0 });
    // THE DOOR makes the program (the page meets it behind the preloader): one ask with NO speck in it, which three sends
    // no draw for; met again, or to be filled, it asks for nothing.
    expect(specks.warmBuffers!(renderer, undefined as never, now, 'empty')).toBe(false);
    expect(asked).toEqual([0]);
    expect(specks.warmBuffers!(renderer, undefined as never, now, 'empty')).toBe(false);
    expect(specks.warmBuffers!(renderer, undefined as never, now, 'fill')).toBe(false);
    specks.draw(passOf(now));
    expect(asked).toEqual([0]); expect(told()).toEqual({ part: 'pillar-bubbles', shown: 0, draws: 0 });
    // Pillars that have not arrived (their glass share 0) are no pillars to the specks.
    specks.draw(passOf({ ...week, objects: week.objects.map((object) => (object.part === 'pillars' ? { ...object, arrival: { ...(object.arrival ?? {}), glass: 0, opacity: 1 } } : object)) } as typeof week));
    expect(asked).toEqual([0]); expect(told()).toMatchObject({ shown: 0, draws: 0 });
    specks.draw(passOf(week));
    expect(asked.length).toBe(2); expect(asked[1]).toBeGreaterThan(3000); expect(told().draws).toBe(1); expect(told().shown).toBe(asked[1]);
    // And no frame being drawn (no light published): nothing.
    publishGlass(renderer, null);
    specks.draw(passOf(week));
    expect(asked.length).toBe(2);
    specks.dispose();
    // A drawer that met no door (a capture page going on to This Week) makes its program by the first draw that holds a
    // pillar: no ask with no speck before it, and none after it on a frame with no pillar.
    const direct: number[] = [], other = { render: (scene: Scene) => { direct.push(((scene.children[0] as Mesh).geometry as InstancedBufferGeometry).instanceCount); } } as unknown as WebGLRenderer;
    const straight = createBubblesDrawer({ renderer: other, config, seed: config.seed });
    publishGlass(other, {});
    straight.draw(passOf(week)); straight.draw(passOf(now));
    expect(direct.length).toBe(1); expect(direct[0]).toBeGreaterThan(3000);
    publishGlass(other, null);
    straight.dispose();
  });

  it('take their colour from light()\'s sun and zenith alone: the lit wall the sun\'s, the other the zenith\'s with a lesser share of the sun', () => {
    expect(BUBBLE_VERT).toContain('Light L = light(');
    expect(BUBBLE_VERT).toContain('mix(L.zenith * uBub.y + L.sun * ' + (Number.isInteger(B.key * B.far) ? (B.key * B.far).toFixed(1) : String(B.key * B.far)) + ', L.sun * uBub.z, lit)');
    // No lamp, no tint, no constant white: no colour is written out in either text.
    expect(OWN_VERT + BUBBLE_FRAG).not.toMatch(/vec3\(\s*[0-9]/);
    expect((OWN_VERT + BUBBLE_FRAG).match(/uniform \w+ (\w+)/g)?.filter((one) => /glow|lamp|bolt|flash|tint/i.test(one)) ?? []).toEqual([]);
    expect(BUBBLE_FRAG).toContain('gl_FragColor = vec4(vBub * fall * fall, 0.0);');
    expect(B.far).toBeGreaterThan(0); expect(B.far).toBeLessThan(1);
    expect(readFileSync('src/world/weather/shaders.ts', 'utf8')).toContain('L.sun * ${f(BUBBLES.key * BUBBLES.far)}, L.sun * uBub.z, lit)'); expect(drawer + BUBBLE_VERT).not.toContain('uFar');
    // The frame's light and size are the glass's own uniforms, read and never written.
    expect(drawer).toContain('glassOfFrame(context.renderer)');
    expect(drawer).toContain('if (!lit()) return;');
  });
  it('follow how far the crown is out of the water (LAB, D1625): none born and no light at the water line, all of both at rest', () => {
    const high = 1.7;
    for (const top of [-high, -0.01, 0]) expect(crownOut(top, high)).toEqual({ out: 0, born: 0, light: 0 });
    for (const top of [high, high * 1.2]) expect(crownOut(top, high)).toEqual({ out: 1, born: 1, light: 1 });
    // Never a step: over the whole rise, a frame of the move (1 of 150 of the lift) changes neither share by 0.10.
    let before = crownOut(0, high);
    for (let k = 1; k <= 150; k++) {
      const now = crownOut((high * k) / 150, high);
      expect(now.born).toBeGreaterThanOrEqual(before.born); expect(now.light).toBeGreaterThanOrEqual(before.light);
      expect(now.born - before.born).toBeLessThan(0.1); expect(now.light - before.light).toBeLessThan(0.1);
      before = now;
    }
    // The drawer reads the share once a pillar and uses it for both: who is born, and the light of those that are.
    const drawer = readFileSync('src/world/weather/parts.ts', 'utf8');
    expect(drawer).toContain('const crown = crownOut(box.top, highM);');
    expect(drawer).toContain('< crown.born)) continue;');
    expect(drawer).toContain('* crown.light');
    expect(BUBBLES.out.born[0]).toBeGreaterThanOrEqual(0); expect(BUBBLES.out.light[0]).toBeGreaterThanOrEqual(0);
    expect(BUBBLES.out.born[1]).toBeLessThanOrEqual(1); expect(BUBBLES.out.light[1]).toBeLessThanOrEqual(1);
  });
});
