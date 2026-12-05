// Run by tools/gate.mjs behind the machine's one lock, so a line's seconds are counted from when the lock was had:
//   flock /tmp/heavy.lock node tools/lib/held.mjs <stamp file> <script> [arguments]
// It writes the instant (milliseconds) to the stamp file, runs the script with this Node and ends with its exit code.
import { spawnSync } from 'node:child_process';
import { writeFileSync } from 'node:fs';

const [stamp, ...rest] = process.argv.slice(2);
if (!stamp || rest.length === 0) {
  console.error('held: give a stamp file and a script.');
  process.exit(2);
}
writeFileSync(stamp, String(Date.now()));
const out = spawnSync(process.execPath, rest, { stdio: 'inherit' });
process.exit(out.status ?? 1);
