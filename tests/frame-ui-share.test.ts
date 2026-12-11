// The film's way back to the interface (cut/CUES.md, `closeups:desktop`): the address word `ui=<share>` and the film's frames that give it.
import { readFileSync } from 'node:fs';
import { beforeAll, describe, expect, it } from 'vitest';
import { formatAddress, parseAddress } from '../src/app/address';
import type { AppConfig } from '../src/core/config';
import { readJson } from './helpers';

const config = readJson<AppConfig>('config/showcase.json');
const g = globalThis as Record<string, unknown>;
g.__FILM_BLOCK__ = JSON.parse(readFileSync('config/showcase.json', 'utf8')).film;
g.__FILM_RECORDED__ = ['20261205T0639Z'];

let names: typeof import('../src/film/names');
let timeline: typeof import('../src/film/timeline');
beforeAll(async () => {
  names = await import('../src/film/names');
  timeline = await import('../src/film/timeline');
});

describe('frame-ui-share', () => {
  it('`ui=<share>` is read in capture only, keeps the interface on and round-trips', () => {
    const part = parseAddress('/?mode=capture&ui=0.375', config);
    expect([part.ui, part.uiShare]).toEqual([true, 0.375]);
    expect(parseAddress(formatAddress(part), config)).toEqual(part);
    const none = parseAddress('/?mode=capture&ui=0', config);
    expect([none.ui, none.uiShare]).toEqual([false, 0]);
    expect(parseAddress('/?mode=capture', config).uiShare).toBe(1);
    expect(parseAddress('/?mode=capture&ui=2', config).uiShare).toBe(1);
    const live = parseAddress('/?ui=0.375', config);
    expect([live.ui, live.uiShare]).toEqual([true, 1]);
    expect(formatAddress(live)).toBe('/');
  });

  it('the film gives the app the share on every frame of the way back, none at the cue and the whole after it', () => {
    const back = timeline.cueFrame('closeups:desktop');
    expect(names.withCaptureNames('/now?size=desktop', back)).toBe('/now?size=desktop&ui=0');
    let shares = 0;
    for (let frame = back + 1; frame <= timeline.cueFrame('closeups:ipad'); frame += 1) {
      const share = names.interfaceShown(frame);
      if (share < 1) { expect(names.withCaptureNames('/now?size=desktop', frame), `frame ${frame}`).toBe(`/now?size=desktop&ui=${share}`); shares += 1; }
    }
    expect(shares).toBeGreaterThan(10);
    expect(names.withCaptureNames('/now?size=desktop', timeline.cueFrame('closeups:ipad') + 1)).toBe('/now?size=desktop');
  });
});
