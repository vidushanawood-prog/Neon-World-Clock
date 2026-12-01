import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertCircle,
  ArrowLeft,
  BookOpen,
  Bookmark,
  Check,
  ChevronLeft,
  ChevronRight,
  Cloud,
  Download,
  ExternalLink,
  FileText,
  Globe,
  Languages,
  Loader2,
  Lock,
  Plus,
  RefreshCw,
  Search,
  X,
} from 'lucide-react';
import { BookReaderTranslatorView } from '../components/BookReaderTranslatorView';
import {
  BOOK_CATEGORY_TABS,
  BOOK_LANGUAGE_OPTIONS,
  CURATED_BOOKS_SEED,
  FEATURED_HERO_BOOKS,
  bookToTmdbMovie,
  fetchBookMetadataDetails,
  fetchBooksCatalogPage,
  fetchCuratedBookRows,
  type BookCategoryId,
  type BookItem,
  type BookLanguageId,
  type BookRichMetadata,
  type CuratedBookRows,
} from '../services/booksCatalog';
import { FREE_LIMITS } from '../services/subscription';
import type { WatchlistItem } from '../services/movieWatchlist';
import type { TmdbMovie } from '../services/tmdb';

interface BooksPageProps {
  initialCategory?: string;
  watchlist: WatchlistItem[];
  watchlistIds: Set<number>;
  isCloudSynced: boolean;
  isProUser?: boolean;
  onRequireUpgrade?: (reason: string) => void;
  onToggleWatchlist: (movie: TmdbMovie) => Promise<'added' | 'removed'>;
  onOpenAccount: () => void;
}

const VALID_CATEGORY_IDS = new Set<string>(BOOK_CATEGORY_TABS.map((t) => t.id));

function normalizeInitialCategory(raw?: string): BookCategoryId {
  if (raw && VALID_CATEGORY_IDS.has(raw)) {
    return raw as BookCategoryId;
  }
  return 'browse';
}

function getFallbackCoverGradient(seed: string): string {
  const palettes = [
    'from-[#10264c] via-[#09152b] to-[#040914]',
    'from-[#1d1c4a] via-[#0e122d] to-[#050814]',
    'from-[#0d2d3a] via-[#071923] to-[#040a11]',
    'from-[#2b193d] via-[#130d24] to-[#060611]',
    'from-[#162b38] via-[#0b1721] to-[#040910]',
    'from-[#2a2214] via-[#14131c] to-[#050811]',
  ];
  let hash = 0;
  for (let i = 0; i < seed.length; i++) {
    hash = (hash * 31 + seed.charCodeAt(i)) >>> 0;
  }
  return palettes[hash % palettes.length];
}

function watchlistItemToBook(item: WatchlistItem): BookItem | null {
  const archivePrefix = 'https://archive.org/services/img/';
  let identifier = '';
  if (item.posterPath && item.posterPath.startsWith(archivePrefix)) {
    identifier = decodeURIComponent(item.posterPath.slice(archivePrefix.length)).trim();
  }
  if (!identifier) return null;

  const enc = encodeURIComponent(identifier);
  return {
    id: `book-${identifier}`,
    numericId: item.movieId,
    identifier,
    title: item.title,
    author: 'Saved in My List',
    year: item.releaseDate ? item.releaseDate.slice(0, 4) : 'Classic',
    category: 'My List',
    language: 'Open Archive',
    languageCode: 'all',
    description: item.overview || 'Saved book from your synced My List shelf.',
    subjects: ['Saved Book'],
    formats: ['PDF', 'EPUB', 'Online Reader'],
    coverUrl: `${archivePrefix}${enc}`,
    readerEmbedUrl: `https://archive.org/embed/${enc}`,
    readerPageUrl: `https://archive.org/details/${enc}/mode/2up`,
    detailsUrl: `https://archive.org/details/${enc}`,
    downloadDirUrl: `https://archive.org/download/${enc}`,
  };
}

interface BookCoverArtworkProps {
  book: BookItem;
  className?: string;
}

/**
 * Resilient book cover image with an editorial typographic fallback whenever
 * an Archive.org record lacks cover artwork or fails to load.
 */
const BookCoverArtwork: React.FC<BookCoverArtworkProps> = React.memo(({ book, className = '' }) => {
  const [imgFailed, setImgFailed] = useState(false);

  useEffect(() => {
    setImgFailed(false);
  }, [book.coverUrl]);

  const gradient = useMemo(() => getFallbackCoverGradient(book.identifier), [book.identifier]);

  if (book.coverUrl && !imgFailed) {
    return (
      <img
        src={book.coverUrl}
        alt={book.title}
        loading="lazy"
        decoding="async"
        referrerPolicy="no-referrer"
        onError={() => setImgFailed(true)}
        className={`h-full w-full object-cover ${className}`}
      />
    );
  }

  return (
    <div
      className={`relative flex h-full w-full flex-col justify-between bg-gradient-to-br ${gradient} p-4 text-left ${className}`}
    >
      <div className="flex items-center justify-between gap-2 text-[10px] font-medium text-sky-300/80">
        <span className="truncate">{book.category}</span>
        <span className="shrink-0 tabular-nums">{book.year}</span>
      </div>
      <div className="my-auto space-y-2 py-2">
        <BookOpen className="h-6 w-6 text-sky-400/75" aria-hidden="true" />
        <p className="line-clamp-4 text-xs font-bold leading-snug text-white sm:text-[13px]">
          {book.title}
        </p>
      </div>
      <p className="truncate border-t border-white/10 pt-2 text-[11px] text-slate-300/85">
        {book.author}
      </p>
    </div>
  );
});
BookCoverArtwork.displayName = 'BookCoverArtwork';

interface BookCoverCardProps {
  book: BookItem;
  inWatchlist: boolean;
  isLocked: boolean;
  onOpen: (book: BookItem, isLocked: boolean) => void;
  onToggleWatchlist: (book: BookItem) => void;
  layout?: 'row' | 'grid';
}

