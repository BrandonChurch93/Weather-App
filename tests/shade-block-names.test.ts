// Every type block of a frame says whose type it shades (src/ui/frame/shade.ts; src/core/frame.ts, WorldShadeBlock.name):
// the part's own name, the names of the parts made one block joined by ` + `, and `tab-pill` for the switch's three
// words. The judge's sheets read it; the field and the drawers do not (the lead's order of Dec 13, 2026).
import { readFileSync } from 'node:fs';
import { beforeAll, describe, expect, it } from 'vitest';
import { parseAddress } from '../src/app/address';
import type { AppConfig } from '../src/core/config';
import type { WorldShadeBlock } from '../src/core/frame';
import { screenValues, setValues } from '../src/data/load';
import { interfacePanels, type InterfacePanel, type WordWidth } from '../src/ui/frame/panels';
import { shadeBlocksOf, type ShadeSide } from '../src/ui/frame/shade';
import { frameLayout } from '../src/ui/layout/layout';
import type { ScreenDefinition, ScreenPart, ScreenProps, Values } from '../src/ui/screens/contract';
import { screenPanels } from '../src/ui/screens/icons';
import { SCREENS } from '../src/ui/screens/registry';
import { SHADE_BLOCKS_MOST } from '../src/world/shared/shade';
import { diskSet, SHOWCASE } from './dataSet';

const CONFIG = JSON.parse(readFileSync('config/showcase.json', 'utf8')) as AppConfig;
const SIZES = { desktop: [1408, 792], ipad: [1194, 834], iphone: [393, 852] } as const;
type Layout = keyof typeof SIZES;
const LAYOUTS = ['desktop', 'ipad', 'iphone'] as const;
const ROUTES = ['', 'tonight', 'week', 'wind', 'humidity', 'pressure', 'sun', 'moon', 'map', 'storm', 'warning', 'places', 'sources', 'search'] as const;
const never = () => undefined;
const wide: WordWidth = (word, lit) => word.length * (lit ? 9 : 8);
const frameOf = (layout: Layout) => frameLayout(SIZES[layout][0], SIZES[layout][1], layout === 'iphone' ? { top: 54, right: 0, bottom: 22, left: 0 } : undefined);
const on = (hash: string) => parseAddress(hash, CONFIG);
const part = (name: string, x: number, y: number, width: number, height: number): ScreenPart =>
  ({ name, at: { x, y, width, height, space: 'frame' }, content: null }) as ScreenPart;
const made = (parts: ScreenPart[]): ShadeSide => ({ props: { address: on('#/'), frame: frameOf('desktop') }, parts });
const pill: InterfacePanel = { id: 'tab-pill', rect: { x: 500, y: 20, width: 300, height: 44 }, radius: 22, kind: 'glass', brightness: 1, state: 'rest', phase: 1 };

describe('the name of a type block', () => {
  it('is its part\'s own name; the switch\'s block is tab-pill, arriving or whole', () => {
    expect(shadeBlocksOf(made([part('place', 50, 47, 200, 40)]), null, [], SHADE_BLOCKS_MOST).map((block) => block.name)).toEqual(['place']);
    expect(shadeBlocksOf(made([]), null, [pill], SHADE_BLOCKS_MOST).map((block) => block.name)).toEqual(['tab-pill']);
    const arriving = shadeBlocksOf(made([]), null, [{ ...pill, phase: 0.4 }], SHADE_BLOCKS_MOST);
    expect(arriving.map((block) => [block.name, block.share])).toEqual([['tab-pill', 0.4]]);
  });

  it('of parts made one block: every part once, joined, in the order met', () => {
    // Two that tile one box.
    const tiled = shadeBlocksOf(made([part('number', 100, 100, 200, 60), part('unit', 300, 100, 40, 60)]), null, [], SHADE_BLOCKS_MOST);
    expect(tiled.map((block) => block.name)).toEqual(['number + unit']);
    // More parts than the most allowed, far apart: the nearest are made one until the list fits, and no name is lost or said twice.
    const many = Array.from({ length: 6 }, (_, i) => part(`word:${i}`, 40 + i * 220, 300, 60, 20));
    const kept = shadeBlocksOf(made(many), null, [], 3);
    expect(kept).toHaveLength(3);
    const said = kept.flatMap((block) => block.name.split(' + '));
    expect([...said].sort()).toEqual(many.map((one) => one.name).sort());
    // The same part on the two sides of a cross is said once.
    const cross = shadeBlocksOf(made([part('place', 50, 47, 200, 40)]), made([part('place', 50, 47, 200, 40)]), [], SHADE_BLOCKS_MOST);
    expect(cross.map((block) => block.name)).toEqual(['place']);
  });

  it('is carried by the world\'s block as it stands in the contract', () => {
    const blocks: WorldShadeBlock[] = shadeBlocksOf(made([part('place', 50, 47, 200, 40)]), null, [pill], SHADE_BLOCKS_MOST);
    expect(blocks.map((block) => block.name)).toEqual(['place', 'tab-pill']);
  });

  describe('on the real screens', () => {
    let showcase: Values;
    beforeAll(async () => {
      showcase = screenValues(setValues(await diskSet(SHOWCASE), 'showcase'), 'denver-co') as unknown as Values;
    });

    it('every block of every screen and layout names parts of that screen, or the switch', () => {
      let blocks = 0;
      for (const route of ROUTES) {
        for (const layout of LAYOUTS) {
          const props = {
            frame: frameOf(layout), address: { ...on(`#/${route}`), place: 'denver-co', mode: 'capture' },
            nav: { go: never, set: never, back: never, openSearch: never, closeSearch: never, askLocation: never, href: () => '' },
            values: showcase, state: { name: null, words: [], slot: null, note: null, bare: false }, time: { motionBars: 0, worldMinutes: 0 }, reducedMotion: false,
          } as unknown as ScreenProps;
          const parts = (SCREENS as unknown as Record<string, ScreenDefinition>)[props.address.route]!.parts(props);
          const panels = [...interfacePanels(props.address, props.frame, null, wide).panels, ...screenPanels(props)];
          const names = new Set([...parts.map((one) => one.name), 'tab-pill']);
          for (const block of shadeBlocksOf({ props, parts }, null, panels, SHADE_BLOCKS_MOST)) {
            blocks += 1;
            expect(block.name.length, `${route} ${layout}`).toBeGreaterThan(0);
            for (const one of block.name.split(' + ')) expect(names.has(one), `${route} ${layout}: ${one}`).toBe(true);
          }
        }
      }
      expect(blocks).toBeGreaterThan(LAYOUTS.length * 3);
    });
  });
});
