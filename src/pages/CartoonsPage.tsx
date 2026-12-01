import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  ExternalLink,
  Film,
  Lock,
  Play,
  RefreshCw,
  Search,
  Tv,
  X,
} from 'lucide-react';
import {
  CARTOON_CATEGORY_TABS,
  cartoonToPlayerMedia,
  CURATED_CLASSIC_CARTOONS,
  fetchCartoonsCatalogPage,
  YOUTUBE_CARTOON_FEEDS,
  type CartoonCategoryId,
  type CartoonItem,
} from '../services/cartoonsCatalog';
import {
  EmbedPlayerModal,
  type EmbedPlayerMedia,
} from '../components/EmbedPlayerModal';
import { FREE_LIMITS } from '../services/subscription';

interface CartoonsPageProps {
  isProUser?: boolean;
  onRequireUpgrade?: (reason: string) => void;
}

interface CartoonCardProps {
  item: CartoonItem;
  isLocked: boolean;
  onPlay: (item: CartoonItem, isLocked: boolean) => void;
}

const CartoonCard: React.FC<CartoonCardProps> = React.memo(({ item, isLocked, onPlay }) => {
  const [imgFailed, setImgFailed] = useState(false);

  return (
    <article className="group flex flex-col [content-visibility:auto] [contain-intrinsic-size:290px]">
      <div className="relative aspect-[16/10] w-full overflow-hidden rounded-2xl border border-white/[0.09] bg-[#081024] shadow-md transition-transform duration-200 ease-out will-change-transform group-hover:scale-[1.02] group-hover:border-cyan-400/50">
        <button
          type="button"
          onClick={() => onPlay(item, isLocked)}
          aria-label={`Play ${item.title}`}
          className="block h-full w-full text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400"
        >
          {item.thumbnailUrl && !imgFailed ? (
            <img
              src={item.thumbnailUrl}
              alt={item.title}
              loading="lazy"
              decoding="async"
              referrerPolicy="no-referrer"
              onError={() => setImgFailed(true)}
              className="h-full w-full object-cover"
            />
          ) : (
            <div className="flex h-full w-full flex-col items-center justify-center bg-gradient-to-br from-[#130d2e] via-[#081229] to-[#050814] p-4 text-center">
              <Film className="h-8 w-8 text-cyan-400/70" aria-hidden="true" />
              <p className="mt-2 line-clamp-2 text-xs font-semibold text-slate-200">
                {item.title}
              </p>
            </div>
          )}

          {/* Subtle Pro Lock Indicator */}
          {isLocked && (
            <span className="pointer-events-none absolute top-2.5 left-2.5 z-10 inline-flex items-center gap-1 rounded-lg border border-fuchsia-400/55 bg-slate-950/90 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-fuchsia-200 shadow-[0_0_16px_rgba(232,121,249,0.4)]">
              <Lock className="h-2.5 w-2.5 text-cyan-300" aria-hidden="true" />
              Pro
            </span>
          )}

          {/* Hover Play Overlay */}
          <div className="pointer-events-none absolute inset-0 flex items-center justify-center bg-gradient-to-t from-[#040712]/90 via-[#040712]/25 to-transparent opacity-0 transition-opacity duration-200 group-hover:opacity-100">
            <span className="flex h-11 w-11 items-center justify-center rounded-full bg-gradient-to-r from-cyan-400 to-fuchsia-400 text-slate-950 shadow-[0_0_24px_rgba(34,211,238,0.75)]">
              {isLocked ? (
                <Lock className="h-4.5 w-4.5" aria-hidden="true" />
              ) : (
                <Play className="ml-0.5 h-5 w-5 fill-current" aria-hidden="true" />
              )}
            </span>
          </div>
        </button>

        {/* Direct External Tab Escape Hatch */}
        {!isLocked && (
          <a
            href={item.externalUrl}
            target="_blank"
            rel="noopener noreferrer"
            onClick={(e) => e.stopPropagation()}
            aria-label={`Open ${item.title} in new tab`}
            title="Open in New Tab"
            className="absolute top-2.5 right-2.5 z-10 flex h-8 w-8 items-center justify-center rounded-xl border border-white/18 bg-[#050a18]/85 text-slate-200 transition-colors hover:border-cyan-400/60 hover:bg-cyan-400 hover:text-slate-950"
          >
            <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
          </a>
        )}
      </div>

      {/* Unboxed Crisp Metadata (Zero-Pill Discipline) */}
      <button
        type="button"
        onClick={() => onPlay(item, isLocked)}
        className="mt-2.5 rounded-md text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400"
      >
        <h3 className="line-clamp-1 text-sm font-bold text-white transition-colors group-hover:text-cyan-300">
          {item.title}
        </h3>
        <div className="mt-1 flex flex-wrap items-center gap-x-1.5 gap-y-0.5 text-[11px] text-slate-400 tabular-nums">
          <span
            className={
              item.source === 'YouTube Embed'
                ? 'font-semibold text-fuchsia-300'
                : 'font-semibold text-cyan-300'
            }
          >
            {item.source}
          </span>
          <span aria-hidden="true">·</span>
          <span>{item.year}</span>
          {item.durationLabel && (
            <>
              <span aria-hidden="true">·</span>
              <span>{item.durationLabel}</span>
            </>
          )}
        </div>
      </button>
    </article>
  );
});
CartoonCard.displayName = 'CartoonCard';

