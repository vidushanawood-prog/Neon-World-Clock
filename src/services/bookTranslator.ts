export interface ReaderTargetLanguage {
  code: string;
  label: string;
  nativeLabel: string;
  rtl?: boolean;
}

export const READER_TARGET_LANGUAGES: ReaderTargetLanguage[] = [
  { code: 'en', label: 'English', nativeLabel: 'English' },
  { code: 'si', label: 'Sinhala', nativeLabel: 'සිංහල' },
  { code: 'ta', label: 'Tamil', nativeLabel: 'தமிழ்' },
  { code: 'hi', label: 'Hindi', nativeLabel: 'हिन्दी' },
  { code: 'fr', label: 'French', nativeLabel: 'Français' },
  { code: 'de', label: 'German', nativeLabel: 'Deutsch' },
  { code: 'es', label: 'Spanish', nativeLabel: 'Español' },
  { code: 'ru', label: 'Russian', nativeLabel: 'Русский' },
  { code: 'ar', label: 'Arabic', nativeLabel: 'العربية', rtl: true },
  { code: 'ja', label: 'Japanese', nativeLabel: '日本語' },
  { code: 'zh-CN', label: 'Chinese', nativeLabel: '中文' },
  { code: 'pt', label: 'Portuguese', nativeLabel: 'Português' },
  { code: 'it', label: 'Italian', nativeLabel: 'Italiano' },
  { code: 'ko', label: 'Korean', nativeLabel: '한국어' },
];

export interface DetectedLanguageInfo {
  code: string;
  label: string;
}

export interface BookTextPage {
  index: number;
  heading?: string;
  content: string;
  paragraphs: string[];
}

export interface LoadedBookText {
  rawText: string;
  pages: BookTextPage[];
  detectedLanguage: DetectedLanguageInfo;
  sourceUrl: string;
  truncated: boolean;
}

export interface TranslatedPageResult {
  translatedText: string;
  paragraphs: string[];
  provider: string;
}

const ARCHIVE_METADATA_API = 'https://archive.org/metadata';
const ARCHIVE_DOWNLOAD_BASE = 'https://archive.org/download';
const MAX_TEXT_CHARS = 420_000;
const TARGET_PAGE_CHARS = 2100;

const bookTextCache = new Map<string, LoadedBookText>();
const pageTranslationCache = new Map<string, TranslatedPageResult>();

function normalizeMetadataLangToIso(metadataLang?: string): DetectedLanguageInfo | null {
  const raw = (metadataLang || '').trim().toLowerCase();
  if (!raw) return null;
  if (raw.startsWith('eng')) return { code: 'en', label: 'English' };
  if (raw.startsWith('sin')) return { code: 'si', label: 'Sinhala' };
  if (raw.startsWith('tam')) return { code: 'ta', label: 'Tamil' };
  if (raw.startsWith('hin')) return { code: 'hi', label: 'Hindi' };
  if (raw.startsWith('fre') || raw.startsWith('fra')) return { code: 'fr', label: 'French' };
  if (raw.startsWith('ger') || raw.startsWith('deu')) return { code: 'de', label: 'German' };
  if (raw.startsWith('spa') || raw.startsWith('esp')) return { code: 'es', label: 'Spanish' };
  if (raw.startsWith('rus')) return { code: 'ru', label: 'Russian' };
  if (raw.startsWith('ara')) return { code: 'ar', label: 'Arabic' };
  if (raw.startsWith('jpn') || raw.startsWith('jap')) return { code: 'ja', label: 'Japanese' };
  if (raw.startsWith('chi') || raw.startsWith('zho')) return { code: 'zh-CN', label: 'Chinese' };
  if (raw.startsWith('por')) return { code: 'pt', label: 'Portuguese' };
  if (raw.startsWith('ita')) return { code: 'it', label: 'Italian' };
  if (raw.startsWith('kor')) return { code: 'ko', label: 'Korean' };
  return null;
}

