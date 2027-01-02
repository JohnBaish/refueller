// Keeps data/combined-averages.json: the average in each combined area at every collection since recording began, worked out as
// scripts/build-history.ts does for the other areas (the mean, unusual prices left out). The areas are in data/combined-areas.json, a
// copy of areas/ in clockwheel. Run by the "Price history" workflow after each collection, from the collections git can see there (the
// last 33 days); older ones are kept from the file as it was. After adding or changing an area, run it once by hand with git back to
// October 2026 (`git fetch --shallow-since=2026-10-25 origin main`), so its record starts at the beginning.
//   node scripts/build-combined.ts
import { execFileSync } from 'node:child_process';
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { combinedAreasAt, type CombinedAreasFile } from './lib/combinedAreas.ts';
import { toBritishGrid } from './lib/grid.ts';
import { counts, FUELS, type Averages } from '../src/lib/averages.ts';
import { MIN_STATIONS } from '../src/lib/levels.ts';
import { positionAgrees, type Price, type Station } from '../src/lib/search.ts';

const root = new URL('..', import.meta.url).pathname;
const read = (f: string) => JSON.parse(readFileSync(`${root}${f}`, 'utf8'));
const git = (...a: string[]) => execFileSync('git', a, { cwd: root, encoding: 'utf8', maxBuffer: 64 << 20 });
const file: CombinedAreasFile = read('data/combined-areas.json');
const at = combinedAreasAt(file);
const outcodes = read('data/outcodes.json').outcodes;
type Version = { collected: string; middle?: { e10?: number; diesel?: number }; prices: Record<string, { e10?: Price; diesel?: Price }> };
const mean = (v: number[]) => (v.length >= MIN_STATIONS ? Math.round((v.reduce((a, b) => a + b, 0) / v.length) * 100) / 100 : null);

const cache = new Map<string, string[]>();
const areasOf = (s: Station) => {
  const k = `${s.id}|${s.lat}|${s.lon}|${s.postcode}`;
  if (!cache.has(k)) {
    const g = toBritishGrid(s.lat, s.lon);
    cache.set(k, positionAgrees(s, outcodes) ? at(g.easting, g.northing) : []);
  }
  return cache.get(k)!;
};
type Row = Record<string, Averages[string]>;
const rows = new Map<string, Row>();
const averages = (v: Version, stations: Station[]): Row => {
  const got: Record<string, [number[], number[]]> = Object.fromEntries(file.areas.map((a) => [a.slug, [[], []]]));
  for (const s of stations)
    for (const slug of areasOf(s))
      FUELS.forEach((f, i) => {
        const p = v.prices[s.id]?.[f];
        if (counts(p, s.postcode, v.middle?.[f])) got[slug][i].push(p.p);
      });
  return Object.fromEntries(file.areas.map((a) => [a.slug, [mean(got[a.slug][0]), mean(got[a.slug][1])]]));
};
for (const sha of git('log', '--format=%H', '--', 'data/prices.json').split('\n').filter(Boolean)) {
  const v: Version = JSON.parse(git('show', `${sha}:data/prices.json`));
  if (!rows.has(v.collected)) rows.set(v.collected, averages(v, JSON.parse(git('show', `${sha}:data/stations.json`)).stations));
}
const now: Version = read('data/prices.json');
rows.set(now.collected, averages(now, read('data/stations.json').stations));

// Collections older than git can see, as they were.
const OUT = 'data/combined-averages.json';
const made = rows.size;
const oldest = Math.min(...[...rows.keys()].map((t) => Date.parse(t)));
if (existsSync(root + OUT)) {
  const was: { times: string[]; series: Record<string, Averages[string][]> } = read(OUT);
  was.times.forEach((t, i) => {
    if (Date.parse(t) < oldest) rows.set(t, Object.fromEntries(file.areas.map((a) => [a.slug, was.series[a.slug]?.[i] ?? [null, null]])));
  });
  for (const a of file.areas) if (!was.series[a.slug] && rows.size > made) console.log(`::warning::${a.name} is new: run scripts/build-combined.ts by hand with the whole record`);
}
const times = [...rows.keys()].sort((a, b) => Date.parse(a) - Date.parse(b));
const lines = file.areas.map((a) => `${JSON.stringify(a.slug)}:${JSON.stringify(times.map((t) => rows.get(t)![a.slug]))}`);
writeFileSync(root + OUT, `{"times":${JSON.stringify(times)},\n"series":{\n${lines.join(',\n')}}}\n`);
console.log(`combined areas: ${times.length} collections (${times.length - made} kept from before), ${times[0]} to ${times[times.length - 1]}`);
