// The shared controls: the tab pill, the Back pill, the search field, the
// round search button and the bottom row of the reading pages. Each takes
// its words as props; the frame hands them the words of src/ui/copy.ts.

import type { CSSProperties, RefObject } from 'react';
import { CONTROL } from './places';
import { arrowKeys, Press } from './Press';
import { typeClass } from '../type';
import { FLAT } from './standIn';
import styles from './controls.module.css';

const glass = (s: number, height: number): CSSProperties => ({
  height,
  borderRadius: height / 2,
  background: FLAT.glass,
  boxShadow: `inset 0 0 0 ${Math.max(1, s)}px ${FLAT.edge}`,
  fontFamily: FLAT.type,
  color: '#fff',
});

export interface TabPillProps<T extends string> {
  s: number;
  tabs: readonly { id: T; word: string }[];
  lit: T;
  /** True on Search over another screen: the lit word is dimmed with that screen. */
  dimmed: boolean;
  onTab: (id: T) => void;
  spoken?: string;
}

export function TabPill<T extends string>({ s, tabs, lit, dimmed, onTab, spoken }: TabPillProps<T>) {
  const inner = CONTROL.innerPillHeight * s;
  return (
    <nav className={styles.pill} style={{ ...glass(s, CONTROL.pillHeight * s), padding: `0 ${CONTROL.pillInset * s}px`, opacity: dimmed ? 0.6 : 1 }} aria-label={spoken} onKeyDown={arrowKeys}>
      {tabs.map((tab) => (
        <Press
          key={tab.id}
          part={`tab:${tab.id}`}
          onPress={() => onTab(tab.id)}
          current={tab.id === lit}
          stop={tab.id === lit}
          className={styles.word}
          style={{
            height: inner,
            padding: `0 ${CONTROL.innerPillPadding * s}px`,
            borderRadius: inner / 2,
            background: tab.id === lit ? FLAT.glassLit : 'none',
          }}
        >
          <span className={typeClass('rowWord', { lit: tab.id === lit })}>{tab.word}</span>
        </Press>
      ))}
    </nav>
  );
}

export function BackPill({ s, word, onBack }: { s: number; word: string; onBack: () => void }) {
  const height = CONTROL.pillHeight * s;
  return (
    <Press part="back" glass onPress={onBack} className={styles.pill} style={{ ...glass(s, height), padding: `0 ${18 * s}px` }}>
      <span className={typeClass('rowWord', { lit: true })}>{word}</span>
    </Press>
  );
}

function SearchGlyph({ size }: { size: number }) {
  return (
    <svg className={styles.glyph} width={size} height={size} viewBox="0 0 18 18" aria-hidden="true" data-standin="glyph">
      <circle cx="7.5" cy="7.5" r="5.25" fill="none" stroke="#fff" strokeWidth="1.5" />
      <path d="M11.6 11.6 L16 16" stroke="#fff" strokeWidth="1.5" strokeLinecap="round" />
    </svg>
  );
}

export interface SearchFieldProps {
  s: number;
  words: string;
  /** What is typed: the `q` of the address. */
  value: string;
  inUse: boolean;
  onOpen: () => void;
  onType: (text: string) => void;
  field: RefObject<HTMLInputElement | null>;
}

export function SearchField({ s, words, value, inUse, onOpen, onType, field }: SearchFieldProps) {
  const height = CONTROL.pillHeight * s;
  return (
    <label className={styles.pill} style={{ ...glass(s, height), position: 'relative', width: '100%', padding: `0 ${16 * s}px`, gap: 10 * s, fontSize: 15 * s }} data-control="search-field">
      <SearchGlyph size={18 * s} />
      <input
        ref={field}
        className={`${typeClass('rowWord', { lit: true })} ${styles.field}`}
        type="search"
        role="searchbox"
        aria-label={words}
        placeholder={words}
        value={inUse ? value : ''}
        autoComplete="off"
        spellCheck={false}
        onFocus={onOpen}
        onChange={(event) => onType(event.target.value)}
      />
      <span className={styles.targetUnder} data-target="" />
    </label>
  );
}

/** "Cancel" at the right of the field on iPhone Search: a word, in the row word type (D26), with a 44 px target. */
export function CancelWord({ word, onCancel }: { word: string; onCancel: () => void }) {
  return (
    <Press part="cancel" onPress={onCancel} className={styles.word} style={{ width: '100%', height: '100%' }}>
      <span className={typeClass('rowWord', { lit: true })}>{word}</span>
    </Press>
  );
}

export function SearchButton({ s, words, onOpen }: { s: number; words: string; onOpen: () => void }) {
  const size = CONTROL.searchButton * s;
  return (
    <Press part="search-button" glass onPress={onOpen} spoken={words} className={styles.word} style={{ ...glass(s, size), width: size }}>
      <SearchGlyph size={18 * s} />
    </Press>
  );
}

export interface BottomRowProps<T extends string> {
  s: number;
  phone: boolean;
  pages: readonly { id: T; word: string }[];
  lit: T;
  onPage: (id: T) => void;
  spoken?: string;
}

export function BottomRow<T extends string>({ s, phone, pages, lit, onPage, spoken }: BottomRowProps<T>) {
  const size = (phone ? CONTROL.rowTypePhone : CONTROL.rowType) * s;
  const gap = (phone ? CONTROL.rowGapPhone : CONTROL.rowGap) * s;
  return (
    <nav
      className={styles.row}
      style={{ gap, fontFamily: FLAT.type, fontSize: size, lineHeight: 1.4 }}
      aria-label={spoken}
      onKeyDown={(event) => {
        // R09: Left and Right move one page along the row, and the focus goes with the lit word.
        if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return;
        const at = pages.findIndex((page) => page.id === lit) + (event.key === 'ArrowRight' ? 1 : -1);
        event.preventDefault();
        if (at < 0 || at >= pages.length) return;
        event.currentTarget.querySelectorAll<HTMLElement>('button')[at]?.focus();
        onPage(pages[at].id);
      }}
    >
      {pages.map((page) => (
        <Press
          key={page.id}
          part={`page:${page.id}`}
          onPress={() => onPage(page.id)}
          current={page.id === lit}
          stop={page.id === lit}
          style={{
            boxShadow: page.id === lit ? `0 ${2 * s}px 0 0 #fff` : 'none',
            paddingBottom: 2 * s,
          }}
        >
          <span className={typeClass('rowWord', { lit: page.id === lit })}>{page.word}</span>
        </Press>
      ))}
    </nav>
  );
}
