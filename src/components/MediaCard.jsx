import { useState, useEffect } from 'react';
import {
  ZoomIn,
  Search,
  Play,
  ChevronDown,
  ChevronUp,
  Image as ImageIcon,
  Video,
  ExternalLink,
} from 'lucide-react';
import ImageLightbox from './ImageLightbox';
import {
  toYouTubeEmbedUrl,
  toYouTubeWatchUrl,
  buildGoogleImagesUrl,
  buildYouTubeSearchUrl,
} from '../utils/syllabus';

export default function MediaCard({ chapter }) {
  const [isExpanded, setIsExpanded] = useState(true);
  const [lightboxOpen, setLightboxOpen] = useState(false);

  // Reset lightbox when switching chapters
  useEffect(() => {
    setLightboxOpen(false);
  }, [chapter?.id]);

  if (!chapter) return null;

  const hasImage = Boolean(chapter.imageUrl);
  const embedVideoUrl = toYouTubeEmbedUrl(chapter.videoUrl);
  const watchVideoUrl = toYouTubeWatchUrl(chapter.videoUrl);
  const hasVideo = Boolean(embedVideoUrl);
  const hasAnyMedia = hasImage || hasVideo;

  const googleImagesUrl = buildGoogleImagesUrl(chapter.title);
  const youtubeSearchUrl = buildYouTubeSearchUrl(chapter.title);

  // Compact placeholder bar when neither custom image nor custom video is attached yet
  if (!hasAnyMedia) {
    return (
      <section className="rounded-2xl border border-rose-100 bg-white p-3 shadow-xs">
        <div className="mb-2 flex items-center justify-between">
          <span className="text-xs font-semibold text-rose-900">
            Visual Study Aids
          </span>
          <span className="text-[11px] text-slate-400">Quick Search</span>
        </div>
        <div className="grid grid-cols-2 gap-2">
          <a
            href={googleImagesUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center justify-center gap-1.5 rounded-xl border border-rose-200 bg-rose-50/70 px-3 py-2.5 text-xs font-semibold text-rose-900 transition hover:bg-rose-100 active:scale-[0.98]"
          >
            <Search className="h-3.5 w-3.5 shrink-0 text-rose-700" />
            <span>Search Diagram</span>
            <ExternalLink className="h-3 w-3 shrink-0 opacity-60" />
          </a>

          <a
            href={youtubeSearchUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center justify-center gap-1.5 rounded-xl border border-red-200 bg-red-50/70 px-3 py-2.5 text-xs font-semibold text-red-800 transition hover:bg-red-100 active:scale-[0.98]"
          >
            <Play className="h-3.5 w-3.5 shrink-0 fill-red-600 text-red-600" />
            <span>Watch Demo</span>
            <ExternalLink className="h-3 w-3 shrink-0 opacity-60" />
          </a>
        </div>
      </section>
    );
  }

  return (
    <section className="overflow-hidden rounded-2xl border border-rose-100 bg-white shadow-xs">
      {/* Collapsible Header */}
      <button
        type="button"
        onClick={() => setIsExpanded((v) => !v)}
        className="flex w-full items-center justify-between bg-rose-50/50 px-3.5 py-2.5 text-left transition hover:bg-rose-50"
      >
        <div className="flex items-center gap-2 text-xs font-bold text-rose-900">
          {hasImage && <ImageIcon className="h-3.5 w-3.5 text-rose-700" />}
          {hasVideo && <Video className="h-3.5 w-3.5 text-rose-700" />}
          <span>Lesson Diagram &amp; Video</span>
        </div>
        <span className="flex items-center gap-1 text-[11px] font-medium text-rose-700">
          {isExpanded ? 'Hide' : 'Show'}
          {isExpanded ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
        </span>
      </button>

      {isExpanded && (
        <div className="space-y-3 p-3">
          {/* Diagram Image Card (Tap to Expand / Zoom) */}
          {hasImage ? (
            <figure className="overflow-hidden rounded-xl border border-rose-100 bg-rose-50/30">
              <button
                type="button"
                onClick={() => setLightboxOpen(true)}
                className="group block w-full overflow-hidden text-left focus:outline-none focus:ring-2 focus:ring-rose-400"
              >
                <img
                  src={chapter.imageUrl}
                  alt={chapter.imageCaption || chapter.title}
                  loading="lazy"
                  className="max-h-60 w-full bg-white object-contain transition duration-200 group-hover:scale-[1.01]"
                />
                <div className="flex items-center justify-between gap-2 border-t border-rose-100/80 bg-white/90 px-3 py-2">
                  <span className="text-xs leading-snug text-slate-600">
                    {chapter.imageCaption || chapter.title}
                  </span>
                  <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-rose-100 px-2.5 py-1 text-[11px] font-semibold text-rose-900">
                    <ZoomIn className="h-3 w-3" />
                    Tap to Zoom
                  </span>
                </div>
              </button>
            </figure>
          ) : (
            <a
              href={googleImagesUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center justify-center gap-1.5 rounded-xl border border-rose-200 bg-rose-50/70 px-3 py-2 text-xs font-semibold text-rose-900 transition hover:bg-rose-100"
            >
              <Search className="h-3.5 w-3.5 text-rose-700" />
              <span>Search Diagram on Google Images</span>
              <ExternalLink className="h-3 w-3 opacity-60" />
            </a>
          )}

          {/* Responsive 16:9 Lazy-Loaded Video Card + Direct YouTube Link */}
          {hasVideo ? (
            <div className="overflow-hidden rounded-xl border border-rose-100 bg-slate-950">
              <div className="relative aspect-video w-full">
                <iframe
                  src={embedVideoUrl}
                  title={chapter.videoTitle || `${chapter.title} video lesson`}
                  loading="lazy"
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                  allowFullScreen
                  className="h-full w-full border-0"
                />
              </div>
              <div className="flex items-center justify-between gap-2 border-t border-rose-100/80 bg-white px-3 py-2">
                <p className="min-w-0 flex-1 truncate text-xs font-semibold text-slate-700">
                  {chapter.videoTitle || `${chapter.title} Video Lesson`}
                </p>
                <a
                  href={watchVideoUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex shrink-0 items-center gap-1 rounded-full bg-red-50 px-2.5 py-1 text-[11px] font-semibold text-red-700 ring-1 ring-red-200 transition hover:bg-red-100 active:scale-95"
                >
                  <Play className="h-3 w-3 fill-red-600 text-red-600" />
                  <span>Open YouTube</span>
                  <ExternalLink className="h-3 w-3 opacity-70" />
                </a>
              </div>
            </div>
          ) : (
            <a
              href={youtubeSearchUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center justify-center gap-1.5 rounded-xl border border-red-200 bg-red-50/70 px-3 py-2 text-xs font-semibold text-red-800 transition hover:bg-red-100"
            >
              <Play className="h-3.5 w-3.5 fill-red-600 text-red-600" />
              <span>Watch Demo on YouTube</span>
              <ExternalLink className="h-3 w-3 opacity-60" />
            </a>
          )}
        </div>
      )}

      <ImageLightbox
        isOpen={lightboxOpen}
        src={chapter.imageUrl}
        alt={chapter.title}
        caption={chapter.imageCaption}
        onClose={() => setLightboxOpen(false)}
      />
    </section>
  );
}
