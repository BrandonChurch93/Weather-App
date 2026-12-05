// The type specimen draws every role for the three layouts over both grounds,
// and the wait for the font refuses a page where the font did not load.
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { TypeSpecimen } from '../src/ui/type/Specimen';
import { fontRequest, typeFontReady, TYPE_WEIGHTS } from '../src/ui/type/font';
import { TYPE_LAYOUTS, TYPE_ROLE_NAMES, TYPE_ROLES } from '../src/ui/type/roles';

describe('the type specimen', () => {
  const markup = renderToStaticMarkup(createElement(TypeSpecimen));

  it('has one panel for each layout over each ground', () => {
    const panels = markup.split('<section').slice(1);
    expect(panels.length).toBe(TYPE_LAYOUTS.length * 2);
    expect(panels.filter((panel) => panel.includes('bright ground')).length).toBe(3);
    expect(panels.filter((panel) => panel.includes('dark ground')).length).toBe(3);
    for (const name of ['Desktop', 'iPad', 'iPhone']) expect(panels.filter((panel) => panel.includes(`${name}, `)).length).toBe(2);
  });

  it('draws every role in every panel, named with its size for that layout', () => {
    const panels = markup.split('<section').slice(1);
    panels.forEach((panel, index) => {
      const layout = TYPE_LAYOUTS[index % 3]!;
      for (const name of TYPE_ROLE_NAMES) {
        expect(panel).toContain(`${TYPE_ROLES[name].role} ${TYPE_ROLES[name].size[layout]}`);
        // The test runner writes a class as `_name_hash`.
        expect(panel).toMatch(new RegExp(`class="[^"]*_${name}_`));
      }
      expect(panel).toMatch(/class="[^"]*_readingUnit_/);
      expect(panel).toMatch(/class="[^"]*_lit_/);
    });
  });

  it('has no em dash and no exclamation point', () => {
    expect(markup).not.toMatch(/[\u2014!]/);
  });
});

describe('the wait for the font', () => {
  const fakeFonts = (loads: boolean): FontFaceSet =>
    ({
      asked: [] as string[],
      load(this: { asked: string[] }, request: string) {
        this.asked.push(request);
        return Promise.resolve(loads ? [{}] : []);
      },
      check: () => loads,
      ready: Promise.resolve(),
    }) as unknown as FontFaceSet;

  it('asks for every weight a role uses and resolves when all are loaded', async () => {
    const fonts = fakeFonts(true);
    await expect(typeFontReady(fonts)).resolves.toBeUndefined();
    expect((fonts as unknown as { asked: string[] }).asked).toEqual(TYPE_WEIGHTS.map(fontRequest));
  });

  it('rejects when the font did not load, so no frame is drawn in a fallback font', async () => {
    await expect(typeFontReady(fakeFonts(false))).rejects.toThrow(/did not load/);
  });
});
