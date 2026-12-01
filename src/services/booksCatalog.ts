import { hashArchiveIdentifierToMovieId } from './archiveMovies';
import type { TmdbMovie } from './tmdb';

export type BookCategoryId =
  | 'browse'
  | 'all'
  | 'mystery-detective'
  | 'fiction-classics'
  | 'science-tech'
  | 'history-biography'
  | 'kids-fairy-tales'
  | 'comics-periodicals'
  | 'my-list';

export type BookLanguageId =
  | 'all'
  | 'eng'
  | 'fre'
  | 'ger'
  | 'spa'
  | 'rus'
  | 'sin'
  | 'tam'
  | 'hin'
  | 'other';

export interface BookItem {
  id: string;
  /** Deterministic positive integer ID in [900_000_000, 999_999_999] for Firebase My List sync */
  numericId: number;
  identifier: string;
  title: string;
  author: string;
  year: string;
  category: string;
  language: string;
  languageCode: string;
  description: string;
  subjects: string[];
  formats: string[];
  downloadsCount?: number;
  coverUrl: string;
  readerEmbedUrl: string;
  readerPageUrl: string;
  detailsUrl: string;
  downloadDirUrl: string;
}

export interface BookDownloadLink {
  format: string;
  label: string;
  url: string;
  sizeLabel?: string;
}

export interface BookRichMetadata {
  description?: string;
  publisher?: string;
  pageCount?: number;
  subjects: string[];
  language?: string;
  isbn?: string;
  downloads: BookDownloadLink[];
  textFileUrl?: string;
  isBorrowOnly: boolean;
}

export interface BooksPageResult {
  items: BookItem[];
  page: number;
  totalPages: number;
  totalFound: number;
}

export interface CuratedBookRows {
  featured: BookItem[];
  mysteryDetective: BookItem[];
  fictionClassics: BookItem[];
  scienceTech: BookItem[];
  historyBiography: BookItem[];
  kidsFairyTales: BookItem[];
  comicsPeriodicals: BookItem[];
}

export const BOOK_CATEGORY_TABS: {
  id: BookCategoryId;
  label: string;
  shortLabel: string;
  tagline: string;
}[] = [
  {
    id: 'browse',
    label: 'Browse All',
    shortLabel: 'Browse',
    tagline: 'Featured classics, curated rows & millions of open books on Internet Archive',
  },
  {
    id: 'all',
    label: 'All Books',
    shortLabel: 'All Books',
    tagline: 'Full dynamic Archive.org digital library across all subjects & eras',
  },
  {
    id: 'mystery-detective',
    label: 'Mystery & Detective',
    shortLabel: 'Mystery',
    tagline: 'Sherlock Holmes, crime mysteries, gothic suspense & classic detective fiction',
  },
  {
    id: 'fiction-classics',
    label: 'Fiction & Classics',
    shortLabel: 'Fiction',
    tagline: 'Timeless world literature, novels, poetry, drama & celebrated classics',
  },
  {
    id: 'science-tech',
    label: 'Science & Tech',
    shortLabel: 'Science',
    tagline: 'Astronomy, physics, computing, mathematics, engineering & natural sciences',
  },
  {
    id: 'history-biography',
    label: 'History & Biography',
    shortLabel: 'History',
    tagline: 'World civilizations, historical chronicles, memoirs & biographies',
  },
  {
    id: 'kids-fairy-tales',
    label: 'Kids & Fairy Tales',
    shortLabel: 'Kids',
    tagline: 'Illustrated fairy tales, fables, children’s adventures & classic storybooks',
  },
  {
    id: 'comics-periodicals',
    label: 'Comics & Periodicals',
    shortLabel: 'Comics',
    tagline: 'Golden Age public-domain comics, pulp magazines & vintage periodicals',
  },
  {
    id: 'my-list',
    label: 'My List',
    shortLabel: 'My List',
    tagline: 'Your saved books & reading shelf synced with Firebase',
  },
];

export const BOOK_LANGUAGE_OPTIONS: { id: BookLanguageId; label: string }[] = [
  { id: 'all', label: 'All Languages' },
  { id: 'eng', label: 'English' },
  { id: 'fre', label: 'French' },
  { id: 'ger', label: 'German' },
  { id: 'spa', label: 'Spanish' },
  { id: 'rus', label: 'Russian' },
  { id: 'sin', label: 'Sinhala' },
  { id: 'tam', label: 'Tamil' },
  { id: 'hin', label: 'Hindi' },
  { id: 'other', label: 'Other Languages' },
];

