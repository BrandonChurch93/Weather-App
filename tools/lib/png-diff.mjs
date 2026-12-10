// Where two pictures of one size differ: how many pixels, by how much, in which box and in which tiles of a grid.
// It reads two PNG files in a page of the browser a tool already holds (no package is added for it): each is decoded by
// the browser and its pixels are read from a 2D canvas, which gives a screenshot's bytes back as they are (a screenshot
// has no clear pixel, so nothing is lost to the canvas's own way of holding colour).
import { readFileSync } from 'node:fs';

/**
 * `a` and `b`: two PNG files. `cols` by `rows`: the grid the counts are given in, row by row from the top left.
 * Gives { width, height, differ, over, most, box: [left, top, right, bottom] | null, tiles: number[][] }, or
 * { sizes: [[w, h], [w, h]] } alone when the two are not one size. `over`: the pixels a channel of which differs
 * by more than `level` of 255.
 */
export async function pngDiff(browser, a, b, { cols = 4, rows = 6, level = 8 } = {}) {
  const context = await browser.newContext();
  try {
    const page = await context.newPage();
    return await page.evaluate(async ({ files, cols, rows, level }) => {
      const read = async (base64) => {
        const bytes = Uint8Array.from(atob(base64), (c) => c.charCodeAt(0));
        const bitmap = await createImageBitmap(new Blob([bytes], { type: 'image/png' }), { colorSpaceConversion: 'none', premultiplyAlpha: 'none' });
        const canvas = new OffscreenCanvas(bitmap.width, bitmap.height);
        const pen = canvas.getContext('2d', { willReadFrequently: true });
        pen.drawImage(bitmap, 0, 0);
        return { width: bitmap.width, height: bitmap.height, data: pen.getImageData(0, 0, bitmap.width, bitmap.height).data };
      };
      const [one, two] = [await read(files[0]), await read(files[1])];
      if (one.width !== two.width || one.height !== two.height) return { sizes: [[one.width, one.height], [two.width, two.height]] };
      const { width, height } = one;
      const tiles = Array.from({ length: rows }, () => new Array(cols).fill(0));
      let differ = 0, over = 0, most = 0, left = width, top = height, right = -1, bottom = -1;
      for (let y = 0; y < height; y += 1) {
        for (let x = 0; x < width; x += 1) {
          const at = 4 * (y * width + x);
          const by = Math.max(Math.abs(one.data[at] - two.data[at]), Math.abs(one.data[at + 1] - two.data[at + 1]), Math.abs(one.data[at + 2] - two.data[at + 2]), Math.abs(one.data[at + 3] - two.data[at + 3]));
          if (by === 0) continue;
          differ += 1;
          if (by > level) over += 1;
          if (by > most) most = by;
          if (x < left) left = x;
          if (x > right) right = x;
          if (y < top) top = y;
          if (y > bottom) bottom = y;
          tiles[Math.min(rows - 1, Math.floor((y * rows) / height))][Math.min(cols - 1, Math.floor((x * cols) / width))] += 1;
        }
      }
      return { width, height, differ, over, most, level, box: differ > 0 ? [left, top, right, bottom] : null, tiles };
    }, { files: [readFileSync(a).toString('base64'), readFileSync(b).toString('base64')], cols, rows, level });
  } finally {
    await context.close();
  }
}

/** The difference in words, one line: the count, the largest step, the box and the grid's rows from the top. */
export function diffWords(diff) {
  if (diff.sizes) return `not one size (${diff.sizes.map((size) => size.join('x')).join(' against ')})`;
  if (diff.differ === 0) return `0 px differ of ${diff.width}x${diff.height}`;
  return `${diff.differ} px differ of ${diff.width}x${diff.height} (${diff.over} by more than ${diff.level} of 255, the most ${diff.most}), in the box x ${diff.box[0]} to ${diff.box[2]}, y ${diff.box[1]} to ${diff.box[3]}; `
    + `by tiles of a ${diff.tiles[0].length} by ${diff.tiles.length} grid, rows from the top: ${diff.tiles.map((row) => row.join(' ')).join(' / ')}`;
}
