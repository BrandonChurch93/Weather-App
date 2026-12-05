// The review menu of kit/spec/SCREENS.md 10: for Brandon and the film,
// opened only by `review=1`, never drawn in capture. Each of its nine
// settings is an address query and nothing more.

import type { Address, Route } from '../../app/address';
import { LAYERS } from '../../app/address';
import { copy } from '../copy';
import type { FrameLayout } from '../layout/layout';
import { typeClass } from '../type';
import { ANCHOR_PLACES, REVIEW_PANEL_WIDTH_PX, REVIEW_SHEET_MAX_SHARE, REVIEW_TIMES } from './settings';
import { STATE_NAMES } from './states';
import styles from './Frame.module.css';

/** The words of the menu itself. They are not in the copy table: no visitor sees the menu (section 10). */
const WORDS = {
  title: 'Review',
  kind: 'Weather',
  asData: 'As the data says',
  time: 'Time of day',
  asClock: 'As the clock says',
  minute: 'Any minute',
  size: 'Size',
  window: 'The window',
  any: 'Any W x H',
  place: 'Place',
  placeId: 'Place id',
  screen: 'Screen',
  // Two labels are words the copy file holds already: read there, typed once (SCREENS section 7, line 40).
  layer: copy.readAloud.layerRow,
  data: 'Data',
  showcase: copy.dayMode.showcase,
  live: 'Live',
  chrome: 'Device bars',
  state: 'State',
  trueState: 'The true state',
} as const;

const SIZES: readonly { name: string; says: string }[] = [
  { name: 'desktop', says: 'Desktop 1408 x 792' },
  { name: 'ipad', says: 'iPad 1194 x 834' },
  { name: 'iphone', says: 'iPhone 393 x 852' },
];

export interface ReviewChange extends Partial<Omit<Address, 'mode' | 'size' | 'review'>> {
  /** `desktop`, `ipad`, `iphone`, `WxH`, or null for the window. */
  sizeName?: string | null;
}

export interface ReviewProps {
  frame: FrameLayout;
  address: Readonly<Address>;
  /** The screens, in the order of the journey: the 16 and the Sources page. */
  screens: readonly { id: string; route: Route; layer?: Address['layer']; title: string }[];
  kinds: readonly string[];
  savedPlaces: readonly string[];
  recordedDays: readonly string[];
  onChange(change: ReviewChange): void;
}

const clock = (minutes: number): string => `${String(Math.floor(minutes / 60)).padStart(2, '0')}:${String(minutes % 60).padStart(2, '0')}`;

