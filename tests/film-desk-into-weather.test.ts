// FROM THE DESK ON, THE PICTURE IS CONNECTED (LAB, the lead's word of Dec 18, 2026, 8:38 AM MT; look only, not passed).
// Bars 25 to 46 and the ring-out (`desk:dark` to the last frame; RESTATED Dec 18, 10:32 AM word: this file said
// "bars 25 to 48", and the Dec 4 track has 46 bars and then rings out from 105.152 s, frame 6309, cut/MAP.json), read frame by frame from the shots' own states, no picture drawn:
// no street and no hardware in the air, every screen the app's own, the camera and the room's light without a jump
// inside a shot, the desk going into the weather without a cut, and no frame of a move a repeat of the one before.
// The numbers are MEASURED on the states of frames 3291 to 6599 and held with a little room (first on a4ba04d6, where
// nothing in src/ was changed; the dive's landing and the end's push are the film seat's of
// Dec 18 by the lead's word of 10:32 AM MT, in src/film/shots/, and their numbers here are MEASURED on that change). A new file: no test that stood before is edited.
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
import { END_PUSH, FILM_PAGE } from '../src/film/settings';

const kinds = Object.keys(readJson<{ kinds: Record<string, unknown> }>('config/showcase.json').kinds);
const desk = cueFrame('desk:dark');
const first = cueFrame('closeups:first');
const end = CUTLIST.totals.frames;
const states = Array.from({ length: end - desk }, (_, i) => shotState(desk + i));
const pairs = states.slice(1).map((now, i) => [states[i], now] as const);
const kindOf = (address: string | null) => new URLSearchParams((address ?? '').split('?')[1] ?? '').get('kind');
const sizeOf = (address: string | null) => new URLSearchParams((address ?? '').split('?')[1] ?? '').get('size');
const SIDES = ['x', 'y', 'width', 'height'] as const;
/** The moves that are a change of the app's size: there the app's own move gives the frame (src/film/main.ts), not the state. */
const SIZE_STEP = ['narrow', 'widen'];
/** The largest move of any side of the pane between two frames, in film px. */
const step = (a: (typeof states)[number], b: (typeof states)[number]) => Math.max(...SIDES.map((side) => Math.abs(b.camera.pane![side] - a.camera.pane![side])));
/** The frames whose pane stands more than `most` film px from the frame before, in the same shot. */
const jumps = (most: number, within = pairs) => within.filter(([a, b]) => a.shot === b.shot && step(a, b) > most).map(([, b]) => b.frame);

