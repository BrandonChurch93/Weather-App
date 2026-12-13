// THE DRIP OF `ice` (kit/spec/MOTION.md 3.11: "Events: `drip`, the largest icicle sheds a big bead, 8 per schedule"; 2.4: "one large bead swells over 1 beat, lets go, falls"; the film's cue
// `closeups:run2`: "A drop lets go from the ice"). Until Dec 12, 2026 the event reached the icicles' drawer and nothing was drawn for it. Held here: the bead's own way (nothing at the event's start,
// whole and still hung at the let-go, down ever faster, on the plate, sunk and gone by the event's end, no step between two frames); the let-go is the motion's own instant; and on a real frame of Now
// under `ice` (`stageFrame`) with a dress that only writes down its draws: with no drip one draw a pass; under it one more, a ball under the longest icicle's point that ends on the plate of ice; the
// same under reduced motion (the kit: "drips stay"); and the bead's dress is met at the door, so a frame of the event makes none.
import type { Matrix4, WebGLRenderer } from 'three';
import { beforeEach, describe, expect, it, vi } from 'vitest';

const made: { n: number; at: { x: number; y: number; z: number; size: number }[]; met: number }[] = [];
vi.mock('../src/world/glass/dress', async (original) => {
  const real = await original<typeof import('../src/world/glass/dress')>();
  return {
    ...real,
    dressGlass: (_renderer: unknown, mesh: { positions: ArrayLike<number> }) => {
      const one = { n: mesh.positions.length, at: [] as { x: number; y: number; z: number; size: number }[], met: 0 };
      made.push(one);
      return { draw: (_pass: unknown, at: Matrix4) => { one.at.push({ x: at.elements[12], y: at.elements[13], z: at.elements[14], size: at.elements[0] }); return true; }, inner() {}, rimTimes() {}, arrival() {}, milkLight() {}, fireLight() {}, warmBuffers: () => { one.met += 1; return false; }, dispose() {} };
    },
  };
});

import { parseAddress } from '../src/app/address';
import { loadConfig } from '../src/core/config';
import { EVENT_FORMS, KIND_EVENT_LINES } from '../src/motion/eventLines';
import { stageFrame } from '../src/scenes';
import { FIRST_PLACE_AT } from '../src/scenes/settings';
import type { PartPass } from '../src/world';
import { GLASS_PASSES } from '../src/world/glass/dress';
import { icePlateOf } from '../src/world/weather/parts';
import { createIciclesDrawer, icicleBeadDress, iciclesDress } from '../src/world/family/index';
import { iciclesMesh } from '../src/world/family/geometry';
import { icicleDrip } from '../src/world/family/motion';
import { DRIP_CUE, ICICLES } from '../src/world/family/settings';
import { withRowCodes } from './family-row';

const config = loadConfig();
const renderer = {} as unknown as WebGLRenderer;
const D = ICICLES.drip, LANDS = D.letGo + (1 - D.letGo) * D.fallShare;
type Event = { name: string; share: number; strength: number; waiting?: boolean; on?: string };
const drip = (share: number, more: Partial<Event> = {}): Event => ({ name: 'drip', share, strength: 1, ...more });

function staged(events: Event[], reducedMotion = false) {
  const address = parseAddress('/?kind=ice', config);
  const format = { layout: 'desktop', width: config.sizes.desktop.width, height: config.sizes.desktop.height, pixelRatio: 1, tier: 'high', capture: false, diagnostic: null };
  return { ...withRowCodes(stageFrame({ address, format: format as never, motionBars: 0, worldMs: Date.parse(config.showcase.moment), place: { id: address.place, ...FIRST_PLACE_AT, utcOffsetMinutes: -360 }, values: null as never, config })), reducedMotion, events };
}
type Drawer = { draw(pass: PartPass): void; warmBuffers(renderer: unknown, layout: unknown, frame: unknown, step: string): boolean };
const drawer = () => createIciclesDrawer()({ renderer } as never) as unknown as Drawer;
/** One frame drawn, pass by pass: the icicles' box, the plate's top as the sleet reads it (`icePlateOf`), and each dress's draws of the glass pass. */
function drawn(one: Drawer, events: Event[], reducedMotion = false) {
  for (const dress of made) dress.at.length = 0;
  const frame = staged(events, reducedMotion), objects = frame.objects.filter((object) => object.part === ICICLES.row);
  expect(objects.length).toBe(1);
  const plate = frame.objects.find((object) => object.part === D.onto);
  expect(plate, 'the plate of ice is staged').toBeDefined();
  for (const name of GLASS_PASSES) {
    for (const dress of made) dress.at.length = 0;
    one.draw({ name, mirrored: name === 'mirror', shared: { behind: null, mirror: null, light: null }, frame, objects, camera: {} as never } as unknown as PartPass);
    if (name === 'glass') break;
  }
  const box = objects[0], widthM = box.box[0] * box.at.scale[0], heightM = box.box[1] * box.at.scale[1], depthM = box.box[2] * box.at.scale[2];
  return { frame, box, widthM, heightM, depthM, plateTop: icePlateOf(frame.objects).top, draws: made.map((dress) => ({ n: dress.n, at: dress.at.map((at) => ({ ...at })) })) };
}

