// The Storm page on a phone lower than the reference frame (the stage's row (b), KEEPER's by the lead's ruling of Dec 12, 2026,
// 2:13 PM MT: "Storm's tower on the heading at 393x660 and 360x640").
//
// SCREENS R03 (line 53): "Each block stays fixed to the corner or edge it is nearest in the reference ... The 3D objects stay centred
// in the room left between the blocks". On an iPhone frame lower than 852 px times s the heading keeps its distance from the top and
// the four facts theirs from the foot. Held here (src/scenes/storm/framing.ts, `stormFraming`): the rows from the sculpture's top to
// the rod's foot stand inside the room between them on every such frame, the picture smaller where the room is lower than the band;
// nothing changes on the reference frame, on a taller one, on the other layouts or on a Short or a Glance frame; the framing changes
// with the height without a step; and the rod's marks and the picture's name stand where that framing lays them
// (src/ui/screens/group3/storm.tsx, `rodParts`; src/ui/screens/shared/staged.ts, `stagedOn`).
import { readFileSync } from 'node:fs';
import { beforeAll, describe, expect, it } from 'vitest';
import { parseAddress } from '../src/app/address';
import type { AppConfig } from '../src/core/config';
import type { WorldFormat } from '../src/core/frame';
import { screenValues, setValues } from '../src/data/load';
import { stageFrame } from '../src/scenes';
import { fitFraming, screenRest } from '../src/scenes/camera';
import { stormFraming, stormPhoneRoom } from '../src/scenes/storm/framing';
import { STORM_PHONE_ROOM } from '../src/scenes/storm/settings';
import { placeStyle } from '../src/ui/frame/PartView';
import { frameLayout } from '../src/ui/layout/layout';
import type { ScreenDefinition, ScreenPart, ScreenProps, Values } from '../src/ui/screens/contract';
import { phoneRodStaged, rodBox, rodY } from '../src/ui/screens/group3/storm';
import { SCREENS } from '../src/ui/screens/registry';
import { stagedOn } from '../src/ui/screens/shared/staged';
import { diskSet, SHOWCASE } from './dataSet';

const CONFIG = JSON.parse(readFileSync('config/showcase.json', 'utf8')) as AppConfig;
const REFERENCE = CONFIG.sizes.iphone;
const ROOM = stormPhoneRoom(CONFIG);
/** Short phones a visitor holds: the two of the row, a narrow 320, iPhone SE, the reference phone with the browser's bars shown and folded. */
const SHORT = [[393, 660], [360, 640], [320, 640], [375, 667], [393, 745], [393, 800]] as const;
/** The two frames the row names. */
const NAMED = [[393, 660], [360, 640]] as const;
const format = (width: number, height: number) => ({ layout: 'iphone' as const, width, height });
const world = (width: number, height: number): WorldFormat => ({ ...format(width, height), pixelRatio: 2, tier: 'final', capture: true, diagnostic: null });
const never = () => undefined;

function propsOf(size: readonly [number, number], values: Values, insets?: Parameters<typeof frameLayout>[2]): ScreenProps {
  return {
    frame: frameLayout(size[0], size[1], insets),
    address: { ...parseAddress('#/storm', CONFIG), place: 'denver-co', mode: 'capture' },
    nav: { go: never, set: never, back: never, openSearch: never, closeSearch: never, askLocation: never, href: () => '' },
    values,
    state: { name: null, words: [], slot: null, note: null, bare: false },
    time: { motionBars: 0, worldMinutes: 0 },
    reducedMotion: false,
  } as unknown as ScreenProps;
}
const partsOf = (props: ScreenProps): ScreenPart[] => (SCREENS as unknown as Record<string, ScreenDefinition>).storm!.parts(props);
const cameraOf = (width: number, height: number, extra: Partial<WorldFormat> = {}) =>
  stageFrame({ address: parseAddress('/storm', CONFIG), format: { ...world(width, height), ...extra }, motionBars: 0, worldMs: Date.parse(CONFIG.showcase.moment), place: { id: 'denver-co', latDeg: 39.7392, lonDeg: -104.9903, heightM: 1609, utcOffsetMinutes: -360 }, values: null, config: CONFIG }).camera;

