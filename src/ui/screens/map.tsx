// Screens 9 to 12, the Map (kit/spec/SCREENS.md, section 4): one live map
// with four layers. This file gives its type and its controls: the title
// block, the layer row, the legend, the headline block and the time bar.
// The slab, the weather on it and the storm cells are the world's.

import { Fragment } from 'react';

import { loadConfig } from '../../core/config';
import { mapCityPoints, mapViewOf } from '../../scenes/map/chips';
import { copy } from '../copy';
import { limitUnder } from '../frame/ink';
import { labelWide, roleHigh, roleWide } from '../frame/typeBox';
import { LAYOUT_RULES, type FrameLayout } from '../layout/layout';
import { HEADLINE_LINE_WHITE, TYPE_ROLES, TYPE_WHITE_VARIABLE } from '../type';
import { typeClass } from '../type';
import type { ScreenDefinition, ScreenPart, Values } from './contract';
import { balancedLines, sentenceLines, chipRoom, group3Layout, MAP_HEAD_PITCH, MAP_LINE_PITCH, mapBlockPlaces, mapNoteTop } from './group3/chipRoom';
import { mapStepAlone } from '../../motion/mover';
import { CHIP_CROSS_BEATS, CHIP_TURN_SHARE, SLAB_TRAVELLER, mapLayerAlone, sameSeat, chipOver, chipParts, chipWords, chipsWithLand, citiesNamed, crossFade, isTornado, placeChips, stormCity, stormCityNamed, type ChipCross, type ChipKind, type ChipWords, type ChipsInput } from './group3/chips';
import { chipsNow, type ChipsHeld } from './group3/chipRest';
import styles from './group3/group3.module.css';
import { dayRuns, LAYER_ORDER, LayerRow, Legend, mapSpoken, mapTitle, rainFile, stampWords, stepLabels, stepSpoken, TimeBar, TitleBlock, trackPaint } from './group3/map';
import { MAP_HEADLINE_TRACKING_EM, MAP_PLACES, STEPS, VIEW_WIDE, type Layer } from './group3/mapPlaces';
import type { Group3Layout } from './group3/places';
import { placePointers, pointerParts } from './group3/pointers';
import { moved, partShown } from './shared/move';
import { textSizeNow } from './shared/textSize';

/** The heavier of the two measured weights stands in for the headline's own 560 where its lines are broken (iPhone 09 to 12). */
const HEADLINE_MEASURED = 600;
/** The page's name, there to be read aloud; the headline block under it is what is seen. */
const HIDDEN = { position: 'absolute', width: 1, height: 1, overflow: 'hidden', clipPath: 'inset(50%)', margin: 0 } as const;
const ONE = { lineHeight: 1 } as const;
/** The pitch of the lines of a line that wraps under the headline (iPhone), as a share of its size. */
const LINE_PITCH = MAP_LINE_PITCH;

/**
 * The chips' placing that stands, from one frame to the next (`group3/chipRest.ts`), kept by the app's own
 * navigation: `parts` is called outside a component in a test, so it keeps no hook.
 */
const HELD = new WeakMap<object, ChipsHeld>();

