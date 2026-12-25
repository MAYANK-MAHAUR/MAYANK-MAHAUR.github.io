import React, { useEffect, useState } from 'react';
import { ChevronLeft, ChevronRight, Image as ImageIcon, X } from 'lucide-react';
import { type GalleryItem } from '../data/portfolio';
import { sfx } from '../lib/sfx';

interface PhotoGalleryProps {
  items: GalleryItem[];
  initialLimit?: number;
}

export const PhotoGallery: React.FC<PhotoGalleryProps> = ({ items, initialLimit = 8 }) => {
  const [expanded, setExpanded] = useState(false);
  const [activeIdx, setActiveIdx] = useState<number | null>(null);

  const visibleItems = expanded ? items : items.slice(0, initialLimit);
  const hasMore = items.length > initialLimit;
  const activeItem = activeIdx !== null ? items[activeIdx] : null;

  useEffect(() => {
    if (activeIdx === null) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setActiveIdx(null);
      } else if (e.key === 'ArrowRight') {
        setActiveIdx((prev) => (prev === null ? null : (prev + 1) % items.length));
      } else if (e.key === 'ArrowLeft') {
        setActiveIdx((prev) =>
          prev === null ? null : (prev - 1 + items.length) % items.length
        );
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [activeIdx, items.length]);

  const goPrev = () => {
    sfx.playClick();
    setActiveIdx((prev) => (prev === null ? null : (prev - 1 + items.length) % items.length));
  };

  const goNext = () => {
    sfx.playClick();
    setActiveIdx((prev) => (prev === null ? null : (prev + 1) % items.length));
  };

  return (
    <div className="mt-12 border-t border-[var(--ink-dim)] pt-10">
      <div className="mb-5 flex flex-wrap items-center justify-between gap-2">
        <span className="text-[10px] tracking-[0.24em] text-[var(--ink-muted)]">
          // GALLERY{items.length > 0 ? ' · CLICK TO EXPAND' : ''}
        </span>
        <span className="text-[10px] tabular-nums tracking-[0.2em] text-[var(--ink-muted)]">
          {String(items.length).padStart(2, '0')} {items.length === 1 ? 'FRAME' : 'FRAMES'}
        </span>
      </div>

      {items.length === 0 ? (
        <div className="flex flex-col items-center justify-center gap-2 border border-dashed border-[var(--ink-dim)] bg-[var(--bg-void)] px-6 py-10 text-center">
          <ImageIcon className="h-5 w-5 text-[var(--ink-muted)]" />
          <p className="font-pixel text-[11px] tracking-widest text-[var(--ink-primary)]">
            GALLERY EMPTY
          </p>
        </div>
      ) : (
        <>
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4">
            {visibleItems.map((item, idx) => (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  sfx.playClick();
                  setActiveIdx(idx);
                }}
                onMouseEnter={() => sfx.playHover()}
                aria-label={item.caption || `Open gallery image ${idx + 1}`}
                className="group relative aspect-square w-full cursor-pointer overflow-hidden border border-[var(--border-sharp)] bg-[var(--bg-void)] transition-colors hover:border-[var(--accent)]"
              >
                <img
                  src={item.src}
                  alt={item.caption}
                  loading="lazy"
                  className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                />
                {item.caption && (
                  <span className="font-body pointer-events-none absolute inset-x-0 bottom-0 truncate bg-black/75 px-2 py-1 text-left text-[10px] text-white opacity-0 transition-opacity group-hover:opacity-100">
                    {item.caption}
                  </span>
                )}
              </button>
            ))}
          </div>

          {hasMore && (
            <div className="mt-5 flex justify-center">
              <button
                type="button"
                onClick={() => {
                  sfx.playClick();
                  setExpanded((v) => !v);
                }}
                className="retro-btn px-4 py-1.5 text-[10px]"
              >
                {expanded ? 'SHOW LESS' : `SHOW ALL (${items.length})`}
              </button>
            </div>
          )}
        </>
      )}

      {/* Expandable Lightbox Modal with Prev/Next & Keyboard Nav */}
      {activeItem && activeIdx !== null && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={activeItem.caption || `Gallery image ${activeIdx + 1}`}
          onClick={() => setActiveIdx(null)}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 p-4 backdrop-blur-sm"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="dither-card relative w-full max-w-3xl p-3 sm:p-5"
          >
            <button
              type="button"
              onClick={() => setActiveIdx(null)}
              aria-label="Close gallery preview"
              className="retro-btn absolute top-3 right-3 z-10 flex h-8 w-8 items-center justify-center"
            >
              <X className="h-4 w-4" />
            </button>

            <div className="relative flex aspect-[16/10] w-full items-center justify-center overflow-hidden border border-[var(--ink-dim)] bg-[var(--bg-void)]">
              <img
                src={activeItem.src}
                alt={activeItem.caption}
                className="h-full w-full object-contain"
              />

              {items.length > 1 && (
                <>
                  <button
                    type="button"
                    onClick={goPrev}
                    aria-label="Previous photo"
                    className="retro-btn absolute left-2 top-1/2 flex h-9 w-9 -translate-y-1/2 items-center justify-center"
                  >
                    <ChevronLeft className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    onClick={goNext}
                    aria-label="Next photo"
                    className="retro-btn absolute right-2 top-1/2 flex h-9 w-9 -translate-y-1/2 items-center justify-center"
                  >
                    <ChevronRight className="h-4 w-4" />
                  </button>
                </>
              )}
            </div>

            <div className="mt-3 flex items-baseline justify-between gap-4">
              <p className="font-body text-sm text-[var(--ink-primary)]">
                {activeItem.caption || activeItem.meta}
              </p>
              <span className="shrink-0 text-[11px] tabular-nums tracking-widest text-[var(--accent)]">
                {String(activeIdx + 1).padStart(2, '0')} / {String(items.length).padStart(2, '0')}
              </span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
