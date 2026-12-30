// The capture-only address names the film gives the app, by frame number alone
// (agreed with the owner of src/app/address.ts: opening, ui, ahead, touch).
import { readFileSync } from 'node:fs';
import { beforeAll, describe, expect, it } from 'vitest';

const g = globalThis as Record<string, unknown>;
g.__FILM_BLOCK__ = JSON.parse(readFileSync('config/showcase.json', 'utf8')).film;
g.__FILM_RECORDED__ = ['20261205T0639Z'];

let names: typeof import('../src/film/names');
let timeline: typeof import('../src/film/timeline');
beforeAll(async () => {
  names = await import('../src/film/names');
  timeline = await import('../src/film/timeline');
});

describe('film-names', () => {
  it('the opening starts past its bare blue, joins its own beats on opens:rain and ends where the hand shot cuts in', async () => {
    // RESTATED Dec 19, 2026 (the film seat, by the lead's word of 8:31 AM MT on Preview 27, "remove the bare-blue interval in shot 5"; look
    // only, not passed): was `opening` 0 on the cue, the app's bare blue for the opening's first beats. It starts on OPENING_STARTS.beat.
    const settings = await import('../src/film/settings');
    const arrive = timeline.cueFrame('opens:arrive');
    const close = timeline.cueFrame('hand:close');
    expect(settings.OPENING_STARTS).toEqual({ beat: 2.5, joins: 4 });
    expect(names.captureNames(arrive - 1).opening).toBeNull();
    expect(names.captureNames(arrive).opening).toBe(settings.OPENING_STARTS.beat);
    // The weather still comes on its cue: the opening's own beat 4 stands on `opens:rain`, and its beat 8 on `opens:bow`.
    expect(names.captureNames(timeline.cueFrame('opens:rain')).opening).toBeCloseTo(4, 1);
    expect(names.captureNames(timeline.cueFrame('opens:bow')).opening).toBeCloseTo(8, 1);
    // It never falls or stands still from one frame to the next, and never runs faster than the film's own beats.
    for (let frame = arrive + 1; frame < close; frame += 1) {
      const step = names.captureNames(frame).opening! - names.captureNames(frame - 1).opening!;
      expect(step, `frame ${frame}`).toBeGreaterThan(0);
      expect(step, `frame ${frame}`).toBeLessThan(0.031);
    }
    expect(names.openingBeat(0)).toBe(2.5);
    expect(names.openingBeat(2)).toBe(3.25);
    expect(names.openingBeat(4)).toBe(4);
    expect(names.openingBeat(9)).toBe(9);
    expect(names.captureNames(close - 1).opening!).toBeGreaterThan(11.9);
    expect(names.captureNames(close).opening).toBeNull();
  });

  it('on the way back the interface is let through by degrees from closeups:desktop, never at once', () => {
    const back = timeline.cueFrame('closeups:desktop');
    expect(names.interfaceShown(back - 1)).toBe(0);
    expect(names.interfaceShown(back)).toBe(0);
    // No frame lets through more than a tenth more than the frame before it.
    for (let frame = back; frame < timeline.cueFrame('closeups:iphone'); frame += 1) {
      expect(names.interfaceShown(frame + 1) - names.interfaceShown(frame), `frame ${frame}`).toBeLessThan(0.1);
      expect(names.interfaceShown(frame + 1)).toBeGreaterThanOrEqual(names.interfaceShown(frame));
    }
    // Whole 2 beats on, which is the cue `closeups:ipad`, and from then on.
    expect(names.interfaceShown(timeline.cueFrame('closeups:ipad') + 1)).toBe(1);
    expect(names.interfaceShown(timeline.cueFrame('return:hand'))).toBe(1);
    // Everywhere before the close views the app's interface is whole; in them there is none.
    expect(names.interfaceShown(timeline.cueFrame('hand:close'))).toBe(1);
    expect(names.interfaceShown(timeline.cueFrame('closeups:first'))).toBe(0);
  });

  it('in the dive the interface leaves by degrees and is gone when the monitor\'s picture fills the frame, never at once', () => {
    const gone = timeline.cueFrame('desk:glow3');
    const dive = timeline.cueFrame('desk:dive');
    expect(names.interfaceShown(dive)).toBe(1);
    expect(names.interfaceShown(gone - 1)).toBeGreaterThan(0);
    expect(names.interfaceShown(gone - 1)).toBeLessThan(0.02);
    for (let frame = dive; frame < timeline.cueFrame('closeups:first'); frame += 1) {
      expect(names.interfaceShown(frame) - names.interfaceShown(frame + 1), `frame ${frame}`).toBeLessThan(0.06);
      expect(names.interfaceShown(frame + 1)).toBeLessThanOrEqual(names.interfaceShown(frame));
      if (frame >= gone) expect(names.interfaceShown(frame)).toBe(0);
    }
    // The app is told by its own word: a share while it leaves, `ui=0` once it is gone.
    expect(names.withCaptureNames('/now?kind=thunderstorm&size=desktop', gone - 10)).toMatch(/&ui=0\.\d+$/);
    expect(names.withCaptureNames('/now?kind=thunderstorm&size=desktop', gone)).toBe('/now?kind=thunderstorm&size=desktop&ui=0');
    expect(names.withCaptureNames('/now?kind=thunderstorm&size=desktop', dive)).toBe('/now?kind=thunderstorm&size=desktop');
  });

  it('the ring is carried HAND_HOURS on by the drag and stands on now again after the tap', async () => {
    const settings = await import('../src/film/settings');
    const close = timeline.cueFrame('hand:close');
    const turn = timeline.cueFrame('hand:turn');
    expect(names.captureNames(close).touch).toEqual({ control: 'ring', state: 'down' });
    expect(names.captureNames(close + 1).touch).toEqual({ control: 'ring', state: 'drag' });
    expect(names.captureNames(close).ahead).toBeNull();
    expect(names.captureNames(turn).ahead).toBe(settings.HAND_HOURS);
    expect(names.captureNames(turn).touch).toBeNull();
    expect(names.captureNames(timeline.cueFrame('hand:now')).touch).toEqual({ control: 'now', state: 'down' });
    expect(names.captureNames(timeline.cueFrame('hand:push')).ahead).toBeNull();
  });

  it('no interface is asked through the close-ups; from frame 0 to the close-ups the app is asked with its interface (D3470: the film opens on the product)', () => {
    expect(names.captureNames(timeline.cueFrame('closeups:first')).noInterface).toBe(true);
    expect(names.captureNames(timeline.cueFrame('closeups:back') - 1).noInterface).toBe(true);
    expect(names.captureNames(timeline.cueFrame('desk:dive')).noInterface).toBe(false);
    // RESTATED Dec 18, 2026 (the film seat, by the lead's word of 2:20 AM, D3470, for the lab; look only, not passed): was no interface
    // before the app opens on 9.1 (D1815: the film opened on the app's own cloud). The approved order shows the product
    // from frame zero, so the interface is asked on every frame of bars 1 to 8, and `ui=0` is on none of their addresses.
    for (let frame = 0; frame <= timeline.cueFrame('opens:arrive'); frame += 1) expect(names.captureNames(frame).noInterface, `frame ${frame}`).toBe(false);
    expect(names.withCaptureNames('/week?size=desktop', 0)).not.toContain('ui=');
  });

  it('from the last kick the interface leaves by degrees over two beats and is never asked off at once', async () => {
    const { BARE_WORLD } = await import('../src/film/settings');
    const hand = timeline.cueFrame('return:hand');
    const bow = timeline.cueFrame('return:bow');
    expect(names.interfaceShown(hand - 1)).toBe(1);
    expect(names.interfaceShown(hand)).toBe(1);
    let last = 1;
    for (let frame = hand + 1; frame <= bow; frame += 1) {
      const now = names.interfaceShown(frame);
      expect(now).toBeLessThanOrEqual(last);
      expect(last - now).toBeLessThan(0.06);
      last = now;
    }
    expect(names.interfaceShown(bow)).toBe(BARE_WORLD.share);
    expect(names.interfaceShown(timeline.FILM_FRAMES - 1)).toBe(BARE_WORLD.share);
    // `ui=0` is never asked there: a change of `ui` itself costs the app a frame of about a minute (settings: INTERFACE_RETURNS).
    for (let frame = hand; frame < timeline.FILM_FRAMES; frame += 7) expect(names.captureNames(frame).noInterface).toBe(false);
  });

  it('the close shots of one kind are asked from the world\'s own close view, and the two that join the Desktop frame are not', async () => {
    // Shots 8 to 19: cut to cut on one kind, so the app's camera needs no travel between two views.
    expect(names.captureNames(4526).closeView).toBe(true);
    expect(names.captureNames(5142).closeView).toBe(true);
    expect(names.captureNames(timeline.cueFrame('closeups:back') - 1).closeView).toBe(true);
    // The end of the dive and the pull back join the Desktop frame with no cut: they stay on the enlarged frame.
    expect(names.captureNames(timeline.cueFrame('closeups:first')).closeView).toBe(false);
    expect(names.captureNames(4525).closeView).toBe(false);
    expect(names.captureNames(timeline.cueFrame('closeups:back')).closeView).toBe(false);
    // RESTATED Dec 18, 2026 (the film seat, by the lead's word of 2:20 AM, D3470, for the lab; look only, not passed): was the opening, bars 1
    // to 8 (D1900, D1907), asked from the app's own travelling close view (`diag=closeup&closeup=<share>&ui=0`). The
    // product-first order shows the app's screens there, so no frame before the close-ups is asked from a close view
    // and the address of frame 0 carries no capture name at all.
    for (let frame = 0; frame < timeline.cueFrame('desk:dive'); frame += 1) {
      expect(names.captureNames(frame).closeView, `frame ${frame}`).toBe(false);
      expect(names.captureNames(frame).closeShare, `frame ${frame}`).toBeNull();
    }
    expect(names.captureNames(5142).closeShare).toBeNull();
    // Dec 19, 2026 (the lead's word of 8:31 AM MT on Preview 27, "shot 21 crop and tornado top"; look only, not passed): the tornado's shot
    // alone asks the app's close view part of the way back (CLOSE_VIEW_SHARE), on every one of its frames, so its cloud top is in the frame.
    const all = (await import('../src/film/settings')).CLOSE_VIEW_SHARE;
    expect(all).toEqual({ tornado: 0.6 });
    for (let frame = timeline.cueFrame('closeups:first'); frame < timeline.cueFrame('closeups:back'); frame += 1) {
      const kind = timeline.shotAt(frame).kind;
      if (!names.captureNames(frame).closeView) continue;
      expect(names.captureNames(frame).closeShare, `frame ${frame}`).toBe(kind === 'tornado' ? 0.6 : null);
    }
    expect(names.captureNames(5488).closeShare).toBe(0.6);
    expect(names.captureNames(5620).closeShare).toBe(0.6);
    expect(names.withCaptureNames('/week?size=desktop', 0)).toBe('/week?size=desktop');
    expect(names.withCaptureNames('/pressure?size=desktop', timeline.cueFrame('opens:arrive') - 1)).toBe('/pressure?size=desktop');
    expect(names.withCaptureNames('/now?size=ipad', timeline.cueFrame('opens:arrive'))).toBe('/now?size=ipad&opening=2.5');
    // The enlarged frame is named a stand-in where it stands, and nowhere else.
    const named = async (frame: number) => (await import('../src/film/shots')).shotState(frame).layer.standIns;
    expect(await named(4525)).toContain('close view by the Desktop frame enlarged');
    expect(await named(5860)).toContain('close view by the Desktop frame enlarged');
    expect(await named(5142)).not.toContain('close view by the Desktop frame enlarged');
    expect(await named(timeline.cueFrame('closeups:desktop'))).not.toContain('close view by the Desktop frame enlarged');
    expect(names.withCaptureNames('/now?kind=showers&size=desktop', 5142)).toBe('/now?kind=showers&size=desktop&diag=closeup&ui=0');
    expect(names.withCaptureNames('/now?kind=thunderstorm&size=desktop', 4525)).toBe('/now?kind=thunderstorm&size=desktop&ui=0');
  });

  it('the world\'s own close view lies whole on the film frame, larger only by the shot\'s push about the centre', async () => {
    const shots = await import('../src/film/shots');
    const first = shots.shotState(4526).camera.pane!;
    const later = shots.shotState(4662).camera.pane!;
    expect(first.width).toBeCloseTo(1920, 6);
    expect(first.height).toBeCloseTo(1080, 6);
    expect(later.width).toBeGreaterThan(first.width);
    expect(later.width).toBeLessThan(1920 * 1.1);
    expect(later.x + later.width / 2).toBeCloseTo(960, 6);
    expect(later.y + later.height / 2).toBeCloseTo(540, 6);
    // The enlarged Desktop frame where the close view is not asked.
    expect(shots.shotState(4525).camera.pane!.width).toBeGreaterThan(1920 * 1.9);
  });

  it('the names are added to the address in one order, and an address with none is left as it is', async () => {
    const settings = await import('../src/film/settings');
    expect(names.withCaptureNames('/now?size=iphone', timeline.cueFrame('opens:arrive'))).toBe('/now?size=iphone&opening=2.5');
    // The hours are the scripted hand's (HAND_SCRIPT_IN_THE_APP): `ahead=` is left out and the touch alone is named.
    expect(names.captureNames(timeline.cueFrame('hand:turn') - 1).ahead).toBeGreaterThan(settings.HAND_HOURS * 0.96);
    expect(names.withCaptureNames('/now?size=iphone', timeline.cueFrame('hand:turn') - 1)).toBe('/now?size=iphone&touch=ring,drag');
    expect(names.withCaptureNames('/now?size=desktop', timeline.cueFrame('tour:map'))).toBe('/now?size=desktop');
  });
});