export function Review({ frame, address, screens, kinds, savedPlaces, recordedDays, onChange }: ReviewProps) {
  const sheet = frame.layout === 'iphone' || frame.layout === 'short' || frame.layout === 'glance';
  const label = typeClass('label');
  const word = `${typeClass('rowWord', { lit: true })} ${styles.reviewField}`;
  const places = [...savedPlaces.map((id) => ({ id, name: id })), ...ANCHOR_PLACES.filter((anchor) => !savedPlaces.includes(anchor.id))];
  const knownPlace = places.some((place) => place.id === address.place);
  const screen = screens.find((entry) => entry.route === address.route && (entry.layer === undefined || entry.layer === address.layer));
  const preset = REVIEW_TIMES.some((time) => time.minutes === address.time);
  const sizePreset = SIZES.some((size) => size.name === address.size.name);
  const days = address.recorded !== null && !recordedDays.includes(address.recorded) ? [...recordedDays, address.recorded] : recordedDays;
  const style = sheet
    ? { left: 0, right: 0, bottom: 0, maxHeight: frame.H * REVIEW_SHEET_MAX_SHARE, paddingBottom: frame.insets.bottom + 12 }
    : { top: 0, right: 0, bottom: 0, width: REVIEW_PANEL_WIDTH_PX };

  return (
    <section className={`${styles.review} ${sheet ? styles.reviewSheet : ''}`} style={style} aria-label={WORDS.title} data-review="" data-review-form={sheet ? 'sheet' : 'panel'}>
      <h2 className={typeClass('title')}>{WORDS.title}</h2>

      <label className={styles.reviewRow}>
        <span className={label}>{WORDS.kind}</span>
        <select className={word} data-review-setting="kind" value={address.kind ?? ''} onChange={(event) => onChange({ kind: event.target.value || null })}>
          <option value="">{WORDS.asData}</option>
          {kinds.map((kind) => (
            <option key={kind} value={kind}>{kind}</option>
          ))}
        </select>
      </label>

      <label className={styles.reviewRow}>
        <span className={label}>{WORDS.time}</span>
        <select className={word} data-review-setting="time" value={address.time === null ? '' : preset ? String(address.time) : 'any'} onChange={(event) => onChange({ time: event.target.value === '' ? null : event.target.value === 'any' ? address.time ?? 0 : Number(event.target.value) })}>
          <option value="">{WORDS.asClock}</option>
          {REVIEW_TIMES.map((time) => (
            <option key={time.minutes} value={time.minutes}>{time.name}</option>
          ))}
          <option value="any">{WORDS.minute}</option>
        </select>
      </label>
      <label className={styles.reviewRow}>
        <span className={label}>{WORDS.minute}</span>
        <input
          className={word}
          type="time"
          data-review-setting="minute"
          value={address.time === null ? '' : clock(address.time)}
          onChange={(event) => {
            const found = /^(\d{2}):(\d{2})$/.exec(event.target.value);
            onChange({ time: found ? Number(found[1]) * 60 + Number(found[2]) : null });
          }}
        />
      </label>

      <label className={styles.reviewRow}>
        <span className={label}>{WORDS.size}</span>
        <select className={word} data-review-setting="size" value={address.size.name === null ? '' : sizePreset ? address.size.name : 'any'} onChange={(event) => onChange({ sizeName: event.target.value === '' ? null : event.target.value === 'any' ? `${frame.W}x${frame.H}` : event.target.value })}>
          <option value="">{WORDS.window}</option>
          {SIZES.map((size) => (
            <option key={size.name} value={size.name}>{size.says}</option>
          ))}
          <option value="any">{WORDS.any}</option>
        </select>
      </label>
      <label className={styles.reviewRow}>
        <span className={label}>{WORDS.any}</span>
        <input
          className={word}
          type="text"
          inputMode="numeric"
          data-review-setting="any-size"
          key={address.size.name ?? 'window'}
          defaultValue={address.size.width === null ? '' : `${address.size.width}x${address.size.height}`}
          onKeyDown={(event) => {
            if (event.key === 'Enter' && /^\d{2,5}x\d{2,5}$/.test(event.currentTarget.value)) onChange({ sizeName: event.currentTarget.value });
            event.stopPropagation();
          }}
        />
      </label>

      <label className={styles.reviewRow}>
        <span className={label}>{WORDS.place}</span>
        <select className={word} data-review-setting="place" value={knownPlace ? address.place : ''} onChange={(event) => (event.target.value ? onChange({ place: event.target.value }) : undefined)}>
          {knownPlace ? null : <option value="">{address.place}</option>}
          {places.map((place) => (
            <option key={place.id} value={place.id}>{place.name}</option>
          ))}
        </select>
      </label>
      <label className={styles.reviewRow}>
        <span className={label}>{WORDS.placeId}</span>
        <input
          className={word}
          type="text"
          data-review-setting="place-id"
          key={address.place}
          defaultValue={address.place}
          onKeyDown={(event) => {
            if (event.key === 'Enter' && /^[a-z0-9-]+$/.test(event.currentTarget.value)) onChange({ place: event.currentTarget.value });
            event.stopPropagation();
          }}
        />
      </label>

      <label className={styles.reviewRow}>
        <span className={label}>{WORDS.screen}</span>
        <select
          className={word}
          data-review-setting="screen"
          value={screen?.id ?? ''}
          onChange={(event) => {
            const next = screens.find((entry) => entry.id === event.target.value);
            if (next) onChange(next.layer === undefined ? { route: next.route } : { route: next.route, layer: next.layer });
          }}
        >
          {screens.map((entry) => (
            <option key={entry.id} value={entry.id}>{entry.title}</option>
          ))}
        </select>
      </label>

      <label className={styles.reviewRow}>
        <span className={label}>{WORDS.layer}</span>
        <select className={word} data-review-setting="layer" value={address.layer} onChange={(event) => onChange({ layer: event.target.value as Address['layer'] })}>
          {LAYERS.map((layer) => (
            <option key={layer} value={layer}>{copy.layer[layer]}</option>
          ))}
        </select>
      </label>

      <label className={styles.reviewRow}>
        <span className={label}>{WORDS.data}</span>
        <select
          className={word}
          data-review-setting="data"
          value={address.recorded !== null ? `recorded:${address.recorded}` : address.data}
          onChange={(event) => {
            const value = event.target.value;
            if (value.startsWith('recorded:')) onChange({ data: 'showcase', recorded: value.slice(9) });
            else onChange({ data: value as Address['data'], recorded: null, ...(value === 'live' ? { kind: null, time: null } : {}) });
          }}
        >
          <option value="showcase">{WORDS.showcase}</option>
          <option value="live">{WORDS.live}</option>
          {days.map((day) => (
            <option key={day} value={`recorded:${day}`}>{day}</option>
          ))}
        </select>
      </label>

      <label className={`${styles.reviewRow} ${styles.reviewCheck}`}>
        <span className={label}>{WORDS.chrome}</span>
        <input type="checkbox" data-review-setting="chrome" checked={address.chrome} onChange={(event) => onChange({ chrome: event.target.checked })} />
      </label>

      <label className={styles.reviewRow}>
        <span className={label}>{WORDS.state}</span>
        <select className={word} data-review-setting="state" value={address.state ?? ''} onChange={(event) => onChange({ state: event.target.value || null })}>
          <option value="">{WORDS.trueState}</option>
          {STATE_NAMES.map((name) => (
            <option key={name} value={name}>{name}</option>
          ))}
        </select>
      </label>
    </section>
  );
}
