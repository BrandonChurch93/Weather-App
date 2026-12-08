// The chips follow the land (src/ui/frame/land.ts; fault 128, the lead's order of Dec 6, 2026, 1:32 PM MT).
// The land's readout `share` is its builder's and is not in this tree yet: it is pinned here with made values.
import { describe, expect, it } from 'vitest';
import { createLandFade, LAND_FADE_BEATS, LAND_PART, landShare, landStrengthStill, partCanDraw, partsCanDraw, partShare, partsLacking, partsOnLand, sceneInHand, standsOnLand } from '../src/ui/frame/land';

/** `info()` as the runtime answers it: the land's part as given, in the frame drawn last unless `inFrame` is false. */
const infoWith = (land: unknown, others: Record<string, unknown> = {}, inFrame = true) => ({ world: { last: { builtParts: [...Object.keys(others), ...(inFrame ? [LAND_PART] : [])] }, parts: { ...others, [LAND_PART]: land } } });
/** The land's readout from its builder's head on (src/world/land/index.ts, `info()`). */
const land = (over: Record<string, unknown>) => ({ asked: true, failed: null, read: false, firstRead: false, ahead: false, first: false, share: 0, grow: 1, draws: 0, ...over });

describe('how much of the land has come', () => {
  it('reads the share the land hands, held between 0 and 1', () => {
    expect(landShare(infoWith({ share: 0 }))).toBe(0);
    expect(landShare(infoWith({ share: 0.4 }))).toBe(0.4);
    expect(landShare(infoWith({ share: 1 }))).toBe(1);
    expect(landShare(infoWith({ share: 7 }))).toBe(1);
    expect(landShare(infoWith({ share: -1 }))).toBe(0);
  });
  it('reads the land as its builder hands it: none with the slab and no body, between while it comes, whole when it stands', () => {
    expect(landShare(infoWith(land({})))).toBe(0);
    expect(landShare(infoWith(land({ firstRead: true, first: true, share: 0.3, draws: 2 })))).toBe(0.3);
    expect(landShare(infoWith(land({ firstRead: true, first: true, share: 1, draws: 2 })))).toBe(1);
    expect(landShare(infoWith(land({ read: true, ahead: true, share: 1, draws: 2 })))).toBe(1);
  });
  it('reads no land in the frames of the opening on the Map that leave it out (the blue of the icon), and its own share once it is in the frame', () => {
    const blue = { world: { last: { builtParts: ['glass', 'sky', 'water'] }, parts: { [LAND_PART]: land({ read: true, share: 1 }) } } };
    expect(landShare(blue)).toBe(1);
    expect(landShare(blue, true)).toBe(0);
    expect(landShare(infoWith(land({ read: true, share: 0.3, draws: 2 })), true)).toBe(0.3);
    expect(landShare(infoWith(land({ read: true, share: 1, draws: 2 })), true)).toBe(1);
    // The chips on such a page: none over the blue, none while the land rises, then by the type's fade.
    const fade = createLandFade(1);
    expect([landShare(blue, true), landShare(blue, true), 0, 0.5, 1, 1, 1].map((share, at) => fade.read(share, at * 0.5))).toEqual([0, 0, 0, 0, 0, 0.5, 1]);
  });
  it('lets the share win over the older words of the readout', () => {
    expect(landShare(infoWith({ asked: true, read: true, share: 0.5 }))).toBe(0.5);
    expect(landShare(infoWith({ asked: true, read: false, share: 1 }))).toBe(1);
  });
  it('reads a land that hands no share: nothing until its file is read, whole from then', () => {
    expect(landShare(infoWith({ asked: false, failed: null, read: false, draws: 0 }))).toBe(1);
    expect(landShare(infoWith({ asked: true, failed: null, read: false, draws: 0 }))).toBe(0);
    expect(landShare(infoWith({ asked: true, failed: null, read: true, draws: 2 }))).toBe(1);
  });
  it('goes on without a land whose read failed', () => {
    expect(landShare(infoWith({ asked: true, failed: 'TypeError: Failed to fetch', read: false, share: 0 }))).toBe(1);
  });
  it('reads only a land in the frame drawn: one asked for ahead on another screen holds nothing back', () => {
    expect(landShare(infoWith(land({}), { sky: { draws: 1 } }, false))).toBe(1);
    expect(landShare(infoWith(land({ share: 0 }), {}, false))).toBe(1);
  });
  it('is whole where nothing says otherwise: no land in the world, no readout, a runtime that is not there', () => {
    expect(landShare({ world: { last: { builtParts: [] }, parts: {} } })).toBe(1);
    expect(landShare({ world: { parts: { [LAND_PART]: { share: 0 } } } })).toBe(1);
    expect(landShare({ world: null })).toBe(1);
    expect(landShare(null)).toBe(1);
    expect(landShare(undefined)).toBe(1);
    expect(partShare(3)).toBe(1);
    expect(partShare({ draws: 4 })).toBe(1);
  });
});

