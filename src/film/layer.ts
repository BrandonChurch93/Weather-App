// The film's own layer, drawn as flat boxes under and over the app's frame:
// the street card, the dark room, the phone, the home screen and its icon,
// the desk's boxes, the thumb, the real-data line and the prompt page.
// It is redrawn whole from a frame's state; it keeps nothing between frames.

import { APP_FRAMES, FILM_PAGE, HOME_SCREEN, DESK, PROMPT, REAL_DATA_LINE } from './settings';
import type { PromptState } from './shots/prompt';
import type { Rect, ShotState } from './shots/common';
import { DEVICE_LABELS, layerTexts } from './texts';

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
  draw(state: ShotState): void;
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
    draw(state) {
      clear();
      const { layer } = state;
      const expected = layerTexts(state, names);

      if (layer.street) {
        // A flat card: a low gold sky over wet ground, darker as the rain comes on. Named on the card as a stand-in.
        const rain = layer.street.cue === 'street:open' ? 0 : layer.street.cue === 'street:drops' ? 0.25 : 0.5;
        const card = box(under, WHOLE, `background:linear-gradient(#${rain > 0.3 ? '6d6a63' : rain > 0 ? '8f8468' : 'b89a5a'} 0%,#3b3a3c 58%,#1c1d21 100%);${layer.street.soft ? 'filter:blur(14px) brightness(0.8);' : ''}`, 'street');
        if (!layer.street.soft) {
          const note = box(card, { x: 80, y: 70, width: 900, height: 80 }, 'display:flex;flex-direction:column;gap:4px;', 'street-note');
          words(note, layer.street.label, LABEL.replace('22px', '34px').replace('#aeb4bd', '#f1ead8'));
          words(note, layer.street.cue, LABEL.replace('#aeb4bd', '#f1ead8'));
        } else {
          // The words still stand on the frame, small, so no stand-in passes unnamed.
          const note = box(over, { x: 40, y: 1010, width: 900, height: 40 }, 'display:flex;gap:16px;align-items:center;', 'street-note');
          words(note, layer.street.label, LABEL);
          words(note, layer.street.cue, LABEL);
        }
      }
      if (layer.room) box(under, WHOLE, `background:${DESK.room};`, 'room');
      for (const device of layer.devices) {
        const element = box(under, device.rect, 'background:#12151b;border:2px solid #2b303a;border-radius:10px;display:flex;align-items:center;justify-content:center;overflow:hidden;', `device-${device.name}`);
        words(element, DEVICE_LABELS[device.name], LABEL.replace('22px', `${Math.max(8, Math.min(22, device.rect.width / 14))}px`));
      }
      if (layer.phone) {
        const radius = px(layer.phone.body.width * 0.12);
        box(under, layer.phone.body, `background:#0a0a0c;border-radius:${radius};box-shadow:0 0 0 2px #2a2c31;`, 'phone');
        if (layer.phone.screen !== 'app') {
          const awake = layer.phone.screen === 'home';
          const screen = box(over, layer.phone.pane, `background:${awake ? HOME_SCREEN.wallpaper : HOME_SCREEN.asleep};overflow:hidden;opacity:1;`, 'home-screen');
          if (awake) {
            const k = layer.phone.pane.height / APP_FRAMES.iphone.height;
            for (let row = 0; row < HOME_SCREEN.rows; row += 1) {
              for (let column = 0; column < HOME_SCREEN.columns; column += 1) {
                if (row === HOME_SCREEN.appIcon.row && column === HOME_SCREEN.appIcon.column) continue;
                const rect = {
                  x: (HOME_SCREEN.left + column * (HOME_SCREEN.iconSize + HOME_SCREEN.gapX)) * k,
                  y: (HOME_SCREEN.top + row * (HOME_SCREEN.iconSize + HOME_SCREEN.gapY)) * k,
                  width: HOME_SCREEN.iconSize * k,
                  height: HOME_SCREEN.iconSize * k,
                };
                box(screen, rect, `background:${HOME_SCREEN.darkIcon};border-radius:${px(rect.width * 0.22)};opacity:${layer.phone.wake};`, 'icon-dark');
              }
            }
          }
        }
      }
      if (layer.icon) {
        const { rect, glint, swell } = layer.icon;
        const shine = glint > 0 ? `linear-gradient(115deg,transparent ${glint * 100 - 18}%,rgba(255,255,255,0.75) ${glint * 100}%,transparent ${glint * 100 + 18}%),` : '';
        box(over, rect, `background:${shine}${HOME_SCREEN.appBlue};border-radius:${px(rect.width * 0.22 * (1 - swell))};opacity:${layer.phone ? layer.phone.wake : 1};`, 'icon-app');
        if (swell < 1) {
          const label = box(over, { x: rect.x - rect.width, y: rect.y + rect.height + 4, width: rect.width * 3, height: 24 }, `display:flex;justify-content:center;opacity:${1 - swell};`, 'icon-label');
          words(label, names.shortName, "font:500 13px/1.3 'Inter',system-ui,sans-serif;color:#ffffff;");
        }
      }
      if (layer.touch && layer.phone) {
        // The thumb, as a soft disc: on the icon for the press, on the lower pane for the ring.
        const pane = layer.phone.pane;
        const at = layer.icon ? { x: layer.icon.rect.x + layer.icon.rect.width / 2, y: layer.icon.rect.y + layer.icon.rect.height / 2 } : { x: pane.x + pane.width * (0.5 + 0.22 * layer.touch.share), y: pane.y + pane.height * 0.72 };
        const size = pane.width * 0.2;
        box(over, { x: at.x - size / 2, y: at.y - size / 2, width: size, height: size }, 'border-radius:50%;background:rgba(255,255,255,0.28);border:2px solid rgba(255,255,255,0.6);', 'touch');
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
      const field = box(
        page,
        { x: 360, y: state.sent ? 150 : 440, width: 1200, height: 140 },
        `border:2px solid ${state.sent ? 'transparent' : '#2d2f33'};border-radius:28px;background:${state.sent ? 'transparent' : '#17181a'};display:flex;align-items:center;padding:0 44px;`,
        'prompt-field',
      );
      const typed = words(field, state.typed, `font:400 40px/1.3 ${PROMPT.family};color:${PROMPT.ink};white-space:pre;`);
      typed.dataset.film = 'prompt-typed';
      if (state.caret) box(field, { x: 0, y: 0, width: 3, height: 50 }, `position:static;margin-left:4px;background:${PROMPT.ink};`, 'prompt-caret');
      state.steps.forEach((step, i) => {
        const row = box(page, { x: 404, y: 340 + i * 84, width: 1100, height: 60 }, 'display:flex;align-items:center;gap:24px;', 'prompt-step');
        box(row, { x: 0, y: 0, width: 22, height: 22 }, `position:static;border-radius:50%;border:2px solid ${PROMPT.quiet};background:${i < state.stepsDone ? PROMPT.quiet : 'transparent'};`, 'prompt-step-mark');
        words(row, step, `font:400 32px/1.3 ${PROMPT.family};color:${i < state.stepsDone ? PROMPT.quiet : PROMPT.ink};`);
      });
    },

    textsOnPage() {
      return [...under.querySelectorAll<HTMLElement>('[data-film-text]'), ...over.querySelectorAll<HTMLElement>('[data-film-text]')].map((element) => element.textContent ?? '');
    },
  };
}
