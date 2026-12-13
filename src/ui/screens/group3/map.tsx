// The type of the Map (kit/spec/SCREENS.md, section 4, screens 9 to 12): the
// title block, the layer row, the legend, the headline block and the time
// bar. The slab, the weather on it and the storm cells are the world's.

import { useEffect, useRef, useState, type KeyboardEvent, type PointerEvent, type ReactNode } from 'react';
import { loopBars, loopPhase } from '../../../motion/clock';
import { copy } from '../../copy';
import { Press } from '../../controls/Press';
import { typeClass, whiteAt } from '../../type';
import type { Value, ValueName } from '../contract';
import styles from './group3.module.css';
import {
  BAR_EDGE, BAR_GLASS, BEATS_PER_BAR, KNOB_HALO, LEGEND_BAR, MAP_TITLE_TRACKING_EM, PLAY, PLAY_EDGE, PLAY_FACE, PLAY_HELD_SHARE, REGION_LINES, STEPS, TICK, TICK_DIM, TICK_TALL,
  TRACK_DAY, TRACK_NIGHT, TRACK_TURN, VIEW_WIDE, type Layer, type MapPlaces,
} from './mapPlaces';

const ONE = { lineHeight: 1 } as const;
const UNIT_AS_WRITTEN = { textTransform: 'none', letterSpacing: 0, lineHeight: 1 } as const;
/**
 * The unit after the legend's last number ("30 mph" on Desktop 11): the label's own size, weight and share of white,
 * written as it is, a word space after the number. MEASURED on the picture: 12 px, weight 600, 85% white, 4 px after "30".
 */
export const LEGEND_UNIT_GAP = 4;
const HOUR_MS = 3600000;

export const LAYER_ORDER: readonly Layer[] = ['rain', 'temperature', 'wind', 'cloud'];

// ------------------------------------------------------------------ the title

export type Region = keyof typeof copy.mapTitle.region;

/** R22: the one region that holds a point. Mountain West is section 4's box; the others close round it. */
export function regionAt(lat: number, lon: number): Region {
  const at = REGION_LINES;
  if (lon < at.west) return lat >= at.northwest ? 'northwest' : 'california';
  if (lon < at.plains) return lat >= at.mountainNorth ? 'northwest' : lat >= at.mountainSouth ? 'mountainWest' : 'southwest';
  if (lon < at.river) return lat >= at.plainsSplit ? 'northernPlains' : 'southernPlains';
  if (lon < at.east) {
    if (lat >= at.lakes) return 'greatLakes';
    if (lat >= at.south) return 'midwest';
    return lon < at.gulf ? 'south' : 'southeast';
  }
  return lat >= at.northeast ? 'northeast' : 'southeast';
}

/** The region a place's state lies in, for the view the Map opens on where no view is written (iPhone: the region round the place). */
const STATE_REGION: Record<Region, string> = {
  northwest: 'WA OR MT',
  california: 'CA',
  mountainWest: 'ID NV UT CO WY AZ NM',
  southwest: '',
  northernPlains: 'ND SD NE',
  southernPlains: 'KS OK TX',
  midwest: 'IA MO IL IN OH',
  greatLakes: 'MN WI MI',
  south: 'AR LA MS TN KY AL',
  southeast: 'GA FL SC NC VA WV',
  northeast: 'MD DE DC PA NJ NY CT RI MA VT NH ME',
};

export function regionOfState(code: string): Region | undefined {
  return (Object.keys(STATE_REGION) as Region[]).find((region) => STATE_REGION[region].split(' ').includes(code));
}

/**
 * R22: the title follows the view. `view` is the address's `lat,lon,span`.
 * With no view written, Desktop and iPad open on the lower 48 and iPhone on
 * the region round the place in view (R23: a place outside the lower 48
 * opens on the lower 48).
 */
export function mapTitle(view: string | null, phone: boolean, state: Value | undefined): string {
  if (view !== null) {
    const [lat, lon, span] = view.split(',').map(Number);
    if (lat !== undefined && lon !== undefined && span !== undefined && Number.isFinite(lat) && Number.isFinite(lon) && Number.isFinite(span)) {
      // A view under 8 degrees reads its state's name; the states' outlines are the world's, so until it hands the name over the region stands.
      return span >= VIEW_WIDE ? copy.mapTitle.wide : copy.mapTitle.region[regionAt(lat, lon)];
    }
  }
  const region = phone && typeof state?.raw === 'string' ? regionOfState(state.raw) : undefined;
  return region === undefined ? copy.mapTitle.wide : copy.mapTitle.region[region];
}

