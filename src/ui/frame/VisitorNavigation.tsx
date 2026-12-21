import { useState, type KeyboardEvent } from 'react';
import { Press } from '../controls/Press';
import { CONTROL, type Box } from '../controls/places';
import { copy, visitorNavigationCopy } from '../copy';
import type { FrameLayout } from '../layout/layout';
import { typeClass } from '../type';
import styles from './Frame.module.css';

// Keep the cell edges fixed as the active word changes weight. Percentages of
// the inner track leave extra room for Forecast at the smallest text widths.
const tabs = [
  { id: 'now', word: copy.tab.now, width: 20 },
  { id: 'forecast', word: visitorNavigationCopy.forecast, width: 33 },
  { id: 'map', word: copy.tab.map, width: 20 },
  { id: 'places', word: copy.tab.places, width: 27 },
] as const;

export type VisitorTab = (typeof tabs)[number]['id'];
export interface VisitorNavigation {
  selected: VisitorTab;
  onTab: (tab: VisitorTab) => void;
  /** These visitor views supply their own content. The frame provides only the shared controls. */
  forecast?: boolean;
  lightMap?: boolean;
}

export function visitorPillBox(frame: FrameLayout, place: Box) {
  const { W, H, s, margin, layout, insets } = frame;
  const phone = layout === 'iphone';
  const short = layout === 'short';
  const height = Math.max(CONTROL.target, CONTROL.pillHeight * s);
  // Reserve Back and Search even on routes without Back, so a new destination
  // never moves the target under a second tap.
  const left = short ? margin + 111 : Math.max(insets.left + 10, 12);
  const right = W - (short ? margin + CONTROL.searchButton + 10 : Math.max(insets.right + 10, 12));
  // On Short the Add button can be on either side of the nav (116 px
  // plus 8 px clearance). Wide layouts reserve the original left edge for
  // long names, and have space for the extra cell toward the search field.
  const width = Math.min(right - left, (short ? 240 : phone ? 328 : 350) * s);
  const start = place.x - (short || phone ? width / 2 : 122 * s);
  const x = Math.max(left, Math.min(start, right - width));
  const y = phone ? Math.min(place.y, H - height - insets.bottom - 4) : place.y;
  return { left: x, top: y, width, height };
}

// One Tab stop like the other rows; arrows explore, Enter/Space activate.
function moveFocus(event: KeyboardEvent<HTMLElement>) {
  if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
  const buttons = Array.from(event.currentTarget.querySelectorAll('button'));
  const index = buttons.indexOf(event.target as HTMLButtonElement);
  if (index < 0) return;
  let next: number;
  switch (event.key) {
    case 'Home': next = 0; break;
    case 'End': next = buttons.length - 1; break;
    case 'ArrowRight': next = (index + 1) % buttons.length; break;
    case 'ArrowLeft': next = (index + buttons.length - 1) % buttons.length; break;
    default: return;
  }
  event.preventDefault();
  event.stopPropagation();
  buttons[next]?.focus({ preventScroll: true });
}

export function VisitorPill({ frame, place, navigation, reduced, dimmed }: {
  frame: FrameLayout; place: Box; navigation: VisitorNavigation; reduced: boolean; dimmed: boolean;
}) {
  const box = visitorPillBox(frame, place);
  const [focused, setFocused] = useState<VisitorTab | null>(null);
  const index = tabs.findIndex(tab => tab.id === navigation.selected);
  const offset = tabs.slice(0, index).reduce((sum, tab) => sum + tab.width, 0);
  return (
    <nav className={`${styles.part} ${styles.visitorPill}`} data-part="tab-pill" data-visitor-nav=""
      data-reduced={reduced || undefined} data-dimmed={dimmed || undefined}
      aria-label={visitorNavigationCopy.name} onKeyDown={moveFocus}
      onFocus={event => setFocused(tabs.find(tab => event.target.dataset.control === `tab:${tab.id}`)?.id ?? null)}
      onBlur={event => { if (!event.currentTarget.contains(event.relatedTarget)) setFocused(null); }}
      style={{ ...box, paddingInline: CONTROL.pillInset * frame.s }}>
      <div className={styles.track}>
        <span aria-hidden="true" data-lit-pill="" className={styles.selection}
          style={{ left: `${offset}%`, width: `${tabs[index]!.width}%`, insetBlock: CONTROL.pillInset * frame.s }} />
        {tabs.map(({ id, word, width }) => (
          <Press key={id} part={`tab:${id}`} current={id === navigation.selected} stop={id === (focused ?? navigation.selected)}
            className={styles.destination} style={{ width: `${width}%` }} onPress={() => navigation.onTab(id)}>
            <span className={typeClass('tabWord', { lit: navigation.selected === id })}>{word}</span>
          </Press>
        ))}
      </div>
    </nav>
  );
}
