// The film's shots (the lead's D29): a state for every frame of the body, from the part that holds it.
import { readdirSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { readJson, ROOT } from './helpers';

interface FilmBlock { promptText: string; realDataLine: string; realDataShot: string; realDataDay: string | null }
const film = readJson<{ film: FilmBlock }>('config/showcase.json').film;
const recorded = readdirSync(join(ROOT, 'data', 'recorded')).filter((name) => /^\d{8}T\d{4}Z$/.test(name)).sort();
// The film page is handed these two by `npm run film`; the tests hand in the same two from the files.
const hand = (days: string[] = recorded) => Object.assign(globalThis, { __FILM_BLOCK__: film, __FILM_RECORDED__: days });
hand();
import { parseAddress, ROUTES } from '../src/app/address';
import type { AppConfig } from '../src/core/config';
import { APP_FRAMES, APP_PIXELS_MOST, FILM_PAGE, HAND_HOURS, NOW_TAP, PHONE_FRAMING, REAL_DATA_LINE, REAL_DATA_SCREEN, STAGE, TOUCH_RING } from '../src/film/settings';
import { ENLARGED_STAND_IN } from '../src/film/shots/closeups';
import { openingShare } from '../src/film/shots/street';
import { edgeCss, featherCss, lineCss } from '../src/film/stage';
import { layerTexts } from '../src/film/texts';
import { SHOT_STATES, shotState } from '../src/film/shots';
import { CUTLIST, cueFrame, FILM_FRAMES, partAt, shotAt } from '../src/film/timeline';

const config = readJson<AppConfig>('config/showcase.json');

describe('film-shots', () => {
  it('there is one shot file for each part of the cut list', () => {
    expect(Object.keys(SHOT_STATES).sort()).toEqual(CUTLIST.parts.map((part) => part.id).sort());
  });

  it('the stand-in frames are the sizes of the config', () => {
    for (const name of ['desktop', 'ipad', 'iphone'] as const) {
      expect(APP_FRAMES[name]).toEqual({ width: config.sizes[name].width, height: config.sizes[name].height });
    }
    expect(REAL_DATA_LINE.sizePx).toBeGreaterThanOrEqual(48);
  });

  it('every frame of the body has a state in its own part and shot, and an address the app reads back', () => {
    for (let frame = 0; frame < FILM_FRAMES; frame += 1) {
      const state = shotState(frame);
      expect(state.frame).toBe(frame);
      expect(state.part).toBe(partAt(frame).id);
      expect(state.shot).toBe(shotAt(frame).shot);
      expect(state.layer.standIns.length).toBeGreaterThan(0);
      if (state.address === null) {
        expect(state.camera.pane).toBeNull();
        continue;
      }
      const address = parseAddress(state.address, config);
      expect((ROUTES as readonly string[]).includes(state.address.split('?')[0].slice(1))).toBe(true);
      expect(address.size.width).toBe(state.appFrame!.width);
      expect(address.size.height).toBe(state.appFrame!.height);
      const kind = new URL(state.address, 'http://app.invalid/').searchParams.get('kind');
      if (kind !== null) expect(address.kind).toBe(kind);
      // The pane keeps the shape of the app's frame.
      const pane = state.camera.pane!;
      expect(pane.width / pane.height).toBeCloseTo(state.appFrame!.width / state.appFrame!.height, 6);
    }
  });

  it('each close-up shot shows the kind the cut list gives it', () => {
    for (const shot of CUTLIST.shots.filter((s) => s.kind)) {
      const state = shotState(shot.from_frame);
      expect(new URL(state.address!, 'http://app.invalid/').searchParams.get('kind')).toBe(shot.kind);
      expect(Object.keys(config.kinds)).toContain(shot.kind);
    }
  });

  it('the joins that are not cuts meet: Now is one framing, the page whole, from the app\'s opening on 9.1 to the cut on 17.1; the drop is a cut to the whole frame', () => {
    // RESTATED Dec 18, 2026 (the film seat, by the lead's word of 2:20 AM, D3470, for the lab; look only, not passed): was "the ring's part ends on
    // the framing of the week's row, where the widening begins; the widening ends on the whole frame" (D1922). The
    // product-first order has no widening and no iPhone pane alone in the frame: the parts `opens`, `hand` and `sizes`
    // (to 17.1) are one shot of Now at iPad size, and their joins meet because the framing is one.
    const whole = { x: 0, y: 0, width: FILM_PAGE.width, height: FILM_PAGE.height };
    const first = shotState(cueFrame('opens:arrive'));
    const held = first.camera.pane!;
    expect(held.height).toBeCloseTo(FILM_PAGE.height, 6);
    expect(held.y).toBeCloseTo(0, 6);
    // The page stands inside the frame's sides, in the middle.
    expect(held.x).toBeGreaterThan(0);
    expect(held.x).toBeCloseTo(FILM_PAGE.width - held.x - held.width, 6);
    for (let frame = cueFrame('opens:arrive') + 1; frame < cueFrame('sizes:desktop'); frame += 1) {
      const state = shotState(frame);
      // No step and no travel, across the joins of the three parts too.
      expect(state.camera.pane).toEqual(held);
      expect(state.address).toBe(first.address);
      expect(state.shot).toBe(first.shot);
    }
    expect(first.address).toContain('size=ipad');
    for (const id of ['opens:rain', 'opens:bow', 'hand:close', 'hand:turn', 'hand:now', 'hand:bow', 'hand:gust', 'hand:push', 'hand:drip', 'sizes:phone']) expect(CUTLIST.cues.find((cue) => cue.id === id)!.cut ?? false, id).toBe(false);
    expect(CUTLIST.cues.find((cue) => cue.id === 'sizes:desktop')!.cut).toBe(true);
    expect(shotState(cueFrame('sizes:desktop')).address).toContain('size=desktop');
    expect(shotState(cueFrame('sizes:desktop')).camera.pane).toEqual(whole);
    expect(shotState(cueFrame('closeups:desktop')).camera.pane).toEqual(whole);
    expect(shotState(cueFrame('closeups:ipad')).address).toContain('size=ipad');
    expect(shotState(cueFrame('closeups:iphone')).address).toContain('size=iphone');
    expect(shotState(cueFrame('closeups:iphone')).camera.pane!.height).toBeCloseTo(FILM_PAGE.height * PHONE_FRAMING.now.scale, 6);
    // Into the screen and out of it, the pane never jumps by more than a twentieth of the frame from one frame to the next.
    // (The first of the three was `hand:push` to `sizes:desktop`, the widening; it is the held shot of Now, to its last frame.)
    for (const [from, to] of [[cueFrame('opens:arrive'), cueFrame('sizes:desktop') - 1], [cueFrame('closeups:desktop'), cueFrame('return:hand')], [cueFrame('desk:dive'), cueFrame('closeups:sunny') - 1]]) {
      for (let frame = from + 1; frame <= to; frame += 1) {
        const a = shotState(frame - 1).camera.pane!;
        const b = shotState(frame).camera.pane!;
        expect(Math.abs(b.width - a.width) / a.width).toBeLessThan(0.05);
      }
    }
  });

  it('the film opens on the product (D3470): from frame 0 a screen of the app is the picture, with its interface, with no street, no phone and no word of the film, and the frame does not move', () => {
    // RESTATED Dec 18, 2026 (the film seat, by the lead's word of 2:20 AM, D3470, for the lab; look only, not passed): was "the film opens on the
    // app's own cloud, close (D1815)": Now at desktop size with no interface, the frame only widening. The approved
    // order is product from frame zero: four screens of the app, each held whole, bars 1 to 8.
    const whole = { x: 0, y: 0, width: FILM_PAGE.width, height: FILM_PAGE.height };
    const seen: string[] = [];
    for (let frame = 0; frame < cueFrame('opens:arrive'); frame += 1) {
      const state = shotState(frame);
      const shot = shotAt(frame);
      expect(state.address).toMatch(/^\/(week|tonight|humidity|pressure)\?size=(desktop|ipad)$/);
      if (frame === shot.from_frame) seen.push(state.address!);
      expect(state.interface).toBe(true);
      expect(state.layer.street).toBeNull();
      expect(state.layer.phone).toBeNull();
      expect(state.layer.icon).toBeNull();
      expect(layerTexts(state, { shortName: config.app.shortName })).toEqual([]);
      // The frame never moves: every frame of a shot stands where the shot's first frame stands.
      expect(state.camera.move).toBe('hold');
      expect(state.camera.pane).toEqual(shotState(shot.from_frame).camera.pane);
      // A desktop screen is the whole frame and no stage shows; an iPad screen is as tall as the frame, on the stage.
      if (state.address!.endsWith('size=desktop')) {
        expect(state.camera.pane).toEqual(whole);
        expect(state.layer.stage).toBeNull();
      } else {
        expect(state.camera.pane!.height).toBeCloseTo(FILM_PAGE.height, 6);
        expect(state.camera.pane!.y).toBeCloseTo(0, 6);
        expect(state.layer.stage).not.toBeNull();
      }
    }
    // Four screens, none of them Now and none shown twice.
    expect(seen).toEqual(['/week?size=desktop', '/tonight?size=ipad', '/humidity?size=desktop', '/pressure?size=desktop']);
    // Frame 0 is the Week, the whole frame, drawn with no enlarging at 1920x1080.
    expect(shotState(0).address).toBe('/week?size=desktop');
    expect(shotState(0).camera.pane).toEqual(whole);
    expect(shotState(0).camera.pane!.width).toBeLessThanOrEqual(APP_PIXELS_MOST);
  });

  it('the shot `tour:map` is the Map on the recorded day, and the real-data line stands in the band between the header and the country', () => {
    expect(REAL_DATA_SCREEN).toBe('map');
    for (const frame of [cueFrame('tour:map'), cueFrame('tour:dataline'), cueFrame('tour:play') + 40, cueFrame('desk:dark') - 1]) {
      expect(shotState(frame).address).toMatch(/^\/map\?(step=\d+&)?recorded=\d{8}T\d{4}Z&size=desktop$/);
    }
    // Measured on the Map at 1920 by 1080 (Dec 5, 2026): the layer names end at y 181, the country's far edge is at y 286 or lower.
    const half = (REAL_DATA_LINE.sizePx * 1.25) / 2;
    expect(REAL_DATA_LINE.centre.y * FILM_PAGE.height - half).toBeGreaterThanOrEqual(181 + 8);
    expect(REAL_DATA_LINE.centre.y * FILM_PAGE.height + half).toBeLessThanOrEqual(286 - 8);
    expect(REAL_DATA_LINE.centre.x).toBe(0.5);
  });

  it('no pull back and no close view before the app opens: bars 1 to 8 are four held shots of two bars, cut on the first beat of bars 1, 3, 5 and 7', () => {
    // RESTATED Dec 18, 2026 (the film seat, by the lead's word of 2:20 AM, D3470, for the lab; look only, not passed): was "the opening is one pull
    // back on the app's own camera that slows all the way to the cut and never holds (D1900, 1 and 2; D1907, 1)". No
    // close view travels in the product-first order (src/film/shots/street.ts, `openingShare`): the app's screens are held.
    const end = cueFrame('opens:arrive') - 1;
    for (let frame = 0; frame <= end + 1; frame += 1) expect(openingShare(frame)).toBeNull();
    for (let frame = 0; frame <= end; frame += 1) expect(shotState(frame).camera.move).toBe('hold');
    const cuts = CUTLIST.cues.filter((cue) => cue.cut && cue.frame <= end);
    expect(cuts.map((cue) => `${cue.id} ${cue.bar}.${cue.beat}`)).toEqual(['street:open 1.1', 'street:rain 3.1', 'home:phone 5.1', 'home:glint 7.1']);
    const bar = cueFrame('street:rain') / 2;
    cuts.forEach((cue, index) => {
      const shot = shotAt(cue.frame);
      expect(shot.shot).toBe(index + 1);
      expect(shot.from_frame).toBe(cue.frame);
      // Two bars each, to a frame.
      expect(Math.abs(shot.to_frame - shot.from_frame - 2 * bar)).toBeLessThanOrEqual(1);
      // The last frame of the shot is the screen of its first: nothing leaves early.
      expect(shotState(shot.to_frame - 1).address).toBe(shotState(shot.from_frame).address);
    });
    // The fifth shot starts on the app's opening.
    expect(shotAt(end + 1).shot).toBe(5);
    expect(shotAt(end + 1).from_frame).toBe(end + 1);
  });

  it('frame 0 holds the Week edge to edge, the top and the foot of the app\'s picture never come in, and Now opens on 9.1 by a cut, at iPad size, the page whole on the stage', () => {
    // RESTATED Dec 18, 2026 (the film seat, by the lead's word of 2:20 AM, D3470, for the lab; look only, not passed): was "frame 0 holds the whole
    // cloud inside the frame with a margin on every side (D1900, 1)", measured on the close view of the cloud, which the
    // product-first order does not show. What is kept: no enlarged stand-in, no edge of the app's picture inside the
    // frame's top or foot, and the cut on 9.1. What is new: a desktop screen is edge to edge at the sides too, and an
    // iPad screen stands inside the sides, on the stage.
    for (let frame = 0; frame < cueFrame('opens:arrive'); frame += 1) {
      const state = shotState(frame);
      const pane = state.camera.pane!;
      expect(state.interface).toBe(true);
      expect(state.layer.standIns).not.toContain(ENLARGED_STAND_IN);
      expect(pane.y).toBeLessThanOrEqual(1e-9);
      expect(pane.y + pane.height).toBeGreaterThanOrEqual(FILM_PAGE.height - 1e-9);
      if (state.address!.endsWith('size=desktop')) {
        expect(pane.x).toBeLessThanOrEqual(1e-9);
        expect(pane.x + pane.width).toBeGreaterThanOrEqual(FILM_PAGE.width - 1e-9);
      } else {
        expect(pane.x).toBeGreaterThan(0);
        expect(pane.x + pane.width).toBeLessThan(FILM_PAGE.width);
        expect(state.layer.stage).not.toBeNull();
        expect(state.layer.standIns).toContain('frosted stage');
      }
    }
    expect(shotState(0).camera.pane).toEqual({ x: 0, y: 0, width: FILM_PAGE.width, height: FILM_PAGE.height });
    // The app's opening is a cut in the cut list, so no move of size is made across it.
    expect(CUTLIST.cues.find((cue) => cue.id === 'opens:arrive')!.cut).toBe(true);
    const arrive = shotState(cueFrame('opens:arrive'));
    expect(arrive.address).toBe('/now?size=ipad');
    expect(arrive.interface).toBe(true);
    expect(arrive.camera.pane!.height).toBeCloseTo(FILM_PAGE.height, 6);
    expect(arrive.layer.stage).not.toBeNull();
    expect(arrive.layer.phone).toBeNull();
    expect(arrive.layer.icon).toBeNull();
  });

  it('where the pane\'s top and foot are outside the frame the stage draws no line on the pane\'s edge (D1851, 5; D1922); where the page is whole in the frame the line is whole', () => {
    // RESTATED Dec 18, 2026 (the film seat, by the lead's word of 2:20 AM, D3470, for the lab; look only, not passed): was line 0 from `opens:arrive`
    // to `sizes:phone` too, where the iPhone page stood closer than the frame's height, and falls of the widening's steps.
    // In the product-first order Now stands whole in the frame through bars 9 to 16, so its line is whole and it asks
    // for no fall of its own. The narrowing at the film's end is as it was, and is asked as it was.
    for (let frame = cueFrame('opens:arrive'); frame < cueFrame('sizes:desktop'); frame += 1) {
      expect(shotState(frame).layer.stage!.line ?? 1).toBe(1);
      expect(shotState(frame).layer.stage!.fall).toBeUndefined();
    }
    for (let frame = cueFrame('closeups:iphone'); frame < cueFrame('return:hand'); frame += 1) expect(shotState(frame).layer.stage!.line).toBe(0);
    // D1989 (4 d), for the lab: the pane's edge is soft on the stage, and with it no line is drawn at all
    // (src/film/layer.ts and src/film/main.ts read STAGE.feather). The states above still say what the line would be.
    expect(STAGE.feather.side).toBeGreaterThan(0);
    expect(featherCss({ x: 700, y: 0, width: 500, height: 1080 }, 1)).toContain('linear-gradient(to right,rgba(0,0,0,0) 0px');
    // The fall at the frame's top and foot is a shot's own where rows or the bar pass an edge, and nothing at rest.
    expect(shotState(cueFrame('closeups:iphone') - 45).layer.stage!.fall).toBe(STAGE.feather.endInStep);
    expect(shotState(cueFrame('closeups:iphone') - 1).layer.stage!.fall).toBe(0);
    expect(shotState(cueFrame('return:hand') + 50).layer.stage!.fall).toBe(STAGE.feather.endInStep);
    expect(featherCss({ x: 0, y: 0, width: 1920, height: 1080 }, 1)).toBe('linear-gradient(to right,#000 0px,#000 1920px),linear-gradient(to bottom,#000 0px,#000 100%)');
    // Where the page is as tall as the frame the stage's line is whole.
    expect(shotState(cueFrame('closeups:ipad')).layer.stage!.line ?? 1).toBe(1);
    expect(shotState(cueFrame('street:rain')).layer.stage!.line ?? 1).toBe(1);
    expect(shotState(cueFrame('tour:moon')).layer.stage!.line ?? 1).toBe(1);
    expect(edgeCss(1)).toBe(STAGE.edge);
    expect(edgeCss(0)).toBe('rgba(255,255,255,0.0000)');
    expect(lineCss(10, 3, 0.5)).toContain(`,${STAGE.line.strength * 0.5})`);
  });

  it('the touch mark is one hollow ring that presses, is carried and lets go, and it lands between two icons (D1900, 3; D1901, a)', () => {
    // A ring, not a light: a thin line, next to nothing laid inside it.
    expect(TOUCH_RING.line).toBeLessThan(0.006);
    expect(TOUCH_RING.fill).toBeLessThanOrEqual(0.08);
    expect(TOUCH_RING.pressFrom).toBeGreaterThan(TOUCH_RING.radius * 1.5);
    expect(TOUCH_RING.releaseTo).toBeGreaterThan(TOUCH_RING.radius * 1.5);
    expect(NOW_TAP.lasts).toBe(0.5);
    const [close, turn, now, bow] = [cueFrame('hand:close'), cueFrame('hand:turn'), cueFrame('hand:now'), cueFrame('hand:bow')];
    // It presses on the cut, is pressed within a beat, and is carried to the landing.
    expect(shotState(close).layer.touch).toEqual({ kind: 'drag', share: 0, press: 0 });
    expect(shotState(close + 17).layer.touch!.press).toBe(1);
    expect(shotState(turn - 1).layer.touch!.kind).toBe('drag');
    // It lets go on the landing and is gone within a beat; then nothing until the ring closes on NOW.
    expect(shotState(turn).layer.touch).toEqual({ kind: 'release', share: 0 });
    expect(shotState(turn + 18).layer.touch).toBeNull();
    expect(shotState(now - 1).layer.touch!.kind).toBe('gather');
    expect(shotState(now).layer.touch).toEqual({ kind: 'tap', share: 0 });
    expect(shotState(bow).layer.touch).toBeNull();
    // The landing: the capture's now is 7:42 PM and the icons stand on the whole hours; the point never reaches 10 PM
    // (kept as it was: under 21.75).
    // RESTATED Dec 18, 2026 (the film seat, by the lead's word of 6:45 AM MT; look only, not passed), one line of the two:
    // was "the point rests at least a quarter of an hour from an icon" (D1900, D1901: `>= 0.25` from a whole hour). The
    // lead's word is the other way: the point lands ON an hour's seat, so the time read, the seat under the light, its
    // icon and its reading are one hour's (at 9:30 PM the header read 10:00 PM with the light a half hour short of it).
    // It is as strict the new way round: on the hour exactly, and past the 8:30 PM sunset so the sky has travelled.
    const lands = 19 + 42 / 60 + HAND_HOURS;
    expect(lands).toBeLessThan(22 - 0.25);
    expect(lands).toBe(Math.round(lands));
    expect(lands).toBeGreaterThan(20.5);
    expect(shotState(turn).hoursAhead).toBeCloseTo(HAND_HOURS, 9);
  });

  it('the ring of hours is seen whole with no word cut: no edge of the frame crosses the page, from the taking of the point to the drop, and the frame does not move', async () => {
    // RESTATED Dec 18, 2026 (the film seat, by the lead's word of 2:20 AM, D3470, for the lab; look only, not passed): was "the ring of hours is
    // seen close ... the frame's edges lie between the app's rows, through the drift" (RING_CLOSE at 2.18 on the iPhone
    // page, then a travel down to the week's row, D1922, 4). The lead's word for the product-first order: no cut type and
    // no peeking week icons. So no edge of the frame crosses the page at all: the iPad page stands whole, and it is held.
    const { RING_CLOSE } = await import('../src/film/shots/hand');
    const held = shotState(cueFrame('hand:close')).camera.pane!;
    for (let frame = cueFrame('hand:close'); frame < cueFrame('sizes:desktop'); frame += 1) {
      const pane = shotState(frame).camera.pane!;
      // The frame's top and foot are the page's own top and foot: no row is cut and none peeks in.
      expect((0 - pane.y) / pane.height).toBeCloseTo(0, 9);
      expect((FILM_PAGE.height - pane.y) / pane.height).toBeCloseTo(1, 9);
      // The page's sides are inside the frame: no word is cut at a side.
      expect(pane.x).toBeGreaterThanOrEqual(0);
      expect(pane.x + pane.width).toBeLessThanOrEqual(FILM_PAGE.width);
      // Never faster than the words can be read: it does not move.
      expect(pane).toEqual(held);
      // The ring is the iPad page's own (src/ui/screens/now/ipad.tsx), not the close framing of the iPhone page.
      expect(shotState(frame).address).toBe('/now?size=ipad');
      expect(pane.height).toBeLessThan(FILM_PAGE.height * RING_CLOSE.scale);
    }
    // The hours ahead are carried on this framing: none before the point is taken, 3 at the landing, none again by `hand:gust`.
    expect(shotState(cueFrame('hand:close')).hoursAhead).toBe(0);
    expect(shotState(cueFrame('hand:turn')).hoursAhead).toBeCloseTo(HAND_HOURS, 9);
    expect(shotState(cueFrame('hand:now') - 1).hoursAhead).toBeCloseTo(HAND_HOURS, 9);
    expect(shotState(cueFrame('hand:gust')).hoursAhead).toBeCloseTo(0, 9);
  });

  it('every framing of a phone page has its top and its foot in a gap between the page\'s rows, and the held framings show the page from its place name to its bar (D1922; D1989, 4 a to c, for the lab)', async () => {
    const { RING_CLOSE } = await import('../src/film/shots/hand');
    const inAGap = (y: number) => PHONE_FRAMING.rows.every(([from, to]) => y < from || y > to);
    for (const framing of [PHONE_FRAMING.now, PHONE_FRAMING.week, RING_CLOSE]) {
      const top = framing.centreY - 0.5 / framing.scale;
      const foot = framing.centreY + 0.5 / framing.scale;
      expect(inAGap(top)).toBe(true);
      expect(inAGap(foot)).toBe(true);
      expect(top).toBeGreaterThanOrEqual(0);
      expect(foot).toBeLessThanOrEqual(1);
      const width = (((FILM_PAGE.height * framing.scale * 393) / 852) * 960) / FILM_PAGE.width;
      // D1989 (4 a): the held framings are the whole page, 249 px wide of 960; only the ring's is close.
      expect(width).toBeGreaterThan(framing === RING_CLOSE ? 370 : 245);
    }
    // The ruled framing of iPhone Now: the temperature, its readings and the ring in its labels are whole.
    const now = [PHONE_FRAMING.now.centreY - 0.5 / PHONE_FRAMING.now.scale, PHONE_FRAMING.now.centreY + 0.5 / PHONE_FRAMING.now.scale];
    // D1989 (4 a): the place name's row and the week's row are whole in it too, and the bar at the foot.
    expect(now[0]).toBeLessThan(0.0746);
    expect(now[1]).toBeGreaterThan(0.98);
    // D1989 (4 c): the ring's close framing keeps the ring's labels clear of the frame's top and foot by more than
    // the soft fall there (STAGE.feather.end, in film px), through the drift.
    const clear = STAGE.feather.end / (FILM_PAGE.height * RING_CLOSE.scale * 1.016);
    expect(0.3369 - (RING_CLOSE.centreY - 0.5 / (RING_CLOSE.scale * 1.016))).toBeGreaterThan(0);
    expect(RING_CLOSE.centreY + 0.5 / (RING_CLOSE.scale * 1.016) - 0.745).toBeGreaterThan(0);
    expect(clear).toBeLessThan(0.02);
    // The week's framing: the ring and the week's row are whole.
    const week = [PHONE_FRAMING.week.centreY - 0.5 / PHONE_FRAMING.week.scale, PHONE_FRAMING.week.centreY + 0.5 / PHONE_FRAMING.week.scale];
    expect(week[0]).toBeLessThan(0.3369);
    expect(week[1]).toBeGreaterThan(0.98);
    // The shots that hold a phone page stand in these framings.
    for (const frame of [cueFrame('opens:arrive'), cueFrame('opens:arrive') + 200, cueFrame('closeups:iphone'), cueFrame('return:hand')]) {
      expect(shotState(frame).camera.pane!.height).toBeCloseTo(FILM_PAGE.height * PHONE_FRAMING.now.scale, 6);
      expect(shotState(frame).camera.pane!.y).toBeCloseTo(540 - FILM_PAGE.height * PHONE_FRAMING.now.scale * PHONE_FRAMING.now.centreY, 6);
    }
  });

  it('nothing is touched before the ring: the first touch is the taking of the point on hand:close, then the tap on NOW', () => {
    for (let frame = 0; frame < cueFrame('hand:close'); frame += 5) expect(shotState(frame).layer.touch).toBeNull();
    expect(shotState(cueFrame('hand:close')).layer.touch).toEqual({ kind: 'drag', share: 0, press: 0 });
    expect(shotState(cueFrame('hand:turn') - 1).layer.touch!.kind).toBe('drag');
    expect(shotState(cueFrame('hand:turn') - 1).layer.touch!.press).toBe(1);
    // The let go: the ring opens and fades over half a beat from the landing, then nothing is touched.
    expect(shotState(cueFrame('hand:turn')).layer.touch).toEqual({ kind: 'release', share: 0 });
    expect(shotState(cueFrame('hand:turn') + 18).layer.touch).toBeNull();
    // From the landing to the last beat before the tap nothing is touched; over that beat the film's ring closes on NOW.
    expect(shotState(cueFrame('hand:now') - 36).layer.touch).toBeNull();
    expect(shotState(cueFrame('hand:now') - 34).layer.touch).toEqual({ kind: 'gather', share: 0 });
    expect(shotState(cueFrame('hand:now') - 1).layer.touch!.kind).toBe('gather');
    expect(shotState(cueFrame('hand:now') - 1).layer.touch!.share).toBeLessThan(1);
    expect(NOW_TAP.gather.radius[1]).toBeGreaterThanOrEqual(NOW_TAP.radius[0]);
    expect(NOW_TAP.gather.strength).toBeLessThan(NOW_TAP.strength);
    expect(shotState(cueFrame('hand:now')).layer.touch).toEqual({ kind: 'tap', share: 0 });
    expect(shotState(cueFrame('hand:bow')).layer.touch).toBeNull();
    // No finger and no cursor in any frame's state (D1816, 4).
    for (let frame = 0; frame < FILM_FRAMES; frame += 11) expect(shotState(frame).layer.bodies ?? null).toBeNull();
  });

  it('at the end the pane widens from iPhone size to the whole frame over two beats with no step, and the last shot holds the whole frame', () => {
    const hand = cueFrame('return:hand');
    const bow = cueFrame('return:bow');
    expect(shotState(hand).camera.pane!.height).toBeCloseTo(FILM_PAGE.height * PHONE_FRAMING.now.scale, 6);
    // The narrowing before it closes in on the phone's page with no step, from the iPad on.
    for (let frame = cueFrame('closeups:desktop') + 2; frame <= cueFrame('closeups:iphone'); frame += 1) {
      const a = shotState(frame - 1).camera.pane!;
      const b = shotState(frame).camera.pane!;
      expect(b.width).toBeLessThanOrEqual(a.width + 1e-3);
      expect((a.width - b.width) / a.width).toBeLessThan(0.05);
      expect(b.height).toBeGreaterThanOrEqual(a.height - 1e-9);
    }
    expect(shotState(cueFrame('closeups:iphone') - 1).camera.pane!.height).toBeGreaterThan(FILM_PAGE.height * PHONE_FRAMING.now.scale * 0.97);
    for (let frame = hand + 1; frame <= bow; frame += 1) {
      const a = shotState(frame - 1).camera.pane!;
      const b = shotState(frame).camera.pane!;
      expect(b.width).toBeGreaterThanOrEqual(a.width - 1e-3);
      expect((b.width - a.width) / a.width).toBeLessThan(0.05);
    }
    // RESTATED Dec 18, 2026 (the film seat, by the lead's word of 10:32 AM MT, "improve the ending framing", for the
    // lab; look only, not passed): was the whole frame to the bit on all three frames. The pane is the frame on
    // `return:bow`; from there the page closes in slowly about the frame's middle (settings: END_PUSH), so it covers
    // the frame and is under 5% larger at the last frame. The rest of the rule is as it was.
    expect(shotState(bow).camera.pane).toEqual({ x: 0, y: 0, width: FILM_PAGE.width, height: FILM_PAGE.height });
    for (const frame of [bow, bow + 1, FILM_FRAMES - 1]) {
      const state = shotState(frame);
      const pane = state.camera.pane!;
      expect(pane.x).toBeLessThanOrEqual(0);
      expect(pane.y).toBeLessThanOrEqual(0);
      expect(pane.x + pane.width / 2).toBeCloseTo(FILM_PAGE.width / 2, 6);
      expect(pane.y + pane.height / 2).toBeCloseTo(FILM_PAGE.height / 2, 6);
      expect(pane.width / FILM_PAGE.width).toBeLessThan(1.05);
      expect(pane.width / pane.height).toBeCloseTo(FILM_PAGE.width / FILM_PAGE.height, 9);
      expect(state.address).toContain('kind=rainbow');
      expect(state.address).toContain('size=desktop');
      expect(state.layer.street).toBeNull();
      expect(state.layer.phone).toBeNull();
    }
  });

  it('the desk room: the glow\'s heart stands on the desk\'s far edge and is stronger than the round glow about it', async () => {
    const { DESK_ROOM } = await import('../src/film/settings');
    const { glow, surface, top } = DESK_ROOM;
    // On the edge (the key: `references/approved/film/Weather App - Desk Scene - 2816x1584.png`), not above it.
    expect(Math.abs(glow.core.centre.y - surface.y)).toBeLessThanOrEqual(10);
    expect(glow.core.strength).toBeGreaterThan(glow.strength);
    expect(glow.core.strength).toBeLessThanOrEqual(0.8);
    // The desk's top takes that light, and its far edge is a line of it.
    expect(top.strength).toBeGreaterThanOrEqual(0.5);
    expect(top.edge).toBeGreaterThan(top.strength);
    expect(top.edge).toBeLessThanOrEqual(1);
    // And the desk is dark again before the picture's lower edge at rest. Restated Dec 12, 2026: by its front edge
    // (`DESK_ROOM.front`, the key's), not by the light's own reach, which now runs past that edge.
    expect(DESK_ROOM.front.depth).toBeLessThan(1080 - surface.y);
    expect(top.reach).toBeGreaterThan(DESK_ROOM.front.depth);
  });
});
