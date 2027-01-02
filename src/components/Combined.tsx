import { useEffect, useState } from 'react';
import { Chart, Swatch, type ChartLine } from './Compare.tsx';
import { ShareButton } from './ShareButton.tsx';
import { gbSeries, type AveragesPage, type Point } from '../lib/averages.ts';
import { against, moved, type CheapRow, type CombinedArea, type CombinedFile } from '../lib/combined.ts';
import { pointsFor } from '../lib/compare.ts';
import { dateWords } from '../lib/history.ts';
import { pence } from '../lib/levels.ts';
import { loadAverages, loadCombined, loadIndex } from '../lib/load.ts';
import { useIsNarrow } from '../lib/responsive.ts';
import { membersOnly, tidyAddress, tidyName, updatedText, type Station } from '../lib/search.ts';
import { deliver, imageName, LIGHT, makeImage, shareWords } from '../lib/shareImage.ts';

// A combined area's own page (mock-up, January 2nd 2027): the average of each fuel against Great Britain's and how it has moved, the
// last 30 days, the cheapest stations, and each county's average. All wording is a draft for John. No dearest stations are named
// (Fuel Finder's Fair Use policy: nothing to hinder a trader), only the range most prices fall in.
const FUEL = ['Unleaded', 'Diesel'] as const;
const DAYS = 30;
const NUM = ['', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine'];

/** "A combined area" on the opening screen and beside an area's name. */
export function CombinedSelect({ value, label }: { value?: string; label: string }) {
  const [areas, setAreas] = useState<CombinedArea[]>([]);
  useEffect(() => {
    loadIndex().then((i) => (i.combined ? loadCombined(i.combined.file) : null)).then((f) => f && setAreas(f.areas), () => {});
  }, []);
  if (!areas.length) return null;
  return (
    <div className="ca-pick" data-noprint>
      <label htmlFor="combined">{label}</label>
      <select id="combined" className="input" value={value ?? ''} onChange={(e) => e.target.value && (location.hash = `combination/${e.target.value}`)}>
        {!value && <option value="">Choose a combined area</option>}
        {areas.map((a) => <option key={a.slug} value={a.slug}>{a.name}</option>)}
      </select>
    </div>
  );
}

function Cheapest({ rows, tied, now }: { rows: CheapRow[]; tied: [number, number] | null; now: number }) {
  return (
    <>
      <ol className="ca-list">
        {rows.map(([name, brand, address, postcode, p, updated], i) => {
          const s = { name, brand, address: address.split('|'), postcode } as Station;
          return (
            <li key={i}>
              <span className="ca-price mono">{p.toFixed(1)}p</span>
              <span>
                <b>{tidyName(name)}</b>{membersOnly(s) && <> <span className="ca-members">Members only</span></>}
                <span className="ca-addr">{tidyAddress(s)}</span>
                <span className="ca-addr">{updatedText(updated, now)}</span>
              </span>
            </li>
          );
        })}
      </ol>
      {tied && <p className="cmp-note">Then {NUM[tied[1]] ?? tied[1]} {tied[1] === 1 ? 'station' : 'stations'} at {tied[0].toFixed(1)}p.</p>}
    </>
  );
}

export function CombinedPage({ slug }: { slug: string }) {
  const narrow = useIsNarrow(720);
  const [got, setGot] = useState<{ file: CombinedFile; page: AveragesPage } | null>(null);
  const [failed, setFailed] = useState(false);
  const [fuel, setFuel] = useState<0 | 1>(0);
  useEffect(() => {
    let live = true;
    (async () => {
      const i = await loadIndex();
      if (!i.combined || !i.averages) throw new Error('No combined areas');
      const [file, page] = await Promise.all([loadCombined(i.combined.file), loadAverages(i.averages.file)]);
      if (live) setGot({ file, page });
    })().catch(() => live && setFailed(true));
    return () => { live = false; };
  }, []);
  if (failed) return <p className="message">Sorry, the prices couldn’t be loaded. Check your connection and try again.</p>;
  if (!got) return <p className="loading">Loading the prices…</p>;
  const { file, page } = got;
  const a = file.areas.find((x) => x.slug === slug);
  if (!a) return <p className="message">There’s no combined area with that name in Refueller’s list.</p>;
  const series = file.series[slug];
  const last = series[series.length - 1];
  const lastMs = Date.parse(file.collected);
  const gb = page.latest[1].GB ?? [null, null];
  const now = Date.now();
  const raw = (f: 0 | 1): [Point[], Point[]] => [pointsFor(file.times, series, f, DAYS, lastMs), gbSeries(page, f === 0 ? 'e10' : 'diesel')];
  const [mine, country] = raw(fuel);
  const lines: ChartLine[] = [
    { id: 'a', label: narrow ? a.name : 'This area', colour: 'var(--k0)', dotted: false, pts: mine },
    { id: 'gb', label: 'Great Britain', colour: 'var(--g-avg)', dotted: false, pts: country },
  ];
  const share = async () => {
    const canvas = makeImage({
      heading: `${FUEL[fuel]}: average prices`,
      sub: `${a.name} and Great Britain, ${dateWords(mine[0].t, false)} to ${dateWords(lastMs, false)}`,
      panels: [{ change: false, lines: [{ label: a.name, colour: LIGHT.k[0], style: 'solid', pts: mine }, { label: 'Great Britain', colour: LIGHT.gb, style: 'solid', pts: country }] }],
      named: true,
    });
    const text = `Average ${FUEL[fuel].toLowerCase()} prices in ${a.name} over the last month, from Refueller.`;
    return deliver(canvas, imageName(lastMs), shareWords('Average prices', text, `combination/${slug}`));
  };
  const counties = [...a.counties].sort((x, y) => (a.fuels[0].counties[x[0]] ?? 999) - (a.fuels[0].counties[y[0]] ?? 999));
  return (
    <div className="ca">
      <div className="card-kicker">Fuel prices</div>
      <h2>{a.name}</h2>
      <p className="ca-sub">{a.stations} petrol stations. Prices collected at {dateWords(lastMs, true)}.</p>
      <CombinedSelect value={slug} label="Choose another combined area" />
      <div className="ca-two">
        {([0, 1] as const).map((f) => last[f] !== null && (
          <section className="ca-card" key={f}>
            <h3>{FUEL[f]}</h3>
            <p className="ca-big mono">{pence(last[f]!)}</p>
            <p className="ca-avg">on average, {against(last[f]!, gb[f])}</p>
            <dl>
              {[7, DAYS].map((d) => pointsFor(file.times, series, f, d, lastMs)[0]).map((p) => p && <div key={p.t}><dt>Since {dateWords(p.t, false)}</dt><dd>{moved(last[f]!, p.p)}</dd></div>)}
              <div><dt>Most stations</dt><dd>{a.fuels[f].most[0].toFixed(1)}p to {a.fuels[f].most[1].toFixed(1)}p</dd></div>
            </dl>
          </section>
        ))}
      </div>

      <section className="ca-sec">
        <h3>The last 30 days</h3>
        <span className="fuel-btns" role="group" aria-label="Fuel">
          {FUEL.map((w, f) => <button key={w} type="button" className="fuel-btn" aria-pressed={fuel === f} onClick={() => setFuel(f as 0 | 1)}>{w}</button>)}
        </span>
        <div className="cmp-key">
          <span><Swatch colour="var(--k0)" />{a.name}</span>
          <span><Swatch colour="var(--g-avg)" />Great Britain</span>
        </div>
        <div className="hist cmp-chart"><Chart lines={lines} change={false} narrow={narrow} /></div>
        <div className="cmp-share-row"><ShareButton what="chart" make={share} /></div>
      </section>

      <section className="ca-sec">
        <h3>Cheapest in this combined area</h3>
        <div className="ca-two">
          {([0, 1] as const).map((f) => (
            <div key={f}>
              <h4>{FUEL[f]}</h4>
              <Cheapest rows={a.fuels[f].cheapest} tied={a.fuels[f].tied} now={now} />
            </div>
          ))}
        </div>
      </section>

      <section className="ca-sec">
        <h3>County by county</h3>
        <div className="cmp-table ca-table">
          <div className="cmp-row cmp-head"><span>Cheapest unleaded first</span><span className="cmp-p">Unleaded</span><span className="cmp-p">Diesel</span></div>
          {counties.map(([c, part]) => (
            <div className="cmp-row" key={c}>
              <span className="ca-n"><b>{c}</b>{part && <small>only the part in this area</small>}</span>
              {([0, 1] as const).map((f) => { const p = a.fuels[f].counties[c]; return <span className="cmp-p" key={f}>{typeof p === 'number' ? pence(p) : '–'}</span>; })}
            </div>
          ))}
        </div>
      </section>

      <a className="btn btn-secondary cmp-way" href="#compare">Compare with other areas over time</a>

      <section className="about ca-sec">
        <h3>About this combined area</h3>
        {[a.about ?? ''].flat().map((t) => <p key={t}>{t}</p>)}
        <p>A petrol station is included if it stands inside one of these areas. “Most stations” is the range that eight in 10 of them charge within.</p>
      </section>
    </div>
  );
}
