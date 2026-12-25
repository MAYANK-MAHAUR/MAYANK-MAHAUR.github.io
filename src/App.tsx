import { useEffect, useRef, useState } from 'react';
import {
  Volume2,
  VolumeX,
  ArrowUpRight,
  ArrowDown,
  FastForward,
  LayoutList,
  LayoutGrid,
  Check,
  Copy,
  ChevronDown,
  Trophy,
  Award,
  Zap,
} from 'lucide-react';
import { CinemaBayerStage } from './components/CinemaBayerStage';
import { ScatteredPixelText } from './components/PixelAssemble';
import { GitHubGraphPopover, preloadGitHubContributions } from './components/GitHubGraphPopover';
import { TwitterEmbedPopover, preloadFeaturedTweets } from './components/TwitterEmbedPopover';
import {
  DiscordPresencePopover,
  preloadDiscordPresence,
} from './components/DiscordPresencePopover';
import { LocalMusicPlayer, type LocalTrack } from './components/LocalMusicPlayer';
import { UniqueVisitorCounter } from './components/UniqueVisitorCounter';
import { PhotoGallery } from './components/PhotoGallery';
import { LiveClock } from './components/LiveClock';
import { BrandIcon, SOCIAL_BRAND_STYLES } from './components/BrandBadge';
import { SmartPopover } from './components/SmartPopover';
import {
  ABOUT,
  GALLERY_ITEMS,
  HACKCLUB_PROJECTS,
  PROFILE,
  SOFTWARE_PROJECTS,
  HARDWARE_BUILDS,
  HACKATHON_WINS,
  STACK_GROUPS,
  type SocialKind,
  type SocialLink,
} from './data/portfolio';
import { type ThemeName } from './lib/bayer';
import { sfx } from './lib/sfx';

const THEME_OPTIONS: { id: ThemeName; label: string }[] = [
  { id: 'olive', label: 'OLIVE' },
  { id: 'buckshot', label: 'DARK' },
  { id: 'amber', label: 'AMBER' },
  { id: 'white', label: 'WHITE' },
];

const LOCAL_TRACKS: LocalTrack[] = [
  {
    id: 'new-person-same-old-mistakes',
    title: 'New Person, Same Old Mistakes',
    artist: 'Tame Impala',
    src: '/audio/new-person-same-old-mistakes.mp3',
    cover: '/art/new-person-same-old-mistakes.jpg',
    maxSeconds: 120,
  },
  {
    id: 'let-it-happen',
    title: 'Let It Happen',
    artist: 'Tame Impala',
    src: '/audio/let-it-happen.mp3',
    cover: '/art/let-it-happen.jpg',
    maxSeconds: 120,
  },
  {
    id: 'borderline',
    title: 'Borderline',
    artist: 'Tame Impala',
    src: '/audio/borderline.mp3',
    cover: '/art/borderline.jpg',
    maxSeconds: 120,
  },
];

const PREVIEW_META: Partial<Record<SocialKind, { label: string; aria: string }>> = {
  github: { label: 'GRAPH', aria: 'Preview GitHub contribution graph' },
  twitter: { label: 'POSTS', aria: 'Preview featured X posts' },
  discord: { label: 'STATUS', aria: 'Preview Discord status' },
};

type PopoverState = { id: SocialKind; pinned: boolean } | null;

function getProjectBadgeClasses(badge: string): string {
  if (badge.includes('1ST') || badge.includes('WINNER')) {
    return 'border border-[var(--accent)] bg-[var(--accent)] text-[var(--accent-ink)]';
  }
  if (badge.includes('SECURITY')) {
    return 'border border-[var(--signal-red)] bg-[var(--signal-red)]/12 text-[var(--signal-red)]';
  }
  return 'border border-[var(--signal-cyan)] bg-[var(--signal-cyan)]/10 text-[var(--signal-cyan)]';
}

