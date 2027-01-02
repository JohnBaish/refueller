// Each area's own figures at the latest collection, for "See prices across an area" (src/components/Area.tsx; mock-up, January 2nd
// 2027): how many stations, the range most prices fall in, the cheapest stations, and the smaller areas inside it. Counties, regions,
// nations, council areas in Scotland and Wales, and combined areas, made at every build.
import { combinedAreasAt, type CombinedAreasFile } from './combinedAreas.ts';
import { toBritishGrid } from './grid.ts';
import { counts, FUELS, type Averages } from '../../src/lib/averages.ts';
import type { Area, AreaFuel, Combined } from '../../src/lib/area.ts';
import { groupOf } from '../../src/lib/compare.ts';
import { levelKeys, localIndex, MIN_STATIONS, type CouncilAreas, type Pair } from '../../src/lib/levels.ts';
import { positionAgrees, postcodeArea, type Outcodes, type Price, type Station } from '../../src/lib/search.ts';

const SHOWN = 5;
const MOST = 8; // a tie at the fifth price is shown whole up to this many
const mean = (v: number[]) => (v.length >= MIN_STATIONS ? Math.round((v.reduce((a, b) => a + b, 0) / v.length) * 100) / 100 : null);

export function areaFiles(
  stations: Station[],
  prices: Record<string, { e10?: Price; diesel?: Price }>,
  middle: { e10?: number; diesel?: number },
  outcodes: Outcodes,
  council: CouncilAreas,
  combined: CombinedAreasFile | null,
  latest: Averages,
): { groups: Map<string, Record<string, Area>>; combined: Combined[] } {
  const at = combined ? combinedAreasAt(combined) : () => [];
  const nameOf = new Map(combined?.areas.map((a) => [a.slug, a.name]));
  const inside = new Map<string, Station[]>();
  const localOf = new Map<Station, number | null>();
  for (const s of stations) {
    const i = localIndex(council.areas[postcodeArea(s.postcode)], s.postcode);
    localOf.set(s, i);
    const g = toBritishGrid(s.lat, s.lon);
    const keys = [...(i === null ? [] : levelKeys(council.locals[i])), ...(positionAgrees(s, outcodes) ? at(g.easting, g.northing).map((x) => `A:${nameOf.get(x)}`) : [])];
    for (const k of keys) {
      // English council areas have no page of their own.
      if (k[0] === 'C' && council.locals[i!][3] === 'England') continue;
      if (!inside.has(k)) inside.set(k, []);
      inside.get(k)!.push(s);
    }
  }
  const countyOf = (s: Station) => { const i = localOf.get(s); return typeof i === 'number' ? council.locals[i][1] : null; };
  const open = (s: Station) => !s.temporarilyClosed;
  const groups = new Map<string, Record<string, Area>>();
  for (const [key, mine] of inside) {
    const priced = (list: Station[], f: 'e10' | 'diesel') => list.flatMap((s) => { const p = prices[s.id]?.[f]; return counts(p, s.postcode, middle[f]) ? [{ s, p }] : []; });
    const fuels = FUELS.map((f): AreaFuel | null => {
      const rows = priced(mine, f).sort((x, y) => x.p.p - y.p.p || x.s.name.localeCompare(y.s.name));
      if (rows.length < MIN_STATIONS) return null;
      const ps = rows.map((r) => r.p.p);
      const listed = rows.filter((r) => open(r.s));
      const cut = listed[Math.min(SHOWN, listed.length) - 1]?.p.p ?? 0;
      const upTo = listed.filter((r) => r.p.p <= cut);
      const shown = upTo.length <= MOST ? upTo : listed.filter((r) => r.p.p < cut);
      return {
        most: [ps[Math.floor(ps.length * 0.1)], ps[Math.ceil(ps.length * 0.9) - 1]],
        cheapest: shown.map(({ s, p }) => [s.name, s.brand, s.address.join('|'), s.postcode, p.p, p.u]),
        tied: upTo.length > shown.length ? [cut, upTo.length - shown.length] : null,
      };
    }) as [AreaFuel | null, AreaFuel | null];
    // The smaller areas inside it: a county's council areas, a region's counties, a nation's regions (or council areas), and the
    // counties a combined area covers, with a note where it covers only part of one.
    const parts: Area['parts'] = [];
    if (key[0] === 'A') {
      for (const c of new Set(mine.map(countyOf))) {
        if (!c) continue;
        const here = mine.filter((s) => countyOf(s) === c);
        const all = stations.filter((s) => countyOf(s) === c);
        parts.push([c, FUELS.map((f) => mean(priced(here, f).map((r) => r.p.p))) as Pair, here.length < all.length * 0.97]);
      }
    } else if (key[0] !== 'C') {
      const col = 'CKRN'.indexOf(key[0]) as 1 | 2 | 3;
      const locals = council.locals.filter((l) => l[col] === key.slice(2));
      const next = (c: 0 | 1 | 2) => [...new Set(locals.map((l) => l[c]).filter((x): x is string => !!x))].map((n) => `${'CKR'[c]}:${n}`);
      let keys = col === 1 ? next(0) : next((col - 1) as 1 | 2);
      if (keys.length < 2) keys = next(0);
      for (const k of keys) if (latest[k]?.some((v) => v !== null)) parts.push([k.slice(2), latest[k], false]);
    }
    parts.sort((x, y) => (x[1][0] ?? 999) - (y[1][0] ?? 999) || x[0].localeCompare(y[0]));
    const g = groupOf(key, council.locals);
    if (!groups.has(g)) groups.set(g, {});
    groups.get(g)![key] = { stations: mine.filter(open).length, fuels, parts: parts.length > 1 ? parts : [] };
  }
  return { groups, combined: combined?.areas.map((a) => ({ name: a.name, about: a.about })) ?? [] };
}
