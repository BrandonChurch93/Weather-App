// THE 3D PROGRAM'S FILES MAY BE FETCHED WHEN THE FIRST PAGE STANDS, AND NOT RUN (src/app/ahead.ts, Dec 29, 2026): by a
// check's word alone since the lead's runs of that day on a card of its own showed no gain (`programAheadAsked`).
// MEASURED that day on a software-drawn browser over a held-back link (150 ms a round trip, the program's 1.1 MB
// in about a second): "program asked" to "program read" 1,202 to 1,208 ms asked for late (4 loads) and 245 to
// 361 ms fetched ahead (4 loads); "cover fades" to "program in hand" 2.28 to 2.59 s against 1.62 to 1.69 s.
// Here: what the build names is the program and what it alone reads, the page names those files to the browser
// once its first page is in sight and before the canvas is asked, never on a link to spare, and only where a
// check's word asks for it.
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { fetchProgramAhead, PROGRAM_FILES, programFiles, programAheadAsked, spareLink } from '../src/app/ahead';

const text = (path: string): string => readFileSync(path, 'utf8');

interface FakeLink { rel: string; crossOrigin: string | null; href: string; attrs: Record<string, string>; relList?: { supports(word: string): boolean }; setAttribute(name: string, value: string): void }
function page(content: string | null, supports = true): { doc: Document; added: FakeLink[] } {
  const added: FakeLink[] = [];
  const doc = {
    baseURI: 'https://site.example/Weather-App/?place=nampa-id',
    querySelector: (selector: string) => (selector === `meta[name="${PROGRAM_FILES}"]` && content !== null ? { getAttribute: (name: string) => (name === 'content' ? content : null) } : null),
    createElement: (): FakeLink => {
      const link: FakeLink = { rel: '', crossOrigin: null, href: '', attrs: {}, relList: { supports: (word) => supports && word === 'modulepreload' }, setAttribute(name, value) { this.attrs[name] = value; } };
      return link;
    },
    head: { appendChild: (link: FakeLink) => { added.push(link); return link; } },
  };
  return { doc: doc as unknown as Document, added };
}

describe('the 3D program\'s files, fetched ahead of the asking', () => {
  it('are the files the page names, from the page\'s own folder', () => {
    const { doc } = page('assets/runtime-a.js  assets/three.core-b.js');
    expect(programFiles(doc)).toEqual(['https://site.example/Weather-App/assets/runtime-a.js', 'https://site.example/Weather-App/assets/three.core-b.js']);
    expect(programFiles(page(null).doc)).toEqual([]);
    expect(programFiles(page('').doc)).toEqual([]);
  });

  it('are named to the browser as a module\'s files, at a low priority, fetched as the program\'s own asking fetches them', () => {
    const { doc, added } = page('assets/runtime-a.js assets/three.core-b.js');
    expect(fetchProgramAhead(doc, undefined)).toBe(2);
    expect(added.map((link) => [link.rel, link.crossOrigin, link.attrs.fetchpriority, link.href])).toEqual([
      ['modulepreload', '', 'low', 'https://site.example/Weather-App/assets/runtime-a.js'],
      ['modulepreload', '', 'low', 'https://site.example/Weather-App/assets/three.core-b.js'],
    ]);
  });

  it('are not fetched on a link that asks to save data, nor a 2g one; a link that says nothing is no link to spare', () => {
    expect(spareLink({ saveData: true })).toBe(true);
    expect(spareLink({ effectiveType: '2g' })).toBe(true);
    expect(spareLink({ effectiveType: 'slow-2g' })).toBe(true);
    expect(spareLink({ effectiveType: '3g' })).toBe(false);
    expect(spareLink({ effectiveType: '4g', saveData: false })).toBe(false);
    expect(spareLink(undefined)).toBe(false);
    expect(spareLink(null)).toBe(false);
    const { doc, added } = page('assets/runtime-a.js');
    expect(fetchProgramAhead(doc, { saveData: true })).toBe(0);
    expect(added).toEqual([]);
  });

  it('a browser that knows no such naming, or a page that names no files (the development server), is asked for nothing', () => {
    const old = page('assets/runtime-a.js', false);
    expect(fetchProgramAhead(old.doc)).toBe(0);
    expect(old.added).toEqual([]);
    const bare = page(null);
    expect(fetchProgramAhead(bare.doc)).toBe(0);
    expect(bare.added).toEqual([]);
  });

  it('nothing is fetched ahead without a check\'s word', () => {
    expect(programAheadAsked('?program=ahead')).toBe(true);
    expect(programAheadAsked('?place=nampa-id&program=ahead&ask=2')).toBe(true);
    expect(programAheadAsked('?program=aheadof')).toBe(false);
    // The word of the round before (the old way asked for) is the page's own way now.
    expect(programAheadAsked('?program=late')).toBe(false);
    expect(programAheadAsked('')).toBe(false);
  });

  it('runs nothing: the file imports nothing and never asks for the program itself', () => {
    const ahead = text('src/app/ahead.ts');
    expect(ahead.split('\n').filter((line) => line.startsWith('import '))).toEqual([]);
    expect(ahead).not.toMatch(/import\(/);
    expect(ahead).not.toMatch(/setTimeout|setInterval|Date\.now|performance\.now/);
  });

  it('a visitor\'s page names them when its first page is in sight, before the canvas is asked; the word is read before the address is rewritten', () => {
    const main = text('src/app/main.tsx');
    expect(main).toContain("import { fetchProgramAhead, programAheadAsked } from './ahead';");
    expect(main).toContain('const programAhead = visitor && programAheadAsked(window.location.search);');
    const begin = main.slice(main.indexOf("let seedAsked = graphicsWord === 'light';"), main.indexOf('stopGraphicsLoad = startGraphicsLoad(load, current, ready, visitorFallback);'));
    expect(begin).toContain('const ahead = !programAhead ? 0 : fetchProgramAhead(document,');
    expect(begin.indexOf('fetchProgramAhead(document,')).toBeGreaterThan(begin.indexOf('seedAsked = true;'));
    expect(begin.indexOf('fetchProgramAhead(document,')).toBeLessThan(begin.indexOf('startVisitorCanvas(mount.canvas)'));
    // The program is still asked for where it was, and only there.
    expect(main.split("import('./graphics/runtime')").length).toBe(3);
    expect(main).toContain("const load = () => import('./graphics/runtime');");
  });

  it('the build names the program and what it alone reads, in a note in the page\'s head', () => {
    const build = text('vite.config.ts');
    expect(build).toContain("plugins: [shippedConfig(), react(), neverInDist(), programFiles()],");
    expect(build).toContain("endsWith('/src/app/graphics/runtime.ts')");
    expect(build).toContain("const files = [...reached(program.fileName)].filter((name) => !first.has(name));");
    expect(build).toContain("attrs: { name: 'program-files', content: files.join(' ') }");
    expect(PROGRAM_FILES).toBe('program-files');
    // The site's worker reads the page's script and link tags alone for what a page starts by (public/sw.js): the note is neither.
    expect(text('public/sw.js')).toContain("for (const [tag, kind] of html.matchAll(/<(script|link)\\b[^>]*>/gi)) {");
  });
});
