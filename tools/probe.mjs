// npm run probe [-- --host <address>]
// Prints the address of `?mode=probe` on the working host (kit/05-ARCHITECTURE.md,
// The helper commands; kit/03-METHOD.md, 16. Devices and budgets): the page that
// measures frame rate on a real graphics card and ends in text that fits one
// screenshot. It opens nothing and calls nothing. The host is `host.public` once
// that is written, else `host.whileBuilding`; on the working host the routes stand
// after `#/` and the query before it (kit/PROGRESS.md, Working address).
import { readJson } from './lib/facts.mjs';
import { arg } from './lib/record.mjs';

const config = readJson('config/showcase.json');
const given = arg('host');
const host = given ?? config.host.public ?? config.host.whileBuilding;
if (!host) {
  console.error('No host: config host.public and host.whileBuilding are both empty. Give one with --host <address>.');
  process.exit(1);
}
const url = new URL(host);
url.searchParams.set('mode', 'probe');
const which = given ? 'the host given' : config.host.public ? 'host.public' : 'host.whileBuilding';
console.log(url.toString());
console.log(`(${which}; opens signed in only while the working address is not shared)`.replace(' while the working address is not shared', config.host.public || given ? '' : ' while the working address is not shared'));
