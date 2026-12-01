import type { UnifiedPlayableMedia } from '../components/UnifiedMediaPlayerSection';

export type PublicMovieCategoryId =
  | 'all'
  | 'action-adventure'
  | 'scifi-horror'
  | 'comedy-classics'
  | 'noir-mystery'
  | 'itunes-yts';

export interface PublicMovieItem {
  id: string;
  title: string;
  year: string;
  category: string;
  source: 'Internet Archive' | 'iTunes Movies' | 'YTS Public' | 'Classic Archive';
  rating?: string;
  runtime?: string;
  description: string;
  posterUrl: string;
  embedUrl?: string;
  directVideoUrl?: string;
  externalUrl: string;
  alternateEmbedUrl?: string;
  alternateLabel?: string;
  archiveId?: string;
  imdbId?: string;
}

export interface PublicMoviesPageResult {
  items: PublicMovieItem[];
  page: number;
  totalPages: number;
  totalFound: number;
  sourcesUsed: string[];
}

export const PUBLIC_MOVIE_CATEGORIES: { id: PublicMovieCategoryId; label: string }[] = [
  { id: 'all', label: 'All Free Movies' },
  { id: 'action-adventure', label: 'Action & Adventure' },
  { id: 'scifi-horror', label: 'Sci-Fi & Horror' },
  { id: 'comedy-classics', label: 'Comedy & Classics' },
  { id: 'noir-mystery', label: 'Film Noir & Mystery' },
  { id: 'itunes-yts', label: 'iTunes & YTS Discover' },
];

const ARCHIVE_SEARCH_API = 'https://archive.org/advancedsearch.php';
const ARCHIVE_THUMB_BASE = 'https://archive.org/services/img';
const ARCHIVE_EMBED_BASE = 'https://archive.org/embed';
const ARCHIVE_DETAILS_BASE = 'https://archive.org/details';

const ADULT_FILTER =
  /\b(sex|porn|xxx|erotic|nude|nudist|stripper|burlesque|stag|adult\s+film)\b/i;

/**
 * Curated fallback catalog of verified, instantly playable public-domain & open-access movies
 * so the Movies catalog works immediately even offline or under strict network firewalls.
 */
