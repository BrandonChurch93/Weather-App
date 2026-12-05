// The iPhone Warning sheet's drag (SCREENS R30, D20): rests at top 371, rises to top 104,
// closes when dragged down past top 500, all scaled by s.
import { describe, expect, it } from 'vitest';
import { frameLayout } from '../src/ui/layout/layout';
import { sheetDrag, sheetLetGo, sheetTop } from '../src/ui/frame/sheet';

const iphone = frameLayout(393, 852, { top: 54, right: 0, bottom: 22, left: 0 });
const upright = frameLayout(834, 1194);

describe('the Warning sheet on iPhone', () => {
  it('on the reference frame the three tops are 371, 104 and 500', () => {
    expect(iphone.layout).toBe('iphone');
    expect([sheetTop(iphone, 'rest'), sheetTop(iphone, 'raised'), sheetTop(iphone, 'close')]).toEqual([371, 104, 500]);
  });
  it('follows the finger one for one and never rises above top 104', () => {
    expect(sheetDrag(iphone, 371, 40)).toEqual({ top: 411, closes: false });
    expect(sheetDrag(iphone, 371, -100).top).toBe(271);
    expect(sheetDrag(iphone, 371, -400).top).toBe(104);
  });
  it('closes when let go past top 500, not at it', () => {
    expect(sheetDrag(iphone, 371, 129)).toEqual({ top: 500, closes: false });
    expect(sheetLetGo(iphone, 500)).toBe('rest');
    expect(sheetDrag(iphone, 371, 130)).toEqual({ top: 501, closes: true });
    expect(sheetLetGo(iphone, 501)).toBe('closed');
  });
  it('let go between its rests it goes to the nearer one', () => {
    expect(sheetLetGo(iphone, 200)).toBe('raised');
    expect(sheetLetGo(iphone, 300)).toBe('rest');
    expect(sheetLetGo(iphone, 104)).toBe('raised');
  });
  it('on an upright iPad (the iPhone layout at a larger scale) the tops scale by s', () => {
    expect(upright.layout).toBe('iphone');
    const s = upright.s;
    expect(sheetTop(upright, 'close') - sheetTop(upright, 'rest')).toBeCloseTo((500 - 371) * s, 6);
    expect(sheetTop(upright, 'rest') - sheetTop(upright, 'raised')).toBeCloseTo((371 - 104) * s, 6);
    expect(sheetLetGo(upright, sheetTop(upright, 'close') + 1)).toBe('closed');
  });
});
