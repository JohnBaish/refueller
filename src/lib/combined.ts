// Combined areas: made-up areas for particular groups of people, the same on every baish.net site that has them (the master copy is
// areas/ in clockwheel). One small file holds every one, so choosing an area tells the website nothing about which.
import { pence, type Pair } from './levels.ts';

export type CheapRow = [name: string, brand: string, address: string, postcode: string, pence: number, updated: string];
export type CombinedFuel = { n: number; most: [number, number]; cheapest: CheapRow[]; tied: [number, number] | null; counties: Record<string, number | null> };
export type CombinedArea = { slug: string; name: string; about?: string | string[]; stations: number; fuels: CombinedFuel[]; counties: [name: string, part: boolean][] };
export type CombinedFile = { collected: string; times: string[]; areas: CombinedArea[]; series: Record<string, Pair[]> };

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
