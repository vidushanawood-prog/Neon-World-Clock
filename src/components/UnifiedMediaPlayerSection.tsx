import React, { useEffect, useMemo, useState } from 'react';
import {
  AlertCircle,
  ExternalLink,
  Film,
  Loader2,
  Play,
  RefreshCw,
  Server,
  Tv,
  Video,
} from 'lucide-react';
import {
  NativeMoviePlayer,
  type DirectMovieSource,
  type MovieCaptionTrack,
} from './NativeMoviePlayer';
import { resolveArchiveMoviePlayback } from '../services/archiveMovies';

export interface UnifiedPlayableMedia {
  id: string;
  title: string;
  year?: string;
  category?: string;
  sourceLabel: string;
  subtitle?: string;
  description?: string;
  posterUrl?: string | null;
  archiveId?: string;
  /** Optional IMDB ID (e.g. tt0063350) for multi-server movie mirrors */
  imdbId?: string | null;
  /** Optional TMDB numeric movie ID for multi-server movie mirrors */
  tmdbId?: number | null;
  /** Embeddable Archive or YouTube iframe URL */
  embedUrl?: string;
  /** Optional direct HTML5 video URL (MP4 / M4V preview or stream) */
  directVideoUrl?: string;
  /** Optional alternate embed URL (e.g. YouTube embed mirror or trailer) */
  youtubeEmbedUrl?: string;
  /** Always-present external fallback URL for "Open in New Tab" */
  externalUrl: string;
}

interface UnifiedMediaPlayerSectionProps {
  media: UnifiedPlayableMedia;
  autoPlay?: boolean;
}

type MirrorServerId = 'vidsrc-xyz' | 'vidsrc-to' | 'vidsrc-me' | '2embed';
type ActivePlayerTab =
  | 'native'
  | 'archive-embed'
  | 'youtube-embed'
  | 'direct-html5'
  | MirrorServerId;

interface EmbedMirrorOption {
  id: MirrorServerId;
  label: string;
  url: string;
}

function buildMultiServerMirrors(
  imdbId?: string | null,
  tmdbId?: number | null
): EmbedMirrorOption[] {
  const cleanImdb = imdbId && /^tt\d{5,10}$/i.test(imdbId.trim()) ? imdbId.trim() : null;
  const cleanTmdb = typeof tmdbId === 'number' && tmdbId > 0 ? String(tmdbId) : null;
  if (!cleanImdb && !cleanTmdb) return [];

  const primaryId = cleanImdb || cleanTmdb!;
  const queryParam = cleanImdb
    ? `imdb=${encodeURIComponent(cleanImdb)}`
    : `tmdb=${encodeURIComponent(cleanTmdb!)}`;

  return [
    {
      id: 'vidsrc-xyz',
      label: 'Server 1 · VidSrc.xyz',
      url: `https://vidsrc.xyz/embed/movie?${queryParam}`,
    },
    {
      id: 'vidsrc-to',
      label: 'Server 2 · VidSrc.to',
      url: `https://vidsrc.to/embed/movie/${encodeURIComponent(primaryId)}`,
    },
    {
      id: 'vidsrc-me',
      label: 'Server 3 · VidSrc.me',
      url: `https://vidsrc.me/embed/movie?${queryParam}`,
    },
    {
      id: '2embed',
      label: 'Server 4 · 2Embed',
      url: `https://www.2embed.cc/embed/${encodeURIComponent(primaryId)}`,
    },
  ];
}

/**
 * Unified, responsive full-width in-app streaming player shared across Movies & Cartoons.
 * Supports direct ad-free MP4/HLS playback, Internet Archive & YouTube embeds,
 * multi-server movie mirrors (vidsrc.xyz, vidsrc.to, vidsrc.me, 2embed),
 * Reload button, slow-load detection, and an always-visible "Open in New Tab" fallback.
 */
