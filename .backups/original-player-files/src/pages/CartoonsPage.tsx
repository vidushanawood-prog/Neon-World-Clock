import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  Bookmark,
  Check,
  ChevronLeft,
  ChevronRight,
  Cloud,
  ExternalLink,
  Film,
  Lock,
  Play,
  Plus,
  RefreshCw,
  Search,
  Star,
  Tv,
  X,
} from 'lucide-react';
import {
  CARTOON_CATEGORY_TABS,
  CURATED_CLASSIC_CARTOONS,
  FEATURED_HERO_CARTOONS,
  YOUTUBE_CARTOON_FEEDS,
  cartoonToPlayableMedia,
  cartoonToTmdbMovie,
  fetchCartoonsCatalogPage,
  fetchCuratedCartoonRows,
  type CartoonCategoryId,
  type CartoonItem,
  type CuratedCartoonRows,
} from '../services/cartoonsCatalog';
import { UnifiedMediaPlayerSection } from '../components/UnifiedMediaPlayerSection';
import { FREE_LIMITS } from '../services/subscription';
import type { WatchlistItem } from '../services/movieWatchlist';
import type { TmdbMovie } from '../services/tmdb';

interface CartoonsPageProps {
  watchlist: WatchlistItem[];
  watchlistIds: Set<number>;
  isCloudSynced: boolean;
  isProUser?: boolean;
  onRequireUpgrade?: (reason: string) => void;
  onToggleWatchlist: (movie: TmdbMovie) => Promise<'added' | 'removed'>;
  onOpenAccount: () => void;
}

function watchlistItemToCartoon(item: WatchlistItem): CartoonItem {
  const archivePrefix = 'https://archive.org/services/img/';
  let archiveId: string | undefined;
  if (item.posterPath && item.posterPath.startsWith(archivePrefix)) {
    const rawId = decodeURIComponent(item.posterPath.slice(archivePrefix.length)).trim();
    if (rawId) archiveId = rawId;
  }

  let youtubeId: string | undefined;
  const ytMatch =
    (item.posterPath || '').match(/i\.ytimg\.com\/vi\/([a-zA-Z0-9_-]{6,20})\//i) ||
    (item.backdropPath || '').match(/i\.ytimg\.com\/vi\/([a-zA-Z0-9_-]{6,20})\//i);
  if (ytMatch?.[1]) {
    youtubeId = ytMatch[1];
  }

  const youtubeEmbedUrl = youtubeId
    ? `https://www.youtube.com/embed/${encodeURIComponent(youtubeId)}?autoplay=1&rel=0`
    : undefined;

  const externalUrl = archiveId
    ? `https://archive.org/details/${encodeURIComponent(archiveId)}`
    : youtubeId
      ? `https://www.youtube.com/watch?v=${encodeURIComponent(youtubeId)}`
      : `https://www.youtube.com/results?search_query=${encodeURIComponent(`${item.title} cartoon`)}`;

  const embedUrl = archiveId
    ? `https://archive.org/embed/${encodeURIComponent(archiveId)}?autoplay=1`
    : youtubeEmbedUrl ||
      `https://www.youtube.com/embed?listType=search&list=${encodeURIComponent(
        `${item.title} full cartoon`
      )}`;

  const thumb =
    item.posterPath && /^https?:\/\//i.test(item.posterPath)
      ? item.posterPath
      : archiveId
        ? `https://archive.org/services/img/${encodeURIComponent(archiveId)}`
        : '';

  return {
    id: archiveId ? `ia-${archiveId}` : youtubeId ? `yt-${youtubeId}` : `wl-${item.movieId}`,
    numericId: item.movieId,
    archiveId,
    youtubeId,
    title: item.title,
    year: item.releaseDate ? item.releaseDate.slice(0, 4) : 'Saved',
    rating: item.voteAverage || 7.5,
    category: 'My List',
    source: youtubeId ? 'YouTube Embed' : archiveId ? 'Internet Archive' : 'Classic Vault',
    description: item.overview || 'Saved to your synced My List watchlist.',
    thumbnailUrl: thumb,
    backdropUrl:
      item.backdropPath && /^https?:\/\//i.test(item.backdropPath) ? item.backdropPath : thumb,
    embedUrl,
    youtubeEmbedUrl,
    externalUrl,
  };
}

interface CartoonPosterCardProps {
  item: CartoonItem;
  inWatchlist: boolean;
  isLocked: boolean;
  onSelect: (item: CartoonItem, isLocked: boolean) => void;
  onToggleWatchlist: (item: CartoonItem) => void;
  layout?: 'row' | 'grid';
}

const CartoonPosterCard: React.FC<CartoonPosterCardProps> = React.memo(
  ({ item, inWatchlist, isLocked, onSelect, onToggleWatchlist, layout = 'row' }) => {
    const [imgFailed, setImgFailed] = useState(false);
    const rating = item.rating > 0 ? item.rating.toFixed(1) : null;

    return (
      <div
        className={`group relative flex flex-col [content-visibility:auto] ${
          layout === 'row'
            ? 'w-[146px] shrink-0 sm:w-[168px] md:w-[184px] [contain-intrinsic-size:290px]'
            : 'w-full [contain-intrinsic-size:320px]'
        }`}
      >
        <div className="relative aspect-[2/3] w-full overflow-hidden rounded-2xl border border-white/[0.09] bg-[#081226] shadow-md transition-transform duration-200 ease-out will-change-transform group-hover:scale-[1.03] group-hover:border-sky-400/45">
          <button
            type="button"
            onClick={() => onSelect(item, isLocked)}
            aria-label={`Watch ${item.title}`}
            className="block h-full w-full text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400"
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
              <div className="flex h-full w-full flex-col items-center justify-center bg-gradient-to-br from-[#0c1b36] via-[#071022] to-[#040814] p-4 text-center">
                <Tv className="h-8 w-8 text-sky-400/60" aria-hidden="true" />
                <p className="mt-2.5 line-clamp-3 text-xs font-semibold text-slate-200">
                  {item.title}
                </p>
              </div>
            )}

            {/* Live-TV-Matched Neon Lock Overlay & Rs. 500 Pro / VIP Badge */}
            {isLocked && (
              <>
                <div
                  className="pointer-events-none absolute inset-0 z-[5] bg-slate-950/45 backdrop-blur-[1px]"
                  aria-hidden="true"
                />
                <span className="pointer-events-none absolute top-2.5 left-2.5 z-10 inline-flex items-center gap-1 rounded-lg border border-fuchsia-400/55 bg-slate-950/90 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-fuchsia-200 shadow-[0_0_16px_rgba(232,121,249,0.4)]">
                  <Lock className="h-2.5 w-2.5 text-cyan-300" aria-hidden="true" />
                  Rs. 500 Pro
                </span>
              </>
            )}

            {/* Hover Play / Unlock Scrim */}
            <div className="pointer-events-none absolute inset-0 z-10 flex items-center justify-center bg-gradient-to-t from-[#040814]/85 via-[#040814]/25 to-transparent opacity-0 transition-opacity duration-200 group-hover:opacity-100">
              <span
                className={`flex h-11 w-11 items-center justify-center rounded-full ${
                  isLocked
                    ? 'border border-fuchsia-400/60 bg-slate-950/95 text-cyan-300 shadow-[0_0_24px_rgba(232,121,249,0.55)]'
                    : 'bg-sky-500 text-slate-950 shadow-[0_0_24px_rgba(56,189,248,0.65)]'
                }`}
              >
                {isLocked ? (
                  <Lock className="h-4.5 w-4.5" aria-hidden="true" />
                ) : (
                  <Play className="ml-0.5 h-5 w-5 fill-current" aria-hidden="true" />
                )}
              </span>
            </div>
          </button>

          {/* Quick + My List Toggle */}
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onToggleWatchlist(item);
            }}
            aria-label={
              inWatchlist
                ? `Remove ${item.title} from My List`
                : `Add ${item.title} to My List`
            }
            title={inWatchlist ? 'In My List' : 'Add to My List'}
            className={`absolute top-2.5 right-2.5 z-10 flex h-8 w-8 items-center justify-center rounded-xl border transition-colors ${
              inWatchlist
                ? 'border-emerald-400/60 bg-emerald-500/90 text-slate-950 hover:bg-emerald-400'
                : 'border-white/20 bg-[#050b18]/80 text-white opacity-95 hover:border-sky-400/60 hover:bg-sky-500 hover:text-slate-950'
            }`}
          >
            {inWatchlist ? (
              <Check className="h-4 w-4 stroke-[2.5]" aria-hidden="true" />
            ) : (
              <Plus className="h-4 w-4 stroke-[2.2]" aria-hidden="true" />
            )}
          </button>
        </div>

        {/* Clean Unboxed Title & Metadata */}
        <button
          type="button"
          onClick={() => onSelect(item, isLocked)}
          className="mt-2.5 rounded-md text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400"
        >
          <p className="truncate text-xs font-semibold text-white transition-colors group-hover:text-sky-300 sm:text-[13px]">
            {item.title}
          </p>
          <div className="mt-0.5 flex items-center gap-1.5 text-[11px] text-slate-400 tabular-nums">
            <span>{item.year || 'Classic'}</span>
            {rating && (
              <>
                <span aria-hidden="true">·</span>
                <span className="inline-flex items-center gap-0.5 font-semibold text-amber-300">
                  <Star className="h-3 w-3 fill-amber-400 text-amber-400" aria-hidden="true" />
                  {rating}
                </span>
              </>
            )}
            <span aria-hidden="true">·</span>
            <span className="truncate font-semibold text-emerald-300">
              {item.source === 'YouTube Embed' ? 'YouTube HD' : 'Free HD'}
            </span>
          </div>
        </button>
      </div>
    );
  }
);
CartoonPosterCard.displayName = 'CartoonPosterCard';