/**
 * The title block: the view's name, then the date. With `map` it is also the map's own stop: the keyboard reaches the map
 * here (kit/spec/SCREENS.md, section 4: "arrow keys pan when the map has focus"), under the picture's name of section 9
 * ("Map of the United States, rain"). The stop lies over the words of the title and over nothing of the scene, so a
 * finger on the slab is always the map's. The frame reads the mark `data-map-focus`.
 */
export function TitleBlock({ title, date, at, px, map }: { title: string; date: string | undefined; at: MapPlaces['title']; px: (n: number) => number; map?: string }): ReactNode {
  return (
    <span className={styles.block} data-map-title="">
      <span className={`${styles.row} ${typeClass('title')}`} style={{ marginTop: px(at.name), letterSpacing: `${MAP_TITLE_TRACKING_EM}em`, ...ONE }} data-map-name="">{title}</span>
      {date !== undefined ? <span className={`${styles.row} ${typeClass('body')}`} style={{ marginTop: px(at.date), ...ONE }} data-map-date="">{date}</span> : null}
      {map !== undefined ? <span className={styles.mapFocus} style={{ marginTop: px(at.name) }} role="img" aria-label={map} tabIndex={0} data-map-focus="" /> : null}
    </span>
  );
}

/** The picture's name of the map: the title takes "the" but for California (and, when the world hands them, one state's name). */
export function mapSpoken(title: string, layer: Layer): string {
  return copy.readAloud.map(title, copy.layer[layer], title !== copy.mapTitle.region.california);
}

// -------------------------------------------------------------- the layer row

/** The four layer words, styled like the bottom row of the reading pages: the lit one white, heavier, with a rule under it. */
export function LayerRow({ lit, onLayer, at, size, px }: { lit: Layer; onLayer: (layer: Layer) => void; at: MapPlaces['row']; size: number; px: (n: number) => number }): ReactNode {
  const keys = (event: KeyboardEvent<HTMLElement>): void => {
    if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return;
    const next = LAYER_ORDER.indexOf(lit) + (event.key === 'ArrowRight' ? 1 : -1);
    event.preventDefault();
    if (next < 0 || next >= LAYER_ORDER.length) return;
    event.currentTarget.querySelectorAll<HTMLElement>('button')[next]?.focus();
    onLayer(LAYER_ORDER[next]!);
  };
  return (
    <span className={styles.layerRow} style={{ gap: px(at.gap), paddingTop: px(at.word) }} onKeyDown={keys} data-layer-row="">
      {LAYER_ORDER.map((layer) => (
        <Press
          key={layer}
          part={`layer:${layer}`}
          role="tab"
          onPress={() => onLayer(layer)}
          selected={layer === lit}
          spoken={copy.layer[layer]}
          stop={layer === lit}
          style={{ display: 'block', paddingBottom: px(at.rule - size), boxShadow: layer === lit ? `0 ${px(2)}px 0 0 #fff` : 'none' }}
        >
          <span className={typeClass('rowWord', { lit: layer === lit })} style={{ display: 'block', ...ONE }} data-layer={layer} data-lit={layer === lit ? '' : undefined}>{copy.layer[layer]}</span>
        </Press>
      ))}
    </span>
  );
}

// ----------------------------------------------------------------- the legend

export interface LegendLabel {
  text: string;
  unit?: string;
  /** Where it stands along the bar: its left end, its middle, its right end. */
  at: 'left' | 'middle' | 'right';
}

/** The words under a layer's colour bar (section 4, the layer table; copy row 21). */
export function legendLabels(layer: Layer): LegendLabel[] {
  const words = copy.legend;
  if (layer === 'rain') return [{ text: words.rain.low, at: 'left' }, { text: words.rain.high, at: 'right' }];
  if (layer === 'temperature') return [{ text: words.temperature.low, at: 'left' }, { text: words.temperature.high, at: 'right' }];
  if (layer === 'wind') return [{ text: words.wind.low, at: 'left' }, { text: words.wind.middle, at: 'middle' }, { text: words.wind.high, unit: words.wind.unit, at: 'right' }];
  return [{ text: words.cloud.low, at: 'left' }, { text: words.cloud.middle, at: 'middle' }, { text: words.cloud.high, at: 'right' }];
}

