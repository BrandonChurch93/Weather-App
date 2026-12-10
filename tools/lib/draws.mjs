// The draws of a frame against the kit's table, with no browser (tools/draws.mjs reads the page; tests/tools-draws.test.mjs
// holds these). The table is config/showcase.json `tiers.budgets.<size>.<level>.maxDrawCalls` (kit/03-METHOD.md, 16. Devices
// and budgets: "Draw calls per frame"). A frame is `{ at, phase, calls, byPart }`: the page's own time in ms, 'opening' or
// 'rest', the world's own count of the frame (`info().world.pipeline.drawCalls`) and its count by part (`.byPart`).

/** The table's line for a size and a level, or null where the table holds none (a size of `WxH` has no line). */
export function lineOf(config, size, level) {
  const line = config?.tiers?.budgets?.[size]?.[level]?.maxDrawCalls;
  return Number.isFinite(line) ? line : null;
}

const callsOf = (frame, part) => Number(frame?.byPart?.[part]?.calls ?? 0);
/** The draws of a frame that its parts own, summed. */
export const ownedOf = (frame) => Object.values(frame?.byPart ?? {}).reduce((sum, part) => sum + Number(part?.calls ?? 0), 0);

/**
 * What the frames say against the line. `over`: every frame whose count is over the line, in order. `unread`: every frame whose
 * count is no number (the world gave none: such a frame is NOT READ, it is not within the line). `most`: the frame of the most
 * draws (the first of them). `exit`: 1 when a frame is over, 2 when none is over but a frame, or the line itself, is not read, else 0.
 */
export function verdict(frames, line) {
  const read = frames.filter((frame) => Number.isFinite(frame.calls));
  const unread = frames.filter((frame) => !Number.isFinite(frame.calls));
  const over = line === null ? [] : read.filter((frame) => frame.calls > line);
  const most = read.reduce((best, frame) => (best === null || frame.calls > best.calls ? frame : best), null);
  const exit = over.length > 0 ? 1 : line === null || unread.length > 0 || read.length === 0 ? 2 : 0;
  return { line, read: read.length, over, unread, most, exit };
}

/** The most and the least of a phase's frames that were read, and its last; nulls where the phase has none. */
export function phaseOf(frames, phase) {
  const own = frames.filter((frame) => frame.phase === phase && Number.isFinite(frame.calls));
  if (own.length === 0) return { frames: 0, most: null, least: null, last: null };
  return { frames: own.length, most: own.reduce((a, b) => (b.calls > a.calls ? b : a)), least: own.reduce((a, b) => (b.calls < a.calls ? b : a)), last: own[own.length - 1] };
}

/**
 * The table by part, one line a part that draws in any of the frames given (`columns`: `[{ title, frame }]`; a column a frame), the
 * parts in the order of the first column's counts, most first; then how many parts draw nothing, the sum of the parts, the frame's
 * whole count and the draws in no part.
 */
export function partTable(columns) {
  const shown = columns.filter((column) => column.frame);
  const all = [...new Set(shown.flatMap((column) => Object.keys(column.frame.byPart ?? {})))];
  const names = all.filter((name) => shown.some((column) => callsOf(column.frame, name) > 0))
    .sort((a, b) => callsOf(shown[0]?.frame, b) - callsOf(shown[0]?.frame, a) || a.localeCompare(b));
  const wide = Math.max(24, ...names.map((name) => name.length)) + 2;
  const row = (name, cells) => `${name.padEnd(wide)}${cells.map((cell, at) => String(cell).padStart(Math.max(6, shown[at].title.length) + 2)).join('')}`;
  return [
    row('part', shown.map((column) => column.title)),
    ...names.map((name) => row(name, shown.map((column) => callsOf(column.frame, name)))),
    `(${all.length - names.length} more part(s) the world names draw nothing in these frames)`,
    row('(sum of the parts)', shown.map((column) => ownedOf(column.frame))),
    row('(the frame, all draws)', shown.map((column) => column.frame.calls)),
    row('(in no part)', shown.map((column) => column.frame.calls - ownedOf(column.frame))),
  ];
}

/** The last line of a run: the tool's own count line, read by its exit code and by this. */
export function countLine(found, what) {
  if (found.line === null) return `draws: NOT READ: the table holds no line for ${what}`;
  if (found.read === 0) return `draws: NOT READ: no frame of ${what} gave a count`;
  const most = `the most ${found.most.calls} at ${found.most.at} ms (${found.most.phase})`;
  const unread = found.unread.length > 0 ? `; ${found.unread.length} frame(s) NOT READ (the world gave no count)` : '';
  if (found.over.length > 0) return `draws: OVER THE LINE: ${found.over.length} of ${found.read} frames read are over ${found.line} draws, ${what}; ${most}, ${found.most.calls - found.line} over${unread}`;
  return `draws: ${found.unread.length > 0 ? 'NOT ALL READ' : 'within the line'}: 0 of ${found.read} frames read are over ${found.line} draws, ${what}; ${most}${unread}`;
}
