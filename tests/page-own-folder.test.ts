// The page asks nothing outside its own folder (O28): every address its markup names is a `data:` one or a path
// under the folder the page lies in, and it declares its own icon, because a page with none makes the browser ask
// the host's root for `/favicon.ico`. The source page is read here; the built page's icon by tests/frame-checks.mjs.
// The installed app (kit/spec/SCREENS.md, section 11; P17): the manifest beside the page names the app, its start
// address, its display mode and the icon in its four sizes, and each file is there at the side it is named with.
import { existsSync, readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { PAGE_ICONS, PAGE_ICON_FOLDER, PAGE_MANIFEST } from '../src/app/pageIcon';
import { OPENING_BLUE } from '../src/motion/settings';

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
    // Restated Dec 11, 2026 (the stand-in `page-icon` ended). Old: exactly one icon, the empty `data:,`. New: the tab's
    // icon and the home screen's, each a file of the page's own folder that is there.
    const declared = icons(readFileSync('index.html', 'utf8'));
    expect(declared).toHaveLength(2);
    const named = declared.flatMap(addressesOf);
    expect(named.map(leavesFolder)).toEqual([null, null]);
    expect(named.map((address) => address.replace(/^\.\//, ''))).toEqual([`${PAGE_ICON_FOLDER}/icon-192.png`, `${PAGE_ICON_FOLDER}/icon-180.png`]);
    for (const address of named) expect(existsSync(`public/${address.replace(/^\.\//, '')}`), address).toBe(true);
  });
  it('the manifest: the app\'s names, the start address in the page\'s own folder, standalone, the opening\'s blue, and the icon in its four sizes', () => {
    const html = readFileSync('index.html', 'utf8').replace(/<!--[\s\S]*?-->/g, '');
    expect([...html.matchAll(/<link\b[^>]*\brel="manifest"[^>]*\bhref="([^"]*)"/gi)].map((match) => match[1])).toEqual([`./${PAGE_MANIFEST}`]);
    const manifest = JSON.parse(readFileSync(`public/${PAGE_MANIFEST}`, 'utf8')) as { name: string; short_name: string; start_url: string; scope: string; display: string; background_color: string; theme_color: string; icons: { src: string; sizes: string; type: string; purpose: string }[] };
    const config = JSON.parse(readFileSync('config/showcase.json', 'utf8')) as { app: { name: string; shortName: string } };
    expect([manifest.name, manifest.short_name]).toEqual([config.app.name, config.app.shortName]);
    expect([manifest.start_url, manifest.scope].map(leavesFolder)).toEqual([null, null]);
    expect(manifest.display).toBe('standalone');
    const blue = `#${OPENING_BLUE.map((byte) => byte.toString(16).padStart(2, '0')).join('')}`;
    expect([manifest.background_color, manifest.theme_color]).toEqual([blue, blue]);
    expect(html).toContain(`<meta name="theme-color" content="${blue}"`);
    expect(html).toContain(`<meta name="apple-mobile-web-app-title" content="${config.app.shortName}"`);
    expect(manifest.icons.map((icon) => [icon.src, icon.sizes, icon.type, icon.purpose])).toEqual(PAGE_ICONS.map((icon) => [`${PAGE_ICON_FOLDER}/${icon.file}`, `${icon.side}x${icon.side}`, 'image/png', icon.purpose]));
    expect(manifest.icons.map((icon) => leavesFolder(icon.src))).toEqual(PAGE_ICONS.map(() => null));
  });
  it('the icons: each file is a PNG of the side it is named with', () => {
    for (const icon of PAGE_ICONS) {
      const bytes = readFileSync(`public/${PAGE_ICON_FOLDER}/${icon.file}`);
      expect(bytes.subarray(1, 4).toString('latin1'), icon.file).toBe('PNG');
      expect([bytes.readUInt32BE(16), bytes.readUInt32BE(20)], icon.file).toEqual([icon.side, icon.side]);
    }
  });
  it('the reading itself: a root path, a host, a climb and a scheme are caught; a data address and a path beside the page are not', () => {
    expect(['/favicon.ico', '//host/x.js', 'https://host/x.css', '../x.png', './a/../../x.png'].map(leavesFolder).every((why) => why !== null)).toBe(true);
    expect(['data:,', './assets/index.js', 'assets/index.css', '#top', './a.png?b=/c'].map(leavesFolder)).toEqual([null, null, null, null, null]);
    expect(addressesOf('<link rel="icon" href="/favicon.ico"><img src=a.png srcset="b.png 2x, /c.png 3x"><!-- <script src="/no.js"> -->')).toEqual(['/favicon.ico', 'a.png', 'b.png', '/c.png']);
    expect(icons('<link rel="stylesheet" href="a.css"><link rel="shortcut icon" href="data:,">')).toHaveLength(1);
  });
});