/** The legend: the layer's colour bar and its labels. It is a key to the picture, read aloud with the picture, so it is hidden from a screen reader. */
export function Legend({ layer, at, px }: { layer: Layer; at: MapPlaces['legend']; px: (n: number) => number }): ReactNode {
  return (
    <span className={styles.legend} style={{ width: px(at.width) }} aria-hidden="true" data-legend={layer}>
      <span className={styles.legendBar} style={{ height: px(at.bar), background: LEGEND_BAR[layer] }} data-legend-bar="" />
      {legendLabels(layer).map((label) => (
        <span key={label.at} className={`${styles.legendLabel} ${typeClass('label')}`} style={{ top: px(at.labels), ...ONE }} data-legend-label={label.at}>
          {label.text}
          {label.unit !== undefined ? <span style={{ ...UNIT_AS_WRITTEN, marginLeft: px(LEGEND_UNIT_GAP) }} data-legend-unit="">{label.unit}</span> : null}
        </span>
      ))}
    </span>
  );
}

// ------------------------------------------------------------------ the hours

/** "7:42 PM" as minutes of the day, or null. */
export function minutesOfClock(text: string | undefined): number | null {
  const found = text === undefined ? null : /^(\d{1,2}):(\d{2}) (AM|PM)$/.exec(text);
  if (!found) return null;
  const hour = (Number(found[1]) % 12) + (found[3] === copy.unit.pm ? 12 : 0);
  return hour * 60 + Number(found[2]);
}

/** Row 49: an hour of the day as the bar writes it, "8 PM", "12 AM". */
export function writeHourOfDay(hour: number): string {
  const h = ((hour % 24) + 24) % 24;
  return `${h % 12 === 0 ? 12 : h % 12} ${h < 12 ? copy.unit.am : copy.unit.pm}`;
}

/** Step 0 stands in for the nearest whole hour h0 (section 4); this is h0 in hours from the start of the place's day, 0 to 24. */
export function firstHour(clock: string | undefined): number | null {
  const minutes = minutesOfClock(clock);
  return minutes === null ? null : Math.round(minutes / 60);
}

/**
 * The labels of the bar: the values' `bar[k].label` at step 0 and at every `every`-th step after it (R26: the
 * place's own hours, no zone letters). The values are the one maker of these words, from the same first hour as
 * the hours list; the screen reads no clock for them. A step whose label the values do not give carries none.
 */
export function stepLabels(get: (name: ValueName) => Value | undefined, every: number): { step: number; text: string }[] {
  const labels: { step: number; text: string }[] = [{ step: 0, text: get('bar[0].label')?.text ?? copy.nowLabel }];
  for (let step = every; step <= STEPS; step += every) {
    const label = get(`bar[${step}].label`);
    if (label) labels.push({ step, text: label.text });
  }
  return labels;
}

/**
 * The rain on the Map at NOW as the value source names it (ruling D123; SCREENS.md 5, R49): `old`, a rain file
 * 20 to 60 minutes old, shown under its own time; `forecast`, no file young enough, the forecast rain drawn in
 * its place. `text` is what follows the dot of the stamp. A fresh file, or no answer, is neither.
 */
export interface RainFile {
  form: 'old' | 'forecast';
  text: string;
}

/** Reads `values.updated('rain')`: its `raw` names the form. The screen reads no clock and computes no age. */
export function rainFile(answer: Value | undefined): RainFile | undefined {
  if (!answer) return undefined;
  return answer.raw === 'old' || answer.raw === 'forecast' ? { form: answer.raw, text: answer.text } : undefined;
}

/**
 * The stamp: "NOW · 7:42 PM" at step 0, "FORECAST · FRI 2 AM" away from it (the day in three capitals, then
 * the hour). At step 0 a rain file that is old reads "UPDATED · 7:20 PM", and forecast rain standing in for a
 * file reads "FORECAST · THU 8 PM" (R49).
 */
export function stampWords(step: number, clock: string | undefined, date: string | undefined, file?: RainFile): string | undefined {
  if (step === 0 && file !== undefined) return copy.mapStamp(file.form === 'old' ? copy.stampLabel.updated : copy.stampLabel.forecast, file.text);
  if (clock === undefined) return undefined;
  if (step === 0) return copy.mapStamp(copy.nowLabel, clock);
  const h0 = firstHour(clock);
  const today = date === undefined ? -1 : (copy.weekdayLong as readonly string[]).indexOf(date.split(',')[0]!);
  if (h0 === null) return undefined;
  const hour = writeHourOfDay(h0 + step);
  if (today < 0) return copy.mapStamp(copy.stampLabel.forecast, hour);
  return copy.mapStamp(copy.stampLabel.forecast, `${copy.weekday[(today + Math.floor((h0 + step) / 24)) % 7]} ${hour}`);
}

