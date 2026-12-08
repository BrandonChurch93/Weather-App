// The device bars of `chrome=1` (SCREENS.md 2, R01; src/ui/frame/chrome.ts): drawn only under a size given by its
// name, in the bands the insets leave free, so that no bar lies on the screen's first line.
import { describe, expect, it } from 'vitest';
import type { AppConfig } from '../src/core/config';
import { parseAddress } from '../src/app/address';
import { insetsInMove, type SizeEnd } from '../src/app/insetsInMove';
import { deviceBars, HOME_BAR_OVER_BOTTOM } from '../src/ui/frame/chrome';
import { readJson } from './helpers';

const config = readJson<AppConfig>('config/showcase.json');
const full = config.sizes.iphone.insets;
const NONE = { top: 0, right: 0, bottom: 0, left: 0 };
const at = (address: string) => parseAddress(address, config);
const end = (name: 'ipad' | 'iphone'): SizeEnd => ({ width: config.sizes[name].width, height: config.sizes[name].height, insets: config.sizes[name].insets });

describe('the device bars under chrome=1', () => {
  it('stand as the pictures have them on the named iPhone size: the status bar at the top edge, the home bar 8 px over the bottom', () => {
    expect(deviceBars(at('/?size=iphone&chrome=1'), 'iphone', full, full)).toEqual({ statusTop: 0, homeBottom: HOME_BAR_OVER_BOTTOM });
  });

  it('are not drawn without chrome=1, nor on Desktop or iPad', () => {
    expect(deviceBars(at('/?size=iphone'), 'iphone', full, full)).toBeNull();
    expect(deviceBars(at('/?size=ipad&chrome=1'), 'ipad', config.sizes.ipad.insets, full)).toBeNull();
    expect(deviceBars(at('/?size=desktop&chrome=1'), 'desktop', config.sizes.desktop.insets, full)).toBeNull();
  });

  it('are not drawn with no size= (the insets are the device\'s own), whatever the window\'s width', () => {
    // A 393 px window in a desktop browser: the iPhone layout by its width, no band at all.
    expect(deviceBars(at('/?chrome=1'), 'iphone', NONE, full)).toBeNull();
    // A phone: the device draws its own bars in its own bands.
    expect(deviceBars(at('/?chrome=1'), 'iphone', { top: 59, right: 0, bottom: 34, left: 0 }, full)).toBeNull();
  });

  it('are not drawn under a size given in px, which has no insets', () => {
    expect(deviceBars(at('/?size=393x852&chrome=1'), 'iphone', NONE, full)).toBeNull();
    expect(deviceBars(at('/?size=393x852&chrome=1'), 'iphone', full, full)).toBeNull();
  });

  it('are not drawn where the page hands no bands', () => {
    expect(deviceBars(at('/?size=iphone&chrome=1'), 'iphone', full, null)).toBeNull();
    expect(deviceBars(at('/?size=iphone&chrome=1'), 'iphone', full, undefined)).toBeNull();
  });

  it('come in with their bands in a move from iPad to iPhone: the status bar\'s lower edge is the top inset at every width', () => {
    const ipad = end('ipad');
    const iphone = end('iphone');
    const BAR = full.top;
    let drawn = 0;
    for (let width = ipad.width; width >= iphone.width; width -= 1) {
      const share = (width - ipad.width) / (iphone.width - ipad.width);
      const height = Math.round(ipad.height + (iphone.height - ipad.height) * share);
      const insets = insetsInMove(ipad, iphone, width, height);
      const bars = deviceBars(at('/?size=iphone&chrome=1'), 'iphone', insets, full);
      if (insets.top === 0 && insets.bottom === 0) {
        expect(bars).toBeNull();
        continue;
      }
      drawn += 1;
      if (insets.top > 0) expect(bars!.statusTop! + BAR).toBe(insets.top);
      else expect(bars!.statusTop).toBeNull();
      // The home bar never stands higher than its band: its upper edge (its rest plus its 5 px) is inside the bottom inset.
      if (insets.bottom > 0) expect(bars!.homeBottom! + 5).toBeLessThanOrEqual(insets.bottom);
      else expect(bars!.homeBottom).toBeNull();
    }
    expect(drawn).toBeGreaterThan(700);
  });
});