const map: ScreenDefinition = {
  route: 'map',
  title: copy.screen.map,
  standIn: false,
  parts(props) {
    const { frame, address, values, state, nav, time } = props;
    const layout: Group3Layout = group3Layout(frame);
    const phone = layout === 'iphone';
    const short = frame.layout === 'short';
    const at = MAP_PLACES[layout];
    /** Short: the width of the text in the left column. */
    const column = LAYOUT_RULES.short.column - frame.margin;
    const px = (n: number): number => frame.px(n);
    const layer: Layer = LAYER_ORDER.includes(address.layer) ? address.layer : 'rain';
    const clock = values.get('place.time')?.text;
    const date = values.get('place.date')?.text;
    const step = state.bare ? 0 : Math.max(0, Math.min(STEPS, address.step));

    // The headline block: the stamp, then the headline and the line, which speak of now and are hidden away from step 0.
    // The rain file at NOW (R49, ruling D123): the value source names its form, the screen reads no clock.
    const file = layer === 'rain' ? rainFile(values.updated?.('rain')) : undefined;
    const stamp = state.bare ? undefined : stampWords(step, clock, date, file);
    const said = state.slot === 'headline' && state.words.length > 0;
    const headline = said ? state.words[0] : step === 0 && !state.bare ? values.get('map.headline')?.text : undefined;
    const line = said ? state.words[1] : step === 0 && !state.bare ? values.get('map.line')?.text : undefined;
    // A note of `source-down` (SCREENS.md R49: "A note of `source-down` on the Map is the last line of the headline block"; DATA 12.1:
    // "Warnings unavailable", "Radar unavailable", "Rain map unavailable"). The frame hands it (src/ui/frame/states.ts); until Dec 11,
    // 2026 the Map drew none, so a visitor was never told (DATA's line of 6:36 PM MT that day).
    const note = state.bare || state.note === null ? undefined : state.note;
    // The words of a state are marked for the slot they stand in (SCREENS.md 5).
    const marked = said ? { 'data-state-words': 'headline' } : {};
    const label = TYPE_ROLES.label.size[layout];
    // The line under the headline measures as the `line` role on the pictures (15, 15 and 13 px, weight 500), at the share of white the pictures set it (HEADLINE_LINE_WHITE).
    const body = TYPE_ROLES.line.size[layout];
    const lineWhite = { [TYPE_WHITE_VARIABLE]: HEADLINE_LINE_WHITE };
    // Where the blocks stand: the same places the chips keep clear of. Short: the same blocks in the frame's own px.
    const place = mapBlockPlaces(frame, { headline, line, note });
    // Desktop and iPad: a headline or a line of more lines than one (`mapBlockPlaces`). Its first line stands where the one line does in the block.
    const heads = place.headLines;
    const lines = place.lineLines;
    const down = place.headDown + place.lineDown;
    const many = (all: string[], top: number, high: number, pitch: number) => ({
      style: { marginTop: px(top - (high * (pitch - 1)) / (2 * pitch * (all.length - 1))), lineHeight: pitch, flexDirection: 'column', alignItems: 'flex-start' } as const,
      children: all.map((words, n) => <span key={n} style={{ display: 'block' }}>{words}</span>),
    });
    const headMany = heads.length > 1 ? many(heads, at.headline.headline, place.headDown, MAP_HEAD_PITCH) : null;
    const lineMany = lines.length > 1 ? many(lines, at.headline.line + place.headDown, place.lineDown, MAP_LINE_PITCH) : null;
    // A line of two sentences that wraps on a phone breaks between them, so no town stands alone on the second line.
    // Measured at the text size in hand: a sentence that fits a row at the size 1 and not at a larger one is not kept
    // whole there, or it would wrap inside itself and the line would take a row more than the legend stands under.
    const lineRoom = phone && !short ? place.headline.width ?? at.headline.width : undefined;
    const whole = line === undefined || lineRoom === undefined ? null : sentenceLines(line, body * textSizeNow(), lineRoom);
    const words = phone ? (
      <span style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-start' }} data-map-headline="">
        <span className={typeClass('label', { lit: true })} style={{ marginTop: px(at.headline.stamp), minHeight: px(label), ...ONE }} data-map-stamp="">{stamp}</span>
        {headline !== undefined ? <p className={`${styles.headline} ${typeClass('headline')}`} style={{ marginTop: px(at.headline.headline - at.headline.stamp - label), maxWidth: short ? column : px(at.headline.measure ?? 0), letterSpacing: `${MAP_HEADLINE_TRACKING_EM}em` }} data-map-words="" {...marked}>{short || at.headline.measure === undefined ? headline : balancedLines(headline, TYPE_ROLES.headline.size[layout], HEADLINE_MEASURED, at.headline.measure).map((words, n, all) => <span key={n} style={{ display: 'block', whiteSpace: 'nowrap' }} data-map-words-line="">{n + 1 < all.length ? `${words} ` : words}</span>)}</p> : null}
        {line !== undefined ? <p className={`${styles.words} ${typeClass('line')}`} style={{ marginTop: px((at.headline.afterHeadline ?? 0) - (body * (LINE_PITCH - 1)) / 2), lineHeight: LINE_PITCH, ...lineWhite }} data-map-line="" {...marked}>{whole === null ? line : whole.map((sentence, n) => <Fragment key={n}>{n > 0 ? ' ' : null}<span style={{ display: 'inline-block' }} data-map-line-sentence="">{sentence}</span></Fragment>)}</p> : null}
        {note !== undefined ? <span className={typeClass('body')} style={{ marginTop: px(TYPE_ROLES.body.size[layout] * (LINE_PITCH - 1)), ...ONE }} data-state-note="">{note}</span> : null}
      </span>
    ) : (
      <span className={styles.block} data-map-headline="">
        {stamp !== undefined ? <span className={`${styles.row} ${typeClass('label', { lit: true })}`} style={{ marginTop: px(at.headline.stamp), ...ONE }} data-map-stamp="">{stamp}</span> : null}
        {headline === undefined ? null : headMany ? <span className={`${styles.row} ${typeClass('headline')}`} style={{ ...headMany.style, letterSpacing: `${MAP_HEADLINE_TRACKING_EM}em` }} data-map-words="" {...marked}>{headMany.children}</span> : <span className={`${styles.row} ${typeClass('headline')}`} style={{ marginTop: px(at.headline.headline), letterSpacing: `${MAP_HEADLINE_TRACKING_EM}em`, ...ONE }} data-map-words="" {...marked}>{headline}</span>}
        {line === undefined ? null : lineMany ? <span className={`${styles.row} ${typeClass('line')}`} style={{ ...lineMany.style, ...lineWhite }} data-map-line="" {...marked}>{lineMany.children}</span> : <span className={`${styles.row} ${typeClass('line')}`} style={{ marginTop: px(at.headline.line + place.headDown), ...lineWhite, ...ONE }} data-map-line="" {...marked}>{line}</span>}
        {note !== undefined && !phone ? <span className={`${styles.row} ${typeClass('body')}`} style={{ marginTop: px(mapNoteTop(layout, { headline, line }) + down), ...ONE }} data-state-note="">{note}</span> : null}
      </span>
    );
    const parts: ScreenPart[] = [
      {
        name: 'headline',
        title: true,
        at: place.headline,
        // The box of its type, for the scene's shade (`block`, contract.ts): the stamp, the headline and the line, from 1.5 px over the block.
        // On a phone the block is as wide as it is set and the line may take two lines, as the chips' room has it.
        block: {
          ...(phone
            ? { y: -1.5, width: place.headline.width ?? at.headline.width ?? 0, height: 1.5 + (headline === undefined && line === undefined ? at.headline.stamp + roleHigh('label', layout) : at.headline.line + 2 * body * LINE_PITCH) + (note !== undefined ? TYPE_ROLES.body.size[layout] * LINE_PITCH : 0) }
            : {
                y: -1.5,
                width: Math.max(labelWide(stamp, layout), ...heads.map((words) => roleWide(words, 'headline', layout)), ...lines.map((words) => roleWide(words, 'line', layout)), roleWide(note, 'body', layout)),
                height: 1.5 + down + (note !== undefined ? mapNoteTop(layout, { headline, line }) + roleHigh('body', layout) : line !== undefined ? at.headline.line + roleHigh('line', layout) : headline !== undefined ? at.headline.headline + roleHigh('headline', layout) : at.headline.stamp + roleHigh('label', layout)),
              }),
          // The stamp is lit; the line under the headline is the pictures' 88% (HEADLINE_LINE_WHITE).
          limit: limitUnder('label.lit', headline !== undefined ? 'headline' : null, line !== undefined ? HEADLINE_LINE_WHITE : null, note !== undefined ? 'body' : null),
        },
        content: (
          <>
            <h1 style={HIDDEN}>{copy.screen.map}</h1>
            {words}
          </>
        ),
      },
    ];
    if (frame.layout === 'glance') return parts;

    const title = mapTitle(titleView(address.view, phone, frame), phone, values.get('place.state'));
    parts.push({
      name: 'place',
      at: place.title,
      // The view's name over the date, from 5 px over the block: the name's line stands over its own top.
      block: { y: -5, width: Math.max(roleWide(title, 'title', layout), roleWide(date, 'body', layout)), height: 5 + at.title.date + roleHigh('body', layout), limit: limitUnder('title', 'body') },
      content: <TitleBlock title={title} date={date} at={at.title} px={px} map={mapSpoken(title, layer)} />,
    });
    parts.push({
      name: 'layer-row',
      role: 'tablist',
      spoken: copy.readAloud.layerRow,
      at: place.row,
      // The four words and the lit word's rule.
      block: { y: -1, width: LAYER_ORDER.reduce((sum, word) => sum + roleWide(copy.layer[word], 'rowWord', layout), 0) + (LAYER_ORDER.length - 1) * at.row.gap, height: 1 + at.row.rule + 2, limit: limitUnder('rowWord.lit', 'rowWord') },
      content: <LayerRow lit={layer} onLayer={(next) => nav.set({ layer: next })} at={at.row} size={TYPE_ROLES.rowWord.size[layout]} px={px} />,
    });
    parts.push({
      name: 'own:legend',
      at: place.legend,
      // The bar over its labels.
      block: { width: at.legend.width, height: at.legend.labels + roleHigh('label', layout), limit: limitUnder('label') },
      content: <Legend layer={layer} at={at.legend} px={px} />,
    });

    // The time bar. On a phone narrower than the reference frame it keeps its margins and closes up its steps.
    const width = place.barWidth;
    const hours = values.count('hour');
    const last = state.bare ? 0 : hours > 0 ? Math.min(STEPS, hours) : STEPS;
    parts.push({
      name: 'time-bar',
      at: place.bar,
      // The step in view is lit; the others are the label's own ink.
      block: { limit: limitUnder('label.lit', 'label') },
      content: (
        <TimeBar
          at={at.bar}
          width={width}
          px={px}
          step={Math.min(step, last)}
          last={last}
          labels={stepLabels((name) => values.get(name), at.bar.every)}
          track={trackPaint(dayRuns(values.get('place.time'), values.get('sun.rise'), values.get('sun.set'), clock))}
          spoken={stepSpoken(step, clock, date)}
          motionBars={time.motionBars}
          reduced={props.reducedMotion}
          // No connection: the Map does not play (SCREENS.md 5, row `offline`), with stored data or with none.
          held={state.name === 'offline'}
          onStep={(next) => nav.set({ step: next }, 'replace')}
        />
      ),
    });

    // The chips (section 4, R24): a dot on each city the view holds, at the stage's own point, and its label
    // where it stands clear. A state that bares the screen shows none.
    if (!state.bare) {
      const title = mapTitle(titleView(address.view, phone, frame), phone, values.get('place.state'));
      const format = { layout: frame.layout, width: frame.W, height: frame.H };
      const scale = phone ? Math.max(1, frame.s) : frame.s;
      /**
       * The chips' placing for one set of values: the cities, the warned ones and the words are the values' own. The Map's own
       * values place the chips that stand; in a change of kind the other end's values place the chips of the other side.
       */
      const placerOf = (values: Values) => {
        const given = values;
        const points = mapCityPoints({ config: loadConfig(), format, address, values });
        // The warned cities are the ones the stage anchors on their storm's point; a stage that names none leaves it to the storm's gust among the cities' values.
        const anchored = points.filter((point) => 'storm' in point && point.storm === true).map((point) => point.id);
        const fallback = anchored.length === 0 ? stormCity(values) : null;
        // The storm's own city, where the values name it (`storm.city`): its chip alone carries the storm's words, whatever city the stage anchors. Absent, the older rule stands.
        const named = stormCityNamed(values);
        // Whether a city is warned at NOW; away from step 0 no chip carries the storm's words.
        const warnedNow = (id: string): boolean => (named !== null ? id === named : anchored.includes(id) || id === fallback);
        const warned = (id: string): boolean => step === 0 && warnedNow(id);
        // The words of NOW, which the headline block shows at step 0 alone and whose cities are placed first at every step.
        const headlineNow = values.get('map.headline')?.text;
        const lineNow = values.get('map.line')?.text;
        /** The chips' placing at a step of the time bar: the step in view, and in a step's cross the step left. */
        const placingAt = (at: number, values: Values = given, of: Layer = layer): ChipsInput => {
          // The cities are the values' own: another layer's words may name a city this one's do not.
          const pointsAt = of === layer ? points : mapCityPoints({ config: loadConfig(), format, address, values });
          // The rain file's form stands in the stamp on Rain alone: the room of another layer's chips is that layer's.
          const fileOf = of === layer ? file : of === 'rain' ? rainFile(values.updated?.('rain')) : undefined;
          const warnedAt = (id: string): boolean => at === 0 && warnedNow(id);
          // The violet dot and its leader stand on Rain, where the chip speaks of the storm's end; on Wind the chip keeps a city's look and carries the storm's gust.
          const kindAt = (id: string): ChipKind => (id === address.place ? 'selected' : warnedAt(id) && of === 'rain' ? 'storm' : 'plain');
          // Away from step 0 a chip shows its forecast value for that step or no value: the values hand a city's fields by the step (kit/spec/DATA.md 7.6), and a field they do not hand leaves the name alone.
          const wordsAt = (id: string): ChipWords | undefined => chipWords(of, id, values, kindAt(id), warnedAt(id), at);
          const headlineAt = said ? state.words[0] : at === 0 ? values.get('map.headline')?.text : undefined;
          const lineAt = said ? state.words[1] : at === 0 ? values.get('map.line')?.text : undefined;
          const roomAt = chipRoom(frame, { title, date, stamp: stampWords(at, clock, date, fileOf), headline: headlineAt, line: lineAt, note });
          // A step of the time bar (D516): the towns shown at NOW are taken first, so the count drops none of them; then the rest, to the cap.
          let first: string[] | undefined;
          if (at !== 0) {
            const kindNow = (id: string): ChipKind => (id === address.place ? 'selected' : warnedNow(id) && of === 'rain' ? 'storm' : 'plain');
            const roomNow = chipRoom(frame, { title, date, stamp: stampWords(0, clock, date, fileOf), headline: headlineNow, line: lineNow, note });
            first = placeChips({ layout, scale, points: pointsAt, words: (id) => chipWords(of, id, values, kindNow(id), warnedNow(id), 0), kind: kindNow, ...roomNow, named: citiesNamed(values, [headlineNow, lineNow]) })
              .map((chip) => chip.id);
          }
          // A city the headline or the line names gets its chip (the lead's order of 5:09 PM MT, Dec 11, 2026): at NOW, where those words stand.
          return { layout, scale, points: pointsAt, words: wordsAt, kind: kindAt, ...roomAt, first, named: at === 0 ? citiesNamed(values, [headlineAt, lineAt]) : undefined };
        };
        return { points, warned, placingAt };
      };
      const { points, warned, placingAt } = placerOf(props.values);
      // Moving the map (section 4): the placing stands while the view moves and is worked out again when it has rested half a beat.
      const room = chipRoom(frame, { title, date, stamp, headline, line, note });
      const now = chipsNow(HELD.get(nav) ?? null, placingAt(step), [frame.layout, frame.W, frame.H, layer, step, address.place].join(' '), address.view ?? '', time.motionBars);
      // A step of the time bar (MOTION 8.2, City chips): in the first quarter beat of the step's move the chips of the step left
      // stand under the new ones. A number, its unit and the note cross inside a chip that stays; a chip that comes or goes fades whole.
      // The values of one address hold one step: the step left is read from the same values at that step (`Values.step`).
      const stepping = props.move && mapStepAlone(props.move.from, props.move.to) && props.move.to.step === address.step && props.move.state.beat < CHIP_CROSS_BEATS ? props.move : null;
      const left = stepping ? Math.max(0, Math.min(STEPS, stepping.from.step)) : step;
      const before = stepping && left !== step ? values.step?.(left) : undefined;
      const stepCross: ChipCross | undefined = stepping && before ? { share: Math.max(0, stepping.state.beat / CHIP_CROSS_BEATS), was: placeChips(placingAt(left, before)) } : undefined;
      // A change of layer (tab to tab): the face turns at the move's half, and the chips of the layer left stood one frame and
      // were gone the next, a chip's glass at another width (the type seat's find, Dec 11, 2026). In the quarter beat after the
      // turn they cross as at a step: the words after the name cross inside a chip that stays and its glass eases to the new
      // width; a chip only one of the two layers has fades whole.
      const turned = props.move && props.move.move.name === 'tab-to-tab' && mapLayerAlone(props.move.from, props.move.to) && props.move.to.layer === address.layer ? props.move : null;
      const sinceTurn = turned ? turned.state.beat - turned.move.lengthBeats * CHIP_TURN_SHARE : -1;
      const layerLeft: Layer | null = turned && LAYER_ORDER.includes(turned.from.layer) ? turned.from.layer : null;
      // A city's note is handed by the layer of the address (`Values.layer`): the layer left is read from its own values.
      const onLeft = layerLeft !== null && sinceTurn >= 0 && sinceTurn < CHIP_CROSS_BEATS ? values.layer?.(layerLeft) : undefined;
      const cross: ChipCross | undefined = stepCross ?? (layerLeft !== null && onLeft ? { share: sinceTurn / CHIP_CROSS_BEATS, was: placeChips(placingAt(step, onLeft, layerLeft)) } : undefined);
      // A change of kind (the type seat's find, Dec 11, 2026: at the move's half a chip's glass changed its width in one frame
      // and a chip only one of the two kinds has came or went in one frame). The frame draws one side at a time and a chip's
      // words dip about the half (`partShown`). By the same curve: on the side left a chip the other side does not have goes
      // whole with the words; on the side arrived at such a chip comes whole with them, and the glass of a chip both sides
      // have eases from the width left as its new words come.
      const kindMove = props.move && props.move.state.running && !props.move.state.done && props.move.from.route === 'map' && props.move.to.route === 'map'
        && props.move.from.kind !== props.move.to.kind ? props.move : null;
      const kindLeft = kindMove !== null && address.kind === kindMove.from.kind;
      const otherEnd = kindMove ? (kindLeft ? kindMove.to : kindMove.from) : null;
      const dip = kindMove ? partShown(kindMove, address, 'chip:') : 1;
      const onOther = otherEnd && dip < 1 && cross === undefined ? values.kind?.(otherEnd.kind, otherEnd.time, otherEnd.place) : undefined;
      const others = onOther ? placeChips(placerOf(onOther).placingAt(step)) : undefined;
      const kindCross: ChipCross | undefined = others && !kindLeft ? { share: dip, was: others, bare: true } : undefined;
      const alone = others ? { share: dip, fresh: now.chips.filter((chip) => !others.some((other) => sameSeat(other, chip))).map((chip) => chip.id), leaving: [] } : undefined;
      HELD.set(nav, now.held);
      const storms = values.ids('storm');
      // The chips come and go with the land (the stage's line of 4:38 PM MT, Dec 11, 2026: on Now to Map the chips stood at their
      // rest places while the land still rose). They do not slide yet: the stage hands no point inside a move.
      const slab = props.move && props.move.state.running && props.move.from.route !== props.move.to.route ? props.move.state.travels.find((one) => one.name === SLAB_TRAVELLER) : undefined;
      const withLand = chipsWithLand(slab?.place, props.move?.to.route === 'map');
      const riding = (list: ScreenPart[]): ScreenPart[] =>
        withLand >= 1 ? list : list.map((part) => ({ ...part, content: <span style={{ display: 'block', opacity: withLand }} data-chip-ride={Math.floor(withLand * 1000 + 0.5) / 1000}>{part.content}</span> }));
      parts.push(
        ...riding(chipParts(
          now.chips,
          layout,
          scale,
          // On Desktop a chip under the pointer shows its note: the pointer is the runtime's to say, never the browser's hover.
          // The note opens and closes with the hover the runtime tells of the chip.
          (id) => (frame.layout === 'desktop' ? chipOver(props.touch?.read(`chip:${id}`)) : 0),
          (chip) => {
            // A storm chip opens Storm; the selected chip opens Now; any other makes its city the place in view, and the map stays open.
            if (chip.words.opensStorm) nav.go('storm', storms.length > 0 ? { storm: storms[0] } : undefined);
            else if (chip.kind === 'selected') nav.go('now');
            else nav.set({ place: chip.id });
          },
          cross ? crossFade(cross, now.chips) : alone ?? now.fade,
          { bars: time.motionBars, reduced: props.reducedMotion, seed: loadConfig().seed },
          cross ?? kindCross,
          room,
        )),
      );
      // The storm pointers (R25): a warned storm the view does not hold, at the edge of the map nearest to it, clear of the blocks and of the chips that stand.
      // Pressed, the view's middle goes to the storm and the view keeps its width; the address holds a hundredth of a degree.
      if (storms.length > 0) {
        const outside = points.flatMap((point) => {
          const name = warned(point.id) && !point.inFrame ? values.get(`city[${point.id}].name`)?.text : undefined;
          return name === undefined ? [] : [{ id: point.id, x: point.x, y: point.y, name }];
        });
        const pointers = placePointers({ layout, scale, frame: { width: frame.W, height: frame.H }, storms: outside, keepOut: [...room.keepOut, ...now.chips.map((chip) => chip.body)], within: room.within });
        // A hurricane's warning is read aloud as what it is (the data's line, Dec 11, 2026; as the storm chip's note is, ./group3/chips.tsx).
        const event = values.get('storm.event'), hurricane = typeof event?.raw === 'string' && /hurricane/i.test(event.raw);
        const warning = isTornado(event) ? copy.readAloud.warning.tornado : hurricane ? copy.readAloud.warning.hurricane : copy.readAloud.warning.severeThunderstorm;
        const hundredth = (n: number): number => Math.floor(n * 100 + 0.5) / 100;
        parts.push(
          ...pointerParts(pointers, layout, scale, (pointer) => copy.readAloud.stormPointer(warning, pointer.name), (pointer) => {
            const storm = points.find((point) => point.id === pointer.id);
            if (storm) nav.set({ view: [storm.latDeg, storm.lonDeg, mapViewOf(address.view, format, loadConfig()).widthDeg].map(hundredth).join(',') });
          }),
        );
      }
    } else {
      HELD.delete(nav);
    }
    return parts;
  },
};

/**
 * The view the title reads (R22: "the title follows the view"): the address's own. With none written, a phone opens on the region
 * round the place in view; on a phone lower than the reference frame the land stands smaller and the opening view is wider
 * (`shortPhone`, src/scenes/map/chips.ts), and where it is as wide as `VIEW_WIDE` the title reads that view, so it says the
 * lower 48 that are seen and not a region of them.
 */
export function titleView(view: string | null, phone: boolean, frame: FrameLayout): string | null {
  if (view !== null || !phone) return view;
  const open = mapViewOf(null, { layout: frame.layout, width: frame.W, height: frame.H }, loadConfig());
  return open.widthDeg >= VIEW_WIDE ? [open.latDeg, open.lonDeg, open.widthDeg].map((one) => Math.floor(one * 100 + 0.5) / 100).join(',') : null;
}

export default moved(map);
