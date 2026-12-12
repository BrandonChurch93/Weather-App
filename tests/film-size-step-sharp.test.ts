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

  it('is never past the cap of the close-up', () => {
    const wide = { width: 1440, height: 900 };
    const cap = (settings.APP_PIXELS_CAP * settings.FILM_PAGE.width) / wide.width;
    expect(settings.appPixelRatio(1, 100000, wide)).toBe(Math.round(cap * 1000) / 1000);
  });

  it('inside a size step follows the frame the move gives and draws the pane\'s own count of rows, cut or rounded', () => {
    // MEASURED on main 330aee1a, frame 2090: the move gave 771.58 x 843.49 and the app was drawn 984 x 1074 for a pane 1080 high.
    for (const height of [851.9886036650744, 843.492481973498, 834.0028630841429, 900.37, 1023.999]) {
      const ratio = settings.appPixelRatio(1, 1080, { width: 500, height }, true);
      expect(Math.floor(height * ratio)).toBe(1080);
      expect(Math.round(height * ratio)).toBe(1080);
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
