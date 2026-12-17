import { unstable_cache } from 'next/cache';

const feeds = {
  loto: 'loto?period=3m',
  euromillions: 'euromillions?period=3m',
  foot: 'foot',
  lotofoot: 'lotofoot?period=ALL&limit=5',
} as const;

type Feed = keyof typeof feeds;
type Period = '6M' | '1Y' | 'ALL';
type GridPeriod = { totalGrids: number; countsByFormat: Record<string, number> };
type Fixture = { home: string; away: string; league: string; time: string };
type Grid = { format: number; id: number; iso: string; result: string };
export type PublicOverview = {
  source: Feed;
  draw?: { date: string; numbers: number[]; chance?: number; stars?: number[] };
  count?: number;
  day?: string;
  matches?: Fixture[];
  periods?: Partial<Record<Period, GridPeriod>>;
  grids?: Grid[];
};

function natural(n: unknown): n is number {
  return typeof n === 'number' && Number.isSafeInteger(n) && n >= 0;
}
function balls(value: unknown, size: number, max: number): value is number[] {
  return Array.isArray(value) && value.length === size && new Set(value).size === size &&
    value.every(n => natural(n) && n > 0 && n <= max);
}
function label(value: unknown): value is string {
  return typeof value === 'string' && value.trim().length > 0 && value.length <= 96 &&
    !/[<>@\u0000-\u001f]/.test(value);
}

const formats = [7, 8, 12, 14, 15];

// Only the explicitly selected public fields can enter the page cache.
async function readPublic(source: Feed): Promise<PublicOverview> {
  const res = await fetch('https://lecoupsur.com/api/' + feeds[source], {
    credentials: 'omit', redirect: 'error', cache: 'no-store',
    headers: { Accept: 'application/json' }, signal: AbortSignal.timeout(4800),
  });
  if (!res.ok || !res.headers.get('content-type')?.includes('application/json')) throw Error('feed');
  const data = await res.json();
  if (data?.success !== true || data.isAuthenticated || data.isSubscribed) throw Error('unavailable');
  if (source === 'foot') {
    const matches: Fixture[] = [];
    if (!Array.isArray(data.matches)) throw Error('matches');
    for (const m of data.matches) {
      if (m?.isToday !== true || !label(m.homeTeam) || !label(m.awayTeam) || !label(m.league) ||
          typeof m.time !== 'string' || !/^([01]\d|2[0-3]):[0-5]\d$/.test(m.time)) continue;
      matches.push({ home: m.homeTeam, away: m.awayTeam, league: m.league, time: m.time });
      if (matches.length === 4) break;
    }
    const day = new Intl.DateTimeFormat('fr-FR', { timeZone: 'Europe/Paris', dateStyle: 'long' }).format(new Date());
    return { source, day, matches };
  }
  if (source === 'lotofoot') {
    const periods: PublicOverview['periods'] = {};
    for (const p of ['6M', '1Y', 'ALL'] as const) {
      const row = data.periodsMeta?.[p];
      if (!natural(row?.totalGrids)) continue;
      const countsByFormat: Record<string, number> = {};
      for (const key of formats) {
        const n = row.countsByFormat?.[key];
        if (natural(n)) countsByFormat[key] = n;
      }
      periods[p] = { totalGrids: row.totalGrids, countsByFormat };
    }
    const grids: Grid[] = [];
    for (const g of Array.isArray(data.drawnGrids) ? data.drawnGrids : []) {
      if (!formats.includes(g?.format) || !natural(g.gridNumber) || !g.gridNumber ||
          typeof g.dateIso !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(g.dateIso) ||
          typeof g.combination !== 'string' || g.combination.length !== g.format || !/^[1N2]+$/.test(g.combination)) continue;
      grids.push({ format: g.format, id: g.gridNumber, iso: g.dateIso, result: g.combination });
      if (grids.length === 3) break;
    }
    return { source, periods, grids };
  }
  const d = data.latestDraw;
  if (!label(d?.date) || !/\b\d{4}\b/.test(d.date) || !balls(d.numbers, 5, source === 'loto' ? 49 : 50)) throw Error('draw');
  const overview: PublicOverview = { source };
  if (source === 'loto' && balls([d.chance], 1, 10))
    overview.draw = { date: d.date, numbers: d.numbers, chance: d.chance };
  else if (source === 'euromillions' && balls(d.stars, 2, 12))
    overview.draw = { date: d.date, numbers: d.numbers, stars: d.stars };
  else throw Error('special');
  if (natural(data.totalHistoricalDraws)) overview.count = data.totalHistoricalDraws;
  return overview;
}

// Catch outside the cache so a timeout never replaces a successful result.
const readCached = unstable_cache(readPublic, ['lcs-public-v1'], { revalidate: 300 });
export async function getPublicOverview(source: Feed): Promise<PublicOverview> {
  try { return await readCached(source); }
  catch { return { source }; }
}
