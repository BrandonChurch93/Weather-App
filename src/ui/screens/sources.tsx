// The Sources page (kit/spec/SCREENS.md 4): the title and the credit lines of
// kit/spec/DATA.md 12.4, every one, in that file's order and word for word.
// A page of type: it needs no data and shows in every state.
import { typeClass } from '../type';
import { copy } from '../copy';
import { roleHigh, roleWide } from '../frame/typeBox';
import type { ScreenDefinition, ScreenPart, ScreenProps } from './contract';
import { T } from './shared/Type';
import { moved } from './shared/move';
import { SHEET, SHEET_EDGE, SHEET_GLASS } from './group3/places';
import styles from './sources.module.css';

const TOP = { desktop: 124, ipad: 118, iphone: 120 } as const;
const COLUMN = 560;
/** The room from the title's top to the first line, and between paragraphs, reference px. */
const UNDER_TITLE = 40;
const BETWEEN = 12;
/** One line of the credits: the body's 15 px on 1.4. */
const LINE = 21;
/**
 * The page's sheet: the dark glass of the Warning sheet (group3/places.ts, read from Desktop 14) under the title and
 * the credits. The lines run from the title to the foot and cross the horizon's bright band, where the scene's shade
 * does not bring the ground under the body's ink: MEASURED on main 0cc3ef16 at frame 600 with tests/type-ground.mjs,
 * the 95th percentile under "Licence - Canada;" on iPad 0.359 and under "Austria terrain data" on Desktop 0.253,
 * against the ink's 0.115 (2.10 and 2.70 to 1). Reference px. Desktop and iPad: the Warning sheet's own top and
 * pad, its left edge on the margin, its foot on the lower margin. iPhone and Short: the sheet stands `out` px outside
 * the margin each side and `over` px above the title, so the words keep the margin.
 */
const SHEET_TOP = 108;
const NARROW = { out: 12, over: 16, down: 8, under: 8 } as const;

/** Ruling D17: the moon's credit shows only while NASA's file is the one used. It is not in the repo yet (ASSETS.md); the day it is, this turns true. */
export const NASA_MOON_IN_USE = false;

/** The credit lines, one paragraph each; the terrain credit is one paragraph of its own lines. */
export function creditLines(): string[][] {
  const c = copy.credit;
  return [[c.weatherService], [c.spaceWeather], [c.census], [c.stateLines], [...c.terrainTiles], [c.naturalEarth], [c.astronomyEngine], [c.stars], ...(NASA_MOON_IN_USE ? [[c.moon]] : [])];
}

/** The sheet's edge, and under it on the wide layouts its shadow. */
export function sheetShadow(wide: boolean): string {
  return wide ? `inset 0 0 0 1px ${SHEET_EDGE}, 0 24px 60px rgb(0 0 0 / 0.35)` : `inset 0 0 0 1px ${SHEET_EDGE}`;
}

function parts(props: ScreenProps): ScreenPart[] {
  const { frame, values } = props;
  const layout = frame.layout;
  const s = frame.s;
  const wide = layout === 'desktop' || layout === 'ipad';
  const look = SHEET[wide ? layout : 'iphone'];
  const pad = look.pad * s;
  // The sheet's corner, then the title's inside it.
  const sheetX = wide ? frame.x(frame.reference.margin) : frame.margin - NARROW.out * s;
  // Glance has the title alone and no sheet: it keeps its place.
  const down = layout === 'glance' ? NARROW.over : NARROW.down;
  const sheetY = wide ? frame.y(SHEET_TOP) : (layout === 'iphone' ? frame.y(TOP.iphone) : frame.top + (layout === 'short' ? 56 : 0)) + (down - NARROW.over) * s;
  const x = wide ? sheetX + pad : frame.margin;
  const y = wide ? sheetY + pad : sheetY + NARROW.over * s;
  const title: ScreenPart = { name: 'title', at: { x, y, space: 'frame' }, title: true, block: { y: -3 * s, width: roleWide(copy.sources, 'title', layout) * s, height: roleHigh('title', layout) * s }, content: <T role="title" heading>{copy.sources}</T> };
  if (layout === 'glance') return [title];
  const width = wide ? Math.min(COLUMN * s, frame.W - 2 * frame.margin - 2 * pad) : frame.W - 2 * frame.margin;
  const top = y + UNDER_TITLE * s;
  const foot = layout === 'iphone' ? frame.H - (22 + 44 + 16) * s : frame.H - frame.margin - (wide ? pad : NARROW.under * s);
  const sheetFoot = wide ? frame.H - frame.margin : foot + NARROW.under * s;
  const sheetWide = wide ? width + 2 * pad : frame.W - 2 * (frame.margin - NARROW.out * s);
  const out: ScreenPart[] = [
    // Its own ground, no type: never a block of the scene's shade. The shadow under it is cast on the wide layouts alone: on a
    // phone the tab pill stands right under the sheet and the shadow lay over the pill and its focus ring (FOUND Dec 12, 2026:
    // the ring round Places read 194 of 255 at its top on iPhone).
    { name: 'own:sheet', at: { x: sheetX, y: sheetY, width: sheetWide, height: Math.max(44, sheetFoot - sheetY), space: 'frame' }, block: false, content: <div aria-hidden="true" data-sources-sheet="" style={{ width: '100%', height: '100%', background: SHEET_GLASS, boxShadow: sheetShadow(wide), borderRadius: look.corner * s }} /> },
    title,
  ];
  const first = values.mode === 'showcase' ? (values.recorded ? copy.sourcesFirstLine.recorded : copy.sourcesFirstLine.showcase) : null;
  const body = typeClass('body');
  // The last line's height fades out at the foot, as the Warning sheet's does, so no line is cut in half; a line's
  // height of room after the last credit lets it be scrolled clear of the fade.
  const fade = `linear-gradient(to bottom, #000 calc(100% - ${LINE * s}px), transparent)`;
  out.push({
    name: 'own:credits',
    at: { x, y: top, width, height: Math.max(44, foot - top), space: 'frame' },
    // The credits are the body's ink; the first line alone is white. They stand on the sheet, so the scene's shade is not asked for them.
    // The box round the lines wears the keyboard's ring while the lines hold the focus (sources.module.css).
    block: false,
    content: (
      <div className={styles.credits} data-credits-box="">
      <div className={styles.lines} data-credits="" tabIndex={0} role="group" aria-label={copy.sources} style={{ width: '100%', height: '100%', overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: BETWEEN * s, maskImage: fade, WebkitMaskImage: fade }}>
        {first !== null ? <p className={body} data-first-line="" style={{ margin: 0, ['--type-white' as string]: 1, lineHeight: 1.4 }}>{first}</p> : null}
        {creditLines().map((paragraph) => (
          <p key={paragraph[0]} className={body} data-credit="" style={{ margin: 0, lineHeight: 1.4 }}>
            {paragraph.map((line, i) => (
              <span key={line} style={{ display: 'block' }}>{line}{i < paragraph.length - 1 ? ' ' : ''}</span>
            ))}
          </p>
        ))}
        <span aria-hidden="true" style={{ flex: 'none', height: LINE * s }} />
      </div>
      </div>
    ),
  });
  return out;
}

const sources: ScreenDefinition = {
  route: 'sources',
  title: copy.sources,
  standIn: false,
  parts,
};

export default moved(sources);