beforeEach(() => { made.length = 0; });

describe('family-ice-drip: the bead\'s own way', () => {
  it('lets go at the motion\'s own instant, from the longest icicle', () => {
    const form = EVENT_FORMS.drip, line = KIND_EVENT_LINES.ice.find((one) => one.name === D.name)!;
    expect(line.timesPerSchedule).toBe(8);
    expect(D.letGo).toBe((form.instants?.['let-go'] ?? Number.NaN) / form.lengthBeats);
    expect(D.letGo).toBe((line.instants?.['let-go'] ?? Number.NaN) / line.lengthBeats);
    expect(ICICLES.list[D.icicle][1]).toBe(Math.max(...ICICLES.list.map((one) => one[1])));
  });

  it('is nothing with no drip, under a drip a cue holds off, under another event and under the film\'s drip on This Week', () => {
    expect(icicleDrip(undefined)).toBeNull();
    expect(icicleDrip([])).toBeNull();
    expect(icicleDrip([drip(0.3, { waiting: true })])).toBeNull();
    expect(icicleDrip([{ name: 'twinkle', share: 0.3 }])).toBeNull();
    expect(icicleDrip([drip(0.3, { on: DRIP_CUE.on })])).toBeNull();
    expect(icicleDrip([drip(Number.NaN)])).toBeNull();
  });

  it('swells from nothing to whole by the let-go, hung; falls ever faster; lies on the plate and is gone by the end', () => {
    expect(icicleDrip([drip(0)])).toEqual({ fall: 0, size: 0 });
    expect(icicleDrip([drip(D.letGo / 2)])).toEqual({ fall: 0, size: 0.5 });
    expect(icicleDrip([drip(D.letGo)])).toEqual({ fall: 0, size: 1 });
    expect(icicleDrip([drip((D.letGo + LANDS) / 2)])!.fall).toBeCloseTo(0.25, 9);
    expect(icicleDrip([drip(LANDS)])!.fall).toBe(1);
    expect(icicleDrip([drip(LANDS)])!.size).toBeCloseTo(1, 9);
    expect(icicleDrip([drip(1)])).toEqual({ fall: 1, size: 0 });
    expect(icicleDrip([drip(1.2)])).toEqual({ fall: 1, size: 0 });
  });

  it('has no step between two frames of the live page at the kit\'s tempo', () => {
    const step = 1 / 60 / config.motion.liveBeatSeconds / EVENT_FORMS.drip.lengthBeats;
    let last = icicleDrip([drip(0)])!, most = { fall: 0, size: 0 }, lastGain = 0;
    for (let share = step; share <= 1; share += step) {
      const now = icicleDrip([drip(share)])!, gain = now.fall - last.fall;
      expect(gain).toBeGreaterThanOrEqual(0);
      // Ever faster while it falls.
      if (now.fall > 0 && now.fall < 1 && last.fall > 0) expect(gain).toBeGreaterThan(lastGain - 1e-12);
      most = { fall: Math.max(most.fall, gain), size: Math.max(most.size, Math.abs(now.size - last.size)) };
      lastGain = gain; last = now;
    }
    expect(most.fall).toBeLessThan(0.12);
    expect(most.size).toBeLessThan(0.2);
  });
});

// THE BEAD'S OWN GLASS (the lead's order of Dec 12, 2026, 2:37 PM MT, item 3: "the empty white ring that falls under the longest icicle is your big bead ... a filled clear bead with one glint, or no bead").
// In the icicles' glass (rim 30, the reach of a thin rod) the ball stood as a white ring with nothing in it. Its own: a quiet thin edge, sharp, whole, and a reach long enough to bend the plate and the
// sky into it, so it is filled by what is behind it; its one glint is the sun's by light(), from the kit's glass. No second glass: the same dress, other numbers.
describe('family-ice-drip: the bead\'s own glass', () => {
  it('is a filled clear bead: a quieter, thinner edge than the icicles\', sharp and whole, bending far more of what is behind it; the icicles keep theirs', () => {
    const G = ICICLES.drip.glass, bead = icicleBeadDress(0.01), icicles = iciclesDress(1, 1, 0.2);
    expect([bead.dress.rim, bead.dress.rimThin, bead.dress.blur, bead.dress.reachM, bead.piece.opacity]).toEqual([G.rim, G.rimThin, G.blur, G.reachM, G.opacity]);
    expect(bead.dress.glint).toEqual(G.glint);
    expect(G.rim).toBeLessThanOrEqual(ICICLES.glass.rim / 2);
    expect(G.rimThin).toBeGreaterThan(ICICLES.glass.rimThin);
    expect(G.reachM).toBeGreaterThanOrEqual(5 * ICICLES.glass.reachM);
    // The lead's D692 (Dec 12, 2026, 6:49 PM MT): the reach that takes the horizon's bright band into the drop, not the plate's grey bands alone (0.5).
    expect(G.reachM).toBe(4);
    expect([G.blur, G.opacity]).toEqual([0, 1]);
    expect(bead.piece.milk).toBeUndefined();
    expect(bead.piece.inner).toBeUndefined();
    expect([icicles.dress.rim, icicles.dress.rimThin, icicles.dress.reachM]).toEqual([ICICLES.glass.rim, ICICLES.glass.rimThin, ICICLES.glass.reachM]);
  });
});