export const UnifiedMediaPlayerSection: React.FC<UnifiedMediaPlayerSectionProps> = ({
  media,
  autoPlay = false,
}) => {
  const [resolvedSources, setResolvedSources] = useState<DirectMovieSource[]>([]);
  const [resolvedCaptions, setResolvedCaptions] = useState<MovieCaptionTrack[]>([]);
  const [isResolvingDirect, setIsResolvingDirect] = useState<boolean>(false);
  const [activeTab, setActiveTab] = useState<ActivePlayerTab>('archive-embed');
  const [reloadNonce, setReloadNonce] = useState<number>(0);
  const [iframeLoaded, setIframeLoaded] = useState<boolean>(false);
  const [showSlowNotice, setShowSlowNotice] = useState<boolean>(false);
  const [directVideoError, setDirectVideoError] = useState<boolean>(false);

  // Popup & Redirect Shield for external third-party embed iframes (blocks new popup windows
  // and top-frame redirects via standard iframe sandboxing without modifying internal iframe content
  // or blocking any video CDN / streaming requests). Can be toggled off if a mirror requires it.
  const [popupShieldEnabled, setPopupShieldEnabled] = useState<boolean>(true);
  const [isStageFullscreen, setIsStageFullscreen] = useState<boolean>(false);
  const iframeStageRef = React.useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const onFsChange = () => {
      setIsStageFullscreen(Boolean(document.fullscreenElement));
    };
    document.addEventListener('fullscreenchange', onFsChange);
    return () => document.removeEventListener('fullscreenchange', onFsChange);
  }, []);

  const handleToggleStageFullscreen = async () => {
    const target = iframeStageRef.current;
    if (!target) return;
    try {
      if (!document.fullscreenElement) {
        await target.requestFullscreen();
      } else {
        await document.exitFullscreen();
      }
    } catch {
      // Ignore if browser blocks fullscreen
    }
  };

  const isPrimaryYoutube = Boolean(
    media.embedUrl && /youtube\.com\/embed|youtu\.be/i.test(media.embedUrl)
  );

  const archiveEmbedUrl = useMemo(() => {
    if (media.archiveId) {
      return `https://archive.org/embed/${encodeURIComponent(media.archiveId)}?autoplay=1`;
    }
    if (media.embedUrl && !isPrimaryYoutube) {
      return media.embedUrl;
    }
    return undefined;
  }, [media.archiveId, media.embedUrl, isPrimaryYoutube]);

  const youtubeEmbedUrl = useMemo(() => {
    if (media.youtubeEmbedUrl) return media.youtubeEmbedUrl;
    if (isPrimaryYoutube) return media.embedUrl;
    return undefined;
  }, [media.youtubeEmbedUrl, media.embedUrl, isPrimaryYoutube]);

  const serverMirrors = useMemo(
    () => buildMultiServerMirrors(media.imdbId, media.tmdbId),
    [media.imdbId, media.tmdbId]
  );

  // Resolve direct ad-free MP4/HLS streams whenever an Internet Archive ID is present
  useEffect(() => {
    let cancelled = false;
    const controller = new AbortController();

    setResolvedSources([]);
    setResolvedCaptions([]);
    setDirectVideoError(false);
    setReloadNonce(0);
    setIframeLoaded(false);
    setShowSlowNotice(false);

    // Choose immediate best initial tab so playback starts with zero dead screen
    if (media.directVideoUrl && !media.archiveId && !youtubeEmbedUrl && serverMirrors.length === 0) {
      setActiveTab('direct-html5');
    } else if (archiveEmbedUrl) {
      setActiveTab('archive-embed');
    } else if (serverMirrors.length > 0) {
      setActiveTab(serverMirrors[0].id);
    } else if (youtubeEmbedUrl) {
      setActiveTab('youtube-embed');
    } else if (media.directVideoUrl) {
      setActiveTab('direct-html5');
    }

    if (!media.archiveId) {
      setIsResolvingDirect(false);
      return () => controller.abort();
    }

    setIsResolvingDirect(true);
    resolveArchiveMoviePlayback(media.archiveId, controller.signal)
      .then((resolved) => {
        if (cancelled) return;
        if (resolved && resolved.sources.length > 0) {
          setResolvedSources(resolved.sources);
          setResolvedCaptions(resolved.captions || []);
          // Switch straight to our ad-free NativeMoviePlayer (same player as Movies!)
          setActiveTab('native');
        }
      })
      .catch(() => {
        // Keep Archive Embed seamlessly active as fallback
      })
      .finally(() => {
        if (!cancelled) setIsResolvingDirect(false);
      });

    return () => {
      cancelled = true;
      controller.abort();
    };
  }, [
    media.id,
    media.archiveId,
    media.directVideoUrl,
    archiveEmbedUrl,
    youtubeEmbedUrl,
    serverMirrors,
  ]);

  const activeMirror = useMemo(
    () => serverMirrors.find((m) => m.id === activeTab) || null,
    [serverMirrors, activeTab]
  );

  const isIframeTab =
    activeTab === 'archive-embed' || activeTab === 'youtube-embed' || Boolean(activeMirror);

  // Show helpful "Open in New Tab" hint if an iframe embed takes > 6 seconds to load
  useEffect(() => {
    if (!isIframeTab) {
      setShowSlowNotice(false);
      return;
    }
    setIframeLoaded(false);
    setShowSlowNotice(false);
    const timer = window.setTimeout(() => {
      setShowSlowNotice(true);
    }, 6000);
    return () => window.clearTimeout(timer);
  }, [activeTab, isIframeTab, media.id, reloadNonce]);

  const activeIframeSrc = activeMirror
    ? activeMirror.url
    : activeTab === 'youtube-embed'
      ? youtubeEmbedUrl
      : archiveEmbedUrl;

  const openInNewTabUrl = activeMirror?.url || media.externalUrl;

  const [isPointerInStage, setIsPointerInStage] = useState<boolean>(false);

  // Non-intrusive Popup & Redirect Shield: guards against unexpected top-frame redirects
  // triggered while interacting with third-party embed mirrors without adding an iframe
  // `sandbox` attribute (which causes VidSrc/2Embed to block playback with "Sandbox not allowed").
  useEffect(() => {
    if (!popupShieldEnabled || !activeMirror || !isPointerInStage) return;
    const handleBeforeUnload = (e: BeforeUnloadEvent) => {
      e.preventDefault();
      e.returnValue = '';
      return '';
    };
    window.addEventListener('beforeunload', handleBeforeUnload);
    return () => window.removeEventListener('beforeunload', handleBeforeUnload);
  }, [popupShieldEnabled, activeMirror, isPointerInStage]);

  return (
    <div className="space-y-3.5">
      {/* Unified Source / Multi-Server Mirror Switcher + Popup Shield + Reload + Open in New Tab Bar */}
      <div className="flex flex-wrap items-center justify-between gap-2.5 rounded-2xl border border-white/[0.09] bg-[#071022]/90 px-4 py-3">
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-xs font-semibold text-slate-400">Stream Source:</span>

          {resolvedSources.length > 0 && (
            <button
              type="button"
              onClick={() => setActiveTab('native')}
              className={`inline-flex h-8 items-center gap-1.5 rounded-lg border px-3 text-xs font-semibold transition-colors whitespace-nowrap ${
                activeTab === 'native'
                  ? 'border-emerald-400 bg-emerald-500/20 text-white'
                  : 'border-white/12 bg-white/[0.04] text-slate-300 hover:border-emerald-400/45 hover:text-white'
              }`}
            >
              <Play className="h-3.5 w-3.5 text-emerald-300" aria-hidden="true" />
              <span>Primary Native HD</span>
            </button>
          )}

          {isResolvingDirect && resolvedSources.length === 0 && (
            <span className="inline-flex h-8 items-center gap-1.5 px-2 text-xs text-sky-300 whitespace-nowrap">
              <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
              <span>Checking Direct HD…</span>
            </span>
          )}

          {media.directVideoUrl && !directVideoError && (
            <button
              type="button"
              onClick={() => setActiveTab('direct-html5')}
              className={`inline-flex h-8 items-center gap-1.5 rounded-lg border px-3 text-xs font-semibold transition-colors whitespace-nowrap ${
                activeTab === 'direct-html5'
                  ? 'border-emerald-400 bg-emerald-500/20 text-white'
                  : 'border-white/12 bg-white/[0.04] text-slate-300 hover:border-emerald-400/45 hover:text-white'
              }`}
            >
              <Video className="h-3.5 w-3.5 text-emerald-300" aria-hidden="true" />
              <span>Direct Video</span>
            </button>
          )}

          {archiveEmbedUrl && (
            <button
              type="button"
              onClick={() => setActiveTab('archive-embed')}
              className={`inline-flex h-8 items-center gap-1.5 rounded-lg border px-3 text-xs font-semibold transition-colors whitespace-nowrap ${
                activeTab === 'archive-embed'
                  ? 'border-sky-400 bg-sky-500/20 text-white'
                  : 'border-white/12 bg-white/[0.04] text-slate-300 hover:border-sky-400/45 hover:text-white'
              }`}
            >
              <Film className="h-3.5 w-3.5 text-sky-300" aria-hidden="true" />
              <span>Archive Embed</span>
            </button>
          )}

          {serverMirrors.map((mirror) => (
            <button
              key={mirror.id}
              type="button"
              onClick={() => setActiveTab(mirror.id)}
              className={`inline-flex h-8 items-center gap-1.5 rounded-lg border px-3 text-xs font-semibold transition-colors whitespace-nowrap ${
                activeTab === mirror.id
                  ? 'border-cyan-400 bg-cyan-500/20 text-white'
                  : 'border-white/12 bg-white/[0.04] text-slate-300 hover:border-cyan-400/45 hover:text-white'
              }`}
            >
              <Server className="h-3.5 w-3.5 text-cyan-300" aria-hidden="true" />
              <span>{mirror.label}</span>
            </button>
          ))}

          {youtubeEmbedUrl && (
            <button
              type="button"
              onClick={() => setActiveTab('youtube-embed')}
              className={`inline-flex h-8 items-center gap-1.5 rounded-lg border px-3 text-xs font-semibold transition-colors whitespace-nowrap ${
                activeTab === 'youtube-embed'
                  ? 'border-fuchsia-400 bg-fuchsia-500/20 text-white'
                  : 'border-white/12 bg-white/[0.04] text-slate-300 hover:border-fuchsia-400/45 hover:text-white'
              }`}
            >
              <Tv className="h-3.5 w-3.5 text-fuchsia-300" aria-hidden="true" />
              <span>YouTube Embed</span>
            </button>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {Boolean(activeMirror) && (
            <button
              type="button"
              onClick={() => setPopupShieldEnabled((prev) => !prev)}
              title="Guards against unexpected page redirects while watching third-party embed mirrors without restricting iframe video playback."
              className={`inline-flex h-8 items-center gap-1.5 rounded-lg border px-3 text-xs font-semibold transition-colors whitespace-nowrap ${
                popupShieldEnabled
                  ? 'border-emerald-400/50 bg-emerald-500/15 text-emerald-200 hover:bg-emerald-500/25'
                  : 'border-amber-400/50 bg-amber-500/15 text-amber-200 hover:bg-amber-500/25'
              }`}
            >
              <span>Popup Shield: {popupShieldEnabled ? 'On' : 'Off'}</span>
            </button>
          )}

          {isIframeTab && (
            <button
              type="button"
              onClick={() => void handleToggleStageFullscreen()}
              className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-white/12 bg-white/[0.05] px-3 text-xs font-semibold text-slate-200 transition-colors hover:border-sky-400/50 hover:text-white whitespace-nowrap"
            >
              <span>{isStageFullscreen ? 'Exit Fullscreen' : 'Fullscreen'}</span>
            </button>
          )}

          <button
            type="button"
            onClick={() => {
              setDirectVideoError(false);
              setReloadNonce((n) => n + 1);
            }}
            className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-white/12 bg-white/[0.05] px-3 text-xs font-semibold text-slate-200 transition-colors hover:border-sky-400/50 hover:text-white whitespace-nowrap"
          >
            <RefreshCw className="h-3.5 w-3.5 text-sky-300" aria-hidden="true" />
            <span>Reload</span>
          </button>

          <a
            href={openInNewTabUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-cyan-400/40 bg-cyan-500/15 px-3.5 text-xs font-bold text-cyan-200 transition-colors hover:border-cyan-300/70 hover:bg-cyan-500/25 hover:text-white whitespace-nowrap"
          >
            <span>Open in New Tab</span>
            <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
          </a>
        </div>
      </div>

      {/* Main Responsive Player Theater */}
      {activeTab === 'native' && resolvedSources.length > 0 ? (
        <NativeMoviePlayer
          key={`native-${media.id}-${reloadNonce}`}
          title={media.title}
          posterUrl={media.posterUrl || null}
          sources={resolvedSources}
          captions={resolvedCaptions}
          autoPlay={autoPlay}
        />
      ) : activeTab === 'direct-html5' && media.directVideoUrl && !directVideoError ? (
        <div className="mx-auto max-w-5xl overflow-hidden rounded-3xl border border-sky-400/30 bg-black shadow-[0_24px_64px_-22px_rgba(14,165,233,0.4)]">
          <div className="aspect-video w-full bg-black">
            <video
              key={`html5-${media.id}-${reloadNonce}`}
              src={media.directVideoUrl}
              poster={media.posterUrl || undefined}
              controls
              autoPlay={autoPlay}
              playsInline
              onError={() => {
                setDirectVideoError(true);
                if (archiveEmbedUrl) setActiveTab('archive-embed');
                else if (serverMirrors.length > 0) setActiveTab(serverMirrors[0].id);
                else if (youtubeEmbedUrl) setActiveTab('youtube-embed');
              }}
              className="h-full w-full bg-black object-contain"
            />
          </div>
        </div>
      ) : activeIframeSrc ? (
        <div className="space-y-2.5">
          <div
            ref={iframeStageRef}
            onMouseEnter={() => setIsPointerInStage(true)}
            onMouseLeave={() => setIsPointerInStage(false)}
            className="mx-auto max-w-5xl overflow-hidden rounded-3xl border border-sky-400/35 bg-black shadow-[0_24px_64px_-22px_rgba(14,165,233,0.4)]"
          >
            <div className="relative aspect-video w-full bg-black">
              <iframe
                key={`iframe-${media.id}-${activeTab}-${reloadNonce}`}
                src={activeIframeSrc}
                title={media.title}
                onLoad={() => {
                  setIframeLoaded(true);
                  setShowSlowNotice(false);
                }}
                allow="autoplay; fullscreen; encrypted-media; picture-in-picture"
                allowFullScreen
                referrerPolicy="strict-origin-when-cross-origin"
                className="h-full w-full border-0 bg-black"
              />
            </div>
          </div>

          {showSlowNotice && !iframeLoaded && (
            <div className="mx-auto flex max-w-5xl flex-wrap items-center justify-between gap-2 rounded-2xl border border-amber-400/30 bg-amber-500/10 px-4 py-2.5 text-xs text-amber-100">
              <span className="inline-flex items-center gap-2">
                <AlertCircle className="h-4 w-4 shrink-0 text-amber-300" aria-hidden="true" />
                <span>
                  Taking longer than expected or blocked by external host? Try switching mirror
                  server above, toggling Popup Shield to Compatibility, or opening directly in a new
                  tab.
                </span>
              </span>
              <a
                href={openInNewTabUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 font-bold text-cyan-300 hover:text-white whitespace-nowrap"
              >
                <span>Open in New Tab</span>
                <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
              </a>
            </div>
          )}
        </div>
      ) : (
        <div className="mx-auto flex max-w-5xl flex-col items-center justify-center rounded-3xl border border-white/[0.09] bg-[#071022]/90 px-6 py-14 text-center">
          <AlertCircle className="h-9 w-9 text-amber-300" aria-hidden="true" />
          <p className="mt-3 text-sm font-bold text-white">
            Direct embed restricted by external provider
          </p>
          <p className="mt-1 max-w-md text-xs text-slate-400">
            Launch this video directly in a new tab for uninterrupted playback.
          </p>
          <a
            href={openInNewTabUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-4 inline-flex h-10 items-center gap-2 rounded-xl bg-sky-500 px-5 text-xs font-bold text-slate-950 hover:bg-sky-400"
          >
            <Play className="h-3.5 w-3.5 fill-current" aria-hidden="true" />
            <span>Open in New Tab</span>
            <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
          </a>
        </div>
      )}
    </div>
  );
};
