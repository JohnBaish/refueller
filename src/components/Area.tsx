import { useEffect, useRef, useState } from 'react';
import { Chart, Swatch, type ChartLine } from './Compare.tsx';
import { ShareButton } from './ShareButton.tsx';
import { gbSeries, type AveragesPage, type Point } from '../lib/averages.ts';
import { against, areaHash, areasOf, keyFor, moved, type Area, type AreaTarget, type CheapRow } from '../lib/area.ts';
import { groupOf, pointsFor, type Kind, type SeriesGroup } from '../lib/compare.ts';
import { dateWords } from '../lib/history.ts';
import { inPlace, keyName, pence } from '../lib/levels.ts';
import { loadAreaGroup, loadAverages, loadIndex, loadSeriesGroup } from '../lib/load.ts';
import type { PageIndex } from '../lib/pageTypes.ts';
import { useIsNarrow } from '../lib/responsive.ts';
import { membersOnly, tidyAddress, tidyName, updatedText, type Station } from '../lib/search.ts';
import { deliver, imageName, LIGHT, makeImage, shareWords } from '../lib/shareImage.ts';

// "See prices across an area" (mock-up, January 2nd 2027, John: one way in from the main page, then a wide choice): the page of lists, and
// an area's own page: the average of each fuel against Great Britain's and how it has moved, the last 30 days, the cheapest stations,
// and the smaller areas inside it. All wording is a draft for John. No dearest stations are named (Fuel Finder's Fair Use policy:
// nothing to hinder a trader), only the range most prices fall in.
const FUEL = ['Unleaded', 'Diesel'] as const;
const DAYS = 30;
const NUM = ['', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine'];

/** The way in under "The wider picture"; the opening screen has a line of text instead (John, January 2nd 2027). */
export const AreasLink = () => (
  <a className="btn btn-secondary cmp-way" href="#areas" data-noprint>
    {/* A folded map (Lucide's), as a pin would suggest one spot (John, January 2nd 2027). */}
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M14.106 5.553a2 2 0 0 0 1.788 0l3.659-1.83A1 1 0 0 1 21 4.619v12.764a1 1 0 0 1-.553.894l-4.553 2.277a2 2 0 0 1-1.788 0l-4.212-2.106a2 2 0 0 0-1.788 0l-3.659 1.83A1 1 0 0 1 3 19.381V6.618a1 1 0 0 1 .553-.894l4.553-2.277a2 2 0 0 1 1.788 0z" />
      <path d="M15 5.764v15" />
      <path d="M9 3.236v15" />
    </svg>
    Focus on a wide area
  </a>
);

/** One list. With a mouse or a finger it goes straight there; with the keyboard, the arrow keys only move through the list and Enter
 *  shows the one chosen (as Hindcaster's). */
function AreaList({ id, label, prompt, note, keys }: { id: string; label: string; prompt: string; note?: string; keys: string[] }) {
  const [chosen, setChosen] = useState('');
  const byKeys = useRef(false);
  const [keyboard, setKeyboard] = useState(false);
  if (!keys.length) return null;
  const go = (k: string) => { location.hash = areaHash(k); };
  return (
    <div>
      <label htmlFor={id}>{label}</label>
      <select
        id={id}
        className="input"
        value={chosen}
        aria-describedby={note ? `${id}-note` : undefined}
        onPointerDown={() => { byKeys.current = false; setKeyboard(false); }}
        onKeyDown={(e) => {
          byKeys.current = true;
          setKeyboard(true);
          if (e.key === 'Enter' && chosen) { e.preventDefault(); go(chosen); }
        }}
        onChange={(e) => { setChosen(e.target.value); if (e.target.value && !byKeys.current) go(e.target.value); }}
      >
        <option value="">{prompt}</option>
        {keys.map((k) => <option key={k} value={k}>{keyName(k)}</option>)}
      </select>
      {note && <p className="hint" id={`${id}-note`}>{note}</p>}
      {chosen && keyboard && <p className="hint">Press Enter to show it.</p>}
    </div>
  );
}

type Base = { index: PageIndex; page: AveragesPage };
function useBase(): [Base | null, boolean] {
  const [base, setBase] = useState<Base | null>(null);
  const [failed, setFailed] = useState(false);
  useEffect(() => {
    let live = true;
    (async () => {
      const index = await loadIndex();
      if (!index.averages || !index.areaPages) throw new Error('No areas');
      const page = await loadAverages(index.averages.file);
      if (live) setBase({ index, page });
    })().catch(() => live && setFailed(true));
    return () => { live = false; };
  }, []);
  return [base, failed];
}

export function AreaChooser() {
  const [base, failed] = useBase();
  if (failed) return <p className="message">Sorry, the areas couldn’t be loaded. Check your connection and try again.</p>;
  if (!base) return <p className="loading">Loading the areas…</p>;
  const keys = (k: Kind) => areasOf(k, base.page.latest[1], base.page.locals);
  return (
    <div className="ca-lists">
      <AreaList id="a-county" label="A county in England" prompt="Choose a county" keys={keys('K')} />
      <AreaList id="a-council" label="A council area in Scotland or Wales" prompt="Choose a council area" keys={keys('C')} />
      <AreaList id="a-region" label="A region or nation" prompt="Choose a region or nation" keys={[...keys('R'), ...keys('N')]} />
      <AreaList id="a-combined" label="A combined area" prompt="Choose a combined area" note="Counties, or parts of them, joined together." keys={keys('A')} />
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
      {tied && <p className="cmp-note">{rows.length ? 'Then ' : ''}{NUM[tied[1]] ?? tied[1]} {tied[1] === 1 ? 'station' : 'stations'} at {tied[0].toFixed(1)}p.</p>}
    </>
  );
}

const KICKER: Record<string, string> = { K: 'County', R: 'Region', N: 'Nation', C: 'Council area', A: 'Combined area' };
const listWords = (xs: string[]) => (xs.length < 2 ? xs.join('') : `${xs.slice(0, -1).join(', ')}${xs.some((x) => x.includes(' and ')) ? ',' : ''} and ${xs[xs.length - 1]}`);

export function AreaPage({ target }: { target: AreaTarget }) {
  const narrow = useIsNarrow(720);
  const [base, failedBase] = useBase();
  const [got, setGot] = useState<{ key: string; area: Area; group: SeriesGroup } | null>(null);
  const [failed, setFailed] = useState(false);
  const [fuel, setFuel] = useState<0 | 1>(0);
  const key = base ? keyFor(target, base.page.latest[1], base.page.locals) : null;
  useEffect(() => {
    if (!base || !key) return;
    let live = true;
    const g = groupOf(key, base.page.locals);
    Promise.all([loadAreaGroup(base.index.areaPages!.folder, g), loadSeriesGroup(base.index.averages!.series, g)]).then(
      ([areas, group]) => live && setGot({ key, area: areas[key], group }),
      () => live && setFailed(true),
    );
    return () => { live = false; };
  }, [base, key]);
  if (failed || failedBase) return <p className="message">Sorry, the prices couldn’t be loaded. Check your connection and try again.</p>;
  if (base && !key) return <><p className="message">There’s no area with that name in Refueller’s list.</p><AreaChooser /></>;
  if (!base || !key || !got || got.key !== key) return <p className="loading">Loading the prices…</p>;
  const { page } = base;
  const { area, group } = got;
  const name = keyName(key);
  const combined = key[0] === 'A';
  const where = combined ? 'in this combined area' : inPlace(name);
  const series = group.areas[key];
  const last = page.latest[1][key];
  const lastMs = Date.parse(base.index.collected);
  const gb = page.latest[1].GB ?? [null, null];
  const now = Date.now();
  const mine: Point[] = pointsFor(group.times, series, fuel, DAYS, lastMs);
  const country = gbSeries(page, fuel === 0 ? 'e10' : 'diesel');
  const lines: ChartLine[] = [
    { id: 'a', label: name.length > 24 ? 'This area' : name, colour: 'var(--k0)', dotted: false, pts: mine },
    { id: 'gb', label: 'Great Britain', colour: 'var(--g-avg)', dotted: false, pts: country },
  ];
  const share = async () => {
    const canvas = makeImage({
      heading: `${FUEL[fuel]}: average prices`,
      sub: `${name} and Great Britain, ${dateWords(mine[0].t, false)} to ${dateWords(lastMs, false)}`,
      panels: [{ change: false, lines: [{ label: name, colour: LIGHT.k[0], style: 'solid', pts: mine }, { label: 'Great Britain', colour: LIGHT.gb, style: 'solid', pts: country }] }],
      named: true,
    });
    const text = `Average ${FUEL[fuel].toLowerCase()} prices ${inPlace(name)} over the last month, from Refueller.`;
    return deliver(canvas, imageName(lastMs), shareWords('Average prices', text, areaHash(key)));
  };
  const about = base.index.areaPages!.combined.find((c) => c.name === name)?.about;
  const councils = key[0] === 'K' ? page.locals.filter((l) => l[1] === name).map((l) => l[0]).sort() : [];
  // What the smaller areas are: a combined area's and a region's counties, a nation's regions, otherwise council areas.
  const kind = combined ? 'County' : page.locals.some((l) => l[2] === area.parts[0]?.[0]) && key[0] === 'N' ? 'Region' : key[0] === 'R' && page.locals.some((l) => l[1] === area.parts[0]?.[0]) && name !== 'Greater London' ? 'County' : 'Council area';
  return (
    <div className="ca">
      <div className="card-kicker">{KICKER[key[0]]}</div>
      <h2>{name}</h2>
      <p className="ca-sub">{area.stations.toLocaleString('en-GB')} petrol stations. Prices collected at {dateWords(lastMs, true)}.</p>
      <div className="ca-two">
        {([0, 1] as const).map((f) => last[f] !== null && (
          <section className="ca-card" key={f}>
            <h3>{FUEL[f]}</h3>
            <p className="ca-big mono">{pence(last[f]!)}</p>
            <p className="ca-avg">on average, {against(last[f]!, gb[f])}</p>
            <dl>
              {[7, DAYS].map((d) => pointsFor(group.times, series, f, d, lastMs)[0]).map((p) => p && <div key={p.t}><dt>Since {dateWords(p.t, false)}</dt><dd>{moved(last[f]!, p.p)}</dd></div>)}
              {area.fuels[f] && <div><dt>Most stations</dt><dd>{area.fuels[f].most[0].toFixed(1)}p to {area.fuels[f].most[1].toFixed(1)}p</dd></div>}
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
          <span><Swatch colour="var(--k0)" />{name}</span>
          <span><Swatch colour="var(--g-avg)" />Great Britain</span>
        </div>
        <div className="hist cmp-chart"><Chart lines={lines} change={false} narrow={narrow} /></div>
        {mine.length > 0 && <div className="cmp-share-row"><ShareButton what="chart" make={share} /></div>}
      </section>

      <section className="ca-sec">
        <h3>Cheapest {where}</h3>
        <div className="ca-two">
          {([0, 1] as const).map((f) => area.fuels[f] && (
            <div key={f}>
              <h4>{FUEL[f]}</h4>
              <Cheapest rows={area.fuels[f].cheapest} tied={area.fuels[f].tied} now={now} />
            </div>
          ))}
        </div>
      </section>

      {area.parts.length > 0 && (
        <section className="ca-sec">
          <h3>{kind} by {kind.toLowerCase()}</h3>
          <div className="cmp-table ca-table">
            <div className="cmp-row cmp-head"><span>Cheapest unleaded first</span><span className="cmp-p">Unleaded</span><span className="cmp-p">Diesel</span></div>
            {area.parts.map(([c, pair, part]) => (
              <div className="cmp-row" key={c}>
                <span className="ca-n"><b>{c}</b>{part && <small>only the part in this area</small>}</span>
                {pair.map((p, f) => <span className="cmp-p" key={f}>{p === null ? '–' : pence(p)}</span>)}
              </div>
            ))}
          </div>
        </section>
      )}

      <a className="btn btn-secondary cmp-way" href="#compare">Compare with other areas over time</a>

      <section className="about ca-sec">
        <h3>About this area</h3>
        {about && <p>{about}</p>}
        {councils.length > 1 && <p>{name.replace(/ ceremonial county$/, '')} here means the ceremonial county, made up of these council areas: {listWords(councils)}.</p>}
        <p>
          {combined ? 'A petrol station is included if it stands inside one of these areas.' : 'Which area a petrol station is in is worked out from its postcode.'} “Most
          stations” is the range that eight in 10 of them charge within. Averages leave out unusual prices, and are only shown where at least five stations
          sell the fuel.
        </p>
      </section>
    </div>
  );
}