interface HorizontalCartoonRowProps {
  title: string;
  subtitle?: string;
  items: CartoonItem[];
  watchlistIds: Set<number>;
  isItemLocked: (item: CartoonItem, index: number) => boolean;
  onSelectCartoon: (item: CartoonItem, isLocked: boolean) => void;
  onToggleWatchlist: (item: CartoonItem) => void;
  onViewAll?: () => void;
}

const HorizontalCartoonRow: React.FC<HorizontalCartoonRowProps> = React.memo(
  ({
    title,
    subtitle,
    items,
    watchlistIds,
    isItemLocked,
    onSelectCartoon,
    onToggleWatchlist,
    onViewAll,
  }) => {
    const scrollerRef = useRef<HTMLDivElement | null>(null);

    const scrollRow = (direction: 'left' | 'right') => {
      const el = scrollerRef.current;
      if (!el) return;
      const distance = Math.max(320, Math.floor(el.clientWidth * 0.78));
      el.scrollBy({
        left: direction === 'left' ? -distance : distance,
        behavior: 'smooth',
      });
    };

    if (items.length === 0) return null;

    return (
      <section className="space-y-3" aria-label={title}>
        <div className="flex items-end justify-between gap-3">
          <div className="min-w-0">
            <h2 className="truncate text-base font-bold tracking-tight text-white sm:text-lg">
              {title}
            </h2>
            {subtitle && <p className="truncate text-xs text-slate-400">{subtitle}</p>}
          </div>

          <div className="flex shrink-0 items-center gap-2">
            {onViewAll && (
              <button
                type="button"
                onClick={onViewAll}
                className="text-xs font-semibold text-cyan-300 transition-colors hover:text-white whitespace-nowrap"
              >
                See all →
              </button>
            )}
            <div className="hidden items-center gap-1.5 sm:flex">
              <button
                type="button"
                onClick={() => scrollRow('left')}
                aria-label={`Scroll ${title} left`}
                className="flex h-8 w-8 items-center justify-center rounded-xl border border-white/10 bg-white/[0.04] text-slate-300 transition-colors hover:border-sky-400/40 hover:bg-white/10 hover:text-white"
              >
                <ChevronLeft className="h-4 w-4" aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={() => scrollRow('right')}
                aria-label={`Scroll ${title} right`}
                className="flex h-8 w-8 items-center justify-center rounded-xl border border-white/10 bg-white/[0.04] text-slate-300 transition-colors hover:border-sky-400/40 hover:bg-white/10 hover:text-white"
              >
                <ChevronRight className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
          </div>
        </div>

        <div
          ref={scrollerRef}
          className="no-scrollbar flex gap-3.5 overflow-x-auto pb-2 sm:gap-4"
        >
          {items.map((item, idx) => (
            <CartoonPosterCard
              key={`${title}-${item.id}`}
              item={item}
              inWatchlist={watchlistIds.has(item.numericId)}
              isLocked={isItemLocked(item, idx)}
              onSelect={onSelectCartoon}
              onToggleWatchlist={onToggleWatchlist}
              layout="row"
            />
          ))}
        </div>
      </section>
    );
  }
);
HorizontalCartoonRow.displayName = 'HorizontalCartoonRow';

