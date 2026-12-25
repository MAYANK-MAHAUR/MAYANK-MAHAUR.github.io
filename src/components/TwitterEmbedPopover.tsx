import React, { useEffect, useState } from 'react';
import { ArrowUpRight, Heart, Repeat2, Eye } from 'lucide-react';
import { TWITTER_EMBED_POSTS } from '../data/portfolio';

interface TweetData {
  id: string;
  url: string;
  authorName: string;
  authorHandle: string;
  avatar?: string;
  text: string;
  createdAt?: string;
  likes?: number;
  retweets?: number;
  views?: number;
  image?: string;
}

interface CacheBundle {
  posts: TweetData[];
  ts: number;
}

const CACHE_KEY = 'x_featured_posts_cache_v4';
const CACHE_TTL = 1000 * 60 * 60 * 2; // 2 hours

let memoryTweets: TweetData[] | null = null;
let fetchPromise: Promise<TweetData[]> | null = null;

function fmtNum(n?: number): string {
  if (n === undefined || n === null) return '';
  if (n >= 1000000) return `${(n / 1000000).toFixed(1)}M`;
  if (n >= 1000) return `${(n / 1000).toFixed(1)}K`;
  return String(n);
}

function fmtDate(raw?: string): string {
  if (!raw) return '';
  const d = new Date(raw);
  if (Number.isNaN(d.getTime())) return '';
  return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }).toUpperCase();
}

