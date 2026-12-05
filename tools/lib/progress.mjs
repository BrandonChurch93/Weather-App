// Reads kit/PROGRESS.md and config/showcase.json for the helper commands.
// It reads only. Nothing here writes a file.
import { readFileSync, existsSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

export const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..', '..');
export const PROGRESS = join(ROOT, 'kit', 'PROGRESS.md');
export const CONFIG = join(ROOT, 'config', 'showcase.json');

export function sha256(data) {
  return createHash('sha256').update(data).digest('hex');
}

export function readConfig() {
  return JSON.parse(readFileSync(CONFIG, 'utf8'));
}

export function readProgress() {
  return existsSync(PROGRESS) ? readFileSync(PROGRESS, 'utf8') : '';
}

// The text of one "## Name" section, without its heading.
export function section(text, name) {
  const lines = text.split('\n');
  const start = lines.findIndex((l) => l.trim() === `## ${name}`);
  if (start < 0) return null;
  let end = lines.length;
  for (let i = start + 1; i < lines.length; i += 1) {
    if (/^## /.test(lines[i])) { end = i; break; }
  }
  return lines.slice(start + 1, end).join('\n').trim();
}

// A line of the Status list: "- Phase: 0 (Ground truth)" gives "0 (Ground truth)".
export function statusLine(text, label) {
  const m = text.match(new RegExp(`^- ${label}: (.*)$`, 'm'));
  return m ? m[1].trim() : null;
}

// The Units table as rows of { unit, state, rounds, score, standins, ... }.
// A cell that holds no number gives null: the script never guesses one.
export function unitsTable(text) {
  const body = section(text, 'Units');
  if (!body) return [];
  const rows = body.split('\n').filter((l) => l.trim().startsWith('|'));
  if (rows.length < 2) return [];
  const cells = (l) => l.trim().replace(/^\|/, '').replace(/\|$/, '').split('|').map((c) => c.trim());
  const head = cells(rows[0]).map((h) => h.toLowerCase());
  const col = (name) => head.findIndex((h) => h === name.toLowerCase());
  const iUnit = col('Unit');
  const iState = col('State');
  const iRounds = col('Rounds run');
  const iScore = col('Score');
  const iStand = col('Stand-ins');
  const iLowest = col('Lowest of the five');
  const num = (s) => {
    if (s === undefined || s === null) return null;
    const m = String(s).match(/^-?\d+(\.\d+)?/);
    return m ? Number(m[0]) : null;
  };
  const out = [];
  for (const l of rows.slice(2)) {
    const c = cells(l);
    const unit = (c[iUnit] || '').replace(/`/g, '');
    if (!unit) continue;
    out.push({
      unit,
      state: iState >= 0 ? c[iState] : '',
      rounds: iRounds >= 0 ? num(c[iRounds]) : null,
      score: iScore >= 0 ? num(c[iScore]) : null,
      scoreText: iScore >= 0 ? c[iScore] : '',
      standins: iStand >= 0 ? num(c[iStand]) : null,
      lowestOfFive: iLowest >= 0 ? c[iLowest] : '',
    });
  }
  return out;
}

// The look sample is the one unit the config builds in Phase 3.
export function lookSampleId(config) {
  const u = (config.units || []).find((x) => x.builtIn === 'Phase 3') || (config.units || [])[0];
  return u ? u.id : null;
}