/**
 * Lightweight client-side source language auto-detector combining Unicode script detection
 * and Latin-script stopword frequency with Internet Archive metadata fallback.
 */
export function detectSourceLanguage(
  sampleText: string,
  metadataLanguage?: string
): DetectedLanguageInfo {
  const sample = (sampleText || '').slice(0, 6000);

  // 1. High-confidence non-Latin Unicode script checks
  const countMatches = (re: RegExp) => (sample.match(re) || []).length;
  const scripts: { count: number; info: DetectedLanguageInfo }[] = [
    { count: countMatches(/[\u0D80-\u0DFF]/g), info: { code: 'si', label: 'Sinhala' } },
    { count: countMatches(/[\u0B80-\u0BFF]/g), info: { code: 'ta', label: 'Tamil' } },
    { count: countMatches(/[\u0900-\u097F]/g), info: { code: 'hi', label: 'Hindi' } },
    { count: countMatches(/[\u0400-\u04FF]/g), info: { code: 'ru', label: 'Russian' } },
    { count: countMatches(/[\u0600-\u06FF]/g), info: { code: 'ar', label: 'Arabic' } },
    { count: countMatches(/[\u3040-\u30FF]/g), info: { code: 'ja', label: 'Japanese' } },
    { count: countMatches(/[\uAC00-\uD7AF]/g), info: { code: 'ko', label: 'Korean' } },
    { count: countMatches(/[\u4E00-\u9FFF]/g), info: { code: 'zh-CN', label: 'Chinese' } },
  ];

  const topScript = scripts.sort((a, b) => b.count - a.count)[0];
  if (topScript && topScript.count >= 25) {
    return topScript.info;
  }

  // 2. Latin-script stopword heuristic
  const lower = ` ${sample.toLowerCase().replace(/[^a-zà-ÿ\s]/g, ' ')} `;
  const scoreWords = (words: string[]) =>
    words.reduce((acc, w) => acc + (lower.split(` ${w} `).length - 1), 0);

  const latinScores: { score: number; info: DetectedLanguageInfo }[] = [
    {
      score: scoreWords(['the', 'and', 'of', 'to', 'in', 'that', 'with', 'was', 'for']),
      info: { code: 'en', label: 'English' },
    },
    {
      score: scoreWords(['le', 'la', 'les', 'des', 'une', 'est', 'dans', 'pour', 'que', 'avec']),
      info: { code: 'fr', label: 'French' },
    },
    {
      score: scoreWords(['der', 'die', 'das', 'und', 'ist', 'nicht', 'ein', 'eine', 'mit', 'von']),
      info: { code: 'de', label: 'German' },
    },
    {
      score: scoreWords(['el', 'la', 'los', 'las', 'que', 'por', 'con', 'para', 'una', 'del']),
      info: { code: 'es', label: 'Spanish' },
    },
    {
      score: scoreWords(['não', 'uma', 'para', 'com', 'que', 'dos', 'das', 'por', 'como']),
      info: { code: 'pt', label: 'Portuguese' },
    },
    {
      score: scoreWords(['che', 'non', 'per', 'una', 'con', 'della', 'sono', 'nel', 'gli']),
      info: { code: 'it', label: 'Italian' },
    },
  ];

  const bestLatin = latinScores.sort((a, b) => b.score - a.score)[0];
  if (bestLatin && bestLatin.score >= 8) {
    return bestLatin.info;
  }

  return normalizeMetadataLangToIso(metadataLanguage) || { code: 'en', label: 'English' };
}

function cleanArchivePlainText(raw: string): string {
  return raw
    .replace(/\r\n/g, '\n')
    .replace(/\r/g, '\n')
    .replace(/\f/g, '\n\n')
    .replace(/\u0000/g, '')
    .replace(/[ \t]+\n/g, '\n')
    .replace(/\n{3,}/g, '\n\n')
    .trim();
}

