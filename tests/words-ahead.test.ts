// THE WORDS OF THE FORECAST AND OF THE MAP ARE DRAWN ONCE BENEATH THE COVER (src/app/main.tsx, `wordsAhead`). A
// display is slow over the first sight of a kind of thing; MEASURED Dec 29, 2026 (software drawing, a phone's window
// at 3x): 233 to 450 ms between two ticks at the Forecast's first coming and 350 to 367 ms at the Map's, 0 to 100 ms
// at their second. The app's own text is read here: the words stand beneath the cover only while it waits for the
// display's pace, they are gone before it fades, they take no finger and no reader, and the curtain does not hide
// them from the display.
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';

const main = readFileSync(new URL('../src/app/main.tsx', import.meta.url), 'utf8');
const map = readFileSync(new URL('../src/ui/lightMap/index.tsx', import.meta.url), 'utf8');
const css = readFileSync(new URL('../src/app/visitor.css', import.meta.url), 'utf8');

describe('the words drawn ahead beneath the cover', () => {
  it('are left out under a check\'s word alone (`?words=late`), a visitor\'s page only', () => {
    expect(main).toContain("const wordsLate = visitor && /[?&]words=late(?:&|$)/.test(window.location.search);");
    expect(main).toContain('wordsAhead = true;\n    if (wordsLate) wordsAhead = false;');
    expect(main.split('wordsLate').length - 1).toBe(2);
  });
  it('stand only while the thin cover waits for the pace of the display', () => {
    const thin = main.indexOf('firstCover.thin();');
    expect(thin).toBeGreaterThan(0);
    expect(main.slice(thin, thin + 80)).toContain('wordsAhead = true;');
    // Set in one place only, and off wherever the wait ends: a cover asked back, and their few ticks done.
    expect(main.split('wordsAhead = true').length - 1).toBe(1);
    expect(main).toContain('if (covering) { coverWaitsPace = false; if (wordsAhead) { wordsAhead = false; render(); } return; }');
    // They stand until the display keeps pace with them (a drawing taken away sooner was not drawn by the display),
    // by the cover's own judge (src/app/boot.ts, `evenPace`), and no longer than 800 ms from the page's making, the
    // most they stood in round 33 (the lead's round-34 measure: a later finger on the tablet and the desktop).
    const off = main.indexOf('if (wordsAhead && (aheadTicks += 1) > 0 && (aheadPaced(wallMs()) || wallMs() - madeAt >= WORDS_AHEAD_MOST_MS)) {');
    expect(off).toBeGreaterThan(0);
    expect(off).toBeLessThan(thin);
    const wait = main.slice(off, thin);
    // Taken away, then the pace is judged anew from the page's making, and the cover never fades over them.
    expect(wait).toMatch(/\n {8}wordsAhead = false;\s+uxNote\([^\n]+\);\s+render\(\);\s+paced = evenPace\(madeAt\);/);
    expect(wait).toContain('if (wordsAhead || !paced(wallMs())) { appFrame(leave); return; }');
    expect(wait.indexOf('if (wordsAhead || !paced(wallMs()))')).toBeLessThan(wait.indexOf('firstCover.lift();'));
    expect(main).toContain('let aheadPaced = evenPace(madeAt);');
    expect(main).toContain('const WORDS_AHEAD_MOST_MS = 800;');
    expect(main).not.toContain('WORDS_AHEAD_TICKS');
  });

  it('take no finger and no reader, and ask no weather of the Map', () => {
    const at = main.indexOf('ahead: wordsAhead && place && !choosing && at.place === place.id ?');
    expect(at).toBeGreaterThan(0);
    const node = main.slice(at, main.indexOf('lightMap: at.route', at));
    expect(node).toContain('<div data-words-ahead={wordsAheadFaint ? \'faint\' : \'\'} inert aria-hidden="true"');
    expect(node).toContain("key={'ahead:' + place.id}");
    expect(node).toContain('<LightMap ahead ');
    expect(map).toContain('bare: bare || !!ahead,');
    // The page that is on the address is not drawn twice.
    expect(node).toContain("at.route !== 'tonight' && at.route !== 'week' && values.forecast");
    expect(node).toContain("at.route !== 'map'");
    expect(main).toContain('{visitorFrame?.ahead}');
  });

  it('are not hidden from the display by the curtain over the readings', () => {
    const rule = css.slice(css.indexOf("html[data-readings] [data-words-ahead] [data-part='visitor-forecast']"));
    expect(rule.slice(0, rule.indexOf('}'))).toMatch(/opacity: 1 !important;[\s\S]*pointer-events: none !important;/);
    expect(rule.slice(0, rule.indexOf('{'))).toContain("[data-words-ahead] [data-part='visitor-map']");
  });

  it('stand whole, as a page stands once its fade is done; a hundredth less under a check\'s words alone', () => {
    expect(main).toContain("const wordsFaint = visitor && /[?&]words=faint(?:&|$)/.test(window.location.search);");
    expect(main).toContain("const wordsBoth = visitor && /[?&]words=both(?:&|$)/.test(window.location.search);");
    // Faint by those two words only, set where the words are set to stand, and whole after its ticks under `both`.
    expect(main.split('wordsAheadFaint = ').length - 1).toBe(3);
    expect(main).toContain('wordsAheadFaint = wordsFaint || wordsBoth;');
    expect(main).toMatch(/if \(wordsBoth && wordsAheadFaint\) \{\s+wordsAheadFaint = false;/);
    const faint = css.slice(css.indexOf("html[data-readings] [data-words-ahead='faint'] [data-part='visitor-forecast']"));
    expect(faint.slice(0, faint.indexOf('}'))).toContain('opacity: 0.99 !important;');
    // The faint rule is the later of the two, of the same weight: it is the one kept where both hold.
    expect(css.indexOf("[data-words-ahead='faint']")).toBeGreaterThan(css.indexOf("html[data-readings] [data-words-ahead] [data-part='visitor-forecast']"));
  });
});