export const CartoonsPage: React.FC<CartoonsPageProps> = React.memo(
  ({ isProUser = false, onRequireUpgrade }) => {
    const [activeCategory, setActiveCategory] = useState<CartoonCategoryId>('all');
    const [searchInput, setSearchInput] = useState<string>('');
    const [debouncedQuery, setDebouncedQuery] = useState<string>('');

    // Instant frame-1 seed items so there is zero empty flash before archive.org returns
    const initialSeed = useMemo(
      () => [...CURATED_CLASSIC_CARTOONS, ...YOUTUBE_CARTOON_FEEDS.slice(0, 6)],
      []
    );

    const [items, setItems] = useState<CartoonItem[]>(initialSeed);
    const [page, setPage] = useState<number>(1);
    const [totalPages, setTotalPages] = useState<number>(2000);
    const [totalFound, setTotalFound] = useState<number>(50000);
    const [isLoading, setIsLoading] = useState<boolean>(true);
    const [isLoadingMore, setIsLoadingMore] = useState<boolean>(false);
    const [errorMessage, setErrorMessage] = useState<string | null>(null);
    const [activePlayerMedia, setActivePlayerMedia] = useState<EmbedPlayerMedia | null>(null);

    const loadMoreSentinelRef = useRef<HTMLDivElement | null>(null);

    // 300ms Debounced Instant Search
    useEffect(() => {
      const id = window.setTimeout(() => {
        setDebouncedQuery(searchInput.trim());
      }, 300);
      return () => window.clearTimeout(id);
    }, [searchInput]);

    const activeTabMeta = useMemo(
      () =>
        CARTOON_CATEGORY_TABS.find((t) => t.id === activeCategory) || CARTOON_CATEGORY_TABS[0],
      [activeCategory]
    );

    // Fetch current category + search query dynamically from Internet Archive & YouTube feeds
    const loadPage = useCallback(
      async (targetPage: number, mode: 'replace' | 'append', signal?: AbortSignal) => {
        if (mode === 'replace') {
          setIsLoading(true);
        } else {
          setIsLoadingMore(true);
        }
        setErrorMessage(null);

        try {
          const result = await fetchCartoonsCatalogPage({
            category: activeCategory,
            query: debouncedQuery,
            page: targetPage,
            rows: 24,
            signal,
          });
          if (signal?.aborted) return;

          setPage(result.page);
          setTotalPages(result.totalPages);
          setTotalFound(
            activeCategory === 'all' && !debouncedQuery
              ? Math.max(50000, result.totalFound)
              : result.totalFound
          );

          if (mode === 'append') {
            setItems((prev) => {
              const seen = new Set(prev.map((c) => c.id));
              const fresh = result.items.filter((c) => !seen.has(c.id));
              return [...prev, ...fresh];
            });
          } else {
            setItems(result.items);
          }
        } catch (err) {
          if (signal?.aborted) return;
          setErrorMessage(
            err instanceof Error
              ? err.message
              : 'Network temporarily unreachable — showing offline classic cartoons vault.'
          );
          if (mode === 'replace' && items.length === 0) {
            setItems(initialSeed);
          }
        } finally {
          if (!signal?.aborted) {
            setIsLoading(false);
            setIsLoadingMore(false);
          }
        }
      },
      [activeCategory, debouncedQuery, initialSeed, items.length]
    );

    useEffect(() => {
      const controller = new AbortController();
      void loadPage(1, 'replace', controller.signal);
      return () => controller.abort();
      // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [activeCategory, debouncedQuery]);

    const handleLoadMore = useCallback(() => {
      if (isLoading || isLoadingMore || page >= totalPages) return;
      void loadPage(page + 1, 'append');
    }, [isLoading, isLoadingMore, loadPage, page, totalPages]);

    // Smooth infinite-scroll observer for effortless browsing across thousands of cartoons
    useEffect(() => {
      const el = loadMoreSentinelRef.current;
      if (!el || typeof IntersectionObserver === 'undefined') return;
      const observer = new IntersectionObserver(
        (entries) => {
          if (entries[0]?.isIntersecting && !isLoading && !isLoadingMore && page < totalPages && items.length < 168) {
            void loadPage(page + 1, 'append');
          }
        },
        { rootMargin: '260px' }
      );
      observer.observe(el);
      return () => observer.disconnect();
    }, [isLoading, isLoadingMore, items.length, loadPage, page, totalPages]);

    const handleJumpPage = useCallback(
      (nextPage: number) => {
        const clamped = Math.max(1, Math.min(totalPages, nextPage));
        if (clamped === page || isLoading) return;
        window.scrollTo({ top: 0, behavior: 'smooth' });
        void loadPage(clamped, 'replace');
      },
      [isLoading, loadPage, page, totalPages]
    );

    const handlePlayCartoon = useCallback(
      (item: CartoonItem, locked: boolean) => {
        if (locked) {
          onRequireUpgrade?.(
            `Unlock "${item.title}" and all 50,000+ cartoons & animated movies with Neon Pro (Free plan includes the first ${FREE_LIMITS.CATEGORY_ITEMS} items per category).`
          );
          return;
        }
        setActivePlayerMedia(cartoonToPlayerMedia(item));
      },
      [onRequireUpgrade]
    );

    const catalogCountLabel =
      activeCategory === 'all' && !debouncedQuery
        ? `${Math.max(50000, totalFound).toLocaleString()}+ Cartoons & Animated Movies`
        : `${totalFound.toLocaleString()} titles indexed`;

    return (
      <div className="space-y-7">
        {/* 1. Dark Neon Cyberpunk Cartoons Hero Banner */}
        <section
          aria-label="Cartoons Hub Overview"
          className="relative overflow-hidden rounded-3xl border border-cyan-400/25 bg-gradient-to-br from-[#0a1026] via-[#090d1f] to-[#130820] p-6 shadow-[0_24px_64px_-24px_rgba(34,211,238,0.3)] sm:p-8"
        >
          <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
            <div className="max-w-2xl">
              <p className="text-xs font-semibold text-cyan-300 tabular-nums">
                {catalogCountLabel} · Zero API Key · Live Paginated Stream
              </p>
              <h1 className="mt-2 text-2xl font-extrabold tracking-tight text-white sm:text-4xl [text-wrap:balance]">
                Cartoons &amp; Animated Cinema Hub
              </h1>
              <p className="mt-2.5 text-sm leading-relaxed text-slate-300">
                Stream classic cartoons, full-length animated movies, Scooby-Doo &amp; mystery
                adventures, short episodes, and Saturday morning marathons directly in our
                in-app player via Internet Archive &amp; YouTube embeds.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={() => {
                  const featured = items[0] || CURATED_CLASSIC_CARTOONS[0];
                  if (featured) handlePlayCartoon(featured, false);
                }}
                className="inline-flex h-11 items-center gap-2 rounded-xl bg-gradient-to-r from-cyan-400 via-sky-400 to-fuchsia-400 px-5 text-sm font-bold text-slate-950 shadow-[0_0_28px_-6px_rgba(34,211,238,0.8)] transition-transform hover:scale-[1.02] whitespace-nowrap"
              >
                <Play className="h-4 w-4 fill-current" aria-hidden="true" />
                <span>Play Featured Cartoon</span>
              </button>

              <button
                type="button"
                onClick={() => setActiveCategory('youtube-channels')}
                className="inline-flex h-11 items-center gap-2 rounded-xl border border-fuchsia-400/35 bg-fuchsia-500/12 px-4 text-xs font-bold text-fuchsia-200 transition-colors hover:border-fuchsia-300/60 hover:bg-fuchsia-500/22 hover:text-white whitespace-nowrap"
              >
                <Tv className="h-4 w-4 text-fuchsia-300" aria-hidden="true" />
                <span>YouTube Channels</span>
              </button>
            </div>
          </div>
        </section>

        {/* 2. Instant Search + Category Tabs Toolbar */}
        <section
          aria-label="Search and filter cartoons"
          className="space-y-4 rounded-3xl border border-white/[0.09] bg-[#070f21]/90 p-4 sm:p-5"
        >
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
            <div className="relative flex-1">
              <Search
                className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-cyan-400"
                aria-hidden="true"
              />
              <input
                type="search"
                value={searchInput}
                onChange={(e) => setSearchInput(e.target.value)}
                placeholder="Search 50,000+ cartoons (e.g. Scooby-Doo, Tom and Jerry, Popeye, Bugs Bunny, Superman, Anime)..."
                aria-label="Search cartoons and animated movies"
                className="h-11 w-full rounded-xl border border-white/14 bg-slate-950/90 pr-10 pl-10 text-sm text-white placeholder:text-slate-500 focus:border-cyan-400 focus:outline-none focus:ring-2 focus:ring-cyan-400/20"
              />
              {searchInput && (
                <button
                  type="button"
                  onClick={() => {
                    setSearchInput('');
                    setDebouncedQuery('');
                  }}
                  aria-label="Clear cartoon search"
                  className="absolute top-1/2 right-2.5 flex h-7 w-7 -translate-y-1/2 items-center justify-center rounded-lg text-slate-400 hover:bg-white/10 hover:text-white"
                >
                  <X className="h-4 w-4" aria-hidden="true" />
                </button>
              )}
            </div>

            <button
              type="button"
              onClick={() => void loadPage(1, 'replace')}
              className="inline-flex h-11 shrink-0 items-center justify-center gap-2 rounded-xl border border-white/12 bg-white/[0.05] px-4 text-xs font-semibold text-slate-200 transition-colors hover:border-cyan-400/50 hover:text-white whitespace-nowrap"
            >
              <RefreshCw
                className={`h-3.5 w-3.5 text-cyan-300 ${isLoading ? 'animate-spin' : ''}`}
                aria-hidden="true"
              />
              <span>Refresh Feed</span>
            </button>
          </div>

          {/* Interactive Category Tabs */}
          <div
            role="tablist"
            aria-label="Cartoon categories"
            className="no-scrollbar flex items-center gap-1.5 overflow-x-auto pb-0.5"
          >
            {CARTOON_CATEGORY_TABS.map((tab) => {
              const isActive = activeCategory === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  onClick={() => setActiveCategory(tab.id)}
                  className={`inline-flex h-9 shrink-0 items-center rounded-xl px-3.5 text-xs font-semibold transition-colors whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400 ${
                    isActive
                      ? 'bg-gradient-to-r from-cyan-400 to-fuchsia-400 text-slate-950 shadow-[0_0_18px_-6px_rgba(34,211,238,0.85)]'
                      : 'border border-white/10 bg-slate-950/75 text-slate-300 hover:border-cyan-400/40 hover:text-white'
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>
        </section>

        {/* 3. Dynamic Paginated Results Grid */}
        <section aria-label="Cartoons catalog results" className="space-y-4">
          <div className="flex flex-wrap items-end justify-between gap-3">
            <div>
              <h2 className="text-lg font-bold text-white">
                {debouncedQuery
                  ? `Search Results for “${debouncedQuery}”`
                  : activeTabMeta.label}
              </h2>
              <p className="text-xs text-slate-400">{activeTabMeta.tagline}</p>
            </div>
            <div className="text-xs font-semibold text-cyan-300 tabular-nums">
              Showing {items.length.toLocaleString()} · Page {page.toLocaleString()} of{' '}
              {totalPages.toLocaleString()}
            </div>
          </div>

          {errorMessage && (
            <div className="rounded-2xl border border-amber-400/30 bg-amber-500/10 px-4 py-3 text-xs text-amber-200">
              {errorMessage}
            </div>
          )}

          {isLoading && items.length === 0 ? (
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
              {Array.from({ length: 12 }).map((_, idx) => (
                <div key={idx} className="space-y-2.5">
                  <div className="aspect-[16/10] w-full animate-pulse rounded-2xl bg-white/[0.06]" />
                  <div className="h-3.5 w-3/4 animate-pulse rounded bg-white/[0.06]" />
                  <div className="h-3 w-1/2 animate-pulse rounded bg-white/[0.05]" />
                </div>
              ))}
            </div>
          ) : items.length === 0 ? (
            <div className="flex flex-col items-center justify-center rounded-3xl border border-white/[0.08] bg-[#071022]/85 px-6 py-16 text-center">
              <Film className="h-9 w-9 text-cyan-400/60" aria-hidden="true" />
              <p className="mt-3 text-base font-bold text-white">No cartoons matched your search</p>
              <p className="mt-1 max-w-md text-xs text-slate-400">
                Try another character name or switch to YouTube Channels to browse official feeds.
              </p>
              <button
                type="button"
                onClick={() => {
                  setSearchInput('');
                  setDebouncedQuery('');
                  setActiveCategory('all');
                }}
                className="mt-4 inline-flex h-10 items-center rounded-xl bg-cyan-400 px-5 text-xs font-bold text-slate-950 hover:bg-cyan-300"
              >
                Reset Search
              </button>
            </div>
          ) : (
            <>
              <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
                {items.map((item, idx) => (
                  <CartoonCard
                    key={item.id}
                    item={item}
                    isLocked={!isProUser && idx >= FREE_LIMITS.CATEGORY_ITEMS}
                    onPlay={handlePlayCartoon}
                  />
                ))}
              </div>

              {/* Load More + Explicit Page Controls */}
              <div
                ref={loadMoreSentinelRef}
                className="flex flex-col items-center justify-between gap-4 border-t border-white/[0.08] pt-6 sm:flex-row"
              >
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    disabled={page <= 1 || isLoading}
                    onClick={() => handleJumpPage(page - 1)}
                    className="inline-flex h-10 items-center gap-1 rounded-xl border border-white/12 bg-white/[0.05] px-3.5 text-xs font-semibold text-slate-200 transition-colors hover:border-cyan-400/45 hover:text-white disabled:opacity-40 whitespace-nowrap"
                  >
                    <ChevronLeft className="h-4 w-4" aria-hidden="true" />
                    <span>Prev Page</span>
                  </button>

                  <span className="px-2 text-xs font-semibold text-slate-400 tabular-nums">
                    Page {page.toLocaleString()} / {totalPages.toLocaleString()}
                  </span>

                  <button
                    type="button"
                    disabled={page >= totalPages || isLoading}
                    onClick={() => handleJumpPage(page + 1)}
                    className="inline-flex h-10 items-center gap-1 rounded-xl border border-white/12 bg-white/[0.05] px-3.5 text-xs font-semibold text-slate-200 transition-colors hover:border-cyan-400/45 hover:text-white disabled:opacity-40 whitespace-nowrap"
                  >
                    <span>Next Page</span>
                    <ChevronRight className="h-4 w-4" aria-hidden="true" />
                  </button>
                </div>

                {page < totalPages && (
                  <button
                    type="button"
                    onClick={handleLoadMore}
                    disabled={isLoadingMore}
                    className="inline-flex h-10 items-center gap-2 rounded-xl bg-gradient-to-r from-cyan-400 to-fuchsia-400 px-6 text-xs font-bold text-slate-950 shadow-[0_0_24px_-6px_rgba(34,211,238,0.75)] transition-transform hover:scale-[1.015] disabled:opacity-60 whitespace-nowrap"
                  >
                    {isLoadingMore && (
                      <RefreshCw className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
                    )}
                    <span>
                      {isLoadingMore ? 'Loading more cartoons…' : 'Load More Cartoons'}
                    </span>
                  </button>
                )}
              </div>
            </>
          )}
        </section>

        {/* Responsive In-App Video Player Modal with Open in New Tab Fallback */}
        <EmbedPlayerModal
          media={activePlayerMedia}
          onClose={() => setActivePlayerMedia(null)}
        />
      </div>
    );
  }
);

CartoonsPage.displayName = 'CartoonsPage';
