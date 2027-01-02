// Loading the page's data files (scripts/lib/pageData.ts). Every visitor asks for the same files whatever they type: the
// index, then the postcode areas the eight nearest stations are in. Nothing about a search is in any request.
import type { Area } from './area.ts';
import type { DetailRow, PageIndex, RoadFile } from './pageTypes.ts';
import type { RouteFile } from './route.ts';
import type { PlaceFile } from './places.ts';
import type { AveragesPage } from './averages.ts';
import type { AreaLookup } from './levels.ts';
import type { SeriesGroup } from './compare.ts';
import { reloadIfNewer } from './freshness.ts';

let index: Promise<PageIndex> | null = null;
const areas = new Map<string, Promise<DetailRow[]>>();
const roadFiles = new Map<string, Promise<RoadFile>>();
const postcodeFiles = new Map<string, Promise<Record<string, string>>>();

// A file that isn't there usually means the page was left open across one of the twice-daily rebuilds, which rename the data
// files: then the page reloads with the new data (src/lib/freshness.ts) and this request never settles, so no error is shown.
async function json<T>(url: string, init?: RequestInit): Promise<T> {
  const res = await fetch(url, init);
  if (res.status === 404 && (await reloadIfNewer())) return new Promise<T>(() => {});
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  return (await res.json()) as T;
}

// Which collection's data this page is using, once the index has loaded (null before).
let loadedVersion: string | null = null;
export const indexVersion = () => loadedVersion;

export function loadIndex(): Promise<PageIndex> {
  // Always checked with the website (a quick "not changed" when it hasn't), never taken from the browser's own copy unasked.
  index ??= json<PageIndex>('/data/index.json', { cache: 'no-cache' }).then(
    (ix) => {
      loadedVersion = ix.version;
      return ix;
    },
    (e) => {
      index = null; // try again next time
      throw e;
    },
  );
  return index;
}

export function loadArea(version: string, area: string): Promise<DetailRow[]> {
  const key = `${version}/${area}`;
  if (!areas.has(key)) {
    areas.set(
      key,
      json<DetailRow[]>(`/data/${version}/${encodeURIComponent(area)}.json`).catch((e) => {
        areas.delete(key);
        throw e;
      }),
    );
  }
  return areas.get(key)!;
}

// The calculator's road miles for one postcode area (loaded only when a "Worth driving here?" panel opens). An area with no
// file (no road figures there) gives an empty table rather than an error.
export function loadRoads(folder: string, area: string): Promise<RoadFile> {
  const key = `${folder}/${area}`;
  if (!roadFiles.has(key)) {
    roadFiles.set(
      key,
      fetch(`/data/${folder}/${encodeURIComponent(area)}.json`).then(
        async (res) => {
          if (res.ok) return res.json() as Promise<RoadFile>;
          if (res.status === 404 && (await reloadIfNewer())) return new Promise<RoadFile>(() => {});
          return {};
        },
        (e) => {
          roadFiles.delete(key);
          throw e;
        },
      ),
    );
  }
  return roadFiles.get(key)!;
}

// Every postcode's position in one postcode area (only when a full postcode is typed; src/lib/postcodes.ts).
export function loadPostcodes(folder: string, area: string): Promise<Record<string, string>> {
  const key = `${folder}/${area}`;
  if (!postcodeFiles.has(key)) {
    postcodeFiles.set(
      key,
      json<Record<string, string>>(`/data/${folder}/${encodeURIComponent(area)}.json`).catch((e) => {
        postcodeFiles.delete(key);
        throw e;
      }),
    );
  }
  return postcodeFiles.get(key)!;
}

// The main roads for "Find cheaper fuel near the route", loaded only when someone plans a journey (about 1.2 MB compressed; the
// browser keeps it, as its name changes only when the roads are rebuilt).
const routeFiles = new Map<string, Promise<RouteFile>>();
export function loadRouteRoads(file: string): Promise<RouteFile> {
  if (!routeFiles.has(file)) {
    routeFiles.set(
      file,
      json<RouteFile>(`/data/${encodeURIComponent(file)}`).catch((e) => {
        routeFiles.delete(file);
        throw e;
      }),
    );
  }
  return routeFiles.get(file)!;
}

// The cities and towns for describing a journey's route: [name, easting, northing, 1 for a city].
let townsFile: { file: string; p: Promise<[string, number, number, number][]> } | null = null;
export function loadTowns(file: string): Promise<[string, number, number, number][]> {
  if (townsFile?.file !== file) townsFile = { file, p: json<[string, number, number, number][]>(`/data/${encodeURIComponent(file)}`) };
  return townsFile.p.catch((e) => {
    townsFile = null;
    throw e;
  });
}

// "The wider picture", loaded with the results.
let averagesFile: { file: string; p: Promise<AveragesPage> } | null = null;
export function loadAverages(file: string): Promise<AveragesPage> {
  if (averagesFile?.file !== file) averagesFile = { file, p: json<AveragesPage>(`/data/${encodeURIComponent(file)}`) };
  return averagesFile.p.catch((e) => {
    averagesFile = null;
    throw e;
  });
}

// Which council area each postcode in one postcode area is in (src/lib/levels.ts), loaded with the results.
const councilFiles = new Map<string, Promise<AreaLookup>>();
export function loadCouncils(folder: string, area: string): Promise<AreaLookup> {
  const key = `${folder}/${area}`;
  if (!councilFiles.has(key)) councilFiles.set(key, json<AreaLookup>(`/data/${encodeURIComponent(folder)}/${encodeURIComponent(area)}.json`));
  return councilFiles.get(key)!.catch((e) => {
    councilFiles.delete(key);
    throw e;
  });
}

// One group's whole record (a region or country, or "national"), for "Compare areas over time", loaded when an area in it is chosen.
const seriesFiles = new Map<string, Promise<SeriesGroup>>();
export function loadSeriesGroup(folder: string, group: string): Promise<SeriesGroup> {
  const k = `${folder}/${group}`;
  if (!seriesFiles.has(k)) seriesFiles.set(k, json<SeriesGroup>(`/data/${encodeURIComponent(folder)}/${encodeURIComponent(group)}.json`));
  return seriesFiles.get(k)!.catch((e) => {
    seriesFiles.delete(k);
    throw e;
  });
}

// One group's areas (a region's or country's, "national" or "combined"), for an area's own page (src/lib/area.ts).
const areaFiles = new Map<string, Promise<Record<string, Area>>>();
export function loadAreaGroup(folder: string, group: string): Promise<Record<string, Area>> {
  const k = `${folder}/${group}`;
  if (!areaFiles.has(k)) areaFiles.set(k, json<Record<string, Area>>(`/data/${encodeURIComponent(folder)}/${encodeURIComponent(group)}.json`));
  return areaFiles.get(k)!.catch((e) => {
    areaFiles.delete(k);
    throw e;
  });
}

// The place names for the journey planner, loaded the first time a name is typed there.
let placeFile: { file: string; p: Promise<PlaceFile> } | null = null;
export function loadPlaces(file: string): Promise<PlaceFile> {
  if (placeFile?.file !== file) placeFile = { file, p: json<PlaceFile>(`/data/${encodeURIComponent(file)}`) };
  return placeFile.p.catch((e) => {
    placeFile = null;
    throw e;
  });
}
