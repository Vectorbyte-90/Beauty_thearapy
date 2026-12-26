import { useState, useEffect } from 'react';
import { X, ZoomIn, ZoomOut, RotateCcw } from 'lucide-react';

export default function ImageLightbox({ isOpen, src, alt, caption, onClose }) {
  const [scale, setScale] = useState(1);

  useEffect(() => {
    if (!isOpen) {
      setScale(1);
      return undefined;
    }

    const handleKeyDown = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen || !src) return null;

  const zoomIn = () => setScale((s) => Math.min(3, Number((s + 0.5).toFixed(1))));
  const zoomOut = () => setScale((s) => Math.max(1, Number((s - 0.5).toFixed(1))));
  const toggleTapZoom = () => setScale((s) => (s > 1 ? 1 : 2));

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={alt || 'Expanded diagram'}
      className="fixed inset-0 z-50 flex flex-col bg-slate-950/95 text-white backdrop-blur-sm"
    >
      {/* Top Controls */}
      <div className="safe-top safe-x border-b border-white/10">
        <div className="flex items-center justify-between px-4 py-3">
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={zoomOut}
            disabled={scale <= 1}
            aria-label="Zoom out"
            className="flex h-9 w-9 items-center justify-center rounded-xl bg-white/10 text-white transition hover:bg-white/20 disabled:opacity-35"
          >
            <ZoomOut className="h-4 w-4" />
          </button>
          <span className="min-w-[3.2rem] text-center text-xs font-semibold text-rose-200">
            {Math.round(scale * 100)}%
          </span>
          <button
            type="button"
            onClick={zoomIn}
            disabled={scale >= 3}
            aria-label="Zoom in"
            className="flex h-9 w-9 items-center justify-center rounded-xl bg-white/10 text-white transition hover:bg-white/20 disabled:opacity-35"
          >
            <ZoomIn className="h-4 w-4" />
          </button>
          {scale > 1 && (
            <button
              type="button"
              onClick={() => setScale(1)}
              aria-label="Reset zoom"
              className="ml-1 flex h-9 w-9 items-center justify-center rounded-xl bg-white/10 text-white transition hover:bg-white/20"
            >
              <RotateCcw className="h-4 w-4" />
            </button>
          )}
        </div>

        <button
          type="button"
          onClick={onClose}
          aria-label="Close diagram viewer"
          className="flex h-9 w-9 items-center justify-center rounded-xl bg-white/15 text-white transition hover:bg-white/25"
        >
          <X className="h-5 w-5" />
        </button>
        </div>
      </div>

      {/* Scrollable / Zoomable Viewport */}
      <div className="flex-1 overflow-auto p-4">
        <div className="flex min-h-full items-center justify-center">
          <img
            src={src}
            alt={alt}
            onClick={toggleTapZoom}
            style={{
              width: `${scale * 100}%`,
              maxWidth: scale === 1 ? '100%' : 'none',
            }}
            className="cursor-zoom-in rounded-xl bg-white object-contain shadow-2xl transition-all duration-200"
          />
        </div>
      </div>

      {/* Caption Bar */}
      <div className="safe-bottom safe-x border-t border-white/10 bg-slate-900/90 px-4 py-3 text-center">
        <p className="text-xs font-medium text-slate-200 sm:text-sm">
          {caption || alt}
        </p>
        <p className="mt-0.5 text-[11px] text-slate-400">
          Tap diagram to toggle 2x zoom · Scroll to inspect details
        </p>
      </div>
    </div>
  );
}