const ARCHIVE_SEARCH_API = 'https://archive.org/advancedsearch.php';
const ARCHIVE_METADATA_API = 'https://archive.org/metadata';
const ARCHIVE_IMG_BASE = 'https://archive.org/services/img';
const ARCHIVE_EMBED_BASE = 'https://archive.org/embed';
const ARCHIVE_DETAILS_BASE = 'https://archive.org/details';
const ARCHIVE_DOWNLOAD_BASE = 'https://archive.org/download';

const BOOK_ADULT_BLOCKLIST =
  /\b(porn|xxx|erotica|hentai|nsfw|fetish|bdsm|explicit\s+sex)\b/i;

function makeBookNumericId(identifier: string): number {
  return hashArchiveIdentifierToMovieId(`book:${identifier}`);
}

function createBookItem(input: {
  identifier: string;
  title: string;
  author: string;
  year: string;
  category: string;
  language: string;
  languageCode: string;
  description: string;
  subjects?: string[];
  formats?: string[];
  downloadsCount?: number;
}): BookItem {
  const enc = encodeURIComponent(input.identifier);
  return {
    id: `book-${input.identifier}`,
    numericId: makeBookNumericId(input.identifier),
    identifier: input.identifier,
    title: input.title,
    author: input.author,
    year: input.year,
    category: input.category,
    language: input.language,
    languageCode: input.languageCode,
    description: input.description,
    subjects: input.subjects || [input.category],
    formats: input.formats || ['PDF', 'EPUB', 'Online Reader'],
    downloadsCount: input.downloadsCount,
    coverUrl: `${ARCHIVE_IMG_BASE}/${enc}`,
    readerEmbedUrl: `${ARCHIVE_EMBED_BASE}/${enc}`,
    readerPageUrl: `${ARCHIVE_DETAILS_BASE}/${enc}/mode/2up`,
    detailsUrl: `${ARCHIVE_DETAILS_BASE}/${enc}`,
    downloadDirUrl: `${ARCHIVE_DOWNLOAD_BASE}/${enc}`,
  };
}

/**
 * Verified public-domain Internet Archive books so the Featured Hero banner and rows
 * render with zero latency and remain resilient even under offline or strict CORS environments.
 */
