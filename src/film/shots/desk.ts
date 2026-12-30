// Part 7, `desk`: frames 3291 to 4388. The dark room and three devices; the
// sky on them changes kind twice; then the dive into the monitor. Stand-in:
// the monitor carries the app, the iPad and the phone are flat boxes.

import { cueFrame, shotAt } from '../timeline';
import { CAMERA, DESK_ROOM, CLOSEUP, DESK, DIVE_FILLS_AT_CUE, FILM_PAGE } from '../settings';
import { BAR_FRAMES, APP_STAND_IN, CENTRE, addressOf, emptyLayer, landing, lerp, placed, share, sizeOf, state, type Rect, type ShotState } from './common';

/**
 * The kind on the three screens: the northern lights, then the thunderstorm. FILM SHOWCASE R37 (Dec 30, 2026, Brandon's
 * notes relayed by /root at 11:21 AM MT): the desk cuts in on the northern lights already at rest, the moon in place and
 * still from the first frame, and cuts (`desk:gather` is a cut) to the thunderstorm: no change of kind on any screen.
 * (Was: a clear night from `desk:dark`, the change of kind into the lights over `desk:lights`, where the moon blinked
 * out and back, and the change into the storm over `desk:gather`.)
 */
export function deskKind(frame: number): string {
  return frame < cueFrame('desk:gather') ? 'northern_lights' : 'thunderstorm';
}

/** How far the desk's slow push has come: 2% a bar (a starting number) from `desk:dark`, and no further than `desk:dive`. */
export function deskPush(frame: number): number {
  const bars = (Math.min(frame, cueFrame('desk:dive')) - cueFrame('desk:dark')) / BAR_FRAMES;
  return 1 + CAMERA.desk.pushPerBar * Math.max(0, bars);
}

/** The monitor through the slow push: the desk grows about the frame's centre, where the camera looks. */
function pushedMonitor(frame: number): Rect {
  const k = deskPush(frame);
  return { x: CENTRE.x + (DESK.monitor.x - CENTRE.x) * k, y: CENTRE.y + (DESK.monitor.y - CENTRE.y) * k, width: DESK.monitor.width * k, height: DESK.monitor.height * k };
}

/** The power of the dive's ease in: the share of its way to the frame it fills is the share of its time to this power. */
const DIVE_EASE = 1.6;

/** The monitor's pane through the push and the dive: slowly, then faster; it fills the frame on `desk:glow3` and ends at the close-up's size. */
export function divePane(frame: number): { pane: Rect; share: number } {
  const from = cueFrame('desk:dive');
  const fills = cueFrame(DIVE_FILLS_AT_CUE);
  const to = cueFrame('closeups:first');
  if (frame <= from) return { pane: pushedMonitor(frame), share: 0 };
  const start = pushedMonitor(from);
  const startScale = start.width / FILM_PAGE.width;
  const startCentre = { x: start.x + start.width / 2, y: start.y + start.height / 2 };
  // The size runs in its logarithm, eased in at its start. From the frame it fills (LAB, the lead's word of Dec 18,
  // 2026, 10:32 AM MT; look only) the dive LANDS: it goes on at the speed and the gathering it has there, and comes
  // down to the close view's own push by `closeups:first`, so the first frame of the close view is one more step of
  // the same move. MEASURED before, on a4ba04d6: the pane's width grew 25.9 film px into frame 4389 and 1.2 out of it.
  const first = Math.pow(share(frame, from, fills), DIVE_EASE);
  const reach = -Math.log(startScale);
  const over = (to - fills) / (fills - from);
  const second = landing(share(frame, fills, to), Math.log(CLOSEUP.scale), DIVE_EASE * reach * over, DIVE_EASE * (DIVE_EASE - 1) * reach * over ** 2, (CAMERA.closeup.pushPerBar / BAR_FRAMES) * (to - fills)) / Math.log(CLOSEUP.scale);
  const scale = frame < fills ? Math.exp(lerp(Math.log(startScale), 0, first)) : Math.exp(lerp(0, Math.log(CLOSEUP.scale), second));
  const hold = { x: 0.5, y: frame < fills ? 0.5 : lerp(0.5, CLOSEUP.centre.y, second) };
  const at = frame < fills ? { x: lerp(startCentre.x, CENTRE.x, first), y: lerp(startCentre.y, CENTRE.y, first) } : CENTRE;
  return { pane: placed(FILM_PAGE.width * scale, FILM_PAGE.height * scale, hold, at), share: share(frame, from, to) };
}

