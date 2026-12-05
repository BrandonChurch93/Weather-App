// STAND-IN (`search-dim` in parts/PARTS.json). Behind Search on Desktop and
// iPad the screen underneath is dimmed evenly (SCREENS.md, screen 15). The
// dim is a panel the interface hands the canvas; until the canvas takes
// panels (`WorldFrame.panels`), it is this flat layer over the whole frame,
// which dims the interface under it and the picture alike.
import { SEARCH_DIM_BRIGHTNESS, SEARCH_PLAIN_DARK } from './settings';
import styles from './Frame.module.css';

export const STAND_IN_DIM = true;

/** `canvas`: the canvas draws the dim over the picture (the panel `search-dim`) and the frame dims the interface underneath itself, so this layer only takes the tap outside. */
export function SearchDim({ plain, canvas = false, onLeave }: { plain: boolean; canvas?: boolean; onLeave: () => void }) {
  return (
    <div
      className={styles.dim}
      style={{ background: plain ? SEARCH_PLAIN_DARK : canvas ? 'none' : `rgb(0 0 0 / ${(1 - SEARCH_DIM_BRIGHTNESS).toFixed(2)})` }}
      data-dim-by={plain ? 'page' : canvas ? 'canvas' : 'page'}
      data-standin="search-dim"
      aria-hidden="true"
      // A tap outside the list returns to the screen underneath (Desktop and iPad).
      onClick={plain ? undefined : onLeave}
    />
  );
}