export const CURATED_BOOKS_SEED: BookItem[] = [
  createBookItem({
    identifier: 'adventuresofsher00doylrich',
    title: 'The Adventures of Sherlock Holmes',
    author: 'Arthur Conan Doyle',
    year: '1892',
    category: 'Mystery & Detective',
    language: 'English',
    languageCode: 'eng',
    description:
      'Twelve iconic detective mysteries following Sherlock Holmes and Dr. John Watson through Victorian London, beginning with A Scandal in Bohemia and The Red-Headed League.',
    subjects: ['Mystery', 'Detective Fiction', 'Sherlock Holmes', 'Victorian London'],
    formats: ['PDF', 'EPUB', 'Plain Text', 'Online Reader'],
    downloadsCount: 820000,
  }),
  createBookItem({
    identifier: 'prideprejudice00austiala',
    title: 'Pride and Prejudice',
    author: 'Jane Austen',
    year: '1813',
    category: 'Fiction & Classics',
    language: 'English',
    languageCode: 'eng',
    description:
      'Jane Austen’s sparkling comedy of manners following Elizabeth Bennet and Fitzwilliam Darcy as wit, family pride, and social expectations collide in Regency England.',
    subjects: ['Classic Literature', 'Romance', 'Regency England', 'Fiction'],
    formats: ['PDF', 'EPUB', 'Plain Text', 'Online Reader'],
    downloadsCount: 950000,
  }),
  createBookItem({
    identifier: 'timemachine00welliala',
    title: 'The Time Machine',
    author: 'H. G. Wells',
    year: '1895',
    category: 'Science & Tech',
    language: 'English',
    languageCode: 'eng',
    description:
      'A Victorian inventor constructs a brass-and-quartz machine capable of traversing the fourth dimension, landing in the year 802,701 AD to witness humanity’s distant future.',
    subjects: ['Science Fiction', 'Time Travel', 'Futurism', 'Classics'],
    formats: ['PDF', 'EPUB', 'Plain Text', 'Online Reader'],
    downloadsCount: 540000,
  }),
  createBookItem({
    identifier: 'alicesadventures00carriala',
    title: "Alice's Adventures in Wonderland",
    author: 'Lewis Carroll',
    year: '1865',
    category: 'Kids & Fairy Tales',
    language: 'English',
    languageCode: 'eng',
    description:
      'Following a hurried White Rabbit down a burrow, young Alice tumbles into a whimsical subterranean realm of riddles, Cheshire Cats, and the Queen of Hearts.',
    subjects: ['Fairy Tales', 'Children’s Literature', 'Fantasy', 'Illustrated Classics'],
    formats: ['PDF', 'EPUB', 'Plain Text', 'Online Reader'],
    downloadsCount: 730000,
  }),
  createBookItem({
    identifier: 'frankensteinormo00sheliala',
    title: 'Frankenstein; or, The Modern Prometheus',
    author: 'Mary Wollstonecraft Shelley',
    year: '1818',
    category: 'Fiction & Classics',
    language: 'English',
    languageCode: 'eng',
    description:
      'Driven by scientific ambition, Victor Frankenstein animates a sentient creature in his laboratory, setting off a haunting gothic exploration of creation and responsibility.',
    subjects: ['Gothic Fiction', 'Science Fiction', 'Classic Literature'],
    formats: ['PDF', 'EPUB', 'Plain Text', 'Online Reader'],
    downloadsCount: 690000,
  }),
  createBookItem({
    identifier: 'artofwar00suntz',
    title: 'The Art of War',
    author: 'Sun Tzu (trans. Lionel Giles)',
    year: '1910',
    category: 'History & Biography',
    language: 'English',
    languageCode: 'eng',
    description:
      'The enduring ancient Chinese treatise on strategy, adaptability, intelligence, and leadership, annotated in Lionel Giles’ celebrated public-domain translation.',
    subjects: ['History', 'Strategy', 'Philosophy', 'Ancient China'],
    formats: ['PDF', 'EPUB', 'Plain Text', 'Online Reader'],
    downloadsCount: 610000,
  }),
  createBookItem({
    identifier: 'houndofbaskervil00doyliala',
    title: 'The Hound of the Baskervilles',
    author: 'Arthur Conan Doyle',
    year: '1902',
    category: 'Mystery & Detective',
    language: 'English',
    languageCode: 'eng',
    description:
      'When Sir Charles Baskerville dies beneath the fog of Dartmoor, Sherlock Holmes investigates an ancient family curse and a spectral hound prowling the moors.',
    subjects: ['Mystery', 'Detective', 'Gothic Thriller', 'Sherlock Holmes'],
    formats: ['PDF', 'EPUB', 'Plain Text', 'Online Reader'],
    downloadsCount: 480000,
  }),
  createBookItem({
    identifier: 'dracula00stokiala',
    title: 'Dracula',
    author: 'Bram Stoker',
    year: '1897',
    category: 'Mystery & Detective',
    language: 'English',
    languageCode: 'eng',
    description:
      'Told through diaries, letters, and ship logs, Jonathan Harker’s business trip to a Transylvanian castle unravels into a desperate race to stop Count Dracula.',
    subjects: ['Gothic Horror', 'Mystery', 'Classic Literature'],
    formats: ['PDF', 'EPUB', 'Plain Text', 'Online Reader'],
    downloadsCount: 640000,
  }),
  createBookItem({
    identifier: 'twentythousandle00verniala',
    title: 'Twenty Thousand Leagues Under the Sea',
    author: 'Jules Verne',
    year: '1870',
    category: 'Science & Tech',
    language: 'English',
    languageCode: 'eng',
    description:
      'Professor Aronnax embarks on an extraordinary voyage aboard Captain Nemo’s electric submarine Nautilus, exploring uncharted abyssal trenches and sunken ruins.',
    subjects: ['Science Fiction', 'Oceanography', 'Adventure', 'Engineering'],
    formats: ['PDF', 'EPUB', 'Plain Text', 'Online Reader'],
    downloadsCount: 410000,
  }),
  createBookItem({
    identifier: 'originofspecies00darwuoft',
    title: 'On the Origin of Species',
    author: 'Charles Darwin',
    year: '1859',
    category: 'Science & Tech',
    language: 'English',
    languageCode: 'eng',
    description:
      'Charles Darwin’s landmark foundation of evolutionary biology presenting evidence for natural selection gathered during the voyage of HMS Beagle.',
    subjects: ['Biology', 'Natural Science', 'Evolution', 'History of Science'],
    formats: ['PDF', 'EPUB', 'Plain Text', 'Online Reader'],
    downloadsCount: 520000,
  }),
  createBookItem({
    identifier: 'shorthistoryofwo00welliala',
    title: 'A Short History of the World',
    author: 'H. G. Wells',
    year: '1922',
    category: 'History & Biography',
    language: 'English',
    languageCode: 'eng',
    description:
      'A sweeping panoramic chronicle tracing planetary origins, early civilizations, classical empires, and the rise of modern global science and culture.',
    subjects: ['World History', 'Civilization', 'Non-Fiction'],
    formats: ['PDF', 'EPUB', 'Plain Text', 'Online Reader'],
    downloadsCount: 390000,
  }),
  createBookItem({
    identifier: 'grimmsfairytales00grimiala',
    title: "Grimm's Fairy Tales",
    author: 'Jacob & Wilhelm Grimm',
    year: '1909',
    category: 'Kids & Fairy Tales',
    language: 'English',
    languageCode: 'eng',
    description:
      'Illustrated treasury of beloved folklore tales including Cinderella, Hansel and Gretel, Rapunzel, Snow White, and Rumpelstiltskin.',
    subjects: ['Fairy Tales', 'Folklore', 'Children’s Books'],
    formats: ['PDF', 'EPUB', 'Plain Text', 'Online Reader'],
    downloadsCount: 460000,
  }),
  createBookItem({
    identifier: 'mobydickorwhale00melviala',
    title: 'Moby-Dick; or, The Whale',
    author: 'Herman Melville',
    year: '1851',
    category: 'Fiction & Classics',
    language: 'English',
    languageCode: 'eng',
    description:
      'Sailor Ishmael signs aboard the whaling ship Pequod under obsessive Captain Ahab in this monumental maritime epic of fate and the open ocean.',
    subjects: ['Maritime Fiction', 'American Classics', 'Adventure'],
    formats: ['PDF', 'EPUB', 'Plain Text', 'Online Reader'],
    downloadsCount: 510000,
  }),
  createBookItem({
    identifier: 'FantasticComics01',
    title: 'Fantastic Comics #1 (Golden Age)',
    author: 'Fox Feature Syndicate',
    year: '1939',
    category: 'Comics & Periodicals',
    language: 'English',
    languageCode: 'eng',
    description:
      'Historic Golden Age full-color comic book featuring Samson, Stardust the Super Wizard, and pulp sci-fi adventure strips preserved in the Digital Comic Museum.',
    subjects: ['Golden Age Comics', 'Comic Books', 'Pulp Sci-Fi'],
    formats: ['PDF', 'CBZ', 'Online Reader'],
    downloadsCount: 280000,
  }),
  createBookItem({
    identifier: 'BlueBeetle01',
    title: 'The Blue Beetle #1 (1939)',
    author: 'Fox Feature Syndicate',
    year: '1939',
    category: 'Comics & Periodicals',
    language: 'English',
    languageCode: 'eng',
    description:
      'Classic 1939 mystery-hero comic issue starring rookie patrolman Dan Garret fighting urban crime in full vintage four-color panels.',
    subjects: ['Golden Age Comics', 'Superhero', 'Mystery Comics'],
    formats: ['PDF', 'CBZ', 'Online Reader'],
    downloadsCount: 230000,
  }),
  createBookItem({
    identifier: 'lesmiserables01hugoiala',
    title: 'Les Misérables (Vol. I)',
    author: 'Victor Hugo',
    year: '1862',
    category: 'Fiction & Classics',
    language: 'French',
    languageCode: 'fre',
    description:
      'Victor Hugo’s monumental 19th-century epic of redemption, justice, and compassion following Jean Valjean across revolutionary France.',
    subjects: ['French Literature', 'Classic Novels', 'Historical Fiction'],
    formats: ['PDF', 'EPUB', 'Plain Text', 'Online Reader'],
    downloadsCount: 340000,
  }),
];