export const CURATED_PUBLIC_MOVIES: PublicMovieItem[] = [
  {
    id: 'ia-night_of_the_living_dead',
    archiveId: 'night_of_the_living_dead',
    imdbId: 'tt0063350',
    title: 'Night of the Living Dead',
    year: '1968',
    category: 'Sci-Fi & Horror',
    source: 'Classic Archive',
    rating: '7.8',
    runtime: '96 min',
    description:
      'A ragtag group of Pennsylvanians barricade themselves in an old farmhouse to remain safe from a horde of relentless flesh-eating ghouls.',
    posterUrl: `${ARCHIVE_THUMB_BASE}/night_of_the_living_dead`,
    embedUrl: `${ARCHIVE_EMBED_BASE}/night_of_the_living_dead?autoplay=1`,
    externalUrl: `${ARCHIVE_DETAILS_BASE}/night_of_the_living_dead`,
  },
  {
    id: 'ia-Charade1963',
    archiveId: 'Charade1963',
    imdbId: 'tt0056923',
    title: 'Charade',
    year: '1963',
    category: 'Film Noir & Mystery',
    source: 'Classic Archive',
    rating: '7.9',
    runtime: '113 min',
    description:
      'Romance and suspense intertwine in Paris as a woman played by Audrey Hepburn is pursued by several men seeking a fortune stolen by her late husband.',
    posterUrl: `${ARCHIVE_THUMB_BASE}/Charade1963`,
    embedUrl: `${ARCHIVE_EMBED_BASE}/Charade1963?autoplay=1`,
    externalUrl: `${ARCHIVE_DETAILS_BASE}/Charade1963`,
  },
  {
    id: 'ia-his_girl_friday',
    archiveId: 'his_girl_friday',
    imdbId: 'tt0032599',
    title: 'His Girl Friday',
    year: '1940',
    category: 'Comedy & Classics',
    source: 'Classic Archive',
    rating: '7.8',
    runtime: '92 min',
    description:
      'A fast-talking newspaper editor uses every scheme imaginable to keep his ex-wife and ace reporter from remarrying and leaving journalism.',
    posterUrl: `${ARCHIVE_THUMB_BASE}/his_girl_friday`,
    embedUrl: `${ARCHIVE_EMBED_BASE}/his_girl_friday?autoplay=1`,
    externalUrl: `${ARCHIVE_DETAILS_BASE}/his_girl_friday`,
  },
  {
    id: 'ia-house_on_haunted_hill_ipod',
    archiveId: 'house_on_haunted_hill_ipod',
    imdbId: 'tt0051744',
    title: 'House on Haunted Hill',
    year: '1959',
    category: 'Sci-Fi & Horror',
    source: 'Classic Archive',
    rating: '6.9',
    runtime: '75 min',
    description:
      'Vincent Price stars as an eccentric millionaire who offers five guests $10,000 each if they survive a night locked inside a haunted mansion.',
    posterUrl: `${ARCHIVE_THUMB_BASE}/house_on_haunted_hill_ipod`,
    embedUrl: `${ARCHIVE_EMBED_BASE}/house_on_haunted_hill_ipod?autoplay=1`,
    externalUrl: `${ARCHIVE_DETAILS_BASE}/house_on_haunted_hill_ipod`,
  },
  {
    id: 'ia-TheGeneral1926',
    archiveId: 'TheGeneral1926',
    imdbId: 'tt0017925',
    title: 'The General',
    year: '1926',
    category: 'Action & Adventure',
    source: 'Classic Archive',
    rating: '8.1',
    runtime: '78 min',
    description:
      'Buster Keaton’s breathtaking stunt masterpiece follows a devoted locomotive engineer pursuing stolen train lines across enemy territory.',
    posterUrl: `${ARCHIVE_THUMB_BASE}/TheGeneral1926`,
    embedUrl: `${ARCHIVE_EMBED_BASE}/TheGeneral1926?autoplay=1`,
    externalUrl: `${ARCHIVE_DETAILS_BASE}/TheGeneral1926`,
  },
  {
    id: 'ia-metropolis_202511',
    archiveId: 'metropolis_202511',
    imdbId: 'tt0017136',
    title: 'Metropolis',
    year: '1927',
    category: 'Sci-Fi & Horror',
    source: 'Classic Archive',
    rating: '8.3',
    runtime: '148 min',
    description:
      'Fritz Lang’s cyberpunk-forerunner sci-fi epic set in a towering futuristic city sharply divided between subterranean workers and sky-high elites.',
    posterUrl: `${ARCHIVE_THUMB_BASE}/metropolis_202511`,
    embedUrl: `${ARCHIVE_EMBED_BASE}/metropolis_202511?autoplay=1`,
    externalUrl: `${ARCHIVE_DETAILS_BASE}/metropolis_202511`,
  },
  {
    id: 'ia-nosferatu_1922',
    archiveId: 'nosferatu_1922',
    imdbId: 'tt0013442',
    title: 'Nosferatu: A Symphony of Horror',
    year: '1922',
    category: 'Sci-Fi & Horror',
    source: 'Classic Archive',
    rating: '7.9',
    runtime: '94 min',
    description:
      'Vampire Count Orlok brings terror from Transylvania to a quiet German port town in F. W. Murnau’s legendary expressionist horror classic.',
    posterUrl: `${ARCHIVE_THUMB_BASE}/nosferatu_1922`,
    embedUrl: `${ARCHIVE_EMBED_BASE}/nosferatu_1922?autoplay=1`,
    externalUrl: `${ARCHIVE_DETAILS_BASE}/nosferatu_1922`,
  },
  {
    id: 'ia-CarnivalofSouls',
    archiveId: 'CarnivalofSouls',
    imdbId: 'tt0055830',
    title: 'Carnival of Souls',
    year: '1962',
    category: 'Sci-Fi & Horror',
    source: 'Classic Archive',
    rating: '7.1',
    runtime: '78 min',
    description:
      'After surviving a surreal river crash, a young organist moves to a new city where ghostly visions pull her toward an abandoned lakeside pavilion.',
    posterUrl: `${ARCHIVE_THUMB_BASE}/CarnivalofSouls`,
    embedUrl: `${ARCHIVE_EMBED_BASE}/CarnivalofSouls?autoplay=1`,
    externalUrl: `${ARCHIVE_DETAILS_BASE}/CarnivalofSouls`,
  },
  {
    id: 'ia-doa-1950_202506',
    archiveId: 'doa-1950_202506',
    imdbId: 'tt0042369',
    title: 'D.O.A.',
    year: '1950',
    category: 'Film Noir & Mystery',
    source: 'Classic Archive',
    rating: '7.2',
    runtime: '83 min',
    description:
      'Poisoned with a slow-acting toxin, an accountant races across San Francisco and Los Angeles to unmask his own killer before time runs out.',
    posterUrl: `${ARCHIVE_THUMB_BASE}/doa-1950_202506`,
    embedUrl: `${ARCHIVE_EMBED_BASE}/doa-1950_202506?autoplay=1`,
    externalUrl: `${ARCHIVE_DETAILS_BASE}/doa-1950_202506`,
  },
  {
    id: 'ia-ThePhantomoftheOpera',
    archiveId: 'ThePhantomoftheOpera',
    imdbId: 'tt0016220',
    title: 'The Phantom of the Opera',
    year: '1925',
    category: 'Sci-Fi & Horror',
    source: 'Classic Archive',
    rating: '7.5',
    runtime: '93 min',
    description:
      'Lon Chaney stars as the masked musical genius lurking beneath the Paris Opera House in this atmospheric gothic thriller.',
    posterUrl: `${ARCHIVE_THUMB_BASE}/ThePhantomoftheOpera`,
    embedUrl: `${ARCHIVE_EMBED_BASE}/ThePhantomoftheOpera?autoplay=1`,
    externalUrl: `${ARCHIVE_DETAILS_BASE}/ThePhantomoftheOpera`,
  },
  {
    id: 'ia-The_Little_Shop_of_Horrors.mpeg',
    archiveId: 'The_Little_Shop_of_Horrors.mpeg',
    imdbId: 'tt0054033',
    title: 'The Little Shop of Horrors',
    year: '1960',
    category: 'Comedy & Classics',
    source: 'Classic Archive',
    rating: '6.5',
    runtime: '72 min',
    description:
      'Roger Corman’s cult dark comedy about a timid florist assistant who nurtures a talking carnivorous plant with an insatiable appetite.',
    posterUrl: `${ARCHIVE_THUMB_BASE}/The_Little_Shop_of_Horrors.mpeg`,
    embedUrl: `${ARCHIVE_EMBED_BASE}/The_Little_Shop_of_Horrors.mpeg?autoplay=1`,
    externalUrl: `${ARCHIVE_DETAILS_BASE}/The_Little_Shop_of_Horrors.mpeg`,
  },
  {
    id: 'ia-tearsofsteelblendervfxopenmovie800p',
    archiveId: 'tearsofsteelblendervfxopenmovie800p',
    imdbId: 'tt2285752',
    title: 'Tears of Steel',
    year: '2012',
    category: 'Action & Adventure',
    source: 'Classic Archive',
    rating: '7.2',
    runtime: '12 min',
    description:
      'Cyberpunk VFX open film set in a futuristic Amsterdam where warriors and scientists battle rogue robots to rewrite history.',
    posterUrl: `${ARCHIVE_THUMB_BASE}/tearsofsteelblendervfxopenmovie800p`,
    embedUrl: `${ARCHIVE_EMBED_BASE}/tearsofsteelblendervfxopenmovie800p?autoplay=1`,
    externalUrl: `${ARCHIVE_DETAILS_BASE}/tearsofsteelblendervfxopenmovie800p`,
  },
  {
    id: 'ia-TheFastandtheFuriousJohnIreland1954goofyrip',
    archiveId: 'TheFastandtheFuriousJohnIreland1954goofyrip',
    imdbId: 'tt0046969',
    title: 'The Fast and the Furious (1955)',
    year: '1955',
    category: 'Action & Adventure',
    source: 'Classic Archive',
    rating: '5.9',
    runtime: '73 min',
    description:
      'An innocent fugitive hijacks a sports car and enters a high-speed cross-border road race to prove his innocence.',
    posterUrl: `${ARCHIVE_THUMB_BASE}/TheFastandtheFuriousJohnIreland1954goofyrip`,
    embedUrl: `${ARCHIVE_EMBED_BASE}/TheFastandtheFuriousJohnIreland1954goofyrip?autoplay=1`,
    externalUrl: `${ARCHIVE_DETAILS_BASE}/TheFastandtheFuriousJohnIreland1954goofyrip`,
  },
  {
    id: 'ia-the_39_steps_1935',
    archiveId: 'the_39_steps_1935',
    imdbId: 'tt0026029',
    title: 'The 39 Steps',
    year: '1935',
    category: 'Film Noir & Mystery',
    source: 'Classic Archive',
    rating: '7.6',
    runtime: '86 min',
    description:
      'Alfred Hitchcock’s taut espionage thriller about a man falsely accused of murder who flees across Scotland to stop a spy ring.',
    posterUrl: `${ARCHIVE_THUMB_BASE}/the_39_steps_1935`,
    embedUrl: `${ARCHIVE_EMBED_BASE}/the_39_steps_1935?autoplay=1`,
    externalUrl: `${ARCHIVE_DETAILS_BASE}/the_39_steps_1935`,
  },
  {
    id: 'ia-Plan_9_from_Outer_Space_1959',
    archiveId: 'Plan_9_from_Outer_Space_1959',
    imdbId: 'tt0052077',
    title: 'Plan 9 from Outer Space',
    year: '1959',
    category: 'Sci-Fi & Horror',
    source: 'Classic Archive',
    rating: '5.4',
    runtime: '79 min',
    description:
      'Aliens implement a bizarre resurrection scheme over California in Ed Wood’s famously entertaining cult science-fiction classic.',
    posterUrl: `${ARCHIVE_THUMB_BASE}/Plan_9_from_Outer_Space_1959`,
    embedUrl: `${ARCHIVE_EMBED_BASE}/Plan_9_from_Outer_Space_1959?autoplay=1`,
    externalUrl: `${ARCHIVE_DETAILS_BASE}/Plan_9_from_Outer_Space_1959`,
  },
  {
    id: 'ia-SherlockJr1924',
    archiveId: 'SherlockJr1924',
    imdbId: 'tt0015324',
    title: 'Sherlock Jr.',
    year: '1924',
    category: 'Comedy & Classics',
    source: 'Classic Archive',
    rating: '8.2',
    runtime: '45 min',
    description:
      'A cinema projectionist longing to be a detective literally steps inside the movie screen in Buster Keaton’s ingenious visual comedy.',
    posterUrl: `${ARCHIVE_THUMB_BASE}/SherlockJr1924`,
    embedUrl: `${ARCHIVE_EMBED_BASE}/SherlockJr1924?autoplay=1`,
    externalUrl: `${ARCHIVE_DETAILS_BASE}/SherlockJr1924`,
  },
];

