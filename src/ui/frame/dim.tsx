// Behind Search (SCREENS.md, screen 15). Three means, one in force at a time (`searchDimBy`):
//   canvas  Desktop and iPad: the dim is a panel the interface hands the canvas (`search-dim`), which dims the
//           picture; the frame dims the interface underneath by the same share, and this layer only takes the tap
//           outside.
//   flat    THE NAMED FALLBACK (D214; `search-dim` in parts/PARTS.json, state `fallback`): where the canvas draws no
//           panels (no WebGL2, `drawer=standins` in capture, `PANELS_BY` 'page') one flat layer over the whole frame
//           dims the interface under it and the picture alike.
//   plain   iPhone and the small sizes where the canvas draws no panels: Search is a plain dark screen over the
//           canvas (SCREENS line 547). Where it draws them the means is `canvas` there too: the ground is the
//           canvas's own panel `search-ground` and this layer is clear (a first form, Dec 11, 2026).
// tests/frame-search-dim.test.ts shows the flat layer is reached in those three cases and in no other.
import { SEARCH_DIM_BRIGHTNESS, SEARCH_PLAIN_DARK } from './settings';
import styles from './Frame.module.css';

export type SearchDimBy = 'canvas' | 'flat' | 'plain';

/** Which means dims behind Search: `wide` is Desktop or iPad, `canvasGlass` whether the canvas draws this page's panels. */
export function searchDimBy(wide: boolean, canvasGlass: boolean): SearchDimBy {
  // Off Desktop and iPad the canvas draws the ground too where it draws the glass (the panel `search-ground`, the
  // world's builder's first form of Dec 11, 2026): the layer is clear there, and the rows' icons are seen.
  if (!wide) return canvasGlass ? 'canvas' : 'plain';
  return canvasGlass ? 'canvas' : 'flat';
}

/** The layer's fill by its means: the canvas's dim leaves it clear, so it only takes the tap outside. */
export const SEARCH_DIM_FILL: Record<SearchDimBy, string> = {
  canvas: 'none',
  flat: `rgb(0 0 0 / ${(1 - SEARCH_DIM_BRIGHTNESS).toFixed(2)})`,
  plain: SEARCH_PLAIN_DARK,
};

/** `canvas`: the canvas draws the dim over the picture (the panel `search-dim`) and the frame dims the interface underneath itself, so this layer only takes the tap outside. */
export function SearchDim({ plain, canvas = false, onLeave }: { plain: boolean; canvas?: boolean; onLeave: () => void }) {
  const by = searchDimBy(!plain, canvas);
  return (
    <div
      className={styles.dim}
      style={{ background: SEARCH_DIM_FILL[by] }}
      data-dim-by={by === 'canvas' ? 'canvas' : 'page'}
      data-dim={by}
      // The layer's name on the page since it was a stand-in: the page's tap rule and the checks find it by this.
      data-standin="search-dim"
      aria-hidden="true"
      // A tap outside the list returns to the screen underneath (Desktop and iPad).
      onClick={plain ? undefined : onLeave}
    />
  );
}