export const FEATURED_HERO_BOOKS: BookItem[] = [
  CURATED_BOOKS_SEED[0], // Sherlock Holmes
  CURATED_BOOKS_SEED[2], // The Time Machine
  CURATED_BOOKS_SEED[1], // Pride and Prejudice
  CURATED_BOOKS_SEED[3], // Alice in Wonderland
  CURATED_BOOKS_SEED[5], // The Art of War
  CURATED_BOOKS_SEED[13], // Fantastic Comics #1
];

export function bookToTmdbMovie(book: BookItem): TmdbMovie {
  return {
    id: book.numericId,
    title: book.title,
    overview: `${book.author ? `By ${book.author} · ` : ''}${book.description}`,
    poster_path: book.coverUrl || null,
    backdrop_path: book.coverUrl || null,
    release_date: /^\d{4}$/.test(book.year) ? `${book.year}-01-01` : '',
    vote_average: 8.0,
    vote_count: book.downloadsCount || 100,
    popularity: 100,
    genre_ids: [],
    archiveId: book.identifier,
    isFreeFullMovie: true,
    licenseLabel: `Book · ${book.language}`,
  };
}

interface RawArchiveBookDoc {
  identifier?: string;
  title?: string | string[];
  creator?: string | string[];
  year?: string | number;
  date?: string;
  language?: string | string[];
  subject?: string | string[];
  description?: string | string[];
  downloads?: number;
  format?: string | string[];
}

