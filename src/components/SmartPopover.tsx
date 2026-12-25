import React, { useLayoutEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { X } from 'lucide-react';

interface SmartPopoverProps {
  anchorEl: HTMLElement | null;
  pinned: boolean;
  onClose: () => void;
  onPointerEnter?: () => void;
  onPointerLeave?: () => void;
  children: React.ReactNode;
}

/**
 * Viewport-aware non-blocking popover rendered in a portal.
 * - On desktop hover: NO full-screen backdrop, clamps cleanly inside viewport edges,
 *   flips above/below automatically based on available room.
 * - On pinned mobile click: centered with dismiss button & light backdrop.
 */
export const SmartPopover: React.FC<SmartPopoverProps> = ({
  anchorEl,
  pinned,
  onClose,
  onPointerEnter,
  onPointerLeave,
  children,
}) => {
  const cardRef = useRef<HTMLDivElement | null>(null);
  const [pos, setPos] = useState<{ top: number; left: number; ready: boolean; isMobile: boolean }>({
    top: -9999,
    left: -9999,
    ready: false,
    isMobile: false,
  });

  useLayoutEffect(() => {
    const updatePosition = () => {
      const card = cardRef.current;
      if (!card) return;
      const vw = window.innerWidth;
      const vh = window.innerHeight;
      const isMobile = vw < 640;

      if (isMobile || !anchorEl) {
        setPos({ top: vh / 2, left: vw / 2, ready: true, isMobile: true });
        return;
      }

      const rect = anchorEl.getBoundingClientRect();
      const cw = card.offsetWidth || 320;
      const ch = card.offsetHeight || 220;
      const margin = 12;
      const gap = 10;

      // Center horizontally over anchor, clamped cleanly within viewport
      let left = rect.left + rect.width / 2 - cw / 2;
      left = Math.max(margin, Math.min(vw - cw - margin, left));

      // Prefer opening above when anchor sits in lower half of viewport
      const spaceAbove = rect.top - margin - gap;
      const spaceBelow = vh - rect.bottom - margin - gap;
      let top: number;

      if (spaceAbove >= ch || spaceAbove >= spaceBelow) {
        top = Math.max(margin, rect.top - ch - gap);
      } else {
        top = Math.min(vh - ch - margin, rect.bottom + gap);
      }

      setPos({ top, left, ready: true, isMobile: false });
    };

    updatePosition();
    window.addEventListener('resize', updatePosition);
    window.addEventListener('scroll', updatePosition, { passive: true });
    return () => {
      window.removeEventListener('resize', updatePosition);
      window.removeEventListener('scroll', updatePosition);
    };
  }, [anchorEl, children]);

  return createPortal(
    <>
      {pinned && pos.isMobile && (
        <div
          data-popover-backdrop="true"
          className="fixed inset-0 z-40 bg-black/50"
          onClick={onClose}
          aria-hidden="true"
        />
      )}
      <div
        ref={cardRef}
        data-smart-popover="true"
        onPointerEnter={(e) => {
          if (e.pointerType === 'touch') return;
          onPointerEnter?.();
        }}
        onPointerLeave={(e) => {
          if (e.pointerType === 'touch') return;
          onPointerLeave?.();
        }}
        style={
          pos.isMobile
            ? {
                position: 'fixed',
                top: '50%',
                left: '50%',
                transform: 'translate(-50%, -50%)',
                zIndex: 50,
                maxWidth: 'calc(100vw - 32px)',
                maxHeight: 'calc(100dvh - 32px)',
                overflowY: 'auto',
                visibility: pos.ready ? 'visible' : 'hidden',
              }
            : {
                position: 'fixed',
                top: pos.top,
                left: pos.left,
                zIndex: 50,
                maxWidth: 'calc(100vw - 32px)',
                maxHeight: 'calc(100dvh - 32px)',
                overflowY: 'auto',
                visibility: pos.ready ? 'visible' : 'hidden',
              }
        }
        className="transition-opacity duration-150"
      >
        <div className="relative">
          {pinned && (
            <button
              type="button"
              onClick={onClose}
              aria-label="Close preview"
              className={`z-10 flex cursor-pointer items-center justify-center border border-[var(--border-sharp)] bg-[var(--bg-panel)] text-[var(--ink-primary)] hover:border-[var(--accent)] hover:text-[var(--accent)] ${
                pos.isMobile
                  ? 'fixed top-2 right-2 h-10 w-10'
                  : 'absolute -top-2.5 -right-2.5 h-7 w-7'
              }`}
            >
              <X className="h-4 w-4" />
            </button>
          )}
          {children}
        </div>
      </div>
    </>,
    document.body
  );
};