function isLikelyChapterHeading(line: string): boolean {
  const trimmed = line.trim();
  if (!trimmed || trimmed.length > 96) return false;
  return /^(chapter|part|book|section|act|scene|canto|letter|prologue|epilogue|preface|introduction)\b/i.test(
    trimmed
  );
}

/**
 * Splits long book text cleanly into readable pages (~2,100 chars each on paragraph boundaries),
 * preserving detected chapter headings for quick navigation.
 */
export function splitBookIntoPages(rawText: string): BookTextPage[] {
  const cleaned = cleanArchivePlainText(rawText);
  if (!cleaned) return [];

  const rawParagraphs = cleaned
    .split(/\n{2,}/)
    .map((p) => p.replace(/\n+/g, ' ').replace(/\s+/g, ' ').trim())
    .filter((p) => p.length > 0);

  if (rawParagraphs.length === 0) return [];

  const pages: BookTextPage[] = [];
  let currentParas: string[] = [];
  let currentLen = 0;
  let currentHeading: string | undefined;

  const flushPage = () => {
    if (currentParas.length === 0) return;
    pages.push({
      index: pages.length,
      heading: currentHeading,
      paragraphs: currentParas,
      content: currentParas.join('\n\n'),
    });
    currentParas = [];
    currentLen = 0;
    currentHeading = undefined;
  };

  for (const para of rawParagraphs) {
    if (isLikelyChapterHeading(para) && currentLen > 500) {
      flushPage();
      currentHeading = para.slice(0, 80);
    } else if (isLikelyChapterHeading(para) && !currentHeading && currentParas.length === 0) {
      currentHeading = para.slice(0, 80);
    }

    // If a single OCR block is huge, split it along sentence boundaries
    if (para.length > TARGET_PAGE_CHARS * 1.4) {
      const sentences = para.split(/(?<=[.!?])\s+/);
      let chunk = '';
      for (const s of sentences) {
        if (chunk.length + s.length > TARGET_PAGE_CHARS && chunk.length > 400) {
          currentParas.push(chunk.trim());
          currentLen += chunk.length;
          flushPage();
          chunk = s;
        } else {
          chunk = chunk ? `${chunk} ${s}` : s;
        }
      }
      if (chunk.trim()) {
        currentParas.push(chunk.trim());
        currentLen += chunk.length;
      }
      continue;
    }

    if (currentLen + para.length > TARGET_PAGE_CHARS && currentParas.length > 0) {
      flushPage();
    }

    currentParas.push(para);
    currentLen += para.length;
  }

  flushPage();
  return pages;
}

async function discoverArchiveTextUrls(
  identifier: string,
  preferredUrl?: string,
  signal?: AbortSignal
): Promise<string[]> {
  const candidates: string[] = [];
  if (preferredUrl) candidates.push(preferredUrl);

  try {
    const res = await fetch(`${ARCHIVE_METADATA_API}/${encodeURIComponent(identifier)}`, {
      headers: { Accept: 'application/json' },
      signal,
    });
    if (res.ok) {
      const json = (await res.json()) as {
        files?: { name?: string; private?: boolean | string; size?: string | number }[];
      };
      const files = (json.files || []).filter(
        (f) => f.name && f.private !== true && String(f.private || '').toLowerCase() !== 'true'
      );

      // Prefer clean .txt (Gutenberg / UTF-8) first, then _djvu.txt OCR streams
      const txtMatches = files
        .filter(
          (f) =>
            /(_djvu\.txt|\.txt)$/i.test(f.name || '') &&
            !/(_meta|_files|_scandata|_abbyy)/i.test(f.name || '')
        )
        .sort((a, b) => {
          const aDjvu = /_djvu\.txt$/i.test(a.name || '') ? 1 : 0;
          const bDjvu = /_djvu\.txt$/i.test(b.name || '') ? 1 : 0;
          return aDjvu - bDjvu;
        });

      for (const file of txtMatches.slice(0, 3)) {
        if (!file.name) continue;
        const encodedPath = file.name
          .split('/')
          .map((seg) => encodeURIComponent(seg))
          .join('/');
        const fullUrl = `${ARCHIVE_DOWNLOAD_BASE}/${encodeURIComponent(identifier)}/${encodedPath}`;
        if (!candidates.includes(fullUrl)) {
          candidates.push(fullUrl);
        }
      }
    }
  } catch {
    // Fall through to preferredUrl or conventional _djvu.txt guess
  }

  const conventional = `${ARCHIVE_DOWNLOAD_BASE}/${encodeURIComponent(identifier)}/${encodeURIComponent(identifier)}_djvu.txt`;
  if (!candidates.includes(conventional)) {
    candidates.push(conventional);
  }

  return candidates;
}

