// The film's own layer, drawn as flat boxes under and over the app's frame:
// the street's plate, the dark room, the phone, the home screen and its icon,
// the desk's boxes, the ripple of a touch, the real-data line and the prompt page.
// It is redrawn whole from a frame's state; it keeps nothing between frames.

import { BODIES, DESK_ROOM, HOME_LENS_MM, HOME_MOTION, STAGE, APP_FRAMES, FILM_PAGE, HOME_SCREEN, DESK, PROMPT, REAL_DATA_LINE } from './settings';
import type { PromptState } from './shots/prompt';
import type { Rect, ShotState } from './shots/common';
import { DEVICE_LABELS, layerTexts } from './texts';
import { drawGlass, drawPlate, plateLight } from './street/draw';
import { RIPPLE } from './street/settings';
import { BEAD_GLOW, NOW_TAP } from './settings';
import { touchPlace } from './shots/bodies';
import { drawPhoneSolid } from './phone/draw';
import { glassShine, paneCorner } from './phone/solid';
import { drawAppIcon, drawDarkIcon, drawHomeFoot, drawHomeWallpaper } from './home/draw';

import { deskFront, mirrorCss, mirrorSoft } from './mirror';
import { carriedPoint, roomFlash, wallWash } from './wash';
import { driftCss, echoCss, lineCss } from './stage';

const px = (n: number) => `${Math.round(n * 1000) / 1000}px`;

function box(parent: HTMLElement, rect: Rect, css: string, name: string): HTMLDivElement {
  const element = document.createElement('div');
  element.dataset.film = name;
  element.style.cssText = `position:absolute;left:${px(rect.x)};top:${px(rect.y)};width:${px(rect.width)};height:${px(rect.height)};box-sizing:border-box;${css}`;
  parent.appendChild(element);
  return element;
}

function words(parent: HTMLElement, text: string, css: string): HTMLSpanElement {
  const element = document.createElement('span');
  element.dataset.filmText = '1';
  element.textContent = text;
  element.style.cssText = css;
  parent.appendChild(element);
  return element;
}

const WHOLE: Rect = { x: 0, y: 0, width: FILM_PAGE.width, height: FILM_PAGE.height };
const LABEL = "font:500 22px/1.3 'Inter',system-ui,sans-serif;color:#aeb4bd;letter-spacing:0.02em;";

export interface Layer {
  /** `panes`: the pictures of the panes' own passes for this frame, by pane name, already decoded. */
  /**
   * `stage`: the frosted stage's own parts for this frame: `echo`, the app's picture of the frame taken small (or
   * null), `bars`, the film's motion bars, and `pane`, the pane as it lies on the page.
   */
  /** `icon`: the app's own picture of its first frame on the phone's pane, for the home screen's icon (or null: the icon is drawn). */
  draw(state: ShotState, panes?: Readonly<Record<string, HTMLImageElement>>, stage?: { echo: HTMLCanvasElement | null; bars: number; pane: Rect | null }, icon?: HTMLCanvasElement | null): void;
  drawPrompt(state: PromptState): void;
  /** The words the layer has on the page now, in the order drawn. */
  textsOnPage(): string[];
}

