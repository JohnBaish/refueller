// Mock-up (January 2nd 2027): data/combined-averages.json, the figures for each combined area (data/combined-areas.json, a copy of
// areas/ in clockwheel): the average at every collection since recording began. Real figures,
// worked out as scripts/build-history.ts does (the mean, unusual prices left out). Needs git back to October 2026.
//   node scripts/build-combined.ts
import { execFileSync } from 'node:child_process';
import { readFileSync, writeFileSync } from 'node:fs';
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
const shas = git('log', '--format=%H', '--', 'data/prices.json').split('\n').filter(Boolean);
const times: string[] = [];
const series: Record<string, Averages[string][]> = Object.fromEntries(file.areas.map((a) => [a.slug, []]));
for (const sha of shas.reverse()) {
  const v: Version = JSON.parse(git('show', `${sha}:data/prices.json`));
  if (times.includes(v.collected)) continue;
  const stations: Station[] = JSON.parse(git('show', `${sha}:data/stations.json`)).stations;
  const got: Record<string, [number[], number[]]> = Object.fromEntries(file.areas.map((a) => [a.slug, [[], []]]));
  for (const s of stations) for (const slug of areasOf(s)) FUELS.forEach((f, i) => { const p = v.prices[s.id]?.[f]; if (counts(p, s.postcode, v.middle?.[f])) got[slug][i].push(p.p); });
  times.push(v.collected);
  for (const a of file.areas) series[a.slug].push([mean(got[a.slug][0]), mean(got[a.slug][1])]);
}

// The latest collection's cheapest stations and ranges are made with every other area's at each build (scripts/lib/areaData.ts).
writeFileSync(`${root}data/combined-averages.json`, JSON.stringify({ times, series }));
console.log(times.length, times[0], times.at(-1));
