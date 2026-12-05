// npm run test: every automated test. `npm run test -- <name>` runs the one
// whose file is tests/<name>.test.ts. The runner is vitest, pinned in package.json.
import { spawnSync } from 'node:child_process';
import { existsSync } from 'node:fs';
import { join } from 'node:path';
import { ROOT } from './lib/facts.mjs';

const names = process.argv.slice(2).filter((word) => !word.startsWith('-'));
const flags = process.argv.slice(2).filter((word) => word.startsWith('-'));
for (const name of names) {
  if (!existsSync(join(ROOT, 'tests', `${name}.test.ts`))) {
    console.error(`No test named ${name}: tests/${name}.test.ts does not exist.`);
    process.exit(1);
  }
}
const files = names.map((name) => `tests/${name}.test.ts`);
const run = spawnSync(process.execPath, [join(ROOT, 'node_modules', 'vitest', 'vitest.mjs'), 'run', ...files, ...flags], { cwd: ROOT, stdio: 'inherit' });
process.exit(run.status ?? 1);