/** The violet glow behind the monitor: once every 2 bars, highest on the bar line. */
export function deskGlow(frame: number): number {
  const turns = (frame - cueFrame('desk:dark')) / (BAR_FRAMES * DESK_ROOM.glow.everyBars);
  return 1 + DESK_ROOM.glow.swing * Math.cos(2 * Math.PI * turns);
}

/** The room lit by lightning: 1 on the frame of `desk:strike`, less on each glow, each gone in half a beat. */
export function deskFlash(frame: number): number {
  const { strikeCue, glowCues, strike, glow, beats } = DESK_ROOM.flash;
  const life = beats * (BAR_FRAMES / 4);
  let flash = 0;
  for (const [id, strength] of [[strikeCue, strike], ...glowCues.map((cue) => [cue, glow] as const)] as const) {
    const since = frame - cueFrame(id);
    if (since >= 0 && since < life) flash = Math.max(flash, strength * (1 - since / life) ** 2);
  }
  return flash;
}

/** The colour of the screens' light on the desk: the kind's own. FILM SHOWCASE R37: it changes with the cut on `desk:gather`, not over a bar. */
export function deskLight(frame: number): string {
  const { colours } = DESK_ROOM.pools;
  const rgb: readonly number[] = deskKind(frame) === 'thunderstorm' ? colours.thunderstorm : colours.northern_lights;
  return rgb.join(',');
}

/** A screen's pool of light on the desk: under the screen, on the line where the desk begins. */
function pool(screen: Rect, surfaceY: number): Rect {
  const width = screen.width * DESK_ROOM.pools.reach;
  const height = width * DESK_ROOM.pools.depth;
  return { x: screen.x + screen.width / 2 - width / 2, y: Math.max(surfaceY, screen.y + screen.height) - height / 2, width, height };
}

/** A box of the desk carried by the same move as the monitor's pane. */
function carried(box: Rect, pane: Rect): Rect {
  const k = pane.width / DESK.monitor.width;
  return { x: pane.x + (box.x - DESK.monitor.x) * k, y: pane.y + (box.y - DESK.monitor.y) * k, width: box.width * k, height: box.height * k };
}

/** The foot under a device's body, in the film px of the desk at rest: under the body's middle, its top just inside the body. */
function footOf(pane: Rect, body: { bezel: number; foot: { width: number; height: number } }): Rect {
  const width = (pane.width + 2 * body.bezel) * body.foot.width;
  return { x: pane.x + pane.width / 2 - width / 2, y: pane.y + pane.height + body.bezel - 3, width, height: body.foot.height };
}

export function shotState(frame: number): ShotState {
  const { pane, share: dive } = divePane(frame);
  const layer = emptyLayer();
  layer.room = true;
  layer.devices = [
    { name: 'ipad', rect: carried(DESK.ipad, pane), address: addressOf('now', { kind: deskKind(frame), size: 'ipad' }), size: sizeOf('ipad') },
    { name: 'iphone', rect: carried(DESK.iphone, pane), address: addressOf('now', { kind: deskKind(frame), size: 'iphone' }), size: sizeOf('iphone') },
  ];
  layer.glow = deskGlow(frame);
  layer.surface = carried(DESK_ROOM.surface, pane);
  const colour = deskLight(frame);
  layer.desk = {
    stand: [carried(DESK_ROOM.stand.neck, pane), carried(DESK_ROOM.stand.foot, pane)],
    feet: (['ipad', 'iphone'] as const).map((name) => carried(footOf(DESK[name], DESK_ROOM.bodies[name]), pane)),
    scale: pane.width / DESK.monitor.width,
    pools: [pane, ...layer.devices.map((device) => device.rect)].map((screen) => ({ rect: pool(screen, layer.surface!.y), colour })),
    flash: deskFlash(frame),
  };
  layer.standIns = ['desk boxes', 'desk surface', 'monitor stand', 'light on the desk', 'violet glow', APP_STAND_IN];
  const diving = frame >= cueFrame('desk:dive');
  return state(frame, 'desk', shotAt(frame).shot, {
    address: addressOf('now', { kind: deskKind(frame), size: 'desktop' }),
    appFrame: sizeOf('desktop'),
    camera: { move: diving ? 'dive' : 'push', lensMm: diving ? lerp(CAMERA.desk.lensMm, CAMERA.closeup.lensMm, dive) : CAMERA.desk.lensMm, distanceM: diving ? lerp(CAMERA.desk.distanceM / deskPush(frame), CAMERA.closeup.distanceM, dive) : CAMERA.desk.distanceM / deskPush(frame), share: diving ? dive : share(frame, cueFrame('desk:dark'), cueFrame('desk:dive')), pane },
    layer,
  });
}
