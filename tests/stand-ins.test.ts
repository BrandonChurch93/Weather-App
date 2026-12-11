// The stand-in count: every stand-in flagged in code is listed in parts/PARTS.json, and the reverse.
// A row in the state `not-made` (the lead's ruling of Dec 10, 2026, 5:04 PM MT) is a thing the approved pictures show
// that no file makes yet: it has no file and no hash, names its approved picture, and is counted apart from the made.
import { existsSync, readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { findInCode, readJson, ROOT } from './helpers';

interface Part { name: string; unit: string; state: string; file: string | null; sha256: string | null; picture?: string }
const parts = readJson<{ parts: Part[] }>('parts/PARTS.json').parts;
const made = parts.filter((part) => part.state !== 'not-made');
const notMade = parts.filter((part) => part.state === 'not-made');

describe('stand-ins', () => {
  it('every part has a name, a unit and a state; a made part a file that exists and a hash', () => {
    for (const part of parts) {
      expect(['stand-in', 'built', 'fallback', 'not-made']).toContain(part.state);
      expect(part.name && part.unit).toBeTruthy();
    }
    for (const part of made) {
      expect(typeof part.file === 'string' && existsSync(join(ROOT, part.file)), `${part.name}: ${part.file}`).toBe(true);
      expect(part.sha256).toMatch(/^[0-9a-f]{64}$/);
    }
  });
  it('a part not made has no file and no hash, and names the approved picture that shows it', () => {
    for (const part of notMade) {
      expect(part.file, part.name).toBeNull();
      expect(part.sha256, part.name).toBeNull();
      expect(typeof part.picture === 'string' && existsSync(join(ROOT, 'references/approved', part.picture)), `${part.name}: ${part.picture}`).toBe(true);
    }
  });
  it('no name stands twice', () => {
    expect(new Set(parts.map((part) => part.name)).size).toBe(parts.length);
  });
  it('every file that flags a stand-in in code is listed as one', () => {
    const flagged = new Set(findInCode(/\bSTAND_IN\w*\s*=\s*true/).map((hit) => hit.split(':')[0]));
    const listed = new Set(parts.filter((part) => part.state === 'stand-in').map((part) => part.file));
    expect([...flagged].sort()).toEqual([...listed].sort());
  });
  it('a part no longer a stand-in has changed since it was one', () => {
    for (const part of made.filter((p) => p.state !== 'stand-in')) {
      const now = createHash('sha256').update(readFileSync(join(ROOT, part.file!))).digest('hex');
      expect(now, `${part.name} was relabelled without a change`).toBe(part.sha256);
    }
  });
});
