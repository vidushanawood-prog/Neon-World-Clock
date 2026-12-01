import React, { useEffect, useState } from 'react';
import {
  AlertCircle,
  ExternalLink,
  Film,
  Play,
  RefreshCw,
  Video,
  X,
} from 'lucide-react';

export interface EmbedPlayerMedia {
  id: string;
  title: string;
  subtitle?: string;
  year?: string;
  category?: string;
  sourceLabel: string;
  description?: string;
  thumbnailUrl?: string;
  /** Embeddable iframe URL (Internet Archive embed or YouTube embed) */
  embedUrl?: string;
  /** Optional direct HTML5 video URL (MP4 / M4V preview or full stream) */
  directVideoUrl?: string;
  /** Always-present fallback URL to open in a new tab if iframe embedding is restricted */
  externalUrl: string;
  /** Optional secondary YouTube embed URL (e.g., trailer or alternate feed) */
  alternateEmbedUrl?: string;
  alternateLabel?: string;
}

interface EmbedPlayerModalProps {
  media: EmbedPlayerMedia | null;
  onClose: () => void;
}

/**
 * Responsive dark neon in-app video player modal supporting Internet Archive embeds,
 * YouTube embeds, and native HTML5 video with an always-visible "Open in New Tab" fallback.
 */
export const EmbedPlayerModal: React.FC<EmbedPlayerModalProps> = ({ media, onClose }) => {
  const [playerMode, setPlayerMode] = useState<'primary' | 'direct' | 'alternate'>('primary');
  const [reloadNonce, setReloadNonce] = useState<number>(0);
  const [videoError, setVideoError] = useState<boolean>(false);

  useEffect(() => {
    if (!media) return;
    setVideoError(false);
    setReloadNonce(0);
    if (media.embedUrl) {
      setPlayerMode('primary');
    } else if (media.directVideoUrl) {
      setPlayerMode('direct');
    } else if (media.alternateEmbedUrl) {
      setPlayerMode('alternate');
    } else {
      setPlayerMode('primary');
    }
  }, [media]);

  useEffect(() => {
    if (!media) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [media, onClose]);

  if (!media) return null;

  const activeIframeUrl =
    playerMode === 'alternate' && media.alternateEmbedUrl
      ? media.alternateEmbedUrl
      : media.embedUrl;

  const showDirectVideo =
    playerMode === 'direct' && Boolean(media.directVideoUrl) && !videoError;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6"
      role="dialog"
      aria-modal="true"
      aria-labelledby="embed-player-modal-title"
    >
      {/* Dimmed Backdrop */}
      <div
        className="fixed inset-0 bg-[#03060f]/88 backdrop-blur-md"
        onClick={onClose}
        aria-hidden="true"
      />

      {/* Modal Container */}
      <div className="relative z-10 flex max-h-[94dvh] w-full max-w-5xl flex-col overflow-hidden rounded-3xl border border-cyan-400/30 bg-[#070d1d] shadow-[0_28px_90px_-20px_rgba(34,211,238,0.4)]">
        {/* Top Modal Bar */}
        <div className="flex items-center justify-between gap-3 border-b border-white/[0.08] bg-[#050915]/95 px-4 py-3.5 sm:px-6">
          <div className="min-w-0">
            <h2
              id="embed-player-modal-title"
              className="truncate text-base font-bold tracking-tight text-white sm:text-lg"
            >
              {media.title}
            </h2>
            <div className="mt-0.5 flex flex-wrap items-center gap-2 text-xs text-slate-400 tabular-nums">
              <span className="font-semibold text-cyan-300">{media.sourceLabel}</span>
              {media.year && (
                <>
                  <span aria-hidden="true">·</span>
                  <span>{media.year}</span>
                </>
              )}
              {media.category && (
                <>
                  <span aria-hidden="true">·</span>
                  <span>{media.category}</span>
                </>
              )}
              {media.subtitle && (
                <>
                  <span aria-hidden="true">·</span>
                  <span className="truncate">{media.subtitle}</span>
                </>
              )}
            </div>
          </div>

          <div className="flex shrink-0 items-center gap-2">
            <a
              href={media.externalUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex h-9 items-center gap-1.5 rounded-xl border border-cyan-400/40 bg-cyan-500/15 px-3.5 text-xs font-bold text-cyan-200 transition-colors hover:border-cyan-300/70 hover:bg-cyan-500/25 hover:text-white whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400"
            >
              <span>Open in New Tab</span>
              <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
            </a>

            <button
              type="button"
              onClick={onClose}
              aria-label="Close video player"
              className="flex h-9 w-9 items-center justify-center rounded-xl border border-white/12 bg-white/[0.05] text-slate-300 transition-colors hover:border-fuchsia-400/50 hover:bg-white/10 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400"
            >
              <X className="h-4.5 w-4.5" aria-hidden="true" />
            </button>
          </div>
        </div>

        {/* Responsive 16:9 Video Stage */}
        <div className="relative aspect-video w-full shrink-0 bg-black">
          {showDirectVideo && media.directVideoUrl ? (
            <video
              key={`vid-${media.id}-${reloadNonce}`}
              src={media.directVideoUrl}
              poster={media.thumbnailUrl}
              controls
              autoPlay
              playsInline
              onError={() => setVideoError(true)}
              className="h-full w-full bg-black object-contain"
            />
          ) : activeIframeUrl ? (
            <iframe
              key={`iframe-${media.id}-${playerMode}-${reloadNonce}`}
              src={activeIframeUrl}
              title={media.title}
              allow="autoplay; fullscreen; encrypted-media; picture-in-picture"
              allowFullScreen
              referrerPolicy="strict-origin-when-cross-origin"
              className="h-full w-full border-0 bg-black"
            />
          ) : (
            <div className="flex h-full w-full flex-col items-center justify-center bg-gradient-to-br from-[#0b1530] to-[#040711] p-6 text-center">
              <AlertCircle className="h-9 w-9 text-amber-300" aria-hidden="true" />
              <p className="mt-3 text-sm font-bold text-white">
                Direct embed unavailable for this source
              </p>
              <p className="mt-1 max-w-md text-xs text-slate-400">
                Launch the official stream directly in a new browser tab for full playback.
              </p>
              <a
                href={media.externalUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-4 inline-flex h-10 items-center gap-2 rounded-xl bg-cyan-400 px-5 text-xs font-bold text-slate-950 hover:bg-cyan-300"
              >
                <Play className="h-3.5 w-3.5 fill-current" aria-hidden="true" />
                <span>Open in New Tab</span>
                <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
              </a>
            </div>
          )}
        </div>

        {/* Player Controls & Synopsis Footer */}
        <div className="flex flex-col gap-3 overflow-y-auto border-t border-white/[0.08] bg-[#060b19] px-4 py-4 sm:px-6">
          <div className="flex flex-wrap items-center justify-between gap-2.5">
            {/* Switch between Embed / Direct Video / Alternate Stream when available */}
            <div className="flex flex-wrap items-center gap-2">
              {media.embedUrl && (
                <button
                  type="button"
                  onClick={() => setPlayerMode('primary')}
                  className={`inline-flex h-8 items-center gap-1.5 rounded-lg border px-3 text-xs font-semibold transition-colors whitespace-nowrap ${
                    playerMode === 'primary'
                      ? 'border-cyan-400 bg-cyan-500/20 text-white'
                      : 'border-white/12 bg-white/[0.04] text-slate-300 hover:text-white'
                  }`}
                >
                  <Film className="h-3.5 w-3.5 text-cyan-300" aria-hidden="true" />
                  <span>Embed Player</span>
                </button>
              )}

              {media.directVideoUrl && !videoError && (
                <button
                  type="button"
                  onClick={() => setPlayerMode('direct')}
                  className={`inline-flex h-8 items-center gap-1.5 rounded-lg border px-3 text-xs font-semibold transition-colors whitespace-nowrap ${
                    playerMode === 'direct'
                      ? 'border-emerald-400 bg-emerald-500/20 text-white'
                      : 'border-white/12 bg-white/[0.04] text-slate-300 hover:text-white'
                  }`}
                >
                  <Video className="h-3.5 w-3.5 text-emerald-300" aria-hidden="true" />
                  <span>Direct HTML5 Video</span>
                </button>
              )}

              {media.alternateEmbedUrl && (
                <button
                  type="button"
                  onClick={() => setPlayerMode('alternate')}
                  className={`inline-flex h-8 items-center gap-1.5 rounded-lg border px-3 text-xs font-semibold transition-colors whitespace-nowrap ${
                    playerMode === 'alternate'
                      ? 'border-fuchsia-400 bg-fuchsia-500/20 text-white'
                      : 'border-white/12 bg-white/[0.04] text-slate-300 hover:text-white'
                  }`}
                >
                  <Play className="h-3.5 w-3.5 text-fuchsia-300" aria-hidden="true" />
                  <span>{media.alternateLabel || 'YouTube Stream'}</span>
                </button>
              )}

              <button
                type="button"
                onClick={() => {
                  setVideoError(false);
                  setReloadNonce((n) => n + 1);
                }}
                className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-white/12 bg-white/[0.04] px-3 text-xs font-semibold text-slate-300 transition-colors hover:border-cyan-400/45 hover:text-white whitespace-nowrap"
              >
                <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Reload</span>
              </button>
            </div>

            <p className="text-[11px] text-slate-400">
              Video blocked in iframe? Use{' '}
              <a
                href={media.externalUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="font-semibold text-cyan-300 underline decoration-cyan-400/40 underline-offset-2 hover:text-white"
              >
                Open in New Tab
              </a>
            </p>
          </div>

          {media.description && (
            <p className="line-clamp-3 text-xs leading-relaxed text-slate-300 sm:text-sm">
              {media.description}
            </p>
          )}
        </div>
      </div>
    </div>
  );
};