/** The slider's value read aloud: "Now" or "Friday 2 AM". */
export function stepSpoken(step: number, clock: string | undefined, date: string | undefined): string {
  const h0 = firstHour(clock);
  if (step === 0 || h0 === null) return copy.readAloud.timeBarNow;
  const today = date === undefined ? -1 : (copy.weekdayLong as readonly string[]).indexOf(date.split(',')[0]!);
  const hour = writeHourOfDay(h0 + step);
  return today < 0 ? hour : copy.readAloud.timeBarAt(copy.weekdayLong[(today + Math.floor((h0 + step) / 24)) % 7]!, hour);
}

/**
 * R27: the step the knob is on `beats` after play is pressed. One hour step
 * a beat to step 24, two beats of rest there, back to NOW at four hours a
 * beat; one play is 32 beats and it repeats.
 */
export function playStep(beats: number): number {
  const length = STEPS + PLAY.rest + PLAY.back;
  const at = ((beats % length) + length) % length;
  if (at <= STEPS) return at;
  if (at <= STEPS + PLAY.rest) return STEPS;
  return STEPS - (at - STEPS - PLAY.rest) * (STEPS / PLAY.back);
}

/**
 * The stretches of the bar, in steps, over which the sun is up: from the
 * instants of the place's time, its sunrise and its sunset. Empty when one
 * of them is not a number.
 */
export function dayRuns(now: Value | undefined, rise: Value | undefined, set: Value | undefined, clock: string | undefined): [number, number][] {
  const minutes = minutesOfClock(clock);
  if (minutes === null || typeof now?.raw !== 'number' || typeof rise?.raw !== 'number' || typeof set?.raw !== 'number') return [];
  // Step 0 is the whole hour nearest to now.
  const start = now.raw + (Math.round(minutes / 60) * 60 - minutes) * 60000;
  const day = 24 * HOUR_MS;
  const wrap = (ms: number): number => ((ms % day) + day) % day;
  const length = wrap(set.raw - rise.raw);
  const up = wrap(rise.raw - start) / HOUR_MS;
  const runs: [number, number][] = [];
  // The sun may already be up at step 0, and rises once more inside the 24 steps.
  if (up + length / HOUR_MS > STEPS) runs.push([0, up + length / HOUR_MS - STEPS]);
  runs.push([up, Math.min(STEPS, up + length / HOUR_MS)]);
  return runs.filter(([from, to]) => to > from);
}

/** An hour past the last step that has data: at 0.4 of itself, times its share in a change of kind (outside one the share is 1). */
const PAST_LAST = 'calc(0.4 * var(--dip-value, 1))';

/** The track as one gradient: night blue, turning to the day's amber over each stretch of daylight. */
export function trackPaint(runs: readonly [number, number][]): string {
  if (runs.length === 0) return TRACK_NIGHT;
  const share = (step: number): string => `${Math.round(Math.max(0, Math.min(STEPS, step)) / STEPS * 10000) / 100}%`;
  const stops: string[] = [];
  for (const [from, to] of [...runs].sort((a, b) => a[0] - b[0])) {
    if (from > 0) stops.push(`${TRACK_NIGHT} ${share(from - TRACK_TURN / 2)}`, `${TRACK_DAY} ${share(from + TRACK_TURN / 2)}`);
    else stops.push(`${TRACK_DAY} 0%`);
    if (to < STEPS) stops.push(`${TRACK_DAY} ${share(to - TRACK_TURN / 2)}`, `${TRACK_NIGHT} ${share(to + TRACK_TURN / 2)}`);
  }
  return `linear-gradient(to right, ${stops.join(', ')})`;
}

// --------------------------------------------------------------- the time bar

/**
 * The knob's light at rest (MOTION 11, Time bar: "At rest its light swells on beat 1 of each bar"). START: no
 * page gives the swell's size or length; the ring of light round the knob widens by this share of its width
 * and comes back, in this many beats. With reduced motion, once a loop.
 */
export const KNOB_SWELL = { by: 0.5, beats: 1 } as const;

