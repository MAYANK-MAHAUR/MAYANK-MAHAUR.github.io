import React, { useEffect, useState } from 'react';
import { Gamepad2, Music2 } from 'lucide-react';
import { DISCORD_USER_ID } from '../data/portfolio';

interface LanyardActivity {
  name: string;
  type: number;
  state?: string;
  details?: string;
}

interface LanyardSpotify {
  song: string;
  artist: string;
  album_art_url?: string;
}

interface LanyardUser {
  id: string;
  username: string;
  global_name?: string;
  avatar?: string;
}

interface LanyardData {
  discord_user: LanyardUser;
  discord_status: 'online' | 'idle' | 'dnd' | 'offline';
  activities: LanyardActivity[];
  spotify?: LanyardSpotify | null;
}

let cachedPresence: LanyardData | null = null;
let notMonitored = false;
let inflight: Promise<LanyardData | null> | null = null;

function fetchLanyard(): Promise<LanyardData | null> {
  if (cachedPresence) return Promise.resolve(cachedPresence);
  if (notMonitored) return Promise.resolve(null);
  if (inflight) return inflight;

  inflight = fetch(`https://api.lanyard.rest/v1/users/${DISCORD_USER_ID}`)
    .then(async (r) => {
      if (r.status === 404) {
        notMonitored = true;
        return null;
      }
      if (!r.ok) return null;
      const json = (await r.json()) as { success?: boolean; data?: LanyardData };
      if (json.success && json.data) {
        cachedPresence = json.data;
        return json.data;
      }
      return null;
    })
    .catch(() => null)
    .finally(() => {
      inflight = null;
    });

  return inflight;
}

export function preloadDiscordPresence() {
  fetchLanyard().catch(() => {});
}

const STATUS_COLOR: Record<LanyardData['discord_status'], string> = {
  online: '#22c55e',
  idle: '#eab308',
  dnd: '#ef4444',
  offline: '#6b7280',
};

export const DiscordPresencePopover: React.FC = () => {
  const [data, setData] = useState<LanyardData | null>(cachedPresence);
  const [loaded, setLoaded] = useState<boolean>(Boolean(cachedPresence || notMonitored));

  useEffect(() => {
    let active = true;
    fetchLanyard().then((res) => {
      if (!active) return;
      setData(res);
      setLoaded(true);
    });
    return () => {
      active = false;
    };
  }, []);

  if (!data) {
    return (
      <div
        role="region"
        aria-label="Discord profile"
        style={{ backgroundColor: 'var(--bg-panel)' }}
        className="dither-card !bg-[var(--bg-panel)] w-[290px] max-w-[92vw] p-4 text-left"
      >
        <div className="mb-2 flex items-center justify-between border-b border-[var(--ink-dim)] pb-2 text-[10px] tracking-widest">
          <span className="font-pixel text-[var(--ink-primary)]">DISCORD</span>
          <span className="text-[var(--ink-muted)]">
            {loaded ? 'HANDLE READY' : 'LOADING...'}
          </span>
        </div>
        <p className="font-pixel text-xs text-[var(--ink-primary)]">um.mayankmahaur</p>
        <p className="mt-1 text-[10px] tabular-nums text-[var(--ink-muted)]">
          ID: {DISCORD_USER_ID}
        </p>
        {loaded && (
          <p className="font-body mt-2.5 text-[11px] leading-relaxed text-[var(--ink-muted)]">
            Click the Discord card to copy my handle and add me.
          </p>
        )}
      </div>
    );
  }

  const user = data.discord_user;
  const avatarUrl = user.avatar
    ? `https://cdn.discordapp.com/avatars/${user.id}/${user.avatar}.png?size=128`
    : undefined;
  const customStatus = data.activities.find((a) => a.type === 4);
  const gameActivity = data.activities.find((a) => a.type !== 4 && a.name !== 'Spotify');

  return (
    <div
      role="region"
      aria-label="Discord live status"
      style={{ backgroundColor: 'var(--bg-panel)' }}
      className="dither-card !bg-[var(--bg-panel)] w-[300px] max-w-[92vw] p-4 text-left"
    >
      <div className="mb-3 flex items-center justify-between border-b border-[var(--ink-dim)] pb-2 text-[10px] tracking-widest">
        <span className="font-pixel text-[var(--ink-primary)]">DISCORD</span>
        <span className="inline-flex items-center gap-1.5 uppercase text-[var(--ink-primary)]">
          <span
            className="inline-block h-2 w-2"
            style={{ backgroundColor: STATUS_COLOR[data.discord_status] }}
          />
          {data.discord_status}
        </span>
      </div>

      <div className="flex items-center gap-3">
        <div className="relative shrink-0">
          {avatarUrl ? (
            <img
              src={avatarUrl}
              alt={user.global_name || user.username}
              className="h-11 w-11 border border-[var(--border-sharp)] object-cover"
            />
          ) : (
            <div className="h-11 w-11 border border-[var(--border-sharp)] bg-[var(--bg-void)]" />
          )}
          <span
            className="absolute -right-0.5 -bottom-0.5 h-3 w-3 border-2 border-[var(--bg-panel)]"
            style={{ backgroundColor: STATUS_COLOR[data.discord_status] }}
          />
        </div>
        <div className="min-w-0">
          <div className="truncate font-pixel text-xs text-[var(--ink-primary)]">
            {user.global_name || user.username}
          </div>
          <div className="truncate text-[11px] text-[var(--ink-muted)]">@{user.username}</div>
          {customStatus?.state && (
            <div className="font-body mt-0.5 truncate text-[11px] text-[var(--ink-primary)]/85">
              {customStatus.state}
            </div>
          )}
        </div>
      </div>

      {data.spotify && (
        <div className="mt-3 flex items-center gap-2.5 border border-[var(--ink-dim)] bg-[var(--bg-void)] p-2">
          {data.spotify.album_art_url ? (
            <img
              src={data.spotify.album_art_url}
              alt={data.spotify.song}
              className="h-9 w-9 shrink-0 object-cover"
            />
          ) : (
            <Music2 className="h-5 w-5 shrink-0 text-[var(--accent)]" />
          )}
          <div className="min-w-0 leading-tight">
            <div className="truncate font-body text-[11px] font-semibold text-[var(--ink-primary)]">
              {data.spotify.song}
            </div>
            <div className="truncate font-body text-[10px] text-[var(--ink-muted)]">
              {data.spotify.artist}
            </div>
          </div>
        </div>
      )}

      {!data.spotify && gameActivity && (
        <div className="mt-3 flex items-center gap-2.5 border border-[var(--ink-dim)] bg-[var(--bg-void)] p-2.5">
          <Gamepad2 className="h-4 w-4 shrink-0 text-[var(--accent)]" />
          <div className="min-w-0 leading-tight">
            <div className="truncate font-body text-[11px] font-semibold text-[var(--ink-primary)]">
              {gameActivity.name}
            </div>
            {(gameActivity.details || gameActivity.state) && (
              <div className="truncate font-body text-[10px] text-[var(--ink-muted)]">
                {gameActivity.details || gameActivity.state}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
