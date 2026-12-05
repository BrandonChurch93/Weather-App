// The interface's whole answer for the canvas (src/ui/frame/face.ts): the shared controls' panels and icons with
// the icons of the screen in view beside them, and those of the screen under Search with ids that start `under:`.
// The screens' own function is stood in for here by one that says which props it was called with.
import { describe, expect, it } from 'vitest';
import { parseAddress, type Address } from '../src/app/address';
import type { AppConfig } from '../src/core/config';
import type { WorldIcon } from '../src/core/frame';
import { faceOf, screenPropsOf, underPropsOf, UNDER_ID, type IconsOf } from '../src/ui/frame/face';
import { interfacePanels, type WordWidth } from '../src/ui/frame/panels';
import { frameLayout } from '../src/ui/layout/layout';
import type { Navigation, ScreenProps, Values } from '../src/ui/screens/contract';
import { readJson } from './helpers';

const config = readJson<AppConfig>('config/showcase.json');
const desktop = frameLayout(1408, 792);
const iphone = frameLayout(393, 852, { top: 54, right: 0, bottom: 22, left: 0 });
const wide: WordWidth = (word, lit) => word.length * (lit ? 9 : 8);
const at = (hash: string): Address => parseAddress(`http://app.invalid/index.html${hash}`, config);
const values = { get: () => undefined, count: () => 0, ids: () => [], state: null, instantMs: 0 } as unknown as Values;
const props = (address: Address, frame = desktop): ScreenProps =>
  screenPropsOf({ frame, address, nav: {} as Navigation, values, motionBars: 3, worldMinutes: 600, reducedMotion: false, moving: null, opening: null, hours: null, timeBar: null, touch: null, scroll: { drag: () => undefined, letGo: () => undefined, read: () => null } as never });
/** One icon a call, named by the route its props stand on. */
const iconsOf: IconsOf = (given) => [{ id: `${given.address.route}:icon`, rect: { x: 1, y: 2, width: 3, height: 4 }, code: 'I01', state: 'rest', phase: 1 } satisfies WorldIcon];

describe('the interface for the canvas', () => {
  it('a screen is drawn with the frame, the address, the state read off the two, the time and the move as given', () => {
    const now = props(at('#/'));
    expect(now.address.route).toBe('now');
    expect(now.frame).toBe(desktop);
    expect(now.time).toEqual({ motionBars: 3, worldMinutes: 600 });
    expect(now.scroll).not.toBeNull();
    // The Warning sheet and the Search list scroll no scene (MOTION 9.7).
    expect(props(at('#/search')).scroll).toBeNull();
    expect(props(at('#/warning?storm=s1')).scroll).toBeNull();
  });

  it('the screen under Search: the same frame and values on its own address, and no scroll', () => {
    const search = props(at('#/search'));
    const under = underPropsOf(search, at('#/wind'));
    expect(under.address.route).toBe('wind');
    expect(under.frame).toBe(search.frame);
    expect(under.values).toBe(search.values);
    expect(under.scroll).toBeNull();
  });

  it('the shared controls alone where no screen function is given: exactly what `interfacePanels` gives', () => {
    expect(faceOf(props(at('#/')), null, wide, null)).toEqual(interfacePanels(at('#/'), desktop, null, wide));
  });

  it('the icons of the screen in view stand after the shared ones, and the panels are untouched', () => {
    const shared = interfacePanels(at('#/wind'), desktop, null, wide);
    const face = faceOf(props(at('#/wind')), null, wide, iconsOf);
    expect(face.panels).toEqual(shared.panels);
    expect(face.icons.map((icon) => icon.id)).toEqual([...shared.icons.map((icon) => icon.id), 'wind:icon']);
  });

  it('behind Search on Desktop: the under screen is asked with its own props and its ids start `under:`', () => {
    const face = faceOf(props(at('#/search')), at('#/wind'), wide, iconsOf);
    const ids = face.icons.map((icon) => icon.id);
    expect(ids).toContain(`${UNDER_ID}wind:icon`);
    expect(ids.indexOf(`${UNDER_ID}wind:icon`)).toBeLessThan(ids.indexOf('search:icon'));
    expect(face.panels.map((panel) => panel.id)).toContain('search-dim');
  });

  it('behind Search on iPhone no screen lies under it: the under screen is not asked', () => {
    const ids = faceOf(props(at('#/search'), iphone), at('#/wind'), wide, iconsOf).icons.map((icon) => icon.id);
    expect(ids.some((id) => id.startsWith(UNDER_ID))).toBe(false);
    expect(ids).toContain('search:icon');
  });

  it('with the interface off nothing is given', () => {
    // `ui=0` is a capture address's word.
    const face = faceOf(props(at('?mode=capture&ui=0#/')), null, wide, iconsOf);
    expect(face.panels).toEqual([]);
    expect(face.icons).toEqual([]);
  });
});
