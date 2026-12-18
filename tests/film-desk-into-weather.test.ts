// FROM THE DESK ON, THE PICTURE IS CONNECTED (LAB, the lead's word of Dec 18, 2026, 8:38 AM MT; look only, not passed).
// Bars 25 to 48 (`desk:dark` to the last frame), read frame by frame from the shots' own states, no picture drawn:
// no street and no hardware in the air, every screen the app's own, the camera and the room's light without a jump
// inside a shot, the desk going into the weather without a cut, and no frame of a move a repeat of the one before.
// The numbers are MEASURED on a4ba04d6 (the states of frames 3291 to 6599) and held with a little room; nothing in
// src/ is changed by this file. A new file: no test that stood before is edited.
// What it does not hold: the look of any frame. A pane with no pass laid is a labelled box (tests/film-panes.test.ts);
// that the passes are drawn and laid is the recording's (`npm run film -- --panes`), not this file's.
import { readdirSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { readJson, ROOT } from './helpers';

// The film page is handed these two by `npm run film`; the test hands in the same two from the files (as tests/film-shots.test.ts does).
Object.assign(globalThis, {
  __FILM_BLOCK__: readJson<{ film: unknown }>('config/showcase.json').film,
  __FILM_RECORDED__: readdirSync(join(ROOT, 'data', 'recorded')).filter((name) => /^\d{8}T\d{4}Z$/.test(name)).sort(),
});
import { CUTLIST, cueFrame } from '../src/film/timeline';
import { shotState } from '../src/film/shots';
import { BODY_STAND_INS } from '../src/film/shots/common';
import { FILM_PAGE } from '../src/film/settings';

const kinds = Object.keys(readJson<{ kinds: Record<string, unknown> }>('config/showcase.json').kinds);
const desk = cueFrame('desk:dark');
const first = cueFrame('closeups:first');
const end = CUTLIST.totals.frames;
const states = Array.from({ length: end - desk }, (_, i) => shotState(desk + i));
const pairs = states.slice(1).map((now, i) => [states[i], now] as const);
const kindOf = (address: string | null) => new URLSearchParams((address ?? '').split('?')[1] ?? '').get('kind');
const sizeOf = (address: string | null) => new URLSearchParams((address ?? '').split('?')[1] ?? '').get('size');
const SIDES = ['x', 'y', 'width', 'height'] as const;
/** The largest move of any side of the pane between two frames, in film px. */
const step = (a: (typeof states)[number], b: (typeof states)[number]) => Math.max(...SIDES.map((side) => Math.abs(b.camera.pane![side] - a.camera.pane![side])));
/** The frames whose pane stands more than `most` film px from the frame before, in the same shot. */
const jumps = (most: number, within = pairs) => within.filter(([a, b]) => a.shot === b.shot && step(a, b) > most).map(([, b]) => b.frame);

describe('from the desk on, nothing but the app, the desk and the stage is in the frame', () => {
  it('the passage is bars 25 to 48: it starts on 25.1 and runs to the film\'s last frame', () => {
    expect([desk, first, end]).toEqual([3291, 4389, 6600]);
    expect(states[0].part).toBe('desk');
    expect([...new Set(states.map((state) => state.part))]).toEqual(['desk', 'closeups', 'return']);
  });

  it('no frame holds a street, a phone, a home screen icon, a touch, a hand or a body', () => {
    for (const { frame, layer } of states) {
      expect([frame, layer.street, layer.phone, layer.icon, layer.bodies, layer.touch]).toEqual([frame, null, null, null, null, null]);
      expect(layer.standIns.filter((name) => BODY_STAND_INS.includes(name))).toEqual([]);
    }
  });

  it('the hardware is only on the desk and stands on it on every frame (it never hovers): each device\'s foot lies on the desk top', () => {
    const withDevices = states.filter(({ layer }) => layer.devices.length > 0);
    expect([withDevices[0].frame, withDevices[withDevices.length - 1].frame, withDevices.length]).toEqual([desk, first - 1, first - desk]);
    for (const { frame, part, layer } of withDevices) {
      expect([frame, part, layer.room, layer.devices.map((device) => device.name)]).toEqual([frame, 'desk', true, ['ipad', 'iphone']]);
      const top = layer.surface!;
      for (const device of layer.devices) {
        // MEASURED: the foot stands 0.7% to 1.7% of the desk top's depth under its far edge, on every frame of the push and the dive.
        const foot = (device.rect.y + device.rect.height - top.y) / top.height;
        expect(foot, `${device.name}, frame ${frame}`).toBeGreaterThan(0);
        expect(foot, `${device.name}, frame ${frame}`).toBeLessThan(0.03);
        expect(device.rect.x + device.rect.width / 2, `${device.name}, frame ${frame}`).toBeGreaterThan(top.x);
        expect(device.rect.x + device.rect.width / 2, `${device.name}, frame ${frame}`).toBeLessThan(top.x + top.width);
      }
    }
  });

  it('every frame is the app\'s Now with a kind of config/showcase.json, and its pane has a size and lies on the frame', () => {
    for (const { frame, address, camera } of states) {
      expect((address ?? '').startsWith('/now?kind='), `frame ${frame}: ${address}`).toBe(true);
      expect(kinds, `frame ${frame}`).toContain(kindOf(address));
      const { x, y, width, height } = camera.pane!;
      expect(width > 100 && height > 100, `frame ${frame}`).toBe(true);
      const seen = Math.max(0, Math.min(x + width, FILM_PAGE.width) - Math.max(x, 0)) * Math.max(0, Math.min(y + height, FILM_PAGE.height) - Math.max(y, 0));
      // The smallest is the desk's monitor at rest, 840 by 472.5 of 1920 by 1080 (19.1%).
      expect(seen / (FILM_PAGE.width * FILM_PAGE.height), `frame ${frame}`).toBeGreaterThan(0.19);
    }
  });
});

describe('the camera and the light are connected', () => {
  it('inside a shot the pane never jumps: no side moves more than 50 film px in one frame (MEASURED most: 47.1, the widening, frame 6205)', () => {
    expect(jumps(50)).toEqual([]);
    expect(jumps(47).length).toBeGreaterThan(0);
  });

  it('the desk goes into the weather without a cut: the dive\'s last frame and the close view\'s first are one shot, one kind, one more step of the dive', () => {
    const [before, last, into] = [shotState(first - 2), shotState(first - 1), shotState(first)];
    expect([last.part, into.part, last.camera.move, into.camera.move]).toEqual(['desk', 'closeups', 'dive', 'close']);
    expect(into.shot).toBe(last.shot);
    expect(kindOf(into.address)).toBe(kindOf(last.address));
    expect(sizeOf(into.address)).toBe(sizeOf(last.address));
    expect(step(last, into) / step(before, last)).toBeGreaterThan(0.95);
    expect(step(last, into) / step(before, last)).toBeLessThan(1.05);
    // By then the desk is out of the frame: the monitor's pane covers it whole from desk:glow3 on.
    const pane = shotState(cueFrame('desk:glow3')).camera.pane!;
    expect([pane.x <= 0.5, pane.y <= 0.5, pane.x + pane.width >= FILM_PAGE.width - 0.5, pane.y + pane.height >= FILM_PAGE.height - 0.5]).toEqual([true, true, true, true]);
  });

  it('the dive only gathers speed: from desk:dive to the close view each step of the pane is at least the one before', () => {
    const dive = pairs.filter(([a, b]) => a.camera.move === 'dive' && b.frame <= first);
    expect(dive.length).toBe(first - cueFrame('desk:dive'));
    const steps = dive.map(([a, b]) => step(a, b));
    for (let i = 1; i < steps.length; i += 1) expect(steps[i], `frame ${dive[i][1].frame}`).toBeGreaterThanOrEqual(steps[i - 1] - 1e-9);
  });

  it('the room\'s light has no jump: the glow moves under 0.002 a frame, the pools of light one level a frame at most', () => {
    const room = pairs.filter(([a, b]) => a.layer.desk && b.layer.desk);
    expect(room.length).toBe(first - desk - 1);
    for (const [a, b] of room) {
      expect(Math.abs(b.layer.glow! - a.layer.glow!), `frame ${b.frame}`).toBeLessThan(0.002);
      const [from, to] = [a, b].map((state) => state.layer.desk!.pools.map((pool) => pool.colour.split(',').map(Number)));
      expect(to.length).toBe(from.length);
      to.forEach((colour, i) => colour.forEach((level, channel) => expect(Math.abs(level - from[i][channel]), `frame ${b.frame}`).toBeLessThanOrEqual(1)));
    }
  });

  it('the lightning lights the room on its four cues and at no other frame: desk:strike whole, desk:glow, desk:glow2 and desk:glow3 at 0.35', () => {
    const rises = pairs.filter(([a, b]) => a.layer.desk && b.layer.desk && b.layer.desk.flash > a.layer.desk.flash + 1e-9).map(([, b]) => [b.frame, b.layer.desk!.flash]);
    expect(rises).toEqual([[cueFrame('desk:strike'), 1], [cueFrame('desk:glow'), 0.35], [cueFrame('desk:glow2'), 0.35], [cueFrame('desk:glow3'), 0.35]]);
  });
});

describe('no frame of a move is the frame before it again', () => {
  it('on every frame of the push, the dive and the pull back the pane has moved', () => {
    const moving = pairs.filter(([a, b]) => a.shot === b.shot && ['push', 'dive', 'pull back'].includes(b.camera.move));
    expect(moving.length).toBeGreaterThan(1100);
    expect(moving.filter(([a, b]) => step(a, b) === 0).map(([, b]) => b.frame)).toEqual([]);
  });

  it('through the narrowing and the widening no size of the page stands for more than two frames (the page is drawn in whole px)', () => {
    const sized = states.filter(({ camera }) => camera.move === 'narrow' || camera.move === 'widen');
    expect(sized.length).toBe(136 + 69);
    let run = 1;
    let longest = 1;
    for (let i = 1; i < sized.length; i += 1) {
      run = sized[i].frame === sized[i - 1].frame + 1 && sized[i].address === sized[i - 1].address ? run + 1 : 1;
      longest = Math.max(longest, run);
    }
    expect(longest).toBe(2);
  });

  it('the end holds the whole frame: from return:bow to the last frame the pane is the frame, at desktop size, with no stage and no desk', () => {
    for (const { frame, address, camera, layer } of states.filter((state) => state.frame >= cueFrame('return:bow'))) {
      expect([frame, camera.pane, sizeOf(address), kindOf(address), layer.stage, layer.room, layer.devices.length]).toEqual([frame, { x: 0, y: 0, width: FILM_PAGE.width, height: FILM_PAGE.height }, 'desktop', 'rainbow', null, false, 0]);
    }
  });
});

describe('this test can fail', () => {
  it('a cut is found as a jump when the shots are not told apart: the hard cuts of the close-ups, closeups:back among them', () => {
    const blind = pairs.map(([a, b]) => [{ ...a, shot: 0 }, { ...b, shot: 0 }] as const);
    const found = jumps(50, blind as unknown as typeof pairs);
    expect(found).toContain(cueFrame('closeups:back'));
    expect(found.length).toBeGreaterThanOrEqual(3);
  });

  it('a foot lifted 40 film px off the desk top is found', () => {
    const { layer } = shotState(desk);
    const lifted = (layer.devices[0].rect.y - 40 + layer.devices[0].rect.height - layer.surface!.y) / layer.surface!.height;
    expect(lifted).toBeLessThan(0);
  });
});