describe('the Storm page on a phone lower than the reference frame: the stage', () => {
  it('the band is the config\'s own: the sculpture\'s seen top to the rod\'s foot on the slab; the room is under the heading and over the facts', () => {
    const rest = screenRest(CONFIG, 'storm', 'iphone');
    expect(ROOM.bandTopPx).toBe(rest.box.y0);
    expect(ROOM.bandFootPx).toBe(rest.seen.contactY);
    expect(ROOM.bandFootPx).toBeGreaterThan(rest.box.y1);
    expect(ROOM.topPx).toBe(STORM_PHONE_ROOM.topPx);
    expect(ROOM.footPx).toBe(STORM_PHONE_ROOM.footPx);
    // The reference frame's own picture stands in the room, so it is never moved there.
    expect(ROOM.bandTopPx).toBeGreaterThan(ROOM.topPx);
    expect(ROOM.bandFootPx).toBeLessThan(ROOM.footPx);
  });

  it('on the reference frame, on a taller phone, on the other layouts and on a Short or a Glance frame there is no framing of its own', () => {
    expect(stormFraming(CONFIG, format(393, 852))).toBeNull();
    expect(stormFraming(CONFIG, format(393, 900))).toBeNull();
    expect(stormFraming(CONFIG, format(600, 1100))).toBeNull();
    expect(stormFraming(CONFIG, { layout: 'desktop', width: 1408, height: 792 })).toBeNull();
    expect(stormFraming(CONFIG, { layout: 'ipad', width: 1194, height: 700 })).toBeNull();
    expect(stormFraming(CONFIG, { ...format(300, 300), glance: true })).toBeNull();
    expect(stormFraming(CONFIG, { ...format(560, 330), short: true })).toBeNull();
    // And the camera there is the one it was: the fitted framing's.
    const whole = cameraOf(393, 852), fit = fitFraming(CONFIG, format(393, 900)), tall = cameraOf(393, 900);
    expect(tall.focalPx).toBe(whole.focalPx * fit.scale);
    expect(tall.horizonY).toBeCloseTo(whole.horizonY! * fit.scale + fit.shiftY, 9);
  });

  for (const [width, height] of SHORT) {
    it(`${width} x ${height}: the tower, the rod and its foot stand in the room between the heading and the facts, about the middle column`, () => {
      const framing = stormFraming(CONFIG, format(width, height))!;
      expect(framing).not.toBeNull();
      const s = fitFraming(CONFIG, format(width, height)).scale;
      const lack = height - REFERENCE.height * s;
      expect(lack).toBeLessThan(0);
      const row = (reference: number) => reference * framing.scale + framing.shiftY;
      // A hundredth of a px for the arithmetic.
      expect(row(ROOM.bandTopPx)).toBeGreaterThanOrEqual(ROOM.topPx * s - 0.01);
      expect(row(ROOM.bandFootPx)).toBeLessThanOrEqual(ROOM.footPx * s + lack + 0.01);
      expect(framing.scale).toBeLessThanOrEqual(s);
      expect(framing.scale).toBeGreaterThanOrEqual(s * ROOM.leastShare);
      // The reference frame's middle column on the frame's.
      expect((REFERENCE.width / 2) * framing.scale + framing.shiftX).toBeCloseTo(width / 2, 9);
      // The scene's camera takes it: its lens is the reference's times the framing's scale, its horizon the reference's row laid by it.
      const camera = cameraOf(width, height), whole = cameraOf(REFERENCE.width, REFERENCE.height);
      expect(camera.focalPx).toBeCloseTo(whole.focalPx * framing.scale, 9);
      expect(camera.horizonY).toBeCloseTo(row(whole.horizonY!), 9);
      expect(camera.axisX).toBeCloseTo(whole.axisX * framing.scale + framing.shiftX, 9);
      // Nothing is seen that the reference picture does not hold: the frame's rows and columns lie inside it.
      expect((0 - framing.shiftY) / framing.scale).toBeGreaterThanOrEqual(0);
      expect((height - framing.shiftY) / framing.scale).toBeLessThanOrEqual(REFERENCE.height);
      expect((0 - framing.shiftX) / framing.scale).toBeGreaterThanOrEqual(0);
      expect((width - framing.shiftX) / framing.scale).toBeLessThanOrEqual(REFERENCE.width);
    });
  }

  it('where the room holds the band whole the picture keeps its size and the fitted framing\'s place', () => {
    // 10 px lower than the reference: the band (299 px) stands in the room (500 - 10 px) where the fitted framing has it.
    const framing = stormFraming(CONFIG, format(393, 842))!;
    const fit = fitFraming(CONFIG, format(393, 842));
    expect(framing.scale).toBe(fit.scale);
    expect(framing.shiftY).toBeCloseTo(fit.shiftY, 9);
    expect(framing.shiftX).toBeCloseTo(fit.shiftX, 9);
  });

  it('at 393 x 660 the picture keeps its whole size and is moved down under the heading; at 360 x 640 it is a little smaller', () => {
    const a = stormFraming(CONFIG, format(393, 660))!, b = stormFraming(CONFIG, format(360, 640))!;
    expect(a.scale).toBe(1);
    // The fitted framing laid the sculpture's top at row 138; it stands at the room's top now.
    expect(ROOM.bandTopPx + fitFraming(CONFIG, format(393, 660)).shiftY).toBe(138);
    expect(ROOM.bandTopPx * a.scale + a.shiftY).toBeCloseTo(ROOM.topPx, 9);
    expect(b.scale).toBeLessThan(1);
    expect(b.scale).toBeGreaterThan(0.9);
  });

  it('the framing follows the height without a step: a px of height moves no row of the picture by more than a px and a half', () => {
    for (let height = 560; height < 852; height += 1) {
      const a = stormFraming(CONFIG, format(393, height))!, b = stormFraming(CONFIG, format(393, height + 1)) ?? fitFraming(CONFIG, format(393, height + 1));
      for (const reference of [ROOM.bandTopPx, ROOM.bandFootPx]) {
        expect(Math.abs(reference * a.scale + a.shiftY - (reference * b.scale + b.shiftY)), `${height} row ${reference}`).toBeLessThan(1.5);
      }
    }
  });
});

