// The frosted stage round the pane that changes size (kit/spec/MOTION.md, 10): an echo of the app's colours that
// moves as the app moves, a line of light round the pane's edge once per loop, slow drifts of light across the frost.
// Dec 12, 2026, SEEN in Preview 12: the stage was one still dark picture for about 12 s of the film.
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import * as settings from '../src/film/settings';
import { driftCss, echoCss, echoSize, lineCss } from '../src/film/stage';

const main = readFileSync('src/film/main.ts', 'utf8');
const layer = readFileSync('src/film/layer.ts', 'utf8');

describe('film stage: the echo of the app in the frost', () => {
  it('is the film frame in shape and small', () => {
    const { width, height } = echoSize();
    expect(width).toBe(settings.STAGE.echo.width);
    expect(width / height).toBeCloseTo(settings.FILM_PAGE.width / settings.FILM_PAGE.height, 1);
    expect(width).toBeLessThanOrEqual(128);
  });

  it('lies past the frame by twice its blur on every side, so the blur ends outside the picture', () => {
    const past = 2 * settings.STAGE.echo.blur;
    const css = echoCss(1);
    expect(css).toContain(`left:${-past}px;top:${-past}px;`);
    expect(css).toContain(`width:${settings.FILM_PAGE.width + 2 * past}px;height:${settings.FILM_PAGE.height + 2 * past}px;`);
    expect(css).toContain(`blur(${settings.STAGE.echo.blur}px)`);
  });

  it('is shown by the share the frost has, and never over its own strength', () => {
    expect(echoCss(1)).toContain(`opacity:${settings.STAGE.echo.strength.toFixed(4)};`);
    expect(echoCss(0.5)).toContain(`opacity:${(settings.STAGE.echo.strength * 0.5).toFixed(4)};`);
    expect(echoCss(0)).toContain('opacity:0.0000;');
    expect(echoCss(9)).toContain('opacity:1.0000;');
  });

  it('is the app\u2019s own picture of the frame, taken after the app is drawn and before the layer', () => {
    expect(main).toContain('pen.drawImage(from, 0, 0, width, height);');
    const shown = main.indexOf('await showApp(state, n);');
    const drawn = main.indexOf('layer.draw(state, pictures, frosted ? { echo: takeEcho(), bars: motionBars(n), pane: paneShown } : undefined, icon);');
    expect(shown).toBeGreaterThan(0);
    expect(drawn).toBeGreaterThan(shown);
    // Under the phone and everything else of the layer: laid right after the frost.
    expect(layer.indexOf("'stage-echo'")).toBeGreaterThan(layer.indexOf("'frost-over-street'"));
    expect(layer.indexOf("'stage-echo'")).toBeLessThan(layer.indexOf("'violet-glow'"));
  });
});

describe('film stage: the drift of light across the frost', () => {
  const middle = (css: string) => Number(/rgba\([^)]*,0\.\d+\) (-?[\d.]+)%/.exec(css)![1]);

  it('crosses from left to right once in its bars and is off the frame at both ends', () => {
    const { bars, width } = settings.STAGE.drift;
    expect(middle(driftCss(0))).toBeCloseTo(-width * 100, 3);
    expect(middle(driftCss(bars / 2))).toBeCloseTo(50, 3);
    expect(middle(driftCss(bars * 0.999999))).toBeCloseTo((1 + width) * 100, 1);
    expect(middle(driftCss(bars / 4))).toBeLessThan(middle(driftCss(bars / 2)));
  });

  it('is the same one loop later', () => {
    expect(driftCss(3.25)).toBe(driftCss(3.25 + settings.STAGE.drift.bars));
  });

  it('is faint', () => {
    expect(settings.STAGE.drift.strength).toBeLessThanOrEqual(0.12);
  });
});

describe('film stage: the line of light round the pane', () => {
  const from = (css: string) => Number(/from ([\d.]+)deg/.exec(css)![1]);

  it('goes once round in its bars', () => {
    const { bars } = settings.STAGE.line;
    expect(from(lineCss(20, 0))).toBe(0);
    expect(from(lineCss(20, bars / 4))).toBeCloseTo(90, 6);
    expect(from(lineCss(20, bars / 2))).toBeCloseTo(180, 6);
    expect(from(lineCss(20, bars + bars / 4))).toBeCloseTo(90, 6);
  });

  it('is a ring with the pane\u2019s corner, as wide as the line and no wider', () => {
    const css = lineCss(23.5, 1);
    expect(css).toContain('border-radius:23.5px;');
    expect(css).toContain(`padding:${settings.STAGE.line.width}px;`);
    expect(css).toContain('mask-composite:exclude;');
  });

  it('is drawn only on the stage, over the pane', () => {
    // By the share the shot gives (`stage.line`, 1 when not given): none in the ring's close, where the pane's top and foot are outside the frame (D1851, 5).
    // D1989 (4 d), for the lab: and not at all while the pane's edge is soft (STAGE.feather.side), for there is no edge for it to run on.
    // RESTATED Dec 18, 2026 (the film seat, by the lead's word of 6:45 AM MT; look only, not passed): this read one line of the
    // source that the lab's look switches (D2024, D2092; `LOOK`, from VITE_FILM_LOOK, nothing by default) have since
    // split in three. The same rule is held on the three lines as they stand, and on the switches being off unless
    // asked for, so that with no switch the three lines are the old one word for word in what they do:
    // `(layer.stage.line ?? 1) > 0 && STAGE.feather.side <= 0`, `lineCss(layer.stage.corner, stage.bars, layer.stage.line ?? 1)`.
    expect(layer).toContain('const lineShown = LOOK.line !== undefined ? LOOK.line : (layer.stage?.line ?? 1);');
    expect(layer).toContain('const sidesHard = STAGE.feather.side <= 0 && !LOOK.sidePage;');
    expect(layer).toContain("if (!linesIn && layer.stage && stage && stage.pane && lineShown > 0 && sidesHard) box(over, stage.pane, lineCss(LOOK.line !== undefined ? 0 : layer.stage.corner, stage.bars, lineShown), 'stage-line');");
    // The line that runs only on the sides inside the frame needs both switches; with neither there is no such line.
    expect(layer).toContain('const linesIn = LOOK.lineIn !== undefined && LOOK.line !== undefined && LOOK.line > 0 && sidesHard && layer.stage && stage && stage.pane ? stage.pane : null;');
    // No switch is on unless the build asks for it: a film built with no VITE_FILM_LOOK draws the line by the old rule.
    expect(settings.LOOK.line).toBeUndefined();
    expect(settings.LOOK.lineIn).toBeUndefined();
    expect(settings.LOOK.sidePage).toBeUndefined();
    // The line is drawn on the stage only, over the pane: nowhere else in the layer is a 'stage-line' made but here and
    // on the sides-inside look.
    expect(layer.split("'stage-line'").length - 1).toBe(2);
  });
});
