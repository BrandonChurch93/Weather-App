// The flat stand-in every screen starts as: a plain block naming the screen,
// so that every address opens and shows the shared controls that belong on
// it. A screen file that uses this carries its own stand-in flag.

import frameStyles from '../frame/Frame.module.css';
import { FLAT } from '../controls/standIn';
import { typeClass } from '../type';
import type { Address, Route, ScreenDefinition } from './contract';

/** The queries a route reads, as the block's second line. */
function reads(address: Readonly<Address>): string {
  switch (address.route) {
    case 'map':
      return `layer ${address.layer}, step ${address.step}`;
    case 'storm':
    case 'warning':
      return `storm ${address.storm ?? 'first in order'}`;
    case 'search':
      return address.q === '' ? 'nothing typed' : `typed: ${address.q}`;
    case 'places':
      return `page ${address.page}`;
    case 'sources':
      return 'a page of type';
    default:
      return `place ${address.place}`;
  }
}

export function standInScreen(route: Route, title: string): ScreenDefinition {
  return {
    route,
    title,
    standIn: true,
    parts({ frame, address, state, values }) {
      // One value of the place in view, so that the slot is seen to be filled. Absent: nothing is drawn in its place.
      const temp = route === 'now' && !state.bare ? values.get('now.temp') : undefined;
      return [
        {
          name: 'title',
          title: true,
          at: { x: frame.area.x + frame.area.width / 2, y: frame.H / 2, space: 'frame', hang: ['centre', 'middle'] },
          content: (
            <div className={frameStyles.block} style={{ fontFamily: FLAT.type }} data-standin="screen">
              <h1 className={typeClass('title')}>{title}</h1>
              <p className={`${typeClass('body')} ${frameStyles.blockNote}`}>Stand-in screen, {frame.layout} layout</p>
              <p className={`${typeClass('body')} ${frameStyles.blockNote}`}>{reads(address)}</p>
              {temp !== undefined ? <p className={`${typeClass('sentence')} ${frameStyles.blockNote}`} data-value="now.temp" aria-label={temp.spoken}>{temp.text}</p> : null}
              {state.words.map((line) => (
                <p key={line} className={`${typeClass('sentence')} ${frameStyles.blockNote}`} data-state-words={state.slot ?? ''}>{line}</p>
              ))}
              {state.note !== null ? <p className={`${typeClass('body')} ${frameStyles.blockNote}`} data-state-note="">{state.note}</p> : null}
            </div>
          ),
        },
      ];
    },
  };
}