export function App() {
  const [revealed, setRevealed] = useState(false);
  const [skipSignal, setSkipSignal] = useState(0);
  const [theme, setTheme] = useState<ThemeName>('olive');
  const [muted, setMuted] = useState(false);
  const [projectView, setProjectView] = useState<'list' | 'grid'>('list');
  const [expandedHcId, setExpandedHcId] = useState<string | null>(null);
  const [heroPopover, setHeroPopover] = useState<PopoverState>(null);
  const [contactPopover, setContactPopover] = useState<PopoverState>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const heroCloseTimerRef = useRef<number | null>(null);
  const heroOpenTimerRef = useRef<number | null>(null);
  const contactCloseTimerRef = useRef<number | null>(null);
  const contactOpenTimerRef = useRef<number | null>(null);
  const [heroAnchor, setHeroAnchor] = useState<HTMLElement | null>(null);
  const [contactAnchor, setContactAnchor] = useState<HTMLElement | null>(null);
  const lastInputRef = useRef<'pointer' | 'keyboard'>('pointer');

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
  }, [theme]);

  useEffect(() => {
    // Preload pew SFX, GitHub graph, X posts & Discord presence so hovers are 0ms instant
    sfx.preloadPew();
    preloadGitHubContributions();
    preloadFeaturedTweets();
    preloadDiscordPresence();
  }, []);

  useEffect(() => {
    const unlock = () => {
      sfx.unlock();
      window.removeEventListener('pointerdown', unlock);
      window.removeEventListener('keydown', unlock);
    };
    window.addEventListener('pointerdown', unlock, { passive: true });
    window.addEventListener('keydown', unlock, { passive: true });
    return () => {
      window.removeEventListener('pointerdown', unlock);
      window.removeEventListener('keydown', unlock);
    };
  }, []);

  useEffect(() => {
    const onPointerDown = () => {
      lastInputRef.current = 'pointer';
    };
    const onKeyDown = (e: KeyboardEvent) => {
      lastInputRef.current = 'keyboard';
      if (e.key === 'Escape') {
        setHeroPopover(null);
        setContactPopover(null);
      }
    };
    window.addEventListener('pointerdown', onPointerDown, { passive: true });
    window.addEventListener('keydown', onKeyDown);
    return () => {
      window.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('keydown', onKeyDown);
      if (heroCloseTimerRef.current) window.clearTimeout(heroCloseTimerRef.current);
      if (heroOpenTimerRef.current) window.clearTimeout(heroOpenTimerRef.current);
      if (contactCloseTimerRef.current) window.clearTimeout(contactCloseTimerRef.current);
      if (contactOpenTimerRef.current) window.clearTimeout(contactOpenTimerRef.current);
    };
  }, []);

  useEffect(() => {
    if (!heroPopover?.pinned && !contactPopover?.pinned) return;
    const handleOutsidePointerDown = (e: PointerEvent) => {
      const target = e.target as Element | null;
      if (!target) return;
      if (
        heroPopover?.pinned &&
        !target.closest('[data-popover-container="hero"]') &&
        !target.closest('[data-smart-popover="true"]')
      ) {
        setHeroPopover(null);
      }
      if (
        contactPopover?.pinned &&
        !target.closest('[data-popover-container="contact"]') &&
        !target.closest('[data-smart-popover="true"]')
      ) {
        setContactPopover(null);
      }
    };
    document.addEventListener('pointerdown', handleOutsidePointerDown);
    return () => document.removeEventListener('pointerdown', handleOutsidePointerDown);
  }, [heroPopover?.pinned, contactPopover?.pinned]);

  const handleToggleMute = () => setMuted(sfx.toggleMute());

  const handleSkipIntro = () => {
    sfx.unlock();
    sfx.playClick();
    setSkipSignal((s) => s + 1);
  };

  const handleThemeSwitch = (t: ThemeName) => {
    sfx.playClick();
    setTheme(t);
  };

  const handleCopy = (social: SocialLink) => {
    if (!social.copyValue) return;
    navigator.clipboard?.writeText(social.copyValue).catch(() => {});
    sfx.playClick();
    setCopiedId(social.id);
    window.setTimeout(() => setCopiedId((prev) => (prev === social.id ? null : prev)), 1800);
  };

  const cancelHeroTimers = () => {
    if (heroOpenTimerRef.current) window.clearTimeout(heroOpenTimerRef.current);
    if (heroCloseTimerRef.current) window.clearTimeout(heroCloseTimerRef.current);
  };

  const scheduleHeroHoverOpen = (id: SocialKind, el: HTMLElement) => {
    cancelHeroTimers();
    heroOpenTimerRef.current = window.setTimeout(() => {
      setHeroAnchor(el);
      setHeroPopover((prev) => (prev?.id === id && prev.pinned ? prev : { id, pinned: false }));
    }, 280);
  };

  const scheduleHeroHoverClose = () => {
    if (heroOpenTimerRef.current) window.clearTimeout(heroOpenTimerRef.current);
    if (heroCloseTimerRef.current) window.clearTimeout(heroCloseTimerRef.current);
    heroCloseTimerRef.current = window.setTimeout(() => {
      setHeroPopover((prev) => (prev?.pinned ? prev : null));
    }, 150);
  };

  const toggleHeroPopover = (id: SocialKind, el?: HTMLElement | null) => {
    cancelHeroTimers();
    sfx.playClick();
    setContactPopover(null);
    if (el) setHeroAnchor(el);
    setHeroPopover((prev) => (prev?.id === id && prev.pinned ? null : { id, pinned: true }));
  };

  const cancelContactTimers = () => {
    if (contactOpenTimerRef.current) window.clearTimeout(contactOpenTimerRef.current);
    if (contactCloseTimerRef.current) window.clearTimeout(contactCloseTimerRef.current);
  };

  const scheduleContactHoverOpen = (id: SocialKind, el: HTMLElement) => {
    cancelContactTimers();
    contactOpenTimerRef.current = window.setTimeout(() => {
      setContactAnchor(el);
      setContactPopover((prev) => (prev?.id === id && prev.pinned ? prev : { id, pinned: false }));
    }, 280);
  };

  const scheduleContactHoverClose = () => {
    if (contactOpenTimerRef.current) window.clearTimeout(contactOpenTimerRef.current);
    if (contactCloseTimerRef.current) window.clearTimeout(contactCloseTimerRef.current);
    contactCloseTimerRef.current = window.setTimeout(() => {
      setContactPopover((prev) => (prev?.pinned ? prev : null));
    }, 150);
  };

  const toggleContactPopover = (id: SocialKind, el?: HTMLElement | null) => {
    cancelContactTimers();
    sfx.playClick();
    setHeroPopover(null);
    if (el) setContactAnchor(el);
    setContactPopover((prev) => (prev?.id === id && prev.pinned ? null : { id, pinned: true }));
  };

  const isLight = theme === 'white';

  return (
    <div className="relative min-h-[100dvh] overflow-x-clip bg-[var(--bg-void)] text-[var(--ink-primary)] selection:bg-[var(--accent)] selection:text-[var(--accent-ink)]">
      {/* Live 60fps WebGL 4x4 Bayer-Dithered Video Stage */}
      <CinemaBayerStage
        theme={theme}
        replayCount={0}
        skipSignal={skipSignal}
        onReveal={() => setRevealed(true)}
      />

      {/* Subtle scanlines (hidden in White mode) */}
      <div className="crt-scanlines pointer-events-none fixed inset-0 z-[1]" />

      {/* Discreet skip button during suspense intro (44px+ touch target) */}
      {!revealed && (
        <button
          type="button"
          onClick={handleSkipIntro}
          className="safe-skip-pos fixed z-40 flex min-h-[44px] cursor-pointer items-center gap-2 border border-[var(--border-sharp)] bg-[var(--bg-void)]/90 px-4 py-2.5 font-pixel text-[11px] tracking-widest text-[var(--ink-primary)] opacity-95 transition-opacity hover:border-[var(--accent)] hover:text-[var(--accent)]"
        >
          SKIP <FastForward className="h-3.5 w-3.5" />
        </button>
      )}

      {/* Main Minimal Editorial Portfolio */}
      <div
        className={`relative z-10 transition-opacity duration-1000 ${
          revealed ? 'opacity-100' : 'pointer-events-none opacity-0'
        }`}
      >
        <a
          href="#about"
          className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:border focus:border-[var(--accent)] focus:bg-[var(--bg-void)] focus:px-4 focus:py-2.5 focus:font-pixel focus:text-xs focus:text-[var(--accent)]"
        >
          SKIP TO CONTENT
        </a>

        {/* Floating Unique Viewers Counter in top-right margin below header */}
        <div className="fixed top-[68px] right-5 z-20 hidden min-[1240px]:block">
          <UniqueVisitorCounter />
        </div>

        {/* Minimal Sticky Header */}
        <header className="safe-top sticky top-0 z-30 border-b border-[var(--ink-dim)] bg-[var(--bg-void)]/95 backdrop-blur-md">
          <div className="mx-auto flex max-w-4xl items-center justify-between gap-2 px-3 py-2 sm:gap-4 sm:px-6 sm:py-3.5">
            <nav
              aria-label="Primary"
              className="flex min-w-0 items-center gap-3 overflow-x-auto text-[11px] tracking-[0.12em] text-[var(--ink-muted)] sm:gap-7 sm:text-xs sm:tracking-[0.18em]"
            >
              {[
                ['ABOUT', '#about'],
                ['WORK', '#projects'],
                ['HARDWARE', '#hardware'],
                ['WINS', '#wins'],
                ['SOCIALS', '#contact'],
              ].map(([label, href]) => (
                <a
                  key={label}
                  href={href}
                  onMouseEnter={() => sfx.playHover()}
                  onClick={() => sfx.playClick()}
                  className="flex min-h-[40px] shrink-0 items-center py-1 transition-colors hover:text-[var(--ink-primary)] sm:min-h-0"
                >
                  {label}
                </a>
              ))}
            </nav>

            <div className="flex shrink-0 items-center gap-2">
              <div
                role="group"
                aria-label="Theme switcher"
                className="hidden items-center border border-[var(--border-sharp)] bg-[var(--bg-panel)] p-0.5 sm:flex"
              >
                {THEME_OPTIONS.map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => handleThemeSwitch(opt.id)}
                    aria-pressed={theme === opt.id}
                    className={`cursor-pointer px-2 py-1 font-pixel text-[10px] transition-colors ${
                      theme === opt.id
                        ? 'bg-[var(--ink-primary)] text-[var(--bg-void)]'
                        : 'text-[var(--ink-muted)] hover:text-[var(--ink-primary)]'
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>

              <button
                type="button"
                onClick={handleToggleMute}
                onMouseEnter={() => sfx.playHover()}
                className="retro-btn flex h-10 w-10 items-center justify-center sm:h-8 sm:w-8"
                aria-label={muted ? 'Unmute audio and music' : 'Mute audio and music'}
                aria-pressed={muted}
              >
                {muted ? <VolumeX className="h-3.5 w-3.5" /> : <Volume2 className="h-3.5 w-3.5" />}
              </button>
            </div>
          </div>

          {/* Mobile 4-theme segmented strip */}
          <div
            role="group"
            aria-label="Mobile theme switcher"
            className="grid grid-cols-4 border-t border-[var(--ink-dim)] bg-[var(--bg-panel)] sm:hidden"
          >
            {THEME_OPTIONS.map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => handleThemeSwitch(opt.id)}
                aria-pressed={theme === opt.id}
                className={`min-h-[40px] cursor-pointer border-r border-[var(--ink-dim)] py-2 font-pixel text-[10px] tracking-wider transition-colors last:border-r-0 ${
                  theme === opt.id
                    ? 'bg-[var(--ink-primary)] text-[var(--bg-void)]'
                    : 'text-[var(--ink-muted)] hover:text-[var(--ink-primary)]'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </header>

        {/* HERO: Scattered pixel frame that builds itself on hover/focus */}
        <section
          id="top"
          className="mx-auto flex min-h-[calc(100dvh-84px)] max-w-4xl flex-col items-center justify-center overflow-x-clip px-4 py-12 text-center sm:min-h-[calc(100dvh-56px)] sm:px-6 sm:py-24"
        >
          <div
            onMouseEnter={() => sfx.playHover()}
            className="pixel-build-frame dither-card w-full px-5 py-10 sm:px-14 sm:py-16"
          >
            <span className="pixel-corner pixel-corner-tl" />
            <span className="pixel-corner pixel-corner-tr" />
            <span className="pixel-corner pixel-corner-bl" />
            <span className="pixel-corner pixel-corner-br" />

            <span
              className="pixel-bit hidden opacity-50 sm:block"
              style={{ top: '12%', left: '-22px', transform: 'translate(-12px, -8px)' }}
            />
            <span
              className="pixel-bit hidden opacity-35 sm:block"
              style={{ top: '34%', right: '-18px', transform: 'translate(14px, -10px)' }}
            />
            <span
              className="pixel-bit hidden opacity-45 sm:block"
              style={{ bottom: '20%', left: '-20px', transform: 'translate(-10px, 12px)' }}
            />
            <span
              className="pixel-bit hidden opacity-30 sm:block"
              style={{ bottom: '-16px', right: '22%', transform: 'translate(8px, 14px)' }}
            />
            <span
              className="pixel-bit hidden opacity-40 sm:block"
              style={{ top: '-16px', left: '28%', transform: 'translate(-6px, -14px)' }}
            />

            {/* Scattered Pixel Title */}
            <h1 className="font-pixel text-[22px] leading-snug text-[var(--ink-primary)] sm:text-5xl sm:leading-tight">
              <ScatteredPixelText text={PROFILE.name} />
            </h1>

            {/* Highlighted Role Badges */}
            <div className="mt-7 flex flex-wrap items-center justify-center gap-2.5">
              {PROFILE.roles.map((role, idx) => (
                <span
                  key={role}
                  style={
                    idx === 2
                      ? {
                          backgroundColor: 'var(--signal-hc-bg)',
                          borderColor: 'var(--signal-hc-border)',
                          color: 'var(--signal-hc-ink)',
                        }
                      : undefined
                  }
                  className={`font-pixel px-3.5 py-1.5 text-[11px] tracking-[0.14em] sm:text-xs ${
                    idx === 1
                      ? 'border border-[var(--accent)] bg-[var(--accent)] text-[var(--accent-ink)]'
                      : idx === 2
                      ? 'border-2'
                      : 'border border-[var(--ink-primary)] bg-[var(--bg-void)] text-[var(--ink-primary)]'
                  }`}
                >
                  {role}
                </span>
              ))}
            </div>

            <p className="mx-auto mt-7 max-w-xl text-sm leading-7 text-[var(--ink-muted)] sm:text-base">
              {PROFILE.tagline}
              <span className="animate-blink ml-1 inline-block h-4 w-2 translate-y-0.5 bg-[var(--accent)]" />
            </p>

            {/* Primary Actions */}
            <div className="mt-9 flex flex-wrap items-center justify-center gap-3">
              <a
                href="#projects"
                onMouseEnter={() => sfx.playHover()}
                onClick={() => sfx.playClick()}
                className="retro-btn retro-btn-accent px-6 py-2.5 text-xs"
              >
                SELECTED WORK
              </a>
              <a
                href="#contact"
                onMouseEnter={() => sfx.playHover()}
                onClick={() => sfx.playClick()}
                className="retro-btn px-6 py-2.5 text-xs"
              >
                GET IN TOUCH
              </a>
            </div>

            {/* Social Links with interactive GitHub contribution graph & X post embed popovers */}
            <div className="mt-10 border-t border-[var(--ink-dim)] pt-6">
              <p className="mb-3 text-[10px] tracking-[0.26em] text-[var(--ink-muted)]">
                // FIND ME AT
              </p>
              <div className="flex flex-wrap items-center justify-center gap-x-5 gap-y-2.5 text-xs sm:gap-x-6">
                {PROFILE.socials.map((s) => {
                  const previewMeta = PREVIEW_META[s.id];
                  const hasPopover = Boolean(previewMeta);
                  const isCopied = copiedId === s.id;
                  const isOpen = heroPopover?.id === s.id;

                  return (
                    <div
                      key={s.id}
                      data-popover-container={hasPopover ? 'hero' : undefined}
                      className="relative"
                      onPointerEnter={(e) => {
                        if (e.pointerType === 'touch') return;
                        sfx.playHover();
                        if (hasPopover) scheduleHeroHoverOpen(s.id, e.currentTarget);
                      }}
                      onPointerLeave={(e) => {
                        if (e.pointerType === 'touch') return;
                        if (hasPopover) scheduleHeroHoverClose();
                      }}
                      onBlur={(e) => {
                        if (
                          hasPopover &&
                          !e.currentTarget.contains(e.relatedTarget as Node | null)
                        ) {
                          cancelHeroTimers();
                          setHeroPopover((prev) => (prev?.pinned ? prev : null));
                        }
                      }}
                    >
                      <span className="inline-flex items-center gap-1.5">
                        {s.copyValue ? (
                          <button
                            type="button"
                            onClick={() => handleCopy(s)}
                            className="group/link inline-flex cursor-pointer items-center gap-1 text-[var(--ink-primary)] transition-colors hover:text-[var(--accent)]"
                          >
                            <span>{isCopied ? 'COPIED!' : s.label}</span>
                            {isCopied ? (
                              <Check className="h-3.5 w-3.5 text-[var(--accent)]" />
                            ) : (
                              <Copy className="h-3 w-3 text-[var(--ink-muted)] group-hover/link:text-[var(--accent)]" />
                            )}
                          </button>
                        ) : (
                          <a
                            href={s.href}
                            target={s.href.startsWith('http') ? '_blank' : undefined}
                            rel={s.href.startsWith('http') ? 'noreferrer' : undefined}
                            onClick={() => sfx.playClick()}
                            className="group/link inline-flex items-center gap-1 text-[var(--ink-primary)] transition-colors hover:text-[var(--accent)]"
                          >
                            <span>{s.label}</span>
                            <ArrowUpRight className="h-3.5 w-3.5 text-[var(--ink-muted)] transition-transform group-hover/link:-translate-y-0.5 group-hover/link:translate-x-0.5 group-hover/link:text-[var(--accent)]" />
                          </a>
                        )}
                        {previewMeta && (
                          <button
                            type="button"
                            onClick={(e) =>
                              toggleHeroPopover(
                                s.id,
                                e.currentTarget.closest('[data-popover-container="hero"]') as HTMLElement | null
                              )
                            }
                            aria-label={previewMeta.aria}
                            aria-expanded={isOpen}
                            className={`cursor-pointer border px-1.5 py-0.5 font-pixel text-[10px] tracking-wider transition-colors ${
                              isOpen
                                ? 'border-[var(--accent)] bg-[var(--accent)] text-[var(--accent-ink)]'
                                : 'border-[var(--border-sharp)] bg-[var(--bg-void)] text-[var(--ink-muted)] hover:border-[var(--accent)] hover:text-[var(--ink-primary)]'
                            }`}
                          >
                            {previewMeta.label}
                          </button>
                        )}
                      </span>

                      {hasPopover && isOpen && (
                        <SmartPopover
                          anchorEl={heroAnchor}
                          pinned={Boolean(heroPopover?.pinned)}
                          onClose={() => setHeroPopover(null)}
                          onPointerEnter={cancelHeroTimers}
                          onPointerLeave={scheduleHeroHoverClose}
                        >
                          {s.id === 'github' ? (
                            <GitHubGraphPopover />
                          ) : s.id === 'twitter' ? (
                            <TwitterEmbedPopover isLight={isLight} />
                          ) : (
                            <DiscordPresencePopover />
                          )}
                        </SmartPopover>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          </div>

          <a
            href="#about"
            onMouseEnter={() => sfx.playHover()}
            className="mt-12 inline-flex flex-col items-center gap-1 text-[10px] tracking-[0.25em] text-[var(--ink-muted)] transition-colors hover:text-[var(--ink-primary)] sm:mt-14"
          >
            <span>SCROLL</span>
            <ArrowDown className="animate-scroll-hint h-4 w-4" />
          </a>
        </section>

        {/* 01 // ABOUT & PHOTO GALLERY (moved to #1 with crisp readable surface) */}
        <section id="about" className="mx-auto max-w-4xl scroll-mt-24 px-4 py-12 sm:scroll-mt-20 sm:px-6 sm:py-16">
          <div className="editorial-surface p-6 sm:p-10">
            <div className="mb-10 border-b border-[var(--ink-dim)] pb-5">
              <p className="mb-2 text-[11px] tabular-nums tracking-[0.26em] text-[var(--accent)]">
                01 // ABOUT
              </p>
              <h2 className="font-pixel text-2xl sm:text-3xl">ME, MY LAB &amp; FRAMES</h2>
            </div>

            {/* Asymmetric editorial intro */}
            <div className="grid gap-8 md:grid-cols-12">
              <div className="space-y-4 md:col-span-7">
                <p className="font-body text-xl font-medium leading-snug text-[var(--ink-primary)] sm:text-2xl">
                  HEY!! I am{' '}
                  <span className="font-bold text-[var(--signal-red)]">
                    Mayank Mahaur
                  </span>
                </p>
                <p className="font-body text-sm leading-relaxed text-[var(--ink-muted)] sm:text-[15px]">
                  {ABOUT.bio}
                </p>
                <p className="font-body text-sm leading-relaxed text-[var(--ink-muted)] sm:text-[15px]">
                  {ABOUT.extra}
                </p>
              </div>
              <dl className="flex flex-col justify-between gap-4 border-t border-[var(--ink-dim)] pt-5 md:col-span-5 md:border-t-0 md:border-l md:pt-0 md:pl-7">
                <div>
                  <dt className="text-[10px] tracking-[0.24em] text-[var(--signal-cyan)]">
                    LOCAL TIME
                  </dt>
                  <dd className="font-body mt-1 flex items-center gap-2 text-sm text-[var(--ink-primary)]">
                    <span className="inline-block h-1.5 w-1.5 bg-[var(--signal-cyan)]" aria-hidden="true" />
                    <LiveClock />
                  </dd>
                </div>
                {ABOUT.facts.map((fact) => (
                  <div key={fact.label}>
                    <dt className="text-[10px] tracking-[0.24em] text-[var(--accent)]">
                      {fact.label}
                    </dt>
                    <dd className="font-body mt-1 text-sm text-[var(--ink-primary)]">
                      {fact.value}
                    </dd>
                  </div>
                ))}
              </dl>
            </div>

            {/* Personal quirks, favorites & fun facts */}
            <dl className="mt-10 grid gap-5 border-t border-[var(--ink-dim)] pt-8 sm:grid-cols-2">
              {ABOUT.personality.map((item, idx) => (
                <div
                  key={item.label}
                  className={`border border-[var(--ink-dim)] bg-[var(--bg-void)] p-4 transition-colors hover:border-[var(--accent)] ${
                    ABOUT.personality.length % 2 === 1 && idx === ABOUT.personality.length - 1
                      ? 'sm:col-span-2'
                      : ''
                  }`}
                >
                  <dt className="font-pixel text-[10px] tracking-[0.16em] text-[var(--accent)]">
                    {item.label}
                  </dt>
                  <dd className="font-body mt-2 text-sm leading-relaxed text-[var(--ink-primary)]">
                    {item.value}
                  </dd>
                </div>
              ))}
            </dl>

            {/* Random Favorite Track (unique counter sits in top-right margin on desktop) */}
            <div className="mt-8 border-t border-[var(--ink-dim)] pt-7">
              <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
                <p className="flex items-center gap-2 text-[10px] tracking-[0.26em] text-[var(--ink-muted)]">
                  <span className="inline-block h-1.5 w-1.5 bg-[var(--accent)]" />
                  ON REPEAT // TAME IMPALA
                </p>
                <div className="min-[1240px]:hidden">
                  <UniqueVisitorCounter />
                </div>
              </div>
              <LocalMusicPlayer
                tracks={LOCAL_TRACKS}
                shouldPlay={revealed}
                muted={muted}
              />
            </div>

            {/* Expandable auto-grid photo gallery (add any number of images in GALLERY_ITEMS) */}
            <PhotoGallery items={GALLERY_ITEMS} />
          </div>
        </section>

        {/* 02 // SELECTED WORK */}
        <section id="projects" className="mx-auto max-w-4xl scroll-mt-24 px-4 py-12 sm:scroll-mt-20 sm:px-6 sm:py-16">
          <div className="editorial-surface p-6 sm:p-10">
            <div className="mb-10 flex flex-wrap items-end justify-between gap-4 border-b border-[var(--ink-dim)] pb-5">
              <div>
                <p className="mb-2 text-[11px] tabular-nums tracking-[0.26em] text-[var(--accent)]">
                  02 // SELECTED WORK
                </p>
                <h2 className="font-pixel text-2xl sm:text-3xl">PROJECTS</h2>
              </div>

              <div
                role="group"
                aria-label="Project view mode"
                className="flex items-center gap-1 border border-[var(--border-sharp)] bg-[var(--bg-void)] p-0.5"
              >
                <button
                  type="button"
                  onClick={() => {
                    sfx.playClick();
                    setProjectView('list');
                  }}
                  aria-pressed={projectView === 'list'}
                  className={`flex cursor-pointer items-center gap-1.5 px-2.5 py-1 text-[10px] tracking-widest transition-colors ${
                    projectView === 'list'
                      ? 'bg-[var(--ink-primary)] text-[var(--bg-void)]'
                      : 'text-[var(--ink-muted)] hover:text-[var(--ink-primary)]'
                  }`}
                >
                  <LayoutList className="h-3.5 w-3.5" /> LIST
                </button>
                <button
                  type="button"
                  onClick={() => {
                    sfx.playClick();
                    setProjectView('grid');
                  }}
                  aria-pressed={projectView === 'grid'}
                  className={`flex cursor-pointer items-center gap-1.5 px-2.5 py-1 text-[10px] tracking-widest transition-colors ${
                    projectView === 'grid'
                      ? 'bg-[var(--ink-primary)] text-[var(--bg-void)]'
                      : 'text-[var(--ink-muted)] hover:text-[var(--ink-primary)]'
                  }`}
                >
                  <LayoutGrid className="h-3.5 w-3.5" /> GRID
                </button>
              </div>
            </div>

            {projectView === 'list' ? (
              <div className="divide-y divide-[var(--ink-dim)]">
                {SOFTWARE_PROJECTS.map((project) => {
                  const hasLiveUrl = project.link !== project.repo;
                  return (
                    <article
                      key={project.id}
                      onMouseEnter={() => sfx.playHover()}
                      className="group flex flex-col gap-5 py-7 transition-transform duration-150 sm:flex-row sm:items-center sm:justify-between"
                    >
                      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:gap-5">
                        {project.image && (
                          <a
                            href={project.link}
                            target="_blank"
                            rel="noreferrer"
                            onClick={() => sfx.playClick()}
                            aria-label={`Open ${project.title}`}
                            className="aspect-[16/10] w-full shrink-0 overflow-hidden border border-[var(--border-sharp)] bg-[var(--bg-void)] sm:w-36"
                          >
                            <img
                              src={project.image}
                              alt={project.title}
                              loading="lazy"
                              className={`h-full w-full object-cover transition-transform duration-300 group-hover:scale-105 ${
                                project.image.includes('opengraph.githubassets.com')
                                  ? 'og-banner-dim'
                                  : ''
                              }`}
                            />
                          </a>
                        )}
                        <div className="min-w-0">
                          <div className="flex flex-wrap items-center gap-2.5">
                            <span className="font-pixel text-xs tabular-nums text-[var(--accent)]">
                              {project.index}
                            </span>
                            <a
                              href={project.link}
                              target="_blank"
                              rel="noreferrer"
                              onClick={() => sfx.playClick()}
                              className="hover:underline underline-offset-4"
                            >
                              <h3 className="font-pixel text-lg text-[var(--ink-primary)] transition-colors group-hover:text-[var(--accent)] sm:text-xl">
                                {project.title}
                              </h3>
                            </a>
                            {project.badge && (
                              <span
                                className={`px-1.5 py-0.5 font-pixel text-[9px] tracking-wider ${getProjectBadgeClasses(
                                  project.badge
                                )}`}
                              >
                                {project.badge}
                              </span>
                            )}
                          </div>
                          <p className="font-body mt-1.5 max-w-lg text-sm leading-relaxed text-[var(--ink-primary)]/90 sm:text-[15px]">
                            {project.summary}
                          </p>
                          <div className="mt-2.5 flex flex-wrap items-center gap-x-4 gap-y-2">
                            <p className="text-[11px] tracking-wider text-[var(--ink-muted)]">
                              {project.stack.join(' · ')}
                            </p>
                            {hasLiveUrl && (
                              <a
                                href={project.link}
                                target="_blank"
                                rel="noreferrer"
                                onClick={() => sfx.playClick()}
                                className="retro-btn retro-btn-accent inline-flex items-center gap-1 px-2.5 py-1 text-[10px]"
                              >
                                LIVE <ArrowUpRight className="h-3 w-3" />
                              </a>
                            )}
                          </div>
                        </div>
                      </div>

                      <div className="flex shrink-0 items-center gap-3 text-xs tabular-nums text-[var(--ink-muted)]">
                        <span>{project.year}</span>
                        <a
                          href={project.link}
                          target="_blank"
                          rel="noreferrer"
                          onClick={() => sfx.playClick()}
                          aria-label={`Open ${project.title}`}
                          className="transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-[var(--accent)]"
                        >
                          <ArrowUpRight className="h-4 w-4" />
                        </a>
                      </div>
                    </article>
                  );
                })}
              </div>
            ) : (
              <div className="grid gap-5 sm:grid-cols-2">
                {SOFTWARE_PROJECTS.map((project) => {
                  const hasLiveUrl = project.link !== project.repo;
                  return (
                    <article
                      key={project.id}
                      onMouseEnter={() => sfx.playHover()}
                      className="dither-card dither-card-interactive group flex flex-col justify-between overflow-hidden"
                    >
                      <div>
                        {project.image && (
                          <a
                            href={project.link}
                            target="_blank"
                            rel="noreferrer"
                            onClick={() => sfx.playClick()}
                            aria-label={`Open ${project.title}`}
                            className="block aspect-[16/9] w-full overflow-hidden border-b border-[var(--ink-dim)] bg-[var(--bg-void)]"
                          >
                            <img
                              src={project.image}
                              alt={project.title}
                              loading="lazy"
                              className={`h-full w-full object-cover transition-transform duration-300 group-hover:scale-105 ${
                                project.image.includes('opengraph.githubassets.com')
                                  ? 'og-banner-dim'
                                  : ''
                              }`}
                            />
                          </a>
                        )}
                        <div className="p-5">
                          <div className="mb-3 flex items-center justify-between text-[11px] tabular-nums tracking-widest text-[var(--ink-muted)]">
                            <span className="flex flex-wrap items-center gap-2 text-[var(--accent)]">
                              <span>{project.index}</span>
                              {project.badge && (
                                <span
                                  className={`px-1.5 py-0.5 font-pixel text-[9px] tracking-wider ${getProjectBadgeClasses(
                                    project.badge
                                  )}`}
                                >
                                  {project.badge}
                                </span>
                              )}
                            </span>
                            <span>{project.year}</span>
                          </div>
                          <a
                            href={project.link}
                            target="_blank"
                            rel="noreferrer"
                            onClick={() => sfx.playClick()}
                            className="hover:underline underline-offset-4"
                          >
                            <h3 className="font-pixel text-lg text-[var(--ink-primary)] transition-colors group-hover:text-[var(--accent)]">
                              {project.title}
                            </h3>
                          </a>
                          <p className="font-body mt-2 text-sm leading-relaxed text-[var(--ink-primary)]/90">
                            {project.summary}
                          </p>
                        </div>
                      </div>
                      <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[var(--ink-dim)] px-5 py-3.5 text-[11px] text-[var(--ink-muted)]">
                        <span>{project.stack.join(' · ')}</span>
                        <div className="flex items-center gap-2">
                          {hasLiveUrl && (
                            <a
                              href={project.link}
                              target="_blank"
                              rel="noreferrer"
                              onClick={() => sfx.playClick()}
                              className="retro-btn retro-btn-accent inline-flex items-center gap-1 px-2 py-1 text-[10px]"
                            >
                              LIVE <ArrowUpRight className="h-3 w-3" />
                            </a>
                          )}
                          <a
                            href={project.link}
                            target="_blank"
                            rel="noreferrer"
                            onClick={() => sfx.playClick()}
                            aria-label={`Open ${project.title}`}
                            className="transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-[var(--accent)]"
                          >
                            <ArrowUpRight className="h-4 w-4" />
                          </a>
                        </div>
                      </div>
                    </article>
                  );
                })}
              </div>
            )}

            {/* Dedicated Hack Club Projects Subsection right inside Projects */}
            <div className="mt-14 border-t border-[var(--border-sharp)] pt-10">
              <div className="mb-7 flex flex-wrap items-end justify-between gap-3">
                <div>
                  <p className="mb-1.5 text-[10px] tracking-[0.26em] text-[var(--accent)]">
                    // HACK CLUB · YSWS
                  </p>
                  <h3 className="font-pixel text-xl text-[var(--ink-primary)] sm:text-2xl">
                    HACK CLUB PROJECTS
                  </h3>
                </div>
                <span className="border border-[var(--accent)] bg-[var(--accent)] px-2 py-0.5 font-pixel text-[10px] text-[var(--accent-ink)]">
                  {String(HACKCLUB_PROJECTS.length).padStart(2, '0')} SHIPPED
                </span>
              </div>

              {/* Scalable compact expandable cards: handles dozens of Hack Club projects cleanly */}
              <div className="divide-y divide-[var(--ink-dim)] border border-[var(--border-sharp)] bg-[var(--bg-void)]">
                {HACKCLUB_PROJECTS.map((project) => {
                  const isExpanded = expandedHcId === project.id;
                  return (
                    <div key={project.id} className="transition-colors hover:bg-[var(--bg-panel-elevated)]">
                      <button
                        type="button"
                        onClick={() => {
                          sfx.playClick();
                          setExpandedHcId((prev) => (prev === project.id ? null : project.id));
                        }}
                        onMouseEnter={() => sfx.playHover()}
                        aria-expanded={isExpanded}
                        className="flex w-full cursor-pointer items-center justify-between gap-3 px-4 py-3.5 text-left"
                      >
                        <div className="flex min-w-0 items-center gap-3">
                          {project.image && (
                            <img
                              src={project.image}
                              alt={project.title}
                              loading="lazy"
                              className="h-10 w-14 shrink-0 border border-[var(--ink-dim)] bg-[var(--bg-panel)] object-cover"
                            />
                          )}
                          <div className="min-w-0">
                            <div className="flex flex-wrap items-center gap-2">
                              <h4 className="font-pixel truncate text-xs text-[var(--ink-primary)] sm:text-sm">
                                {project.title}
                              </h4>
                              {project.badge && (
                                <span className="border border-[var(--accent)] px-1.5 py-0.5 font-pixel text-[9px] text-[var(--accent)]">
                                  {project.badge}
                                </span>
                              )}
                            </div>
                            <p className="mt-0.5 truncate text-[11px] text-[var(--ink-muted)]">
                              {project.stack.join(' · ')}
                            </p>
                          </div>
                        </div>

                        <div className="flex shrink-0 items-center gap-3 text-[11px] tabular-nums text-[var(--ink-muted)]">
                          <span className="hidden sm:inline">{project.year}</span>
                          <ChevronDown
                            className={`h-4 w-4 transition-transform duration-200 ${
                              isExpanded ? 'rotate-180 text-[var(--accent)]' : ''
                            }`}
                          />
                        </div>
                      </button>

                      {isExpanded && (
                        <div className="grid gap-4 border-t border-[var(--ink-dim)] bg-[var(--bg-panel)] p-4 sm:grid-cols-12 sm:p-5">
                          {project.image && (
                            <div className="overflow-hidden border border-[var(--border-sharp)] bg-[var(--bg-void)] sm:col-span-5">
                              <img
                                src={project.image}
                                alt={project.title}
                                loading="lazy"
                                className="aspect-[16/10] h-full w-full object-cover"
                              />
                            </div>
                          )}
                          <div
                            className={`flex flex-col justify-between gap-4 ${
                              project.image ? 'sm:col-span-7' : 'sm:col-span-12'
                            }`}
                          >
                            <div>
                              <p className="font-body text-sm leading-relaxed text-[var(--ink-primary)]">
                                {project.summary}
                              </p>
                              <div className="mt-3 flex flex-wrap gap-1.5">
                                {project.stack.map((tech) => (
                                  <span
                                    key={tech}
                                    className="border border-[var(--ink-dim)] bg-[var(--bg-void)] px-2 py-0.5 text-[10px] text-[var(--ink-muted)]"
                                  >
                                    {tech}
                                  </span>
                                ))}
                              </div>
                            </div>
                            <div className="flex flex-wrap items-center gap-2.5">
                              <a
                                href={project.link}
                                target="_blank"
                                rel="noreferrer"
                                onClick={() => sfx.playClick()}
                                className="retro-btn retro-btn-accent inline-flex items-center gap-1.5 px-3.5 py-1.5 text-[10px]"
                              >
                                OPEN PROJECT <ArrowUpRight className="h-3.5 w-3.5" />
                              </a>
                              {project.repo !== project.link && (
                                <a
                                  href={project.repo}
                                  target="_blank"
                                  rel="noreferrer"
                                  onClick={() => sfx.playClick()}
                                  className="retro-btn inline-flex items-center gap-1.5 px-3.5 py-1.5 text-[10px]"
                                >
                                  GITHUB <ArrowUpRight className="h-3.5 w-3.5" />
                                </a>
                              )}
                            </div>
                          </div>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </section>

        {/* 03 // HARDWARE LAB */}
        <section id="hardware" className="mx-auto max-w-4xl scroll-mt-24 px-4 py-12 sm:scroll-mt-20 sm:px-6 sm:py-16">
          <div className="editorial-surface p-6 sm:p-10">
            <div className="mb-10 border-b border-[var(--ink-dim)] pb-5">
              <p className="mb-2 text-[11px] tabular-nums tracking-[0.26em] text-[var(--accent)]">
                03 // HARDWARE LAB
              </p>
              <h2 className="font-pixel text-2xl sm:text-3xl">KICAD, ONSHAPE &amp; FIRMWARE</h2>
            </div>

            <div className="divide-y divide-[var(--ink-dim)]">
              {HARDWARE_BUILDS.map((hw) => (
                <a
                  key={hw.id}
                  href={hw.repo}
                  target="_blank"
                  rel="noreferrer"
                  onMouseEnter={() => sfx.playHover()}
                  onClick={() => sfx.playClick()}
                  className="group flex flex-col gap-5 py-7 transition-transform duration-150 hover:translate-x-1 sm:flex-row sm:items-center sm:justify-between"
                >
                  <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:gap-5">
                    {hw.image && (
                      <div className="aspect-[16/10] w-full shrink-0 overflow-hidden border border-[var(--border-sharp)] bg-[var(--bg-void)] sm:w-44">
                        <img
                          src={hw.image}
                          alt={hw.title}
                          loading="lazy"
                          className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                        />
                      </div>
                    )}
                    <div>
                      <div className="flex flex-wrap items-center gap-2.5">
                        <span className="font-pixel text-xs tabular-nums text-[var(--accent)]">
                          {hw.index}
                        </span>
                        <h3 className="font-pixel text-lg text-[var(--ink-primary)] group-hover:text-[var(--accent)]">
                          {hw.title}
                        </h3>
                        {hw.badge && (
                          <span className="border border-[var(--accent)] bg-[var(--accent)]/15 px-1.5 py-0.5 font-pixel text-[9px] tracking-wider text-[var(--accent)]">
                            {hw.badge}
                          </span>
                        )}
                      </div>
                      <p className="mt-1 text-[10px] tracking-[0.22em] text-[var(--signal-cyan)]">
                        {hw.pipeline}
                      </p>
                      <p className="font-body mt-2 max-w-lg text-sm leading-relaxed text-[var(--ink-primary)]/90 sm:text-[15px]">
                        {hw.summary}
                      </p>
                      <p className="mt-2.5 text-[11px] tracking-wider text-[var(--ink-muted)]">
                        {hw.tools.join(' · ')}
                      </p>
                    </div>
                  </div>
                  <div className="flex shrink-0 items-center gap-3 text-xs tabular-nums text-[var(--ink-muted)]">
                    <span>{hw.year}</span>
                    <ArrowUpRight className="h-4 w-4 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-[var(--accent)]" />
                  </div>
                </a>
              ))}
            </div>
          </div>
        </section>

        {/* 04 // HACKATHONS & WINS — Distinct high-contrast Trophy Showcase */}
        <section id="wins" className="mx-auto max-w-4xl scroll-mt-24 px-4 py-12 sm:scroll-mt-20 sm:px-6 sm:py-16">
          <div
            className={`relative border-2 p-6 sm:p-10 ${
              theme === 'white'
                ? 'border-[#11100e] bg-[#11100e] text-[#f6f2e9] shadow-[6px_6px_0_#d97706]'
                : 'border-[#14120f] bg-[#f6f2e9] text-[#14120f] shadow-[6px_6px_0_rgba(0,0,0,0.65)]'
            }`}
          >
            <div
              className={`mb-8 flex flex-wrap items-end justify-between gap-4 border-b-2 pb-5 ${
                theme === 'white' ? 'border-[#2f2b25]' : 'border-[#14120f]'
              }`}
            >
              <div>
                <p
                  className={`mb-1.5 text-[11px] font-bold tracking-[0.26em] ${
                    theme === 'white' ? 'text-[#fbbf24]' : 'text-[#b45309]'
                  }`}
                >
                  04 // RECOGNITION
                </p>
                <h2 className="font-body text-3xl font-bold tracking-tight sm:text-4xl">
                  Hackathons &amp; Wins
                </h2>
              </div>
              <span
                className={`inline-flex items-center gap-1.5 border-2 px-3 py-1 text-xs font-bold tracking-wider ${
                  theme === 'white'
                    ? 'border-[#fbbf24] bg-[#fbbf24]/15 text-[#fbbf24]'
                    : 'border-[#14120f] bg-[#fef3c7] text-[#92400e]'
                }`}
              >
                <Trophy className="h-3.5 w-3.5" />
                {HACKATHON_WINS.length} AWARDS
              </span>
            </div>

            <div className="grid grid-cols-1 gap-5 md:grid-cols-3">
              {HACKATHON_WINS.map((win, idx) => {
                const palette =
                  idx === 0
                    ? {
                        band: 'bg-[#f59e0b] text-[#14120f]',
                        accent: theme === 'white' ? 'text-[#fbbf24]' : 'text-[#92400e]',
                        hoverBorder: 'hover:border-[#f59e0b]',
                        Icon: Trophy,
                      }
                    : idx === 1
                    ? {
                        band: 'bg-[#10b981] text-[#052e22]',
                        accent: theme === 'white' ? 'text-[#34d399]' : 'text-[#065f46]',
                        hoverBorder: 'hover:border-[#10b981]',
                        Icon: Award,
                      }
                    : {
                        band: 'bg-[#2563eb] text-[#ffffff]',
                        accent: theme === 'white' ? 'text-[#60a5fa]' : 'text-[#1d4ed8]',
                        hoverBorder: 'hover:border-[#2563eb]',
                        Icon: Zap,
                      };
                const WinIcon = palette.Icon;

                return (
                  <a
                    key={win.id}
                    href={win.link || '#wins'}
                    target={win.link ? '_blank' : undefined}
                    rel={win.link ? 'noreferrer' : undefined}
                    onMouseEnter={() => sfx.playHover()}
                    onClick={(e) => {
                      if (!win.link) e.preventDefault();
                      sfx.playClick();
                    }}
                    className={`group flex flex-col border-2 transition-transform duration-150 hover:-translate-y-1 ${
                      theme === 'white'
                        ? 'border-[#332f29] bg-[#1a1815] text-[#f6f2e9] shadow-[4px_4px_0_#000000]'
                        : 'border-[#14120f] bg-[#ffffff] text-[#14120f] shadow-[4px_4px_0_#14120f]'
                    } ${palette.hoverBorder}`}
                  >
                    {/* Distinct color-coded trophy header band */}
                    <div
                      className={`flex items-center justify-between gap-2 border-b-2 px-4 py-2.5 ${
                        theme === 'white' ? 'border-[#332f29]' : 'border-[#14120f]'
                      } ${palette.band}`}
                    >
                      <span className="inline-flex items-center gap-1.5 text-[11px] font-bold tracking-[0.14em]">
                        <WinIcon className="h-3.5 w-3.5 shrink-0" />
                        {win.rank}
                      </span>
                      <span className="text-[11px] font-bold tabular-nums opacity-85">
                        0{idx + 1}
                      </span>
                    </div>

                    {/* Clean scannable trophy body */}
                    <div className="flex flex-1 flex-col p-4">
                      <h3 className="font-body text-xl font-bold tracking-tight">
                        {win.project}
                      </h3>
                      <p className={`mt-1 text-[11px] font-bold tracking-wide ${palette.accent}`}>
                        {win.event}
                      </p>
                      <p
                        className={`mt-3 text-sm leading-relaxed ${
                          theme === 'white' ? 'text-[#d6cfc2]' : 'text-[#3d3830]'
                        }`}
                      >
                        {win.summary}
                      </p>

                      {/* Pinned bottom org + date + arrow */}
                      <div
                        className={`mt-auto flex items-center justify-between gap-2 border-t pt-3 text-[11px] font-semibold tracking-wider ${
                          theme === 'white'
                            ? 'border-[#332f29] text-[#b8b0a1]'
                            : 'border-[#e4ddd0] text-[#575046]'
                        }`}
                      >
                        <div className="flex flex-col">
                          <span className="font-bold">{win.org}</span>
                          <span className="tabular-nums opacity-80">{win.date}</span>
                        </div>
                        <ArrowUpRight className="h-4 w-4 shrink-0 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
                      </div>
                    </div>
                  </a>
                );
              })}
            </div>
          </div>
        </section>

        <div className="bayer-strip mx-auto max-w-4xl" />

        {/* CATCH ME UP / ALL SOCIALS */}
        <section id="contact" className="mx-auto max-w-4xl scroll-mt-24 px-4 py-20 sm:scroll-mt-20 sm:px-6 sm:py-24">
          <div className="pixel-build-frame dither-card px-5 py-12 text-center sm:px-14 sm:py-14">
            <span className="pixel-corner pixel-corner-tl" />
            <span className="pixel-corner pixel-corner-tr" />
            <span className="pixel-corner pixel-corner-bl" />
            <span className="pixel-corner pixel-corner-br" />

            <p className="mb-2 text-[11px] tabular-nums tracking-[0.28em] text-[var(--accent)]">
              05 // GET IN TOUCH
            </p>
            <h2 className="font-pixel text-2xl sm:text-3xl">FIND ME EVERYWHERE</h2>
            <p className="mx-auto mt-3 max-w-md text-sm leading-relaxed text-[var(--ink-muted)]">
              Building something wild, teaming up for a hackathon, or just want to talk code
              &amp; hardware? Reach out anywhere below.
            </p>

            <div className="mt-10 flex flex-wrap justify-center gap-3">
              {PROFILE.socials.map((social) => {
                const previewMeta = PREVIEW_META[social.id];
                const hasPopover = Boolean(previewMeta);
                const isCopied = copiedId === social.id;
                const isOpen = contactPopover?.id === social.id;
                const brand = SOCIAL_BRAND_STYLES[social.id];

                return (
                  <div
                    key={social.id}
                    data-popover-container={hasPopover ? 'contact' : undefined}
                    className="relative w-full sm:w-[calc(50%-6px)] lg:w-[calc(46%-6px)]"
                    onPointerEnter={(e) => {
                      if (e.pointerType === 'touch') return;
                      sfx.playHover();
                      if (hasPopover) scheduleContactHoverOpen(social.id, e.currentTarget);
                    }}
                    onPointerLeave={(e) => {
                      if (e.pointerType === 'touch') return;
                      if (hasPopover) scheduleContactHoverClose();
                    }}
                    onBlur={(e) => {
                      if (
                        hasPopover &&
                        !e.currentTarget.contains(e.relatedTarget as Node | null)
                      ) {
                        cancelContactTimers();
                        setContactPopover((prev) => (prev?.pinned ? prev : null));
                      }
                    }}
                  >
                    <div
                      style={{
                        backgroundColor: brand.bg,
                        borderColor: brand.border,
                        color: brand.text,
                      }}
                      className="group flex items-stretch border-2 shadow-[4px_4px_0_var(--shadow-hard)] transition-transform duration-150 hover:-translate-x-0.5 hover:-translate-y-0.5"
                    >
                      {social.copyValue ? (
                        <button
                          type="button"
                          onClick={() => handleCopy(social)}
                          className="flex min-w-0 flex-1 cursor-pointer items-center justify-between gap-2.5 px-4 py-3.5 text-left"
                        >
                          <div className="flex min-w-0 items-center gap-3">
                            <BrandIcon kind={social.id} isLight={isLight} className="h-6 w-6 shrink-0" />
                            <div className="min-w-0">
                              <div className="font-pixel text-xs" style={{ color: brand.text }}>
                                {isCopied ? 'COPIED!' : social.label}
                              </div>
                              <div
                                className="mt-0.5 truncate text-[11px]"
                                style={{ color: brand.muted }}
                              >
                                {social.handle}
                              </div>
                            </div>
                          </div>
                          {isCopied ? (
                            <Check className="h-4 w-4 shrink-0" style={{ color: brand.text }} />
                          ) : (
                            <Copy
                              className="h-4 w-4 shrink-0 opacity-85"
                              style={{ color: brand.text }}
                            />
                          )}
                        </button>
                      ) : (
                        <a
                          href={social.href}
                          target={social.href.startsWith('http') ? '_blank' : undefined}
                          rel={social.href.startsWith('http') ? 'noreferrer' : undefined}
                          onClick={() => sfx.playClick()}
                          className="flex min-w-0 flex-1 items-center justify-between gap-2.5 px-4 py-3.5 text-left"
                        >
                          <div className="flex min-w-0 items-center gap-3">
                            <BrandIcon kind={social.id} isLight={isLight} className="h-6 w-6 shrink-0" />
                            <div className="min-w-0">
                              <div className="font-pixel text-xs" style={{ color: brand.text }}>
                                {social.label}
                              </div>
                              <div
                                className="mt-0.5 truncate text-[11px]"
                                style={{ color: brand.muted }}
                              >
                                {social.handle}
                              </div>
                            </div>
                          </div>
                          <ArrowUpRight
                            className="h-4 w-4 shrink-0 opacity-85 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
                            style={{ color: brand.text }}
                          />
                        </a>
                      )}
                      {previewMeta && (
                        <button
                          type="button"
                          onClick={(e) =>
                            toggleContactPopover(
                              social.id,
                              e.currentTarget.closest('[data-popover-container="contact"]') as HTMLElement | null
                            )
                          }
                          aria-label={previewMeta.aria}
                          aria-expanded={isOpen}
                          style={{
                            borderColor: brand.divider,
                            backgroundColor: isOpen ? brand.pillBg : 'transparent',
                            color: isOpen ? brand.pillText : brand.text,
                          }}
                          className="cursor-pointer border-l px-2.5 font-pixel text-[10px] tracking-wider transition-opacity hover:opacity-85"
                        >
                          {previewMeta.label}
                        </button>
                      )}
                    </div>

                    {hasPopover && isOpen && (
                      <SmartPopover
                        anchorEl={contactAnchor}
                        pinned={Boolean(contactPopover?.pinned)}
                        onClose={() => setContactPopover(null)}
                        onPointerEnter={cancelContactTimers}
                        onPointerLeave={scheduleContactHoverClose}
                      >
                        {social.id === 'github' ? (
                          <GitHubGraphPopover />
                        ) : social.id === 'twitter' ? (
                          <TwitterEmbedPopover isLight={isLight} />
                        ) : (
                          <DiscordPresencePopover />
                        )}
                      </SmartPopover>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        {/* Footer with Stack & Toolkit Colophon */}
        <footer className="border-t border-[var(--ink-dim)] bg-[var(--bg-panel)]/95 py-12 backdrop-blur-sm">
          <div className="mx-auto max-w-4xl px-6">
            <div className="grid gap-8 pb-10 sm:grid-cols-2 lg:grid-cols-4">
              {STACK_GROUPS.map((group) => (
                <div key={group.label}>
                  <h3 className="font-pixel mb-3 text-[11px] tracking-widest text-[var(--accent)]">
                    {group.label}
                  </h3>
                  <ul className="font-body space-y-1.5 text-sm text-[var(--ink-primary)]">
                    {group.items.map((item) => (
                      <li
                        key={item}
                        onMouseEnter={() => sfx.playHover()}
                        className="border-b border-[var(--ink-dim)]/60 pb-1.5 transition-colors hover:border-[var(--accent)] hover:text-[var(--accent)]"
                      >
                        {item}
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[var(--ink-dim)] pt-6 text-[10px] tracking-[0.22em] text-[var(--ink-muted)]">
              <span>{PROFILE.name}</span>
              <span>{PROFILE.location}</span>
            </div>
          </div>
        </footer>
      </div>
    </div>
  );
}

export default App;