export const CartoonsPage: React.FC<CartoonsPageProps> = React.memo(
  ({
    watchlist,
    watchlistIds,
    isCloudSynced,
    isProUser = false,
    onRequireUpgrade,
    onToggleWatchlist,
    onOpenAccount,
  }) => {
    const [activeCategory, setActiveCategory] = useState<CartoonCategoryId>('browse');
    const [searchInput, setSearchInput] = useState<string>('');
    const [debouncedQuery, setDebouncedQuery] = useState<string>('');

    // Hero Showcase Carousel
    const [heroIndex, setHeroIndex] = useState<number>(0);
    const [heroImgFailed, setHeroImgFailed] = useState<boolean>(false);

    // Curated Netflix-Style Rows
    const [curatedRows, setCuratedRows] = useState<CuratedCartoonRows>(() => ({
      trending: [...YOUTUBE_CARTOON_FEEDS.slice(0, 6), ...CURATED_CLASSIC_CARTOONS.slice(0, 8)],
      scoobyMystery: [...YOUTUBE_CARTOON_FEEDS, ...CURATED_CLASSIC_CARTOONS].filter(
        (c) => c.category === 'Scooby-Doo & Mystery'
      ),
      classicCartoons: CURATED_CLASSIC_CARTOONS.filter(
        (c) => c.category === 'Classic Cartoons' || c.category === 'Short Cartoons'
      ),
      animatedMovies: [...YOUTUBE_CARTOON_FEEDS, ...CURATED_CLASSIC_CARTOONS].filter(
        (c) => c.category === 'Animated Movies'
      ),
      marathonsYoutube: YOUTUBE_CARTOON_FEEDS,
    }));

    // Paginated 50,000+ Archive & YouTube Catalog Grid
    const [catalogItems, setCatalogItems] = useState<CartoonItem[]>([
      ...YOUTUBE_CARTOON_FEEDS.slice(0, 6),
      ...CURATED_CLASSIC_CARTOONS,
    ]);
    const [page, setPage] = useState<number>(1);
    const [totalPages, setTotalPages] = useState<number>(500);
    const [totalFound, setTotalFound] = useState<number>(50000);
    const [isLoading, setIsLoading] = useState<boolean>(false);
    const [isLoadingMore, setIsLoadingMore] = useState<boolean>(false);

    // Unified In-App Theater Watch View (replaces awkward separate modal popup)
    const [activeCartoon, setActiveCartoon] = useState<CartoonItem | null>(null);
    const [detailPosterFailed, setDetailPosterFailed] = useState<boolean>(false);
    const playerAnchorRef = useRef<HTMLDivElement | null>(null);
    const loadMoreSentinelRef = useRef<HTMLDivElement | null>(null);

    // 320ms debounced search
    useEffect(() => {
      const timer = window.setTimeout(() => {
        setDebouncedQuery(searchInput.trim());
      }, 320);
      return () => window.clearTimeout(timer);
    }, [searchInput]);

    // Auto-rotate featured hero showcase every 9s in browse mode
    useEffect(() => {
      if (activeCartoon || activeCategory !== 'browse' || debouncedQuery) return;
      const timer = window.setInterval(() => {
        setHeroIndex((prev) => (prev + 1) % FEATURED_HERO_CARTOONS.length);
      }, 9000);
      return () => window.clearInterval(timer);
    }, [activeCartoon, activeCategory, debouncedQuery]);

    const featuredCartoon = FEATURED_HERO_CARTOONS[heroIndex] || FEATURED_HERO_CARTOONS[0];
    useEffect(() => {
      setHeroImgFailed(false);
    }, [featuredCartoon?.id]);

    useEffect(() => {
      setDetailPosterFailed(false);
    }, [activeCartoon?.id]);

    // Fetch live curated rows on mount
    useEffect(() => {
      const controller = new AbortController();
      fetchCuratedCartoonRows(controller.signal)
        .then((rows) => {
          if (!controller.signal.aborted) {
            setCuratedRows(rows);
          }
        })
        .catch(() => {
          // Keep instant curated seed rows on network error
        });
      return () => controller.abort();
    }, []);

    // Fetch paginated 50,000+ Archive & YouTube catalog
    const loadCatalogPage = useCallback(
      async (targetPage: number, mode: 'replace' | 'append', signal?: AbortSignal) => {
        const queryCategory: CartoonCategoryId =
          activeCategory === 'browse' || activeCategory === 'my-list' ? 'all' : activeCategory;
        if (mode === 'replace') {
          setIsLoading(true);
        } else {
          setIsLoadingMore(true);
        }
        try {
          const res = await fetchCartoonsCatalogPage({
            category: queryCategory,
            query: debouncedQuery,
            page: targetPage,
            rows: 24,
            signal,
          });
          if (signal?.aborted) return;
          setPage(res.page);
          setTotalPages(res.totalPages);
          setTotalFound(res.totalFound);
          if (mode === 'append') {
            setCatalogItems((prev) => {
              const seen = new Set(prev.map((c) => c.id));
              return [...prev, ...res.items.filter((c) => !seen.has(c.id))];
            });
          } else {
            setCatalogItems(res.items);
          }
        } catch {
          // Keep current visible items on abort or transient failure
        } finally {
          if (!signal?.aborted) {
            setIsLoading(false);
            setIsLoadingMore(false);
          }
        }
      },
      [activeCategory, debouncedQuery]
    );

    useEffect(() => {
      if (activeCategory === 'my-list' && !debouncedQuery) return;
      const controller = new AbortController();
      void loadCatalogPage(1, 'replace', controller.signal);
      return () => controller.abort();
    }, [activeCategory, debouncedQuery, loadCatalogPage]);

    // Infinite scroll sentinel for the 50,000+ catalog grid
    useEffect(() => {
      const sentinel = loadMoreSentinelRef.current;
      if (!sentinel || activeCartoon || activeCategory === 'my-list' || page >= totalPages) {
        return;
      }
      const observer = new IntersectionObserver(
        (entries) => {
          const first = entries[0];
          if (first?.isIntersecting && !isLoading && !isLoadingMore && page < totalPages) {
            void loadCatalogPage(page + 1, 'append');
          }
        },
        { rootMargin: '280px' }
      );
      observer.observe(sentinel);
      return () => observer.disconnect();
    }, [activeCartoon, activeCategory, isLoading, isLoadingMore, loadCatalogPage, page, totalPages]);

    // Exact Free Plan Rule for Cartoons: ONLY the first 10 items OVERALL (indices 0–9 across
    // the entire Cartoons catalog, NOT per category) are free; all remaining items (10+) are locked.
    const overallFreeCartoonIds = useMemo(() => {
      const ids = new Set<string>();
      const masterOrder: CartoonItem[] = [
        ...FEATURED_HERO_CARTOONS,
        ...YOUTUBE_CARTOON_FEEDS,
        ...CURATED_CLASSIC_CARTOONS,
      ];
      for (const item of masterOrder) {
        ids.add(item.id);
        if (ids.size >= FREE_LIMITS.CARTOONS) break;
      }
      return ids;
    }, []);

    const isCartoonLocked = useCallback(
      (item: CartoonItem, _index?: number) => !isProUser && !overallFreeCartoonIds.has(item.id),
      [isProUser, overallFreeCartoonIds]
    );

    const handleSelectCartoon = useCallback(
      (item: CartoonItem, locked: boolean) => {
        if (locked) {
          onRequireUpgrade?.(
            `Unlock "${item.title}" and all 50,000+ Cartoons & Animated Movies with the Rs. 500 Pro / VIP Package (Free plan includes the first ${FREE_LIMITS.CARTOONS} cartoons overall).`
          );
          return;
        }
        setActiveCartoon(item);
        window.scrollTo({ top: 0, behavior: 'smooth' });
      },
      [onRequireUpgrade]
    );

    const handleToggleCardWatchlist = useCallback(
      (item: CartoonItem) => {
        void onToggleWatchlist(cartoonToTmdbMovie(item));
      },
      [onToggleWatchlist]
    );

    const watchlistCartoons = useMemo(
      () => watchlist.map(watchlistItemToCartoon),
      [watchlist]
    );

    const activeTabMeta = useMemo(
      () => CARTOON_CATEGORY_TABS.find((t) => t.id === activeCategory) || CARTOON_CATEGORY_TABS[0],
      [activeCategory]
    );

    const isMyListMode = activeCategory === 'my-list' && !debouncedQuery;
    const isBrowseHome = activeCategory === 'browse' && !debouncedQuery;

    // Related cartoons shown underneath the Unified In-App Player Theater
    const relatedCartoons = useMemo(() => {
      if (!activeCartoon) return [];
      const pool = [
        ...curatedRows.trending,
        ...curatedRows.scoobyMystery,
        ...curatedRows.classicCartoons,
        ...curatedRows.animatedMovies,
        ...catalogItems,
      ];
      const seen = new Set<string>([activeCartoon.id]);
      const result: CartoonItem[] = [];
      for (const item of pool) {
        if (seen.has(item.id)) continue;
        seen.add(item.id);
        result.push(item);
        if (result.length >= 16) break;
      }
      return result;
    }, [activeCartoon, catalogItems, curatedRows]);

    // =========================================================================
    // UNIFIED IN-APP WATCH & DETAILS THEATER (matches MovieDetailPage.tsx)
    // =========================================================================
    if (activeCartoon) {
      const inWatchlist = watchlistIds.has(activeCartoon.numericId);
      const playableMedia = cartoonToPlayableMedia(activeCartoon);
      const backdropSrc = activeCartoon.backdropUrl || activeCartoon.thumbnailUrl;

      return (
        <div className="space-y-8">
          {/* Top Navigation Strip */}
          <div className="flex flex-wrap items-center justify-between gap-3">
            <button
              type="button"
              onClick={() => {
                setActiveCartoon(null);
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              className="inline-flex h-10 items-center gap-2 rounded-xl border border-white/12 bg-white/[0.05] px-4 text-xs font-semibold text-slate-100 transition-colors hover:border-sky-400/45 hover:bg-white/10"
            >
              <ArrowLeft className="h-4 w-4" aria-hidden="true" />
              <span>Back to Cartoons</span>
            </button>

            <span className="inline-flex items-center gap-1.5 text-xs text-slate-400">
              <Cloud
                className={`h-3.5 w-3.5 ${isCloudSynced ? 'text-emerald-300' : 'text-slate-500'}`}
                aria-hidden="true"
              />
              <span>
                {isCloudSynced ? 'My List synced to Firebase' : 'My List saved locally'}
              </span>
            </span>
          </div>

          {/* Netflix-Style Cartoon Details Hero Card */}
          <section className="relative overflow-hidden rounded-3xl border border-sky-400/25 bg-[#060d1f] shadow-[0_24px_64px_-24px_rgba(14,165,233,0.35)]">
            {backdropSrc && (
              <img
                src={backdropSrc}
                alt={activeCartoon.title}
                referrerPolicy="no-referrer"
                className="absolute inset-0 h-full w-full object-cover object-center opacity-35"
              />
            )}
            <div
              className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#040814] via-[#040814]/82 to-[#040814]/55"
              aria-hidden="true"
            />
            <div
              className="pointer-events-none absolute inset-0 bg-gradient-to-r from-[#040814]/95 via-[#040814]/75 to-transparent"
              aria-hidden="true"
            />

            <div className="relative z-10 grid gap-6 p-6 sm:p-8 lg:grid-cols-[200px_1fr] lg:items-end lg:gap-8">
              {/* Poster */}
              <div className="mx-auto w-[160px] shrink-0 overflow-hidden rounded-2xl border border-white/15 bg-[#081226] shadow-2xl sm:w-[184px] lg:mx-0 lg:w-[200px]">
                <div className="aspect-[2/3] w-full">
                  {activeCartoon.thumbnailUrl && !detailPosterFailed ? (
                    <img
                      src={activeCartoon.thumbnailUrl}
                      alt={activeCartoon.title}
                      referrerPolicy="no-referrer"
                      onError={() => setDetailPosterFailed(true)}
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <div className="flex h-full w-full flex-col items-center justify-center bg-gradient-to-br from-[#0c1b36] via-[#071022] to-[#040814] p-4 text-center">
                      <Tv className="h-9 w-9 text-sky-400/60" aria-hidden="true" />
                      <p className="mt-2 line-clamp-3 text-xs font-semibold text-slate-200">
                        {activeCartoon.title}
                      </p>
                    </div>
                  )}
                </div>
              </div>

              {/* Metadata + Actions */}
              <div className="space-y-4">
                <div className="flex flex-wrap items-center gap-2 text-xs font-medium text-slate-300 tabular-nums">
                  <span className="font-semibold text-emerald-300">
                    {activeCartoon.source === 'YouTube Embed'
                      ? 'YouTube Cartoon Stream'
                      : 'Free Direct HD · Internet Archive'}
                  </span>
                  <span aria-hidden="true">·</span>
                  <span>{activeCartoon.year || 'Classic'}</span>
                  {activeCartoon.rating > 0 && (
                    <>
                      <span aria-hidden="true">·</span>
                      <span className="inline-flex items-center gap-1 font-semibold text-amber-300">
                        <Star
                          className="h-3.5 w-3.5 fill-amber-400 text-amber-400"
                          aria-hidden="true"
                        />
                        {activeCartoon.rating.toFixed(1)}
                      </span>
                    </>
                  )}
                  {activeCartoon.durationLabel && (
                    <>
                      <span aria-hidden="true">·</span>
                      <span>{activeCartoon.durationLabel}</span>
                    </>
                  )}
                  <span aria-hidden="true">·</span>
                  <span>{activeCartoon.category}</span>
                </div>

                <h1 className="text-2xl font-bold tracking-tight text-white sm:text-3xl lg:text-4xl [text-wrap:balance]">
                  {activeCartoon.title}
                </h1>

                <p className="max-w-2xl text-sm leading-relaxed text-slate-200/90">
                  {activeCartoon.description}
                </p>

                <div className="flex flex-wrap items-center gap-3 pt-1">
                  <button
                    type="button"
                    onClick={() =>
                      playerAnchorRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' })
                    }
                    className="inline-flex h-11 items-center gap-2 rounded-xl bg-sky-500 px-5 text-sm font-bold text-slate-950 shadow-[0_0_24px_rgba(56,189,248,0.45)] transition-colors hover:bg-sky-400 whitespace-nowrap"
                  >
                    <Play className="h-4 w-4 fill-current" aria-hidden="true" />
                    <span>Watch Below</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => handleToggleCardWatchlist(activeCartoon)}
                    className={`inline-flex h-11 items-center gap-2 rounded-xl border px-4 text-sm font-semibold transition-colors whitespace-nowrap ${
                      inWatchlist
                        ? 'border-emerald-400/60 bg-emerald-500/20 text-emerald-100 hover:bg-emerald-500/30'
                        : 'border-white/20 bg-white/[0.08] text-white hover:border-sky-400/50 hover:bg-white/[0.14]'
                    }`}
                  >
                    {inWatchlist ? (
                      <Check className="h-4 w-4 text-emerald-300" aria-hidden="true" />
                    ) : (
                      <Plus className="h-4 w-4" aria-hidden="true" />
                    )}
                    <span>{inWatchlist ? 'In My List' : '+ My List'}</span>
                  </button>

                  <a
                    href={activeCartoon.externalUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex h-11 items-center gap-2 rounded-xl border border-cyan-400/40 bg-cyan-500/15 px-4 text-sm font-semibold text-cyan-200 transition-colors hover:border-cyan-300 hover:bg-cyan-500/25 hover:text-white whitespace-nowrap"
                  >
                    <span>Open in New Tab</span>
                    <ExternalLink className="h-4 w-4" aria-hidden="true" />
                  </a>
                </div>
              </div>
            </div>
          </section>

          {/* Unified Full-Width In-App Streaming Player (Same Engine as Movies!) */}
          <section ref={playerAnchorRef} aria-label="Cartoon Video Player" className="space-y-3">
            <div className="flex flex-wrap items-end justify-between gap-2">
              <div>
                <h2 className="text-base font-bold tracking-tight text-white sm:text-lg">
                  Now Playing · {activeCartoon.title}
                </h2>
                <p className="text-xs text-slate-400">
                  Unified ad-free HD cinema player with mirror switcher, Reload &amp; Open in New Tab
                </p>
              </div>
            </div>

            <UnifiedMediaPlayerSection media={playableMedia} autoPlay={true} />
          </section>

          {/* More Cartoons Row Below Player */}
          {relatedCartoons.length > 0 && (
            <HorizontalCartoonRow
              title="More Cartoons to Watch"
              subtitle="Pick another episode or animated film without leaving the player"
              items={relatedCartoons}
              watchlistIds={watchlistIds}
              isItemLocked={isCartoonLocked}
              onSelectCartoon={handleSelectCartoon}
              onToggleWatchlist={handleToggleCardWatchlist}
            />
          )}
        </div>
      );
    }

    // =========================================================================
    // BROWSE MODE — NETFLIX-STYLE MOVIES LAYOUT FOR CARTOONS
    // =========================================================================
    const featuredInList = featuredCartoon ? watchlistIds.has(featuredCartoon.numericId) : false;
    const featuredBackdrop = featuredCartoon?.backdropUrl || featuredCartoon?.thumbnailUrl || '';

    return (
      <div className="space-y-8">
        {/* 1. Featured Cartoons Showcase Hero Banner (Matches MoviesPage Hero 1-to-1) */}
        {isBrowseHome && featuredCartoon && (
          <section
            aria-label="Featured Cartoon"
            className="relative overflow-hidden rounded-3xl border border-sky-400/25 bg-[#060d1f] shadow-[0_24px_64px_-24px_rgba(14,165,233,0.35)]"
          >
            <div className="relative min-h-[380px] w-full sm:min-h-[450px] lg:min-h-[500px]">
              {featuredBackdrop && !heroImgFailed ? (
                <img
                  src={featuredBackdrop}
                  alt={featuredCartoon.title}
                  referrerPolicy="no-referrer"
                  onError={() => setHeroImgFailed(true)}
                  className="absolute inset-0 h-full w-full object-cover object-center"
                />
              ) : (
                <div className="absolute inset-0 bg-gradient-to-br from-[#0e2144] via-[#071022] to-[#040814]" />
              )}

              {/* Measured Multi-Stop Scrim for WCAG AA Contrast */}
              <div
                className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#040814] via-[#040814]/65 to-[#040814]/25"
                aria-hidden="true"
              />
              <div
                className="pointer-events-none absolute inset-0 bg-gradient-to-r from-[#040814]/95 via-[#040814]/72 to-transparent"
                aria-hidden="true"
              />

              <div className="relative z-10 flex min-h-[380px] flex-col justify-end p-6 sm:min-h-[450px] sm:p-10 lg:min-h-[500px]">
                <div className="max-w-2xl space-y-3.5">
                  {/* Unboxed Metadata Line */}
                  <div className="flex flex-wrap items-center gap-2 text-xs font-medium text-slate-300 tabular-nums">
                    <span className="font-semibold text-emerald-300">
                      Featured Cartoon · 50,000+ Catalog
                    </span>
                    <span aria-hidden="true">·</span>
                    <span>{featuredCartoon.year || 'Classic'}</span>
                    {featuredCartoon.rating > 0 && (
                      <>
                        <span aria-hidden="true">·</span>
                        <span className="inline-flex items-center gap-1 font-semibold text-amber-300">
                          <Star
                            className="h-3.5 w-3.5 fill-amber-400 text-amber-400"
                            aria-hidden="true"
                          />
                          {featuredCartoon.rating.toFixed(1)}
                        </span>
                      </>
                    )}
                    <span aria-hidden="true">·</span>
                    <span>{featuredCartoon.category}</span>
                    {featuredCartoon.durationLabel && (
                      <>
                        <span aria-hidden="true">·</span>
                        <span>{featuredCartoon.durationLabel}</span>
                      </>
                    )}
                  </div>

                  <h1 className="text-3xl font-bold tracking-tight text-white sm:text-4xl lg:text-5xl [text-wrap:balance]">
                    {featuredCartoon.title}
                  </h1>

                  <p className="line-clamp-3 max-w-xl text-sm leading-relaxed text-slate-200/90 sm:text-[15px]">
                    {featuredCartoon.description}
                  </p>

                  {/* Primary Action Buttons */}
                  <div className="flex flex-wrap items-center gap-3 pt-1">
                    {(() => {
                      const heroLocked = isCartoonLocked(featuredCartoon);
                      return (
                        <button
                          type="button"
                          onClick={() => handleSelectCartoon(featuredCartoon, heroLocked)}
                          className="inline-flex h-11 items-center gap-2 rounded-xl bg-sky-500 px-5 text-sm font-bold text-slate-950 shadow-[0_0_24px_rgba(56,189,248,0.45)] transition-colors hover:bg-sky-400 whitespace-nowrap"
                        >
                          {heroLocked ? (
                            <Lock className="h-4 w-4" aria-hidden="true" />
                          ) : (
                            <Play className="h-4 w-4 fill-current" aria-hidden="true" />
                          )}
                          <span>{heroLocked ? 'Unlock Pro · Watch' : 'Watch Now'}</span>
                        </button>
                      );
                    })()}

                    <button
                      type="button"
                      onClick={() => handleToggleCardWatchlist(featuredCartoon)}
                      className={`inline-flex h-11 items-center gap-2 rounded-xl border px-4 text-sm font-semibold transition-colors whitespace-nowrap ${
                        featuredInList
                          ? 'border-emerald-400/60 bg-emerald-500/20 text-emerald-100 hover:bg-emerald-500/30'
                          : 'border-white/20 bg-white/[0.08] text-white hover:border-sky-400/50 hover:bg-white/[0.14]'
                      }`}
                    >
                      {featuredInList ? (
                        <Check className="h-4 w-4 text-emerald-300" aria-hidden="true" />
                      ) : (
                        <Plus className="h-4 w-4" aria-hidden="true" />
                      )}
                      <span>{featuredInList ? 'In My List' : '+ My List'}</span>
                    </button>
                  </div>
                </div>

                {/* Hero Carousel Controls */}
                {FEATURED_HERO_CARTOONS.length > 1 && (
                  <div className="mt-6 flex items-center justify-between gap-4">
                    <div className="flex items-center gap-1.5">
                      {FEATURED_HERO_CARTOONS.map((item, idx) => (
                        <button
                          key={item.id}
                          type="button"
                          onClick={() => setHeroIndex(idx)}
                          aria-label={`Show featured cartoon ${item.title}`}
                          className={`h-1.5 rounded-full transition-all ${
                            idx === heroIndex
                              ? 'w-7 bg-sky-400'
                              : 'w-2 bg-white/30 hover:bg-white/60'
                          }`}
                        />
                      ))}
                    </div>

                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() =>
                          setHeroIndex(
                            (prev) =>
                              (prev - 1 + FEATURED_HERO_CARTOONS.length) %
                              FEATURED_HERO_CARTOONS.length
                          )
                        }
                        aria-label="Previous featured cartoon"
                        className="flex h-8 w-8 items-center justify-center rounded-xl border border-white/15 bg-black/45 text-white hover:border-sky-400/50 hover:bg-black/70"
                      >
                        <ChevronLeft className="h-4 w-4" aria-hidden="true" />
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          setHeroIndex((prev) => (prev + 1) % FEATURED_HERO_CARTOONS.length)
                        }
                        aria-label="Next featured cartoon"
                        className="flex h-8 w-8 items-center justify-center rounded-xl border border-white/15 bg-black/45 text-white hover:border-sky-400/50 hover:bg-black/70"
                      >
                        <ChevronRight className="h-4 w-4" aria-hidden="true" />
                      </button>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </section>
        )}

        {/* 2. Search Bar, My List Button, Cloud Sync Status & Category Filter Tabs */}
        <section
          aria-label="Search and filter cartoons"
          className="space-y-4 rounded-3xl border border-white/[0.08] bg-[#071022]/85 p-4 backdrop-blur-md sm:p-5"
        >
          <div className="flex flex-col gap-3 lg:flex-row lg:items-center">
            {/* Live Search Bar */}
            <div className="relative flex-1">
              <Search
                className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-400"
                aria-hidden="true"
              />
              <input
                type="search"
                value={searchInput}
                onChange={(e) => setSearchInput(e.target.value)}
                placeholder="Search 50,000+ cartoons (Scooby-Doo, Looney Tunes, Popeye, Superman, Anime)…"
                aria-label="Search cartoons"
                className="h-11 w-full rounded-xl border border-white/12 bg-[#050b18] pr-10 pl-10 text-sm text-white placeholder-slate-500 transition-colors focus:border-sky-400 focus:outline-none"
              />
              {searchInput && (
                <button
                  type="button"
                  onClick={() => setSearchInput('')}
                  aria-label="Clear cartoon search"
                  className="absolute top-1/2 right-2.5 flex h-7 w-7 -translate-y-1/2 items-center justify-center rounded-lg text-slate-400 hover:bg-white/10 hover:text-white"
                >
                  <X className="h-4 w-4" aria-hidden="true" />
                </button>
              )}
            </div>

            {/* Right Controls: My List + Cloud Sync */}
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() =>
                  setActiveCategory((prev) => (prev === 'my-list' ? 'browse' : 'my-list'))
                }
                className={`inline-flex h-11 items-center gap-2 rounded-xl border px-4 text-xs font-semibold transition-colors whitespace-nowrap ${
                  activeCategory === 'my-list'
                    ? 'border-emerald-400/60 bg-emerald-500/20 text-emerald-100'
                    : 'border-white/12 bg-[#050b18] text-slate-200 hover:border-sky-400/45 hover:text-white'
                }`}
              >
                <Bookmark className="h-4 w-4 text-emerald-300" aria-hidden="true" />
                <span>My List</span>
                <span className="rounded-md bg-white/10 px-1.5 py-0.5 text-[11px] font-bold tabular-nums">
                  {watchlist.length}
                </span>
              </button>

              <button
                type="button"
                onClick={onOpenAccount}
                className="inline-flex h-11 items-center gap-1.5 rounded-xl border border-white/10 bg-[#050b18] px-3.5 text-xs font-medium text-slate-300 transition-colors hover:border-sky-400/45 hover:text-white whitespace-nowrap"
              >
                <Cloud
                  className={`h-4 w-4 ${isCloudSynced ? 'text-emerald-300' : 'text-slate-500'}`}
                  aria-hidden="true"
                />
                <span>{isCloudSynced ? 'Firebase Synced' : 'Sign in to Sync'}</span>
              </button>
            </div>
          </div>

          {/* Horizontal Category Filter Tabs */}
          <div className="no-scrollbar flex items-center gap-2 overflow-x-auto pb-0.5">
            {CARTOON_CATEGORY_TABS.map((tab) => {
              const active = activeCategory === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveCategory(tab.id)}
                  className={`shrink-0 rounded-xl border px-3.5 py-2 text-xs font-semibold transition-colors whitespace-nowrap ${
                    active
                      ? 'border-sky-400 bg-sky-500/20 text-white'
                      : 'border-white/10 bg-white/[0.03] text-slate-300 hover:border-white/25 hover:text-white'
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>
        </section>

        {/* 3. Main Content View */}
        {isMyListMode ? (
          <section aria-label="My Saved List" className="space-y-4">
            <div className="flex flex-wrap items-end justify-between gap-2">
              <div>
                <h2 className="text-lg font-bold tracking-tight text-white">My List</h2>
                <p className="text-xs text-slate-400">
                  {isCloudSynced
                    ? 'Synced live with your Firebase account across devices'
                    : 'Saved locally on this device · Sign in to sync with Firebase'}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setActiveCategory('browse')}
                className="text-xs font-semibold text-sky-300 hover:text-white"
              >
                ← Back to Browse All
              </button>
            </div>

            {watchlistCartoons.length === 0 ? (
              <div className="flex flex-col items-center justify-center rounded-3xl border border-white/[0.08] bg-[#071022]/80 px-6 py-16 text-center">
                <Bookmark className="h-9 w-9 text-slate-500" aria-hidden="true" />
                <p className="mt-3 text-base font-bold text-white">Your My List is empty</p>
                <p className="mt-1 max-w-md text-xs text-slate-400">
                  Tap the + button on any cartoon poster or featured showcase banner to save it to
                  your watchlist.
                </p>
                <button
                  type="button"
                  onClick={() => setActiveCategory('browse')}
                  className="mt-5 inline-flex h-10 items-center rounded-xl bg-sky-500 px-5 text-xs font-bold text-slate-950 hover:bg-sky-400"
                >
                  Explore Cartoons
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6">
                {watchlistCartoons.map((item, idx) => (
                  <CartoonPosterCard
                    key={`wl-${item.id}`}
                    item={item}
                    inWatchlist={watchlistIds.has(item.numericId)}
                    isLocked={isCartoonLocked(item, idx)}
                    onSelect={handleSelectCartoon}
                    onToggleWatchlist={handleToggleCardWatchlist}
                    layout="grid"
                  />
                ))}
              </div>
            )}
          </section>
        ) : (
          <div className="space-y-9">
            {/* Netflix-Style Curated Horizontal Poster Rows (Browse All Home) */}
            {isBrowseHome && (
              <div className="space-y-8">
                {watchlistCartoons.length > 0 && (
                  <HorizontalCartoonRow
                    title="My List"
                    subtitle={
                      isCloudSynced
                        ? 'Synced live with your Firebase account'
                        : 'Saved on this device'
                    }
                    items={watchlistCartoons}
                    watchlistIds={watchlistIds}
                    isItemLocked={isCartoonLocked}
                    onSelectCartoon={handleSelectCartoon}
                    onToggleWatchlist={handleToggleCardWatchlist}
                    onViewAll={() => setActiveCategory('my-list')}
                  />
                )}

                <HorizontalCartoonRow
                  title="Trending Cartoons"
                  subtitle="Instant HD animated favorites & open-source 3D hits"
                  items={curatedRows.trending}
                  watchlistIds={watchlistIds}
                  isItemLocked={isCartoonLocked}
                  onSelectCartoon={handleSelectCartoon}
                  onToggleWatchlist={handleToggleCardWatchlist}
                  onViewAll={() => setActiveCategory('all')}
                />

                <HorizontalCartoonRow
                  title="Scooby-Doo & Mystery"
                  subtitle="Spooky cartoon mysteries, haunted castles & animated detective reels"
                  items={curatedRows.scoobyMystery}
                  watchlistIds={watchlistIds}
                  isItemLocked={isCartoonLocked}
                  onSelectCartoon={handleSelectCartoon}
                  onToggleWatchlist={handleToggleCardWatchlist}
                  onViewAll={() => setActiveCategory('scooby-mystery')}
                />

                <HorizontalCartoonRow
                  title="Classic Cartoons"
                  subtitle="Golden Age Looney Tunes, Popeye, Betty Boop, Fleischer Superman & retro shorts"
                  items={curatedRows.classicCartoons}
                  watchlistIds={watchlistIds}
                  isItemLocked={isCartoonLocked}
                  onSelectCartoon={handleSelectCartoon}
                  onToggleWatchlist={handleToggleCardWatchlist}
                  onViewAll={() => setActiveCategory('classic-cartoons')}
                />

                <HorizontalCartoonRow
                  title="Animated Movies"
                  subtitle="Full-length animated feature films & Blender open cinema"
                  items={curatedRows.animatedMovies}
                  watchlistIds={watchlistIds}
                  isItemLocked={isCartoonLocked}
                  onSelectCartoon={handleSelectCartoon}
                  onToggleWatchlist={handleToggleCardWatchlist}
                  onViewAll={() => setActiveCategory('animated-movies')}
                />

                <HorizontalCartoonRow
                  title="Full-Length Marathons & YouTube Channels"
                  subtitle="Multi-hour cartoon compilations & curated YouTube animation streams"
                  items={curatedRows.marathonsYoutube}
                  watchlistIds={watchlistIds}
                  isItemLocked={isCartoonLocked}
                  onSelectCartoon={handleSelectCartoon}
                  onToggleWatchlist={handleToggleCardWatchlist}
                  onViewAll={() => setActiveCategory('youtube-channels')}
                />
              </div>
            )}

            {/* Dynamic 50,000+ Archive & YouTube Catalog Poster Grid with Pagination & Load More */}
            <section aria-label="50,000+ Archive and YouTube Catalog" className="space-y-4">
              <div className="flex flex-wrap items-end justify-between gap-3">
                <div>
                  <h2 className="text-base font-bold tracking-tight text-white sm:text-lg">
                    {debouncedQuery
                      ? `Search Results for “${debouncedQuery}”`
                      : isBrowseHome
                        ? '50,000+ Archive & YouTube Catalog'
                        : activeTabMeta.label}
                  </h2>
                  <p className="text-xs text-slate-400 tabular-nums">
                    {isLoading
                      ? 'Querying Internet Archive & YouTube cartoons index…'
                      : `${totalFound.toLocaleString()}+ titles indexed · Page ${page} of ${totalPages.toLocaleString()} · Plays in unified in-app theater`}
                  </p>
                </div>

                {!isLoading && totalPages > 1 && (
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      disabled={page <= 1}
                      onClick={() => void loadCatalogPage(Math.max(1, page - 1), 'replace')}
                      className="inline-flex h-8 items-center gap-1 rounded-lg border border-white/12 bg-white/[0.04] px-3 text-xs font-semibold text-slate-200 transition-colors hover:border-sky-400/50 hover:text-white disabled:opacity-40"
                    >
                      <ChevronLeft className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Prev</span>
                    </button>
                    <button
                      type="button"
                      disabled={page >= totalPages}
                      onClick={() => void loadCatalogPage(Math.min(totalPages, page + 1), 'replace')}
                      className="inline-flex h-8 items-center gap-1 rounded-lg border border-white/12 bg-white/[0.04] px-3 text-xs font-semibold text-slate-200 transition-colors hover:border-sky-400/50 hover:text-white disabled:opacity-40"
                    >
                      <span>Next</span>
                      <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
                    </button>
                  </div>
                )}
              </div>

              {isLoading ? (
                <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6">
                  {Array.from({ length: 12 }).map((_, i) => (
                    <div key={i} className="space-y-2">
                      <div className="aspect-[2/3] w-full animate-pulse rounded-2xl bg-white/[0.06]" />
                      <div className="h-3.5 w-3/4 animate-pulse rounded bg-white/[0.06]" />
                    </div>
                  ))}
                </div>
              ) : catalogItems.length === 0 ? (
                <div className="flex flex-col items-center justify-center rounded-3xl border border-white/[0.08] bg-[#071022]/80 px-6 py-16 text-center">
                  <Film className="h-9 w-9 text-slate-500" aria-hidden="true" />
                  <p className="mt-3 text-base font-bold text-white">No cartoons matched</p>
                  <p className="mt-1 text-xs text-slate-400">
                    Try another cartoon title or switch back to Browse All.
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      setSearchInput('');
                      setDebouncedQuery('');
                      setActiveCategory('browse');
                    }}
                    className="mt-5 inline-flex h-10 items-center rounded-xl bg-sky-500 px-5 text-xs font-bold text-slate-950 hover:bg-sky-400"
                  >
                    Reset Filters
                  </button>
                </div>
              ) : (
                <>
                  <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6">
                    {catalogItems.map((item, idx) => (
                      <CartoonPosterCard
                        key={`grid-${item.id}`}
                        item={item}
                        inWatchlist={watchlistIds.has(item.numericId)}
                        isLocked={isCartoonLocked(item, idx)}
                        onSelect={handleSelectCartoon}
                        onToggleWatchlist={handleToggleCardWatchlist}
                        layout="grid"
                      />
                    ))}
                  </div>

                  {/* Pagination & Infinite Scroll Load More */}
                  {page < totalPages && (
                    <div ref={loadMoreSentinelRef} className="flex justify-center pt-4">
                      <button
                        type="button"
                        onClick={() => void loadCatalogPage(page + 1, 'append')}
                        disabled={isLoadingMore}
                        className="inline-flex h-10 items-center gap-2 rounded-xl border border-white/14 bg-white/[0.06] px-6 text-xs font-semibold text-white transition-colors hover:border-sky-400/45 hover:bg-white/[0.12] disabled:opacity-60"
                      >
                        {isLoadingMore && (
                          <RefreshCw className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
                        )}
                        <span>
                          {isLoadingMore
                            ? 'Loading more cartoons…'
                            : `Load More Cartoons (Page ${page + 1} of ${totalPages.toLocaleString()})`}
                        </span>
                      </button>
                    </div>
                  )}
                </>
              )}
            </section>
          </div>
        )}
      </div>
    );
  }
);

CartoonsPage.displayName = 'CartoonsPage';
