// The desk's panes (the lead's ruling 2, Dec 5, 2026): each pane is the app's
// own frame at its own size for that film frame. The three screens are fed the
// same frame number and the same address but for the size.
import { readFileSync } from 'node:fs';
import { beforeAll, describe, expect, it } from 'vitest';

const g = globalThis as Record<string, unknown>;
g.__FILM_BLOCK__ = JSON.parse(readFileSync('config/showcase.json', 'utf8')).film;
g.__FILM_RECORDED__ = ['20261205T0639Z'];

let shots: typeof import('../src/film/shots');
let timeline: typeof import('../src/film/timeline');
let texts: typeof import('../src/film/texts');
let settings: typeof import('../src/film/settings');
beforeAll(async () => {
  shots = await import('../src/film/shots');
  timeline = await import('../src/film/timeline');
  texts = await import('../src/film/texts');
  settings = await import('../src/film/settings');
});

const withoutSize = (address: string) => address.replace(/([?&])size=[^&]*/, '$1');

describe('film-panes', () => {
  it('on every frame of the desk the three screens show the same address but for their own size', () => {
    const part = timeline.CUTLIST.parts.find((one) => one.id === 'desk')!;
    for (let frame = part.from_frame; frame < part.to_frame; frame += 1) {
      const state = shots.shotState(frame);
      expect(state.frame).toBe(frame);
      expect(state.layer.devices.map((device) => device.name)).toEqual(['ipad', 'iphone']);
      expect(state.address).toContain('size=desktop');
      for (const pane of state.layer.devices) {
        expect(pane.address).toContain(`size=${pane.name}`);
        expect(withoutSize(pane.address)).toBe(withoutSize(state.address!));
        expect(pane.size).toEqual({ width: settings.APP_FRAMES[pane.name].width, height: settings.APP_FRAMES[pane.name].height });
      }
    }
  });

  it('a pane\'s box on the desk has the shape of its own frame, so its pass is laid in whole and unstretched', () => {
    const state = shots.shotState(timeline.cueFrame('desk:dark'));
    for (const pane of state.layer.devices) {
      expect(pane.rect.width / pane.rect.height).toBeCloseTo(pane.size.width / pane.size.height, 2);
    }
  });

  it('a pane with its pass laid carries no label; one without it is a labelled box', () => {
    const state = shots.shotState(timeline.cueFrame('desk:dark') + 10);
    const names = { shortName: 'Weather' };
    expect(texts.layerTexts(state, names)).toEqual([texts.DEVICE_LABELS.ipad, texts.DEVICE_LABELS.iphone]);
    expect(texts.layerTexts(state, names, ['ipad'])).toEqual([texts.DEVICE_LABELS.iphone]);
    expect(texts.layerTexts(state, names, ['ipad', 'iphone'])).toEqual([]);
  });

  it('the page draws a pane alone for its own pass and lays passes by frame number', () => {
    const main = readFileSync('src/film/main.ts', 'utf8');
    expect(main).toContain('async paneFrame(name, n)');
    expect(main).toContain("f${String(n).padStart(6, '0')}.jpg");
    expect(readFileSync('tools/film.mjs', 'utf8')).toContain("flag('panes')");
  });
});