/**
 * Fetches available plain-text / OCR text stream for an Internet Archive book.
 * Returns null cleanly when the item is an image-only scan or blocks cross-origin text download.
 */
export async function fetchBookPlainText(options: {
  identifier: string;
  preferredTextUrl?: string;
  metadataLanguage?: string;
  signal?: AbortSignal;
}): Promise<LoadedBookText | null> {
  const { identifier, preferredTextUrl, metadataLanguage, signal } = options;
  const cached = bookTextCache.get(identifier);
  if (cached) return cached;

  const urls = await discoverArchiveTextUrls(identifier, preferredTextUrl, signal);

  for (const url of urls) {
    try {
      const timeoutController = new AbortController();
      const timeoutId = window.setTimeout(() => timeoutController.abort(), 12000);
      const onOuterAbort = () => timeoutController.abort();
      signal?.addEventListener('abort', onOuterAbort, { once: true });

      const res = await fetch(url, { signal: timeoutController.signal });
      window.clearTimeout(timeoutId);
      signal?.removeEventListener('abort', onOuterAbort);

      if (!res.ok) continue;
      const contentType = (res.headers.get('content-type') || '').toLowerCase();
      if (contentType.includes('text/html') || contentType.includes('application/pdf')) {
        continue;
      }

      const fullText = await res.text();
      if (!fullText || fullText.trim().length < 180) continue;

      const truncated = fullText.length > MAX_TEXT_CHARS;
      const sliced = truncated ? fullText.slice(0, MAX_TEXT_CHARS) : fullText;
      const pages = splitBookIntoPages(sliced);
      if (pages.length === 0) continue;

      const sampleForDetection = pages
        .slice(0, 3)
        .map((p) => p.content)
        .join('\n');
      const detectedLanguage = detectSourceLanguage(sampleForDetection, metadataLanguage);

      const loaded: LoadedBookText = {
        rawText: sliced,
        pages,
        detectedLanguage,
        sourceUrl: url,
        truncated,
      };
      bookTextCache.set(identifier, loaded);
      return loaded;
    } catch {
      if (signal?.aborted) return null;
      // Try next candidate URL
    }
  }

  return null;
}

async function translateChunkViaGooglePublic(
  chunk: string,
  sourceLang: string,
  targetLang: string,
  signal?: AbortSignal
): Promise<string | null> {
  try {
    const sl = sourceLang || 'auto';
    const url = `https://translate.googleapis.com/translate_a/single?client=gtx&sl=${encodeURIComponent(
      sl
    )}&tl=${encodeURIComponent(targetLang)}&dt=t&q=${encodeURIComponent(chunk)}`;
    const res = await fetch(url, { signal });
    if (!res.ok) return null;
    const data = (await res.json()) as unknown;
    if (!Array.isArray(data) || !Array.isArray(data[0])) return null;
    const segments = data[0] as unknown[];
    const joined = segments
      .map((seg) => (Array.isArray(seg) && typeof seg[0] === 'string' ? seg[0] : ''))
      .join('');
    return joined.trim() || null;
  } catch {
    return null;
  }
}

