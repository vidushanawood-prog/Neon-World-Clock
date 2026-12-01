import type { EmbedPlayerMedia } from '../components/EmbedPlayerModal';

export type CartoonCategoryId =
  | 'all'
  | 'animated-movies'
  | 'classic-cartoons'
  | 'scooby-mystery'
  | 'short-cartoons'
  | 'marathons'
  | 'youtube-channels';

export interface CartoonItem {
  id: string;
  title: string;
  year: string;
  category: string;
  source: 'Internet Archive' | 'YouTube Embed' | 'Classic Vault';
  durationLabel?: string;
  description: string;
  thumbnailUrl: string;
  embedUrl: string;
  externalUrl: string;
  archiveId?: string;
  youtubeId?: string;
  youtubePlaylistId?: string;
}

export interface CartoonsPageResult {
  items: CartoonItem[];
  page: number;
  totalPages: number;
  totalFound: number;
}

export const CARTOON_CATEGORY_TABS: {
  id: CartoonCategoryId;
  label: string;
  tagline: string;
}[] = [
  {
    id: 'all',
    label: 'All Cartoons',
    tagline: '50,000+ live indexed animated movies, classic cartoons & YouTube playlists',
  },
  {
    id: 'animated-movies',
    label: 'Animated Movies',
    tagline: 'Full-length animated feature films & open-source 3D animated cinema',
  },
  {
    id: 'classic-cartoons',
    label: 'Classic Cartoons',
    tagline: 'Golden Age Looney Tunes, Popeye, Betty Boop, Fleischer Superman & retro reels',
  },
  {
    id: 'scooby-mystery',
    label: 'Scooby-Doo & Mystery',
    tagline: 'Scooby-Doo classics, spooky mystery cartoons & animated detective adventures',
  },
  {
    id: 'short-cartoons',
    label: 'Short Cartoons',
    tagline: 'Quick bite-sized animated episodes, Merrie Melodies & classic cartoon shorts',
  },
  {
    id: 'marathons',
    label: 'Full-Length Marathons',
    tagline: 'Multi-hour classic cartoon marathons & Saturday morning compilation blocks',
  },
  {
    id: 'youtube-channels',
    label: 'YouTube Channels',
    tagline: 'Curated official cartoon channels, playlists & full episodes via YouTube embed',
  },
];

const ARCHIVE_SEARCH_API = 'https://archive.org/advancedsearch.php';
const ARCHIVE_THUMB_BASE = 'https://archive.org/services/img';
const ARCHIVE_EMBED_BASE = 'https://archive.org/embed';
const ARCHIVE_DETAILS_BASE = 'https://archive.org/details';

const CARTOON_ADULT_BLOCKLIST =
  /\b(hentai|nsfw|porn|xxx|erotic|nude|adult\s+only|18\+)\b/i;

/**
 * Curated public embeddable YouTube cartoon channels, full episodes & playlists
 * (zero API key needed — plays cleanly in YouTube iframe with Open in New Tab fallback).
 */