interface RawArchiveMovieDoc {
  identifier?: string;
  title?: string | string[];
  year?: string | number;
  description?: string | string[];
  subject?: string | string[];
  downloads?: number;
}

interface RawItunesMovie {
  trackId?: number;
  trackName?: string;
  releaseDate?: string;
  primaryGenreName?: string;
  longDescription?: string;
  shortDescription?: string;
  artworkUrl100?: string;
  previewUrl?: string;
  trackViewUrl?: string;
  trackTimeMillis?: number;
}

interface RawYtsMovie {
  id?: number;
  imdb_code?: string;
  title?: string;
  year?: number;
  rating?: number;
  runtime?: number;
  genres?: string[];
  summary?: string;
  description_full?: string;
  medium_cover_image?: string;
  large_cover_image?: string;
  yt_trailer_code?: string;
  url?: string;
}

function cleanText(val?: string | string[]): string {
  if (!val) return '';
  const str = Array.isArray(val) ? val.join(' ') : String(val);
  return str.replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ').trim();
}

function buildArchiveMovieQuery(category: PublicMovieCategoryId, searchTerm: string): string {
  const safeSearch = searchTerm.replace(/["():]/g, ' ').trim();
  const baseCollection = (() => {
    switch (category) {
      case 'action-adventure':
        return '(collection:(feature_films) OR collection:(opensource_movies)) AND (subject:(action) OR subject:(adventure) OR subject:(western) OR subject:(war))';
      case 'scifi-horror':
        return '(collection:(SciFi_Horror) OR (collection:(feature_films) AND (subject:(horror) OR subject:(sci-fi) OR subject:(science fiction))))';
      case 'comedy-classics':
        return '(collection:(Comedy_Films) OR (collection:(feature_films) AND (subject:(comedy) OR subject:(chaplin) OR subject:(keaton))))';
      case 'noir-mystery':
        return '(collection:(Film_Noir) OR (collection:(feature_films) AND (subject:(noir) OR subject:(mystery) OR subject:(thriller) OR subject:(crime))))';
      case 'all':
      default:
        return '(collection:(feature_films) OR collection:(SciFi_Horror) OR collection:(Comedy_Films) OR collection:(Film_Noir) OR collection:(opensource_movies))';
    }
  })();

  const searchClause = safeSearch
    ? ` AND (title:(${safeSearch}) OR subject:(${safeSearch}) OR description:(${safeSearch}))`
    : '';

  return `${baseCollection}${searchClause} AND mediatype:(movies) AND format:(MPEG4)`;
}

const pageCache = new Map<string, { expiresAt: number; result: PublicMoviesPageResult }>();
const CACHE_TTL_MS = 10 * 60 * 1000;

async function fetchArchiveMoviesPage(
  category: PublicMovieCategoryId,
  searchTerm: string,
  page: number,
  rows: number,
  signal?: AbortSignal
): Promise<{ items: PublicMovieItem[]; totalFound: number }> {
  const url = new URL(ARCHIVE_SEARCH_API);
  url.searchParams.set('q', buildArchiveMovieQuery(category, searchTerm));
  url.searchParams.append('fl[]', 'identifier,title,year,description,subject,downloads');
  url.searchParams.append('sort[]', 'downloads desc');
  url.searchParams.set('rows', String(rows));
  url.searchParams.set('page', String(page));
  url.searchParams.set('output', 'json');

  const res = await fetch(url.toString(), {
    headers: { Accept: 'application/json' },
    signal,
  });
  if (!res.ok) throw new Error(`Archive movies error ${res.status}`);

  const data = (await res.json()) as {
    response?: { numFound?: number; docs?: RawArchiveMovieDoc[] };
  };

  const numFound = Number(data.response?.numFound || 0);
  const docs = data.response?.docs || [];
  const items: PublicMovieItem[] = [];

  for (const doc of docs) {
    const identifier = (doc.identifier || '').trim();
    if (!identifier || !/^[a-zA-Z0-9._\-]+$/.test(identifier)) continue;
    const title = cleanText(doc.title);
    if (!title || title.length < 2) continue;
    const subject = cleanText(doc.subject);
    if (ADULT_FILTER.test(`${title} ${subject}`)) continue;

    const year = doc.year ? String(doc.year).slice(0, 4) : '';
    const desc =
      cleanText(doc.description).slice(0, 320) ||
      'Free public-domain feature film hosted on the Internet Archive with in-app embed playback.';

    items.push({
      id: `ia-${identifier}`,
      archiveId: identifier,
      title: title.slice(0, 120),
      year: /^\d{4}$/.test(year) ? year : '',
      category:
        PUBLIC_MOVIE_CATEGORIES.find((c) => c.id === category)?.label || 'Public Cinema',
      source: 'Internet Archive',
      description: desc,
      posterUrl: `${ARCHIVE_THUMB_BASE}/${encodeURIComponent(identifier)}`,
      embedUrl: `${ARCHIVE_EMBED_BASE}/${encodeURIComponent(identifier)}?autoplay=1`,
      externalUrl: `${ARCHIVE_DETAILS_BASE}/${encodeURIComponent(identifier)}`,
    });
  }

  return { items, totalFound: numFound };
}

async function fetchItunesPublicMovies(
  searchTerm: string,
  signal?: AbortSignal
): Promise<PublicMovieItem[]> {
  const term = searchTerm.trim() || 'cyberpunk sci-fi action';
  const url = `https://itunes.apple.com/search?term=${encodeURIComponent(
    term
  )}&media=movie&entity=movie&country=us&limit=18`;

  const res = await fetch(url, { signal });
  if (!res.ok) return [];
  const data = (await res.json()) as { results?: RawItunesMovie[] };
  const results = Array.isArray(data.results) ? data.results : [];

  return results
    .filter((m) => m.trackId && m.trackName && (m.previewUrl || m.trackViewUrl))
    .map((m) => {
      const poster = (m.artworkUrl100 || '').replace(/100x100bb/i, '600x600bb');
      const mins = m.trackTimeMillis ? Math.round(m.trackTimeMillis / 60000) : undefined;
      return {
        id: `itunes-${m.trackId}`,
        title: m.trackName!,
        year: m.releaseDate ? m.releaseDate.slice(0, 4) : '',
        category: m.primaryGenreName || 'Feature Preview',
        source: 'iTunes Movies' as const,
        runtime: mins ? `${mins} min` : undefined,
        description:
          m.longDescription ||
          m.shortDescription ||
          'Official movie listing & HD preview via the public iTunes Search API.',
        posterUrl: poster,
        directVideoUrl: m.previewUrl || undefined,
        externalUrl:
          m.trackViewUrl ||
          `https://www.youtube.com/results?search_query=${encodeURIComponent(
            `${m.trackName} official trailer`
          )}`,
      };
    });
}

async function fetchYtsPublicMovies(
  searchTerm: string,
  page: number,
  signal?: AbortSignal
): Promise<PublicMovieItem[]> {
  const params = new URLSearchParams({
    limit: '18',
    page: String(page),
    sort_by: 'download_count',
  });
  if (searchTerm.trim()) {
    params.set('query_term', searchTerm.trim());
  }

  const res = await fetch(`https://yts.mx/api/v2/list_movies.json?${params.toString()}`, {
    signal,
  });
  if (!res.ok) return [];
  const json = (await res.json()) as { data?: { movies?: RawYtsMovie[] } };
  const movies = json.data?.movies || [];

  return movies
    .filter((m) => m.id && m.title)
    .map((m) => {
      const ytCode = (m.yt_trailer_code || '').trim();
      const hasYt = /^[a-zA-Z0-9_-]{6,20}$/.test(ytCode);
      const imdbCode = (m.imdb_code || '').trim();
      const validImdb = /^tt\d{5,10}$/i.test(imdbCode) ? imdbCode : undefined;
      return {
        id: `yts-${m.id}`,
        imdbId: validImdb,
        title: m.title!,
        year: m.year ? String(m.year) : '',
        category: m.genres?.[0] || 'Cinema',
        source: 'YTS Public' as const,
        rating: m.rating && m.rating > 0 ? m.rating.toFixed(1) : undefined,
        runtime: m.runtime && m.runtime > 0 ? `${m.runtime} min` : undefined,
        description:
          m.summary ||
          m.description_full ||
          'Public cinema catalog with multi-server playback mirrors & official YouTube trailer.',
        posterUrl: m.medium_cover_image || m.large_cover_image || '',
        embedUrl: hasYt
          ? `https://www.youtube.com/embed/${encodeURIComponent(ytCode)}?autoplay=1&rel=0`
          : undefined,
        externalUrl: validImdb
          ? `https://www.imdb.com/title/${encodeURIComponent(validImdb)}/`
          : hasYt
            ? `https://www.youtube.com/watch?v=${encodeURIComponent(ytCode)}`
            : m.url ||
              `https://www.youtube.com/results?search_query=${encodeURIComponent(m.title!)}`,
      };
    });
}

/**
 * Fetch paginated zero-API-key public movies from Internet Archive + iTunes Search + YTS public JSON,
 * combined cleanly with the curated offline fallback catalog.
 */
export async function fetchPublicMoviesCatalog(options: {
  category: PublicMovieCategoryId;
  query: string;
  page: number;
  rows?: number;
  signal?: AbortSignal;
}): Promise<PublicMoviesPageResult> {
  const { category, query, page, rows = 24, signal } = options;
  const cacheKey = `${category}|${query.trim().toLowerCase()}|${page}|${rows}`;
  const cached = pageCache.get(cacheKey);
  if (cached && cached.expiresAt > Date.now()) {
    return cached.result;
  }

  const sourcesUsed: string[] = [];
  const merged: PublicMovieItem[] = [];
  const seen = new Set<string>();
  let totalFound = 0;

  const pushUnique = (item: PublicMovieItem) => {
    const key = `${item.title.toLowerCase().replace(/[^a-z0-9]/g, '')}-${item.year}`;
    if (seen.has(item.id) || seen.has(key)) return;
    seen.add(item.id);
    seen.add(key);
    merged.push(item);
  };

  // Match curated classics immediately on page 1
  if (page === 1 && category !== 'itunes-yts') {
    const q = query.trim().toLowerCase();
    const catLabel = PUBLIC_MOVIE_CATEGORIES.find((c) => c.id === category)?.label;
    for (const item of CURATED_PUBLIC_MOVIES) {
      const matchesCat = category === 'all' || item.category === catLabel;
      const matchesQ =
        !q ||
        item.title.toLowerCase().includes(q) ||
        item.description.toLowerCase().includes(q) ||
        item.category.toLowerCase().includes(q);
      if (matchesCat && matchesQ) {
        pushUnique(item);
      }
    }
  }

  if (category === 'itunes-yts') {
    const [itunesRes, ytsRes, archiveFallbackRes] = await Promise.allSettled([
      fetchItunesPublicMovies(query, signal),
      fetchYtsPublicMovies(query, page, signal),
      fetchArchiveMoviesPage('all', query, page, 12, signal),
    ]);

    if (itunesRes.status === 'fulfilled' && itunesRes.value.length > 0) {
      sourcesUsed.push('iTunes Search API');
      itunesRes.value.forEach(pushUnique);
    }
    if (ytsRes.status === 'fulfilled' && ytsRes.value.length > 0) {
      sourcesUsed.push('YTS Public JSON');
      ytsRes.value.forEach(pushUnique);
    }
    if (archiveFallbackRes.status === 'fulfilled' && archiveFallbackRes.value.items.length > 0) {
      sourcesUsed.push('Internet Archive');
      archiveFallbackRes.value.items.forEach(pushUnique);
      totalFound = Math.max(archiveFallbackRes.value.totalFound, merged.length);
    }
  } else {
    const tasks: Promise<unknown>[] = [
      fetchArchiveMoviesPage(category, query, page, rows, signal),
    ];
    if (page === 1 && query.trim().length >= 2) {
      tasks.push(fetchItunesPublicMovies(query, signal));
      tasks.push(fetchYtsPublicMovies(query, 1, signal));
    }

    const settled = await Promise.allSettled(tasks);
    const archiveOutcome = settled[0];
    if (archiveOutcome && archiveOutcome.status === 'fulfilled') {
      const val = archiveOutcome.value as { items: PublicMovieItem[]; totalFound: number };
      if (val.items.length > 0) sourcesUsed.push('Internet Archive');
      val.items.forEach(pushUnique);
      totalFound = val.totalFound;
    }

    const itunesOutcome = settled[1];
    if (itunesOutcome && itunesOutcome.status === 'fulfilled') {
      const list = itunesOutcome.value as PublicMovieItem[];
      if (list.length > 0) sourcesUsed.push('iTunes Search API');
      list.slice(0, 8).forEach(pushUnique);
    }

    const ytsOutcome = settled[2];
    if (ytsOutcome && ytsOutcome.status === 'fulfilled') {
      const list = ytsOutcome.value as PublicMovieItem[];
      if (list.length > 0) sourcesUsed.push('YTS Public JSON');
      list.slice(0, 8).forEach(pushUnique);
    }
  }

  if (merged.length === 0) {
    CURATED_PUBLIC_MOVIES.forEach(pushUnique);
    sourcesUsed.push('Curated Offline Classics');
  }

  const effectiveTotal = Math.max(totalFound, merged.length);
  const result: PublicMoviesPageResult = {
    items: merged,
    page,
    totalPages: Math.max(1, Math.min(250, Math.ceil(effectiveTotal / rows))),
    totalFound: effectiveTotal,
    sourcesUsed: sourcesUsed.length > 0 ? sourcesUsed : ['Curated Public Classics'],
  };

  pageCache.set(cacheKey, { expiresAt: Date.now() + CACHE_TTL_MS, result });
  return result;
}

export function publicMovieToPlayableMedia(item: PublicMovieItem): UnifiedPlayableMedia {
  return {
    id: item.id,
    title: item.title,
    year: item.year,
    category: item.category,
    sourceLabel: item.source,
    subtitle:
      item.runtime || item.rating
        ? [item.runtime, item.rating ? `★ ${item.rating}` : ''].filter(Boolean).join(' · ')
        : undefined,
    description: item.description,
    posterUrl: item.posterUrl,
    archiveId: item.archiveId,
    imdbId: item.imdbId,
    embedUrl: item.embedUrl,
    directVideoUrl: item.directVideoUrl,
    youtubeEmbedUrl: item.alternateEmbedUrl,
    externalUrl: item.externalUrl,
  };
}
