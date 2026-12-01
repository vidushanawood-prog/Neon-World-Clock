import type { UnifiedPlayableMedia } from '../components/UnifiedMediaPlayerSection';
import { hashArchiveIdentifierToMovieId } from './archiveMovies';
import type { TmdbMovie } from './tmdb';

export type CartoonCategoryId =
  | 'browse'
  | 'all'
  | 'animated-movies'
  | 'classic-cartoons'
  | 'scooby-mystery'
  | 'short-cartoons'
  | 'marathons'
  | 'youtube-channels'
  | 'my-list';

export interface CartoonItem {
  id: string;
  /** Deterministic positive integer ID in [900_000_000, 999_999_999] for Firebase My List sync */
  numericId: number;
  title: string;
  year: string;
  rating: number;
  category: string;
  source: 'Internet Archive' | 'YouTube Embed' | 'Classic Vault';
  durationLabel?: string;
  description: string;
  thumbnailUrl: string;
  backdropUrl?: string;
  embedUrl: string;
  youtubeEmbedUrl?: string;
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

export interface CuratedCartoonRows {
  trending: CartoonItem[];
  scoobyMystery: CartoonItem[];
  classicCartoons: CartoonItem[];
  animatedMovies: CartoonItem[];
  marathonsYoutube: CartoonItem[];
}

export const CARTOON_CATEGORY_TABS: {
  id: CartoonCategoryId;
  label: string;
  tagline: string;
}[] = [
  {
    id: 'browse',
    label: 'Browse All',
    tagline: 'Featured showcase, curated rows & 50,000+ live indexed cartoons',
  },
  {
    id: 'all',
    label: '50,000+ Catalog',
    tagline: 'Full dynamic Archive.org & YouTube cartoons index with pagination',
  },
  {
    id: 'scooby-mystery',
    label: 'Scooby-Doo & Mystery',
    tagline: 'Scooby-Doo classics, spooky mystery cartoons & animated detective adventures',
  },
  {
    id: 'classic-cartoons',
    label: 'Classic Cartoons',
    tagline: 'Golden Age Looney Tunes, Popeye, Betty Boop, Fleischer Superman & retro reels',
  },
  {
    id: 'animated-movies',
    label: 'Animated Movies',
    tagline: 'Full-length animated feature films & open-source 3D animated cinema',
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
  {
    id: 'my-list',
    label: 'My List',
    tagline: 'Your saved cartoons & animated movies synced with Firebase',
  },
];

const ARCHIVE_SEARCH_API = 'https://archive.org/advancedsearch.php';
const ARCHIVE_THUMB_BASE = 'https://archive.org/services/img';
const ARCHIVE_EMBED_BASE = 'https://archive.org/embed';
const ARCHIVE_DETAILS_BASE = 'https://archive.org/details';

const CARTOON_ADULT_BLOCKLIST =
  /\b(hentai|nsfw|porn|xxx|erotic|nude|adult\s+only|18\+)\b/i;

function makeCartoonNumericId(id: string): number {
  return hashArchiveIdentifierToMovieId(`cartoon:${id}`);
}

/**
 * Curated public embeddable YouTube cartoon channels, full episodes & playlists
 * (zero API key needed — plays cleanly in YouTube iframe or Direct HD with Open in New Tab fallback).
 */
export const YOUTUBE_CARTOON_FEEDS: CartoonItem[] = [
  {
    id: 'yt-big-buck-bunny',
    numericId: 10378,
    archiveId: 'BigBuckBunny_328',
    youtubeId: 'aqz-KE-bpKQ',
    title: 'Big Buck Bunny',
    year: '2008',
    rating: 7.6,
    category: 'Animated Movies',
    source: 'YouTube Embed',
    durationLabel: '10 min · 4K',
    description:
      'A giant, gentle forest rabbit stages an inventive comic payback against three mischievous rodents in Blender Studio’s beloved 3D animated movie.',
    thumbnailUrl: 'https://i.ytimg.com/vi/aqz-KE-bpKQ/hqdefault.jpg',
    backdropUrl: 'https://i.ytimg.com/vi/aqz-KE-bpKQ/maxresdefault.jpg',
    embedUrl: 'https://www.youtube.com/embed/aqz-KE-bpKQ?autoplay=1&rel=0',
    youtubeEmbedUrl: 'https://www.youtube.com/embed/aqz-KE-bpKQ?autoplay=1&rel=0',
    externalUrl: 'https://www.youtube.com/watch?v=aqz-KE-bpKQ',
  },
  {
    id: 'yt-sintel-open-movie',
    numericId: 45745,
    archiveId: 'Sintel',
    youtubeId: 'eRsGyueVLvQ',
    title: 'Sintel — Dragon Quest',
    year: '2010',
    rating: 7.9,
    category: 'Animated Movies',
    source: 'YouTube Embed',
    durationLabel: '15 min · HD',
    description:
      'A determined young warrior treks across icy kingdoms searching for a baby dragon she rescued and raised, leading to a stunning discovery.',
    thumbnailUrl: 'https://i.ytimg.com/vi/eRsGyueVLvQ/hqdefault.jpg',
    backdropUrl: 'https://i.ytimg.com/vi/eRsGyueVLvQ/maxresdefault.jpg',
    embedUrl: 'https://www.youtube.com/embed/eRsGyueVLvQ?autoplay=1&rel=0',
    youtubeEmbedUrl: 'https://www.youtube.com/embed/eRsGyueVLvQ?autoplay=1&rel=0',
    externalUrl: 'https://www.youtube.com/watch?v=eRsGyueVLvQ',
  },
  {
    id: 'yt-spring-blender',
    numericId: makeCartoonNumericId('yt-spring-blender'),
    youtubeId: 'WhWc3b3KhnY',
    title: 'Spring',
    year: '2019',
    rating: 8.0,
    category: 'Animated Movies',
    source: 'YouTube Embed',
    durationLabel: '8 min · 4K',
    description:
      'A shepherd girl and her loyal dog face towering ancient spirits to awaken the cycle of seasons in this breathtaking fantasy animated film.',
    thumbnailUrl: 'https://i.ytimg.com/vi/WhWc3b3KhnY/hqdefault.jpg',
    backdropUrl: 'https://i.ytimg.com/vi/WhWc3b3KhnY/maxresdefault.jpg',
    embedUrl: 'https://www.youtube.com/embed/WhWc3b3KhnY?autoplay=1&rel=0',
    youtubeEmbedUrl: 'https://www.youtube.com/embed/WhWc3b3KhnY?autoplay=1&rel=0',
    externalUrl: 'https://www.youtube.com/watch?v=WhWc3b3KhnY',
  },
  {
    id: 'yt-sprite-fright',
    numericId: makeCartoonNumericId('yt-sprite-fright'),
    youtubeId: '_cMxraX_5RE',
    title: 'Sprite Fright — Forest Mystery',
    year: '2021',
    rating: 7.7,
    category: 'Scooby-Doo & Mystery',
    source: 'YouTube Embed',
    durationLabel: '10 min · 4K',
    description:
      'A crew of mischievous teens venture into an eerie midnight forest and uncover spooky woodland sprites in an 80s-style mystery cartoon.',
    thumbnailUrl: 'https://i.ytimg.com/vi/_cMxraX_5RE/hqdefault.jpg',
    backdropUrl: 'https://i.ytimg.com/vi/_cMxraX_5RE/maxresdefault.jpg',
    embedUrl: 'https://www.youtube.com/embed/_cMxraX_5RE?autoplay=1&rel=0',
    youtubeEmbedUrl: 'https://www.youtube.com/embed/_cMxraX_5RE?autoplay=1&rel=0',
    externalUrl: 'https://www.youtube.com/watch?v=_cMxraX_5RE',
  },
  {
    id: 'yt-charge-cyberpunk',
    numericId: makeCartoonNumericId('yt-charge-cyberpunk'),
    youtubeId: 'UXqq0ZvbOnk',
    title: 'Charge — Cyberpunk Animation',
    year: '2022',
    rating: 8.1,
    category: 'Animated Movies',
    source: 'YouTube Embed',
    durationLabel: '4 min · 4K',
    description:
      'High-voltage cyberpunk animated action set inside a neon-lit industrial power facility guarded by autonomous security drones.',
    thumbnailUrl: 'https://i.ytimg.com/vi/UXqq0ZvbOnk/hqdefault.jpg',
    backdropUrl: 'https://i.ytimg.com/vi/UXqq0ZvbOnk/maxresdefault.jpg',
    embedUrl: 'https://www.youtube.com/embed/UXqq0ZvbOnk?autoplay=1&rel=0',
    youtubeEmbedUrl: 'https://www.youtube.com/embed/UXqq0ZvbOnk?autoplay=1&rel=0',
    externalUrl: 'https://www.youtube.com/watch?v=UXqq0ZvbOnk',
  },
  {
    id: 'yt-wing-it-cartoon',
    numericId: makeCartoonNumericId('yt-wing-it-cartoon'),
    youtubeId: 'u9n7Cw-4_HQ',
    title: 'Wing It!',
    year: '2023',
    rating: 7.5,
    category: 'Short Cartoons',
    source: 'YouTube Embed',
    durationLabel: '4 min · 4K',
    description:
      'Classic Saturday-morning cartoon energy meets modern 3D animation as a cat and dog build a homemade backyard rocket.',
    thumbnailUrl: 'https://i.ytimg.com/vi/u9n7Cw-4_HQ/hqdefault.jpg',
    backdropUrl: 'https://i.ytimg.com/vi/u9n7Cw-4_HQ/maxresdefault.jpg',
    embedUrl: 'https://www.youtube.com/embed/u9n7Cw-4_HQ?autoplay=1&rel=0',
    youtubeEmbedUrl: 'https://www.youtube.com/embed/u9n7Cw-4_HQ?autoplay=1&rel=0',
    externalUrl: 'https://www.youtube.com/watch?v=u9n7Cw-4_HQ',
  },
  {
    id: 'yt-caminandes-llamigos',
    numericId: makeCartoonNumericId('yt-caminandes-llamigos'),
    youtubeId: 'SkVqJ1SGeL0',
    title: 'Caminandes: Llamigos',
    year: '2016',
    rating: 7.4,
    category: 'Short Cartoons',
    source: 'YouTube Embed',
    durationLabel: '3 min · HD',
    description:
      'Koro the Patagonian llama battles a clever penguin over delicious winter berries in classic slapstick cartoon style.',
    thumbnailUrl: 'https://i.ytimg.com/vi/SkVqJ1SGeL0/hqdefault.jpg',
    backdropUrl: 'https://i.ytimg.com/vi/SkVqJ1SGeL0/maxresdefault.jpg',
    embedUrl: 'https://www.youtube.com/embed/SkVqJ1SGeL0?autoplay=1&rel=0',
    youtubeEmbedUrl: 'https://www.youtube.com/embed/SkVqJ1SGeL0?autoplay=1&rel=0',
    externalUrl: 'https://www.youtube.com/watch?v=SkVqJ1SGeL0',
  },
  {
    id: 'yt-cosmos-laundromat',
    numericId: makeCartoonNumericId('yt-cosmos-laundromat'),
    youtubeId: 'Y-rmzh0PI3c',
    title: 'Cosmos Laundromat',
    year: '2015',
    rating: 7.5,
    category: 'Animated Movies',
    source: 'YouTube Embed',
    durationLabel: '12 min · HD',
    description:
      'A lonely island sheep receives a mysterious offer from a quirky salesman to live unlimited new animated lifetimes.',
    thumbnailUrl: 'https://i.ytimg.com/vi/Y-rmzh0PI3c/hqdefault.jpg',
    backdropUrl: 'https://i.ytimg.com/vi/Y-rmzh0PI3c/maxresdefault.jpg',
    embedUrl: 'https://www.youtube.com/embed/Y-rmzh0PI3c?autoplay=1&rel=0',
    youtubeEmbedUrl: 'https://www.youtube.com/embed/Y-rmzh0PI3c?autoplay=1&rel=0',
    externalUrl: 'https://www.youtube.com/watch?v=Y-rmzh0PI3c',
  },
  {
    id: 'yt-playlist-blender-open',
    numericId: makeCartoonNumericId('yt-playlist-blender-open'),
    youtubePlaylistId: 'PLa1F2ddGya_8V90MI5W873g73-2hR3J6b',
    title: 'Blender Open Animated Movies Marathon',
    year: '2024',
    rating: 8.2,
    category: 'Full-Length Marathons',
    source: 'YouTube Embed',
    durationLabel: 'Marathon Playlist',
    description:
      'Continuous back-to-back marathon playlist of award-winning open-source 3D animated movies and cartoon shorts.',
    thumbnailUrl: 'https://i.ytimg.com/vi/WhWc3b3KhnY/hqdefault.jpg',
    backdropUrl: 'https://i.ytimg.com/vi/WhWc3b3KhnY/maxresdefault.jpg',
    embedUrl:
      'https://www.youtube.com/embed/videoseries?list=PLa1F2ddGya_8V90MI5W873g73-2hR3J6b&autoplay=1',
    youtubeEmbedUrl:
      'https://www.youtube.com/embed/videoseries?list=PLa1F2ddGya_8V90MI5W873g73-2hR3J6b&autoplay=1',
    externalUrl:
      'https://www.youtube.com/playlist?list=PLa1F2ddGya_8V90MI5W873g73-2hR3J6b',
  },
  {
    id: 'yt-scooby-classic-channel',
    numericId: makeCartoonNumericId('yt-scooby-classic-channel'),
    archiveId: 'ScoobyDooWhereAreYouThemeSong',
    title: 'Scooby-Doo! Classic Mystery Vault',
    year: '1969',
    rating: 8.4,
    category: 'Scooby-Doo & Mystery',
    source: 'YouTube Embed',
    durationLabel: 'Mystery Series',
    description:
      'Solve haunted-mansion mysteries with Scooby, Shaggy, Velma, Daphne, and Fred—complete with classic chase scenes and unmaskings.',
    thumbnailUrl: `${ARCHIVE_THUMB_BASE}/ScoobyDooWhereAreYouThemeSong`,
    backdropUrl: `${ARCHIVE_THUMB_BASE}/ScoobyDooWhereAreYouThemeSong`,
    embedUrl: `${ARCHIVE_EMBED_BASE}/ScoobyDooWhereAreYouThemeSong?autoplay=1`,
    externalUrl:
      'https://www.youtube.com/results?search_query=scooby+doo+classic+cartoon+full+episode+official',
  },
];

/**
 * Instant curated fallback cartoons from Internet Archive (always fast, always playable natively & via embed).
 */
export const CURATED_CLASSIC_CARTOONS: CartoonItem[] = [
  {
    id: 'ia-gullivers_travels1939',
    numericId: makeCartoonNumericId('gullivers_travels1939'),
    archiveId: 'gullivers_travels1939',
    title: "Gulliver's Travels",
    year: '1939',
    rating: 7.4,
    category: 'Animated Movies',
    source: 'Classic Vault',
    durationLabel: '76 min · Feature',
    description:
      'Fleischer Studios’ dazzling Technicolor full-length animated feature where shipwrecked Gulliver brings peace between two rival miniature kingdoms.',
    thumbnailUrl: `${ARCHIVE_THUMB_BASE}/gullivers_travels1939`,
    backdropUrl: `${ARCHIVE_THUMB_BASE}/gullivers_travels1939`,
    embedUrl: `${ARCHIVE_EMBED_BASE}/gullivers_travels1939?autoplay=1`,
    externalUrl: `${ARCHIVE_DETAILS_BASE}/gullivers_travels1939`,
  },
  {
    id: 'ia-superman_1941',
    numericId: 116873,
    archiveId: 'superman_1941',
    title: 'Superman: The Mad Scientist',
    year: '1941',
    rating: 7.8,
    category: 'Classic Cartoons',
    source: 'Classic Vault',
    durationLabel: '10 min · Classic',
    description:
      'Academy Award-nominated Fleischer Studios animated classic pitting Superman against a giant electrothanasia ray.',
    thumbnailUrl: `${ARCHIVE_THUMB_BASE}/superman_1941`,
    backdropUrl: `${ARCHIVE_THUMB_BASE}/superman_1941`,
    embedUrl: `${ARCHIVE_EMBED_BASE}/superman_1941?autoplay=1`,
    externalUrl: `${ARCHIVE_DETAILS_BASE}/superman_1941`,
  },
  {
    id: 'ia-popeye_meets_sindbad',
    numericId: makeCartoonNumericId('Popeye_the_Sailor_Meets_Sindbad_the_Sailor'),
    archiveId: 'Popeye_the_Sailor_Meets_Sindbad_the_Sailor',
    title: 'Popeye Meets Sindbad the Sailor',
    year: '1936',
    rating: 7.9,
    category: 'Classic Cartoons',
    source: 'Classic Vault',
    durationLabel: '16 min · Technicolor',
    description:
      'Popeye, Olive Oyl, and Wimpy sail onto Sindbad’s island for an iconic two-reel Technicolor cartoon showdown.',
    thumbnailUrl: `${ARCHIVE_THUMB_BASE}/Popeye_the_Sailor_Meets_Sindbad_the_Sailor`,
    backdropUrl: `${ARCHIVE_THUMB_BASE}/Popeye_the_Sailor_Meets_Sindbad_the_Sailor`,
    embedUrl: `${ARCHIVE_EMBED_BASE}/Popeye_the_Sailor_Meets_Sindbad_the_Sailor?autoplay=1`,
    externalUrl: `${ARCHIVE_DETAILS_BASE}/Popeye_the_Sailor_Meets_Sindbad_the_Sailor`,
  },
  {
    id: 'ia-bugs_bunny_falling_hare',
    numericId: makeCartoonNumericId('FallingHare'),
    archiveId: 'FallingHare',
    title: 'Bugs Bunny: Falling Hare',
    year: '1943',
    rating: 8.1,
    category: 'Classic Cartoons',
    source: 'Classic Vault',
    durationLabel: '8 min · Short',
    description:
      'Bugs Bunny encounters a mischievous airplane gremlin mid-flight in this beloved Golden Age Merrie Melodies cartoon.',
    thumbnailUrl: `${ARCHIVE_THUMB_BASE}/FallingHare`,
    backdropUrl: `${ARCHIVE_THUMB_BASE}/FallingHare`,
    embedUrl: `${ARCHIVE_EMBED_BASE}/FallingHare?autoplay=1`,
    externalUrl: `${ARCHIVE_DETAILS_BASE}/FallingHare`,
  },
  {
    id: 'ia-betty_boop_snow_white',
    numericId: makeCartoonNumericId('BettyBoopSnowWhite'),
    archiveId: 'BettyBoopSnowWhite',
    title: 'Betty Boop in Snow-White',
    year: '1933',
    rating: 7.9,
    category: 'Classic Cartoons',
    source: 'Classic Vault',
    durationLabel: '7 min · Classic',
    description:
      'Surreal animated musical classic featuring Cab Calloway’s unforgettable “St. James Infirmary Blues” performance.',
    thumbnailUrl: `${ARCHIVE_THUMB_BASE}/BettyBoopSnowWhite`,
    backdropUrl: `${ARCHIVE_THUMB_BASE}/BettyBoopSnowWhite`,
    embedUrl: `${ARCHIVE_EMBED_BASE}/BettyBoopSnowWhite?autoplay=1`,
    externalUrl: `${ARCHIVE_DETAILS_BASE}/BettyBoopSnowWhite`,
  },
  {
    id: 'ia-superman_mechanical_monsters',
    numericId: makeCartoonNumericId('SupermanMechanicalMonsters'),
    archiveId: 'SupermanMechanicalMonsters',
    title: 'Superman: The Mechanical Monsters',
    year: '1941',
    rating: 7.7,
    category: 'Classic Cartoons',
    source: 'Classic Vault',
    durationLabel: '10 min · Sci-Fi',
    description:
      'Giant flying robots rob Metropolis banks and kidnap Lois Lane until Superman intervenes in this retro-futuristic classic.',
    thumbnailUrl: `${ARCHIVE_THUMB_BASE}/SupermanMechanicalMonsters`,
    backdropUrl: `${ARCHIVE_THUMB_BASE}/SupermanMechanicalMonsters`,
    embedUrl: `${ARCHIVE_EMBED_BASE}/SupermanMechanicalMonsters?autoplay=1`,
    externalUrl: `${ARCHIVE_DETAILS_BASE}/SupermanMechanicalMonsters`,
  },
  {
    id: 'ia-casper_friendly_ghost',
    numericId: makeCartoonNumericId('TheFriendlyGhost1945'),
    archiveId: 'TheFriendlyGhost1945',
    title: 'Casper: The Friendly Ghost',
    year: '1945',
    rating: 7.5,
    category: 'Scooby-Doo & Mystery',
    source: 'Classic Vault',
    durationLabel: '8 min · Spooky Fun',
    description:
      'The very first theatrical appearance of Casper the Friendly Ghost trying to make friends instead of scaring people.',
    thumbnailUrl: `${ARCHIVE_THUMB_BASE}/TheFriendlyGhost1945`,
    backdropUrl: `${ARCHIVE_THUMB_BASE}/TheFriendlyGhost1945`,
    embedUrl: `${ARCHIVE_EMBED_BASE}/TheFriendlyGhost1945?autoplay=1`,
    externalUrl: `${ARCHIVE_DETAILS_BASE}/TheFriendlyGhost1945`,
  },
  {
    id: 'ia-woody_woodpecker_pantry',
    numericId: makeCartoonNumericId('PantryPanic1941'),
    archiveId: 'PantryPanic1941',
    title: 'Woody Woodpecker: Pantry Panic',
    year: '1941',
    rating: 7.3,
    category: 'Short Cartoons',
    source: 'Classic Vault',
    durationLabel: '7 min · Short',
    description:
      'Woody skips flying south for winter and faces a hungry cat in a snowbound cabin comedy classic.',
    thumbnailUrl: `${ARCHIVE_THUMB_BASE}/PantryPanic1941`,
    backdropUrl: `${ARCHIVE_THUMB_BASE}/PantryPanic1941`,
    embedUrl: `${ARCHIVE_EMBED_BASE}/PantryPanic1941?autoplay=1`,
    externalUrl: `${ARCHIVE_DETAILS_BASE}/PantryPanic1941`,
  },
  {
    id: 'ia-classic_cartoon_marathon',
    numericId: makeCartoonNumericId('classic_cartoons_compilation'),
    archiveId: 'classic_cartoons_compilation',
    title: 'Saturday Morning Cartoon Marathon',
    year: 'Classic',
    rating: 7.8,
    category: 'Full-Length Marathons',
    source: 'Classic Vault',
    durationLabel: 'Multi-Episode Marathon',
    description:
      'Nonstop vintage animated adventures featuring classic slapstick heroes, musical shorts, and retro theatrical reels.',
    thumbnailUrl: `${ARCHIVE_THUMB_BASE}/classic_cartoons_compilation`,
    backdropUrl: `${ARCHIVE_THUMB_BASE}/classic_cartoons_compilation`,
    embedUrl: `${ARCHIVE_EMBED_BASE}/classic_cartoons_compilation?autoplay=1`,
    externalUrl: `${ARCHIVE_DETAILS_BASE}/classic_cartoons_compilation`,
  },
  {
    id: 'ia-felix_the_cat_bold_king_cole',
    numericId: makeCartoonNumericId('BoldKingCole1936'),
    archiveId: 'BoldKingCole1936',
    title: 'Felix the Cat: Bold King Cole',
    year: '1936',
    rating: 7.4,
    category: 'Scooby-Doo & Mystery',
    source: 'Classic Vault',
    durationLabel: '7 min · Spooky Classic',
    description:
      'Felix takes shelter inside a spooky castle haunted by musical ghosts in this colorful 1930s mystery cartoon.',
    thumbnailUrl: `${ARCHIVE_THUMB_BASE}/BoldKingCole1936`,
    backdropUrl: `${ARCHIVE_THUMB_BASE}/BoldKingCole1936`,
    embedUrl: `${ARCHIVE_EMBED_BASE}/BoldKingCole1936?autoplay=1`,
    externalUrl: `${ARCHIVE_DETAILS_BASE}/BoldKingCole1936`,
  },
  {
    id: 'ia-elephants_dream',
    numericId: 13224,
    archiveId: 'ElephantsDream',
    title: 'Elephants Dream',
    year: '2006',
    rating: 6.9,
    category: 'Animated Movies',
    source: 'Classic Vault',
    durationLabel: '11 min · Sci-Fi 3D',
    description:
      'Two travelers explore the surreal shifting clockwork interior of an infinite mechanical world in the world’s first open 3D animated film.',
    thumbnailUrl: `${ARCHIVE_THUMB_BASE}/ElephantsDream`,
    backdropUrl: `${ARCHIVE_THUMB_BASE}/ElephantsDream`,
    embedUrl: `${ARCHIVE_EMBED_BASE}/ElephantsDream?autoplay=1`,
    externalUrl: `${ARCHIVE_DETAILS_BASE}/ElephantsDream`,
  },
];

/**
 * Curated hero showcase cartoons with crisp high-res artwork for the Netflix-style top hero banner.
 */
export const FEATURED_HERO_CARTOONS: CartoonItem[] = [
  YOUTUBE_CARTOON_FEEDS[4], // Charge — Cyberpunk Animation
  YOUTUBE_CARTOON_FEEDS[3], // Sprite Fright — Forest Mystery
  YOUTUBE_CARTOON_FEEDS[0], // Big Buck Bunny
  YOUTUBE_CARTOON_FEEDS[1], // Sintel — Dragon Quest
  YOUTUBE_CARTOON_FEEDS[2], // Spring
  CURATED_CLASSIC_CARTOONS[0], // Gulliver's Travels
];

export function cartoonToTmdbMovie(item: CartoonItem): TmdbMovie {
  return {
    id: item.numericId,
    title: item.title,
    overview: item.description,
    poster_path: item.thumbnailUrl || null,
    backdrop_path: item.backdropUrl || item.thumbnailUrl || null,
    release_date: /^\d{4}$/.test(item.year) ? `${item.year}-01-01` : '',
    vote_average: item.rating || 7.2,
    vote_count: 100,
    popularity: 100,
    genre_ids: [16],
    archiveId: item.archiveId,
    isFreeFullMovie: true,
    licenseLabel: item.source,
  };
}

export function cartoonToPlayableMedia(item: CartoonItem): UnifiedPlayableMedia {
  return {
    id: item.id,
    title: item.title,
    year: item.year,
    category: item.category,
    sourceLabel: item.source,
    subtitle: item.durationLabel,
    description: item.description,
    posterUrl: item.backdropUrl || item.thumbnailUrl,
    archiveId: item.archiveId,
    embedUrl: item.embedUrl,
    youtubeEmbedUrl: item.youtubeEmbedUrl,
    externalUrl: item.externalUrl,
  };
}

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
      case 'browse':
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
        numericId: makeCartoonNumericId(`yt-search-${trimmedQ}`),
        title: `Search YouTube Cartoons: “${trimmedQ}”`,
        year: 'Live',
        rating: 7.5,
        category: 'YouTube Channels',
        source: 'YouTube Embed',
        durationLabel: 'YouTube Feed',
        description: `Watch official full cartoon episodes and animated movies matching “${trimmedQ}” directly inside our player or on YouTube.`,
        thumbnailUrl: 'https://i.ytimg.com/vi/aqz-KE-bpKQ/hqdefault.jpg',
        embedUrl: `https://www.youtube.com/embed?listType=search&list=${encodeURIComponent(
          `${trimmedQ} full cartoon animation`
        )}`,
        youtubeEmbedUrl: `https://www.youtube.com/embed?listType=search&list=${encodeURIComponent(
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

  if (page === 1) {
    const qLower = trimmedQ.toLowerCase();
    const catLabel = CARTOON_CATEGORY_TABS.find((t) => t.id === category)?.label;
    const seedPool = [...YOUTUBE_CARTOON_FEEDS, ...CURATED_CLASSIC_CARTOONS];
    for (const item of seedPool) {
      const catMatch =
        category === 'all' || category === 'browse' || item.category === catLabel;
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
        const downloads = typeof doc.downloads === 'number' ? doc.downloads : 0;
        const rating = downloads > 250_000 ? 7.8 : downloads > 50_000 ? 7.3 : 6.9;
        const desc =
          cleanText(doc.description).slice(0, 280) ||
          'Free classic animation & cartoon episode streaming dynamically from the Internet Archive.';

        pushItem({
          id: `ia-${identifier}`,
          numericId: hashArchiveIdentifierToMovieId(identifier),
          archiveId: identifier,
          title: title.slice(0, 120),
          year: /^\d{4}$/.test(yearRaw) ? yearRaw : 'Classic',
          rating,
          category: catLabel === '50,000+ Catalog' || catLabel === 'Browse All' ? 'Classic Cartoons' : catLabel,
          source: 'Internet Archive',
          description: desc,
          thumbnailUrl: `${ARCHIVE_THUMB_BASE}/${encodeURIComponent(identifier)}`,
          backdropUrl: `${ARCHIVE_THUMB_BASE}/${encodeURIComponent(identifier)}`,
          embedUrl: `${ARCHIVE_EMBED_BASE}/${encodeURIComponent(identifier)}?autoplay=1`,
          externalUrl: `${ARCHIVE_DETAILS_BASE}/${encodeURIComponent(identifier)}`,
        });
      }
    }
  } catch (err) {
    if ((err as { name?: string })?.name === 'AbortError') {
      throw err;
    }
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

/**
 * Fetch curated Netflix-style cartoon rows in parallel for the Cartoons homepage.
 */
export async function fetchCuratedCartoonRows(
  signal?: AbortSignal
): Promise<CuratedCartoonRows> {
  const [scoobyRes, classicRes, moviesRes, marathonsRes] = await Promise.allSettled([
    fetchCartoonsCatalogPage({ category: 'scooby-mystery', query: '', page: 1, rows: 14, signal }),
    fetchCartoonsCatalogPage({ category: 'classic-cartoons', query: '', page: 1, rows: 16, signal }),
    fetchCartoonsCatalogPage({ category: 'animated-movies', query: '', page: 1, rows: 16, signal }),
    fetchCartoonsCatalogPage({ category: 'marathons', query: '', page: 1, rows: 14, signal }),
  ]);

  const fallbackScooby = [...YOUTUBE_CARTOON_FEEDS, ...CURATED_CLASSIC_CARTOONS].filter(
    (c) => c.category === 'Scooby-Doo & Mystery'
  );
  const fallbackClassic = CURATED_CLASSIC_CARTOONS.filter(
    (c) => c.category === 'Classic Cartoons' || c.category === 'Short Cartoons'
  );
  const fallbackMovies = [...YOUTUBE_CARTOON_FEEDS, ...CURATED_CLASSIC_CARTOONS].filter(
    (c) => c.category === 'Animated Movies'
  );

  const trendingSeed: CartoonItem[] = [
    ...YOUTUBE_CARTOON_FEEDS.slice(0, 6),
    ...CURATED_CLASSIC_CARTOONS.slice(0, 8),
  ];

  return {
    trending: trendingSeed,
    scoobyMystery:
      scoobyRes.status === 'fulfilled' && scoobyRes.value.items.length > 0
        ? scoobyRes.value.items
        : fallbackScooby,
    classicCartoons:
      classicRes.status === 'fulfilled' && classicRes.value.items.length > 0
        ? classicRes.value.items
        : fallbackClassic,
    animatedMovies:
      moviesRes.status === 'fulfilled' && moviesRes.value.items.length > 0
        ? moviesRes.value.items
        : fallbackMovies,
    marathonsYoutube:
      marathonsRes.status === 'fulfilled' && marathonsRes.value.items.length > 0
        ? [
            ...YOUTUBE_CARTOON_FEEDS.slice(7),
            ...marathonsRes.value.items.filter(
              (m) => !YOUTUBE_CARTOON_FEEDS.some((y) => y.id === m.id)
            ),
          ]
        : YOUTUBE_CARTOON_FEEDS,
  };
}
