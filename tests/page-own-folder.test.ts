// The page asks nothing outside its own folder (O28): every address its markup names is a `data:` one or a path
// under the folder the page lies in, and it declares its own icon, because a page with none makes the browser ask
// the host's root for `/favicon.ico`. The source page is read here; the built page's icon by tests/frame-checks.mjs.
import { existsSync, readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { STAND_IN_PAGE_ICON } from '../src/app/pageIcon';
import { APP_ICON_CLOUD } from '../src/film/home/draw';

/** Every address a tag of the markup names by `href`, `src`, `srcset`, `poster`, `action`, `data` or `content="...url=..."`. */
export function addressesOf(html: string): string[] {
  const markup = html.replace(/<!--[\s\S]*?-->/g, '');
  const found: string[] = [];
  for (const match of markup.matchAll(/\s(?:href|src|poster|action|data|manifest)\s*=\s*("([^"]*)"|'([^']*)'|([^\s>]+))/gi)) found.push(match[2] ?? match[3] ?? match[4] ?? '');
  for (const match of markup.matchAll(/\ssrcset\s*=\s*("([^"]*)"|'([^']*)')/gi)) for (const one of (match[2] ?? match[3] ?? '').split(',')) found.push(one.trim().split(/\s+/)[0] ?? '');
  for (const match of markup.matchAll(/url\(\s*['"]?([^'")]+)['"]?\s*\)/gi)) found.push(match[1] ?? '');
  return found;
}
/** Null when the address stays in the page's own folder; else why it does not. */
export function leavesFolder(address: string): string | null {
  if (address.startsWith('data:') || address.startsWith('#')) return null;
  if (/^[a-z][a-z0-9+.-]*:/i.test(address)) return 'names a host';
  if (address.startsWith('//')) return 'names a host';
  if (address.startsWith('/')) return 'starts at the host\'s root';
  if (address.split(/[?#]/)[0]!.split('/').includes('..')) return 'climbs out of the folder';
  return null;
}
const icons = (html: string): string[] => [...html.replace(/<!--[\s\S]*?-->/g, '').matchAll(/<link\b[^>]*\brel\s*=\s*["']?([^"'>]*)["']?[^>]*>/gi)].filter((match) => /\bicon\b/i.test(match[1] ?? '')).map((match) => match[0]);

describe('the page asks nothing outside its own folder', () => {
  // A build that is there is read for its addresses; its icon is read by `node tests/frame-checks.mjs --build`, which
  // builds first: a build left from an older tree is not this tree's page.
  const pages = ['index.html', ...(existsSync('dist/index.html') ? ['dist/index.html'] : [])];
  for (const page of pages) {
    it(`${page}: every address it names is a data one or a path under its own folder`, () => {
      const addresses = addressesOf(readFileSync(page, 'utf8'));
      expect(addresses.length).toBeGreaterThan(0);
      expect(addresses.map((address) => [address.slice(0, 60), leavesFolder(address)]).filter(([, why]) => why !== null)).toEqual([]);
    });
  }
  it('index.html: it declares its own icon, so the browser asks the host\'s root for none', () => {
    const declared = icons(readFileSync('index.html', 'utf8'));
    expect(declared).toHaveLength(1);
    expect(addressesOf(declared[0]!).map(leavesFolder)).toEqual([null]);
  });
  it('index.html: the icon drawn in the page\'s head and the stand-in\'s flag stand together (src/app/pageIcon.ts, the row page-icon of parts/PARTS.json)', () => {
    const addresses = icons(readFileSync('index.html', 'utf8')).flatMap(addressesOf);
    const drawn = addresses.length === 1 && addresses.every((address) => address.startsWith('data:image/svg+xml,'));
    // When the page names the build's own render of its glass cloud, the flag and the row go in the same change.
    expect(drawn).toBe(STAND_IN_PAGE_ICON);
  });
  it('index.html: the icon is not the empty one: a whole picture, the cloud of the film\'s home screen icon on a sky', () => {
    const address = icons(readFileSync('index.html', 'utf8')).flatMap(addressesOf)[0]!;
    expect(address).not.toBe('data:,');
    // No character a browser would cut the address at (a bare `#` starts a fragment, a `"` ends the attribute), and no
    // bare `url(`, which this file's own reading would take for an address of the page.
    expect(address).not.toMatch(/[#"<>()\s]|%(?![0-9A-Fa-f]{2})/);
    const picture = decodeURIComponent(address.slice('data:image/svg+xml,'.length));
    expect(picture.startsWith('<svg xmlns=\'http://www.w3.org/2000/svg\' viewBox=\'0 0 100 100\'>') && picture.endsWith('</svg>')).toBe(true);
    expect(picture).toContain(`<path d='${APP_ICON_CLOUD}'`);
    // Every tag that opens is closed, in order.
    const open: string[] = [];
    for (const tag of picture.matchAll(/<(\/?)([a-zA-Z]+)[^>]*?(\/?)>/g)) {
      if (tag[1]) expect(open.pop()).toBe(tag[2]);
      else if (!tag[3]) open.push(tag[2]!);
    }
    expect(open).toEqual([]);
    // Every paint server and clip it names is one it holds.
    const held = new Set([...picture.matchAll(/\sid='([^']+)'/g)].map((match) => match[1]));
    const named = [...picture.matchAll(/url\(#([^)]+)\)/g)].map((match) => match[1]);
    expect(named.length).toBeGreaterThan(0);
    expect(named.filter((id) => !held.has(id))).toEqual([]);
  });
  it('the reading itself: a root path, a host, a climb and a scheme are caught; a data address and a path beside the page are not', () => {
    expect(['/favicon.ico', '//host/x.js', 'https://host/x.css', '../x.png', './a/../../x.png'].map(leavesFolder).every((why) => why !== null)).toBe(true);
    expect(['data:,', './assets/index.js', 'assets/index.css', '#top', './a.png?b=/c'].map(leavesFolder)).toEqual([null, null, null, null, null]);
    expect(addressesOf('<link rel="icon" href="/favicon.ico"><img src=a.png srcset="b.png 2x, /c.png 3x"><!-- <script src="/no.js"> -->')).toEqual(['/favicon.ico', 'a.png', 'b.png', '/c.png']);
    expect(icons('<link rel="stylesheet" href="a.css"><link rel="shortcut icon" href="data:,">')).toHaveLength(1);
  });
});