describe('whether the scene in view is in hand', () => {
  it('is in hand when no part of the frame asked for a file', () => {
    expect(sceneInHand({ world: { last: { builtParts: ['sky', 'water', LAND_PART] }, parts: { sky: { draws: 1 }, water: 3, [LAND_PART]: { asked: false, read: false, share: 0 } } } })).toBe(true);
    expect(sceneInHand(null)).toBe(true);
  });
  it('waits for every part of the frame that asked, until it can draw', () => {
    expect(sceneInHand(infoWith({ asked: true, read: false }))).toBe(false);
    expect(sceneInHand(infoWith({ asked: true, read: true }, { moon: { asked: true, read: false } }))).toBe(false);
    expect(sceneInHand(infoWith({ asked: true, read: true }, { moon: { asked: true, read: true } }))).toBe(true);
    expect(sceneInHand(infoWith(land({})))).toBe(false);
  });
  it('is in hand once the land can draw in the next frame: its files read, or its small first body', () => {
    // No frame is drawn while a page holds, so the share stands at 0 and is not what the hold waits for.
    expect(partCanDraw(land({ read: true }))).toBe(true);
    expect(partCanDraw(land({ firstRead: true }))).toBe(true);
    expect(partCanDraw(land({ share: 1 }))).toBe(true);
    expect(partCanDraw(land({ share: 0.5 }))).toBe(false);
    expect(sceneInHand(infoWith(land({ firstRead: true })))).toBe(true);
  });
  it('does not wait for a part whose read failed, nor for one that is not in the frame', () => {
    expect(sceneInHand(infoWith({ asked: true, read: false, failed: 'gone' }))).toBe(true);
    expect(sceneInHand(infoWith(land({}), { sky: { draws: 1 } }, false))).toBe(true);
    expect(partsLacking(infoWith(land({}), { moon: { asked: true, read: false } }))).toEqual([LAND_PART, 'moon']);
    expect(partsLacking(infoWith(land({ firstRead: true })))).toEqual([]);
    // What a page waits for is read by name, in the frame drawn last or not (the frame before, drawn again, has no land).
    expect(partsCanDraw(infoWith(land({}), {}, false), [LAND_PART])).toBe(false);
    expect(partsCanDraw(infoWith(land({ firstRead: true }), {}, false), [LAND_PART])).toBe(true);
    expect(partsCanDraw(null, [LAND_PART])).toBe(true);
  });
});

