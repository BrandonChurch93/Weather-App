// The parts of `npm run kinds-sheet` that draw nothing: which stills are owed (each a file with its record, drawn by
// tools/lib/draw.mjs and kept while its record matches), the labels, and each sheet's page as text.
//
// Fault 320 (Dec 9, 2026): the tool held all 75 stills in memory as PNG data addresses and handed each sheet to the
// browser as ONE page text; at the iPad sheet (25 stills of 2388 by 1668) the browser closed. A sheet's page here
// names its pictures by their own addresses (small cells made one picture at a time), so its text stays a few
// thousand characters whatever the pictures weigh. Ours is called "ours" (13 of the 25 kinds were built and no
// stand-in when the old word was last read), each cell's label names its frame, and each sheet's own label says the
// build's mark: its code hash and its commit.
import { join } from 'node:path';
import { labelOf } from './build-mark.mjs';

/** The frame every still of the sheets is drawn at. */
export const FRAME = 0;
export const SIZES = ['desktop', 'ipad', 'iphone'];
export const SHEET_PX = 1200;
export const PAIRS_ACROSS = 2;
export const KINDS_A_SHEET = 10;
export const LABEL_PX = 13;
/** The strip under each sheet that holds its own label (the mark's line). */
export const STRIP_PX = 16;
export const ACROSS = { ipad: 5, iphone: 9 };

export const stillName = (size, kind) => `${size}-${kind}`;

const listOf = (words) => String(words).split(',').map((word) => word.trim()).filter(Boolean);

/**
 * The kinds and sizes of a run: all of them, or those named by `--kinds a,b` and `--sizes desktop,ipad`, in the
 * config's own order. `whole` is true only where every kind and every size is in it: only a whole run writes the
 * repo's sheets (out/looks/kinds/); a slice writes its own under out/work/.
 */
export function sliceOf({ kinds: askedKinds = null, sizes: askedSizes = null } = {}, allKinds) {
  const pick = (asked, all, what) => {
    if (asked === null || asked === undefined) return [...all];
    const names = listOf(asked);
    if (names.length === 0) throw new Error(`No ${what} is named after --${what}s. One of: ${all.join(', ')}.`);
    const unknown = names.filter((name) => !all.includes(name));
    if (unknown.length > 0) throw new Error(`Not a ${what}: ${unknown.join(', ')}. One of: ${all.join(', ')}.`);
    return all.filter((name) => names.includes(name));
  };
  const kinds = pick(askedKinds, allKinds, 'kind');
  const sizes = pick(askedSizes, SIZES, 'size');
  return { kinds, sizes, whole: kinds.length === allKinds.length && sizes.length === SIZES.length };
}

/** The stills of a run as jobs of tools/lib/draw.mjs: each kind's Now on each size at FRAME, a fresh page each. */
export function jobsOf(config, slice, folder) {
  const jobs = [];
  for (const size of slice.sizes) {
    for (const kind of slice.kinds) {
      const name = stillName(size, kind);
      jobs.push({
        what: `still ${size} ${kind}`,
        kind,
        draw: { size, scale: config.sizes[size].pixelRatio, route: '', query: `kind=${kind}` },
        frame: FRAME,
        png: join(folder, 'stills', `${name}.png`),
        record: join(folder, 'stills', `${name}.json`),
        ownPage: true,
        extra: { tool: 'kinds-sheet', shows: `${kind} on Now, ${size}` },
      });
    }
  }
  return jobs;
}

/** The one build the stills of a run were drawn from, by their records; a still without a mark or a second build stops the run. */
export function oneMark(records) {
  if (records.length === 0) throw new Error('No still is drawn: there is no build\'s mark to name on a sheet.');
  const bare = records.find((record) => !record.build);
  if (bare) throw new Error(`The record of ${bare.what} holds no build's mark. Draw it again with --fresh.`);
  const builds = new Set(records.map((record) => `${record.build.codeHash} ${record.build.commit ?? ''}`));
  if (builds.size > 1) throw new Error(`The stills are of ${builds.size} builds (${[...builds].map((one) => one.slice(0, 12)).join('; ')}). Draw them again with --fresh.`);
  return records[0].build;
}

export const oursLabel = (kind, frame) => `${kind}: ours, frame ${frame} (green: its box, horizon)`;
export const approvedLabel = (picture) => `approved: ${picture} (magenta: read by eye)`;
export const smallLabel = (kind, frame) => `${kind}, frame ${frame}`;
/** A sheet's own label: which sheet, the frame of ours, and the mark of the build in a few words. */
export const sheetLabel = (name, frame, mark) => `kinds sheet ${name}: ours at frame ${frame}; ${labelOf(mark)}`;