async function translateChunkViaMyMemory(
  chunk: string,
  sourceLang: string,
  targetLang: string,
  signal?: AbortSignal
): Promise<string | null> {
  try {
    const cleanSource = sourceLang && sourceLang !== 'auto' ? sourceLang.split('-')[0] : 'en';
    const cleanTarget = targetLang.split('-')[0];
    // MyMemory caps query around ~500 chars; split gently if needed
    const subChunks: string[] = [];
    let current = '';
    for (const sentence of chunk.split(/(?<=[.!?])\s+/)) {
      if (current.length + sentence.length > 440 && current) {
        subChunks.push(current.trim());
        current = sentence;
      } else {
        current = current ? `${current} ${sentence}` : sentence;
      }
    }
    if (current.trim()) subChunks.push(current.trim());

    const translatedParts: string[] = [];
    for (const sub of subChunks) {
      const url = `https://api.mymemory.translated.net/get?q=${encodeURIComponent(
        sub
      )}&langpair=${encodeURIComponent(`${cleanSource}|${cleanTarget}`)}`;
      const res = await fetch(url, { signal });
      if (!res.ok) return null;
      const json = (await res.json()) as {
        responseStatus?: number;
        responseData?: { translatedText?: string };
      };
      const out = json.responseData?.translatedText?.trim();
      if (!out || json.responseStatus === 403 || json.responseStatus === 429) {
        return null;
      }
      translatedParts.push(out);
    }

    return translatedParts.join(' ').trim() || null;
  } catch {
    return null;
  }
}

/**
 * Translates a single book page paragraph-by-paragraph with in-memory caching and automatic
 * fallback across free no-auth public translation endpoints.
 */
export async function translateBookPage(options: {
  bookIdentifier: string;
  page: BookTextPage;
  sourceLangCode: string;
  targetLangCode: string;
  signal?: AbortSignal;
}): Promise<TranslatedPageResult> {
  const { bookIdentifier, page, sourceLangCode, targetLangCode, signal } = options;

  if (sourceLangCode.toLowerCase() === targetLangCode.toLowerCase()) {
    return {
      translatedText: page.content,
      paragraphs: page.paragraphs,
      provider: 'Original Language',
    };
  }

  const cacheKey = `${bookIdentifier}|p${page.index}|${sourceLangCode}->${targetLangCode}`;
  const cached = pageTranslationCache.get(cacheKey);
  if (cached) return cached;

  // Group paragraphs into chunks <= 1150 chars separated by a stable delimiter
  const chunks: string[][] = [];
  let batch: string[] = [];
  let batchLen = 0;

  for (const para of page.paragraphs) {
    if (batchLen + para.length > 1150 && batch.length > 0) {
      chunks.push(batch);
      batch = [];
      batchLen = 0;
    }
    batch.push(para);
    batchLen += para.length + 2;
  }
  if (batch.length > 0) chunks.push(batch);

  const translatedParagraphs: string[] = [];
  let providerUsed = 'Public Translator';

  for (const group of chunks) {
    if (signal?.aborted) {
      throw new DOMException('Aborted', 'AbortError');
    }
    const joined = group.join('\n\n');

    const googleRes = await translateChunkViaGooglePublic(
      joined,
      sourceLangCode,
      targetLangCode,
      signal
    );
    if (googleRes) {
      providerUsed = 'Instant Auto-Translate';
      const split = googleRes
        .split(/\n{2,}/)
        .map((s) => s.trim())
        .filter(Boolean);
      translatedParagraphs.push(...(split.length > 0 ? split : [googleRes]));
      continue;
    }

    const myMemoryRes = await translateChunkViaMyMemory(
      joined,
      sourceLangCode,
      targetLangCode,
      signal
    );
    if (myMemoryRes) {
      providerUsed = 'MyMemory Translate';
      translatedParagraphs.push(myMemoryRes);
      continue;
    }

    throw new Error(
      'Public translation service is temporarily busy or blocked on this network. Please retry or read in Original mode.'
    );
  }

  const result: TranslatedPageResult = {
    translatedText: translatedParagraphs.join('\n\n'),
    paragraphs: translatedParagraphs,
    provider: providerUsed,
  };
  pageTranslationCache.set(cacheKey, result);
  return result;
}