export function createLayer(under: HTMLElement, over: HTMLElement, names: { shortName: string }): Layer {
  const clear = () => {
    under.replaceChildren();
    over.replaceChildren();
  };

  return {
    draw(state, panes = {}, stage, icon = null) {
      clear();
      const { layer } = state;
      const expected = layerTexts(state, names, Object.keys(panes));

      if (layer.street) {
        // The plate (and the bow over it) under everything. The names of its stand-ins are in the frame's state
        // (`layer.street.label`, `layer.street.cue`) and in the record, never on the picture: no words stand on the
        // film but the real-data line and Part 0's (the lead's ruling on round R4's fault 24, Dec 5, 2026).
        drawPlate(under, layer.street);
      }
      if (layer.room) box(under, WHOLE, `background:${DESK.room};`, 'room');
      if (layer.stage) box(under, WHOLE, `background:${STAGE.frost};`, 'frosted-stage');
      // The same frost over the street as the camera goes into the phone's screen, so the stage is there when the pane is the frame.
      if (layer.frost !== null && layer.frost > 0) box(under, WHOLE, `background:${STAGE.frost};opacity:${layer.frost};`, 'frost-over-street');
      // The frost shows the app's colours, soft, and moves as the app moves; where the frost comes over the street,
      // by the frost's own share, so the echo does not jump in with the stage. Over it one slow band of light.
      const frosted = layer.stage ? 1 : (layer.frost ?? 0);
      if (stage && frosted > 0) {
        if (stage.echo) {
          stage.echo.dataset.film = 'stage-echo';
          stage.echo.style.cssText = echoCss(frosted);
          under.appendChild(stage.echo);
        }
        box(under, WHOLE, `${driftCss(stage.bars)}opacity:${frosted};`, 'stage-drift');
      }
      if (layer.glow !== null) {
        // The violet glow behind the monitor: a stand-in, a soft round light whose strength is the state's.
        // It lies low and wide on the line where the desk begins, with a bluer heart (the approved desk scene).
        const { colour, strength, centre, radius, core } = DESK_ROOM.glow;
        // Carried by the camera with the desk: its heart keeps its place on the desk's far edge through the push.
        const k = layer.desk ? layer.desk.scale : 1;
        const at = (point: { x: number; y: number }) => (layer.surface ? carriedPoint(point, layer.surface, k) : point);
        const round = (one: { colour: string; strength: number; centre: { x: number; y: number }; radius: { x: number; y: number } }) =>
          `radial-gradient(ellipse ${px(one.radius.x * k)} ${px(one.radius.y * k)} at ${px(at(one.centre).x)} ${px(at(one.centre).y)},rgba(${one.colour},${(one.strength * layer.glow!).toFixed(4)}) 0%,rgba(${one.colour},${(one.strength * layer.glow! * 0.45).toFixed(4)}) 45%,rgba(${one.colour},0) 100%)`;
        box(under, WHOLE, `background:${round(core)},${round({ colour, strength, centre, radius })};`, 'violet-glow');
        if (layer.surface) {
          // The strip of cool light low on the wall, over the round glow and under the desk's top.
          const wash = wallWash(layer.surface, k, layer.glow);
          box(under, wash.rect, wash.css, 'wall-wash');
        }
      }
      if (layer.surface) {
        // The desk's top takes the glow: a band of its light from the far edge toward the camera, and the edge a line of it.
        const { colour, strength, reach, spread, edge } = DESK_ROOM.top;
        const k = layer.desk ? layer.desk.scale : 1;
        const lit = strength * (layer.glow ?? 0);
        box(
          under,
          layer.surface,
          // The light is widest under the glow's heart and gone toward the desk's two ends; the far edge is a line of it, fading the same way.
          `background:radial-gradient(ellipse ${px(spread * k)} ${px(reach * k)} at ${px((DESK_ROOM.glow.core.centre.x - DESK_ROOM.surface.x) * k)} 0px,rgba(${colour},${lit.toFixed(4)}) 0%,rgba(${colour},${(lit * 0.5).toFixed(4)}) 40%,rgba(${colour},0) 100%),${DESK_ROOM.surfaceColour};border-top:${px(Math.max(1, 1.5 * k))} solid;border-image:linear-gradient(to right,rgba(${colour},0) ${px((DESK_ROOM.glow.core.centre.x - DESK_ROOM.surface.x - spread) * k)},rgba(${colour},${(edge * (layer.glow ?? 0)).toFixed(4)}) ${px((DESK_ROOM.glow.core.centre.x - DESK_ROOM.surface.x) * k)},rgba(${colour},0) ${px((DESK_ROOM.glow.core.centre.x - DESK_ROOM.surface.x + spread) * k)}) 1;`,
          'desk-surface',
        );
      }
      // The page y on which the desk's top ends toward the camera (`DESK_ROOM.front`); no mirror picture is seen below it.
      const deskEnd = layer.surface ? layer.surface.y + DESK_ROOM.front.depth * (layer.desk ? layer.desk.scale : 1) : undefined;
      if (layer.desk) {
        // The desk's own objects, all stand-ins: the room lit by lightning, the monitor's stand, each screen's light on the desk.
        const { pools, stand } = DESK_ROOM;
        // Lightning lights the room about the devices and leaves its corners dark (`roomFlash`).
        if (layer.desk.flash > 0) box(under, WHOLE, roomFlash(layer.surface, layer.desk.scale, layer.desk.flash), 'room-flash');
        // Each screen's light lies on the desk, under the stand and the feet (it was drawn over them, and the stand's
        // lower third went pale, most in the strike: SEEN Dec 12, 2026, frame 3840).
        for (const one of layer.desk.pools) {
          const strength = Math.min(1, pools.strength * (1 + 2 * layer.desk.flash));
          box(under, one.rect, `background:radial-gradient(ellipse at 50% 50%,rgba(${one.colour},${strength.toFixed(4)}) 0%,rgba(${one.colour},0) 70%);`, 'desk-light');
        }
        // The stand: a broad slab with its two sides turned from the light, on a plate whose upper edge is lit.
        const k = layer.desk.scale;
        // Each thing on the desk is seen again in its top, below the line on which it stands (`mirrorCss`).
        const standLine = layer.desk.stand[1].y + layer.desk.stand[1].height;
        layer.desk.stand.forEach((part, i) =>
          box(
            under,
            part,
            i === 0
              ? `background:linear-gradient(to right,${stand.side} 0%,${stand.colour} 22%,${stand.colour} 78%,${stand.side} 100%);${mirrorCss(part, standLine, k, deskEnd)}`
              : `${mirrorCss(part, standLine, k, deskEnd)}background:linear-gradient(to bottom,${stand.top} 0%,${stand.colour} 30%,${stand.side} 100%);border-radius:${px(3 * k)};box-shadow:0 ${px(6 * k)} ${px(14 * k)} ${DESK_ROOM.bodies.shadow};`,
            'monitor-stand',
          ),
        );
        for (const part of layer.desk.feet) box(under, part, `${mirrorCss(part, part.y + part.height, k, deskEnd)}background:linear-gradient(to bottom,${stand.top} 0%,${stand.colour} 35%,${stand.side} 100%);border-radius:${px(3 * k)};box-shadow:0 ${px(5 * k)} ${px(12 * k)} ${DESK_ROOM.bodies.shadow};`, 'device-foot');
      }
      if (layer.surface) {
        // The desk ends toward the camera: below its front edge the room is dark. Over the stand, the feet and the
        // screens' light on the desk; under the devices, which may stand before it.
        const front = deskFront(layer.surface, layer.desk ? layer.desk.scale : 1);
        if (front) box(under, front.rect, front.css, 'desk-front');
      }
      if (layer.desk && state.camera.pane) {
        // The devices' bodies, behind their panes: a dark body with a thin line of the room's light on its edge. The
        // monitor's pane is the app's own frame, laid over its body by the page; the other two panes are the boxes below.
        const { bodies } = DESK_ROOM;
        const k = layer.desk.scale;
        for (const [name, pane] of [['monitor', state.camera.pane], ...layer.devices.map((device) => [device.name, device.rect] as const)] as const) {
          const { bezel, corner } = bodies[name];
          const rect = { x: pane.x - bezel * k, y: pane.y - bezel * k, width: pane.width + 2 * bezel * k, height: pane.height + 2 * bezel * k };
          const foot = name === 'monitor' ? null : layer.desk.feet[layer.devices.findIndex((device) => device.name === name)];
          box(under, rect, `${foot ? mirrorCss(rect, foot.y + foot.height, k, deskEnd) : ''}background:${bodies.colour};border-radius:${px(corner * k)};box-shadow:inset 0 0 0 ${px(Math.max(1, 1.2 * k))} ${bodies.edge},0 ${px(10 * k)} ${px(30 * k)} ${bodies.shadow};`, `body-${name}`);
        }
      }
      for (const device of layer.devices) {
        const corner = layer.desk ? DESK_ROOM.bodies[device.name].pane * layer.desk.scale : 10;
        const foot = layer.desk?.feet[layer.devices.indexOf(device)];
        const element = box(under, device.rect, `${foot ? mirrorCss(device.rect, foot.y + foot.height, layer.desk!.scale, deskEnd) : ''}background:#05070a;border:2px solid #05070a;border-radius:${px(corner)};display:flex;align-items:center;justify-content:center;overflow:hidden;`, `device-${device.name}`);
        const picture = panes[device.name];
        if (picture) {
          // The pane's own pass, laid by frame number: the app's frame at the pane's size, fitted to the box.
          picture.dataset.film = `pane-${device.name}`;
          picture.style.cssText = 'position:absolute;left:0;top:0;width:100%;height:100%;';
          element.appendChild(picture);
        } else {
          words(element, DEVICE_LABELS[device.name], LABEL.replace('22px', `${Math.max(8, Math.min(22, device.rect.width / 14))}px`));
        }
      }
      if (layer.desk && layer.surface) {
        // The desk's top is polished, not a mirror: what it shows of the devices is softened below the lowest foot.
        const soft = mirrorSoft(layer.surface, [...layer.desk.feet, layer.desk.stand[1]], layer.desk.scale, deskEnd);
        if (soft) box(under, soft.rect, soft.css, 'desk-mirror-soft');
      }
      if (layer.bodies) {
        // The film's own bodies, stand-in boxes with no words: the walker, then the hand behind the phone.
        const { walker, hand } = BODIES;
        layer.bodies.walker.forEach((rect, i) => box(under, rect, `background:${walker.colour};border:2px solid ${walker.edge};border-radius:${i === 0 ? px(rect.width * 0.18) : '50%'};opacity:${layer.bodies!.opacity};`, i === 0 ? 'walker-body' : 'walker-head'));
        for (const rect of layer.bodies.hand) box(under, rect, `background:${hand.colour};border:2px solid ${hand.edge};border-radius:${px(Math.min(rect.width, rect.height) * 0.2)};opacity:${layer.bodies.opacity};`, 'hand');
      }
      if (layer.phone) {
        // The phone is a solid (Q2, round R4): a body with a band, front glass and buttons, drawn by the film's own
        // small scene through the shot's lens. The box under it marks the body's place for the record and draws nothing.
        box(under, layer.phone.body, '', 'phone');
        drawPhoneSolid(under, layer.phone.pane, state.camera.lensMm ?? HOME_LENS_MM, layer.street ? plateLight(layer.street, layer.phone.pane.x + layer.phone.pane.width / 2) : null);
        if (layer.phone.screen !== 'app') {
          const awake = layer.phone.screen === 'home';
          const screen = box(over, layer.phone.pane, `background:${awake ? HOME_SCREEN.wallpaper : HOME_SCREEN.asleep};overflow:hidden;opacity:1;border-radius:${px(paneCorner(layer.phone.pane))};`, 'home-screen');
          if (awake) {
            const k = layer.phone.pane.height / APP_FRAMES.iphone.height;
            // The home screen's first form (src/film/home/draw.ts): a wallpaper, the status marks, dark glass icons with glyphs.
            drawHomeWallpaper(screen, layer.phone.pane, k, layer.phone.wake);
            // As the app's icon swells the other icons slide away from it and fade; before that a slow sheen crosses them, one a bar.
            const grow = layer.icon ? layer.icon.swell : 0;
            const step = { x: HOME_SCREEN.iconSize + HOME_SCREEN.gapX, y: HOME_SCREEN.iconSize + HOME_SCREEN.gapY };
            const fade = Math.max(0, 1 - grow / HOME_MOTION.gone);
            let dark = 0;
            for (let row = 0; row < HOME_SCREEN.rows; row += 1) {
              for (let column = 0; column < HOME_SCREEN.columns; column += 1) {
                if (row === HOME_SCREEN.appIcon.row && column === HOME_SCREEN.appIcon.column) continue;
                const away = { x: (column - HOME_SCREEN.appIcon.column) * step.x, y: (row - HOME_SCREEN.appIcon.row) * step.y };
                const far = Math.hypot(away.x, away.y);
                const slide = (grow * HOME_MOTION.slide * APP_FRAMES.iphone.width) / far;
                const rect = {
                  x: (HOME_SCREEN.left + column * step.x + away.x * slide) * k,
                  y: (HOME_SCREEN.top + row * step.y + away.y * slide) * k,
                  width: HOME_SCREEN.iconSize * k,
                  height: HOME_SCREEN.iconSize * k,
                };
                drawDarkIcon(screen, rect, dark, layer.phone.wake * fade, layer.sheen && layer.sheen.icon === dark ? layer.sheen.share : null);
                dark += 1;
              }
            }
            drawHomeFoot(screen, layer.phone.pane, k, layer.phone.wake * fade, grow);
          }
        }
      }
      if (layer.icon) {
        const { glint, swell, press } = layer.icon;
        // The press: the icon is smaller about its own centre for a quarter beat from the tap.
        const rect = { x: layer.icon.rect.x + (layer.icon.rect.width * (1 - press)) / 2, y: layer.icon.rect.y + (layer.icon.rect.height * (1 - press)) / 2, width: layer.icon.rect.width * press, height: layer.icon.rect.height * press };
        // Where the app's own cloud stands on its first frame: the icon's cloud goes there as the icon swells.
        const { appCloud } = HOME_SCREEN;
        const cloud = layer.phone
          ? { x: layer.phone.pane.x + (appCloud.x - appCloud.width / 2) * layer.phone.pane.width, y: layer.phone.pane.y + (appCloud.y - appCloud.height / 2) * layer.phone.pane.height, width: appCloud.width * layer.phone.pane.width, height: appCloud.height * layer.phone.pane.height }
          : null;
        drawAppIcon(over, rect, { blue: HOME_SCREEN.appBlue, glint, swell, opacity: (layer.phone ? layer.phone.wake : 1) * (layer.icon.cover ?? 1), frame: state.frame, corner: layer.phone ? paneCorner(layer.phone.pane) : 0, cloud, cloudBreath: layer.icon.cloudBreath ?? 0, picture: icon && layer.phone ? { canvas: icon, pane: layer.phone.pane } : null });
        if (swell < 1) {
          const label = box(over, { x: rect.x - rect.width, y: rect.y + rect.height + 4, width: rect.width * 3, height: 24 }, `display:flex;justify-content:center;opacity:${1 - swell};`, 'icon-label');
          words(label, names.shortName, "font:500 13px/1.3 'Inter',system-ui,sans-serif;color:#ffffff;");
        }
      }
      if (layer.street && layer.phone) drawGlass(over, layer.street, layer.phone.pane, paneCorner(layer.phone.pane), plateLight(layer.street, layer.phone.pane.x + layer.phone.pane.width / 2));
      if (layer.phone) {
        // The shine on the phone's glass: a streak, the sky's light from the top edge and a lit rim, over the pane and whatever lies on it.
        const pane = layer.phone.pane;
        const shine = glassShine(pane, layer.street ? plateLight(layer.street, pane.x + pane.width / 2) : null);
        const c = `${shine.colour.r},${shine.colour.g},${shine.colour.b}`;
        const { at, half, strength, angleDeg } = shine.streak;
        box(
          over,
          pane,
          `border-radius:${px(paneCorner(pane))};pointer-events:none;` +
            `background:linear-gradient(${angleDeg}deg,rgba(${c},0) ${((at - half) * 100).toFixed(2)}%,rgba(${c},${strength}) ${(at * 100).toFixed(2)}%,rgba(${c},${(strength * 0.35).toFixed(4)}) ${((at + half * 0.55) * 100).toFixed(2)}%,rgba(${c},0) ${((at + half) * 100).toFixed(2)}%),` +
            `linear-gradient(to bottom,rgba(${c},${shine.sky.strength}) 0%,rgba(${c},0) ${(shine.sky.reach * 100).toFixed(1)}%);` +
            `box-shadow:inset 0 0 0 ${px(shine.rim.px)} rgba(${c},${shine.rim.strength});`,
          'phone-shine',
        );
      }
      // The line of light that runs round the pane's edge on the stage, over the pane.
      if (layer.stage && stage && stage.pane && (layer.stage.line ?? 1) > 0) box(over, stage.pane, lineCss(layer.stage.corner, stage.bars, layer.stage.line ?? 1), 'stage-line');
      if (layer.touch && layer.phone) {
        // A touch with no hand: a ripple of light on the glass, on the icon for the press, on the lower pane for the ring.
        const pane = layer.phone.pane;
        const at = touchPlace(pane, layer.icon ? layer.icon.rect : null, layer.touch.share);
        const size = 2 * pane.width * (RIPPLE.radius[0] + (RIPPLE.radius[1] - RIPPLE.radius[0]) * layer.touch.share);
        const strength = RIPPLE.strength * (1 - layer.touch.share);
        box(over, { x: at.x - size / 2, y: at.y - size / 2, width: size, height: size }, `border-radius:50%;border:3px solid rgba(255,255,255,${strength});box-shadow:0 0 18px rgba(255,255,255,${strength * 0.6}),inset 0 0 18px rgba(255,255,255,${strength * 0.4});`, 'touch');
      } else if (layer.touch && layer.touch.kind === 'drag' && stage && stage.pane) {
        // LAB (D1816, 4): no finger, no cursor. While the ring's point of light is carried its own glow is brighter
        // and a little larger: one soft round light on the point (the film page moves it onto the app's own mark).
        const pane = stage.pane;
        const carried = layer.touch.share;
        const lit = Math.min(BEAD_GLOW.taken + ((1 - BEAD_GLOW.taken) * carried) / BEAD_GLOW.edge, (1 - carried) / BEAD_GLOW.edge, 1);
        const ease = lit * lit * (3 - 2 * lit);
        const size = 2 * pane.width * (BEAD_GLOW.radius[0] + (BEAD_GLOW.radius[1] - BEAD_GLOW.radius[0]) * ease);
        const strength = BEAD_GLOW.strength * ease;
        const at = touchPlace(pane, null, carried);
        const c = BEAD_GLOW.colour;
        // A soft ring, hollow at its heart: no light is laid on the point's own core nor on an icon it passes (D1851, 5).
        const hollow = BEAD_GLOW.hollow * 100;
        const peak = hollow + (100 - hollow) * 0.3;
        box(over, { x: at.x - size / 2, y: at.y - size / 2, width: size, height: size }, `border-radius:50%;pointer-events:none;mix-blend-mode:screen;background:radial-gradient(circle closest-side,rgba(${c},0) 0%,rgba(${c},0) ${hollow.toFixed(2)}%,rgba(${c},${strength.toFixed(4)}) ${peak.toFixed(2)}%,rgba(${c},${(strength * 0.3).toFixed(4)}) ${(peak + (100 - peak) * 0.5).toFixed(2)}%,rgba(${c},0) 100%);`, 'touch');
      } else if (layer.touch && layer.touch.kind === 'gather' && stage && stage.pane) {
        // The beat before the tap: a ring of the tap's own light closes on the word NOW, from nothing to
        // NOW_TAP.gather.strength (the film page moves it onto the app's own mark of the word).
        const pane = stage.pane;
        const near = layer.touch.share;
        const [far, close] = NOW_TAP.gather.radius;
        const size = 2 * pane.width * (far + (close - far) * (1 - (1 - near) ** 2));
        const strength = NOW_TAP.gather.strength * near ** 1.5;
        const at = touchPlace(pane, null, 0);
        const c = NOW_TAP.colour;
        const hollow = NOW_TAP.hollow * 100;
        const peak = hollow + (100 - hollow) * 0.45;
        box(over, { x: at.x - size / 2, y: at.y - size / 2, width: size, height: size }, `border-radius:50%;pointer-events:none;mix-blend-mode:screen;background:radial-gradient(circle closest-side,rgba(${c},0) 0%,rgba(${c},0) ${hollow.toFixed(2)}%,rgba(${c},${strength.toFixed(4)}) ${peak.toFixed(2)}%,rgba(${c},0) 100%);`, 'touch');
      } else if (layer.touch && layer.touch.kind === 'tap' && stage && stage.pane) {
        // LAB (D1851, 5): the tap on NOW with no finger and no cursor: one soft ring of light opens round the word
        // from the tap and is gone in NOW_TAP.lasts of the tap's run (the film page moves it onto the app's own mark).
        const pane = stage.pane;
        const run = Math.min(1, layer.touch.share / NOW_TAP.lasts);
        if (run < 1) {
          const out = 1 - (1 - run) ** 2;
          const size = 2 * pane.width * (NOW_TAP.radius[0] + (NOW_TAP.radius[1] - NOW_TAP.radius[0]) * out);
          const strength = NOW_TAP.strength * (1 - run) ** 1.5;
          const at = touchPlace(pane, null, 0);
          const c = NOW_TAP.colour;
          const hollow = NOW_TAP.hollow * 100;
          const peak = hollow + (100 - hollow) * 0.45;
          box(over, { x: at.x - size / 2, y: at.y - size / 2, width: size, height: size }, `border-radius:50%;pointer-events:none;mix-blend-mode:screen;background:radial-gradient(circle closest-side,rgba(${c},0) 0%,rgba(${c},0) ${hollow.toFixed(2)}%,rgba(${c},${strength.toFixed(4)}) ${peak.toFixed(2)}%,rgba(${c},0) 100%);`, 'touch');
        }
      }
      if (layer.bodies && layer.bodies.thumb) {
        // The thumb, a point over the glass: at rest on the lower right, carried to each touch by the frame's state.
        const { x, y, radius } = layer.bodies.thumb;
        const { thumb } = BODIES.hand;
        box(over, { x: x - radius, y: y - radius, width: 2 * radius, height: 2 * radius }, `border-radius:50%;background:${thumb.colour};border:2px solid ${thumb.edge};opacity:${0.85 * layer.bodies.opacity};`, 'thumb');
      }
      if (layer.line) {
        const height = REAL_DATA_LINE.sizePx * 1.25;
        const line = box(
          over,
          { x: 0, y: REAL_DATA_LINE.centre.y * FILM_PAGE.height - height / 2, width: FILM_PAGE.width, height },
          `display:flex;align-items:center;justify-content:center;opacity:${layer.line.opacity};transform:translateX(${px((REAL_DATA_LINE.centre.x - 0.5) * FILM_PAGE.width)});`,
          'real-data-line',
        );
        words(line, layer.line.text, `font:${REAL_DATA_LINE.weight} ${REAL_DATA_LINE.sizePx}px/1.25 ${REAL_DATA_LINE.family};color:${REAL_DATA_LINE.colour};white-space:nowrap;`);
      }

      const drawn = this.textsOnPage().sort();
      const named = [...expected].sort();
      if (drawn.length !== named.length || drawn.some((text, i) => text !== named[i])) {
        throw new Error(`The film's layer drew words its state does not name on frame ${state.frame}: ${JSON.stringify(drawn)} against ${JSON.stringify(expected)}.`);
      }
    },

    drawPrompt(state) {
      clear();
      // The named fallback of kit/03-METHOD.md, The prompt opening: a plain dark prompt and build-step page.
      const page = box(over, WHOLE, `background:${PROMPT.background};`, 'prompt');
      const { field: f, stepPx } = PROMPT;
      const field = box(
        page,
        { x: f.x, y: state.sent ? 130 : 455, width: f.width, height: f.height },
        `border:2px solid ${state.sent ? 'transparent' : '#2d2f33'};border-radius:${f.height / 2}px;background:${state.sent ? 'transparent' : '#17181a'};display:flex;align-items:center;padding:0 56px;`,
        'prompt-field',
      );
      const typed = words(field, state.typed, `font:400 ${f.typePx}px/1.3 ${PROMPT.family};color:${PROMPT.ink};white-space:pre;`);
      typed.dataset.film = 'prompt-typed';
      if (state.caret) box(field, { x: 0, y: 0, width: 4, height: f.typePx * 1.2 }, `position:static;margin-left:4px;background:${PROMPT.ink};`, 'prompt-caret');
      if (!state.sent) {
        // The send button at the field's right end: a round mark with an arrow drawn as a shape, lit while it is pressed.
        const size = f.height - 56;
        const button = box(field, { x: f.width - size - 28, y: (f.height - size) / 2 - 2, width: size, height: size }, `border-radius:50%;background:${state.pressed ? PROMPT.ink : '#2d2f33'};transform:scale(${state.pressed ? 0.9 : 1});`, 'prompt-send');
        box(button, { x: size * 0.3, y: size * 0.26, width: size * 0.4, height: size * 0.44 }, `background:${state.pressed ? PROMPT.background : PROMPT.quiet};clip-path:polygon(50% 0,100% 55%,62% 55%,62% 100%,38% 100%,38% 55%,0 55%);`, 'prompt-send-arrow');
      }
      state.steps.forEach((step, i) => {
        const row = box(page, { x: f.x + 56, y: 350 + i * 110, width: f.width - 112, height: 80 }, 'display:flex;align-items:center;gap:30px;', 'prompt-step');
        box(row, { x: 0, y: 0, width: 30, height: 30 }, `position:static;border-radius:50%;border:3px solid ${PROMPT.quiet};background:${i < state.stepsDone ? PROMPT.quiet : 'transparent'};`, 'prompt-step-mark');
        words(row, step, `font:400 ${stepPx}px/1.3 ${PROMPT.family};color:${i < state.stepsDone ? PROMPT.quiet : PROMPT.ink};`);
      });
    },

    textsOnPage() {
      return [...under.querySelectorAll<HTMLElement>('[data-film-text]'), ...over.querySelectorAll<HTMLElement>('[data-film-text]')].map((element) => element.textContent ?? '');
    },
  };
}
