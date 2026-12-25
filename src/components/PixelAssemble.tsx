import React, { useMemo } from 'react';

interface ScatteredPixelTextProps {
  text: string;
  className?: string;
}

/**
 * Displays crisp pixel headline letters slightly scattered in space;
 * on hover or keyboard focus-within, every character snaps straight together into sharp alignment.
 */
export const ScatteredPixelText: React.FC<ScatteredPixelTextProps> = ({
  text,
  className = '',
}) => {
  const words = useMemo(() => {
    let charIdx = 0;
    return text.split(' ').map((word) => {
      const chars = word.split('').map((ch) => {
        const idx = charIdx++;
        const seed = Math.sin(idx * 12.9898 + 4.23) * 43758.5453;
        const r1 = seed - Math.floor(seed);
        const seed2 = Math.sin(idx * 78.233 + 1.17) * 24634.6345;
        const r2 = seed2 - Math.floor(seed2);
        return {
          ch,
          idx,
          x: Math.round((r1 - 0.5) * 14),
          y: Math.round((r2 - 0.5) * 18),
          r: Math.round((r1 - 0.5) * 12),
        };
      });
      charIdx++;
      return chars;
    });
  }, [text]);

  return (
    <span
      aria-label={text}
      className={`group/scatter inline-flex flex-wrap items-center justify-center gap-x-[0.38em] ${className}`}
    >
      {words.map((wordChars, wIdx) => (
        <span key={`word-${wIdx}`} aria-hidden="true" className="inline-flex whitespace-nowrap">
          {wordChars.map(({ ch, idx, x, y, r }) => (
            <span
              key={`${ch}-${idx}`}
              className="pixel-scatter-char inline-block transition-all duration-300 ease-out will-change-transform group-hover/scatter:translate-x-0! group-hover/scatter:translate-y-0! group-hover/scatter:rotate-0! group-focus-within/scatter:translate-x-0! group-focus-within/scatter:translate-y-0! group-focus-within/scatter:rotate-0! motion-reduce:translate-x-0! motion-reduce:translate-y-0! motion-reduce:rotate-0! motion-reduce:transition-none"
              style={
                {
                  '--scatter-x': `${x}px`,
                  '--scatter-y': `${y}px`,
                  '--scatter-r': `${r}deg`,
                  transitionDelay: `${(idx % 6) * 18}ms`,
                } as React.CSSProperties
              }
            >
              {ch}
            </span>
          ))}
        </span>
      ))}
    </span>
  );
};