describe('from the desk on, nothing but the app, the desk and the stage is in the frame', () => {
  it('the passage is bars 25 to 46 and the ring-out: it starts on 25.1 and runs to the film\'s last frame', () => {
    expect([desk, first, end]).toEqual([3291, 4389, 6600]);
    // The track's own map: 46 bars, the last from 46.1, and the ring-out from the frame the cut list names.
    expect([CUTLIST.totals.bars, CUTLIST.bars.length, CUTLIST.bars[45].cells[0].at, CUTLIST.tail.from_frame, CUTLIST.tail.to_frame]).toEqual([46, 46, '46.1', 6309, 6600]);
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
  it('inside a shot the pane never jumps: no side moves more than 50 film px in one frame (MEASURED most: 47.1, the widening as the state writes it, frame 6205; of the film\'s own moves 46.1, the pull back at its middle, frame 5855)', () => {
    expect(jumps(50)).toEqual([]);
    expect(jumps(47).length).toBeGreaterThan(0);
    expect(jumps(47, pairs.filter(([, b]) => !SIZE_STEP.includes(b.camera.move)))).toEqual([]);
  });

  // WRONG FOUND Dec 18, 10:50 AM MT (the film seat's own, in this file's first form and in the 9:53 AM report): through
  // a change of size (`narrow`, `widen`) the state's pane is NOT the picture's. The film hands the step to the app as
  // a fitted move and takes the frame the app's move gives back (src/film/main.ts, showApp: "the pane keeps its centre
  // and its height on the film frame and takes the shape of the app's own frame"). So the state's speeds there (2.6
  // then 35.5 film px at the iPad on 44.3, 47.1 then 15 in the last widening) say nothing of the drawn frames, and
  // no test of states can hold the drawn narrowing or widening smooth: that is the app's size-to-size move
  // (src/motion/moves.ts, sizeMove), not a file of the film's. What is held below is the film's own moves alone.
  it('none of the film\'s own moves changes speed in one frame: from the dive to the end, outside the changes of size, a step differs from the step before by 5.5 film px at most (before the landing: 24.7 at frame 4390)', () => {
    const moving = pairs.filter(([a, b]) => a.shot === b.shot && b.frame > cueFrame('desk:dive') && !SIZE_STEP.includes(a.camera.move) && !SIZE_STEP.includes(b.camera.move));
    const steps = moving.map(([a, b]) => step(a, b));
    const breaks = moving.slice(1).filter(([a], i) => a.frame === moving[i][1].frame && Math.abs(steps[i + 1] - steps[i]) > 5.5).map(([, b]) => b.frame);
    expect(breaks).toEqual([]);
    // The dive is held far closer: under 1 film px a frame, its landing and the close view's first steps with it.
    const dive = moving.filter(([, b]) => b.frame <= first + 2).map(([a, b]) => step(a, b));
    expect(dive.length).toBe(first + 2 - cueFrame('desk:dive'));
    for (let i = 1; i < dive.length; i += 1) expect(Math.abs(dive[i] - dive[i - 1])).toBeLessThan(1);
  });

  it('the desk goes into the weather without a cut: the dive\'s last frame and the close view\'s first are one shot, one kind, one more step of the dive', () => {
    const [before, last, into] = [shotState(first - 2), shotState(first - 1), shotState(first)];
    expect([last.part, into.part, last.camera.move, into.camera.move]).toEqual(['desk', 'closeups', 'dive', 'close']);
    expect(into.shot).toBe(last.shot);
    expect(kindOf(into.address)).toBe(kindOf(last.address));
    expect(sizeOf(into.address)).toBe(sizeOf(last.address));
    expect(step(last, into) / step(before, last)).toBeGreaterThan(0.9);
    expect(step(last, into) / step(before, last)).toBeLessThan(1.05);
    // The landing: the close view's own first step is as large as the dive's last (before the smoothing: 25.9 film px into frame 4389, 1.2 out of it).
    const next = shotState(first + 1);
    expect(step(into, next) / step(last, into)).toBeGreaterThan(0.9);
    expect(step(into, next) / step(last, into)).toBeLessThan(1.1);
    expect(step(into, next)).toBeLessThan(1.5);
    // By then the desk is out of the frame: the monitor's pane covers it whole from desk:glow3 on.
    const pane = shotState(cueFrame('desk:glow3')).camera.pane!;
    expect([pane.x <= 0.5, pane.y <= 0.5, pane.x + pane.width >= FILM_PAGE.width - 0.5, pane.y + pane.height >= FILM_PAGE.height - 0.5]).toEqual([true, true, true, true]);
  });

  it('the dive gathers speed once and lands: each step is at least the one before up to its fastest frame (after the frame it fills) and at most the one before from there to the close view', () => {
    const dive = pairs.filter(([a, b]) => a.camera.move === 'dive' && b.frame <= first);
    expect(dive.length).toBe(first - cueFrame('desk:dive'));
    const steps = dive.map(([a, b]) => step(a, b));
    const fastest = steps.indexOf(Math.max(...steps));
    expect(dive[fastest][1].frame).toBeGreaterThan(cueFrame('desk:glow3'));
    expect(dive[fastest][1].frame).toBeLessThan(first - 30);
    for (let i = 1; i < steps.length; i += 1) {
      if (i <= fastest) expect(steps[i], `frame ${dive[i][1].frame}`).toBeGreaterThanOrEqual(steps[i - 1] - 1e-9);
      else expect(steps[i], `frame ${dive[i][1].frame}`).toBeLessThanOrEqual(steps[i - 1] + 1e-9);
    }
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

  it('through the narrowing and the widening no size the state writes stands for more than two frames (the page is drawn in whole px)', () => {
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

  it('the end covers the whole frame: from return:bow to the last frame the page is at desktop size about the frame\'s middle, with no stage and no desk, and it closes in slowly from rest (END_PUSH)', () => {
    const bow = cueFrame('return:bow');
    const ending = states.filter((state) => state.frame >= bow);
    expect(ending.length).toBe(360);
    for (const { frame, address, camera, layer } of ending) {
      expect([frame, sizeOf(address), kindOf(address), layer.stage, layer.room, layer.devices.length]).toEqual([frame, 'desktop', 'rainbow', null, false, 0]);
      const { x, y, width, height } = camera.pane!;
      // The page keeps its shape and its middle is the frame's, so it covers the frame on every frame.
      expect(width / height).toBeCloseTo(FILM_PAGE.width / FILM_PAGE.height, 9);
      expect([x + width / 2, y + height / 2].map((at) => Math.round(at * 1e6) / 1e6)).toEqual([FILM_PAGE.width / 2, FILM_PAGE.height / 2]);
      expect(width).toBeGreaterThanOrEqual(FILM_PAGE.width);
    }
    expect(ending[0].camera.pane).toEqual({ x: 0, y: 0, width: FILM_PAGE.width, height: FILM_PAGE.height });
    // From rest: the first step is under a hundredth of a film px; then no step is smaller than the one before, and
    // the last is the push's own speed (2% a bar is 0.28 film px of width a frame). By the last frame the page is
    // 4.2% larger (MEASURED 2001 film px wide): what stands 41 film px or less from a side at 46.3 is out of the frame.
    const grows = ending.slice(1).map((state, i) => state.camera.pane!.width - ending[i].camera.pane!.width);
    expect(grows[0]).toBeLessThan(0.01);
    for (let i = 1; i < grows.length; i += 1) expect(grows[i]).toBeGreaterThanOrEqual(grows[i - 1] - 1e-9);
    expect(grows[grows.length - 1]).toBeCloseTo((FILM_PAGE.width * END_PUSH.perBar) / (CUTLIST.tail.from_frame / CUTLIST.totals.bars), 6);
    // The last frame's size is the settings' own sum (with END_PUSH as it stands 1.0424; with perBar 0 it is 1, the
    // kit's hold), and it stays inside what the film's layer may enlarge without a second drawing.
    const bars = (ending.length - 1) / (CUTLIST.tail.from_frame / CUTLIST.totals.bars);
    const last = ending[ending.length - 1].camera.pane!.width / FILM_PAGE.width;
    expect(last).toBeCloseTo(1 + END_PUSH.perBar * (bars - END_PUSH.easeBars / 2), 9);
    expect(last).toBeLessThan(1.05);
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