describe('what stands on the land', () => {
  const PARTS = [
    { name: 'title' }, { name: 'own:stamp' }, { name: 'own:headline' }, { name: 'own:line' }, { name: 'layer:rain', group: 'layers' }, { name: 'own:legend' }, { name: 'own:time-bar' },
    { name: 'chip:denver-co', group: 'chips' }, { name: 'chip:phoenix-az', group: 'chips' }, { name: 'own:chip-leaving:omaha-ne' }, { name: 'own:storm-pointer:atlanta', group: 'chips' },
  ];
  const names = (land: number, route = 'map') => partsOnLand(route, PARTS, land).map((one) => one.part.name);
  it('names the chips, a chip that leaves and the storm pointers on the Map, and no type on the sky', () => {
    expect(PARTS.filter((part) => standsOnLand('map', part)).map((part) => part.name)).toEqual(['chip:denver-co', 'chip:phoenix-az', 'own:chip-leaving:omaha-ne', 'own:storm-pointer:atlanta']);
  });
  it('names nothing off the Map', () => {
    for (const route of ['now', 'places', 'storm', 'warning', 'search']) expect(PARTS.some((part) => standsOnLand(route, part))).toBe(false);
  });
  it('draws no chip, dot or pointer while the land has not come, and keeps the type on the sky', () => {
    expect(names(0)).toEqual(['title', 'own:stamp', 'own:headline', 'own:line', 'layer:rain', 'own:legend', 'own:time-bar']);
  });
  it('draws them by the land as they come, in the screen\'s own order, and the rest whole', () => {
    const half = partsOnLand('map', PARTS, 0.5);
    expect(half.map((one) => one.part.name)).toEqual(PARTS.map((part) => part.name));
    expect(half.filter((one) => one.byLand === 0.5).map((one) => one.part.name)).toEqual(['chip:denver-co', 'chip:phoenix-az', 'own:chip-leaving:omaha-ne', 'own:storm-pointer:atlanta']);
    expect(half.filter((one) => one.byLand === 1).length).toBe(7);
  });
  it('draws every part whole once the land is whole, and on every other screen whatever the land', () => {
    expect(partsOnLand('map', PARTS, 1).every((one) => one.byLand === 1)).toBe(true);
    expect(names(0, 'places')).toEqual(PARTS.map((part) => part.name));
  });
});

describe('the chips\' coming', () => {
  it('has nothing to come where the land was whole when the page first read it', () => {
    const fade = createLandFade();
    expect(fade.read(1, 0)).toBe(1);
    expect(fade.read(1, 0.1)).toBe(1);
  });
  it('draws nothing while the land is not whole, at any share under 1', () => {
    const fade = createLandFade();
    expect(fade.read(0, 0)).toBe(0);
    expect(fade.read(0.5, 0.2)).toBe(0);
    expect(fade.read(0.99, 0.4)).toBe(0);
  });
  it('comes over the type\'s fade from the frame the land is whole: 1 beat', () => {
    expect(LAND_FADE_BEATS).toBe(1);
    const fade = createLandFade();
    fade.read(0, 2);
    expect(fade.read(1, 2.5)).toBe(0);
    expect(fade.read(1, 2.75)).toBe(0.25);
    expect(fade.read(1, 3)).toBe(0.5);
    expect(fade.read(1, 3.5)).toBe(1);
    expect(fade.read(1, 3.6)).toBe(1);
  });
  it('never falls while it comes, and stands whole after', () => {
    const fade = createLandFade();
    fade.read(0, 0);
    let last = -1;
    for (let beats = 1; beats <= 3; beats += 0.05) {
      const now = fade.read(1, beats);
      expect(now).toBeGreaterThanOrEqual(last);
      last = now;
    }
    expect(last).toBe(1);
  });
  it('starts again where the land goes again (a share that falls under 1)', () => {
    const fade = createLandFade();
    fade.read(0, 0);
    fade.read(1, 1);
    expect(fade.read(1, 2)).toBe(1);
    expect(fade.read(0.2, 3)).toBe(0);
    expect(fade.read(1, 4)).toBe(0);
    expect(fade.read(1, 4.5)).toBe(0.5);
  });
  it('has no fade in capture: a frame is whole or without them', () => {
    expect(landStrengthStill(0)).toBe(0);
    expect(landStrengthStill(0.99)).toBe(0);
    expect(landStrengthStill(1)).toBe(1);
  });
});
