import React from 'react';
import { type SocialKind } from '../data/portfolio';

export interface BrandStyle {
  bg: string;
  text: string;
  muted: string;
  border: string;
  divider: string;
  pillBg: string;
  pillText: string;
}

export const SOCIAL_BRAND_STYLES: Record<SocialKind, BrandStyle> = {
  github: {
    bg: 'var(--bg-void)',
    text: 'var(--ink-primary)',
    muted: 'var(--ink-muted)',
    border: 'var(--border-sharp)',
    divider: 'var(--ink-dim)',
    pillBg: 'var(--ink-primary)',
    pillText: 'var(--bg-void)',
  },
  twitter: {
    bg: 'var(--bg-void)',
    text: 'var(--ink-primary)',
    muted: 'var(--ink-muted)',
    border: 'var(--border-sharp)',
    divider: 'var(--ink-dim)',
    pillBg: 'var(--ink-primary)',
    pillText: 'var(--bg-void)',
  },
  discord: {
    bg: 'var(--bg-void)',
    text: 'var(--ink-primary)',
    muted: 'var(--ink-muted)',
    border: '#5865F2',
    divider: 'var(--ink-dim)',
    pillBg: '#5865F2',
    pillText: '#ffffff',
  },
  slack: {
    bg: 'var(--bg-void)',
    text: 'var(--ink-primary)',
    muted: 'var(--ink-muted)',
    border: '#36C5F0',
    divider: 'var(--ink-dim)',
    pillBg: '#36C5F0',
    pillText: '#080604',
  },
  email: {
    bg: 'var(--bg-void)',
    text: 'var(--ink-primary)',
    muted: 'var(--ink-muted)',
    border: '#EA4335',
    divider: 'var(--ink-dim)',
    pillBg: '#EA4335',
    pillText: '#ffffff',
  },
};