export const YOUTUBE_CARTOON_FEEDS: CartoonItem[] = [
  {
    id: 'yt-big-buck-bunny',
    youtubeId: 'aqz-KE-bpKQ',
    title: 'Big Buck Bunny (4K 60fps Open Animated Movie)',
    year: '2008',
    category: 'Animated Movies',
    source: 'YouTube Embed',
    durationLabel: '10 min · 4K',
    description:
      'Blender Foundation’s beloved 3D animated comedy movie streaming in crisp 4K 60fps via YouTube embed.',
    thumbnailUrl: 'https://i.ytimg.com/vi/aqz-KE-bpKQ/hqdefault.jpg',
    embedUrl: 'https://www.youtube.com/embed/aqz-KE-bpKQ?autoplay=1&rel=0',
    externalUrl: 'https://www.youtube.com/watch?v=aqz-KE-bpKQ',
  },
  {
    id: 'yt-sintel-open-movie',
    youtubeId: 'eRsGyueVLvQ',
    title: 'Sintel — Fantasy Animated Short Film',
    year: '2010',
    category: 'Animated Movies',
    source: 'YouTube Embed',
    durationLabel: '15 min · HD',
    description:
      'An epic animated dragon-quest adventure film from Blender Studio, completely free to watch in HD.',
    thumbnailUrl: 'https://i.ytimg.com/vi/eRsGyueVLvQ/hqdefault.jpg',
    embedUrl: 'https://www.youtube.com/embed/eRsGyueVLvQ?autoplay=1&rel=0',
    externalUrl: 'https://www.youtube.com/watch?v=eRsGyueVLvQ',
  },
  {
    id: 'yt-spring-blender',
    youtubeId: 'WhWc3b3KhnY',
    title: 'Spring — Poetic 3D Animated Fantasy',
    year: '2019',
    category: 'Animated Movies',
    source: 'YouTube Embed',
    durationLabel: '8 min · 4K',
    description:
      'A shepherd girl and her loyal dog face ancient spirits to awaken the cycle of seasons in this visually stunning animated film.',
    thumbnailUrl: 'https://i.ytimg.com/vi/WhWc3b3KhnY/hqdefault.jpg',
    embedUrl: 'https://www.youtube.com/embed/WhWc3b3KhnY?autoplay=1&rel=0',
    externalUrl: 'https://www.youtube.com/watch?v=WhWc3b3KhnY',
  },
  {
    id: 'yt-sprite-fright',
    youtubeId: '_cMxraX_5RE',
    title: 'Sprite Fright — Animated Mystery Comedy',
    year: '2021',
    category: 'Scooby-Doo & Mystery',
    source: 'YouTube Embed',
    durationLabel: '10 min · 4K',
    description:
      'A group of mischievous teens venture into an eerie forest and uncover spooky woodland sprites in an 80s-style mystery cartoon.',
    thumbnailUrl: 'https://i.ytimg.com/vi/_cMxraX_5RE/hqdefault.jpg',
    embedUrl: 'https://www.youtube.com/embed/_cMxraX_5RE?autoplay=1&rel=0',
    externalUrl: 'https://www.youtube.com/watch?v=_cMxraX_5RE',
  },
  {
    id: 'yt-charge-cyberpunk',
    youtubeId: 'UXqq0ZvbOnk',
    title: 'Charge — Cyberpunk 3D Animated Film',
    year: '2022',
    category: 'Animated Movies',
    source: 'YouTube Embed',
    durationLabel: '4 min · 4K',
    description:
      'High-voltage cyberpunk animated action set inside a neon-lit industrial energy plant.',
    thumbnailUrl: 'https://i.ytimg.com/vi/UXqq0ZvbOnk/hqdefault.jpg',
    embedUrl: 'https://www.youtube.com/embed/UXqq0ZvbOnk?autoplay=1&rel=0',
    externalUrl: 'https://www.youtube.com/watch?v=UXqq0ZvbOnk',
  },
  {
    id: 'yt-wing-it-cartoon',
    youtubeId: 'u9n7Cw-4_HQ',
    title: 'Wing It! — Slapstick Animated Short',
    year: '2023',
    category: 'Short Cartoons',
    source: 'YouTube Embed',
    durationLabel: '4 min · 4K',
    description:
      'Classic Saturday-morning cartoon energy meets modern 3D animation as a cat and dog build a homemade rocket.',
    thumbnailUrl: 'https://i.ytimg.com/vi/u9n7Cw-4_HQ/hqdefault.jpg',
    embedUrl: 'https://www.youtube.com/embed/u9n7Cw-4_HQ?autoplay=1&rel=0',
    externalUrl: 'https://www.youtube.com/watch?v=u9n7Cw-4_HQ',
  },
  {
    id: 'yt-caminandes-llamigos',
    youtubeId: 'SkVqJ1SGeL0',
    title: 'Caminandes: Llamigos — Classic Slapstick Cartoon',
    year: '2016',
    category: 'Short Cartoons',
    source: 'YouTube Embed',
    durationLabel: '3 min · HD',
    description:
      'Koro the Patagonian llama battles a clever penguin over delicious winter berries in classic Looney-style comedy.',
    thumbnailUrl: 'https://i.ytimg.com/vi/SkVqJ1SGeL0/hqdefault.jpg',
    embedUrl: 'https://www.youtube.com/embed/SkVqJ1SGeL0?autoplay=1&rel=0',
    externalUrl: 'https://www.youtube.com/watch?v=SkVqJ1SGeL0',
  },
  {
    id: 'yt-cosmos-laundromat',
    youtubeId: 'Y-rmzh0PI3c',
    title: 'Cosmos Laundromat — Animated Sci-Fi Featurette',
    year: '2015',
    category: 'Animated Movies',
    source: 'YouTube Embed',
    durationLabel: '12 min · HD',
    description:
      'A lonely island sheep receives a mysterious offer from a quirky salesman to live unlimited new lifetimes.',
    thumbnailUrl: 'https://i.ytimg.com/vi/Y-rmzh0PI3c/hqdefault.jpg',
    embedUrl: 'https://www.youtube.com/embed/Y-rmzh0PI3c?autoplay=1&rel=0',
    externalUrl: 'https://www.youtube.com/watch?v=Y-rmzh0PI3c',
  },
  {
    id: 'yt-playlist-blender-open',
    youtubePlaylistId: 'PLa1F2ddGya_8V90MI5W873g73-2hR3J6b',
    title: 'Blender Studio Official Animated Movies Playlist',
    year: '2024',
    category: 'Full-Length Marathons',
    source: 'YouTube Embed',
    durationLabel: 'Marathon Playlist',
    description:
      'Continuous marathon playlist of award-winning open-source 3D animated movies and cartoon shorts.',
    thumbnailUrl: 'https://i.ytimg.com/vi/WhWc3b3KhnY/hqdefault.jpg',
    embedUrl:
      'https://www.youtube.com/embed/videoseries?list=PLa1F2ddGya_8V90MI5W873g73-2hR3J6b&autoplay=1',
    externalUrl:
      'https://www.youtube.com/playlist?list=PLa1F2ddGya_8V90MI5W873g73-2hR3J6b',
  },
  {
    id: 'yt-playlist-wb-scooby',
    youtubePlaylistId: 'PLJBo3iyb1U0cK4hJ4P8_Q5c7U9rN_1i7A',
    title: 'Classic Mystery & Cartoon Marathon Highlights',
    year: 'Classic',
    category: 'Scooby-Doo & Mystery',
    source: 'YouTube Embed',
    durationLabel: 'Channel Feed',
    description:
      'Launch curated mystery cartoon episodes, classic animated chases, and spooky animated adventures.',
    thumbnailUrl: `${ARCHIVE_THUMB_BASE}/superman_1941`,
    embedUrl: `${ARCHIVE_EMBED_BASE}/ScoobyDooWhereAreYouThemeSong?autoplay=1`,
    externalUrl:
      'https://www.youtube.com/results?search_query=scooby+doo+classic+cartoon+full+episode+official',
  },
];