function cleanText(val?: string | string[] | number): string {
  if (val === undefined || val === null) return '';
  const raw = Array.isArray(val) ? val.join(', ') : String(val);
  return raw.replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ').trim();
}

function normalizeLanguage(rawLang?: string | string[]): { label: string; code: string } {
  const first = Array.isArray(rawLang) ? rawLang[0] : rawLang;
  const val = (first || '').trim().toLowerCase();
  if (!val) return { label: 'English', code: 'eng' };
  if (val.startsWith('eng')) return { label: 'English', code: 'eng' };
  if (val.startsWith('fre') || val.startsWith('fra')) return { label: 'French', code: 'fre' };
  if (val.startsWith('ger') || val.startsWith('deu')) return { label: 'German', code: 'ger' };
  if (val.startsWith('spa') || val.startsWith('esp')) return { label: 'Spanish', code: 'spa' };
  if (val.startsWith('rus')) return { label: 'Russian', code: 'rus' };
  if (val.startsWith('sin')) return { label: 'Sinhala', code: 'sin' };
  if (val.startsWith('tam')) return { label: 'Tamil', code: 'tam' };
  if (val.startsWith('hin')) return { label: 'Hindi', code: 'hin' };
  const titled = first ? first.trim().slice(0, 24) : 'International';
  return {
    label: titled.charAt(0).toUpperCase() + titled.slice(1),
    code: 'other',
  };
}

function buildCategoryClause(category: BookCategoryId): string {
  switch (category) {
    case 'mystery-detective':
      return '(subject:(mystery) OR subject:(detective) OR subject:(crime) OR subject:("mystery fiction") OR title:(sherlock) OR title:(mystery))';
    case 'fiction-classics':
      return '(subject:(fiction) OR subject:(classics) OR subject:(literature) OR collection:(gutenberg) OR collection:(americana))';
    case 'science-tech':
      return '(subject:(science) OR subject:(technology) OR subject:(physics) OR subject:(astronomy) OR subject:(mathematics) OR subject:(engineering) OR subject:(computer))';
    case 'history-biography':
      return '(subject:(history) OR subject:(biography) OR subject:(memoirs) OR subject:(civilization))';
    case 'kids-fairy-tales':
      return '(subject:("fairy tales") OR subject:(children) OR subject:(juvenile) OR collection:(iacl) OR subject:(fables))';
    case 'comics-periodicals':
      return '(collection:(comics) OR collection:(comic_books) OR collection:(pulpmagazinearchive) OR collection:(magazine_rack) OR subject:(comics) OR subject:(periodicals))';
    case 'all':
    case 'browse':
    default:
      return '(collection:(texts) OR collection:(gutenberg) OR collection:(americana) OR collection:(opensource) OR collection:(comics))';
  }
}

function buildLanguageClause(language: BookLanguageId): string {
  switch (language) {
    case 'eng':
      return ' AND language:(eng OR English)';
    case 'fre':
      return ' AND language:(fre OR fra OR French)';
    case 'ger':
      return ' AND language:(ger OR deu OR German)';
    case 'spa':
      return ' AND language:(spa OR Spanish)';
    case 'rus':
      return ' AND language:(rus OR Russian)';
    case 'sin':
      return ' AND language:(sin OR Sinhala OR Sinhalese)';
    case 'tam':
      return ' AND language:(tam OR Tamil)';
    case 'hin':
      return ' AND language:(hin OR Hindi)';
    case 'other':
      return ' AND -language:(eng OR English OR fre OR fra OR French OR ger OR deu OR German OR spa OR Spanish OR rus OR Russian OR sin OR Sinhala OR tam OR Tamil OR hin OR Hindi)';
    case 'all':
    default:
      return '';
  }
}

