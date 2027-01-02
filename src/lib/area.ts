// "See prices across an area" (mock-up, January 2nd 2027): any county, region, nation, council area in Scotland or Wales, or combined
// area on one page (src/components/Area.tsx). Areas go by the keys used everywhere else ("K:Berkshire"; "A:" for a combined area), and
// by the address the other baish.net sites use (#county/berkshire). Figures: scripts/lib/areaData.ts.
import { slug, type Kind } from './compare.ts';
import { keyName, pence, type Averages, type Pair } from './levels.ts';

export type CheapRow = [name: string, brand: string, address: string, postcode: string, pence: number, updated: string];
export type AreaFuel = { most: [number, number]; cheapest: CheapRow[]; tied: [number, number] | null };
export type Area = { stations: number; fuels: [AreaFuel | null, AreaFuel | null]; parts: [name: string, now: Pair, part: boolean][] };
/** A combined area's name and what it's made up of (the master copy is areas/ in clockwheel). */
export type Combined = { name: string; about?: string };

const WORD: Partial<Record<Kind, string>> = { K: 'county', R: 'region', N: 'nation', C: 'council', A: 'combination' };
export type AreaTarget = { kind: 'area'; type: string; slug: string };
export const areaHash = (key: string) => `${WORD[key[0] as Kind]}/${slug(keyName(key))}`;
export function readAreaHash(h: string): AreaTarget | null {
  const m = /^(county|region|nation|council|combination)\/([a-z0-9-]+)$/.exec(h);
  return m ? { kind: 'area', type: m[1], slug: m[2] } : null;
}
/** The areas with a page, of one kind, in alphabetical order. England's council areas have none. */
export function areasOf(kind: Kind, latest: Averages, locals: [string, string | null, string | null, string][]): string[] {
  const has = (k: string) => latest[k]?.some((v) => v !== null);
  return Object.keys(latest)
    .filter((k) => k !== 'GB' && k[0] === kind && has(k) && (kind !== 'C' || locals.some((l) => l[0] === k.slice(2) && l[3] !== 'England')))
    .sort((a, b) => keyName(a).localeCompare(keyName(b), 'en-GB'));
}
export const keyFor = (t: AreaTarget, latest: Averages, locals: [string, string | null, string | null, string][]): string | null =>
  (['K', 'R', 'N', 'C', 'A'] as Kind[]).filter((k) => WORD[k] === t.type).flatMap((k) => areasOf(k, latest, locals)).find((k) => slug(keyName(k)) === t.slug) ?? null;

const r1 = (p: number) => Math.round(p * 10) / 10;
/** "down 0.4p", "up 1.2p", "no change", from the figures as shown. */
export function moved(now: number, then: number): string {
  const d = r1(r1(now) - r1(then));
  return d === 0 ? 'no change' : `${d < 0 ? 'down' : 'up'} ${Math.abs(d).toFixed(1)}p`;
}
/** "0.9p more than Great Britain (147.6p)". */
export function against(now: number, gb: number | null): string {
  if (gb === null) return '';
  const d = r1(r1(now) - r1(gb));
  return d === 0 ? `the same as Great Britain (${pence(gb)})` : `${Math.abs(d).toFixed(1)}p ${d < 0 ? 'less' : 'more'} than Great Britain (${pence(gb)})`;
}
