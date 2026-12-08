// The Sources page (kit/spec/SCREENS.md 4): the title and the credit lines of
// kit/spec/DATA.md 12.4, every one, in that file's order and word for word.
// A page of type: it needs no data and shows in every state.
import { typeClass } from '../type';
import { copy } from '../copy';
import { limitUnder } from '../frame/ink';
import { roleHigh, roleWide } from '../frame/typeBox';
import type { ScreenDefinition, ScreenPart, ScreenProps } from './contract';
import { T } from './shared/Type';
import { moved } from './shared/move';

const TOP = { desktop: 124, ipad: 118, iphone: 120 } as const;
const COLUMN = 560;
/** The room from the title's top to the first line, and between paragraphs, reference px. */
const UNDER_TITLE = 40;
const BETWEEN = 12;

/** Ruling D17: the moon's credit shows only while NASA's file is the one used. It is not in the repo yet (ASSETS.md); the day it is, this turns true. */
export const NASA_MOON_IN_USE = false;

/** The credit lines, one paragraph each; the terrain credit is one paragraph of its own lines. */
export function creditLines(): string[][] {
  const c = copy.credit;
  return [[c.weatherService], [c.spaceWeather], [c.census], [c.stateLines], [...c.terrainTiles], [c.naturalEarth], [c.astronomyEngine], [c.stars], ...(NASA_MOON_IN_USE ? [[c.moon]] : [])];
}

function parts(props: ScreenProps): ScreenPart[] {
  const { frame, values } = props;
  const layout = frame.layout;
  const s = frame.s;
  const wide = layout === 'desktop' || layout === 'ipad';
  const x = wide ? frame.x(frame.reference.margin) : frame.margin;
  const y = wide || layout === 'iphone' ? frame.y(TOP[wide ? layout : 'iphone']) : frame.top + (layout === 'short' ? 56 : 0);
  const out: ScreenPart[] = [{ name: 'title', at: { x, y, space: 'frame' }, title: true, block: { y: -3 * s, width: roleWide(copy.sources, 'title', layout) * s, height: roleHigh('title', layout) * s }, content: <T role="title" heading>{copy.sources}</T> }];
  if (layout === 'glance') return out;
  const width = wide ? Math.min(COLUMN * s, frame.W - 2 * frame.margin) : frame.W - 2 * frame.margin;
  const top = y + UNDER_TITLE * s;
  const foot = layout === 'iphone' ? frame.H - (22 + 44 + 16) * s : frame.H - frame.margin;
  const first = values.mode === 'showcase' ? (values.recorded ? copy.sourcesFirstLine.recorded : copy.sourcesFirstLine.showcase) : null;
  const body = typeClass('body');
  out.push({
    name: 'own:credits',
    at: { x, y: top, width, height: Math.max(44, foot - top), space: 'frame' },
    // The credits are the body's ink; the first line alone is white.
    block: { limit: limitUnder('body') },
    content: (
      <div data-credits="" tabIndex={0} role="group" aria-label={copy.sources} style={{ width: '100%', height: '100%', overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: BETWEEN * s }}>
        {first !== null ? <p className={body} data-first-line="" style={{ margin: 0, ['--type-white' as string]: 1, lineHeight: 1.4 }}>{first}</p> : null}
        {creditLines().map((paragraph) => (
          <p key={paragraph[0]} className={body} data-credit="" style={{ margin: 0, lineHeight: 1.4 }}>
            {paragraph.map((line, i) => (
              <span key={line} style={{ display: 'block' }}>{line}{i < paragraph.length - 1 ? ' ' : ''}</span>
            ))}
          </p>
        ))}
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