function buildArchiveBookQuery(
  category: BookCategoryId,
  language: BookLanguageId,
  searchTerm: string
): string {
  const safeSearch = searchTerm.replace(/["():\[\]{}]/g, ' ').trim();
  const catClause = buildCategoryClause(category);
  const langClause = buildLanguageClause(language);
  const searchClause = safeSearch
    ? ` AND (title:(${safeSearch}) OR creator:(${safeSearch}) OR subject:(${safeSearch}) OR description:(${safeSearch}))`
    : '';

  return `mediatype:(texts) AND ${catClause}${langClause}${searchClause}`;
}

const booksPageCache = new Map<string, { expiresAt: number; result: BooksPageResult }>();
const BOOKS_CACHE_TTL_MS = 10 * 60 * 1000;

/**
 * Dynamically queries Internet Archive's Advanced Search JSON API for open-access books
 * with zero API key, supporting category filtering, language selection, live search, and pagination.
 */
export async function fetchBooksCatalogPage(options: {
  category: BookCategoryId;
  language: BookLanguageId;
  query: string;
  page: number;
  rows?: number;
  signal?: AbortSignal;
}): Promise<BooksPageResult> {
  const { category, language, query, page, rows = 24, signal } = options;
  const trimmedQ = query.trim();
  const cacheKey = `${category}|${language}|${trimmedQ.toLowerCase()}|${page}|${rows}`;
  const cached = booksPageCache.get(cacheKey);
  if (cached && cached.expiresAt > Date.now()) {
    return cached.result;
  }

  const items: BookItem[] = [];
  const seen = new Set<string>();
  const pushBook = (book: BookItem) => {
    if (seen.has(book.identifier)) return;
    seen.add(book.identifier);
    items.push(book);
  };

  // Seed instant curated classics on page 1 when matching category/language/search
  if (page === 1) {
    const qLower = trimmedQ.toLowerCase();
    const catLabel = BOOK_CATEGORY_TABS.find((t) => t.id === category)?.label;
    for (const seed of CURATED_BOOKS_SEED) {
      const matchesCat =
        category === 'all' || category === 'browse' || seed.category === catLabel;
      const matchesLang = language === 'all' || seed.languageCode === language;
      const matchesQ =
        !qLower ||
        seed.title.toLowerCase().includes(qLower) ||
        seed.author.toLowerCase().includes(qLower) ||
        seed.description.toLowerCase().includes(qLower) ||
        seed.subjects.some((s) => s.toLowerCase().includes(qLower));
      if (matchesCat && matchesLang && matchesQ) {
        pushBook(seed);
      }
    }
  }

  let totalFound = items.length;

  try {
    const url = new URL(ARCHIVE_SEARCH_API);
    url.searchParams.set('q', buildArchiveBookQuery(category, language, trimmedQ));
    url.searchParams.append(
      'fl[]',
      'identifier,title,creator,year,date,language,subject,description,downloads,format'
    );
    url.searchParams.append('sort[]', 'downloads desc');
    url.searchParams.set('rows', String(rows));
    url.searchParams.set('page', String(page));
    url.searchParams.set('output', 'json');

    const res = await fetch(url.toString(), {
      headers: { Accept: 'application/json' },
      signal,
    });

    if (res.ok) {
      const json = (await res.json()) as {
        response?: { numFound?: number; docs?: RawArchiveBookDoc[] };
      };
      const numFound = Number(json.response?.numFound || 0);
      totalFound = Math.max(numFound, items.length);
      const docs = json.response?.docs || [];
      const fallbackCatLabel =
        BOOK_CATEGORY_TABS.find((t) => t.id === category)?.label || 'Digital Library';
      const normalizedCategory =
        fallbackCatLabel === 'All Books' || fallbackCatLabel === 'Browse All'
          ? 'Digital Library'
          : fallbackCatLabel;

      for (const doc of docs) {
        const identifier = (doc.identifier || '').trim();
        if (!identifier || !/^[a-zA-Z0-9._\-]+$/.test(identifier)) continue;

        const title = cleanText(doc.title);
        if (!title || title.length < 2) continue;

        const rawSubjects = Array.isArray(doc.subject)
          ? doc.subject.map((s) => cleanText(s)).filter(Boolean)
          : cleanText(doc.subject)
              .split(/[;,]/)
              .map((s) => s.trim())
              .filter(Boolean);

        if (BOOK_ADULT_BLOCKLIST.test(`${title} ${rawSubjects.join(' ')}`)) continue;

        const author = cleanText(doc.creator).slice(0, 100) || 'Archive Contributor';
        const yearRaw = doc.year
          ? String(doc.year).slice(0, 4)
          : doc.date
            ? String(doc.date).slice(0, 4)
            : '';
        const year = /^\d{4}$/.test(yearRaw) ? yearRaw : 'Classic';
        const lang = normalizeLanguage(doc.language);
        const description =
          cleanText(doc.description).slice(0, 520) ||
          `Open-access digital text hosted on the Internet Archive (${lang.label}) with online BookReader and downloadable formats.`;

        const rawFormats = Array.isArray(doc.format)
          ? doc.format
          : doc.format
            ? [String(doc.format)]
            : [];
        const friendlyFormats = extractFriendlyFormats(rawFormats);

        pushBook(
          createBookItem({
            identifier,
            title: title.slice(0, 140),
            author,
            year,
            category: normalizedCategory,
            language: lang.label,
            languageCode: lang.code,
            description,
            subjects: rawSubjects.slice(0, 6),
            formats: friendlyFormats,
            downloadsCount: typeof doc.downloads === 'number' ? doc.downloads : undefined,
          })
        );
      }
    }
  } catch (err) {
    if ((err as { name?: string })?.name === 'AbortError') {
      throw err;
    }
    if (items.length === 0 && page === 1 && !trimmedQ && language === 'all') {
      CURATED_BOOKS_SEED.forEach(pushBook);
    }
  }

  const effectiveTotal = Math.max(totalFound, items.length);
  const result: BooksPageResult = {
    items,
    page,
    totalPages: Math.max(1, Math.min(2000, Math.ceil(effectiveTotal / rows))),
    totalFound: effectiveTotal,
  };

  booksPageCache.set(cacheKey, { expiresAt: Date.now() + BOOKS_CACHE_TTL_MS, result });
  return result;
}

function extractFriendlyFormats(rawFormats: string[]): string[] {
  const joined = rawFormats.join(' | ').toLowerCase();
  const out: string[] = [];
  if (joined.includes('pdf')) out.push('PDF');
  if (joined.includes('epub')) out.push('EPUB');
  if (joined.includes('kindle') || joined.includes('mobi') || joined.includes('azw')) {
    out.push('Kindle');
  }
  if (joined.includes('djvu txt') || joined.includes('full text') || joined.includes('text')) {
    out.push('Plain Text');
  }
  if (joined.includes('cbz') || joined.includes('cbr')) out.push('Comic Archive');
  if (out.length === 0) out.push('Online Reader');
  return out;
}

/**
 * Fetch curated Netflix-style horizontal book rows in parallel for the Books home view.
 */
export async function fetchCuratedBookRows(
  language: BookLanguageId = 'all',
  signal?: AbortSignal
): Promise<CuratedBookRows> {
  const [mysteryRes, fictionRes, scienceRes, historyRes, kidsRes, comicsRes] =
    await Promise.allSettled([
      fetchBooksCatalogPage({
        category: 'mystery-detective',
        language,
        query: '',
        page: 1,
        rows: 14,
        signal,
      }),
      fetchBooksCatalogPage({
        category: 'fiction-classics',
        language,
        query: '',
        page: 1,
        rows: 14,
        signal,
      }),
      fetchBooksCatalogPage({
        category: 'science-tech',
        language,
        query: '',
        page: 1,
        rows: 14,
        signal,
      }),
      fetchBooksCatalogPage({
        category: 'history-biography',
        language,
        query: '',
        page: 1,
        rows: 14,
        signal,
      }),
      fetchBooksCatalogPage({
        category: 'kids-fairy-tales',
        language,
        query: '',
        page: 1,
        rows: 14,
        signal,
      }),
      fetchBooksCatalogPage({
        category: 'comics-periodicals',
        language,
        query: '',
        page: 1,
        rows: 14,
        signal,
      }),
    ]);

  const byCat = (label: string) => CURATED_BOOKS_SEED.filter((b) => b.category === label);

  return {
    featured: CURATED_BOOKS_SEED.slice(0, 12),
    mysteryDetective:
      mysteryRes.status === 'fulfilled' && mysteryRes.value.items.length > 0
        ? mysteryRes.value.items
        : byCat('Mystery & Detective'),
    fictionClassics:
      fictionRes.status === 'fulfilled' && fictionRes.value.items.length > 0
        ? fictionRes.value.items
        : byCat('Fiction & Classics'),
    scienceTech:
      scienceRes.status === 'fulfilled' && scienceRes.value.items.length > 0
        ? scienceRes.value.items
        : byCat('Science & Tech'),
    historyBiography:
      historyRes.status === 'fulfilled' && historyRes.value.items.length > 0
        ? historyRes.value.items
        : byCat('History & Biography'),
    kidsFairyTales:
      kidsRes.status === 'fulfilled' && kidsRes.value.items.length > 0
        ? kidsRes.value.items
        : byCat('Kids & Fairy Tales'),
    comicsPeriodicals:
      comicsRes.status === 'fulfilled' && comicsRes.value.items.length > 0
        ? comicsRes.value.items
        : byCat('Comics & Periodicals'),
  };
}

interface ArchiveMetadataFile {
  name?: string;
  format?: string;
  size?: string | number;
  private?: string | boolean;
}

interface ArchiveMetadataResponse {
  metadata?: {
    description?: string | string[];
    publisher?: string | string[];
    imagecount?: string | number;
    subject?: string | string[];
    language?: string | string[];
    isbn?: string | string[];
    'access-restricted-item'?: string | boolean;
  };
  files?: ArchiveMetadataFile[];
}

const metadataCache = new Map<string, BookRichMetadata>();

function formatFileSize(bytesRaw?: string | number): string | undefined {
  const num = Number(bytesRaw);
  if (!Number.isFinite(num) || num <= 0) return undefined;
  if (num >= 1024 * 1024) return `${(num / (1024 * 1024)).toFixed(1)} MB`;
  if (num >= 1024) return `${Math.round(num / 1024)} KB`;
  return `${num} B`;
}

/**
 * Fetches full Internet Archive metadata and direct downloadable PDF / EPUB / Text links
 * when the user opens a book detail view. Fails gracefully on CORS/network errors.
 */
export async function fetchBookMetadataDetails(
  identifier: string,
  signal?: AbortSignal
): Promise<BookRichMetadata> {
  const cached = metadataCache.get(identifier);
  if (cached) return cached;

  const fallback: BookRichMetadata = {
    subjects: [],
    downloads: [
      {
        format: 'Archive',
        label: 'All Archive Downloads',
        url: `${ARCHIVE_DOWNLOAD_BASE}/${encodeURIComponent(identifier)}`,
      },
    ],
    isBorrowOnly: false,
  };

  try {
    const res = await fetch(`${ARCHIVE_METADATA_API}/${encodeURIComponent(identifier)}`, {
      headers: { Accept: 'application/json' },
      signal,
    });
    if (!res.ok) return fallback;

    const json = (await res.json()) as ArchiveMetadataResponse;
    const meta = json.metadata || {};
    const files = Array.isArray(json.files) ? json.files : [];
    const isBorrowOnly =
      meta['access-restricted-item'] === true ||
      String(meta['access-restricted-item'] || '').toLowerCase() === 'true';

    const publicFiles = files.filter(
      (f) => f.name && f.private !== true && String(f.private || '').toLowerCase() !== 'true'
    );

    const downloads: BookDownloadLink[] = [];
    const pickedFormats = new Set<string>();

    const pickFile = (
      key: string,
      label: string,
      predicate: (f: ArchiveMetadataFile) => boolean
    ) => {
      if (pickedFormats.has(key)) return;
      const match = publicFiles.find(predicate);
      if (match?.name) {
        pickedFormats.add(key);
        const encodedPath = match.name
          .split('/')
          .map((seg) => encodeURIComponent(seg))
          .join('/');
        downloads.push({
          format: key,
          label,
          url: `${ARCHIVE_DOWNLOAD_BASE}/${encodeURIComponent(identifier)}/${encodedPath}`,
          sizeLabel: formatFileSize(match.size),
        });
      }
    };

    pickFile(
      'PDF',
      'Download PDF',
      (f) =>
        /\.pdf$/i.test(f.name || '') &&
        !/encrypted|_bw\.pdf$/i.test(f.name || '')
    );
    pickFile(
      'EPUB',
      'Download EPUB',
      (f) => /\.epub$/i.test(f.name || '') && !/encrypted/i.test(f.name || '')
    );
    pickFile(
      'Kindle',
      'Download Kindle',
      (f) => /\.(mobi|azw3)$/i.test(f.name || '')
    );
    pickFile(
      'TXT',
      'Download Plain Text',
      (f) => /(_djvu\.txt|\.txt)$/i.test(f.name || '') && !/meta|files/i.test(f.name || '')
    );
    pickFile(
      'CBZ',
      'Download Comic (CBZ)',
      (f) => /\.(cbz|cbr)$/i.test(f.name || '')
    );

    // Always offer direct Archive download directory as a reliable fallback
    downloads.push({
      format: 'Archive',
      label: isBorrowOnly ? 'Borrow / View on Archive.org' : 'All Download Formats',
      url: isBorrowOnly
        ? `${ARCHIVE_DETAILS_BASE}/${encodeURIComponent(identifier)}`
        : `${ARCHIVE_DOWNLOAD_BASE}/${encodeURIComponent(identifier)}`,
    });

    const rawSubjects = Array.isArray(meta.subject)
      ? meta.subject.map((s) => cleanText(s)).filter(Boolean)
      : cleanText(meta.subject)
          .split(/[;,]/)
          .map((s) => s.trim())
          .filter(Boolean);

    const parsedPages = Number(meta.imagecount);

    const txtDownload = downloads.find((d) => d.format === 'TXT');

    const rich: BookRichMetadata = {
      description: cleanText(meta.description).slice(0, 1400) || undefined,
      publisher: cleanText(meta.publisher).slice(0, 140) || undefined,
      pageCount: Number.isFinite(parsedPages) && parsedPages > 0 ? parsedPages : undefined,
      subjects: rawSubjects.slice(0, 10),
      language: meta.language ? normalizeLanguage(meta.language).label : undefined,
      isbn: cleanText(meta.isbn).slice(0, 40) || undefined,
      downloads,
      textFileUrl: txtDownload?.url,
      isBorrowOnly,
    };

    metadataCache.set(identifier, rich);
    return rich;
  } catch {
    return fallback;
  }
}
