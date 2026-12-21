// Regenerate with node src/app/location/bake-zips.mjs <gazetteer.zip> <relationships.txt.gz>
// Public-domain US Census releases; no external lookup (or visitor query) at runtime.
// https://www2.census.gov/geo/docs/maps-data/data/gazetteer/2025_Gazetteer/2025_Gaz_zcta_national.zip
// https://www2.census.gov/geo/docs/maps-data/data/rel2020/zcta520/tab20_zcta520_place20_natl.txt
import { execFileSync } from 'node:child_process';
import { readFileSync, writeFileSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import { createHash } from 'node:crypto';

const zip = readFileSync(process.argv[2]);
const links = gunzipSync(readFileSync(process.argv[3]));
const hash = (data) => createHash('sha256').update(data).digest('hex');
if (hash(zip) !== '51516a4283bab5cd2376eec75609ddc4b363a18297e8adeeaac7b03cf7c84dbe' ||
    hash(links) !== '698a5dad71ed419411677d0ffd8ecd9331067f59c472cdd239b92c12f698285d')
  throw Error('Unexpected Census file; check layout and release before rebaking.');
const points = execFileSync('unzip', ['-p', process.argv[2]], { maxBuffer: 8e6, encoding: 'utf8' });
const areas = new Map();
for (const line of links.toString().trim().split('\n').slice(1)) {
  const fields = line.split('|');
  const [code, geoid, area] = [fields[1], fields[9], Number(fields[16])];
  if (code && geoid && area > (areas.get(code)?.area ?? 0)) areas.set(code, { geoid, area });
}
// ZCTAs are geographic areas, not mailing addresses. The largest overlapping
// named place is a label only. Use the ZCTA's internal point for the forecast.
const rows = points.trim().split('\n').slice(1).map(line => {
  const [code, , , , , , lat, lon] = line.split('|');
  return [code, areas.get(code)?.geoid ?? '', Math.round(+lat * 1e4), Math.round(+lon * 1e4)].join(',');
});
writeFileSync(new URL('./zcta.txt', import.meta.url), rows.sort().join('\n') + '\n');