describe('the Storm page on a phone lower than the reference frame: the page', () => {
  let showcase: Values;
  beforeAll(async () => {
    showcase = screenValues(setValues(await diskSet(SHOWCASE), 'showcase'), 'denver-co') as unknown as Values;
  });
  /** A part's rows on the frame: its place and its type's block (`block.y` from its top, `block.height` high). */
  const rowsOf = (part: ScreenPart, props: ScreenProps): { top: number; foot: number } => {
    const top = (placeStyle(part.at, props.frame).top as number) + ((part.block && part.block.y) || 0) * props.frame.s;
    return { top, foot: top + ((part.block && part.block.height) || 0) * props.frame.s };
  };

  it('the reference frame keeps its marks at their reference places, and its picture where the layout lays it', () => {
    expect(phoneRodStaged(frameLayout(393, 852))).toBeNull();
    expect(phoneRodStaged(frameLayout(1408, 792))).toBeNull();
    const props = propsOf([393, 852], showcase);
    const marks = partsOf(props).filter((part) => part.name.startsWith('own:rod-'));
    expect(marks.length).toBeGreaterThan(0);
    for (const mark of marks) expect(mark.at.from).toEqual(['centre', 'middle']);
    const staged = stagedOn(props.frame, 'storm');
    expect(staged.scale).toBe(props.frame.s);
    expect(staged.y(234)).toBe(props.frame.y(234, 'middle'));
  });

  for (const size of NAMED) {
    it(`${size[0]} x ${size[1]}: the sculpture's top stands under the heading and the rod's foot over the facts, where the fitted framing laid the top on the heading`, () => {
      const props = propsOf(size, showcase);
      const parts = partsOf(props);
      const heading = rowsOf(parts.find((part) => part.name === 'title')!, props);
      const facts = parts.filter((part) => part.name.startsWith('fact:')).map((part) => rowsOf(part, props));
      expect(facts.length).toBe(4);
      const framing = stormFraming(CONFIG, format(size[0], size[1]))!, fit = fitFraming(CONFIG, format(size[0], size[1]));
      // Before: the top over the heading's foot.
      expect(ROOM.bandTopPx * fit.scale + fit.shiftY).toBeLessThan(heading.foot);
      // Now: a mark's room (12 px) and more under it, and as much over the facts.
      expect(ROOM.bandTopPx * framing.scale + framing.shiftY).toBeGreaterThanOrEqual(heading.foot + 12);
      expect(ROOM.bandFootPx * framing.scale + framing.shiftY).toBeLessThanOrEqual(Math.min(...facts.map((fact) => fact.top)) - 12 + 0.01);
    });

    it(`${size[0]} x ${size[1]} with the reference phone's own insets (the heading 40 px lower): the same room holds`, () => {
      const props = propsOf(size, showcase, REFERENCE.insets);
      const parts = partsOf(props);
      const heading = rowsOf(parts.find((part) => part.name === 'title')!, props);
      const facts = parts.filter((part) => part.name.startsWith('fact:')).map((part) => rowsOf(part, props));
      const framing = stormFraming(CONFIG, format(size[0], size[1]))!;
      // The room's two rows are these: the heading's foot and the facts' top on the reference frame, 12 px clear of each.
      expect(heading.foot).toBeCloseTo(ROOM.topPx - 12, 0);
      expect(ROOM.bandTopPx * framing.scale + framing.shiftY).toBeGreaterThanOrEqual(heading.foot + 12 - 0.5);
      expect(ROOM.bandFootPx * framing.scale + framing.shiftY).toBeLessThanOrEqual(Math.min(...facts.map((fact) => fact.top)) - 12 + 0.5);
    });
  }

  for (const size of SHORT) {
    it(`${size[0]} x ${size[1]}: the rod's marks stand where the stage's framing lays the rod, and the picture's name over the sculpture's box`, () => {
      const props = propsOf(size, showcase);
      const staged = phoneRodStaged(props.frame)!;
      expect(staged).not.toBeNull();
      const framing = stormFraming(CONFIG, format(size[0], size[1]))!;
      expect(staged.scale).toBe(framing.scale);
      const parts = partsOf(props);
      const marks = parts.filter((part) => part.name.startsWith('own:rod-'));
      const box = rodBox('iphone')!;
      const top = Number(showcase.get('storm.top')!.raw);
      // A phone too narrow for the marks at the rod's right has none (320 px); every other has the top and the round heights.
      if (size[0] > 330) expect(marks.length).toBeGreaterThan(1);
      for (const part of marks) {
        const ft = part.name === 'own:rod-top' ? top : Number(part.name.slice('own:rod-'.length));
        const style = placeStyle(part.at, props.frame);
        expect(style.top as number, part.name).toBeCloseTo(rodY(box, 'iphone', top, ft) * framing.scale + framing.shiftY, 6);
        expect(style.left as number, part.name).toBeGreaterThan(box.x1 * framing.scale + framing.shiftX);
        // Inside the room between the heading and the facts, by half a line.
        expect(style.top as number, part.name).toBeGreaterThan(ROOM.topPx * props.frame.s - 8);
        expect(style.top as number, part.name).toBeLessThan(size[1] - (REFERENCE.height - ROOM.footPx) * props.frame.s + 8);
      }
      // The marks keep a line between two, however small the picture.
      const rows = marks.map((part) => placeStyle(part.at, props.frame).top as number).sort((a, b) => a - b);
      for (let at = 1; at < rows.length; at += 1) expect(rows[at] - rows[at - 1]).toBeGreaterThan(14.3);
      const picture = parts.find((part) => part.name === 'own:picture')!;
      const rest = screenRest(CONFIG, 'storm', 'iphone');
      expect(picture.at.y).toBeCloseTo(rest.box.y0 * framing.scale + framing.shiftY, 6);
      expect(picture.at.x).toBeCloseTo(Math.max(0, rest.box.x0 * framing.scale + framing.shiftX), 6);
    });
  }
});
