// The marks of the measuring rod on the Short layout of Storm (a phone on its side, a wide low window): the cloud
// top and every 10,000 ft under it (kit/spec/SCREENS.md 4, screen 13; R28). Before this file the rod stood bare
// there. Held here: with room at the right of the rod as the stage's framing of the frame draws it, Storm carries
// all its marks there, the type at its own size; where the top mark as written has no room and its number alone has,
// it is the number alone; where the rod stands too near the frame's right edge for that (a phone on its side
// narrower than 800 px, a low window 1024 px wide) they stand at the left of the rod, number then rule (before
// Dec 12, 2026 the rod was bare there), all but the one that would lie on the anvil ("40,000" of the showcase's five). Warning on Short, whose panel stands at the left (src/ui/frame/sheet.ts,
// `shortPanel`), carries the same marks at the same places where they stand clear of the panel.
import { readFileSync } from 'node:fs';
import type { ReactElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { beforeAll, describe, expect, it } from 'vitest';
import { parseAddress } from '../src/app/address';
import type { AppConfig } from '../src/core/config';
import { screenValues, setValues } from '../src/data/load';
import { controlPlaces } from '../src/ui/controls/places';
import { placeStyle } from '../src/ui/frame/PartView';
import { labelWide, roleHigh } from '../src/ui/frame/typeBox';
import { shortPanel } from '../src/ui/frame/sheet';
import { frameLayout } from '../src/ui/layout/layout';
import type { ScreenDefinition, ScreenPart, ScreenProps, Values } from '../src/ui/screens/contract';
import { SHORT_ROD, SHORT_ROD_CLEAR, SHORT_ROD_TOP, SHORT_ROD_UNDER_BUTTON } from '../src/ui/screens/group3/places';
import { anvilBox, rodBox, rodMarks, rodY } from '../src/ui/screens/group3/storm';
import { SCREENS } from '../src/ui/screens/registry';
import { stagedOn } from '../src/ui/screens/shared/staged';
import { diskSet, SHOWCASE } from './dataSet';

const CONFIG = JSON.parse(readFileSync('config/showcase.json', 'utf8')) as AppConfig;
const never = () => undefined;
/** Large phones on their side and two wide low windows: room for the top mark as written. */
const WRITTEN = [[896, 414], [915, 412], [926, 428], [932, 430], [1180, 600], [1200, 500]] as const;
/** Phones on their side with less room at the right of the rod: the top mark is its number alone. */
const NUMBER = [[800, 360], [812, 375], [844, 390], [852, 393]] as const;
/** The rod stands at the frame's right edge: the marks stand at its left, the top one its number alone. */
const LEFT = [[620, 430], [667, 375], [704, 396], [720, 360], [736, 414], [740, 360], [780, 360], [1024, 600]] as const;
/** The lowest of them: the picture is small under type of the same size, and the top mark's number would lie on the anvil. */
const OVER = [[560, 320], [560, 340], [568, 320], [580, 320], [600, 340], [640, 360]] as const;
/**
 * Between them: the number would lie on the anvil at the left and under the search button over the rod, so it is left out.
 * The last three: at the left it would stand under 3 px off the end spheres and the button leaves no room to raise it (ruling D1215).
 */
const OUT = [[600, 320], [660, 320], [720, 320], [610, 330], [740, 330], [630, 340], [700, 340], [750, 340], [650, 350], [670, 350], [700, 350], [760, 350]] as const;
const NAMES = ['own:rod-top', 'own:rod-40000', 'own:rod-30000', 'own:rod-20000', 'own:rod-10000'];

function propsOf(size: readonly [number, number], route: string, values: Values, bare = false): ScreenProps {
  return {
    frame: frameLayout(size[0], size[1]),
    address: { ...parseAddress(`#/${route}`, CONFIG), mode: 'capture' },
    nav: { go: never, set: never, back: never, openSearch: never, closeSearch: never, askLocation: never, href: () => '' },
    values,
    state: { name: null, words: [], slot: null, note: null, bare },
    time: { motionBars: 0, worldMinutes: 0 },
    reducedMotion: false,
  } as unknown as ScreenProps;
}
const partsOf = (route: string, props: ScreenProps): ScreenPart[] => (SCREENS as unknown as Record<string, ScreenDefinition>)[route]!.parts(props);
const rodOf = (route: string, props: ScreenProps): ScreenPart[] => partsOf(route, props).filter((part) => part.name.startsWith('own:rod-'));
/** A mark's left end, px of the frame: at the right of the rod its rule's left end, at the left of the rod the left end of its number. */
const leftOf = (part: ScreenPart): number => (part.at.hang?.[0] === 'right' ? part.at.x - SHORT_ROD.rule - SHORT_ROD.ruleGap - labelWide(textOf(part), 'short') : part.at.x);
/** A mark's words as written: the number and its unit are two pieces of the type, a space between them. */
const textOf = (part: ScreenPart): string => renderToStaticMarkup(part.content as ReactElement).replace(/<[^>]+>/g, '').replace(/(\d)(ft)$/, '$1 $2');

describe('Short: the rod of Storm carries its marks', () => {
  let showcase: Values;
  beforeAll(async () => {
    showcase = screenValues(setValues(await diskSet(SHOWCASE), 'showcase'), 'denver-co') as unknown as Values;
  });

  it('every size here is the Short layout and the showcase storm tops out at 50,000 ft', () => {
    for (const size of [...WRITTEN, ...NUMBER, ...LEFT, ...OVER, ...OUT]) expect(frameLayout(size[0], size[1]).layout, size.join('x')).toBe('short');
    expect(rodMarks(showcase.get('storm.top')).map((mark) => mark.text)).toEqual(['50,000 ft', '40,000', '30,000', '20,000', '10,000']);
  });

  it('with room, the five marks as on the reference layouts: the top as written, the rest by number', () => {
    for (const size of WRITTEN) {
      const marks = rodOf('storm', propsOf(size, 'storm', showcase));
      expect(marks.map((part) => part.name), size.join('x')).toEqual(NAMES);
      expect(marks.map(textOf), size.join('x')).toEqual(['50,000 ft', '40,000', '30,000', '20,000', '10,000']);
    }
  });

  it('with less room the top mark is its number alone, as the marks under it are', () => {
    for (const size of NUMBER) {
      const marks = rodOf('storm', propsOf(size, 'storm', showcase));
      expect(marks.map((part) => part.name), size.join('x')).toEqual(NAMES);
      expect(marks.map(textOf), size.join('x')).toEqual(['50,000', '40,000', '30,000', '20,000', '10,000']);
    }
  });

  it('each mark stands at the right of the rod as the stage frames it, at its height, inside the frame and clear of the search button', () => {
    for (const size of [...WRITTEN, ...NUMBER]) {
      const props = propsOf(size, 'storm', showcase);
      const staged = stagedOn(props.frame, 'storm');
      const box = rodBox(staged.as)!;
      const button = controlPlaces(props.frame, 'storm', true).searchButton!;
      const half = roleHigh('label', 'short') / 2;
      const topFt = rodMarks(showcase.get('storm.top'))[0]!.ft;
      let over = -Infinity;
      for (const part of rodOf('storm', props)) {
        const tag = `${part.name} ${size.join('x')}`;
        const style = placeStyle(part.at, props.frame);
        const x = style.left as number;
        const y = style.top as number;
        const ft = part.name === 'own:rod-top' ? topFt : Number(part.name.replace('own:rod-', ''));
        expect(x, `${tag} x`).toBeCloseTo(staged.x(box.x1) + SHORT_ROD.out, 6);
        expect(y, `${tag} y`).toBeCloseTo(staged.y(rodY(box, staged.as, topFt, ft)), 6);
        expect(part.at.hang, tag).toEqual(['left', 'middle']);
        const right = x + SHORT_ROD.rule + SHORT_ROD.ruleGap + labelWide(textOf(part), 'short');
        expect(right, `${tag} right`).toBeLessThanOrEqual(size[0] - SHORT_ROD_CLEAR);
        expect(y - half, `${tag} top`).toBeGreaterThanOrEqual(SHORT_ROD_CLEAR);
        expect(y + half, `${tag} foot`).toBeLessThanOrEqual(size[1] - SHORT_ROD_CLEAR);
        expect(y - over, `${tag} apart`).toBeGreaterThanOrEqual(2 * half);
        over = y;
        const clear = right + SHORT_ROD_CLEAR <= button.x || x - SHORT_ROD_CLEAR >= button.x + (button.width ?? 0) || y - half - SHORT_ROD_CLEAR >= button.y + button.height || y + half + SHORT_ROD_CLEAR <= button.y;
        expect(clear, `${tag} search button`).toBe(true);
      }
    }
  });

  it('with no room at the right the marks stand at the left of the rod, the one on the anvil left out: number then rule, in the picture\'s half, inside the frame', () => {
    for (const size of LEFT) {
      const props = propsOf(size, 'storm', showcase);
      const staged = stagedOn(props.frame, 'storm');
      const box = rodBox(staged.as)!;
      const half = roleHigh('label', 'short') / 2;
      const topFt = rodMarks(showcase.get('storm.top'))[0]!.ft;
      const marks = rodOf('storm', props);
      expect(marks.map((part) => part.name), size.join('x')).toEqual(NAMES.filter((name) => name !== 'own:rod-40000'));
      expect(marks.map(textOf), size.join('x')).toEqual(['50,000', '30,000', '20,000', '10,000']);
      // The anvil as the stage's framing draws it: no number under the top mark lies on it.
      const cap = anvilBox(staged.as)!;
      const under = staged.y(cap.y1);
      expect(under, size.join('x')).toBeGreaterThan(staged.y(rodY(box, staged.as, topFt, 40000)) - half);
      for (const part of marks.slice(1)) expect((placeStyle(part.at, props.frame).top as number) - half, `${part.name} ${size.join('x')}`).toBeGreaterThanOrEqual(under);
      let over = -Infinity;
      for (const part of marks) {
        const tag = `${part.name} ${size.join('x')}`;
        const style = placeStyle(part.at, props.frame);
        const x = style.left as number;
        const y = style.top as number;
        const ft = part.name === 'own:rod-top' ? topFt : Number(part.name.replace('own:rod-', ''));
        expect(x, `${tag} x`).toBeCloseTo(staged.x(box.x0) - SHORT_ROD.out, 6);
        // The top mark is raised to its rest over the anvil's end spheres, and it stands there only with that room under the button.
        const at = staged.y(rodY(box, staged.as, topFt, ft));
        const crown = staged.y(cap.y0);
        const corner = controlPlaces(props.frame, 'storm', true).searchButton!;
        const raised = Math.min(at, crown + SHORT_ROD_TOP.rest * (under - crown) - half);
        if (part.name === 'own:rod-top') expect(raised - half, `${tag} under the button`).toBeGreaterThanOrEqual(corner.y + corner.height + SHORT_ROD_UNDER_BUTTON);
        expect(y, `${tag} y`).toBeCloseTo(part.name === 'own:rod-top' ? raised : at, 6);
        expect(part.at.hang, tag).toEqual(['right', 'middle']);
        const html = renderToStaticMarkup(part.content as ReactElement);
        expect(html, tag).toContain('data-rod-side="left"');
        // The rule is the last thing in the mark: it touches the rod's side.
        expect(html.indexOf('data-rod-text'), tag).toBeLessThan(html.lastIndexOf('margin-left'));
        const left = x - SHORT_ROD.rule - SHORT_ROD.ruleGap - labelWide(textOf(part), 'short');
        expect(left, `${tag} left`).toBeGreaterThanOrEqual(size[0] / 2);
        expect(y - half, `${tag} top`).toBeGreaterThanOrEqual(SHORT_ROD_CLEAR);
        expect(y + half, `${tag} foot`).toBeLessThanOrEqual(size[1] - SHORT_ROD_CLEAR);
        expect(y - over, `${tag} apart`).toBeGreaterThanOrEqual(2 * half);
        over = y;
        // Clear of the search button: beside it, or under it by the left side's own room (660 x 320 stands on it).
        const button = controlPlaces(props.frame, 'storm', true).searchButton!;
        const clear = x + SHORT_ROD_CLEAR <= button.x || left - SHORT_ROD_CLEAR >= button.x + (button.width ?? 0) || y - half - SHORT_ROD_UNDER_BUTTON >= button.y + button.height || y + half + SHORT_ROD_CLEAR <= button.y;
        expect(clear, `${tag} button`).toBe(true);
      }
    }
  });

  it('on the lowest frames the top mark\'s number stands over the rod\'s top, no rule: over the anvil, inside the frame, under the search button', () => {
    for (const size of OVER) {
      const props = propsOf(size, 'storm', showcase);
      const staged = stagedOn(props.frame, 'storm');
      const box = rodBox(staged.as)!;
      const cap = anvilBox(staged.as)!;
      const half = roleHigh('label', 'short') / 2;
      const tag = size.join('x');
      const marks = rodOf('storm', props);
      expect(marks.map((part) => part.name), tag).toEqual(NAMES.filter((name) => name !== 'own:rod-40000'));
      expect(marks.map(textOf), tag).toEqual(['50,000', '30,000', '20,000', '10,000']);
      const top = marks[0]!;
      const style = placeStyle(top.at, props.frame);
      const x = style.left as number;
      const y = style.top as number;
      const html = renderToStaticMarkup(top.content as ReactElement);
      expect(html, tag).toContain('data-rod-side="over"');
      expect(html, tag).not.toContain('margin-left');
      expect(html, tag).not.toContain('margin-right');
      expect(top.at.hang, tag).toEqual(['right', 'middle']);
      // Its right end at the rod's right side, its foot the given room over the rod's top.
      expect(x, `${tag} x`).toBeCloseTo(staged.x(box.x1), 6);
      expect(y + half, `${tag} foot`).toBeCloseTo(staged.y(box.y0) - SHORT_ROD_TOP.over, 6);
      // Left where it was, its foot would stand on the anvil's spheres; here it is over the anvil's top.
      expect(staged.y(rodY(box, staged.as, 50000, 50000)) + half - staged.y(cap.y0), `${tag} was on`).toBeGreaterThan(SHORT_ROD_TOP.onAnvil * (staged.y(cap.y1) - staged.y(cap.y0)));
      expect(y + half, `${tag} over the anvil`).toBeLessThanOrEqual(staged.y(cap.y0));
      expect(x, `${tag} right`).toBeLessThanOrEqual(size[0] - SHORT_ROD_CLEAR);
      expect(x - labelWide('50,000', 'short'), `${tag} left`).toBeGreaterThanOrEqual(size[0] / 2);
      const button = controlPlaces(props.frame, 'storm', true).searchButton!;
      expect(y - half - SHORT_ROD_UNDER_BUTTON, `${tag} button`).toBeGreaterThanOrEqual(button.y + button.height);
      // The marks under it keep the left of the rod.
      for (const part of marks.slice(1)) {
        expect(renderToStaticMarkup(part.content as ReactElement), `${part.name} ${tag}`).toContain('data-rod-side="left"');
        expect((placeStyle(part.at, props.frame).top as number) - half, `${part.name} ${tag}`).toBeGreaterThanOrEqual(staged.y(cap.y1));
      }
    }
    // The other frames of the left keep the top mark at the left, its rule at the rod's top: the picture is larger there.
    for (const size of LEFT) expect(renderToStaticMarkup(rodOf('storm', propsOf(size, 'storm', showcase))[0]!.content as ReactElement), size.join('x')).toContain('data-rod-side="left"');
  });

  it('kept at the left, the top number stands off the anvil\'s end spheres: raised to its rest wherever it stood lower', () => {
    // SEEN on stills, Dec 13, 2026 (667 x 375 and 700 x 350): the number's foot stood within a pixel of the spheres' rim.
    // MEASURED on stills the same day with the rest at 0.12: 2 px clear at 740 x 360 and 620 x 430; the rest is 0.1 since (D1215).
    const half = roleHigh('label', 'short') / 2;
    const footShare = (size: readonly [number, number]): { share: number; raise: number } => {
      const props = propsOf(size, 'storm', showcase);
      const staged = stagedOn(props.frame, 'storm');
      const cap = anvilBox(staged.as)!;
      const y = placeStyle(rodOf('storm', props)[0]!.at, props.frame).top as number;
      return { share: (y + half - staged.y(cap.y0)) / (staged.y(cap.y1) - staged.y(cap.y0)), raise: staged.y(rodY(rodBox(staged.as)!, staged.as, 50000, 50000)) - y };
    };
    for (const size of [[620, 430], [667, 375], [720, 360], [740, 360], [780, 360], [1024, 600]] as const) {
      const { share, raise } = footShare(size);
      expect(share, size.join('x')).toBeCloseTo(SHORT_ROD_TOP.rest, 6);
      expect(raise, size.join('x')).toBeGreaterThan(1.5);
      expect(raise, size.join('x')).toBeLessThan(4.5);
    }
  });

  it('where the top number can stand neither clear at the left nor over the rod it is left out: three marks at the left, none on the anvil', () => {
    // SEEN on stills, Dec 12, 2026 (600 x 320 and 640 x 340): "50,000" lay on or touched the anvil's spheres.
    for (const size of OUT) {
      const props = propsOf(size, 'storm', showcase);
      const marks = rodOf('storm', props);
      expect(marks.map((part) => part.name), size.join('x')).toEqual(['own:rod-30000', 'own:rod-20000', 'own:rod-10000']);
      expect(marks.map(textOf), size.join('x')).toEqual(['30,000', '20,000', '10,000']);
      const staged = stagedOn(props.frame, 'storm');
      const under = staged.y(anvilBox(staged.as)!.y1);
      const half = roleHigh('label', 'short') / 2;
      for (const part of marks) {
        expect(renderToStaticMarkup(part.content as ReactElement), `${part.name} ${size.join('x')}`).toContain('data-rod-side="left"');
        expect((placeStyle(part.at, props.frame).top as number) - half, `${part.name} ${size.join('x')}`).toBeGreaterThanOrEqual(under);
      }
      // Warning carries the same marks, or none where its panel stands in their way.
      const warning = rodOf('warning', propsOf(size, 'warning', showcase)).map((part) => part.name);
      expect(warning.includes('own:rod-top'), size.join('x')).toBe(false);
    }
  });

  it('no Short frame from 560 x 320 up leaves the rod bare: five at its right, or at its left four with the one on the anvil left out, or three where the top number has no clear place', () => {
    let topOut = 0;
    for (let W = 560; W <= 1290; W += 10) {
      for (let H = 320; H <= 630; H += 10) {
        if (frameLayout(W, H).layout !== 'short') continue;
        const marks = rodOf('storm', propsOf([W, H], 'storm', showcase));
        const left = marks[0]?.at.hang?.[0] === 'right';
        const names = marks.map((part) => part.name);
        const out = !names.includes('own:rod-top');
        expect(names, `${W}x${H}`).toEqual(left ? NAMES.filter((name) => name !== 'own:rod-40000' && !(out && name === 'own:rod-top')) : NAMES);
        // The top number is left out only on low frames between the two forms: 600 to 760 px wide, 320 to 350 px high.
        if (out) {
          topOut += 1;
          expect(W >= 600 && W <= 760 && H >= 320 && H <= 350, `${W}x${H}`).toBe(true);
        }
      }
    }
    expect(topOut).toBeGreaterThan(0);
  });

  it('Warning on Short carries Storm\'s marks at Storm\'s places, clear of its panel', () => {
    let written = 0;
    for (let W = 560; W <= 1290; W += 10) {
      for (let H = 320; H <= 630; H += 10) {
        const frame = frameLayout(W, H);
        if (frame.layout !== 'short') continue;
        const storm = rodOf('storm', propsOf([W, H], 'storm', showcase));
        const warning = rodOf('warning', propsOf([W, H], 'warning', showcase));
        const panel = shortPanel(frame);
        if (warning.length === 0) {
          // None only where Storm has none or one would stand over the panel.
          expect(storm.length === 0 || storm.some((mark) => leftOf(mark) < panel.x + panel.width + SHORT_ROD_CLEAR), `${W}x${H}`).toBe(true);
          continue;
        }
        written += 1;
        expect(warning.map((part) => [part.name, part.at.x, part.at.y]), `${W}x${H}`).toEqual(storm.map((part) => [part.name, part.at.x, part.at.y]));
        for (const mark of warning) expect(leftOf(mark), `${W}x${H}`).toBeGreaterThanOrEqual(panel.x + panel.width + SHORT_ROD_CLEAR);
      }
    }
    expect(written).toBeGreaterThan(0);
    expect(rodOf('warning', propsOf([852, 393], 'warning', showcase)).map((part) => part.name)).toEqual(NAMES);
    expect(rodOf('warning', propsOf([932, 430], 'warning', showcase, true))).toEqual([]);
  });

  it('nothing else changes: the reference layouts keep their marks, Glance and a bare page have none', () => {
    for (const size of [[1408, 792], [1194, 834], [393, 852]] as const) expect(rodOf('storm', propsOf(size, 'storm', showcase)).map((part) => part.name), size.join('x')).toEqual(NAMES);
    expect(rodOf('storm', propsOf([320, 240], 'storm', showcase))).toEqual([]);
    expect(rodOf('storm', propsOf([932, 430], 'storm', showcase, true))).toEqual([]);
    expect(rodOf('warning', propsOf([1408, 792], 'warning', showcase)).map((part) => part.name)).toEqual(NAMES);
  });
});