const BookCoverCard: React.FC<BookCoverCardProps> = React.memo(
  ({ book, inWatchlist, isLocked, onOpen, onToggleWatchlist, layout = 'row' }) => {
    return (
      <div
        className={`group relative flex flex-col [content-visibility:auto] ${
          layout === 'row'
            ? 'w-[146px] shrink-0 sm:w-[168px] md:w-[184px] [contain-intrinsic-size:295px]'
            : 'w-full [contain-intrinsic-size:325px]'
        }`}
      >
        <div className="relative aspect-[2/3] w-full overflow-hidden rounded-2xl border border-white/[0.09] bg-[#081226] shadow-md transition-transform duration-200 ease-out will-change-transform group-hover:scale-[1.03] group-hover:border-sky-400/45">
          <button
            type="button"
            onClick={() => onOpen(book, isLocked)}
            aria-label={`Open ${book.title} by ${book.author}`}
            className="block h-full w-full text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400"
          >
            <BookCoverArtwork book={book} />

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

            {/* Hover Read / Unlock Scrim */}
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
                  <BookOpen className="h-5 w-5" aria-hidden="true" />
                )}
              </span>
            </div>
          </button>

          {/* Quick + My List Toggle */}
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onToggleWatchlist(book);
            }}
            aria-label={
              inWatchlist
                ? `Remove ${book.title} from My List`
                : `Add ${book.title} to My List`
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

        {/* Clean Unboxed Title & Metadata (Zero-Pill Discipline) */}
        <button
          type="button"
          onClick={() => onOpen(book, isLocked)}
          className="mt-2.5 rounded-md text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400"
        >
          <p className="truncate text-xs font-semibold text-white transition-colors group-hover:text-sky-300 sm:text-[13px]">
            {book.title}
          </p>
          <p className="mt-0.5 truncate text-[11px] text-slate-300/80">{book.author}</p>
          <div className="mt-0.5 flex items-center gap-1.5 text-[11px] text-slate-400 tabular-nums">
            <span>{book.year}</span>
            <span aria-hidden="true">·</span>
            <span className="truncate text-cyan-300/90">{book.language}</span>
          </div>
        </button>
      </div>
    );
  }
);
BookCoverCard.displayName = 'BookCoverCard';

interface HorizontalBookRowProps {
  title: string;
  subtitle?: string;
  books: BookItem[];
  watchlistIds: Set<number>;
  isBookLocked: (book: BookItem, index: number) => boolean;
  onOpenBook: (book: BookItem, isLocked: boolean) => void;
  onToggleWatchlist: (book: BookItem) => void;
  onViewAll?: () => void;
}

const HorizontalBookRow: React.FC<HorizontalBookRowProps> = React.memo(
  ({
    title,
    subtitle,
    books,
    watchlistIds,
    isBookLocked,
    onOpenBook,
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

    if (books.length === 0) return null;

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
          {books.map((book, idx) => (
            <BookCoverCard
              key={`${title}-${book.identifier}`}
              book={book}
              inWatchlist={watchlistIds.has(book.numericId)}
              isLocked={isBookLocked(book, idx)}
              onOpen={onOpenBook}
              onToggleWatchlist={onToggleWatchlist}
              layout="row"
            />
          ))}
        </div>
      </section>
    );
  }
);
HorizontalBookRow.displayName = 'HorizontalBookRow';

