// The stand-in count: every stand-in flagged in code is listed in parts/PARTS.json, and the reverse.
import { existsSync, readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { findInCode, readJson, ROOT } from './helpers';

interface Part { name: string; unit: string; state: string; file: string; sha256: string }
const parts = readJson<{ parts: Part[] }>('parts/PARTS.json').parts;

describe('stand-ins', () => {
  it('every part has a name, a unit, a state, a file that exists and a hash', () => {
    for (const part of parts) {
      expect(['stand-in', 'built', 'fallback']).toContain(part.state);
      expect(existsSync(join(ROOT, part.file)), part.file).toBe(true);
      expect(part.sha256).toMatch(/^[0-9a-f]{64}$/);
      expect(part.name && part.unit).toBeTruthy();
    }
  });
  it('every file that flags a stand-in in code is listed as one', () => {
    const flagged = new Set(findInCode(/\bSTAND_IN\w*\s*=\s*true/).map((hit) => hit.split(':')[0]));
    const listed = new Set(parts.filter((part) => part.state === 'stand-in').map((part) => part.file));
    expect([...flagged].sort()).toEqual([...listed].sort());
  });
  it('a part no longer a stand-in has changed since it was one', () => {
    for (const part of parts.filter((p) => p.state !== 'stand-in')) {
      const now = createHash('sha256').update(readFileSync(join(ROOT, part.file))).digest('hex');
      expect(now, `${part.name} was relabelled without a change`).toBe(part.sha256);
    }
  });
});
