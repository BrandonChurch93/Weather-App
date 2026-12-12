// THE ROW'S DOOR ON A PAGE WITH NO ROW (kit/03-METHOD.md part 16: everything the card will need is made behind the preloader; STAGE's read of Dec 11, 2026, 10:05 PM MT, passed on by the small icons).
// A door makes what the frame it is handed stands. On a short frame Now stands no row, and the Map and Places stand none on any frame: the icons' door was handed that frame and made nothing, and the
// programs of the week's icons were linked inside the first move that showed them. MEASURED on a visitor's live page (the gate on, its own clock, kind rain, 704x396, Now to This Week): 6 programs
// linked after the tap, 5 of them the icons'; with the runtime's `warmElsewhere` 1, the pillars'. Stepped (gate off, warm whole), iPhone, the Map to Now, kind rain: 3 programs at the half, then none.
// The runtime hands a part named in `WARM_ELSEWHERE` the rest of the first of its screens that stands it (src/capture/drawn.ts). Held here: the list, that each screen named stands the part, the
// fault's frames, what the door makes of the frame it is now handed, and the runtime's lines.
import { readFileSync } from 'node:fs';
import type { WebGLRenderer } from 'three';
import { beforeEach, describe, expect, it, vi } from 'vitest';

const dressed: { draws: number; asked: Set<string> }[] = [];
vi.mock('../src/world/glass/dress', async (original) => {
  const real = await original<typeof import('../src/world/glass/dress')>();
  return {
    ...real,
    // A dress that writes down that it was made, how often it was drawn and the passes the door asked it for: no GL is needed to count.
    dressGlass: () => {
      const one = { draws: 0, asked: new Set<string>() };
      dressed.push(one);
      return { draw: () => { one.draws += 1; return true; }, inner() {}, rimTimes() {}, arrival() {}, milkLight() {}, fireLight() {}, warmBuffers: (pass?: string) => { if (pass) one.asked.add(pass); return false; }, dispose() {} };
    },
  };
});

import { parseAddress } from '../src/app/address';
import { WARM_ELSEWHERE } from '../src/capture/drawn';
import { loadConfig } from '../src/core/config';
import { stageFrame } from '../src/scenes';
import { FIRST_PLACE_AT } from '../src/scenes/settings';
import type { PartPass } from '../src/world';
import { GLASS_PASSES } from '../src/world/glass/dress';
import { createIconsDrawer } from '../src/world/family/index';
import { lightOf } from '../src/world/light/frame';
import { withRowCodes } from './family-row';

const config = loadConfig();
const renderer = {} as unknown as WebGLRenderer;
const LAYOUTS = ['desktop', 'ipad', 'iphone'] as const;
type Layout = (typeof LAYOUTS)[number];
const PATHS: Record<string, string> = { now: '/', week: '/week', map: '/map', places: '/places' };

function staged(route: string, layout: Layout, short = false) {
  const address = parseAddress(PATHS[route], config);
  const format = { layout, width: config.sizes[layout].width, height: config.sizes[layout].height, pixelRatio: 1, tier: 'high', capture: false, diagnostic: null, ...(short ? { short: true } : {}) };
  return withRowCodes(stageFrame({ address, format: format as never, motionBars: 0, worldMs: Date.parse(config.showcase.moment), place: { id: address.place, ...FIRST_PLACE_AT, utcOffsetMinutes: -360 }, values: null as never, config }));
}
const stands = (frame: ReturnType<typeof staged>, part: string): number => frame.objects.filter((object) => object.part === part).length;
const icons = () => createIconsDrawer({ renderer } as unknown as Parameters<typeof createIconsDrawer>[0]);
function door(one: ReturnType<typeof icons>, layout: Layout, frame: ReturnType<typeof staged>): void {
  for (let calls = 0; one.warmBuffers!(renderer, layout, frame) === true; calls += 1) if (calls > 500) throw new Error('the door never ends');
}
function draw(one: ReturnType<typeof icons>, frame: ReturnType<typeof staged>): void {
  const objects = frame.objects.filter((object) => object.part === 'small-icons');
  for (const name of GLASS_PASSES) one.draw({ name, mirrored: name === 'mirror', shared: { behind: null, mirror: null, light: lightOf(frame) }, frame, objects, camera: {} as never } as PartPass);
}

describe('family-warm-elsewhere: the row\'s door is handed a frame that stands the row', () => {
  beforeEach(() => { dressed.length = 0; });

  it('the list names the row\'s two parts: the icons at Now and then at This Week, the plates at Now', () => {
    expect(WARM_ELSEWHERE).toEqual({ 'small-icons': ['now', 'week'], platforms: ['now'] });
  });

  for (const layout of LAYOUTS) it(`${layout}: every screen the list names stands its part at rest (seven of each), so the door has bodies to size`, () => {
    for (const [part, routes] of Object.entries(WARM_ELSEWHERE)) for (const route of routes) expect(stands(staged(route, layout), part), `${part} at ${route}`).toBe(7);
  });

  for (const layout of LAYOUTS) it(`${layout}: the pages of the fault stand no row (Now on a short frame, the Map, Places), and This Week stands its seven icons on a short frame too`, () => {
    for (const frame of [staged('now', layout, true), staged('map', layout), staged('places', layout)]) { expect(stands(frame, 'small-icons')).toBe(0); expect(stands(frame, 'platforms')).toBe(0); }
    expect(stands(staged('week', layout, true), 'small-icons')).toBe(7);
  });

  for (const layout of LAYOUTS) it(`${layout}: handed a frame with no row the door makes nothing (the fault); handed This Week's rest it makes the week's dresses, and the week's draw then makes none`, () => {
    const one = icons(), bare = staged('now', layout, true), week = staged('week', layout, true);
    door(one, layout, bare);
    expect(dressed.length).toBe(0);
    door(one, layout, week);
    const made = dressed.length;
    expect(made).toBeGreaterThan(0);
    for (const dress of dressed) { expect(dress.asked.size).toBeGreaterThan(0); expect(dress.draws).toBe(0); }
    draw(one, week);
    expect(dressed.length).toBe(made);
    expect(dressed.some((dress) => dress.draws > 0)).toBe(true);
  });

  for (const layout of LAYOUTS) it(`${layout}: handed Now's rest (the first screen tried from the Map or Places) the door makes the row's dresses, and the row's draw then makes none`, () => {
    const one = icons(), now = staged('now', layout);
    door(one, layout, now);
    const made = dressed.length;
    expect(made).toBeGreaterThan(0);
    draw(one, now);
    expect(dressed.length).toBe(made);
  });

  it('the runtime: a part no frame in hand stands is handed its screen elsewhere before the frame in hand; a screen is tried only where it is not the one in hand, and taken only where it stands the part', () => {
    const runtime = readFileSync('src/capture/drawn.ts', 'utf8');
    expect(runtime).toContain('return world.warmPart(part, warmFrames().find((one) => one.parts.includes(part))?.frame ?? warmElsewhere(part) ?? warmFrames()[0]!.frame, step);');
    expect(runtime).toContain('if (route === shown.address.route) continue;');
    expect(runtime).toContain('if (frame.objects.some((object) => object.part === part)) { found = frame; break; }');
    // `partsOf` is the frames' in hand alone: the list of the first frame's parts, and so the preloader's bar and a capture's warm-up, are as they were.
    expect(runtime).toContain('partsOf: () => (world ? [...new Set(warmFrames().flatMap((one) => one.parts))] : []),');
  });
});
