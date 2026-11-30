// Keeping a page that was left open up to date. The site is rebuilt after each collection (10.15am and 4.15pm), and every
// rebuild renames the data files, so a page opened before it (a tab Safari brings back, or a Home Screen app returned to)
// would show the older prices, then fail to load anything more ("Sorry, the averages couldn't be loaded"). Mixing old and new
// files isn't safe (a station's details are found by its row in an area file, and rows move between collections), so the
// page reloads instead. Where you were is kept: the postcode, journey or compare page is in the address, the choices on the device.
import { indexVersion } from './load.ts';

const RELOADED = 'refueller.reloadedFor';

async function latestVersion(): Promise<string | null> {
  try {
    const res = await fetch('/data/latest.json', { cache: 'no-store' });
    if (!res.ok) return null;
    const v = ((await res.json()) as { version?: unknown }).version;
    return typeof v === 'string' ? v : null;
  } catch {
    return null;
  }
}

let checking: Promise<boolean> | null = null;

// True (and the page reloading) when newer data than this page's is out. At most one reload for each new version, so a file
// genuinely missing from the new build can't set off a loop: then the usual message shows.
export function reloadIfNewer(): Promise<boolean> {
  checking ??= (async () => {
    const mine = indexVersion();
    if (!mine) return false; // nothing loaded yet, so nothing out of date
    const latest = await latestVersion();
    if (!latest || latest === mine) return false;
    try {
      if (sessionStorage.getItem(RELOADED) === latest) return false;
      sessionStorage.setItem(RELOADED, latest);
    } catch {
      return false; // without a way to remember, don't risk reloading over and over
    }
    location.reload();
    return true;
  })().finally(() => {
    setTimeout(() => (checking = null), 30_000);
  });
  return checking;
}

// Checks whenever the page comes back into view (switching back to the tab or the Home Screen app), and when Safari shows a
// page from its memory of earlier pages.
export function watchForNewData() {
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'visible') void reloadIfNewer();
  });
  window.addEventListener('pageshow', (e) => {
    if (e.persisted) void reloadIfNewer();
  });
}
