// THE SIZE LINE IS READ AT THE VIEW'S STAGED REST (the lead's ruling (b) of Dec 8, 2026, 6:47 AM MT). A body of the family is small at 48 CSS px or under (`BUDGET.smallPx`) and medium over it, and its dress is
// kept by that word. Read from each live frame's camera, a body near the line changed its word when the camera moved a few mm (iPhone, /week: the seven icons stand 47.35 to 48.05 px wide; iPhone, Now: the
// plates 48.56 to 49.35 px), and the draw made a body and a program after the door. Held here: with the camera off its rest the words are the rest's, and the draw makes nothing the door did not make.
import type { WebGLRenderer } from 'three';
import { beforeEach, describe, expect, it, vi } from 'vitest';

const dressed: { draws: number; asked: Set<string>; drawnIn: Set<string> }[] = [];
// A dress that writes down that it was made, the passes the door asked it for and the passes it was drawn in: no GL is needed to count (as tests/family-door.test.ts counts).
vi.mock('../src/world/glass/dress', async (original) => {
  const real = await original<typeof import('../src/world/glass/dress')>();
  return {
    ...real,
    dressGlass: () => {
      const one = { draws: 0, asked: new Set<string>(), drawnIn: new Set<string>() };
      dressed.push(one);
      return { draw: (pass: { name: string }) => { one.draws += 1; one.drawnIn.add(pass.name); return true; }, inner() {}, rimTimes() {}, arrival() {}, milkLight() {}, fireLight() {}, warmBuffers: (pass?: string) => { if (pass) one.asked.add(pass); return false; }, dispose() {} };
    },
  };
});

import { parseAddress } from '../src/app/address';
import { loadConfig } from '../src/core/config';
import { stageFrame } from '../src/scenes';
import { FIRST_PLACE_AT } from '../src/scenes/settings';
import type { PartDrawer, PartPass } from '../src/world';
import { GLASS_PASSES } from '../src/world/glass/dress';
import { createIconsDrawer, createPlatesDrawer, restPx } from '../src/world/family/index';
import { BUDGET } from '../src/world/family/settings';
import { lightOf } from '../src/world/light/frame';
import { withRowCodes } from './family-row';

const config = loadConfig();
const renderer = {} as unknown as WebGLRenderer;
const context = { renderer, config } as unknown as Parameters<typeof createIconsDrawer>[0];

type Layout = 'desktop' | 'ipad' | 'iphone';
/** A layout at its reference width (iPhone: 393 CSS px) times `wide`, live at low: the frame as its scene stages it, at rest. */
function staged(route: string, layout: Layout = 'iphone', wide = 1) {
  const format = { layout, width: config.sizes[layout].width * wide, height: config.sizes[layout].height * wide, pixelRatio: 1, tier: 'low', capture: false, diagnostic: null };
  // Restated Dec 11, 2026: the row's seven codes are given by the test (tests/family-row.ts); the family no longer fills them in for a frame with no values.
  return withRowCodes(stageFrame({ address: parseAddress(route, config), format: format as never, motionBars: 0, worldMs: Date.parse(config.showcase.moment), place: { id: parseAddress(route, config).place, ...FIRST_PLACE_AT, utcOffsetMinutes: -360 }, values: null as never, config }));
}
type Frame = ReturnType<typeof staged>;
/** The frame with its camera this many metres farther from the scene along its rest axis (under 0: nearer). */
const moved = (frame: Frame, farther: number): Frame => ({ ...frame, camera: { ...frame.camera, position: [frame.camera.position[0], frame.camera.position[1], frame.camera.position[2] + farther] } });
/** One frame's passes of a part, as the pipeline hands them: the glass's three in order. */
function draw(one: PartDrawer, frame: Frame, part: string) {
  const objects = frame.objects.filter((object) => object.part === part);
  for (const name of GLASS_PASSES) one.draw({ name, mirrored: name === 'mirror', shared: { behind: null, mirror: null, light: lightOf(frame) }, frame, objects, camera: {} as never } as PartPass);
}
function door(one: PartDrawer, frame: Frame) {
  let calls = 1;
  while (one.warmBuffers!(renderer, 'iphone', frame) === true) { calls += 1; if (calls > 500) throw new Error('the door never ends'); }
}
/** The px a body's width is drawn at by a frame's own camera. */
const px = (frame: Frame, widthM: number, x: number, z: number) => (widthM * frame.camera.focalPx) / Math.hypot(frame.camera.position[0] - x, frame.camera.position[2] - z);