export const BooksPage: React.FC<BooksPageProps> = React.memo(
  ({
    initialCategory,
    watchlist,
    watchlistIds,
    isCloudSynced,
    isProUser = false,
    onRequireUpgrade,
    onToggleWatchlist,
    onOpenAccount,
  }) => {
    const [activeCategory, setActiveCategory] = useState<BookCategoryId>(() =>
      normalizeInitialCategory(initialCategory)
    );
    const [selectedLanguage, setSelectedLanguage] = useState<BookLanguageId>('all');
    const [searchInput, setSearchInput] = useState<string>('');
    const [debouncedQuery, setDebouncedQuery] = useState<string>('');

    // Featured Hero Showcase Carousel
    const [heroIndex, setHeroIndex] = useState<number>(0);

    // Curated Netflix-style horizontal rows
    const [curatedRows, setCuratedRows] = useState<CuratedBookRows>(() => {
      const byCat = (label: string) => CURATED_BOOKS_SEED.filter((b) => b.category === label);
      return {
        featured: CURATED_BOOKS_SEED.slice(0, 12),
        mysteryDetective: byCat('Mystery & Detective'),
        fictionClassics: byCat('Fiction & Classics'),
        scienceTech: byCat('Science & Tech'),
        historyBiography: byCat('History & Biography'),
        kidsFairyTales: byCat('Kids & Fairy Tales'),
        comicsPeriodicals: byCat('Comics & Periodicals'),
      };
    });

    // Dynamic Archive.org paginated catalog grid
    const [catalogBooks, setCatalogBooks] = useState<BookItem[]>(CURATED_BOOKS_SEED);
    const [page, setPage] = useState<number>(1);
    const [totalPages, setTotalPages] = useState<number>(500);
    const [totalFound, setTotalFound] = useState<number>(40000000);
    const [isLoading, setIsLoading] = useState<boolean>(false);
    const [isLoadingMore, setIsLoadingMore] = useState<boolean>(false);
    const [loadError, setLoadError] = useState<string | null>(null);

    // Rich Book Detail & In-App Reader View State
    const [activeBook, setActiveBook] = useState<BookItem | null>(null);
    const [bookMeta, setBookMeta] = useState<BookRichMetadata | null>(null);
    const [isLoadingMeta, setIsLoadingMeta] = useState<boolean>(false);
    const [showReader, setShowReader] = useState<boolean>(false);
    const [showTranslatorReader, setShowTranslatorReader] = useState<boolean>(false);
    const [readerReloadNonce, setReaderReloadNonce] = useState<number>(0);
    const [readerLoaded, setReaderLoaded] = useState<boolean>(false);
    const [readerSlowNotice, setReaderSlowNotice] = useState<boolean>(false);

    const readerAnchorRef = useRef<HTMLDivElement | null>(null);
    const loadMoreSentinelRef = useRef<HTMLDivElement | null>(null);

    // Sync route category shortcuts when navigating from the Navigation Menu
    useEffect(() => {
      if (initialCategory) {
        const nextCat = normalizeInitialCategory(initialCategory);
        setActiveCategory(nextCat);
        setActiveBook(null);
        setShowTranslatorReader(false);
      }
    }, [initialCategory]);

    // 320ms debounced search
    useEffect(() => {
      const timer = window.setTimeout(() => {
        setDebouncedQuery(searchInput.trim());
      }, 320);
      return () => window.clearTimeout(timer);
    }, [searchInput]);

    // Auto-rotate hero book every 9 seconds when on Browse home
    useEffect(() => {
      if (activeBook || activeCategory !== 'browse' || debouncedQuery || selectedLanguage !== 'all') {
        return;
      }
      const timer = window.setInterval(() => {
        setHeroIndex((prev) => (prev + 1) % FEATURED_HERO_BOOKS.length);
      }, 9000);
      return () => window.clearInterval(timer);
    }, [activeBook, activeCategory, debouncedQuery, selectedLanguage]);

    // Fetch live curated horizontal book rows when language changes
    useEffect(() => {
      const controller = new AbortController();
      fetchCuratedBookRows(selectedLanguage, controller.signal)
        .then((rows) => {
          if (!controller.signal.aborted) {
            setCuratedRows(rows);
          }
        })
        .catch(() => {
          // Keep curated seed rows gracefully on network errors
        });
      return () => controller.abort();
    }, [selectedLanguage]);

    // Dynamic Archive.org catalog loader
    const loadBooksPage = useCallback(
      async (targetPage: number, mode: 'replace' | 'append', signal?: AbortSignal) => {
        const queryCategory: BookCategoryId =
          activeCategory === 'browse' || activeCategory === 'my-list' ? 'all' : activeCategory;
        if (mode === 'replace') {
          setIsLoading(true);
          setLoadError(null);
        } else {
          setIsLoadingMore(true);
        }
        try {
          const res = await fetchBooksCatalogPage({
            category: queryCategory,
            language: selectedLanguage,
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
            setCatalogBooks((prev) => {
              const seen = new Set(prev.map((b) => b.identifier));
              return [...prev, ...res.items.filter((b) => !seen.has(b.identifier))];
            });
          } else {
            setCatalogBooks(res.items);
          }
        } catch (err) {
          if ((err as { name?: string })?.name === 'AbortError') return;
          if (mode === 'replace' && catalogBooks.length === 0) {
            setLoadError('Unable to reach Internet Archive right now. Showing curated classics.');
          }
        } finally {
          if (!signal?.aborted) {
            setIsLoading(false);
            setIsLoadingMore(false);
          }
        }
      },
      [activeCategory, selectedLanguage, debouncedQuery, catalogBooks.length]
    );

    useEffect(() => {
      if (activeCategory === 'my-list' && !debouncedQuery) return;
      const controller = new AbortController();
      void loadBooksPage(1, 'replace', controller.signal);
      return () => controller.abort();
      // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [activeCategory, selectedLanguage, debouncedQuery]);

    // Infinite scroll sentinel for the Archive catalog grid
    useEffect(() => {
      const sentinel = loadMoreSentinelRef.current;
      if (!sentinel || activeBook || activeCategory === 'my-list' || page >= totalPages) {
        return;
      }
      const observer = new IntersectionObserver(
        (entries) => {
          const first = entries[0];
          if (first?.isIntersecting && !isLoading && !isLoadingMore && page < totalPages) {
            void loadBooksPage(page + 1, 'append');
          }
        },
        { rootMargin: '280px' }
      );
      observer.observe(sentinel);
      return () => observer.disconnect();
    }, [activeBook, activeCategory, isLoading, isLoadingMore, loadBooksPage, page, totalPages]);

    // Fetch rich Internet Archive metadata + direct PDF/EPUB downloads whenever a book opens
    useEffect(() => {
      if (!activeBook) {
        setBookMeta(null);
        setIsLoadingMeta(false);
        return;
      }
      const controller = new AbortController();
      setIsLoadingMeta(true);
      setBookMeta(null);
      fetchBookMetadataDetails(activeBook.identifier, controller.signal)
        .then((meta) => {
          if (!controller.signal.aborted) {
            setBookMeta(meta);
          }
        })
        .catch(() => {
          // Handled gracefully with default download links
        })
        .finally(() => {
          if (!controller.signal.aborted) setIsLoadingMeta(false);
        });
      return () => controller.abort();
    }, [activeBook]);

    // Slow-load detection on embedded Internet Archive BookReader iframe
    useEffect(() => {
      if (!showReader || !activeBook) {
        setReaderSlowNotice(false);
        return;
      }
      setReaderLoaded(false);
      setReaderSlowNotice(false);
      const timer = window.setTimeout(() => {
        setReaderSlowNotice(true);
      }, 6500);
      return () => window.clearTimeout(timer);
    }, [showReader, activeBook, readerReloadNonce]);

    const isRowIndexLocked = useCallback(
      (_book: BookItem, index: number) => !isProUser && index >= FREE_LIMITS.BOOKS,
      [isProUser]
    );

    const handleOpenBook = useCallback(
      (book: BookItem, locked: boolean, autoOpenReader = false, openTranslator = false) => {
        if (locked) {
          onRequireUpgrade?.(
            `Unlock "${book.title}" and the full Books Library (reading, downloads & auto-translation) with the Rs. 500 Pro / VIP Package (Free plan includes the first ${FREE_LIMITS.BOOKS} books per category).`
          );
          return;
        }
        setActiveBook(book);
        setShowReader(autoOpenReader);
        setShowTranslatorReader(openTranslator);
        setReaderReloadNonce(0);
        window.scrollTo({ top: 0, behavior: 'smooth' });
      },
      [onRequireUpgrade]
    );

    const handleToggleBookWatchlist = useCallback(
      (book: BookItem) => {
        void onToggleWatchlist(bookToTmdbMovie(book));
      },
      [onToggleWatchlist]
    );

    const watchlistBooks = useMemo(
      () =>
        watchlist
          .map(watchlistItemToBook)
          .filter((b): b is BookItem => b !== null),
      [watchlist]
    );

    const activeTabMeta = useMemo(
      () => BOOK_CATEGORY_TABS.find((t) => t.id === activeCategory) || BOOK_CATEGORY_TABS[0],
      [activeCategory]
    );

    const activeLanguageLabel = useMemo(
      () => BOOK_LANGUAGE_OPTIONS.find((l) => l.id === selectedLanguage)?.label || 'All Languages',
      [selectedLanguage]
    );

    const isMyListMode = activeCategory === 'my-list' && !debouncedQuery;
    const isBrowseHome =
      activeCategory === 'browse' && !debouncedQuery && selectedLanguage === 'all';

    // Related books shown underneath the Book Detail view
    const relatedBooks = useMemo(() => {
      if (!activeBook) return [];
      const pool = [
        ...catalogBooks,
        ...curatedRows.featured,
        ...curatedRows.fictionClassics,
        ...curatedRows.mysteryDetective,
        ...curatedRows.scienceTech,
      ];
      const seen = new Set<string>([activeBook.identifier]);
      const out: BookItem[] = [];
      for (const b of pool) {
        if (seen.has(b.identifier)) continue;
        seen.add(b.identifier);
        out.push(b);
        if (out.length >= 16) break;
      }
      return out;
    }, [activeBook, catalogBooks, curatedRows]);

    // =========================================================================
    // RICH BOOK DETAIL & IN-APP READER VIEW
    // =========================================================================
    if (activeBook) {
      const inWatchlist = watchlistIds.has(activeBook.numericId);
      const displayDescription = bookMeta?.description || activeBook.description;
      const displayLanguage = bookMeta?.language || activeBook.language;
      const displaySubjects =
        bookMeta && bookMeta.subjects.length > 0 ? bookMeta.subjects : activeBook.subjects;
      const downloadLinks =
        bookMeta && bookMeta.downloads.length > 0
          ? bookMeta.downloads
          : [
              {
                format: 'Archive',
                label: 'All Archive Downloads',
                url: activeBook.downloadDirUrl,
              },
            ];

      // Dedicated Full-Page Read & Auto-Translate Reader View
      if (showTranslatorReader) {
        return (
          <BookReaderTranslatorView
            book={activeBook}
            metadata={bookMeta}
            onBack={() => {
              setShowTranslatorReader(false);
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
          />
        );
      }

      return (
        <div className="space-y-8">
          {/* Top Navigation Bar */}
          <div className="flex flex-wrap items-center justify-between gap-3">
            <button
              type="button"
              onClick={() => {
                setActiveBook(null);
                setShowReader(false);
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              className="inline-flex h-10 items-center gap-2 rounded-xl border border-white/12 bg-white/[0.05] px-4 text-xs font-semibold text-slate-100 transition-colors hover:border-sky-400/45 hover:bg-white/10"
            >
              <ArrowLeft className="h-4 w-4" aria-hidden="true" />
              <span>Back to Books</span>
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

          {/* Rich Book Detail Hero Card */}
          <section className="relative overflow-hidden rounded-3xl border border-sky-400/25 bg-[#060d1f] shadow-[0_24px_64px_-24px_rgba(14,165,233,0.35)]">
            <div
              className="pointer-events-none absolute inset-0 bg-gradient-to-br from-sky-950/50 via-[#060d1f]/90 to-[#040814]"
              aria-hidden="true"
            />

            <div className="relative z-10 grid gap-6 p-6 sm:p-8 lg:grid-cols-[220px_1fr] lg:items-start lg:gap-8">
              {/* Book Cover */}
              <div className="mx-auto w-[176px] shrink-0 overflow-hidden rounded-2xl border border-white/15 bg-[#081226] shadow-2xl sm:w-[200px] lg:mx-0 lg:w-[220px]">
                <div className="aspect-[2/3] w-full">
                  <BookCoverArtwork book={activeBook} />
                </div>
              </div>

              {/* Metadata + Primary Actions */}
              <div className="min-w-0 space-y-4">
                {/* Unboxed Metadata Line */}
                <div className="flex flex-wrap items-center gap-2 text-xs font-medium text-slate-300 tabular-nums">
                  <span className="font-semibold text-emerald-300">Internet Archive Library</span>
                  <span aria-hidden="true">·</span>
                  <span>{activeBook.category}</span>
                  <span aria-hidden="true">·</span>
                  <span>{activeBook.year}</span>
                  <span aria-hidden="true">·</span>
                  <span className="text-cyan-300">{displayLanguage}</span>
                  {bookMeta?.pageCount && (
                    <>
                      <span aria-hidden="true">·</span>
                      <span>{bookMeta.pageCount.toLocaleString()} pages</span>
                    </>
                  )}
                </div>

                <div>
                  <h1 className="text-2xl font-bold tracking-tight text-white sm:text-3xl lg:text-4xl [text-wrap:balance]">
                    {activeBook.title}
                  </h1>
                  <p className="mt-1.5 text-sm font-medium text-sky-300">
                    By {activeBook.author}
                  </p>
                </div>

                <p className="max-w-3xl text-sm leading-relaxed text-slate-200/90">
                  {displayDescription}
                </p>

                {/* Primary Actions: Read & Auto-Translate, Embedded Reader, Download, + My List, Open on Archive.org */}
                <div className="flex flex-wrap items-center gap-3 pt-1">
                  <button
                    type="button"
                    onClick={() => {
                      setShowTranslatorReader(true);
                      window.scrollTo({ top: 0, behavior: 'smooth' });
                    }}
                    className="inline-flex h-11 items-center gap-2 rounded-xl bg-gradient-to-r from-sky-400 to-cyan-400 px-5 text-sm font-bold text-slate-950 shadow-[0_0_24px_rgba(56,189,248,0.45)] transition-opacity hover:opacity-95 whitespace-nowrap"
                  >
                    <Languages className="h-4 w-4" aria-hidden="true" />
                    <span>Read &amp; Auto-Translate</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      setShowReader(true);
                      window.setTimeout(() => {
                        readerAnchorRef.current?.scrollIntoView({
                          behavior: 'smooth',
                          block: 'start',
                        });
                      }, 80);
                    }}
                    className="inline-flex h-11 items-center gap-2 rounded-xl border border-sky-400/45 bg-sky-500/15 px-4 text-sm font-semibold text-sky-100 transition-colors hover:border-sky-300 hover:bg-sky-500/25 hover:text-white whitespace-nowrap"
                  >
                    <BookOpen className="h-4 w-4 text-sky-300" aria-hidden="true" />
                    <span>{showReader ? 'Jump to BookReader' : 'Scanned Reader'}</span>
                  </button>

                  <a
                    href={downloadLinks[0].url}
                    target="_blank"
                    rel="noopener noreferrer"
                    download
                    className="inline-flex h-11 items-center gap-2 rounded-xl border border-emerald-400/50 bg-emerald-500/18 px-4 text-sm font-semibold text-emerald-100 transition-colors hover:border-emerald-300 hover:bg-emerald-500/28 hover:text-white whitespace-nowrap"
                  >
                    <Download className="h-4 w-4 text-emerald-300" aria-hidden="true" />
                    <span>
                      {downloadLinks[0].format !== 'Archive'
                        ? `Download ${downloadLinks[0].format}`
                        : 'Download Options'}
                    </span>
                  </a>

                  <button
                    type="button"
                    onClick={() => handleToggleBookWatchlist(activeBook)}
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
                    href={activeBook.readerPageUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex h-11 items-center gap-2 rounded-xl border border-cyan-400/40 bg-cyan-500/12 px-4 text-sm font-semibold text-cyan-200 transition-colors hover:border-cyan-300 hover:bg-cyan-500/22 hover:text-white whitespace-nowrap"
                  >
                    <span>Open on Archive.org</span>
                    <ExternalLink className="h-4 w-4" aria-hidden="true" />
                  </a>
                </div>
              </div>
            </div>
          </section>

          {/* Inline Embedded BookReader Theater */}
          {showReader && (
            <section
              ref={readerAnchorRef}
              aria-label={`Book Reader for ${activeBook.title}`}
              className="space-y-3"
            >
              <div className="flex flex-wrap items-center justify-between gap-2.5 rounded-2xl border border-white/[0.09] bg-[#071022]/90 px-4 py-3">
                <div className="min-w-0">
                  <h2 className="truncate text-sm font-bold text-white">
                    In-App Book Reader · {activeBook.title}
                  </h2>
                  <p className="text-xs text-slate-400">
                    Powered by Internet Archive BookReader · Use Open in New Tab if external
                    framing is restricted
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setReaderReloadNonce((n) => n + 1)}
                    className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-white/12 bg-white/[0.05] px-3 text-xs font-semibold text-slate-200 transition-colors hover:border-sky-400/50 hover:text-white whitespace-nowrap"
                  >
                    <RefreshCw className="h-3.5 w-3.5 text-sky-300" aria-hidden="true" />
                    <span>Reload Reader</span>
                  </button>

                  <a
                    href={activeBook.readerPageUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-cyan-400/40 bg-cyan-500/15 px-3.5 text-xs font-bold text-cyan-200 transition-colors hover:border-cyan-300/70 hover:bg-cyan-500/25 hover:text-white whitespace-nowrap"
                  >
                    <span>Open Reader in New Tab</span>
                    <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                  </a>

                  <button
                    type="button"
                    onClick={() => setShowReader(false)}
                    className="inline-flex h-8 items-center gap-1 rounded-lg border border-white/12 bg-white/[0.04] px-2.5 text-xs font-semibold text-slate-300 hover:border-rose-400/50 hover:text-white"
                  >
                    <X className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Hide</span>
                  </button>
                </div>
              </div>

              <div className="overflow-hidden rounded-3xl border border-sky-400/35 bg-[#050b18] shadow-[0_24px_64px_-22px_rgba(14,165,233,0.35)]">
                <iframe
                  key={`reader-${activeBook.identifier}-${readerReloadNonce}`}
                  src={activeBook.readerEmbedUrl}
                  title={`Read ${activeBook.title}`}
                  onLoad={() => {
                    setReaderLoaded(true);
                    setReaderSlowNotice(false);
                  }}
                  allowFullScreen
                  referrerPolicy="strict-origin-when-cross-origin"
                  className="h-[580px] w-full border-0 bg-[#050b18] sm:h-[720px]"
                />
              </div>

              {readerSlowNotice && !readerLoaded && (
                <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-amber-400/30 bg-amber-500/10 px-4 py-2.5 text-xs text-amber-100">
                  <span className="inline-flex items-center gap-2">
                    <AlertCircle className="h-4 w-4 shrink-0 text-amber-300" aria-hidden="true" />
                    <span>
                      Reader taking a moment or restricted to Archive.org login? Open the full
                      BookReader directly in a new tab.
                    </span>
                  </span>
                  <a
                    href={activeBook.readerPageUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 font-bold text-cyan-300 hover:text-white whitespace-nowrap"
                  >
                    <span>Open in New Tab</span>
                    <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                  </a>
                </div>
              )}
            </section>
          )}

          {/* Archival Metadata Grid + Direct Download Links */}
          <section className="grid gap-6 lg:grid-cols-2">
            {/* Editorial Metadata Definition List */}
            <div className="rounded-3xl border border-white/[0.08] bg-[#071022]/85 p-5 sm:p-6">
              <h2 className="text-base font-bold tracking-tight text-white">Book Metadata</h2>
              <dl className="mt-4 divide-y divide-white/[0.07] text-xs sm:text-sm">
                <div className="flex items-start justify-between gap-4 py-2.5">
                  <dt className="shrink-0 text-slate-400">Author / Creator</dt>
                  <dd className="text-right font-medium text-white">{activeBook.author}</dd>
                </div>
                <div className="flex items-start justify-between gap-4 py-2.5">
                  <dt className="shrink-0 text-slate-400">Publication Year</dt>
                  <dd className="text-right font-medium text-white tabular-nums">
                    {activeBook.year}
                  </dd>
                </div>
                <div className="flex items-start justify-between gap-4 py-2.5">
                  <dt className="shrink-0 text-slate-400">Language</dt>
                  <dd className="text-right font-medium text-cyan-300">{displayLanguage}</dd>
                </div>
                <div className="flex items-start justify-between gap-4 py-2.5">
                  <dt className="shrink-0 text-slate-400">Category / Subjects</dt>
                  <dd className="text-right font-medium text-slate-200">
                    {displaySubjects.slice(0, 5).join(' · ') || activeBook.category}
                  </dd>
                </div>
                {bookMeta?.publisher && (
                  <div className="flex items-start justify-between gap-4 py-2.5">
                    <dt className="shrink-0 text-slate-400">Publisher</dt>
                    <dd className="text-right font-medium text-slate-200">{bookMeta.publisher}</dd>
                  </div>
                )}
                {bookMeta?.pageCount && (
                  <div className="flex items-start justify-between gap-4 py-2.5">
                    <dt className="shrink-0 text-slate-400">Page Count</dt>
                    <dd className="text-right font-medium text-white tabular-nums">
                      {bookMeta.pageCount.toLocaleString()} pages
                    </dd>
                  </div>
                )}
                {bookMeta?.isbn && (
                  <div className="flex items-start justify-between gap-4 py-2.5">
                    <dt className="shrink-0 text-slate-400">ISBN</dt>
                    <dd className="text-right font-mono text-xs text-slate-200">{bookMeta.isbn}</dd>
                  </div>
                )}
                <div className="flex items-start justify-between gap-4 py-2.5">
                  <dt className="shrink-0 text-slate-400">Archive Identifier</dt>
                  <dd className="truncate text-right font-mono text-xs text-sky-300">
                    {activeBook.identifier}
                  </dd>
                </div>
              </dl>
            </div>

            {/* Direct Downloads & Reader Links */}
            <div className="rounded-3xl border border-white/[0.08] bg-[#071022]/85 p-5 sm:p-6">
              <div className="flex items-center justify-between gap-2">
                <div>
                  <h2 className="text-base font-bold tracking-tight text-white">
                    Available Formats &amp; Downloads
                  </h2>
                  <p className="mt-0.5 text-xs text-slate-400">
                    Direct public-domain files hosted on archive.org
                  </p>
                </div>
                {isLoadingMeta && (
                  <span className="inline-flex items-center gap-1.5 text-xs text-sky-300">
                    <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
                    <span>Checking files…</span>
                  </span>
                )}
              </div>

              {bookMeta?.isBorrowOnly && (
                <p className="mt-3 rounded-xl border border-amber-400/30 bg-amber-500/10 px-3.5 py-2 text-xs text-amber-200">
                  This edition is part of the Internet Archive controlled lending library. Use the
                  BookReader or Archive.org page to read or borrow it.
                </p>
              )}

              <p className="mt-3 rounded-xl border border-white/[0.08] bg-[#050b18]/75 px-3.5 py-2 text-[11px] text-slate-400">
                Files open directly from Internet Archive in a new tab for safe cross-origin
                downloading. If a direct file link is restricted, use{' '}
                <strong className="text-slate-200">All Download Formats</strong> or{' '}
                <strong className="text-slate-200">Open on Archive.org</strong>.
              </p>

              <div className="mt-4 grid gap-2.5 sm:grid-cols-2">
                {downloadLinks.map((dl) => (
                  <a
                    key={`${dl.format}-${dl.url}`}
                    href={dl.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center justify-between gap-3 rounded-xl border border-white/10 bg-[#050b18]/90 px-4 py-3 transition-colors hover:border-emerald-400/50 hover:bg-emerald-500/10"
                  >
                    <div className="flex min-w-0 items-center gap-2.5">
                      <FileText
                        className="h-4 w-4 shrink-0 text-emerald-300"
                        aria-hidden="true"
                      />
                      <div className="min-w-0">
                        <p className="truncate text-xs font-bold text-white">{dl.label}</p>
                        <p className="text-[11px] text-slate-400 tabular-nums">
                          {dl.sizeLabel ? `${dl.format} · ${dl.sizeLabel}` : dl.format}
                        </p>
                      </div>
                    </div>
                    <Download className="h-4 w-4 shrink-0 text-slate-400" aria-hidden="true" />
                  </a>
                ))}

                <a
                  href={activeBook.detailsUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center justify-between gap-3 rounded-xl border border-white/10 bg-[#050b18]/90 px-4 py-3 transition-colors hover:border-sky-400/50 hover:bg-sky-500/10"
                >
                  <div className="flex min-w-0 items-center gap-2.5">
                    <Globe className="h-4 w-4 shrink-0 text-sky-300" aria-hidden="true" />
                    <div className="min-w-0">
                      <p className="truncate text-xs font-bold text-white">Archive Item Page</p>
                      <p className="text-[11px] text-slate-400">Full catalog &amp; citations</p>
                    </div>
                  </div>
                  <ExternalLink className="h-4 w-4 shrink-0 text-slate-400" aria-hidden="true" />
                </a>
              </div>
            </div>
          </section>

          {/* Related Books Horizontal Row */}
          {relatedBooks.length > 0 && (
            <HorizontalBookRow
              title="More Books to Explore"
              subtitle="Continue reading across classic & open-access titles"
              books={relatedBooks}
              watchlistIds={watchlistIds}
              isBookLocked={isRowIndexLocked}
              onOpenBook={(book, locked) => handleOpenBook(book, locked, false)}
              onToggleWatchlist={handleToggleBookWatchlist}
            />
          )}
        </div>
      );
    }

    // =========================================================================
    // BROWSE MODE — NETFLIX-STYLE BOOKS HUB
    // =========================================================================
    const featuredBook = FEATURED_HERO_BOOKS[heroIndex] || FEATURED_HERO_BOOKS[0];
    const featuredInList = featuredBook ? watchlistIds.has(featuredBook.numericId) : false;

    return (
      <div className="space-y-8">
        {/* 1. Featured Books Showcase Hero Banner */}
        {isBrowseHome && featuredBook && (
          <section
            aria-label="Featured Book"
            className="relative overflow-hidden rounded-3xl border border-sky-400/25 bg-[#060d1f] shadow-[0_24px_64px_-24px_rgba(14,165,233,0.35)]"
          >
            {/* Ambient blurred cover backdrop + WCAG AA multi-stop scrim */}
            <img
              src={featuredBook.coverUrl}
              alt=""
              aria-hidden="true"
              referrerPolicy="no-referrer"
              onError={(e) => {
                (e.currentTarget as HTMLImageElement).style.display = 'none';
              }}
              className="pointer-events-none absolute inset-0 h-full w-full scale-110 object-cover opacity-25 blur-2xl"
            />
            <div
              className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#040814] via-[#040814]/72 to-[#040814]/35"
              aria-hidden="true"
            />
            <div
              className="pointer-events-none absolute inset-0 bg-gradient-to-r from-[#040814]/95 via-[#040814]/80 to-[#040814]/45"
              aria-hidden="true"
            />

            <div className="relative z-10 flex min-h-[380px] flex-col justify-between p-6 sm:min-h-[440px] sm:p-10 lg:min-h-[470px]">
              <div className="grid items-center gap-8 md:grid-cols-[1fr_200px] lg:grid-cols-[1fr_230px]">
                <div className="max-w-2xl space-y-3.5">
                  {/* Unboxed Metadata Line */}
                  <div className="flex flex-wrap items-center gap-2 text-xs font-medium text-slate-300 tabular-nums">
                    <span className="font-semibold text-emerald-300">
                      Featured Book · Open Digital Library
                    </span>
                    <span aria-hidden="true">·</span>
                    <span>{featuredBook.year}</span>
                    <span aria-hidden="true">·</span>
                    <span className="text-cyan-300">{featuredBook.language}</span>
                    <span aria-hidden="true">·</span>
                    <span>{featuredBook.category}</span>
                  </div>

                  <div>
                    <h1 className="text-3xl font-bold tracking-tight text-white sm:text-4xl lg:text-5xl [text-wrap:balance]">
                      {featuredBook.title}
                    </h1>
                    <p className="mt-1.5 text-sm font-medium text-sky-300">
                      By {featuredBook.author}
                    </p>
                  </div>

                  <p className="line-clamp-3 max-w-xl text-sm leading-relaxed text-slate-200/90 sm:text-[15px]">
                    {featuredBook.description}
                  </p>

                  {/* Primary Action Buttons */}
                  <div className="flex flex-wrap items-center gap-3 pt-1">
                    <button
                      type="button"
                      onClick={() => handleOpenBook(featuredBook, false, false, true)}
                      className="inline-flex h-11 items-center gap-2 rounded-xl bg-gradient-to-r from-sky-400 to-cyan-400 px-5 text-sm font-bold text-slate-950 shadow-[0_0_24px_rgba(56,189,248,0.45)] transition-opacity hover:opacity-95 whitespace-nowrap"
                    >
                      <Languages className="h-4 w-4" aria-hidden="true" />
                      <span>Read &amp; Auto-Translate</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => handleOpenBook(featuredBook, false, false, false)}
                      className="inline-flex h-11 items-center gap-2 rounded-xl border border-white/20 bg-white/[0.08] px-4 text-sm font-semibold text-white transition-colors hover:border-sky-400/50 hover:bg-white/[0.14] whitespace-nowrap"
                    >
                      <Download className="h-4 w-4 text-emerald-300" aria-hidden="true" />
                      <span>Details &amp; Download</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => handleToggleBookWatchlist(featuredBook)}
                      className={`inline-flex h-11 items-center gap-2 rounded-xl border px-4 text-sm font-semibold transition-colors whitespace-nowrap ${
                        featuredInList
                          ? 'border-emerald-400/60 bg-emerald-500/20 text-emerald-100 hover:bg-emerald-500/30'
                          : 'border-white/20 bg-white/[0.06] text-white hover:border-sky-400/50 hover:bg-white/[0.12]'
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

                {/* Crisp Vertical Book Cover Spotlight on Desktop */}
                <button
                  type="button"
                  onClick={() => handleOpenBook(featuredBook, false, false)}
                  aria-label={`Inspect ${featuredBook.title}`}
                  className="hidden aspect-[2/3] w-full overflow-hidden rounded-2xl border border-sky-400/30 bg-[#081226] shadow-[0_24px_48px_-14px_rgba(0,0,0,0.85)] transition-transform duration-200 hover:scale-[1.03] md:block"
                >
                  <BookCoverArtwork book={featuredBook} />
                </button>
              </div>

              {/* Hero Carousel Controls */}
              {FEATURED_HERO_BOOKS.length > 1 && (
                <div className="mt-6 flex items-center justify-between gap-4">
                  <div className="flex items-center gap-1.5">
                    {FEATURED_HERO_BOOKS.map((book, idx) => (
                      <button
                        key={book.identifier}
                        type="button"
                        onClick={() => setHeroIndex(idx)}
                        aria-label={`Show featured book ${book.title}`}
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
                            (prev - 1 + FEATURED_HERO_BOOKS.length) % FEATURED_HERO_BOOKS.length
                        )
                      }
                      aria-label="Previous featured book"
                      className="flex h-8 w-8 items-center justify-center rounded-xl border border-white/15 bg-black/45 text-white hover:border-sky-400/50 hover:bg-black/70"
                    >
                      <ChevronLeft className="h-4 w-4" aria-hidden="true" />
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        setHeroIndex((prev) => (prev + 1) % FEATURED_HERO_BOOKS.length)
                      }
                      aria-label="Next featured book"
                      className="flex h-8 w-8 items-center justify-center rounded-xl border border-white/15 bg-black/45 text-white hover:border-sky-400/50 hover:bg-black/70"
                    >
                      <ChevronRight className="h-4 w-4" aria-hidden="true" />
                    </button>
                  </div>
                </div>
              )}
            </div>
          </section>
        )}

        {/* 2. Search Bar, Language Selector, My List & Category Filter Tabs */}
        <section
          aria-label="Search and filter books"
          className="space-y-4 rounded-3xl border border-white/[0.08] bg-[#071022]/85 p-4 backdrop-blur-md sm:p-5"
        >
          <div className="flex flex-col gap-3 lg:flex-row lg:items-center">
            {/* Instant Search Bar */}
            <div className="relative flex-1">
              <Search
                className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-400"
                aria-hidden="true"
              />
              <input
                type="search"
                value={searchInput}
                onChange={(e) => setSearchInput(e.target.value)}
                placeholder="Search millions of Archive.org books (Sherlock Holmes, Jules Verne, Astronomy, Sinhala, Comics)…"
                aria-label="Search books"
                className="h-11 w-full rounded-xl border border-white/12 bg-[#050b18] pr-10 pl-10 text-sm text-white placeholder-slate-500 transition-colors focus:border-sky-400 focus:outline-none"
              />
              {searchInput && (
                <button
                  type="button"
                  onClick={() => setSearchInput('')}
                  aria-label="Clear book search"
                  className="absolute top-1/2 right-2.5 flex h-7 w-7 -translate-y-1/2 items-center justify-center rounded-lg text-slate-400 hover:bg-white/10 hover:text-white"
                >
                  <X className="h-4 w-4" aria-hidden="true" />
                </button>
              )}
            </div>

            {/* Language Filter + My List + Firebase Cloud Sync */}
            <div className="flex flex-wrap items-center gap-2">
              <label className="relative inline-flex h-11 items-center rounded-xl border border-white/12 bg-[#050b18] px-3 text-xs text-slate-200 focus-within:border-sky-400">
                <Globe className="mr-2 h-4 w-4 shrink-0 text-cyan-300" aria-hidden="true" />
                <span className="sr-only">Filter by book language</span>
                <select
                  value={selectedLanguage}
                  onChange={(e) => setSelectedLanguage(e.target.value as BookLanguageId)}
                  aria-label="Language filter"
                  className="bg-transparent pr-1 text-xs font-semibold text-white focus:outline-none"
                >
                  {BOOK_LANGUAGE_OPTIONS.map((lang) => (
                    <option
                      key={lang.id}
                      value={lang.id}
                      className="bg-[#071022] text-white"
                    >
                      {lang.label}
                    </option>
                  ))}
                </select>
              </label>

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
                  {watchlistBooks.length}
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
            {BOOK_CATEGORY_TABS.map((tab) => {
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
          <section aria-label="My Saved Books" className="space-y-4">
            <div className="flex flex-wrap items-end justify-between gap-2">
              <div>
                <h2 className="text-lg font-bold tracking-tight text-white">My Saved Books</h2>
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

            {watchlistBooks.length === 0 ? (
              <div className="flex flex-col items-center justify-center rounded-3xl border border-white/[0.08] bg-[#071022]/80 px-6 py-16 text-center">
                <Bookmark className="h-9 w-9 text-slate-500" aria-hidden="true" />
                <p className="mt-3 text-base font-bold text-white">No saved books yet</p>
                <p className="mt-1 max-w-md text-xs text-slate-400">
                  Tap the + button on any book cover or detail page to build your personal digital
                  reading shelf.
                </p>
                <button
                  type="button"
                  onClick={() => setActiveCategory('browse')}
                  className="mt-5 inline-flex h-10 items-center rounded-xl bg-sky-500 px-5 text-xs font-bold text-slate-950 hover:bg-sky-400"
                >
                  Explore Books
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6">
                {watchlistBooks.map((book, idx) => (
                  <BookCoverCard
                    key={`wl-${book.identifier}`}
                    book={book}
                    inWatchlist={watchlistIds.has(book.numericId)}
                    isLocked={isRowIndexLocked(book, idx)}
                    onOpen={(item, locked) => handleOpenBook(item, locked, false)}
                    onToggleWatchlist={handleToggleBookWatchlist}
                    layout="grid"
                  />
                ))}
              </div>
            )}
          </section>
        ) : (
          <div className="space-y-9">
            {/* Netflix-Style Curated Horizontal Book Rows (Browse Home) */}
            {isBrowseHome && (
              <div className="space-y-8">
                {watchlistBooks.length > 0 && (
                  <HorizontalBookRow
                    title="My Reading Shelf"
                    subtitle={
                      isCloudSynced
                        ? 'Synced live with your Firebase account'
                        : 'Saved on this device'
                    }
                    books={watchlistBooks}
                    watchlistIds={watchlistIds}
                    isBookLocked={isRowIndexLocked}
                    onOpenBook={(item, locked) => handleOpenBook(item, locked, false)}
                    onToggleWatchlist={handleToggleBookWatchlist}
                    onViewAll={() => setActiveCategory('my-list')}
                  />
                )}

                <HorizontalBookRow
                  title="Trending & Featured Books"
                  subtitle="Iconic public-domain masterpieces ready to read & download"
                  books={curatedRows.featured}
                  watchlistIds={watchlistIds}
                  isBookLocked={isRowIndexLocked}
                  onOpenBook={(item, locked) => handleOpenBook(item, locked, false)}
                  onToggleWatchlist={handleToggleBookWatchlist}
                  onViewAll={() => setActiveCategory('all')}
                />

                <HorizontalBookRow
                  title="Mystery & Detective"
                  subtitle="Sherlock Holmes, crime mysteries, gothic suspense & classic thrillers"
                  books={curatedRows.mysteryDetective}
                  watchlistIds={watchlistIds}
                  isBookLocked={isRowIndexLocked}
                  onOpenBook={(item, locked) => handleOpenBook(item, locked, false)}
                  onToggleWatchlist={handleToggleBookWatchlist}
                  onViewAll={() => setActiveCategory('mystery-detective')}
                />

                <HorizontalBookRow
                  title="Fiction & Classics"
                  subtitle="Celebrated world novels, timeless literature & classic fiction"
                  books={curatedRows.fictionClassics}
                  watchlistIds={watchlistIds}
                  isBookLocked={isRowIndexLocked}
                  onOpenBook={(item, locked) => handleOpenBook(item, locked, false)}
                  onToggleWatchlist={handleToggleBookWatchlist}
                  onViewAll={() => setActiveCategory('fiction-classics')}
                />

                <HorizontalBookRow
                  title="Science & Tech"
                  subtitle="Physics, astronomy, computing, engineering & scientific discovery"
                  books={curatedRows.scienceTech}
                  watchlistIds={watchlistIds}
                  isBookLocked={isRowIndexLocked}
                  onOpenBook={(item, locked) => handleOpenBook(item, locked, false)}
                  onToggleWatchlist={handleToggleBookWatchlist}
                  onViewAll={() => setActiveCategory('science-tech')}
                />

                <HorizontalBookRow
                  title="History & Biography"
                  subtitle="World civilizations, historical chronicles, strategy & biographies"
                  books={curatedRows.historyBiography}
                  watchlistIds={watchlistIds}
                  isBookLocked={isRowIndexLocked}
                  onOpenBook={(item, locked) => handleOpenBook(item, locked, false)}
                  onToggleWatchlist={handleToggleBookWatchlist}
                  onViewAll={() => setActiveCategory('history-biography')}
                />

                <HorizontalBookRow
                  title="Kids & Fairy Tales"
                  subtitle="Illustrated fables, fairy tales & beloved children’s storybooks"
                  books={curatedRows.kidsFairyTales}
                  watchlistIds={watchlistIds}
                  isBookLocked={isRowIndexLocked}
                  onOpenBook={(item, locked) => handleOpenBook(item, locked, false)}
                  onToggleWatchlist={handleToggleBookWatchlist}
                  onViewAll={() => setActiveCategory('kids-fairy-tales')}
                />

                <HorizontalBookRow
                  title="Comics & Periodicals"
                  subtitle="Golden Age public-domain comics, pulp magazines & vintage issues"
                  books={curatedRows.comicsPeriodicals}
                  watchlistIds={watchlistIds}
                  isBookLocked={isRowIndexLocked}
                  onOpenBook={(item, locked) => handleOpenBook(item, locked, false)}
                  onToggleWatchlist={handleToggleBookWatchlist}
                  onViewAll={() => setActiveCategory('comics-periodicals')}
                />
              </div>
            )}

            {/* Dynamic Internet Archive Books Catalog Grid with Pagination & Load More */}
            <section aria-label="Dynamic Internet Archive Books Catalog" className="space-y-4">
              <div className="flex flex-wrap items-end justify-between gap-3">
                <div>
                  <h2 className="text-base font-bold tracking-tight text-white sm:text-lg">
                    {debouncedQuery
                      ? `Search Results for “${debouncedQuery}”`
                      : isBrowseHome
                        ? 'Open Archive Digital Library'
                        : activeTabMeta.label}
                  </h2>
                  <p className="text-xs text-slate-400 tabular-nums">
                    {isLoading
                      ? `Querying Internet Archive (${activeLanguageLabel})…`
                      : `${totalFound.toLocaleString()}+ books indexed · ${activeLanguageLabel} · Page ${page} of ${totalPages.toLocaleString()}`}
                  </p>
                </div>

                {!isLoading && totalPages > 1 && (
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      disabled={page <= 1}
                      onClick={() => void loadBooksPage(Math.max(1, page - 1), 'replace')}
                      className="inline-flex h-8 items-center gap-1 rounded-lg border border-white/12 bg-white/[0.04] px-3 text-xs font-semibold text-slate-200 transition-colors hover:border-sky-400/50 hover:text-white disabled:opacity-40"
                    >
                      <ChevronLeft className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Prev</span>
                    </button>
                    <button
                      type="button"
                      disabled={page >= totalPages}
                      onClick={() => void loadBooksPage(Math.min(totalPages, page + 1), 'replace')}
                      className="inline-flex h-8 items-center gap-1 rounded-lg border border-white/12 bg-white/[0.04] px-3 text-xs font-semibold text-slate-200 transition-colors hover:border-sky-400/50 hover:text-white disabled:opacity-40"
                    >
                      <span>Next</span>
                      <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
                    </button>
                  </div>
                )}
              </div>

              {loadError && (
                <div className="rounded-2xl border border-amber-400/30 bg-amber-500/10 px-4 py-3 text-xs text-amber-200">
                  {loadError}
                </div>
              )}

              {isLoading ? (
                <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6">
                  {Array.from({ length: 12 }).map((_, i) => (
                    <div key={i} className="space-y-2">
                      <div className="aspect-[2/3] w-full animate-pulse rounded-2xl bg-white/[0.06]" />
                      <div className="h-3.5 w-3/4 animate-pulse rounded bg-white/[0.06]" />
                      <div className="h-3 w-1/2 animate-pulse rounded bg-white/[0.04]" />
                    </div>
                  ))}
                </div>
              ) : catalogBooks.length === 0 ? (
                <div className="flex flex-col items-center justify-center rounded-3xl border border-white/[0.08] bg-[#071022]/80 px-6 py-16 text-center">
                  <BookOpen className="h-9 w-9 text-slate-500" aria-hidden="true" />
                  <p className="mt-3 text-base font-bold text-white">No matching books found</p>
                  <p className="mt-1 text-xs text-slate-400">
                    Try another search term, switch language back to All Languages, or browse all
                    categories.
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      setSearchInput('');
                      setDebouncedQuery('');
                      setSelectedLanguage('all');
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
                    {catalogBooks.map((book, idx) => (
                      <BookCoverCard
                        key={`grid-${book.identifier}`}
                        book={book}
                        inWatchlist={watchlistIds.has(book.numericId)}
                        isLocked={isRowIndexLocked(book, idx)}
                        onOpen={(item, locked) => handleOpenBook(item, locked, false)}
                        onToggleWatchlist={handleToggleBookWatchlist}
                        layout="grid"
                      />
                    ))}
                  </div>

                  {/* Pagination & Infinite Scroll Load More */}
                  {page < totalPages && (
                    <div ref={loadMoreSentinelRef} className="flex justify-center pt-4">
                      <button
                        type="button"
                        onClick={() => void loadBooksPage(page + 1, 'append')}
                        disabled={isLoadingMore}
                        className="inline-flex h-10 items-center gap-2 rounded-xl border border-white/14 bg-white/[0.06] px-6 text-xs font-semibold text-white transition-colors hover:border-sky-400/45 hover:bg-white/[0.12] disabled:opacity-60"
                      >
                        {isLoadingMore && (
                          <RefreshCw className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
                        )}
                        <span>
                          {isLoadingMore
                            ? 'Loading more books…'
                            : `Load More Books (Page ${page + 1} of ${totalPages.toLocaleString()})`}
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

BooksPage.displayName = 'BooksPage';
