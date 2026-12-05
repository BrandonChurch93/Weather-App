// `rigid-glass` (kit/spec/MOTION.md 12.15): the real size of every glass
// object is the same within 0.5% on all three layouts. On the blockout an
// object's real size is its staged box times its scale. Excepted by name: the
// plates of the platform row with their icons (12.3, SP35). A piece with two
// makes is tested within each make: the hour ring (iPad and iPhone only), the
// Sun's arch (wide on desktop and iPad, narrow on iPhone, SP29), the Storm
// sculpture (0.60 m on desktop and iPad, 0.44 m on iPhone, SP33).
import { describe, expect, it } from 'vitest';
import type { Layout } from '../src/core/config';
import { LAYOUTS, SCREENS, config, staged } from './camera-shared';

/** The share two sizes may differ by. */
const RIGID_SHARE = 0.005;
/** Not glass, or the named exception: the sky, the water, the weather's boxes, the plates of Now with their icons. */
const NOT_TESTED = /^(world\.|[a-z_]+\.(sky|water)$|now\.plate\.|storm\.curtain$)/;
/** A piece with two makes: the layouts of each make. */
const MAKES: { id: RegExp; makes: Layout[][] }[] = [
  { id: /^sun\.arch\./, makes: [['desktop', 'ipad'], ['iphone']] },
  { id: /^storm\.sculpture$/, makes: [['desktop', 'ipad'], ['iphone']] },
  { id: /^now\.ring\./, makes: [['ipad', 'iphone']] },
];

/** Routes where a size differs between layouts today, and why (Dec 5, 2026). They run with `it.fails` and turn red the day they hold. */
const OPEN: Record<string, string> = {
  '/now': "rainbow's sculpture takes its height from each layout's box of 12.2, and the three boxes are 0.610, 0.627 and 0.625 as tall as wide: 0.366, 0.376 and 0.375 m, 2.8% apart",
  '/search': 'as /now, which lies underneath',
  '/now?kind=rainbow': 'as /now',
  '/tonight': "the ribbon's stand-in pieces are cut to each layout's frame, so their lengths differ; the hour sculptures hold",
  '/storm': "the slab's stand-in is 4.28 m wide on desktop and 4.10 m on iPad",
  '/warning': 'as /storm',
};

const sizeOf = (route: string, layout: Layout) => new Map(staged(route, layout).objects.filter((object) => !NOT_TESTED.test(object.id)).map((object) => [object.id, object.box.map((side, i) => side * object.at.scale[i])]));

describe('rigid-glass', () => {
  const routes = [...new Set(SCREENS.map((screen) => screen.route)), ...Object.keys(config.kinds).map((kind) => `/now?kind=${kind}`)];
  for (const route of routes) {
    const run = OPEN[route] ? it.fails : it;
    run(`${route}: every glass object has one real size on the layouts of its make${OPEN[route] ? ` (OPEN: ${OPEN[route]})` : ''}`, () => {
      const sizes = Object.fromEntries(LAYOUTS.map((layout) => [layout, sizeOf(route, layout)])) as Record<Layout, Map<string, number[]>>;
      const ids = new Set(LAYOUTS.flatMap((layout) => [...sizes[layout].keys()]));
      let compared = 0;
      for (const id of ids) {
        const makes = MAKES.find((one) => one.id.test(id))?.makes ?? [LAYOUTS];
        for (const make of makes) {
          const held = make.filter((layout) => sizes[layout].has(id));
          for (const layout of held.slice(1)) {
            const a = sizes[held[0]].get(id)!;
            const b = sizes[layout].get(id)!;
            a.forEach((side, i) => expect(Math.abs(b[i] - side), `${id} side ${i}: ${held[0]} ${side} m, ${layout} ${b[i]} m`).toBeLessThanOrEqual(RIGID_SHARE * Math.max(side, b[i])));
            compared += 1;
          }
        }
      }
      expect(compared).toBeGreaterThan(0);
    });
  }
  it.todo('the same at every frame of a move between layouts (12.12): the mover is in main (stageMove); this case is not written yet');
  it.todo('solved back from the drawn size: needs the built glass; on stand-ins the staged box is the size');
});