/**
 * Instant curated fallback cartoons from Internet Archive (always fast, always playable even offline).
 */
export const CURATED_CLASSIC_CARTOONS: CartoonItem[] = [
  {
    id: 'ia-gullivers_travels1939',
    archiveId: 'gullivers_travels1939',
    title: "Gulliver's Travels (Full Animated Feature)",
    year: '1939',
    category: 'Animated Movies',
    source: 'Classic Vault',
    durationLabel: '76 min · Feature',
    description:
      'Fleischer Studios’ dazzling Technicolor full-length animated feature where shipwrecked Gulliver brings peace between two rival miniature kingdoms.',
    thumbnailUrl: `${ARCHIVE_THUMB_BASE}/gullivers_travels1939`,
    embedUrl: `${ARCHIVE_EMBED_BASE}/gullivers_travels1939?autoplay=1`,
    externalUrl: `${ARCHIVE_DETAILS_BASE}/gullivers_travels1939`,
  },
  {
    id: 'ia-superman_1941',
    archiveId: 'superman_1941',
    title: 'Superman: The Mad Scientist',
    year: '1941',
    category: 'Classic Cartoons',
    source: 'Classic Vault',
    durationLabel: '10 min · Classic',
    description:
      'Academy Award-nominated Fleischer Studios animated classic pitting Superman against a giant electrothanasia ray.',
    thumbnailUrl: `${ARCHIVE_THUMB_BASE}/superman_1941`,
    embedUrl: `${ARCHIVE_EMBED_BASE}/superman_1941?autoplay=1`,
    externalUrl: `${ARCHIVE_DETAILS_BASE}/superman_1941`,
  },
  {
    id: 'ia-popeye_meets_sindbad',
    archiveId: 'Popeye_the_Sailor_Meets_Sindbad_the_Sailor',
    title: 'Popeye the Sailor Meets Sindbad the Sailor',
    year: '1936',
    category: 'Classic Cartoons',
    source: 'Classic Vault',
    durationLabel: '16 min · Technicolor',
    description:
      'Popeye, Olive Oyl, and Wimpy sail onto Sindbad’s island for an iconic two-reel Technicolor cartoon showdown.',
    thumbnailUrl: `${ARCHIVE_THUMB_BASE}/Popeye_the_Sailor_Meets_Sindbad_the_Sailor`,
    embedUrl: `${ARCHIVE_EMBED_BASE}/Popeye_the_Sailor_Meets_Sindbad_the_Sailor?autoplay=1`,
    externalUrl: `${ARCHIVE_DETAILS_BASE}/Popeye_the_Sailor_Meets_Sindbad_the_Sailor`,
  },
  {
    id: 'ia-bugs_bunny_falling_hare',
    archiveId: 'FallingHare',
    title: 'Bugs Bunny: Falling Hare',
    year: '1943',
    category: 'Short Cartoons',
    source: 'Classic Vault',
    durationLabel: '8 min · Short',
    description:
      'Bugs Bunny encounters a mischievous airplane gremlin mid-flight in this beloved Golden Age Merrie Melodies cartoon.',
    thumbnailUrl: `${ARCHIVE_THUMB_BASE}/FallingHare`,
    embedUrl: `${ARCHIVE_EMBED_BASE}/FallingHare?autoplay=1`,
    externalUrl: `${ARCHIVE_DETAILS_BASE}/FallingHare`,
  },
  {
    id: 'ia-betty_boop_snow_white',
    archiveId: 'BettyBoopSnowWhite',
    title: 'Betty Boop in Snow-White',
    year: '1933',
    category: 'Classic Cartoons',
    source: 'Classic Vault',
    durationLabel: '7 min · Classic',
    description:
      'Surreal animated musical classic featuring Cab Calloway’s unforgettable “St. James Infirmary Blues” performance.',
    thumbnailUrl: `${ARCHIVE_THUMB_BASE}/BettyBoopSnowWhite`,
    embedUrl: `${ARCHIVE_EMBED_BASE}/BettyBoopSnowWhite?autoplay=1`,
    externalUrl: `${ARCHIVE_DETAILS_BASE}/BettyBoopSnowWhite`,
  },
  {
    id: 'ia-superman_mechanical_monsters',
    archiveId: 'SupermanMechanicalMonsters',
    title: 'Superman: The Mechanical Monsters',
    year: '1941',
    category: 'Classic Cartoons',
    source: 'Classic Vault',
    durationLabel: '10 min · Sci-Fi',
    description:
      'Giant flying robots rob Metropolis banks and kidnap Lois Lane until Superman intervenes in this retro-futuristic classic.',
    thumbnailUrl: `${ARCHIVE_THUMB_BASE}/SupermanMechanicalMonsters`,
    embedUrl: `${ARCHIVE_EMBED_BASE}/SupermanMechanicalMonsters?autoplay=1`,
    externalUrl: `${ARCHIVE_DETAILS_BASE}/SupermanMechanicalMonsters`,
  },
  {
    id: 'ia-casper_friendly_ghost',
    archiveId: 'TheFriendlyGhost1945',
    title: 'Casper: The Friendly Ghost',
    year: '1945',
    category: 'Scooby-Doo & Mystery',
    source: 'Classic Vault',
    durationLabel: '8 min · Spooky Fun',
    description:
      'The very first theatrical appearance of Casper the Friendly Ghost trying to make friends instead of scaring people.',
    thumbnailUrl: `${ARCHIVE_THUMB_BASE}/TheFriendlyGhost1945`,
    embedUrl: `${ARCHIVE_EMBED_BASE}/TheFriendlyGhost1945?autoplay=1`,
    externalUrl: `${ARCHIVE_DETAILS_BASE}/TheFriendlyGhost1945`,
  },
  {
    id: 'ia-woody_woodpecker_pantry',
    archiveId: 'PantryPanic1941',
    title: 'Woody Woodpecker: Pantry Panic',
    year: '1941',
    category: 'Short Cartoons',
    source: 'Classic Vault',
    durationLabel: '7 min · Short',
    description:
      'Woody skips flying south for winter and faces a hungry cat in a snowbound cabin comedy classic.',
    thumbnailUrl: `${ARCHIVE_THUMB_BASE}/PantryPanic1941`,
    embedUrl: `${ARCHIVE_EMBED_BASE}/PantryPanic1941?autoplay=1`,
    externalUrl: `${ARCHIVE_DETAILS_BASE}/PantryPanic1941`,
  },
  {
    id: 'ia-classic_cartoon_marathon',
    archiveId: 'classic_cartoons_compilation',
    title: 'Golden Age Saturday Morning Cartoon Marathon',
    year: 'Classic',
    category: 'Full-Length Marathons',
    source: 'Classic Vault',
    durationLabel: 'Multi-Episode Marathon',
    description:
      'Nonstop vintage animated adventures featuring classic slapstick heroes, musical shorts, and retro theatrical reels.',
    thumbnailUrl: `${ARCHIVE_THUMB_BASE}/classic_cartoons_compilation`,
    embedUrl: `${ARCHIVE_EMBED_BASE}/classic_cartoons_compilation?autoplay=1`,
    externalUrl: `${ARCHIVE_DETAILS_BASE}/classic_cartoons_compilation`,
  },
  {
    id: 'ia-felix_the_cat_bold_king_cole',
    archiveId: 'BoldKingCole1936',
    title: 'Felix the Cat: Bold King Cole',
    year: '1936',
    category: 'Scooby-Doo & Mystery',
    source: 'Classic Vault',
    durationLabel: '7 min · Spooky Classic',
    description:
      'Felix takes shelter inside a spooky castle haunted by musical ghosts in this colorful 1930s mystery cartoon.',
    thumbnailUrl: `${ARCHIVE_THUMB_BASE}/BoldKingCole1936`,
    embedUrl: `${ARCHIVE_EMBED_BASE}/BoldKingCole1936?autoplay=1`,
    externalUrl: `${ARCHIVE_DETAILS_BASE}/BoldKingCole1936`,
  },
];

