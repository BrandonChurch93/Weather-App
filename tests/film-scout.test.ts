import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { FILM_SCOUT_RATIO } from '../src/film/settings';

// Dec 12, 2026, MEASURED on five frames of a size step in a row at 1920x1080 in software: 38.6 to 42.5 s a frame
// with three whole draws, 16.2 to 19.1 s with the two thrown-away draws drawn small; the stills of frames 2100,
// 2300, 3440, 3720 and four pane pictures were byte for byte the same either way.
describe('inside a move only the last draw of a frame is drawn whole', () => {
  const main = readFileSync('src/film/main.ts', 'utf8');
  const body = main.slice(main.indexOf('const drawApp = async ('), main.indexOf('const showApp = async ('));

  it('the scout ratio is small and above nothing', () => {
    expect(FILM_SCOUT_RATIO).toBeGreaterThan(0);
    expect(FILM_SCOUT_RATIO).toBeLessThanOrEqual(0.5);
  });

  it('the draws that are thrown away come after `scout`, and `fit` stands just before the last draw', () => {
    const scout = body.indexOf('await scout();\n      let given = address;');
    const learns = body.indexOf('await setMove(asked, null, bars);\n        const now = app.info().format');
    const gives = body.indexOf('await app.setAddress(named(given), null, bars);');
    const last = body.indexOf('await fit(frame);\n      await setMove(asked, null, bars);');
    expect(scout).toBeGreaterThan(-1);
    expect(learns).toBeGreaterThan(scout);
    expect(gives).toBeGreaterThan(learns);
    expect(last).toBeGreaterThan(gives);
  });

  it('a frame with one draw is drawn whole: no move, or a move that is over', () => {
    expect(body.match(/await fit\(null\);\n        await app\.setAddress\(named\(address\), null, bars\);\n        return;/g)).toHaveLength(2);
  });

  it('the film pane and the desk panes both scout, and both put their own ratio back', () => {
    expect(main).toContain('await drawApp(n, state.address, fit, scout);');
    expect(main).toContain('if (!small) await paneFormat(FILM_SCOUT_RATIO);');
    expect(main).toContain('if (small) await paneFormat(1);');
  });

  it('the tool draws a pane alone as a still, so the panes are proved without a recording (--stills pane:<name>:<frame>)', () => {
    const tool = readFileSync('tools/film.mjs', 'utf8');
    expect(tool).toContain('const PANE_STILL = /^pane:([a-z]+):(\\d+)$/;');
    expect(tool).toContain('window.drawn.paneFrame(pane, n), [name, frame]');
  });
});
