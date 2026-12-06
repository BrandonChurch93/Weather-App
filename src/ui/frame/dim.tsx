// STAND-IN (`search-dim` in parts/PARTS.json). Behind Search on Desktop and
// iPad the screen underneath is dimmed evenly (SCREENS.md, screen 15). The
// dim is a panel the interface hands the canvas (`search-dim`), which dims
// the picture; the frame dims the interface underneath by the same share,
// and this layer then only takes the tap outside. Where the canvas draws no
// panels (no WebGL2, `drawer=standins` in capture, `PANELS_BY` 'page') it is
// the named fallback (D214): one flat layer over the whole frame, which dims
// the interface under it and the picture alike. The flag stands until a test
// shows that layer is reached in those cases and no other.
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
