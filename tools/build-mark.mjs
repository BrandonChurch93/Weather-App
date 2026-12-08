// npm run build-mark -- <a still's record .json> [--label] [--dist <folder>]
// npm run build-mark -- --dist <folder>
// Reads the mark of the build a still's page was served (written beside the still by `npm run still`; tools/lib/build-mark.mjs)
// and prints it: the folder, index.html as the page received it, its scripts, the page's own code hash, the commit where the
// folder said it. With `--dist`, also the folder's own mark by reading (no browser), and whether the still is of that
// folder's build: index.html and every script the folder's index.html names, the same bytes.
// The file may also be a mark alone, as `npm run framing -- --all` (out/work/framing-build.json) and `npm run kinds-sheet` write it.
// `--label` prints the mark in a few words and nothing else, for a sheet's label ("code <12>, commit <8>"); the exit codes are the same.
// Exit 0: the mark is whole (and, with `--dist`, the still is of that build). Exit 1: the record carries no mark, the mark
// is not whole, or the still is not of that folder's build. Exit 2: a file or a folder that is not there.
import { existsSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { folderMark, labelOf, markLine } from './lib/build-mark.mjs';
import { arg, flag } from './lib/record.mjs';

const distArg = arg('dist');
const file = process.argv.slice(2).find((word, at, all) => !word.startsWith('--') && all[at - 1] !== '--dist');
if (!file && !distArg) {
  console.error("usage: npm run build-mark -- <a still's record .json> [--label] [--dist <folder>] | --dist <folder>");
  process.exit(2);
}
let bad = false;
let mark = null;
if (file) {
  if (!existsSync(file)) { console.error(`No such record: ${file}`); process.exit(2); }
  // A still's record carries the mark as `build`; framing and kinds-sheet write the mark alone (out/work/<tool>-build.json).
  const read = JSON.parse(readFileSync(file, 'utf8'));
  mark = read.build ?? (read && typeof read === 'object' && 'codeHash' in read && 'whole' in read && 'faults' in read ? read : null);
  if (flag('label')) {
    console.log(labelOf(mark));
    process.exit(mark && mark.whole ? 0 : 1);
  }
  if (!mark) {
    console.log(`${file} carries no build's mark: it is no proof of a build`);
    bad = true;
  } else {
    console.log(markLine(mark));
    if (mark.index) for (const script of mark.scripts) console.log(`  ${script.path} ${script.sha256 ?? 'not read'} (${script.bytes ?? '?'} B as received)`);
    if (mark.tree) console.log(`  tree ${mark.tree.folder}: head ${mark.tree.head}, ${mark.tree.statusLines} status lines on its code and config`);
    if (!mark.whole) bad = true;
  }
}
if (distArg) {
  const folder = folderMark(resolve(distArg));
  if (!folder) { console.error(`No index.html in ${resolve(distArg)}`); process.exit(2); }
  console.log(`folder ${folder.dist}: index.html ${folder.index.sha256.slice(0, 16)} (${folder.index.bytes} B as written), ${folder.scripts.length} scripts named by it${folder.tree ? `; its tree's head ${folder.tree.head} (${folder.tree.statusLines} status lines on its code and config)` : "; its parent is not a git tree's top"}`);
  for (const script of folder.scripts) console.log(`  ${script.path} ${script.sha256 ?? 'not in the folder'}`);
  if (mark?.staged) console.log("the mark is a tree's own (staged, no build served): it is not compared to a folder");
  else if (mark) {
    const differs = [];
    if (mark.index?.sha256 !== folder.index.sha256) differs.push('index.html');
    const got = new Map(mark.scripts.map((script) => [script.path, script.sha256]));
    for (const script of folder.scripts) if (got.get(script.path) !== script.sha256 || script.sha256 === null) differs.push(script.path);
    if (differs.length > 0) { console.log(`the still is NOT of that folder's build: ${differs.join(', ')} differs`); bad = true; }
    else console.log(`the still is of that folder's build: index.html and ${folder.scripts.length} of ${folder.scripts.length} scripts are the same bytes`);
  }
}
process.exit(bad ? 1 : 0);