/** How far the knob's light is swollen at a motion time, 0 to 1. One bar later, or one loop later with reduced motion, it is the same. */
export function knobSwell(bars: number, reduced: boolean): number {
  const period = reduced ? loopBars() : 1;
  const beats = loopPhase(bars, period) * period * BEATS_PER_BAR;
  if (beats >= KNOB_SWELL.beats) return 0;
  const bump = Math.sin((Math.PI * beats) / KNOB_SWELL.beats);
  return bump * bump;
}

export interface TimeBarProps {
  at: MapPlaces['bar'];
  /** The bar's width in reference px (narrower than `at.width` on a phone narrower than the reference frame). */
  width: number;
  px: (n: number) => number;
  step: number;
  /** The last step that can be reached (section 4: the ticks past it are dim). */
  last: number;
  labels: readonly { step: number; text: string }[];
  track: string;
  spoken: string;
  motionBars: number;
  /** Reduced motion: the knob's light swells once a loop. */
  reduced?: boolean;
  /**
   * True while the Map does not play (SCREENS.md 5, row `offline`: "everything; the map does not play"). A play
   * in hand ends at the step it reached, the play control stands dim and off, and Space on the bar plays nothing.
   * The knob still goes to any step the bar can reach.
   */
  held?: boolean;
  onStep: (step: number) => void;
}

/** What the play control and Space do: nothing while the Map does not play; else a play from the step in view, or a pause. */
export function playToggled(playedFrom: number | null, motionBars: number, step: number, held: boolean): number | null {
  if (held) return null;
  return playedFrom === null ? motionBars - step / BEATS_PER_BAR : null;
}

/**
 * The step a key of the bar asks for, or null for a key that is no step's: one from the step LAST ASKED, not from
 * the step last drawn. MEASURED Dec 12, 2026 on a live page that drew a frame in about a second: the bar's step
 * reached it 0.8 to 3.2 s after a key, and a second Right key inside that wait (22, 84 and 271 ms after the first)
 * read the old step and asked the same hour again, so two keys moved one hour.
 */
export function stepForKey(key: string, asked: number, last: number): number | null {
  const to = key === 'ArrowLeft' ? asked - 1 : key === 'ArrowRight' ? asked + 1 : key === 'Home' ? 0 : null;
  return to === null ? null : Math.max(0, Math.min(last, to));
}

