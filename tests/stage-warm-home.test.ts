// THE DOORS' HOME SCREENS (src/scenes/warm.ts; FRAME's count D559): a part whose door makes the bodies its frame holds is
// handed its own screen's frame at rest where the page in hand does not draw it, so nothing of it is made in a shown frame.
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { parseAddress, ROUTES } from '../src/app/address';
import type { AppConfig } from '../src/core/config';
import { sceneOf, stageFrame, WARM_HOMES, warmHome } from '../src/scenes';
import { FIRST_PLACE_AT } from '../src/scenes/settings';
import { readJson } from './helpers';

const config = readJson<AppConfig>('config/showcase.json');
const LAYOUTS = ['desktop', 'ipad', 'iphone'] as const;
/** The frame the runtime stages for a home: the address in hand with the home's screen in the route's place. */
function homeFrame(from: string, route: (typeof ROUTES)[number], layout: (typeof LAYOUTS)[number]) {
  const address = { ...parseAddress(from, config), route };
  const format = { layout, width: config.sizes[layout].width, height: config.sizes[layout].height, pixelRatio: 1, tier: 'high', capture: false, diagnostic: null };
  return stageFrame({ address, format: format as never, motionBars: 0, worldMs: Date.parse(config.showcase.moment), place: { id: address.place, ...FIRST_PLACE_AT, utcOffsetMinutes: -360 }, values: null as never, config });
}

describe('the doors\' home screens', () => {
  it('names a screen with a scene that lists the part, and none for a part that has no home', () => {
    for (const [part, route] of Object.entries(WARM_HOMES)) {
      expect(ROUTES as readonly string[], part).toContain(route);
      expect(sceneOf(route)?.parts, part).toContain(part);
      expect(warmHome(part)).toBe(route);
    }
    for (const part of ['glass', 'sky', 'water', 'toString', 'constructor', '']) expect(warmHome(part), part).toBeNull();
  });

  it('the home\'s frame at rest holds the part\'s bodies on every layout, from the address of another screen, with no value', () => {
    for (const [part, route] of Object.entries(WARM_HOMES)) for (const layout of LAYOUTS) for (const from of ['/now', '/now?kind=sunny', '/map']) {
      const frame = homeFrame(from, route, layout);
      expect(frame.objects.filter((object) => object.part === part).length, `${part} ${layout} ${from}`).toBeGreaterThan(0);
      expect(frame.format.layout).toBe(layout);
    }
  });

  it('the pillars of the home\'s frame are those of This Week itself, box for box', () => {
    for (const layout of LAYOUTS) {
      const boxes = (frame: ReturnType<typeof homeFrame>) => frame.objects.filter((object) => object.part === 'pillars').map((object) => [object.box, object.values]);
      expect(boxes(homeFrame('/now?kind=thunderstorm', 'week', layout)), layout).toEqual(boxes(homeFrame('/week', 'week', layout)));
    }
  });

  it('the runtime hands a part with a home that frame where the page\'s own frames do not draw it (src/capture/drawn.ts, `warmPart`)', () => {
    const runtime = readFileSync(new URL('../src/capture/drawn.ts', import.meta.url), 'utf8');
    const from = runtime.indexOf('    warmPart: (part, step, route) => {');
    expect(from).toBeGreaterThan(-1);
    const text = runtime.slice(from, runtime.indexOf('\n    },', from));
    expect(text).toContain('const home = held ? null : warmHome(part);');
    expect(text).toContain("stageFrame(inputOf({ ...shown, address: { ...shown.address, route: home } }))");
    expect(text).toContain('return world.warmPart(part, frame, step);');
    // A view one tap away: the door is handed that view's own frame at rest (`route`).
    expect(text).toContain('if (route !== undefined) return world.warmPart(part, {');
  });
});
