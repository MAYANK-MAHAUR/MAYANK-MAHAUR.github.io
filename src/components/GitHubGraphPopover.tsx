import React, { useEffect, useState } from 'react';
import { GITHUB_USERNAME } from '../data/portfolio';

interface Contribution {
  date: string;
  count: number;
  level: 0 | 1 | 2 | 3 | 4;
}

interface ContributionResponse {
  contributions?: Contribution[];
}

interface CachedGitHubData {
  total: number;
  weeks: Contribution[][];
  ts: number;
}

const CACHE_KEY = `gh_contrib_${GITHUB_USERNAME}_v1`;
const CACHE_TTL = 1000 * 60 * 60; // 1 hour

let memoryCache: CachedGitHubData | null = null;
let fetchPromise: Promise<CachedGitHubData> | null = null;

function readStorage(): CachedGitHubData | null {
  try {
    const raw = localStorage.getItem(CACHE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as CachedGitHubData;
    if (Date.now() - parsed.ts < CACHE_TTL && parsed.weeks?.length) {
      return parsed;
    }
  } catch {
    // ignore storage errors
  }
  return null;
}

export function loadContributions(): Promise<CachedGitHubData> {
  if (memoryCache) return Promise.resolve(memoryCache);
  const stored = readStorage();
  if (stored) {
    memoryCache = stored;
    return Promise.resolve(stored);
  }
  if (fetchPromise) return fetchPromise;

  fetchPromise = fetch(
    `https://github-contributions-api.jogruber.de/v4/${GITHUB_USERNAME}?y=last`
  )
    .then((r) => {
      if (!r.ok) throw new Error('GitHub API error');
      return r.json() as Promise<ContributionResponse>;
    })
    .then((json) => {
      const list = json.contributions ?? [];
      const total = list.reduce((sum, item) => sum + (item.count || 0), 0);
      const recent = list.slice(-182); // last 26 weeks
      const weeks: Contribution[][] = [];
      for (let i = 0; i < recent.length; i += 7) {
        weeks.push(recent.slice(i, i + 7));
      }
      const result: CachedGitHubData = { total, weeks, ts: Date.now() };
      memoryCache = result;
      try {
        localStorage.setItem(CACHE_KEY, JSON.stringify(result));
      } catch {
        // ignore quota errors
      }
      return result;
    });

  return fetchPromise;
}

export function preloadGitHubContributions() {
  loadContributions().catch(() => {});
}

export const GitHubGraphPopover: React.FC = () => {
  const [data, setData] = useState<CachedGitHubData | null>(() => memoryCache ?? readStorage());
  const [error, setError] = useState(false);

  useEffect(() => {
    let active = true;
    loadContributions()
      .then((res) => {
        if (active) setData(res);
      })
      .catch(() => {
        if (active) setError(true);
      });
    return () => {
      active = false;
    };
  }, []);

  const levelStyle = (level: 0 | 1 | 2 | 3 | 4): React.CSSProperties => {
    switch (level) {
      case 0:
        return {
          backgroundColor: 'var(--bg-panel-elevated)',
          border: '1px solid var(--ink-dim)',
        };
      case 1:
        return {
          backgroundColor: 'var(--accent)',
          opacity: 0.38,
          border: '1px solid transparent',
        };
      case 2:
        return {
          backgroundColor: 'var(--accent)',
          opacity: 0.58,
          border: '1px solid transparent',
        };
      case 3:
        return {
          backgroundColor: 'var(--accent)',
          opacity: 0.78,
          border: '1px solid transparent',
        };
      case 4:
        return {
          backgroundColor: 'var(--accent)',
          opacity: 1,
          border: '1px solid transparent',
        };
    }
  };

  return (
    <div
      role="region"
      aria-label="GitHub contribution graph"
      style={{ backgroundColor: 'var(--bg-panel)' }}
      className="dither-card !bg-[var(--bg-panel)] w-[300px] max-w-[92vw] p-3.5 text-left sm:w-[344px]"
    >
      <div className="mb-2.5 flex items-center justify-between gap-2 text-[10px] tracking-widest">
        <span className="font-pixel text-[var(--ink-primary)]">@{GITHUB_USERNAME}</span>
        <span className="tabular-nums text-[var(--accent)]">
          {data ? `${data.total} COMMITS` : error ? 'OFFLINE' : 'LOADING...'}
        </span>
      </div>

      {data ? (
        <div className="flex gap-[2px] overflow-x-auto pb-0.5 sm:gap-[3px]">
          {data.weeks.map((week, wi) => (
            <div key={wi} className="flex flex-col gap-[2px] sm:gap-[3px]">
              {week.map((day) => (
                <span
                  key={day.date}
                  title={`${day.date}: ${day.count} contributions`}
                  className="block h-[8px] w-[8px] shrink-0"
                  style={levelStyle(day.level)}
                />
              ))}
            </div>
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-18 gap-[3px] py-1">
          {Array.from({ length: 72 }).map((_, i) => (
            <span
              key={i}
              className="block h-[8px] w-[8px] animate-pulse bg-[var(--ink-dim)] opacity-40"
            />
          ))}
        </div>
      )}

      <div className="mt-2 flex items-center justify-between text-[10px] tracking-wider text-[var(--ink-muted)]">
        <span>LAST 6 MONTHS</span>
        <div className="flex items-center gap-1">
          <span>LESS</span>
          {([0, 1, 2, 3, 4] as const).map((lv) => (
            <span key={lv} className="inline-block h-[7px] w-[7px]" style={levelStyle(lv)} />
          ))}
          <span>MORE</span>
        </div>
      </div>
    </div>
  );
};
