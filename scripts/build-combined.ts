// Mock-up (January 2nd 2027): data/combined-averages.json, the figures for each combined area (data/combined-areas.json, a copy of
// areas/ in clockwheel): the average at every collection since recording began, and the latest collection's picture. Real figures,
// worked out as scripts/build-history.ts does (the mean, unusual prices left out). Needs git back to October 2026.
//   node scripts/build-combined.ts
import { execFileSync } from 'node:child_process';
import { readFileSync, writeFileSync } from 'node:fs';
import { combinedAreasAt, type CombinedAreasFile } from './lib/combinedAreas.ts';
import { toBritishGrid } from './lib/grid.ts';
import { counts, FUELS } from '../src/lib/averages.ts';
import { localIndex, MIN_STATIONS, type CouncilAreas } from '../src/lib/levels.ts';
import { positionAgrees, postcodeArea, type Price, type Station } from '../src/lib/search.ts';
import type { CombinedFile, CombinedFuel } from '../src/lib/combined.ts';

const root = new URL('..', import.meta.url).pathname;
const read = (f: string) => JSON.parse(readFileSync(`${root}${f}`, 'utf8'));
const git = (...a: string[]) => execFileSync('git', a, { cwd: root, encoding: 'utf8', maxBuffer: 64 << 20 });
const file: CombinedAreasFile = read('data/combined-areas.json');
const at = combinedAreasAt(file);
const outcodes = read('data/outcodes.json').outcodes;
const council: CouncilAreas = read('data/council-areas.json');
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
const series: CombinedFile['series'] = Object.fromEntries(file.areas.map((a) => [a.slug, []]));
for (const sha of shas.reverse()) {
  const v: Version = JSON.parse(git('show', `${sha}:data/prices.json`));
  if (times.includes(v.collected)) continue;
  const stations: Station[] = JSON.parse(git('show', `${sha}:data/stations.json`)).stations;
  const got: Record<string, [number[], number[]]> = Object.fromEntries(file.areas.map((a) => [a.slug, [[], []]]));
  for (const s of stations) for (const slug of areasOf(s)) FUELS.forEach((f, i) => { const p = v.prices[s.id]?.[f]; if (counts(p, s.postcode, v.middle?.[f])) got[slug][i].push(p.p); });
  times.push(v.collected);
  for (const a of file.areas) series[a.slug].push([mean(got[a.slug][0]), mean(got[a.slug][1])]);
}

const now: Version = read('data/prices.json');
const stations: Station[] = read('data/stations.json').stations;
const countyOf = (pc: string) => { const i = localIndex(council.areas[postcodeArea(pc)], pc); return i === null ? null : council.locals[i][1]; };
const all: Record<string, number> = {};
for (const s of stations) if (!s.temporarilyClosed) { const c = countyOf(s.postcode); if (c) all[c] = (all[c] ?? 0) + 1; }
const areas = file.areas.map((a) => {
  const mine = stations.filter((s) => areasOf(s).includes(a.slug));
  const open = mine.filter((s) => !s.temporarilyClosed);
  const fuels = FUELS.map((f): CombinedFuel => {
    const rows = mine.flatMap((s) => { const p = now.prices[s.id]?.[f]; return counts(p, s.postcode, now.middle?.[f]) ? [{ s, p }] : []; }).sort((x, y) => x.p.p - y.p.p);
    const ps = rows.map((r) => r.p.p);
    const listed = rows.filter((r) => !r.s.temporarilyClosed);
    const cut = listed[Math.min(4, listed.length - 1)].p.p;
    const upTo = listed.filter((r) => r.p.p <= cut);
    // A tie at the fifth price isn't cut short by whim: up to eight are listed, otherwise only those below it and a count.
    const shown = upTo.length <= 8 ? upTo : listed.filter((r) => r.p.p < cut);
    const by: Record<string, number[]> = {};
    for (const r of rows) { const c = countyOf(r.s.postcode); if (c) (by[c] ??= []).push(r.p.p); }
    return {
      n: ps.length,
      most: [ps[Math.floor(ps.length * 0.1)], ps[Math.ceil(ps.length * 0.9) - 1]],
      cheapest: shown.map(({ s, p }) => [s.name, s.brand, s.address.join('|'), s.postcode, p.p, p.u]),
      tied: upTo.length <= 8 ? null : [cut, upTo.length - shown.length],
      counties: Object.fromEntries(Object.entries(by).map(([c, v]) => [c, mean(v)])),
    };
  });
  const names = [...new Set([...Object.keys(fuels[0].counties), ...Object.keys(fuels[1].counties)])].sort();
  const inside: Record<string, number> = {};
  for (const s of open) { const c = countyOf(s.postcode); if (c) inside[c] = (inside[c] ?? 0) + 1; }
  console.log(a.slug, open.length, fuels.map((f) => [f.n, f.most, f.cheapest.length, f.tied]), inside, Object.fromEntries(names.map((n) => [n, all[n]])), series[a.slug].at(-1));
  return { slug: a.slug, name: a.name, about: a.about, stations: open.length, fuels, counties: names.map((n): [string, boolean] => [n, (inside[n] ?? 0) < all[n] * 0.97]) };
});
writeFileSync(`${root}data/combined-averages.json`, JSON.stringify({ collected: now.collected, times, areas, series }));
console.log(times.length, times[0], times.at(-1));