function readCache(): TweetData[] | null {
  try {
    const raw = localStorage.getItem(CACHE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as CacheBundle;
    if (Date.now() - parsed.ts < CACHE_TTL && parsed.posts?.length) {
      return parsed.posts;
    }
  } catch {
    // ignore storage errors
  }
  return null;
}

async function fetchOneTweet(
  id: string,
  handle: string,
  fallbackUrl: string,
  fallbackText: string
): Promise<TweetData> {
  try {
    const res = await fetch(`https://api.fxtwitter.com/${handle}/status/${id}`);
    if (!res.ok) throw new Error('fxtwitter error');
    const json = await res.json();
    const tw = json?.tweet;
    if (!tw) throw new Error('empty tweet');

    const img =
      tw.media?.photos?.[0]?.url ||
      tw.media?.all?.[0]?.thumbnail_url ||
      tw.media?.all?.[0]?.url ||
      tw.quote?.media?.photos?.[0]?.url ||
      tw.quote?.media?.all?.[0]?.thumbnail_url ||
      tw.quote?.media?.all?.[0]?.url ||
      undefined;

    const rawText = (tw.text || '').trim();
    const quoteText = (tw.quote?.text || '').trim();
    const quoteAuthor = tw.quote?.author?.screen_name
      ? `@${tw.quote.author.screen_name}: `
      : '';
    const displayText =
      rawText && !/^https?:\/\/\S+$/.test(rawText)
        ? rawText
        : quoteText
        ? `${quoteAuthor}${quoteText}`
        : fallbackText;

    return {
      id,
      url: fallbackUrl,
      authorName: tw.author?.name || handle,
      authorHandle: `@${tw.author?.screen_name || handle}`,
      avatar: tw.author?.avatar_url,
      text: displayText,
      createdAt: tw.created_at,
      likes: tw.likes,
      retweets: tw.retweets,
      views: tw.views,
      image: img,
    };
  } catch {
    return {
      id,
      url: fallbackUrl,
      authorName: handle,
      authorHandle: `@${handle}`,
      text: fallbackText,
    };
  }
}

export function loadFeaturedTweets(): Promise<TweetData[]> {
  if (memoryTweets) return Promise.resolve(memoryTweets);
  const stored = readCache();
  if (stored) {
    memoryTweets = stored;
    return Promise.resolve(stored);
  }
  if (fetchPromise) return fetchPromise;

  fetchPromise = Promise.all(
    TWITTER_EMBED_POSTS.map((p) => fetchOneTweet(p.id, p.handle, p.url, p.fallbackText))
  ).then((posts) => {
    memoryTweets = posts;
    try {
      const bundle: CacheBundle = { posts, ts: Date.now() };
      localStorage.setItem(CACHE_KEY, JSON.stringify(bundle));
    } catch {
      // ignore quota errors
    }
    return posts;
  });

  return fetchPromise;
}

export function preloadFeaturedTweets() {
  loadFeaturedTweets().catch(() => {});
}

export const TwitterEmbedPopover: React.FC<{ isLight?: boolean }> = ({
  isLight: _isLight,
}) => {
  const [posts, setPosts] = useState<TweetData[] | null>(() => memoryTweets ?? readCache());

  useEffect(() => {
    let active = true;
    loadFeaturedTweets().then((data) => {
      if (active) setPosts(data);
    });
    return () => {
      active = false;
    };
  }, []);

  return (
    <div
      role="region"
      aria-label="Featured X posts"
      style={{ backgroundColor: 'var(--bg-panel)' }}
      className="dither-card !bg-[var(--bg-panel)] max-h-[66dvh] w-[min(680px,calc(100vw-24px))] overflow-y-auto p-3 text-left"
    >
      {/* Header matching site typography */}
      <div className="mb-2.5 flex items-center justify-between border-b border-[var(--ink-dim)] pb-1.5 text-[10px] tracking-widest">
        <span className="font-pixel text-[var(--ink-primary)]">FEATURED MENTIONS</span>
        <span className="tabular-nums text-[var(--accent)]">
          {String(TWITTER_EMBED_POSTS.length).padStart(2, '0')} POSTS
        </span>
      </div>

      {/* Compact horizontal side-by-side grid for all 3 featured posts */}
      <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-3">
        {posts
          ? posts.map((post) => (
              <a
                key={post.id}
                href={post.url}
                target="_blank"
                rel="noreferrer"
                className="group flex flex-col justify-between border border-[var(--ink-dim)] bg-[var(--bg-void)] p-3 transition-colors hover:border-[var(--accent)]"
              >
                <div>
                  {/* Author row */}
                  <div className="mb-2.5 flex items-center justify-between gap-2">
                    <div className="flex min-w-0 items-center gap-2">
                      {post.avatar ? (
                        <img
                          src={post.avatar}
                          alt={post.authorName}
                          loading="eager"
                          className="h-7 w-7 shrink-0 border border-[var(--ink-dim)] object-cover"
                        />
                      ) : (
                        <div className="h-7 w-7 shrink-0 border border-[var(--ink-dim)] bg-[var(--ink-dim)]/30" />
                      )}
                      <div className="min-w-0 leading-tight">
                        <div className="truncate font-pixel text-[10px] text-[var(--ink-primary)] group-hover:text-[var(--accent)]">
                          {post.authorName}
                        </div>
                        <div className="truncate text-[10px] text-[var(--ink-muted)]">
                          {post.authorHandle}
                        </div>
                      </div>
                    </div>
                    <ArrowUpRight className="h-3.5 w-3.5 shrink-0 text-[var(--ink-muted)] transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-[var(--accent)]" />
                  </div>

                  {/* Post text */}
                  <p className="line-clamp-3 whitespace-pre-line text-[10.5px] leading-snug text-[var(--ink-primary)]">
                    {post.text}
                  </p>

                  {/* Optional attached media preview */}
                  {post.image && (
                    <div className="mt-2 overflow-hidden border border-[var(--ink-dim)]">
                      <img
                        src={post.image}
                        alt="Post media"
                        loading="eager"
                        className="h-16 w-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                      />
                    </div>
                  )}
                </div>

                {/* Crisp mono stats footer (stacked cleanly so metrics never collide with dates) */}
                <div className="mt-3 flex flex-col gap-1 border-t border-[var(--ink-dim)]/70 pt-2 text-[10px] tabular-nums tracking-wider text-[var(--ink-muted)]">
                  <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
                    {post.likes !== undefined && (
                      <span className="inline-flex items-center gap-1 whitespace-nowrap">
                        <Heart className="h-2.5 w-2.5 shrink-0 text-[var(--accent)]" />
                        {fmtNum(post.likes)}
                      </span>
                    )}
                    {post.retweets !== undefined && (
                      <span className="inline-flex items-center gap-1 whitespace-nowrap">
                        <Repeat2 className="h-2.5 w-2.5 shrink-0" />
                        {fmtNum(post.retweets)}
                      </span>
                    )}
                    {post.views !== undefined && (
                      <span className="inline-flex items-center gap-1 whitespace-nowrap">
                        <Eye className="h-2.5 w-2.5 shrink-0" />
                        {fmtNum(post.views)}
                      </span>
                    )}
                  </div>
                  {post.createdAt && (
                    <span className="whitespace-nowrap opacity-85">{fmtDate(post.createdAt)}</span>
                  )}
                </div>
              </a>
            ))
          : TWITTER_EMBED_POSTS.map((p) => (
              <div
                key={p.id}
                className="flex h-36 flex-col justify-between border border-[var(--ink-dim)] bg-[var(--bg-void)] p-3"
              >
                <div className="flex items-center gap-2">
                  <div className="h-7 w-7 animate-pulse bg-[var(--ink-dim)]/50" />
                  <div className="h-3 w-24 animate-pulse bg-[var(--ink-dim)]/50" />
                </div>
                <div className="space-y-2">
                  <div className="h-2.5 w-full animate-pulse bg-[var(--ink-dim)]/40" />
                  <div className="h-2.5 w-4/5 animate-pulse bg-[var(--ink-dim)]/40" />
                </div>
                <div className="text-[10px] tracking-wider text-[var(--ink-muted)]">LOADING POST...</div>
              </div>
            ))}
      </div>
    </div>
  );
};