describe('family-ice-drip: on Now under ice', () => {
  it('with no drip the icicles are one draw and one dress', () => {
    const got = drawn(drawer(), []);
    expect(got.draws.map((dress) => dress.at.length)).toEqual([1]);
  });

  it('under the drip one draw more: a ball that swells under the longest icicle\'s point, its top up in the point', () => {
    const one = drawer(), got = drawn(one, [drip(D.letGo / 2)]);
    expect(got.draws.map((dress) => dress.at.length)).toEqual([1, 1]);
    const [icicles, bead] = got.draws, [across, long, root, deep] = ICICLES.list[D.icicle], acrossM = D.acrossShare * got.widthM;
    expect(icicles.n).toBe(iciclesMesh(got.widthM, got.heightM, got.depthM).positions.length);
    expect(bead.n).toBeLessThan(icicles.n / 8);
    const [x, y, z] = got.box.at.position, point = y + got.heightM / 2 - long * got.widthM - root * got.widthM * ICICLES.tipShare;
    // The point is the mesh's own lowest place under that icicle.
    const mesh = iciclesMesh(got.widthM, got.heightM, got.depthM);
    let foot = Infinity;
    for (let v = 0; v < mesh.positions.length; v += 3) foot = Math.min(foot, mesh.positions[v + 1]);
    expect(point - y).toBeCloseTo(foot, 6);
    expect(bead.at[0].size).toBeCloseTo(0.5, 9);
    expect(bead.at[0].x).toBeCloseTo(x + across * got.widthM, 9);
    expect(bead.at[0].z).toBeCloseTo(z + deep * got.depthM, 9);
    // Hung: its top stands a share of its width up in the point, whatever its size.
    expect(bead.at[0].y + (acrossM * 0.5) / 2).toBeCloseTo(point + D.intoTip * acrossM, 9);
    const whole = drawn(one, [drip(D.letGo)]).draws[1].at[0];
    expect(whole.size).toBe(1);
    expect(whole.y + acrossM / 2).toBeCloseTo(point + D.intoTip * acrossM, 9);
    expect(whole.y - acrossM / 2).toBeLessThan(point);
  });

  it('falls straight down from the point to the plate of ice and lies on it, never under it', () => {
    const one = drawer();
    let lastY = Infinity, x0: number | null = null;
    for (let share = D.letGo; share < LANDS; share += 0.02) {
      const got = drawn(one, [drip(share)]), at = got.draws[1].at[0];
      expect(at.y).toBeLessThanOrEqual(lastY);
      expect(at.y - (D.acrossShare * got.widthM) / 2).toBeGreaterThanOrEqual(got.plateTop - 1e-9);
      x0 ??= at.x; expect(at.x).toBe(x0);
      lastY = at.y;
    }
    const landed = drawn(one, [drip(LANDS)]);
    expect(landed.draws[1].at[0].y - (D.acrossShare * landed.widthM) / 2).toBeCloseTo(landed.plateTop, 9);
    // The longest point hangs low over the plate: the fall is short, yet more than the bead's own width, so the bead is seen clear of the point before it lands.
    const hung = drawn(one, [drip(D.letGo)]);
    expect(hung.draws[1].at[0].y - landed.draws[1].at[0].y).toBeGreaterThan(D.acrossShare * hung.widthM);
    // Sunk: nothing drawn at the event's end, nor with the event gone.
    expect(drawn(one, [drip(1)]).draws.map((dress) => dress.at.length)).toEqual([1, 0]);
    expect(drawn(one, []).draws.map((dress) => dress.at.length)).toEqual([1, 0]);
  });

  it('stays under reduced motion and is not drawn while a cue holds the drip off', () => {
    const one = drawer();
    expect(drawn(one, [drip(D.letGo, { strength: 0.5 })], true).draws.map((dress) => dress.at.length)).toEqual([1, 1]);
    expect(drawn(one, [drip(D.letGo, { waiting: true })]).draws.map((dress) => dress.at.length)).toEqual([1, 0]);
  });

  it('is met at the door: both dresses are made there and a frame of the drip makes none', () => {
    const one = drawer(), frame = staged([]);
    expect(one.warmBuffers(renderer, null, frame, 'fill')).toBe(false);
    expect(made.length).toBe(0);
    expect(one.warmBuffers(renderer, null, frame, 'empty')).toBe(false);
    expect(made.length).toBe(2);
    for (const dress of made) { expect(dress.met).toBeGreaterThan(0); expect(dress.at.length).toBe(0); }
    drawn(one, [drip(D.letGo)]);
    expect(made.length).toBe(2);
  });
});
