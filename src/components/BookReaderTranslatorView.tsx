import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertCircle,
  ArrowLeft,
  BookOpen,
  ChevronLeft,
  ChevronRight,
  Columns2,
  ExternalLink,
  Globe,
  Languages,
  Loader2,
  Maximize,
  Minimize,
  RefreshCw,
  Type,
} from 'lucide-react';
import type { BookItem, BookRichMetadata } from '../services/booksCatalog';
import {
  fetchBookPlainText,
  READER_TARGET_LANGUAGES,
  translateBookPage,
  type LoadedBookText,
  type TranslatedPageResult,
} from '../services/bookTranslator';

interface BookReaderTranslatorViewProps {
  book: BookItem;
  metadata: BookRichMetadata | null;
  onBack: () => void;
}

type ReaderViewMode = 'translated' | 'original' | 'bilingual';
type ReaderTheme = 'neon-dark' | 'midnight' | 'sepia';

export const BookReaderTranslatorView: React.FC<BookReaderTranslatorViewProps> = ({
  book,
  metadata,
  onBack,
}) => {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const contentTopRef = useRef<HTMLDivElement | null>(null);

  const [loadedText, setLoadedText] = useState<LoadedBookText | null>(null);
  const [isLoadingText, setIsLoadingText] = useState<boolean>(true);
  const [fallbackToEmbed, setFallbackToEmbed] = useState<boolean>(false);
  const [reloadNonce, setReloadNonce] = useState<number>(0);

  // Page & Reader Controls
  const [pageIndex, setPageIndex] = useState<number>(0);
  const [targetLang, setTargetLang] = useState<string>('si');
  const [viewMode, setViewMode] = useState<ReaderViewMode>('translated');
  const [fontSizePx, setFontSizePx] = useState<number>(17);
  const [readerTheme, setReaderTheme] = useState<ReaderTheme>('neon-dark');

  // Translation State for Active Page
  const [translatedPage, setTranslatedPage] = useState<TranslatedPageResult | null>(null);
  const [isTranslating, setIsTranslating] = useState<boolean>(false);
  const [translateError, setTranslateError] = useState<string | null>(null);
  const [translateRetryNonce, setTranslateRetryNonce] = useState<number>(0);

  // Fullscreen state (native Fullscreen API + automatic CSS fixed viewport fallback)
  const [isNativeFullscreen, setIsNativeFullscreen] = useState<boolean>(false);
  const [isCssFullscreen, setIsCssFullscreen] = useState<boolean>(false);
  const isFullscreen = isNativeFullscreen || isCssFullscreen;

  // Listen to native fullscreen changes
  useEffect(() => {
    const onFsChange = () => {
      setIsNativeFullscreen(Boolean(document.fullscreenElement));
    };
    document.addEventListener('fullscreenchange', onFsChange);
    return () => document.removeEventListener('fullscreenchange', onFsChange);
  }, []);

  // Allow Escape key to exit CSS fullscreen fallback
  useEffect(() => {
    if (!isCssFullscreen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setIsCssFullscreen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isCssFullscreen]);

  const handleToggleFullscreen = useCallback(async () => {
    if (document.fullscreenElement) {
      try {
        await document.exitFullscreen();
      } catch {
        setIsNativeFullscreen(false);
      }
      setIsCssFullscreen(false);
      return;
    }

    if (isCssFullscreen) {
      setIsCssFullscreen(false);
      return;
    }

    const el = containerRef.current;
    if (el && typeof el.requestFullscreen === 'function') {
      try {
        await el.requestFullscreen();
        setIsNativeFullscreen(true);
        return;
      } catch {
        // Iframe or browser restricted native Fullscreen API — use CSS full-viewport fallback
      }
    }
    setIsCssFullscreen(true);
  }, [isCssFullscreen]);

  // Fetch plain-text / OCR stream for the active book
  useEffect(() => {
    const controller = new AbortController();
    setIsLoadingText(true);
    setFallbackToEmbed(false);
    setLoadedText(null);
    setPageIndex(0);
    setTranslatedPage(null);
    setTranslateError(null);

    void fetchBookPlainText({
      identifier: book.identifier,
      preferredTextUrl: metadata?.textFileUrl,
      metadataLanguage: metadata?.language || book.language,
      signal: controller.signal,
    })
      .then((result) => {
        if (controller.signal.aborted) return;
        if (!result || result.pages.length === 0) {
          setFallbackToEmbed(true);
        } else {
          setLoadedText(result);
          // Default target language to Sinhala if source is English, otherwise English
          if (result.detectedLanguage.code === 'si') {
            setTargetLang('en');
          }
        }
      })
      .catch(() => {
        if (!controller.signal.aborted) {
          setFallbackToEmbed(true);
        }
      })
      .finally(() => {
        if (!controller.signal.aborted) {
          setIsLoadingText(false);
        }
      });

    return () => controller.abort();
  }, [book.identifier, book.language, metadata?.language, metadata?.textFileUrl, reloadNonce]);

  const currentPage = useMemo(
    () => loadedText?.pages[pageIndex] || null,
    [loadedText, pageIndex]
  );

  const selectedTargetInfo = useMemo(
    () =>
      READER_TARGET_LANGUAGES.find((l) => l.code === targetLang) || READER_TARGET_LANGUAGES[0],
    [targetLang]
  );

  // Translate the active page on demand whenever viewing Translated or Side-by-Side mode
  useEffect(() => {
    if (!loadedText || !currentPage || viewMode === 'original') {
      setIsTranslating(false);
      setTranslateError(null);
      return;
    }

    const controller = new AbortController();
    setIsTranslating(true);
    setTranslateError(null);

    void translateBookPage({
      bookIdentifier: book.identifier,
      page: currentPage,
      sourceLangCode: loadedText.detectedLanguage.code,
      targetLangCode: targetLang,
      signal: controller.signal,
    })
      .then((res) => {
        if (!controller.signal.aborted) {
          setTranslatedPage(res);
        }
      })
      .catch((err) => {
        if (controller.signal.aborted) return;
        setTranslatedPage(null);
        setTranslateError(
          err instanceof Error
            ? err.message
            : 'Unable to translate this page right now. Try switching to Original view or retrying.'
        );
      })
      .finally(() => {
        if (!controller.signal.aborted) {
          setIsTranslating(false);
        }
      });

    return () => controller.abort();
  }, [book.identifier, currentPage, loadedText, targetLang, viewMode, translateRetryNonce]);

  const handleGoToPage = useCallback(
    (nextIdx: number) => {
      if (!loadedText) return;
      const clamped = Math.max(0, Math.min(loadedText.pages.length - 1, nextIdx));
      setPageIndex(clamped);
      contentTopRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    },
    [loadedText]
  );

  const themeSurfaceClasses =
    readerTheme === 'sepia'
      ? 'border-amber-200/30 bg-[#f6efe2] text-[#2c241b]'
      : readerTheme === 'midnight'
        ? 'border-white/10 bg-[#02050d] text-slate-100'
        : 'border-sky-400/25 bg-[#071022]/95 text-slate-100';

  const themeSubtleText =
    readerTheme === 'sepia' ? 'text-[#6c5b46]' : 'text-slate-400';

  const totalPages = loadedText?.pages.length || 0;

  return (
    <div
      ref={containerRef}
      className={
        isCssFullscreen
          ? 'fixed inset-0 z-[105] flex flex-col overflow-y-auto bg-[#040814] p-4 sm:p-6'
          : isNativeFullscreen
            ? 'flex min-h-screen flex-col overflow-y-auto bg-[#040814] p-4 sm:p-6'
            : 'space-y-5'
      }
    >
      {/* Top Reader & Auto-Translate Control Header */}
      <div
        ref={contentTopRef}
        className="space-y-3 rounded-3xl border border-sky-400/30 bg-[#071022]/95 p-4 shadow-[0_20px_50px_-24px_rgba(14,165,233,0.4)] sm:p-5"
      >
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex min-w-0 items-center gap-3">
            <button
              type="button"
              onClick={() => {
                if (document.fullscreenElement) {
                  void document.exitFullscreen().catch(() => {});
                }
                setIsCssFullscreen(false);
                onBack();
              }}
              className="inline-flex h-10 shrink-0 items-center gap-2 rounded-xl border border-white/14 bg-white/[0.06] px-3.5 text-xs font-semibold text-slate-100 transition-colors hover:border-sky-400/50 hover:bg-white/12 whitespace-nowrap"
            >
              <ArrowLeft className="h-4 w-4" aria-hidden="true" />
              <span>Book Details</span>
            </button>

            <div className="min-w-0">
              <h1 className="truncate text-base font-bold tracking-tight text-white sm:text-lg">
                {book.title}
              </h1>
              <div className="flex flex-wrap items-center gap-2 text-xs text-slate-400">
                <span className="truncate">{book.author}</span>
                {loadedText && (
                  <>
                    <span aria-hidden="true">·</span>
                    <span className="inline-flex items-center gap-1 font-semibold text-emerald-300">
                      <Globe className="h-3.5 w-3.5" aria-hidden="true" />
                      Detected: {loadedText.detectedLanguage.label}
                    </span>
                  </>
                )}
              </div>
            </div>
          </div>

          {/* Right Utilities: Reload, Fullscreen, Open in New Tab */}
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setReloadNonce((n) => n + 1)}
              className="inline-flex h-9 items-center gap-1.5 rounded-xl border border-white/14 bg-white/[0.05] px-3 text-xs font-semibold text-slate-200 transition-colors hover:border-sky-400/50 hover:text-white whitespace-nowrap"
            >
              <RefreshCw className="h-3.5 w-3.5 text-sky-300" aria-hidden="true" />
              <span>Reload</span>
            </button>

            <button
              type="button"
              onClick={() => void handleToggleFullscreen()}
              aria-label={isFullscreen ? 'Exit fullscreen reader' : 'Enter fullscreen reader'}
              className={`inline-flex h-9 items-center gap-1.5 rounded-xl border px-3.5 text-xs font-bold transition-colors whitespace-nowrap ${
                isFullscreen
                  ? 'border-cyan-400 bg-cyan-500/20 text-white'
                  : 'border-sky-400/45 bg-sky-500/15 text-sky-200 hover:border-sky-300 hover:bg-sky-500/25 hover:text-white'
              }`}
            >
              {isFullscreen ? (
                <Minimize className="h-3.5 w-3.5" aria-hidden="true" />
              ) : (
                <Maximize className="h-3.5 w-3.5" aria-hidden="true" />
              )}
              <span>{isFullscreen ? 'Exit Fullscreen' : 'Fullscreen'}</span>
            </button>

            <a
              href={book.readerPageUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex h-9 items-center gap-1.5 rounded-xl border border-cyan-400/40 bg-cyan-500/15 px-3.5 text-xs font-bold text-cyan-200 transition-colors hover:border-cyan-300 hover:bg-cyan-500/25 hover:text-white whitespace-nowrap"
            >
              <span>Open in New Tab</span>
              <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
            </a>
          </div>
        </div>

        {/* Translation, Display Mode, Font Size & Theme Toolbar (shown when text stream is loaded) */}
        {!fallbackToEmbed && loadedText && (
          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-white/[0.08] pt-3">
            {/* Target Language + Mode Toggle */}
            <div className="flex flex-wrap items-center gap-2">
              <label className="inline-flex h-9 items-center gap-2 rounded-xl border border-cyan-400/35 bg-[#050b18] px-3 text-xs text-slate-200 focus-within:border-cyan-300">
                <Languages className="h-4 w-4 shrink-0 text-cyan-300" aria-hidden="true" />
                <span className="hidden text-slate-400 sm:inline">Translate to:</span>
                <select
                  value={targetLang}
                  onChange={(e) => {
                    setTargetLang(e.target.value);
                    if (viewMode === 'original') setViewMode('translated');
                  }}
                  aria-label="Target translation language"
                  className="bg-transparent pr-1 text-xs font-bold text-white focus:outline-none"
                >
                  {READER_TARGET_LANGUAGES.map((lang) => (
                    <option
                      key={lang.code}
                      value={lang.code}
                      className="bg-[#071022] text-white"
                    >
                      {lang.label} ({lang.nativeLabel})
                    </option>
                  ))}
                </select>
              </label>

              <div
                role="group"
                aria-label="Reading display mode"
                className="inline-flex rounded-xl border border-white/12 bg-[#050b18] p-0.5"
              >
                <button
                  type="button"
                  onClick={() => setViewMode('translated')}
                  className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap ${
                    viewMode === 'translated'
                      ? 'bg-sky-500 text-slate-950'
                      : 'text-slate-300 hover:text-white'
                  }`}
                >
                  Translated
                </button>
                <button
                  type="button"
                  onClick={() => setViewMode('original')}
                  className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap ${
                    viewMode === 'original'
                      ? 'bg-sky-500 text-slate-950'
                      : 'text-slate-300 hover:text-white'
                  }`}
                >
                  Original
                </button>
                <button
                  type="button"
                  onClick={() => setViewMode('bilingual')}
                  className={`inline-flex items-center gap-1 rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap ${
                    viewMode === 'bilingual'
                      ? 'bg-sky-500 text-slate-950'
                      : 'text-slate-300 hover:text-white'
                  }`}
                >
                  <Columns2 className="h-3.5 w-3.5" aria-hidden="true" />
                  <span className="hidden sm:inline">Side-by-Side</span>
                </button>
              </div>
            </div>

            {/* Font Size + Reader Theme */}
            <div className="flex flex-wrap items-center gap-2">
              <div className="inline-flex h-9 items-center gap-1 rounded-xl border border-white/12 bg-[#050b18] px-2">
                <Type className="mr-1 h-3.5 w-3.5 text-slate-400" aria-hidden="true" />
                <button
                  type="button"
                  onClick={() => setFontSizePx((s) => Math.max(13, s - 2))}
                  aria-label="Decrease text size"
                  className="rounded-lg px-2 py-1 text-xs font-bold text-slate-300 hover:bg-white/10 hover:text-white"
                >
                  A-
                </button>
                <span className="w-8 text-center text-[11px] font-semibold text-slate-300 tabular-nums">
                  {fontSizePx}px
                </span>
                <button
                  type="button"
                  onClick={() => setFontSizePx((s) => Math.min(26, s + 2))}
                  aria-label="Increase text size"
                  className="rounded-lg px-2 py-1 text-xs font-bold text-slate-300 hover:bg-white/10 hover:text-white"
                >
                  A+
                </button>
              </div>

              <div className="inline-flex h-9 items-center gap-1 rounded-xl border border-white/12 bg-[#050b18] p-1">
                {(
                  [
                    { id: 'neon-dark', label: 'Neon' },
                    { id: 'midnight', label: 'OLED' },
                    { id: 'sepia', label: 'Sepia' },
                  ] as const
                ).map((t) => (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => setReaderTheme(t.id)}
                    className={`rounded-lg px-2.5 py-1 text-[11px] font-semibold transition-colors ${
                      readerTheme === t.id
                        ? 'bg-white/15 text-white'
                        : 'text-slate-400 hover:text-white'
                    }`}
                  >
                    {t.label}
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Main Reader Body */}
      {isLoadingText ? (
        <div className="flex min-h-[420px] flex-col items-center justify-center rounded-3xl border border-sky-400/20 bg-[#071022]/90 px-6 py-16 text-center">
          <Loader2 className="h-9 w-9 animate-spin text-cyan-400" aria-hidden="true" />
          <p className="mt-4 text-sm font-bold text-white">
            Extracting book text &amp; detecting source language…
          </p>
          <p className="mt-1 max-w-md text-xs text-slate-400">
            Checking Internet Archive OCR and plain-text streams for instant page-by-page
            auto-translation.
          </p>
        </div>
      ) : fallbackToEmbed || !loadedText || !currentPage ? (
        /* Graceful Image-Only Scan / Borrow-Only Fallback -> Fullscreen Archive BookReader */
        <div className="space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-amber-400/30 bg-amber-500/10 px-4 py-3 text-xs text-amber-100">
            <span className="inline-flex items-center gap-2">
              <AlertCircle className="h-4 w-4 shrink-0 text-amber-300" aria-hidden="true" />
              <span>
                This edition is an image-only scan or does not expose a public plain-text/OCR file
                for automatic text translation. Showing the full Internet Archive BookReader below.
              </span>
            </span>
            <a
              href={book.readerPageUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 font-bold text-cyan-300 hover:text-white whitespace-nowrap"
            >
              <span>Open on Archive.org</span>
              <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
            </a>
          </div>

          <div className="overflow-hidden rounded-3xl border border-sky-400/35 bg-[#050b18] shadow-[0_24px_64px_-22px_rgba(14,165,233,0.35)]">
            <iframe
              key={`embed-fallback-${book.identifier}-${reloadNonce}`}
              src={book.readerEmbedUrl}
              title={`Read ${book.title}`}
              allowFullScreen
              referrerPolicy="strict-origin-when-cross-origin"
              className={`w-full border-0 bg-[#050b18] ${
                isFullscreen ? 'h-[calc(100vh-190px)]' : 'h-[620px] sm:h-[760px]'
              }`}
            />
          </div>
        </div>
      ) : (
        /* Dedicated Paginated Text Reader & Translator */
        <div className="space-y-4">
          {/* Page & Chapter Navigation Bar */}
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-white/[0.08] bg-[#071022]/90 px-4 py-2.5">
            <div className="flex items-center gap-2">
              <button
                type="button"
                disabled={pageIndex <= 0}
                onClick={() => handleGoToPage(pageIndex - 1)}
                className="inline-flex h-9 items-center gap-1 rounded-xl border border-white/12 bg-white/[0.05] px-3 text-xs font-semibold text-slate-200 transition-colors hover:border-sky-400/50 hover:text-white disabled:opacity-40"
              >
                <ChevronLeft className="h-4 w-4" aria-hidden="true" />
                <span>Prev Page</span>
              </button>

              <select
                aria-label="Jump to page or chapter"
                value={pageIndex}
                onChange={(e) => handleGoToPage(Number(e.target.value))}
                className="h-9 max-w-[220px] rounded-xl border border-white/12 bg-[#050b18] px-3 text-xs font-semibold text-white tabular-nums focus:border-sky-400 focus:outline-none"
              >
                {loadedText.pages.map((p) => (
                  <option key={p.index} value={p.index} className="bg-[#071022] text-white">
                    Page {p.index + 1} / {totalPages}
                    {p.heading ? ` · ${p.heading.slice(0, 36)}` : ''}
                  </option>
                ))}
              </select>

              <button
                type="button"
                disabled={pageIndex >= totalPages - 1}
                onClick={() => handleGoToPage(pageIndex + 1)}
                className="inline-flex h-9 items-center gap-1 rounded-xl border border-white/12 bg-white/[0.05] px-3 text-xs font-semibold text-slate-200 transition-colors hover:border-sky-400/50 hover:text-white disabled:opacity-40"
              >
                <span>Next Page</span>
                <ChevronRight className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>

            <div className="flex flex-wrap items-center gap-2 text-xs text-slate-400 tabular-nums">
              <span>
                Page <strong className="text-white">{pageIndex + 1}</strong> of{' '}
                <strong className="text-white">{totalPages}</strong>
              </span>
              {viewMode !== 'original' && (
                <>
                  <span aria-hidden="true">·</span>
                  <span className="font-semibold text-cyan-300">
                    {loadedText.detectedLanguage.label} → {selectedTargetInfo.label}
                  </span>
                </>
              )}
              <button
                type="button"
                onClick={() => setFallbackToEmbed(true)}
                className="ml-1 inline-flex items-center gap-1 rounded-lg border border-white/12 bg-white/[0.04] px-2.5 py-1 text-[11px] font-semibold text-slate-300 hover:border-sky-400/45 hover:text-white"
              >
                <BookOpen className="h-3 w-3 text-sky-300" aria-hidden="true" />
                <span>Scanned BookReader</span>
              </button>
            </div>
          </div>

          {/* Reader Canvas */}
          <article
            className={`rounded-3xl border p-6 shadow-2xl transition-colors sm:p-10 ${themeSurfaceClasses}`}
          >
            {currentPage.heading && (
              <h2 className="mb-5 border-b border-current/15 pb-3 text-lg font-bold tracking-tight sm:text-xl">
                {currentPage.heading}
              </h2>
            )}

            {viewMode === 'original' ? (
              <div
                style={{ fontSize: `${fontSizePx}px`, lineHeight: 1.82 }}
                className="mx-auto max-w-3xl space-y-5 font-serif"
              >
                {currentPage.paragraphs.map((para, i) => (
                  <p key={i}>{para}</p>
                ))}
              </div>
            ) : viewMode === 'bilingual' ? (
              <div className="grid gap-8 lg:grid-cols-2">
                <div className="space-y-4">
                  <div className={`text-xs font-bold uppercase tracking-wider ${themeSubtleText}`}>
                    Original · {loadedText.detectedLanguage.label}
                  </div>
                  <div
                    style={{ fontSize: `${fontSizePx}px`, lineHeight: 1.78 }}
                    className="space-y-4 font-serif opacity-90"
                  >
                    {currentPage.paragraphs.map((para, i) => (
                      <p key={i}>{para}</p>
                    ))}
                  </div>
                </div>

                <div
                  dir={selectedTargetInfo.rtl ? 'rtl' : 'ltr'}
                  className="space-y-4 border-t border-current/10 pt-6 lg:border-t-0 lg:border-l lg:pt-0 lg:pl-8"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-bold uppercase tracking-wider text-cyan-400">
                      Translated · {selectedTargetInfo.label}
                    </span>
                    {translatedPage && (
                      <span className={`text-[11px] ${themeSubtleText}`}>
                        {translatedPage.provider}
                      </span>
                    )}
                  </div>

                  {isTranslating ? (
                    <div className="flex items-center gap-2.5 py-8 text-sm text-cyan-300">
                      <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                      <span>Translating page {pageIndex + 1} into {selectedTargetInfo.label}…</span>
                    </div>
                  ) : translateError ? (
                    <div className="space-y-3 rounded-2xl border border-amber-400/35 bg-amber-500/10 p-4 text-xs text-amber-200">
                      <p>{translateError}</p>
                      <button
                        type="button"
                        onClick={() => setTranslateRetryNonce((n) => n + 1)}
                        className="inline-flex h-8 items-center gap-1.5 rounded-lg bg-amber-400 px-3 font-bold text-slate-950 hover:bg-amber-300"
                      >
                        <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>Retry Translation</span>
                      </button>
                    </div>
                  ) : (
                    <div
                      style={{ fontSize: `${fontSizePx}px`, lineHeight: 1.82 }}
                      className="space-y-4"
                    >
                      {(translatedPage?.paragraphs || currentPage.paragraphs).map((para, i) => (
                        <p key={i}>{para}</p>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            ) : (
              /* Translated Full-Focus Mode */
              <div
                dir={selectedTargetInfo.rtl ? 'rtl' : 'ltr'}
                className="mx-auto max-w-3xl space-y-5"
              >
                {isTranslating ? (
                  <div className="flex flex-col items-center justify-center py-14 text-center">
                    <Loader2 className="h-7 w-7 animate-spin text-cyan-400" aria-hidden="true" />
                    <p className="mt-3 text-sm font-semibold">
                      Translating page {pageIndex + 1} ({loadedText.detectedLanguage.label} →{' '}
                      {selectedTargetInfo.label})…
                    </p>
                  </div>
                ) : translateError ? (
                  <div className="space-y-3 rounded-2xl border border-amber-400/35 bg-amber-500/10 p-5 text-xs text-amber-200">
                    <p className="font-semibold">{translateError}</p>
                    <div className="flex flex-wrap items-center gap-2">
                      <button
                        type="button"
                        onClick={() => setTranslateRetryNonce((n) => n + 1)}
                        className="inline-flex h-8 items-center gap-1.5 rounded-lg bg-amber-400 px-3 font-bold text-slate-950 hover:bg-amber-300"
                      >
                        <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>Retry Translation</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => setViewMode('original')}
                        className="inline-flex h-8 items-center rounded-lg border border-white/20 bg-white/10 px-3 font-semibold text-white hover:bg-white/20"
                      >
                        Switch to Original Text
                      </button>
                    </div>
                  </div>
                ) : (
                  <div
                    style={{ fontSize: `${fontSizePx}px`, lineHeight: 1.85 }}
                    className="space-y-5"
                  >
                    {(translatedPage?.paragraphs || currentPage.paragraphs).map((para, i) => (
                      <p key={i}>{para}</p>
                    ))}
                  </div>
                )}
              </div>
            )}
          </article>

          {/* Bottom Page Navigation */}
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-white/[0.08] bg-[#071022]/90 px-4 py-3">
            <button
              type="button"
              disabled={pageIndex <= 0}
              onClick={() => handleGoToPage(pageIndex - 1)}
              className="inline-flex h-10 items-center gap-1.5 rounded-xl border border-white/14 bg-white/[0.06] px-4 text-xs font-bold text-white transition-colors hover:border-sky-400/50 hover:bg-white/12 disabled:opacity-40"
            >
              <ChevronLeft className="h-4 w-4" aria-hidden="true" />
              <span>Previous Page</span>
            </button>

            <span className="text-xs text-slate-400 tabular-nums">
              Page {pageIndex + 1} of {totalPages}
              {loadedText.truncated ? ' · Extended volume preview (open Archive.org for full file)' : ''}
            </span>

            <button
              type="button"
              disabled={pageIndex >= totalPages - 1}
              onClick={() => handleGoToPage(pageIndex + 1)}
              className="inline-flex h-10 items-center gap-1.5 rounded-xl bg-sky-500 px-4 text-xs font-bold text-slate-950 transition-colors hover:bg-sky-400 disabled:opacity-40"
            >
              <span>Next Page</span>
              <ChevronRight className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
