// Through a size step the app's frame is no whole number of px. The film draws the app at the ratio of the frame the
// move gives and puts the pane so each pixel the app drew falls on one pixel of the film (Dec 11, 2026: the pane was
// resampled from the step's first frame and went soft).
import { readFileSync } from 'node:fs';
import { beforeAll, describe, expect, it } from 'vitest';

const g = globalThis as Record<string, unknown>;
g.__FILM_BLOCK__ = JSON.parse(readFileSync('config/showcase.json', 'utf8')).film;
g.__FILM_RECORDED__ = ['20261205T0639Z'];

let settings: typeof import('../src/film/settings');
beforeAll(async () => {
  settings = await import('../src/film/settings');
});

describe('the pixel ratio of the app in the film', () => {
  it('on a frame at rest is the size shown, to three places', () => {
    expect(settings.appPixelRatio(1, 1080, { width: 393, height: 852 })).toBe(1.268);
  });

  it('is never past the most pixels the app is drawn at', () => {
    const wide = { width: 1440, height: 900 };
    const cap = settings.APP_PIXELS_MOST / wide.width;
    expect(settings.appPixelRatio(1, 100000, wide)).toBe(Math.round(cap * 1000) / 1000);
    expect(settings.appPixelRatio(2, 100000, wide)).toBe(Math.round(cap * 1000) / 1000);
  });

  it('the two close parts that join the Desktop frame are drawn at the size shown at 960x540 and 1920x1080', () => {
    const desktop = { width: settings.FILM_PAGE.width, height: settings.FILM_PAGE.height };
    // The pane at its largest: 2.08 times the film frame (the end of the dive).
    const pane = desktop.height * 2.08;
    expect(settings.appPixelRatio(0.5, pane, desktop)).toBe(1.04);
    expect(settings.appPixelRatio(1, pane, desktop)).toBe(2.08);
    // At 3840x2160 the cap holds: 4096 px across, shown 1.95 times as large at the most.
    expect(settings.appPixelRatio(2, pane, desktop)).toBe(Math.round((4096 / 1920) * 1000) / 1000);
  });

  it('a slow push of a close view stays the frame\'s own pixels, enlarged by the layer', () => {
    const desktop = { width: settings.FILM_PAGE.width, height: settings.FILM_PAGE.height };
    for (const push of [1, 1.01, 1.04, settings.PUSH_BY_THE_LAYER]) expect(settings.appPixelRatio(1, desktop.height * push, desktop)).toBe(1);
    expect(settings.appPixelRatio(1, desktop.height * 1.06, desktop)).toBe(1.06);
  });

  it('inside a size step follows the frame the move gives and draws the pane\'s own count of rows, cut or rounded', () => {
    // MEASURED on main 330aee1a, frame 2090: the move gave 771.58 x 843.49 and the app was drawn 984 x 1074 for a pane 1080 high.
    for (const height of [851.9886036650744, 843.492481973498, 834.0028630841429, 900.37, 1023.999]) {
      const ratio = settings.appPixelRatio(1, 1080, { width: 500, height }, true);
      // The app lays the canvas on whole CSS px and cuts or rounds the drawn rows: 1080 either way.
      expect(Math.floor(Math.round(height) * ratio)).toBe(1080);
      expect(Math.round(Math.round(height) * ratio)).toBe(1080);
    }
  });
});

describe('a pane put on whole pixels', () => {
  it('shows each drawn pixel on one pixel of the film, about the same centre', () => {
    // Frame 2090: the pane 988.46 wide from x 465.77, the canvas 988 x 1080 drawn on 772 x 843 CSS px.
    const pane = { x: 465.77, y: 0, width: 988.46, height: 1080 };
    const put = settings.snappedPane(1, pane, 1080 / 843.492481973498, { width: 988, height: 1080 }, { width: 772, height: 843 });
    expect(put).not.toBeNull();
    expect(put!.x).toBe(466);
    expect(put!.y).toBe(0);
    expect(772 * put!.scaleX).toBeCloseTo(988, 9);
    expect(843 * put!.scaleY).toBeCloseTo(1080, 9);
    expect(Math.abs(put!.x + 988 / 2 - (pane.x + pane.width / 2))).toBeLessThanOrEqual(0.5);
  });

  it('at a device pixel ratio of 2 stands on half CSS px, whole device pixels', () => {
    const put = settings.snappedPane(2, { x: 10.3, y: 0.2, width: 250.1, height: 540 }, 540 / 843.5, { width: 500, height: 1080 }, { width: 391, height: 843 });
    expect(put).not.toBeNull();
    expect((put!.x * 2) % 1).toBe(0);
    expect((put!.y * 2) % 1).toBe(0);
  });

  it('leaves the capped close-up alone, shown enlarged on purpose', () => {
    expect(settings.snappedPane(1, { x: 0, y: 0, width: 1920, height: 1080 }, 2.4, { width: 1600, height: 900 }, { width: 800, height: 450 })).toBeNull();
  });

  it('leaves a pane with no size alone', () => {
    expect(settings.snappedPane(1, { x: 0, y: 0, width: 10, height: 10 }, 1, { width: 0, height: 0 }, { width: 0, height: 0 })).toBeNull();
  });
});

describe('a size step the app makes longer than its cues give it', () => {
  let moves: typeof import('../src/film/moves');
  beforeAll(async () => {
    moves = await import('../src/film/moves');
  });

  it('reads the app\'s own beats from the share it says one beat in', () => {
    expect(moves.beatsFromShare(1 / 6)).toBe(6);
    expect(moves.beatsFromShare(0.5)).toBe(2);
    expect(moves.beatsFromShare(null)).toBeNull();
    expect(moves.beatsFromShare(0)).toBeNull();
  });

  it('starts with the film\'s move, ends with it, and runs evenly between (6 beats in the 2 from iPad to desktop)', () => {
    const start = 15.5, length = 2, app = 6;
    const share = (bars: number) => ((bars - moves.pacedStart(start, length, bars, app)) * 4) / app;
    expect(share(start)).toBe(0);
    expect(share(start + 0.25)).toBeCloseTo(0.5, 12);
    expect(share(start + 0.5)).toBeCloseTo(1, 12);
  });

  it('leaves a move the app makes no longer than the film alone', () => {
    expect(moves.pacedStart(15.5, 2, 15.7, 2)).toBe(15.5);
    expect(moves.pacedStart(15.5, 2, 15.7, 1)).toBe(15.5);
  });

  it('every size step of the film has a length of its own, so its end is the film\'s', () => {
    const block = (globalThis as Record<string, unknown>).__FILM_BLOCK__ as { frames?: number };
    let seen = 0;
    for (let n = 2057; n < 2194; n += 1) {
      const move = moves.moveAt(n);
      if (move === null || move.what !== 'size') continue;
      seen += 1;
      expect(move.lengthBeats).not.toBeNull();
    }
    expect(seen).toBeGreaterThan(100);
    expect(block).toBeTruthy();
  });
});
