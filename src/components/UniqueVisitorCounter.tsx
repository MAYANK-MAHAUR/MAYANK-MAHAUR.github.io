import React, { useEffect, useState } from 'react';

const NAMESPACE = 'mayank-mahaur-portfolio';
const TOTAL_KEY = 'unique-visits';
const CACHE_STORAGE = 'mm_unique_count_cache_v2';

// Module-level guard so React StrictMode double-mounts never double-count
let started = false;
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

async function computeVisitorHash(): Promise<string> {
  // Fetch public IP (never stored raw; hashed client-side with SHA-256)
  let ip = 'unknown';
  try {
    const ctrl = new AbortController();
    const timer = window.setTimeout(() => ctrl.abort(), 3000);
    const res = await fetch('https://api.ipify.org?format=json', { signal: ctrl.signal });
    window.clearTimeout(timer);
    if (res.ok) {
      const json = (await res.json()) as { ip?: string };
      if (json.ip) ip = json.ip;
    }
  } catch {
    // Proceed with browser fingerprint if ipify is blocked
  }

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
    return hex.slice(0, 20);
  }

  // Simple deterministic fallback hash if SubtleCrypto unavailable
  let h = 2166136261;
  for (let i = 0; i < rawFingerprint.length; i++) {
    h ^= rawFingerprint.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return (h >>> 0).toString(16).padStart(8, '0');
}

async function resolveUniqueCount(): Promise<number | null> {
  const hash = await computeVisitorHash();
  const fpFlagKey = `mm_uv_seen_${hash}`;
  const serverFpKey = `uv_${hash}`;

  // Fast local check first
  let seenLocally = false;
  try {
    seenLocally = localStorage.getItem(fpFlagKey) === '1';
  } catch {
    seenLocally = false;
  }

  if (seenLocally) {
    const res = await fetch(`https://abacus.jasoncameron.dev/get/${NAMESPACE}/${TOTAL_KEY}`);
    if (!res.ok) return null;
    const json = (await res.json()) as { value?: number };
    return typeof json.value === 'number' ? json.value : null;
  }

  // Server-side fingerprint check (deduplicates even in Incognito or after clearing storage!)
  let seenOnServer = false;
  try {
    const fpCheck = await fetch(`https://abacus.jasoncameron.dev/get/${NAMESPACE}/${serverFpKey}`);
    if (fpCheck.ok) {
      const fpJson = (await fpCheck.json()) as { value?: number };
      if (typeof fpJson.value === 'number' && fpJson.value >= 1) {
        seenOnServer = true;
      }
    }
  } catch {
    // Key not found (404) means genuinely new unique visitor
  }

  if (seenOnServer) {
    try {
      localStorage.setItem(fpFlagKey, '1');
    } catch {
      // ignore
    }
    const res = await fetch(`https://abacus.jasoncameron.dev/get/${NAMESPACE}/${TOTAL_KEY}`);
    if (!res.ok) return null;
    const json = (await res.json()) as { value?: number };
    return typeof json.value === 'number' ? json.value : null;
  }

  // Brand-new unique visitor: mark server fingerprint + increment global unique total once
  await fetch(`https://abacus.jasoncameron.dev/hit/${NAMESPACE}/${serverFpKey}`).catch(() => {});
  const hitRes = await fetch(`https://abacus.jasoncameron.dev/hit/${NAMESPACE}/${TOTAL_KEY}`);
  try {
    localStorage.setItem(fpFlagKey, '1');
  } catch {
    // ignore
  }
  if (!hitRes.ok) return null;
  const hitJson = (await hitRes.json()) as { value?: number };
  return typeof hitJson.value === 'number' ? hitJson.value : null;
}

export const UniqueVisitorCounter: React.FC = () => {
  const [count, setCount] = useState<number | null>(() => readCached());

  useEffect(() => {
    let active = true;
    if (started) {
      if (cachedCount !== null) setCount(cachedCount);
      return;
    }
    started = true;

    resolveUniqueCount()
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
      <span>
        {count !== null ? String(count).padStart(4, '0') : '----'} UNIQUE
      </span>
    </span>
  );
};
