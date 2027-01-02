// Checks for "See prices across an area" (src/lib/area.ts, scripts/lib/areaData.ts), with the real files.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { areaFiles } from './lib/areaData.ts';
import { against, areaHash, areasOf, keyFor, moved, readAreaHash } from '../src/lib/area.ts';
import type { AveragesFile } from '../src/lib/averages.ts';
import type { Kind } from '../src/lib/compare.ts';
import type { Station } from '../src/lib/search.ts';

let n = 0;
const check = (name: string, fn: () => void) => { fn(); n++; console.log(`ok   ${name}`); };
const read = (f: string) => JSON.parse(readFileSync(new URL(`../${f}`, import.meta.url), 'utf8'));
const ca = read('data/council-areas.json');
const av: AveragesFile = read('data/averages.json');
const shapes = read('data/combined-areas.json');
const co = read('data/combined-averages.json');
const st: Station[] = read('data/stations.json').stations;
const pr = read('data/prices.json');
const outcodes = read('data/outcodes.json').outcodes;
const lastOf = (slug: string) => co.series[slug][co.series[slug].length - 1];
const latest = { ...av.collections[av.collections.length - 1][1], ...Object.fromEntries(shapes.areas.map((a: { name: string; slug: string }) => [`A:${a.name}`, lastOf(a.slug)])) };
const { groups } = areaFiles(st, pr.prices, pr.middle, outcodes, ca, shapes, latest);
const all = Object.assign({}, ...groups.values());
const keys = (['K', 'C', 'R', 'N', 'A'] as Kind[]).flatMap((k) => areasOf(k, latest, ca.locals));

check('every area offered has its page, and an address that finds it again', () => {
  assert.ok(keys.length > 100);
  for (const k of keys) {
    assert.ok(all[k], k);
    assert.equal(keyFor(readAreaHash(areaHash(k))!, latest, ca.locals), k);
  }
});
check('addresses: the other sites’, and nothing else', () => {
  assert.equal(areaHash('K:Berkshire'), 'county/berkshire');
  for (const a of shapes.areas) assert.equal(areaHash(`A:${a.name}`), `combination/${a.slug}`);
  assert.equal(readAreaHash('county/Berk shire'), null);
  assert.equal(readAreaHash('RG4'), null);
});
check('no English council area has a page; every one offered in Scotland and Wales does', () => {
  assert.ok(!all['C:Reading'] && !keys.includes('C:Reading'));
  assert.ok(all['C:Cardiff'] && keys.includes('C:Cardiff'));
});
check('the cheapest: in order, none closed, unusual or below the range’s own stations', () => {
  const closed = new Set(st.filter((s) => s.temporarilyClosed).map((s) => s.postcode + s.name));
  for (const k of keys) for (const f of all[k].fuels) {
    if (!f) continue;
    const ps = f.cheapest.map((r: unknown[]) => r[4]);
    assert.deepEqual(ps, [...ps].sort((a, b) => a - b), k);
    assert.ok(ps.length <= 8 && (ps.length >= 5 || f.tied), k);
    if (f.tied) assert.ok(ps.every((p: number) => p < f.tied[0]), k);
    for (const r of f.cheapest) assert.ok(!closed.has(r[3] + r[0]), k);
    assert.ok(f.most[0] <= f.most[1]);
  }
});
check('a combined area’s whole counties agree with the county’s own average, and parts are marked', () => {
  const a = all['A:Central Southern England'];
  const at = (c: string) => a.parts.find((p: unknown[]) => p[0] === c);
  for (const f of [0, 1]) assert.ok(Math.abs(at('Berkshire')[1][f] - latest['K:Berkshire'][f]!) < 0.3);
  assert.equal(at('Berkshire')[2], false);
  assert.equal(at('Surrey')[2], true);
});
check('the combined areas’ record: one figure for each area at each collection, in order', () => {
  for (const a of shapes.areas) assert.equal(co.series[a.slug].length, co.times.length);
  assert.deepEqual(co.times, [...co.times].sort());
});
check('words: against Great Britain and how far a price has moved, from the figures as shown', () => {
  assert.equal(against(148.05, 147.59), '0.5p more than Great Britain (147.6p)');
  assert.equal(against(147.6, 147.59), 'the same as Great Britain (147.6p)');
  assert.equal(moved(148.05, 148.5), 'down 0.4p');
  assert.equal(moved(148.04, 148.01), 'no change');
});
console.log(`\nAll ${n} area checks passed.`);