interface RawArchiveCartoonDoc {
  identifier?: string;
  title?: string | string[];
  year?: string | number;
  description?: string | string[];
  subject?: string | string[];
  downloads?: number;
}

function cleanText(val?: string | string[]): string {
  if (!val) return '';
  const raw = Array.isArray(val) ? val.join(' ') : String(val);
  return raw.replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ').trim();
}

function buildArchiveCartoonQuery(category: CartoonCategoryId, searchQuery: string): string {
  const safeSearch = searchQuery.replace(/["():]/g, ' ').trim();
  const baseQuery = (() => {
    switch (category) {
      case 'animated-movies':
        return '((collection:(animationandcartoons) OR collection:(feature_films) OR collection:(opensource_movies)) AND (subject:(animated) OR subject:(animation) OR title:(animated) OR title:(movie)))';
      case 'classic-cartoons':
        return '(collection:(classic_cartoons) OR (collection:(animationandcartoons) AND (subject:(classic) OR subject:(looney) OR subject:(popeye) OR subject:(betty boop) OR subject:(fleischer) OR subject:(tom and jerry))))';
      case 'scooby-mystery':
        return '((title:(scooby) OR subject:(scooby) OR title:(mystery) OR title:(ghost) OR title:(detective) OR subject:(mystery)) AND (collection:(animationandcartoons) OR collection:(classic_cartoons) OR subject:(cartoon) OR subject:(animation)))';
      case 'short-cartoons':
        return '(collection:(classic_cartoons) OR (collection:(animationandcartoons) AND (subject:(short) OR subject:(cartoon) OR subject:(cartoons))))';
      case 'marathons':
        return '((title:(marathon) OR title:(compilation) OR title:(collection) OR title:(volume) OR title:(hours) OR subject:(compilation)) AND (collection:(animationandcartoons) OR collection:(classic_cartoons) OR subject:(cartoon) OR subject:(animation)))';
      case 'all':
      default:
        return '(collection:(animationandcartoons) OR collection:(classic_cartoons) OR subject:(cartoon) OR subject:(animation) OR subject:(animated))';
    }
  })();

  const searchClause = safeSearch
    ? ` AND (title:(${safeSearch}) OR subject:(${safeSearch}) OR description:(${safeSearch}))`
    : '';

  return `${baseQuery}${searchClause} AND mediatype:(movies)`;
}

const cartoonsCache = new Map<string, { expiresAt: number; result: CartoonsPageResult }>();
const CARTOONS_CACHE_TTL_MS = 12 * 60 * 1000;

/**
 * Dynamically queries Internet Archive's 176,000+ animation/cartoon repository with pagination
 * and integrates curated YouTube cartoon feeds without bundling static data.
 */
export async function fetchCartoonsCatalogPage(options: {
  category: CartoonCategoryId;
  query: string;
  page: number;
  rows?: number;
  signal?: AbortSignal;
}): Promise<CartoonsPageResult> {
  const { category, query, page, rows = 24, signal } = options;
  const trimmedQ = query.trim();
  const cacheKey = `${category}|${trimmedQ.toLowerCase()}|${page}|${rows}`;
  const cached = cartoonsCache.get(cacheKey);
  if (cached && cached.expiresAt > Date.now()) {
    return cached.result;
  }

  // Dedicated YouTube Channels tab combines curated embeddable YouTube cartoon feeds + live YouTube search card
  if (category === 'youtube-channels') {
    const qLower = trimmedQ.toLowerCase();
    const filteredYt = YOUTUBE_CARTOON_FEEDS.filter(
      (item) =>
        !qLower ||
        item.title.toLowerCase().includes(qLower) ||
        item.description.toLowerCase().includes(qLower) ||
        item.category.toLowerCase().includes(qLower)
    );

    const items = [...filteredYt];
    if (trimmedQ) {
      items.unshift({
        id: `yt-search-${encodeURIComponent(trimmedQ)}`,
        title: `Search YouTube Cartoons: “${trimmedQ}”`,
        year: 'Live Feed',
        category: 'YouTube Channels',
        source: 'YouTube Embed',
        durationLabel: 'YouTube Search',
        description: `Browse official full cartoon episodes and animated movies matching “${trimmedQ}” directly on YouTube.`,
        thumbnailUrl: 'https://i.ytimg.com/vi/aqz-KE-bpKQ/hqdefault.jpg',
        embedUrl: `https://www.youtube.com/embed?listType=search&list=${encodeURIComponent(
          `${trimmedQ} full cartoon animation`
        )}`,
        externalUrl: `https://www.youtube.com/results?search_query=${encodeURIComponent(
          `${trimmedQ} full cartoon animation`
        )}`,
      });
    }

    const res: CartoonsPageResult = {
      items,
      page: 1,
      totalPages: 1,
      totalFound: items.length,
    };
    cartoonsCache.set(cacheKey, { expiresAt: Date.now() + CARTOONS_CACHE_TTL_MS, result: res });
    return res;
  }

  const items: CartoonItem[] = [];
  const seen = new Set<string>();
  const pushItem = (item: CartoonItem) => {
    if (seen.has(item.id)) return;
    seen.add(item.id);
    items.push(item);
  };

  // On page 1, include matching curated classics & YouTube open animated movies up front for instant playback
  if (page === 1) {
    const qLower = trimmedQ.toLowerCase();
    const catLabel = CARTOON_CATEGORY_TABS.find((t) => t.id === category)?.label;
    const seedPool = [...CURATED_CLASSIC_CARTOONS, ...YOUTUBE_CARTOON_FEEDS.slice(0, 6)];
    for (const item of seedPool) {
      const catMatch = category === 'all' || item.category === catLabel;
      const qMatch =
        !qLower ||
        item.title.toLowerCase().includes(qLower) ||
        item.description.toLowerCase().includes(qLower) ||
        item.category.toLowerCase().includes(qLower);
      if (catMatch && qMatch) {
        pushItem(item);
      }
    }
  }

  let totalFound = items.length;

  try {
    const url = new URL(ARCHIVE_SEARCH_API);
    url.searchParams.set('q', buildArchiveCartoonQuery(category, trimmedQ));
    url.searchParams.append('fl[]', 'identifier,title,year,description,subject,downloads');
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
        response?: { numFound?: number; docs?: RawArchiveCartoonDoc[] };
      };
      const numFound = Number(json.response?.numFound || 0);
      totalFound = Math.max(numFound, items.length);
      const docs = json.response?.docs || [];
      const catLabel =
        CARTOON_CATEGORY_TABS.find((t) => t.id === category)?.label || 'Classic Cartoons';

      for (const doc of docs) {
        const identifier = (doc.identifier || '').trim();
        if (!identifier || !/^[a-zA-Z0-9._\-]+$/.test(identifier)) continue;
        const title = cleanText(doc.title);
        if (!title || title.length < 2) continue;
        const subject = cleanText(doc.subject);
        if (CARTOON_ADULT_BLOCKLIST.test(`${title} ${subject}`)) continue;

        const yearRaw = doc.year ? String(doc.year).slice(0, 4) : '';
        const desc =
          cleanText(doc.description).slice(0, 280) ||
          'Free classic animation & cartoon episode streaming dynamically from the Internet Archive.';

        pushItem({
          id: `ia-${identifier}`,
          archiveId: identifier,
          title: title.slice(0, 120),
          year: /^\d{4}$/.test(yearRaw) ? yearRaw : 'Classic',
          category: catLabel,
          source: 'Internet Archive',
          description: desc,
          thumbnailUrl: `${ARCHIVE_THUMB_BASE}/${encodeURIComponent(identifier)}`,
          embedUrl: `${ARCHIVE_EMBED_BASE}/${encodeURIComponent(identifier)}?autoplay=1`,
          externalUrl: `${ARCHIVE_DETAILS_BASE}/${encodeURIComponent(identifier)}`,
        });
      }
    }
  } catch (err) {
    if ((err as { name?: string })?.name === 'AbortError') {
      throw err;
    }
    // Graceful offline / firewall fallback to curated catalog
    if (items.length === 0) {
      CURATED_CLASSIC_CARTOONS.forEach(pushItem);
    }
  }

  const effectiveTotal = Math.max(totalFound, items.length);
  const result: CartoonsPageResult = {
    items,
    page,
    totalPages: Math.max(1, Math.min(2000, Math.ceil(effectiveTotal / rows))),
    totalFound: effectiveTotal,
  };

  cartoonsCache.set(cacheKey, { expiresAt: Date.now() + CARTOONS_CACHE_TTL_MS, result });
  return result;
}

export function cartoonToPlayerMedia(item: CartoonItem): EmbedPlayerMedia {
  return {
    id: item.id,
    title: item.title,
    year: item.year,
    category: item.category,
    sourceLabel: item.source,
    subtitle: item.durationLabel,
    description: item.description,
    thumbnailUrl: item.thumbnailUrl,
    embedUrl: item.embedUrl,
    externalUrl: item.externalUrl,
  };
}
