import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Pause, Play, SkipForward } from 'lucide-react';
import { sfx } from '../lib/sfx';

export interface LocalTrack {
  id: string;
  title: string;
  artist: string;
  src: string;
  cover: string;
  startSeconds?: number;
  maxSeconds?: number;
}

const DEFAULT_MAX_SECONDS = 120;
const FADE_OUT_SECONDS = 3;
const BASE_VOLUME = 0.5;

function fmtTime(sec: number): string {
  if (!Number.isFinite(sec) || sec <= 0) return '0:00';
  const m = Math.floor(sec / 60);
  const s = Math.floor(sec % 60);
  return `${m}:${String(s).padStart(2, '0')}`;
}

interface LocalMusicPlayerProps {
  tracks: LocalTrack[];
  shouldPlay: boolean;
  muted: boolean;
}

type PlayerStatus = 'idle' | 'playing' | 'paused' | 'blocked' | 'error';

export const LocalMusicPlayer: React.FC<LocalMusicPlayerProps> = ({
  tracks,
  shouldPlay,
  muted,
}) => {
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const triedAutoPlayRef = useRef(false);
  const userPausedRef = useRef(false);
  const advancingRef = useRef(false);
  const needsSeekRef = useRef(true);
  const mutedRef = useRef(muted);
  const shouldPlayRef = useRef(shouldPlay);

  // First-time visitors always start on "New Person, Same Old Mistakes"; returning visitors get a random track
  const [trackIdx, setTrackIdx] = useState(() => {
    if (tracks.length === 0) return 0;
    try {
      const seen = localStorage.getItem('portfolio_music_visited');
      if (!seen) {
        localStorage.setItem('portfolio_music_visited', '1');
        const idx = tracks.findIndex((t) => t.id === 'new-person-same-old-mistakes');
        return idx >= 0 ? idx : 0;
      }
    } catch {
      // Fallback to first track if storage is unavailable
      return 0;
    }
    return Math.floor(Math.random() * tracks.length);
  });
  const [status, setStatus] = useState<PlayerStatus>('idle');
  const [playing, setPlaying] = useState(false);
  const [elapsed, setElapsed] = useState(0);
  const [rawDuration, setRawDuration] = useState(0);

  const track = tracks[trackIdx % Math.max(1, tracks.length)];
  const startSeconds = track?.startSeconds ?? 0;
  const maxSeconds = track?.maxSeconds ?? DEFAULT_MAX_SECONDS;
  const clipDuration =
    rawDuration > 0 && rawDuration > startSeconds
      ? Math.min(rawDuration - startSeconds, maxSeconds)
      : maxSeconds;
  const endSeconds = startSeconds + clipDuration;

  useEffect(() => {
    mutedRef.current = muted;
    if (audioRef.current) {
      audioRef.current.muted = muted;
    }
  }, [muted]);

  useEffect(() => {
    shouldPlayRef.current = shouldPlay;
  }, [shouldPlay]);

  const seekToCue = useCallback(
    (el: HTMLAudioElement) => {
      if (!needsSeekRef.current) return;
      if (el.readyState >= 1) {
        try {
          el.currentTime = startSeconds;
          needsSeekRef.current = false;
        } catch {
          // Wait for metadata/canplay to seek
        }
      }
    },
    [startSeconds]
  );

  const tryPlay = useCallback(
    (el: HTMLAudioElement) => {
      seekToCue(el);
      el.muted = mutedRef.current;
      const p = el.play();
      if (p && typeof p.then === 'function') {
        p.then(() => {
          setPlaying(true);
          setStatus('playing');
        }).catch((err: unknown) => {
          const name = (err as { name?: string })?.name;
          if (name === 'NotAllowedError') {
            setPlaying(false);
            setStatus('blocked');
          } else {
            setPlaying(false);
            setStatus('error');
          }
        });
      }
    },
    [seekToCue]
  );

  const advanceTrack = useCallback(
    (autoPlay = true) => {
      if (tracks.length <= 1) {
        const el = audioRef.current;
        if (el) {
          needsSeekRef.current = true;
          seekToCue(el);
          el.volume = BASE_VOLUME;
          setElapsed(0);
          if (autoPlay && !userPausedRef.current) tryPlay(el);
        }
        return;
      }
      advancingRef.current = true;
      setTrackIdx((prev) => (prev + 1) % tracks.length);
    },
    [tracks.length, seekToCue, tryPlay]
  );

  // When track changes, jump to its cue point and resume if advancing/already started
  useEffect(() => {
    const el = audioRef.current;
    if (!el || !track) return;
    needsSeekRef.current = true;
    el.volume = BASE_VOLUME;
    el.muted = mutedRef.current;
    setElapsed(0);
    setRawDuration(0);

    const shouldResume = advancingRef.current || (shouldPlayRef.current && !userPausedRef.current);
    advancingRef.current = false;
    if (shouldResume && !mutedRef.current) {
      tryPlay(el);
    }
  }, [track, tryPlay]);

  // Auto-play once intro video completes
  useEffect(() => {
    if (!shouldPlay || muted || triedAutoPlayRef.current || userPausedRef.current) return;
    const el = audioRef.current;
    if (!el) return;
    triedAutoPlayRef.current = true;
    tryPlay(el);
  }, [shouldPlay, muted, tryPlay]);

  // If browser blocked autoplay, retry cleanly on first user gesture
  useEffect(() => {
    if (status !== 'blocked') return;
    const unlock = () => {
      const el = audioRef.current;
      if (!el || userPausedRef.current || mutedRef.current) return;
      tryPlay(el);
    };
    window.addEventListener('pointerdown', unlock, { once: true, passive: true });
    window.addEventListener('keydown', unlock, { once: true, passive: true });
    return () => {
      window.removeEventListener('pointerdown', unlock);
      window.removeEventListener('keydown', unlock);
    };
  }, [status, tryPlay]);

  const handleLoadedMetadata = () => {
    const el = audioRef.current;
    if (!el) return;
    if (Number.isFinite(el.duration) && el.duration > 0) {
      setRawDuration(el.duration);
    }
    seekToCue(el);
  };

  const handleTimeUpdate = () => {
    const el = audioRef.current;
    if (!el) return;
    if (needsSeekRef.current) {
      seekToCue(el);
      return;
    }

    const dur =
      el.duration > 0 && Number.isFinite(el.duration) && el.duration > startSeconds
        ? Math.min(el.duration - startSeconds, maxSeconds)
        : maxSeconds;
    const rel = Math.max(0, el.currentTime - startSeconds);

    setElapsed(Math.min(rel, dur));

    // Smooth fade-out during the last few seconds of the clip
    const remaining = dur - rel;
    if (remaining <= FADE_OUT_SECONDS && remaining > 0) {
      el.volume = Math.max(0.025, (remaining / FADE_OUT_SECONDS) * BASE_VOLUME);
    } else if (el.volume !== BASE_VOLUME) {
      el.volume = BASE_VOLUME;
    }

    if (rel >= dur || el.currentTime >= endSeconds) {
      advanceTrack(true);
    }
  };

  const togglePlay = () => {
    sfx.playClick();
    const el = audioRef.current;
    if (!el) return;
    if (playing) {
      userPausedRef.current = true;
      el.pause();
      setPlaying(false);
      setStatus('paused');
    } else {
      userPausedRef.current = false;
      if (elapsed >= clipDuration - 0.5) {
        needsSeekRef.current = true;
        setElapsed(0);
      }
      el.volume = BASE_VOLUME;
      tryPlay(el);
    }
  };

  const handleNext = () => {
    sfx.playClick();
    userPausedRef.current = false;
    advanceTrack(true);
  };

  const handleSeek = (e: React.ChangeEvent<HTMLInputElement>) => {
    const rel = Math.max(0, Math.min(Number(e.target.value), clipDuration));
    setElapsed(rel);
    needsSeekRef.current = false;
    if (audioRef.current) {
      audioRef.current.currentTime = startSeconds + rel;
      audioRef.current.volume = BASE_VOLUME;
    }
  };

  if (!track) return null;

  const progress = clipDuration > 0 ? Math.min(100, (elapsed / clipDuration) * 100) : 0;

  return (
    <div className="relative flex w-full items-center gap-3.5 border border-[var(--border-sharp)] bg-[var(--bg-void)] p-3 text-left shadow-[4px_4px_0_var(--shadow-hard)]">
      <audio
        ref={audioRef}
        src={track.src}
        preload="metadata"
        onLoadedMetadata={handleLoadedMetadata}
        onTimeUpdate={handleTimeUpdate}
        onEnded={() => advanceTrack(true)}
        onPlay={() => {
          setPlaying(true);
          setStatus('playing');
        }}
        onPause={() => {
          setPlaying(false);
          setStatus((prev) => (prev === 'blocked' || prev === 'error' ? prev : 'paused'));
        }}
        onError={() => {
          setPlaying(false);
          setStatus('error');
        }}
      />

      {/* Album thumbnail */}
      <img
        src={track.cover}
        alt={track.title}
        className="h-14 w-14 shrink-0 border border-[var(--border-sharp)] object-cover"
      />

      {/* Track info & scrub bar */}
      <div className="min-w-0 flex-1">
        <div className="flex items-center justify-between gap-2">
          <div className="min-w-0">
            <div className="truncate font-body text-sm font-semibold text-[var(--ink-primary)]">
              {track.title}
            </div>
            <div className="truncate font-body text-xs text-[var(--ink-muted)]">
              {status === 'error'
                ? 'Audio unavailable'
                : status === 'blocked'
                ? `${track.artist} · Tap play to listen`
                : `${track.artist} · 2:00 cut`}
            </div>
          </div>

          {tracks.length > 1 && (
            <button
              type="button"
              onClick={handleNext}
              aria-label="Next track"
              title="Next track"
              className="flex h-10 w-10 shrink-0 cursor-pointer items-center justify-center border border-[var(--ink-dim)] text-[var(--ink-muted)] transition-colors hover:border-[var(--accent)] hover:text-[var(--accent)] sm:h-8 sm:w-8"
            >
              <SkipForward className="h-3.5 w-3.5" />
            </button>
          )}
        </div>

        <div className="mt-2 flex items-center gap-2.5">
          <span className="w-8 shrink-0 text-[10px] tabular-nums text-[var(--ink-muted)]">
            {fmtTime(elapsed)}
          </span>
          <div className="relative flex h-6 flex-1 items-center sm:h-5">
            <div className="h-1.5 w-full overflow-hidden bg-[var(--ink-dim)]">
              <div
                className="h-full bg-[var(--accent)] transition-[width] duration-200"
                style={{ width: `${progress}%` }}
              />
            </div>
            <input
              type="range"
              min={0}
              max={clipDuration || 1}
              step={1}
              value={elapsed}
              onChange={handleSeek}
              aria-label="Seek track"
              className="absolute inset-x-0 -inset-y-2 w-full cursor-pointer touch-pan-x opacity-0"
            />
          </div>
          <span className="w-8 shrink-0 text-right text-[10px] tabular-nums text-[var(--ink-muted)]">
            {fmtTime(clipDuration)}
          </span>
        </div>
      </div>

      {/* Play / Pause Button */}
      <button
        type="button"
        onClick={togglePlay}
        aria-label={playing ? 'Pause track' : 'Play track'}
        className="flex h-11 w-11 shrink-0 cursor-pointer items-center justify-center border border-[var(--accent)] bg-[var(--accent)] text-[var(--accent-ink)] shadow-[3px_3px_0_var(--shadow-hard)] transition-transform hover:-translate-x-0.5 hover:-translate-y-0.5 active:translate-x-0 active:translate-y-0"
      >
        {playing ? <Pause className="h-4 w-4" /> : <Play className="ml-0.5 h-4 w-4" />}
      </button>
    </div>
  );
};