describe("the family's size line is read at the view's staged rest", () => {
  beforeEach(() => { dressed.length = 0; });

  it('iPhone 393, /week, the camera 12 mm nearer: the words unchanged, 0 bodies and 0 programs after the door', () => {
    const rest = staged('/week'), near = moved(rest, -0.012), icons = rest.objects.filter((object) => object.part === 'small-icons');
    expect(icons).toHaveLength(7);
    // The fault's ground: by the frame's own camera six of the seven stand under the line at rest, and fewer 12 mm nearer.
    const wide = (frame: Frame) => icons.map((icon) => px(frame, icon.box[0], icon.at.position[0], icon.at.position[2]));
    expect(wide(rest).filter((one) => one <= BUDGET.smallPx)).toHaveLength(6);
    expect(wide(near).filter((one) => one <= BUDGET.smallPx).length).toBeLessThan(6);
    const one = createIconsDrawer(context);
    door(one, rest);
    const made = dressed.length;
    expect(made).toBeGreaterThan(0);
    draw(one, rest, 'small-icons');
    const words = (one.info!() as { icons: { scale: string | null }[] }).icons.map((icon) => icon.scale);
    expect(words.filter((word) => word === 'small')).toHaveLength(6);
    draw(one, near, 'small-icons');
    expect((one.info!() as { icons: { scale: string | null }[] }).icons.map((icon) => icon.scale)).toEqual(words);
    expect(dressed.length).toBe(made);
    // No program after the door: every pass a dress was drawn in is one the door asked it for.
    for (const dress of dressed) for (const pass of dress.drawnIn) expect(dress.asked.has(pass)).toBe(true);
  });

  it("at rest the rest's px are the frame's own, on every layout at its reference width and a tenth wider (the lens is the format's): Now's plates and icons, /week's icons", () => {
    createIconsDrawer(context);
    for (const layout of ['desktop', 'ipad', 'iphone'] as const) for (const route of ['/', '/week']) for (const wide of [1, 1.1]) {
      const frame = staged(route, layout, wide), mine = frame.objects.filter((object) => object.part === 'platforms' || object.part === 'small-icons');
      expect(mine.length).toBeGreaterThanOrEqual(7);
      for (const body of mine) expect(restPx(frame, body.box[0], body.at.position[0], body.at.position[2])).toBeCloseTo(px(frame, body.box[0], body.at.position[0], body.at.position[2]), 9);
    }
  });

  it("the frame's own camera stays where no level rest stands (the Map), in a diagnostic view (the close view) and with no config", () => {
    const rest = staged('/week'), near = moved(rest, -0.012), [icon] = rest.objects.filter((object) => object.part === 'small-icons'), [x, , z] = icon.at.position, own = px(near, icon.box[0], x, z);
    createIconsDrawer(context);
    // The ground: with a config, on a screen with a level rest, the px are the rest's and not the nearer camera's.
    expect(restPx(near, icon.box[0], x, z)).toBeCloseTo(px(rest, icon.box[0], x, z), 9);
    expect(own).toBeGreaterThan(px(rest, icon.box[0], x, z) * 1.004);
    expect(restPx({ ...near, stagedBy: 'map' }, icon.box[0], x, z)).toBe(own);
    expect(restPx({ ...near, format: { ...near.format, diagnostic: 'closeup' } }, icon.box[0], x, z)).toBe(own);
    createIconsDrawer({ renderer } as unknown as Parameters<typeof createIconsDrawer>[0]);
    expect(restPx(near, icon.box[0], x, z)).toBe(own);
  });

  it('iPhone 393, Now, the camera 20 mm farther: the plates, 1.2% to 2.8% over the line at rest, keep their dresses', () => {
    const rest = staged('/'), far = moved(rest, 0.02), plates = rest.objects.filter((object) => object.part === 'platforms');
    expect(plates).toHaveLength(7);
    const wide = (frame: Frame) => plates.map((plate) => px(frame, plate.box[0], plate.at.position[0], plate.at.position[2]));
    expect(wide(rest).filter((one) => one <= BUDGET.smallPx)).toHaveLength(0);
    expect(wide(far).filter((one) => one <= BUDGET.smallPx).length).toBeGreaterThan(0);
    const one = createPlatesDrawer(context);
    door(one, rest);
    draw(one, rest, 'platforms');
    const made = dressed.length;
    expect(made).toBeGreaterThan(0);
    draw(one, far, 'platforms');
    expect(dressed.length).toBe(made);
  });
});
