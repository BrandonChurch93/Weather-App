// Pages inside a screen (SCREENS R33, D66): the swipe, the keys, and the dots as one control with the copy's spoken name.
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { PageDots } from '../src/ui/controls/PageDots';
import { Press } from '../src/ui/controls/Press';
import { PAGE_DOTS, SWIPE_LEAST_PX, pageAfter, pageCount, pageForKey, swipeStep } from '../src/ui/controls/pages';

describe('pages', () => {
  it('a swipe to the left of 24 px or more, more sideways than up or down, is the next page; to the right the one before', () => {
    expect(SWIPE_LEAST_PX).toBe(24);
    expect(swipeStep(-24, 0)).toBe(1);
    expect(swipeStep(24, 10)).toBe(-1);
    expect(swipeStep(-23, 0)).toBe(0);
    expect(swipeStep(-30, 30)).toBe(0);
    expect(swipeStep(-30, -40)).toBe(0);
    expect(swipeStep(-40, 0, 2)).toBe(0);
    expect(swipeStep(-48, 0, 2)).toBe(1);
  });
  it('pages do not wrap', () => {
    expect(pageAfter(0, 2, -1)).toBe(0);
    expect(pageAfter(0, 2, 1)).toBe(1);
    expect(pageAfter(1, 2, 1)).toBe(1);
  });
  it('Left and Right move a page, Home and End go to the ends, other keys are not page keys', () => {
    expect(pageForKey('ArrowRight', 0, 3)).toBe(1);
    expect(pageForKey('ArrowLeft', 0, 3)).toBe(0);
    expect(pageForKey('End', 0, 3)).toBe(2);
    expect(pageForKey('Home', 2, 3)).toBe(0);
    expect(pageForKey('Enter', 0, 3)).toBeNull();
  });
  it('R33: five places at four to a page are two pages; twelve at five are three; none is one', () => {
    expect(pageCount(5, 4)).toBe(2);
    expect(pageCount(12, 5)).toBe(3);
    expect(pageCount(0, 4)).toBe(1);
  });
  it('the dots are one control named by the words handed in, two dots 6 px wide and 8 px apart, the page shown lit', () => {
    const html = renderToStaticMarkup(createElement(PageDots, { s: 1, count: 2, page: 0, spoken: 'Page 1 of 2', onPage: () => undefined }));
    expect(html.match(/<button/g)).toHaveLength(1);
    expect(html).toContain('data-control="pages"');
    expect(html).toContain('aria-label="Page 1 of 2"');
    expect(html.match(/data-dot=/g)).toHaveLength(2);
    expect(html.indexOf('data-dot="lit"')).toBeLessThan(html.indexOf('data-dot=""'));
    expect(html).toContain(`width:${PAGE_DOTS.dot}px`);
    expect(html).toContain(`gap:${PAGE_DOTS.gap}px`);
    expect(html).toContain('data-target');
  });
  it('with one page no dots are drawn', () => {
    expect(renderToStaticMarkup(createElement(PageDots, { s: 1, count: 1, page: 0, spoken: 'Page 1 of 1', onPage: () => undefined }))).toBe('');
  });
});

describe('Press', () => {
  it('writes aria-selected, true or false, only when `selected` is given', () => {
    const html = (selected?: boolean) => renderToStaticMarkup(createElement(Press, { onPress: () => undefined, role: 'tab', selected }, 'Rain'));
    expect(html(true)).toContain('aria-selected="true"');
    expect(html(false)).toContain('aria-selected="false"');
    expect(html()).not.toContain('aria-selected');
  });
});
