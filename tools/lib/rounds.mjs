// The round's record in kit/PROGRESS.md: a line under the heading `## Rounds` that begins `- <name>`.
// A line elsewhere that only holds the name (an order, a plan, a note) is not the record.

/** The record line of a round, or null. `progress` is the text of kit/PROGRESS.md. */
export function roundLine(progress, name) {
  const lines = progress.split('\n');
  const from = lines.findIndex((line) => line.trim() === '## Rounds');
  if (from < 0) return null;
  for (let at = from + 1; at < lines.length; at += 1) {
    // The next heading of the same or a higher level ends the part.
    if (/^#{1,2} /.test(lines[at])) break;
    if (lines[at].startsWith(`- ${name}`)) return lines[at];
  }
  return null;
}