export const BrandIcon: React.FC<{
  kind: SocialKind;
  className?: string;
  isLight?: boolean;
}> = ({ kind, className = 'h-6 w-6 shrink-0', isLight = false }) => {
  switch (kind) {
    case 'github':
      return (
        <svg
          viewBox="0 0 24 24"
          fill={isLight ? '#10100e' : '#ffffff'}
          className={className}
          aria-hidden="true"
        >
          <path d="M12 .5C5.65.5.5 5.65.5 12c0 5.08 3.29 9.39 7.86 10.91.58.11.79-.25.79-.56 0-.27-.01-1.17-.02-2.12-3.2.69-3.87-1.36-3.87-1.36-.52-1.33-1.28-1.68-1.28-1.68-1.04-.71.08-.7.08-.7 1.15.08 1.76 1.18 1.76 1.18 1.03 1.76 2.69 1.25 3.35.96.1-.74.4-1.25.73-1.54-2.55-.29-5.24-1.28-5.24-5.68 0-1.25.45-2.28 1.18-3.08-.12-.29-.51-1.46.11-3.04 0 0 .97-.31 3.16 1.18a10.95 10.95 0 0 1 5.76 0c2.2-1.49 3.16-1.18 3.16-1.18.62 1.58.23 2.75.11 3.04.74.8 1.18 1.83 1.18 3.08 0 4.41-2.69 5.39-5.25 5.67.41.35.78 1.05.78 2.12 0 1.53-.01 2.76-.01 3.14 0 .31.21.68.8.56A11.51 11.51 0 0 0 23.5 12C23.5 5.65 18.35.5 12 .5Z" />
        </svg>
      );
    case 'twitter':
      return (
        <svg
          viewBox="0 0 24 24"
          fill={isLight ? '#10100e' : '#ffffff'}
          className={className}
          aria-hidden="true"
        >
          <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
        </svg>
      );
    case 'discord':
      return (
        <svg
          viewBox="0 0 24 24"
          fill={isLight ? '#4752C4' : '#7289DA'}
          className={className}
          aria-hidden="true"
        >
          <path d="M20.317 4.37a19.79 19.79 0 0 0-4.885-1.515.074.074 0 0 0-.079.037c-.21.375-.444.864-.608 1.25a18.27 18.27 0 0 0-5.487 0 12.64 12.64 0 0 0-.617-1.25.077.077 0 0 0-.079-.037A19.736 19.736 0 0 0 3.677 4.37a.07.07 0 0 0-.032.027C.533 9.046-.32 13.58.099 18.057a.082.082 0 0 0 .031.057 19.9 19.9 0 0 0 5.993 3.03.078.078 0 0 0 .084-.028c.462-.63.874-1.295 1.226-1.994a.076.076 0 0 0-.041-.106 13.107 13.107 0 0 1-1.872-.892.077.077 0 0 1-.008-.128c.126-.094.252-.192.372-.292a.074.074 0 0 1 .077-.01c3.928 1.793 8.18 1.793 12.061 0a.074.074 0 0 1 .078.01c.12.098.246.198.373.292a.077.077 0 0 1-.006.127 12.299 12.299 0 0 1-1.873.892.077.077 0 0 0-.041.107c.36.698.772 1.362 1.225 1.993a.076.076 0 0 0 .084.028 19.839 19.839 0 0 0 6.002-3.03.077.077 0 0 0 .032-.054c.5-5.177-.838-9.674-3.549-13.66a.061.061 0 0 0-.031-.028zM8.02 15.33c-1.183 0-2.157-1.085-2.157-2.419 0-1.333.956-2.419 2.157-2.419 1.21 0 2.176 1.096 2.157 2.42 0 1.333-.956 2.418-2.157 2.418zm7.975 0c-1.183 0-2.157-1.085-2.157-2.419 0-1.333.955-2.419 2.157-2.419 1.21 0 2.176 1.096 2.157 2.42 0 1.333-.946 2.418-2.157 2.418z" />
        </svg>
      );
    case 'slack':
      return (
        <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
          <path fill="#E01E5A" d="M5.042 15.165a2.528 2.528 0 0 1-2.52 2.523A2.528 2.528 0 0 1 0 15.165a2.527 2.527 0 0 1 2.522-2.52h2.52v2.52zm1.271 0a2.527 2.527 0 0 1 2.521-2.52 2.527 2.527 0 0 1 2.521 2.52v6.313A2.528 2.528 0 0 1 8.834 24a2.528 2.528 0 0 1-2.521-2.522v-6.313z" />
          <path fill="#36C5F0" d="M8.834 5.042a2.528 2.528 0 0 1-2.521-2.52A2.528 2.528 0 0 1 8.834 0a2.528 2.528 0 0 1 2.521 2.522v2.52H8.834zm0 1.271a2.528 2.528 0 0 1 2.521 2.521 2.528 2.528 0 0 1-2.521 2.521H2.522A2.528 2.528 0 0 1 0 8.834a2.528 2.528 0 0 1 2.522-2.521h6.312z" />
          <path fill="#2EB67D" d="M18.956 8.834a2.528 2.528 0 0 1 2.522-2.521A2.528 2.528 0 0 1 24 8.834a2.528 2.528 0 0 1-2.522 2.521h-2.522V8.834zm-1.27 0a2.528 2.528 0 0 1-2.523 2.521 2.527 2.527 0 0 1-2.52-2.521V2.522A2.527 2.527 0 0 1 15.163 0a2.528 2.528 0 0 1 2.523 2.522v6.312z" />
          <path fill="#ECB22E" d="M15.163 18.956a2.528 2.528 0 0 1 2.523 2.522A2.528 2.528 0 0 1 15.163 24a2.527 2.527 0 0 1-2.52-2.522v-2.522h2.52zm0-1.27a2.527 2.527 0 0 1-2.52-2.523 2.527 2.527 0 0 1 2.52-2.52h6.315A2.528 2.528 0 0 1 24 15.163a2.528 2.528 0 0 1-2.522 2.523h-6.315z" />
        </svg>
      );
    case 'email':
      return (
        <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
          <path fill="#4285F4" d="M2 6v12a2 2 0 0 0 2 2h2V10.5l6 4.5 6-4.5V20h2a2 2 0 0 0 2-2V6a2 2 0 0 0-3.2-1.6L12 9.5 5.2 4.4A2 2 0 0 0 2 6z" />
          <path fill="#EA4335" d="M2 6l10 7.5L22 6a2 2 0 0 0-3.2-1.6L12 9.5 5.2 4.4A2 2 0 0 0 2 6z" />
          <path fill="#34A853" d="M18 10.5V20h2a2 2 0 0 0 2-2V6l-4 3z" />
          <path fill="#FBBC05" d="M2 6v12a2 2 0 0 0 2 2h2v-9.5L2 6z" />
        </svg>
      );
  }
};