/** The cell of each size on its sheet, in px: a Desktop cell is a quarter of the sheet; iPad five across; iPhone nine. */
export function cellPx(config) {
  const cells = {};
  for (const size of SIZES) {
    const frame = config.sizes[size];
    const w = size === 'desktop' ? SHEET_PX / (2 * PAIRS_ACROSS) : Math.floor(SHEET_PX / ACROSS[size]);
    cells[size] = { w, h: Math.round((frame.height * w) / frame.width) };
  }
  return cells;
}

const labelDiv = (label, colour, px) => `<div class="label" style="position:absolute;left:0;bottom:0;width:100%;height:${LABEL_PX}px;box-sizing:border-box;background:#000;color:${colour};font-size:${px}px;line-height:${LABEL_PX}px;padding-left:3px;white-space:nowrap;overflow:hidden">${label}</div>`;
const strip = (label, width) => `<div class="label" style="clear:both;width:${width}px;height:${STRIP_PX}px;box-sizing:border-box;background:#000;color:#fff;font-size:10px;line-height:${STRIP_PX}px;padding-left:3px;white-space:nowrap;overflow:hidden">${label}</div>`;
const pageOf = (html) => `<!doctype html><meta charset="utf-8"><body style="margin:0;background:#000;font:10px sans-serif">${html}</body>`;

/**
 * The Desktop sheets, ten kinds a sheet: each kind's own still beside its approved picture, ours' box and horizon in
 * green and the picture's, as read by eye, in magenta. `rows` are the tool's rows of offsets (kind, picture, standIn,
 * pictureBox, horizon); `cellOf(name)` gives the address of a cell's picture as the sheet's page names it.
 */
export function desktopSheets(rows, { cellOf, desktop, mark, frame = FRAME }) {
  const cellW = SHEET_PX / (2 * PAIRS_ACROSS);
  const k = cellW / desktop.width;
  const cellH = Math.round(desktop.height * k);
  const rect = (b, colour) => `<div style="position:absolute;left:${b.x0 * k}px;top:${b.y0 * k}px;width:${(b.x1 - b.x0) * k}px;height:${(b.y1 - b.y0) * k}px;box-sizing:border-box;border:1px solid ${colour}"></div>`;
  const line = (y, colour) => (y === null ? '' : `<div style="position:absolute;left:0;top:${y * k}px;width:100%;height:1px;background:${colour}"></div>`);
  const cell = (src, row, label, colour) => `<div style="position:relative;width:${cellW}px;height:${cellH}px;overflow:hidden;float:left"><img src="${src}" style="width:${cellW}px;height:${cellH}px;display:block">${rect(row.pictureBox, '#f0f')}${line(row.horizon.picture, '#f0f')}${rect(row.standIn, '#0f0')}${line(row.horizon.standIn, '#0f0')}${labelDiv(label, colour, 10)}</div>`;
  const sheets = [];
  for (let first = 0; first < rows.length; first += KINDS_A_SHEET) {
    const group = rows.slice(first, first + KINDS_A_SHEET);
    const name = `desktop-${first / KINDS_A_SHEET + 1}`;
    const cells = group.map((row) => cell(cellOf(stillName('desktop', row.kind)), row, oursLabel(row.kind, frame), '#0f0') + cell(cellOf(`approved-${row.kind}`), row, approvedLabel(row.picture), '#f0f')).join('');
    sheets.push({ name, width: SHEET_PX, height: cellH * Math.ceil(group.length / PAIRS_ACROSS) + STRIP_PX, html: pageOf(cells + strip(sheetLabel(name, frame, mark), SHEET_PX)) });
  }
  return sheets;
}

/** The iPad's or the iPhone's sheet: the kinds side by side, each cell's label its kind and its frame. `frame` is the size's own frame in CSS px. */
export function smallSheet(size, kinds, { cellOf, frame, mark, at = FRAME }) {
  const w = Math.floor(SHEET_PX / ACROSS[size]);
  const h = Math.round((frame.height * w) / frame.width);
  const width = w * ACROSS[size];
  // The iPhone's cell is 133 px wide: its label is set a point smaller so the longest kind's name and its frame fit.
  const px = size === 'iphone' ? 9 : 10;
  const cells = kinds.map((kind) => `<div style="position:relative;width:${w}px;height:${h}px;float:left"><img src="${cellOf(stillName(size, kind))}" style="width:${w}px;height:${h}px;display:block">${labelDiv(smallLabel(kind, at), '#fff', px)}</div>`).join('');
  return { name: size, width, height: h * Math.ceil(kinds.length / ACROSS[size]) + STRIP_PX, html: pageOf(cells + strip(sheetLabel(size, at, mark), width)) };
}
