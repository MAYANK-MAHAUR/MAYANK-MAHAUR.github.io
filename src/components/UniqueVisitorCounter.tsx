import React, { useEffect, useState } from 'react';

const NAMESPACE = 'mayank-mahaur-portfolio';
const TOTAL_KEY = 'unique-visits-v2';
const FP_PREFIX = 'uv2_';
const CACHE_STORAGE = 'mm_unique_count_cache_v3';
const SEEN_PREFIX = 'mm_uv2_seen_';

// Shared promise so React StrictMode and dual (desktop/mobile) mounts stay synced and never double-count
let inFlightPromise: Promise<number | null> | null = null;
let cachedCount: number | null = null;

function readCached(): number | null {
  if (cachedCount !== null) return cachedCount;
  try {
    const raw = localStorage.getItem(CACHE_STORAGE);
    if (raw) {
      const n = Number(raw);
      if (Number.isFinite(n) && n >= 0) return n;
    }
  } catch {
    // ignore storage errors
  }
  return null;
}

function isLocalDev(): boolean {
  const host = window.location.hostname;
  return host === 'localhost' || host === '127.0.0.1' || host === '0.0.0.0';
}

async function fetchPublicIp(): Promise<string | null> {
  const endpoints = [
    'https://api.ipify.org?format=json',
    'https://api.seeip.org/jsonip',
  ];
  for (const url of endpoints) {
    try {
      const ctrl = new AbortController();
      const timer = window.setTimeout(() => ctrl.abort(), 3000);
      const res = await fetch(url, { signal: ctrl.signal });
      window.clearTimeout(timer);
      if (res.ok) {
        const json = (await res.json()) as { ip?: string };
        if (json.ip && typeof json.ip === 'string') return json.ip.trim();
      }
    } catch {
      // try next endpoint
    }
  }
  return null;
}

async function computeVisitorHash(ip: string): Promise<string> {
  const tz = (() => {
    try {
      return Intl.DateTimeFormat().resolvedOptions().timeZone || '';
    } catch {
      return '';
    }
  })();

  const rawFingerprint = [
    ip,
    navigator.userAgent || '',
    navigator.language || '',
    `${window.screen?.width ?? 0}x${window.screen?.height ?? 0}x${window.screen?.colorDepth ?? 0}`,
    tz,
    String(navigator.hardwareConcurrency ?? ''),
  ].join('|');

  if (window.crypto?.subtle) {
    const data = new TextEncoder().encode(rawFingerprint);
    const digest = await window.crypto.subtle.digest('SHA-256', data);
    const hex = Array.from(new Uint8Array(digest))
      .map((b) => b.toString(16).padStart(2, '0'))
      .join('');
    return hex.slice(0, 24);
  }

  // Deterministic fallback hash if SubtleCrypto is unavailable
  let h = 2166136261;
  for (let i = 0; i < rawFingerprint.length; i++) {
    h ^= rawFingerprint.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return (h >>> 0).toString(16).padStart(8, '0');
}

async function getTotal(): Promise<number | null> {
  try {
    const res = await fetch(`https://abacus.jasoncameron.dev/get/${NAMESPACE}/${TOTAL_KEY}`);
    if (res.status === 404) return 0;
    if (!res.ok) return null;
    const json = (await res.json()) as { value?: number };
    return typeof json.value === 'number' ? json.value : null;
  } catch {
    return null;
  }
}

async function resolveUniqueCount(): Promise<number | null> {
  // Never inflate real visitor counts during local dev/preview
  if (isLocalDev()) {
    return getTotal();
  }

  // Require a resolved public IP before registering a unique server-side hit
  // so ad-blocked users without an IP don't collide into one shared bucket or inflate counts
  const ip = await fetchPublicIp();
  if (!ip) {
    return getTotal();
  }

  const hash = await computeVisitorHash(ip);
  const fpFlagKey = `${SEEN_PREFIX}${hash}`;
  const serverFpKey = `${FP_PREFIX}${hash}`;

  // Fast local check: already counted this device+IP fingerprint
  try {
    if (localStorage.getItem(fpFlagKey) === '1') {
      return getTotal();
    }
  } catch {
    // proceed to atomic server-side check
  }

  // Atomic server-side deduplication:
  // HIT the visitor's hashed key FIRST. Only the exact first request ever receives value === 1.
  // Eliminates race conditions, multi-tab duplicates, Incognito duplicates, and cleared-storage duplicates.
  try {
    const fpHitRes = await fetch(
      `https://abacus.jasoncameron.dev/hit/${NAMESPACE}/${serverFpKey}`
    );
    if (!fpHitRes.ok) {
      return getTotal();
    }
    const fpHitJson = (await fpHitRes.json()) as { value?: number };

    try {
      localStorage.setItem(fpFlagKey, '1');
    } catch {
      // ignore storage errors
    }

    if (fpHitJson.value === 1) {
      const totalHitRes = await fetch(
        `https://abacus.jasoncameron.dev/hit/${NAMESPACE}/${TOTAL_KEY}`
      );
      if (!totalHitRes.ok) return getTotal();
      const totalHitJson = (await totalHitRes.json()) as { value?: number };
      return typeof totalHitJson.value === 'number' ? totalHitJson.value : null;
    }

    return getTotal();
  } catch {
    return getTotal();
  }
}

export const UniqueVisitorCounter: React.FC = () => {
  const [count, setCount] = useState<number | null>(() => readCached());

  useEffect(() => {
    let active = true;
    if (!inFlightPromise) {
      inFlightPromise = resolveUniqueCount();
    }

    inFlightPromise
      .then((val) => {
        if (val !== null) {
          cachedCount = val;
          try {
            localStorage.setItem(CACHE_STORAGE, String(val));
          } catch {
            // ignore
          }
          if (active) setCount(val);
        }
      })
      .catch(() => {
        // Keep cached value silently on offline/network errors
      });

    return () => {
      active = false;
    };
  }, []);

  return (
    <span className="inline-flex items-center gap-2 border border-[var(--border-sharp)] bg-[var(--bg-panel)]/95 px-3 py-1.5 text-[10px] tabular-nums tracking-[0.2em] text-[var(--ink-primary)] shadow-[3px_3px_0_var(--shadow-hard)] backdrop-blur-sm">
      <span className="inline-block h-1.5 w-1.5 bg-[var(--accent)]" />
      <span>{count !== null ? String(count).padStart(4, '0') : '----'} UNIQUE</span>
    </span>
  );
};