/** The time bar: a glass pill with the play button, the track with its knob, 25 ticks and the hour labels. A slider. */
export function TimeBar({ at, width, px, step, last, labels, track, spoken, motionBars, reduced = false, held = false, onStep }: TimeBarProps): ReactNode {
  const [played, setPlayedFrom] = useState<number | null>(null);
  // While the Map does not play, no play is in hand, whatever was begun before.
  const playedFrom = held ? null : played;
  // A play begun before the connection went is over: it does not start again by itself when the connection returns.
  useEffect(() => {
    if (held && played !== null) setPlayedFrom(null);
  }, [held, played]);
  const dragging = useRef(false);
  const pitch = (width - at.first - at.lastIn) / STEPS;
  const xOf = (k: number): number => px(at.first + k * pitch);
  const middle = at.track + at.trackHeight / 2;
  // The step last asked of the page (stepForKey): the page's step whenever that changes, and a key's or the pointer's ask
  // until then. It follows the step's change alone, not every draw: the bar is drawn again each frame with the old step
  // while an ask is on its way (MEASURED: a frame was drawn between two keys 27 ms apart, and the ask was lost again).
  const asked = useRef(step);
  useEffect(() => {
    asked.current = step;
  }, [step]);
  const go = (next: number): void => {
    const to = Math.max(0, Math.min(last, Math.round(next)));
    if (to === asked.current) return;
    asked.current = to;
    onStep(to);
  };

  // R27: while it plays, the knob is on the step the motion time gives.
  useEffect(() => {
    if (playedFrom === null) return;
    const to = Math.min(last, Math.round(playStep((motionBars - playedFrom) * BEATS_PER_BAR)));
    if (to !== step) onStep(to);
  }, [motionBars, playedFrom, last, step, onStep]);

  // At rest the knob's light swells on beat 1 of each bar; while it plays the knob only runs.
  const swell = playedFrom === null ? knobSwell(motionBars, reduced) : 0;
  const toggle = (): void => setPlayedFrom(playToggled(playedFrom, motionBars, step, held));
  const stepAt = (event: PointerEvent<HTMLElement>): number => (event.clientX - event.currentTarget.getBoundingClientRect().left - xOf(0)) / px(pitch);
  const keys = (event: KeyboardEvent<HTMLElement>): void => {
    const to = stepForKey(event.key, asked.current, last);
    if (to !== null) go(to);
    else if (event.key === ' ') toggle();
    else return;
    if (event.key !== ' ') setPlayedFrom(null);
    event.preventDefault();
  };

  return (
    <span className={styles.bar} style={{ borderRadius: px(at.height / 2), background: BAR_GLASS, boxShadow: `inset 0 0 0 1px ${BAR_EDGE}` }} data-time-bar="">
      <Press part="play" onPress={toggle} off={held} spoken={playedFrom === null ? copy.readAloud.play : copy.readAloud.pause} className={styles.close} style={{ left: px(at.playIn), top: px((at.height - at.play) / 2), width: px(at.play), height: px(at.play) }}>
        <span className={styles.playFace} style={{ background: PLAY_FACE, boxShadow: `inset 0 0 0 1px ${PLAY_EDGE}`, opacity: held ? PLAY_HELD_SHARE : undefined }} data-playing={playedFrom === null ? undefined : ''} data-held={held ? '' : undefined}>
          {playedFrom === null ? (
            <svg viewBox="0 0 10.5 10.5" width={px(10.5)} height={px(10.5)} aria-hidden="true" className={whiteAt(1).className} style={{ ...whiteAt(1).style, marginLeft: px(3.5) }}><path d="M1 0 L9.5 5.25 L1 10.5 Z" fill="currentColor" /></svg>
          ) : (
            <svg viewBox="0 0 10 10" width={px(10)} height={px(10)} aria-hidden="true" {...whiteAt(1)}><path d="M1.5 0.5 h2.5 v9 h-2.5 Z M6 0.5 h2.5 v9 h-2.5 Z" fill="currentColor" /></svg>
          )}
        </span>
      </Press>
      <span
        className={styles.slider}
        role="slider"
        tabIndex={0}
        aria-label={copy.readAloud.timeBar}
        aria-valuemin={0}
        aria-valuemax={last}
        aria-valuenow={step}
        aria-valuetext={spoken}
        data-control="time"
        onKeyDown={keys}
        onPointerDown={(event) => { dragging.current = true; event.currentTarget.setPointerCapture?.(event.pointerId); setPlayedFrom(null); go(stepAt(event)); }}
        onPointerMove={(event) => { if (dragging.current) go(stepAt(event)); }}
        onPointerUp={() => { dragging.current = false; }}
        onPointerCancel={() => { dragging.current = false; }}
      >
        {/* The night's blue under the whole track: in a change of kind the day's amber over it goes out and comes back at its new hours, and the track is never gone (src/ui/type/css.ts, .dipBar). */}
        {track !== TRACK_NIGHT && <span className={styles.at} style={{ left: xOf(0), width: xOf(STEPS) - xOf(0), top: px(at.track), height: px(at.trackHeight), borderRadius: px(at.trackHeight), background: TRACK_NIGHT }} data-track-night="" />}
        <span className={styles.at} style={{ left: xOf(0), width: xOf(STEPS) - xOf(0), top: px(at.track), height: px(at.trackHeight), borderRadius: px(at.trackHeight), background: track }} data-track="" />
        {Array.from({ length: STEPS + 1 }, (_, k) => (
          <span
            key={k}
            className={styles.at}
            style={{ left: xOf(k) + px(at.tickFrom), top: px(at.ticks), width: px(1), height: px(k % at.every === 0 ? at.tall : at.tick), background: k > last ? TICK_DIM : k % at.every === 0 ? TICK_TALL : TICK }}
            data-tick={k}
          />
        ))}
        <span className={styles.knob} style={{ left: xOf(step), top: px(middle), width: px(at.knob), height: px(at.knob), boxShadow: `0 0 0 ${px(((at.halo - at.knob) / 2) * (1 + KNOB_SWELL.by * swell))}px ${KNOB_HALO}` }} data-knob="" data-knob-swell={swell > 0 ? Math.floor(swell * 1000 + 0.5) / 1000 : undefined} />
        {labels.map((label) => (
          <span key={label.step} className={`${styles.barLabel} ${typeClass('label', { lit: label.step === step })}`} style={{ left: xOf(label.step), top: px(at.labels), opacity: label.step > last ? PAST_LAST : undefined, ...ONE }} data-bar-label={label.step} data-dip={label.step === 0 ? 'same' : undefined}>{label.text}</span>
        ))}
      </span>
    </span>
  );
}
