// Screens 9 to 12, the Map (kit/spec/SCREENS.md, section 4): one live map
// with four layers. This file gives its type and its controls: the title
// block, the layer row, the legend, the headline block and the time bar.
// The slab, the weather on it and the storm cells are the world's.

import { copy } from '../copy';
import { TYPE_ROLES, TYPE_WHITE_VARIABLE } from '../type';
import { typeClass } from '../type';
import type { ScreenDefinition, ScreenPart } from './contract';
import styles from './group3/group3.module.css';
import { barLabels, dayRuns, LAYER_ORDER, LayerRow, Legend, mapTitle, stampWords, stepSpoken, TimeBar, TitleBlock, trackPaint } from './group3/map';
import { MAP_HEADLINE_TRACKING_EM, MAP_PLACES, STEPS, type Layer } from './group3/mapPlaces';
import type { Group3Layout } from './group3/places';

/** The page's name, there to be read aloud; the headline block under it is what is seen. */
const HIDDEN = { position: 'absolute', width: 1, height: 1, overflow: 'hidden', clipPath: 'inset(50%)', margin: 0 } as const;
const ONE = { lineHeight: 1 } as const;
/** The pitch of the lines of a line that wraps under the headline (iPhone), as a share of its size. */
const LINE_PITCH = 1.36;

const map: ScreenDefinition = {
  route: 'map',
  title: copy.screen.map,
  standIn: false,
  // The Short layout is not built: the frame draws its plain block there.
  not: ['short'],
  parts(props) {
    const { frame, address, values, state, nav, time } = props;
    const layout: Group3Layout = frame.layout === 'desktop' || frame.layout === 'ipad' ? frame.layout : 'iphone';
    const phone = layout === 'iphone';
    const at = MAP_PLACES[layout];
    const px = (n: number): number => frame.px(n);
    const layer: Layer = LAYER_ORDER.includes(address.layer) ? address.layer : 'rain';
    const clock = values.get('place.time')?.text;
    const date = values.get('place.date')?.text;
    const step = state.bare ? 0 : Math.max(0, Math.min(STEPS, address.step));

    // The headline block: the stamp, then the headline and the line, which speak of now and are hidden away from step 0.
    const stamp = state.bare ? undefined : stampWords(step, clock, date);
    const said = state.slot === 'headline' && state.words.length > 0;
    const headline = said ? state.words[0] : step === 0 && !state.bare ? values.get('map.headline')?.text : undefined;
    const line = said ? state.words[1] : step === 0 && !state.bare ? values.get('map.line')?.text : undefined;
    // The words of a state are marked for the slot they stand in (SCREENS.md 5).
    const marked = said ? { 'data-state-words': 'headline' } : {};
    const label = TYPE_ROLES.label.size[layout];
    // The line under the headline measures as the `line` role on the pictures (15, 15 and 13 px, weight 500), in the body's share of white.
    const body = TYPE_ROLES.line.size[layout];
    const lineWhite = { [TYPE_WHITE_VARIABLE]: TYPE_ROLES.body.white };
    const words = phone ? (
      <span style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-start' }} data-map-headline="">
        <span className={typeClass('label', { lit: true })} style={{ marginTop: px(at.headline.stamp), minHeight: px(label), ...ONE }} data-map-stamp="">{stamp}</span>
        {headline !== undefined ? <p className={`${styles.headline} ${typeClass('headline')}`} style={{ marginTop: px(at.headline.headline - at.headline.stamp - label), maxWidth: px(at.headline.measure ?? 0), letterSpacing: `${MAP_HEADLINE_TRACKING_EM}em` }} data-map-words="" {...marked}>{headline}</p> : null}
        {line !== undefined ? <p className={`${styles.words} ${typeClass('line')}`} style={{ marginTop: px((at.headline.afterHeadline ?? 0) - (body * (LINE_PITCH - 1)) / 2), lineHeight: LINE_PITCH, ...lineWhite }} data-map-line="" {...marked}>{line}</p> : null}
      </span>
    ) : (
      <span className={styles.block} data-map-headline="">
        {stamp !== undefined ? <span className={`${styles.row} ${typeClass('label', { lit: true })}`} style={{ marginTop: px(at.headline.stamp), ...ONE }} data-map-stamp="">{stamp}</span> : null}
        {headline !== undefined ? <span className={`${styles.row} ${typeClass('headline')}`} style={{ marginTop: px(at.headline.headline), letterSpacing: `${MAP_HEADLINE_TRACKING_EM}em`, ...ONE }} data-map-words="" {...marked}>{headline}</span> : null}
        {line !== undefined ? <span className={`${styles.row} ${typeClass('line')}`} style={{ marginTop: px(at.headline.line), ...lineWhite, ...ONE }} data-map-line="" {...marked}>{line}</span> : null}
      </span>
    );
    const room = frame.area.width / frame.s;
    const parts: ScreenPart[] = [
      {
        name: 'headline',
        title: true,
        at: { x: at.headline.left, y: at.headline.top, width: at.headline.width === undefined ? undefined : Math.min(at.headline.width, room - 2 * at.headline.left), from: ['left', phone ? 'top' : 'bottom'] },
        content: (
          <>
            <h1 style={HIDDEN}>{copy.screen.map}</h1>
            {words}
          </>
        ),
      },
    ];
    if (frame.layout === 'glance') return parts;

    parts.push({
      name: 'place',
      at: { x: at.title.left, y: at.title.top, from: ['left', 'top'] },
      content: <TitleBlock title={mapTitle(address.view, phone, values.get('place.state'))} date={date} at={at.title} px={px} />,
    });
    parts.push({
      name: 'layer-row',
      role: 'tablist',
      spoken: copy.readAloud.layerRow,
      at: { x: at.row.left, y: at.row.top, from: ['left', phone ? 'bottom' : 'top'] },
      content: <LayerRow lit={layer} onLayer={(next) => nav.set({ layer: next })} at={at.row} size={TYPE_ROLES.rowWord.size[layout]} px={px} />,
    });
    parts.push({
      name: 'own:legend',
      at: { x: at.legend.left, y: at.legend.top, from: ['left', 'top'] },
      content: <Legend layer={layer} at={at.legend} px={px} />,
    });

    // The time bar. On a phone narrower than the reference frame it keeps its margins and closes up its steps.
    const width = phone ? Math.min(at.bar.width, room - 2 * at.bar.left) : at.bar.width;
    const hours = values.count('hour');
    const last = state.bare ? 0 : hours > 0 ? Math.min(STEPS, hours) : STEPS;
    parts.push({
      name: 'time-bar',
      at: { x: at.bar.left, y: at.bar.top, width, height: at.bar.height, from: ['left', 'bottom'] },
      content: (
        <TimeBar
          at={at.bar}
          width={width}
          px={px}
          step={Math.min(step, last)}
          last={last}
          labels={barLabels(clock, at.bar.every)}
          track={trackPaint(dayRuns(values.get('place.time'), values.get('sun.rise'), values.get('sun.set'), clock))}
          spoken={stepSpoken(step, clock, date)}
          motionBars={time.motionBars}
          onStep={(next) => nav.set({ step: next }, 'replace')}
        />
      ),
    });
    return parts;
  },
};

export default map;
