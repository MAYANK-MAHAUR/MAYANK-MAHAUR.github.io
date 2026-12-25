import React, { useEffect, useState } from 'react';

function formatDelhiTime(date: Date): string {
  try {
    return new Intl.DateTimeFormat('en-IN', {
      timeZone: 'Asia/Kolkata',
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
      hour12: true,
    })
      .format(date)
      .toUpperCase();
  } catch {
    return date.toLocaleTimeString();
  }
}

export const LiveClock: React.FC = () => {
  const [time, setTime] = useState<string>(() => formatDelhiTime(new Date()));

  useEffect(() => {
    const id = window.setInterval(() => {
      setTime(formatDelhiTime(new Date()));
    }, 1000);
    return () => window.clearInterval(id);
  }, []);

  return (
    <span className="inline-flex items-center gap-2 tabular-nums">
      <span className="inline-block h-1.5 w-1.5 animate-pulse bg-[var(--accent)]" />
      <span>{time} IST</span>
    </span>
  );
};
