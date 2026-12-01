import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  ArrowLeft,
  ArrowRight,
  Bell,
  Cable,
  Check,
  ChevronLeft,
  ChevronRight,
  Clapperboard,
  Coins,
  CreditCard,
  Crown,
  Film,
  Flame,
  Globe2,
  Grid2x2,
  KeyRound,
  Lock,
  Maximize2,
  Minimize2,
  Mic,
  Moon,
  Orbit,
  Pause,
  Plane,
  Play,
  Radio,
  Receipt,
  ShieldCheck,
  Sparkles,
  Sun,
  TrendingUp,
  Trophy,
  Tv,
  Users,
  X,
} from 'lucide-react';
import {
  CyberpunkCanvasBackdrop,
  type CyberpunkThemePalette,
} from '../components/CyberpunkCanvasBackdrop';
import { COUNTRIES } from '../data/countries';
import { formatClockForZone } from '../utils/time';
import { GLOBAL_EXCHANGES, getExchangeStatus } from '../utils/markets';
import type { IssPosition } from '../services/iss';
import type { ExchangeRatesState } from '../services/intelligence';
import type { AppRoute } from '../utils/router';

export interface PresentationDeckPageProps {
  now: Date;
  issPosition: IssPosition;
  fxState: ExchangeRatesState;
  isProUser: boolean;
  onExit: () => void;
  onNavigateRoute: (route: AppRoute) => void;
  onOpenUpgrade: () => void;
}

type TransitionStyle = 'cube' | 'slide' | 'glitch' | 'zoom';

interface SlideMeta {
  id: string;
  chapter: string;
  title: string;
  accentLabel: string;
  accentClass: string;
  borderGlow: string;
  palette: CyberpunkThemePalette;
  speakerNotes: string;
}

const SLIDE_METAS: SlideMeta[] = [
  {
    id: 'hero',
    chapter: '01 · Overview',
    title: 'Neon World Clock',
    accentLabel: 'Global Time, Space & Media OS',
    accentClass: 'text-cyan-300',
    borderGlow: 'border-cyan-400/30',
    palette: { primaryRgb: '34, 211, 238', secondaryRgb: '232, 121, 249', glowRgb: '56, 189, 248' },
    speakerNotes:
      'Welcome to Neon World Clock. This interactive platform unifies precision IANA clocks for 215 countries, a photorealistic 3D Earth, live ISS orbital telemetry, 20,000+ live TV channels, ad-free open cinema, and a complete Firebase + PayHere subscription ecosystem.',
  },
  {
    id: 'world-clock-globe',
    chapter: '02 · Time & Earth',
    title: '215 Regions & 3D Interactive Earth',
    accentLabel: 'Three.js Globe + Precision Clocks',
    accentClass: 'text-sky-300',
    borderGlow: 'border-sky-400/30',
    palette: { primaryRgb: '56, 189, 248', secondaryRgb: '99, 102, 241', glowRgb: '125, 211, 252' },
    speakerNotes:
      'Every clock runs on a drift-aligned timer with IANA timezone accuracy across all 215 countries and territories. Click any city chip right on this slide to inspect live time, UTC offset, and daytime state alongside the 3D Earth globe.',
  },
  {
    id: 'space-cables',
    chapter: '03 · Space & Infrastructure',
    title: 'Live ISS Telemetry, Satellites & Fiber Cables',
    accentLabel: 'Orbital Mechanics + Global Connectivity',
    accentClass: 'text-violet-300',
    borderGlow: 'border-violet-400/30',
    palette: { primaryRgb: '167, 139, 250', secondaryRgb: '34, 211, 238', glowRgb: '192, 132, 252' },
    speakerNotes:
      'The coordinates shown on the orbital radar right now are live from our ISS tracker, polled every 6 seconds with an automatic Keplerian orbital fallback. Users can also inspect active satellite constellations and undersea fiber-optic cables.',
  },
  {
    id: 'markets-weather',
    chapter: '04 · Global Intelligence',
    title: 'Weather, Stock Exchanges, Live FX & Crypto',
    accentLabel: 'Real-Time Financial & Atmospheric Feeds',
    accentClass: 'text-emerald-300',
    borderGlow: 'border-emerald-400/30',
    palette: { primaryRgb: '52, 211, 153', secondaryRgb: '34, 211, 238', glowRgb: '110, 231, 183' },
    speakerNotes:
      'This slide displays live open/closed session states across 7 major stock exchanges computed directly against real-time exchange schedules, alongside Open-Meteo capital weather, live USD/LKR FX rates, and the dedicated Crypto Live board.',
  },
  {
    id: 'entertainment-live',
    chapter: '05 · Broadcast Engine',
    title: 'Entertainment Live · 20,000+ Channels',
    accentLabel: 'Virtual Scrolling + Working-First HLS',
    accentClass: 'text-fuchsia-300',
    borderGlow: 'border-fuchsia-400/30',
    palette: { primaryRgb: '232, 121, 249', secondaryRgb: '34, 211, 238', glowRgb: '240, 171, 252' },
    speakerNotes:
      'Entertainment Live loads instantaneously with the 20,000+ LIVE CHANNELS count, aggregating 9 verified public IPTV repositories in the background. Our custom virtual scroller keeps only ~20 rows in the DOM for zero lag, while sorting verified working streams to the top.',
  },
  {
    id: 'sri-lanka-media',
    chapter: '06 · Regional & Live Media',
    title: 'Sri Lanka (SL) Hub, Live Radio & Football',
    accentLabel: 'Dedicated Local Broadcasts + Global Audio',
    accentClass: 'text-amber-300',
    borderGlow: 'border-amber-400/30',
    palette: { primaryRgb: '251, 191, 36', secondaryRgb: '244, 63, 94', glowRgb: '252, 211, 77' },
    speakerNotes:
      'Sri Lanka gets first-class placement right at the top of the Entertainment Live sidebar, featuring Rupavahini, Hiru TV, ITN official embed, Shakthi TV, Siyatha TV, TV Derana, Sirasa TV, and Swarnavahini—plus country Live Radio stations and National Football squads.',
  },
  {
    id: 'movies-cinema',
    chapter: '07 · On-Demand Cinema',
    title: 'Ad-Free Movies Hub & TMDB Discovery',
    accentLabel: 'Native HTML5 / HLS Player + Cloud My List',
    accentClass: 'text-rose-300',
    borderGlow: 'border-rose-400/30',
    palette: { primaryRgb: '251, 113, 133', secondaryRgb: '56, 189, 248', glowRgb: '253, 164, 175' },
    speakerNotes:
      'The Movies section delivers a Netflix-style browsing experience with TMDB metadata, genre rows, trailers, and cast pages—paired with a completely ad-free native HTML5/HLS player powered by Internet Archive open cinema and Firebase cloud-synced My List.',
  },
  {
    id: 'tools-voice',
    chapter: '08 · Smart Utilities',
    title: 'Alarms, Jet Lag Planner & Voice Narrator',
    accentLabel: 'Web Audio Synth + Circadian Scheduling',
    accentClass: 'text-cyan-300',
    borderGlow: 'border-cyan-400/30',
    palette: { primaryRgb: '34, 211, 238', secondaryRgb: '52, 211, 153', glowRgb: '103, 232, 249' },
    speakerNotes:
      'Productivity tools include timezone-pinned World Alarms using Web Audio synthesis, a multi-leg flight & jet lag circadian recovery planner, interactive Compare Time scrubbing, and an on-demand AI Voice Narrator that automatically yields to media players.',
  },
  {
    id: 'freemium-rules',
    chapter: '09 · Access Architecture',
    title: 'Freemium Plan Limits & Pro Membership',
    accentLabel: 'Firestore-Synced Tier Enforcement',
    accentClass: 'text-amber-300',
    borderGlow: 'border-amber-400/30',
    palette: { primaryRgb: '245, 158, 11', secondaryRgb: '232, 121, 249', glowRgb: '251, 191, 36' },
    speakerNotes:
      'Use the interactive toggle on this slide to compare Free and Pro tiers. Free users unlock the first 100 countries, country Live TV News channels, 4 radio stations per country, and 4 items per category; Pro unlocks the entire platform for 30 days.',
  },
  {
    id: 'payments-celebration',
    chapter: '10 · Checkout & Delight',
    title: 'PayHere, Rotating Receipt Codes & Neon Fire',
    accentLabel: 'Frictionless Local & Global Pro Upgrades',
    accentClass: 'text-pink-300',
    borderGlow: 'border-pink-400/30',
    palette: { primaryRgb: '244, 114, 182', secondaryRgb: '251, 146, 60', glowRgb: '249, 168, 212' },
    speakerNotes:
      'Upgrading supports PayHere Sandbox (Merchant ID 1239621, LKR 500 + pass-through fee), auto-detected local currency totals, a 30-minute rotating anti-reuse receipt code tied to each user UID, auto-typed WhatsApp checkout, Redeem Codes, Email Receipts, and the Neon Fire Celebration.',
  },
  {
    id: 'secret-admin',
    chapter: '11 · Security & Operations',
    title: 'Secret Admin Command Center & Firestore',
    accentLabel: 'Hidden 10-Tap Activation + Real-Time Controls',
    accentClass: 'text-red-300',
    borderGlow: 'border-red-400/30',
    palette: { primaryRgb: '248, 113, 113', secondaryRgb: '168, 85, 247', glowRgb: '252, 165, 165' },
    speakerNotes:
      'Administrators unlock the hidden dashboard with 10 consecutive taps on the top-left Globe icon within 5 seconds and PIN verification—completely invisible to regular users. Inside: live Firestore user management, instant Pro grants, Ban controls, and Redeem Code minting.',
  },
  {
    id: 'launch-hub',
    chapter: '12 · Live Launchpad',
    title: 'Architecture & Interactive Jump Hub',
    accentLabel: 'Explore Any Module Live Right Now',
    accentClass: 'text-cyan-300',
    borderGlow: 'border-cyan-400/30',
    palette: { primaryRgb: '34, 211, 238', secondaryRgb: '129, 140, 248', glowRgb: '56, 189, 248' },
    speakerNotes:
      'Thank you for watching. Click any module card on this final slide to jump straight out of the presentation deck and experience that live feature inside Neon World Clock immediately.',
  },
];

const HERO_HUBS = [
  { iso: 'lk', city: 'Colombo', tz: 'Asia/Colombo' },
  { iso: 'gb', city: 'London', tz: 'Europe/London' },
  { iso: 'us', city: 'New York', tz: 'America/New_York' },
  { iso: 'jp', city: 'Tokyo', tz: 'Asia/Tokyo' },
  { iso: 'au', city: 'Sydney', tz: 'Australia/Sydney' },
] as const;

const ENTERTAINMENT_SAMPLE_CATS: Record<
  string,
  { count: string; channels: { name: string; res: string; status: string }[] }
> = {
  'Sri Lanka (SL)': {
    count: '28+ feeds',
    channels: [
      { name: 'Rupavahini (SLRC)', res: 'HD HLS', status: 'Working Live' },
      { name: 'Hiru TV Live', res: 'HD HLS', status: 'Working Live' },
      { name: 'ITN Sri Lanka', res: 'Official Embed', status: 'Working Live' },
      { name: 'Shakthi TV · Siyatha TV', res: 'HD HLS', status: 'Working Live' },
    ],
  },
  Sports: {
    count: '1,940+ channels',
    channels: [
      { name: 'Global Football Live HD', res: '1080p', status: 'Working Live' },
      { name: 'Motorsport & F1 Network', res: '1080p', status: 'Working Live' },
      { name: 'Red Bull TV International', res: '1080p', status: 'Working Live' },
      { name: 'FIFA+ & Live Cricket', res: '720p', status: 'Working Live' },
    ],
  },
  Movies: {
    count: '3,420+ channels',
    channels: [
      { name: 'Pluto TV Action Cinema', res: '1080p', status: 'Working Live' },
      { name: 'Samsung TV Plus Sci-Fi', res: '1080p', status: 'Working Live' },
      { name: 'Plex Thrillers & Classics', res: '720p', status: 'Working Live' },
      { name: 'Tubi Featured Cinema', res: '1080p', status: 'Working Live' },
    ],
  },
  'Cartoons & Anime': {
    count: '1,280+ channels',
    channels: [
      { name: 'Anime All Day HD', res: '1080p', status: 'Working Live' },
      { name: 'Retro Cartoons 24/7', res: '720p', status: 'Working Live' },
      { name: 'Kids Adventure Network', res: '1080p', status: 'Working Live' },
      { name: 'Family Animation Plus', res: '720p', status: 'Working Live' },
    ],
  },
};

const SRI_LANKA_CHANNELS_LIST = [
  { name: 'Rupavahini (SLRC)', mode: 'Direct HLS' },
  { name: 'Hiru TV', mode: 'Direct HLS' },
  { name: 'ITN Sri Lanka', mode: 'Official Embed' },
  { name: 'Shakthi TV', mode: 'Direct HLS' },
  { name: 'Siyatha TV', mode: 'Direct HLS' },
  { name: 'TV Derana', mode: 'Official Portal' },
  { name: 'Sirasa TV', mode: 'Official Portal' },
  { name: 'Swarnavahini', mode: 'Official Portal' },
  { name: 'Vasantham TV', mode: 'Official Portal' },
  { name: 'Jaya TV · Talent TV · Verbum', mode: 'Direct HLS' },
] as const;

const TRANSITION_LABELS: { id: TransitionStyle; label: string }[] = [
  { id: 'cube', label: '3D Cube' },
  { id: 'slide', label: 'Cyber Slide' },
  { id: 'glitch', label: 'Neon Glitch' },
  { id: 'zoom', label: 'Holo Zoom' },
];

function getSlideVariants(style: TransitionStyle) {
  switch (style) {
    case 'cube':
      return {
        enter: (dir: number) => ({
          opacity: 0,
          rotateY: dir >= 0 ? 38 : -38,
          x: dir >= 0 ? 110 : -110,
          scale: 0.92,
        }),
        center: {
          opacity: 1,
          rotateY: 0,
          x: 0,
          scale: 1,
        },
        exit: (dir: number) => ({
          opacity: 0,
          rotateY: dir >= 0 ? -38 : 38,
          x: dir >= 0 ? -110 : 110,
          scale: 0.92,
        }),
      };
    case 'glitch':
      return {
        enter: (dir: number) => ({
          opacity: 0,
          x: dir >= 0 ? 48 : -48,
          skewX: dir >= 0 ? -7 : 7,
          filter: 'hue-rotate(35deg) brightness(1.35)',
        }),
        center: {
          opacity: 1,
          x: 0,
          skewX: 0,
          filter: 'hue-rotate(0deg) brightness(1)',
        },
        exit: (dir: number) => ({
          opacity: 0,
          x: dir >= 0 ? -48 : 48,
          skewX: dir >= 0 ? 7 : -7,
          filter: 'hue-rotate(-35deg) brightness(1.3)',
        }),
      };
    case 'zoom':
      return {
        enter: (dir: number) => ({
          opacity: 0,
          scale: dir >= 0 ? 0.88 : 1.1,
          filter: 'blur(6px)',
        }),
        center: {
          opacity: 1,
          scale: 1,
          filter: 'blur(0px)',
        },
        exit: (dir: number) => ({
          opacity: 0,
          scale: dir >= 0 ? 1.08 : 0.9,
          filter: 'blur(6px)',
        }),
      };
    case 'slide':
    default:
      return {
        enter: (dir: number) => ({
          opacity: 0,
          x: dir >= 0 ? 96 : -96,
          scale: 0.98,
        }),
        center: {
          opacity: 1,
          x: 0,
          scale: 1,
        },
        exit: (dir: number) => ({
          opacity: 0,
          x: dir >= 0 ? -96 : 96,
          scale: 0.98,
        }),
      };
  }
}

export const PresentationDeckPage: React.FC<PresentationDeckPageProps> = ({
  now,
  issPosition,
  fxState,
  isProUser,
  onExit,
  onNavigateRoute,
  onOpenUpgrade,
}) => {
  const [slideIndex, setSlideIndex] = useState<number>(0);
  const [direction, setDirection] = useState<number>(1);
  const [transitionStyle, setTransitionStyle] = useState<TransitionStyle>('cube');
  const [overviewOpen, setOverviewOpen] = useState<boolean>(false);
  const [notesOpen, setNotesOpen] = useState<boolean>(false);
  const [autoplay, setAutoplay] = useState<boolean>(false);
  const [isFullscreen, setIsFullscreen] = useState<boolean>(false);

  // Interactive per-slide mini demo states
  const [selectedCityIndex, setSelectedCityIndex] = useState<number>(0);
  const [selectedEntCat, setSelectedEntCat] = useState<string>('Sri Lanka (SL)');
  const [planPreviewMode, setPlanPreviewMode] = useState<'free' | 'pro'>('pro');

  const deckContainerRef = useRef<HTMLDivElement | null>(null);
  const touchStartXRef = useRef<number | null>(null);

  const totalSlides = SLIDE_METAS.length;
  const activeMeta = SLIDE_METAS[slideIndex];

  const goToSlide = useCallback(
    (nextIndex: number) => {
      const clamped = Math.max(0, Math.min(totalSlides - 1, nextIndex));
      if (clamped === slideIndex) return;
      setDirection(clamped > slideIndex ? 1 : -1);
      setSlideIndex(clamped);
    },
    [slideIndex, totalSlides]
  );

  const nextSlide = useCallback(() => {
    setDirection(1);
    setSlideIndex((prev) => (prev + 1 < totalSlides ? prev + 1 : 0));
  }, [totalSlides]);

  const prevSlide = useCallback(() => {
    setDirection(-1);
    setSlideIndex((prev) => (prev - 1 >= 0 ? prev - 1 : totalSlides - 1));
  }, [totalSlides]);

  const toggleFullscreen = useCallback(() => {
    if (typeof document === 'undefined') return;
    if (!document.fullscreenElement) {
      const el = deckContainerRef.current || document.documentElement;
      el.requestFullscreen?.().catch(() => {});
    } else {
      document.exitFullscreen?.().catch(() => {});
    }
  }, []);

  useEffect(() => {
    const handleFsChange = () => {
      setIsFullscreen(Boolean(document.fullscreenElement));
    };
    document.addEventListener('fullscreenchange', handleFsChange);
    return () => document.removeEventListener('fullscreenchange', handleFsChange);
  }, []);

  // Autoplay timer (7 seconds per slide)
  useEffect(() => {
    if (!autoplay || overviewOpen) return;
    const id = window.setInterval(() => {
      setDirection(1);
      setSlideIndex((prev) => (prev + 1 < totalSlides ? prev + 1 : 0));
    }, 7000);
    return () => window.clearInterval(id);
  }, [autoplay, overviewOpen, totalSlides]);

  // Keyboard Reveal.js-style shortcuts
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.isContentEditable)
      ) {
        return;
      }

      if (e.key === 'Escape') {
        if (overviewOpen) {
          setOverviewOpen(false);
          return;
        }
        if (notesOpen) {
          setNotesOpen(false);
          return;
        }
        return;
      }

      if (e.key === 'o' || e.key === 'O') {
        e.preventDefault();
        setOverviewOpen((v) => !v);
        return;
      }
      if (e.key === 's' || e.key === 'S') {
        e.preventDefault();
        setNotesOpen((v) => !v);
        return;
      }
      if (e.key === 'p' || e.key === 'P') {
        e.preventDefault();
        setAutoplay((v) => !v);
        return;
      }
      if (e.key === 'f' || e.key === 'F') {
        e.preventDefault();
        toggleFullscreen();
        return;
      }

      if (overviewOpen) return;

      if (e.key === 'ArrowRight' || e.key === 'PageDown' || e.key === ' ') {
        e.preventDefault();
        nextSlide();
      } else if (e.key === 'ArrowLeft' || e.key === 'PageUp') {
        e.preventDefault();
        prevSlide();
      } else if (e.key === 'Home') {
        e.preventDefault();
        goToSlide(0);
      } else if (e.key === 'End') {
        e.preventDefault();
        goToSlide(totalSlides - 1);
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [goToSlide, nextSlide, notesOpen, overviewOpen, prevSlide, toggleFullscreen, totalSlides]);

  // Live computed data for interactive slides
  const utcClock = useMemo(() => formatClockForZone(now, 'UTC', true), [now]);
  const selectedHub = HERO_HUBS[selectedCityIndex] || HERO_HUBS[0];
  const selectedHubClock = useMemo(
    () => formatClockForZone(now, selectedHub.tz, false),
    [now, selectedHub.tz]
  );
  const liveMarkets = useMemo(
    () => GLOBAL_EXCHANGES.map((ex) => getExchangeStatus(ex, now)),
    [now]
  );

  const slideVariants = useMemo(() => getSlideVariants(transitionStyle), [transitionStyle]);

  const handleTouchStart = (e: React.TouchEvent) => {
    touchStartXRef.current = e.touches[0]?.clientX ?? null;
  };

  const handleTouchEnd = (e: React.TouchEvent) => {
    if (touchStartXRef.current === null || overviewOpen) return;
    const endX = e.changedTouches[0]?.clientX ?? touchStartXRef.current;
    const delta = endX - touchStartXRef.current;
    touchStartXRef.current = null;
    if (Math.abs(delta) > 56) {
      if (delta < 0) nextSlide();
      else prevSlide();
    }
  };

  const renderSlideBody = () => {
    switch (slideIndex) {
      /* --------------------------------------------------------------------
       * SLIDE 01: TITLE & LIVE GLOBAL PULSE
       * -------------------------------------------------------------------- */
      case 0:
        return (
          <div className="grid h-full grid-cols-1 items-center gap-8 lg:grid-cols-12">
            <div className="lg:col-span-7">
              <p className="text-xs font-semibold tracking-wide text-cyan-300">
                01 · Interactive Product Presentation · {COUNTRIES.length} Regions Worldwide
              </p>
              <h1
                className="mt-3 font-extrabold tracking-tight text-white [text-wrap:balance]"
                style={{ fontSize: 'clamp(2.35rem, 5vw, 4.1rem)', lineHeight: 1.05 }}
              >
                Neon World Clock
              </h1>
              <p className="mt-4 max-w-2xl text-base leading-relaxed text-slate-300 sm:text-lg">
                An all-in-one dark neon platform uniting precision atomic world time, a
                photorealistic 3D Earth globe, live orbital telemetry, 20,000+ live TV streams,
                ad-free open cinema, and real-time Firebase &amp; PayHere subscriptions.
              </p>

              <div className="mt-7 flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={nextSlide}
                  className="inline-flex h-11 items-center gap-2 rounded-xl bg-gradient-to-r from-cyan-400 via-sky-400 to-fuchsia-400 px-6 text-sm font-bold text-slate-950 shadow-[0_0_28px_-4px_rgba(34,211,238,0.75)] transition-transform duration-150 hover:scale-[1.02] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-300 whitespace-nowrap"
                >
                  <span>Start Presentation</span>
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </button>
                <button
                  type="button"
                  onClick={() => setOverviewOpen(true)}
                  className="inline-flex h-11 items-center gap-2 rounded-xl border border-cyan-400/30 bg-slate-900/75 px-5 text-sm font-semibold text-cyan-200 transition-colors hover:border-cyan-300/60 hover:bg-cyan-500/15 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400 whitespace-nowrap"
                >
                  <Grid2x2 className="h-4 w-4" aria-hidden="true" />
                  <span>Browse All 12 Slides</span>
                </button>
              </div>

              <div className="mt-8 grid grid-cols-2 gap-4 border-t border-white/10 pt-6 sm:grid-cols-4">
                {[
                  { value: `${COUNTRIES.length}`, label: 'Countries & Zones' },
                  { value: '20,000+', label: 'Live TV Channels' },
                  { value: '7', label: 'Stock Exchanges' },
                  { value: '100%', label: 'Ad-Free Movies' },
                ].map((stat) => (
                  <div key={stat.label}>
                    <div className="tabular-clock text-2xl font-extrabold text-white">
                      {stat.value}
                    </div>
                    <div className="mt-0.5 text-xs text-slate-400">{stat.label}</div>
                  </div>
                ))}
              </div>
            </div>

            <div className="lg:col-span-5">
              <div className="rounded-2xl border border-cyan-400/25 bg-[#080d1d]/85 p-5 shadow-[0_0_50px_-15px_rgba(34,211,238,0.35)] backdrop-blur-xl">
                <div className="flex items-center justify-between border-b border-white/10 pb-3">
                  <span className="text-xs font-semibold text-cyan-300">
                    Live Synchronized UTC Master
                  </span>
                  <span className="tabular-clock text-xs text-slate-400">
                    {utcClock.shortDate}
                  </span>
                </div>
                <div className="tabular-clock mt-4 text-center text-4xl font-extrabold tracking-tight text-white sm:text-5xl">
                  {utcClock.hours}:{utcClock.minutes}
                  <span className="text-cyan-400">:{utcClock.seconds}</span>
                </div>
                <p className="mt-1 text-center text-xs text-slate-400">
                  Coordinated Universal Time · Drift-Aligned Loop
                </p>

                <div className="mt-5 grid grid-cols-2 gap-2.5">
                  {HERO_HUBS.slice(0, 4).map((hub) => {
                    const c = formatClockForZone(now, hub.tz, false);
                    return (
                      <div
                        key={hub.iso}
                        className="rounded-xl border border-white/[0.08] bg-white/[0.03] px-3 py-2.5"
                      >
                        <div className="flex items-center justify-between text-xs">
                          <span className="font-semibold text-slate-200">{hub.city}</span>
                          {c.isDaytime ? (
                            <Sun className="h-3.5 w-3.5 text-amber-300" aria-hidden="true" />
                          ) : (
                            <Moon className="h-3.5 w-3.5 text-indigo-300" aria-hidden="true" />
                          )}
                        </div>
                        <div className="tabular-clock mt-1 text-sm font-bold text-white">
                          {c.hours}:{c.minutes}{' '}
                          <span className="text-[11px] font-medium text-cyan-300">
                            {c.dayPeriod}
                          </span>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>
        );

      /* --------------------------------------------------------------------
       * SLIDE 02: 215-COUNTRY WORLD CLOCK & 3D EARTH GLOBE
       * -------------------------------------------------------------------- */
      case 1:
        return (
          <div className="grid h-full grid-cols-1 items-center gap-7 lg:grid-cols-12">
            <div className="lg:col-span-6 space-y-5">
              <div>
                <p className="text-xs font-semibold text-sky-300">
                  02 · Core Time Engine &amp; 3D Spatial Earth
                </p>
                <h2 className="mt-2 text-3xl font-extrabold tracking-tight text-white sm:text-4xl [text-wrap:balance]">
                  215 Regions on a Live 3D Earth Globe
                </h2>
                <p className="mt-3 text-sm leading-relaxed text-slate-300 sm:text-base">
                  Inspect any recognized nation or UK constituent territory on an interactive
                  Three.js satellite globe complete with night-side city lights, solar terminator
                  lighting, Fresnel atmosphere, and instant fly-to country focus pins.
                </p>
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                {[
                  {
                    title: 'Digital & Analog Clocks',
                    body: 'Switch between jitter-free tabular digital readouts, 12h/24h formats, and smooth analog dials.',
                  },
                  {
                    title: 'Continent & Search Filters',
                    body: 'Instant filtering by continent, country, capital city, UTC offset, or pinned favorites.',
                  },
                  {
                    title: 'Compare Time Scrubber',
                    body: 'Drag across a 24-hour reference timeline to align global meetings without mental math.',
                  },
                  {
                    title: 'National Anthems',
                    body: 'Play official country anthems inside any country page, coordinated with voice controls.',
                  },
                ].map((item) => (
                  <div
                    key={item.title}
                    className="rounded-xl border border-white/10 bg-[#080e1f]/80 p-3.5"
                  >
                    <h3 className="text-sm font-bold text-white">{item.title}</h3>
                    <p className="mt-1 text-xs leading-relaxed text-slate-400">{item.body}</p>
                  </div>
                ))}
              </div>
            </div>

            <div className="lg:col-span-6">
              <div className="rounded-2xl border border-sky-400/25 bg-[#080e1f]/85 p-5 backdrop-blur-xl">
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/10 pb-3">
                  <span className="text-xs font-semibold text-sky-300">
                    Interactive Live Timezone Inspector
                  </span>
                  <span className="text-xs text-slate-400">Select a city below</span>
                </div>

                <div className="mt-4 flex flex-wrap gap-2">
                  {HERO_HUBS.map((hub, idx) => (
                    <button
                      key={hub.iso}
                      type="button"
                      onClick={() => setSelectedCityIndex(idx)}
                      className={`inline-flex items-center gap-2 rounded-lg border px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap ${
                        selectedCityIndex === idx
                          ? 'border-sky-400 bg-sky-500/20 text-white'
                          : 'border-white/10 bg-white/[0.03] text-slate-300 hover:border-sky-400/40 hover:text-white'
                      }`}
                    >
                      <img
                        src={`https://flagcdn.com/w40/${hub.iso}.png`}
                        alt={`${hub.city} flag`}
                        width={18}
                        height={12}
                        referrerPolicy="no-referrer"
                        className="h-3 w-4.5 rounded-[2px] object-cover"
                      />
                      <span>{hub.city}</span>
                    </button>
                  ))}
                </div>

                <div className="mt-5 flex flex-col items-center justify-between gap-4 rounded-xl border border-sky-400/20 bg-slate-950/75 p-5 sm:flex-row">
                  <div>
                    <p className="text-xs text-slate-400">
                      {selectedHub.tz} · {selectedHubClock.utcOffset}
                    </p>
                    <div className="tabular-clock mt-1 text-3xl font-extrabold text-white sm:text-4xl">
                      {selectedHubClock.hours}:{selectedHubClock.minutes}
                      <span className="text-xl text-sky-400">:{selectedHubClock.seconds}</span>
                      <span className="ml-1.5 text-sm font-semibold text-sky-300">
                        {selectedHubClock.dayPeriod}
                      </span>
                    </div>
                    <p className="mt-1 text-xs text-slate-400">{selectedHubClock.shortDate}</p>
                  </div>

                  {/* Stylized Orbital Earth Wireframe SVG */}
                  <div className="relative flex h-28 w-28 shrink-0 items-center justify-center">
                    <svg viewBox="0 0 120 120" className="h-full w-full" aria-hidden="true">
                      <defs>
                        <radialGradient id="cyberEarth" cx="35%" cy="35%" r="65%">
                          <stop offset="0%" stopColor="#38bdf8" stopOpacity="0.85" />
                          <stop offset="55%" stopColor="#1e3a8a" stopOpacity="0.9" />
                          <stop offset="100%" stopColor="#050711" stopOpacity="1" />
                        </radialGradient>
                      </defs>
                      <circle
                        cx="60"
                        cy="60"
                        r="42"
                        fill="url(#cyberEarth)"
                        stroke="#38bdf8"
                        strokeOpacity="0.65"
                        strokeWidth="1.2"
                      />
                      <ellipse
                        cx="60"
                        cy="60"
                        rx="42"
                        ry="16"
                        fill="none"
                        stroke="#7dd3fc"
                        strokeOpacity="0.38"
                        strokeWidth="1"
                      />
                      <ellipse
                        cx="60"
                        cy="60"
                        rx="20"
                        ry="42"
                        fill="none"
                        stroke="#7dd3fc"
                        strokeOpacity="0.38"
                        strokeWidth="1"
                      />
                      <ellipse
                        cx="60"
                        cy="60"
                        rx="54"
                        ry="18"
                        transform="rotate(-22 60 60)"
                        fill="none"
                        stroke="#e879f9"
                        strokeOpacity="0.6"
                        strokeDasharray="4 4"
                        strokeWidth="1.2"
                      />
                    </svg>
                  </div>
                </div>
              </div>
            </div>
          </div>
        );

      /* --------------------------------------------------------------------
       * SLIDE 03: SPACE TELEMETRY, SATELLITES & SUBMARINE CABLES
       * -------------------------------------------------------------------- */
      case 2:
        return (
          <div className="grid h-full grid-cols-1 items-center gap-7 lg:grid-cols-12">
            <div className="lg:col-span-5">
              <div className="rounded-2xl border border-violet-400/30 bg-[#090c1d]/85 p-5 backdrop-blur-xl">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-semibold text-violet-300">Live ISS Telemetry Feed</span>
                  <span className="tabular-clock text-slate-400">
                    {issPosition.isLive ? 'API Stream' : 'Keplerian Orbit'}
                  </span>
                </div>

                {/* Live Animated SVG Orbital Radar */}
                <div className="my-4 flex items-center justify-center">
                  <svg viewBox="0 0 220 220" className="h-44 w-44" aria-hidden="true">
                    <circle
                      cx="110"
                      cy="110"
                      r="96"
                      fill="none"
                      stroke="#a78bfa"
                      strokeOpacity="0.22"
                      strokeWidth="1"
                    />
                    <circle
                      cx="110"
                      cy="110"
                      r="68"
                      fill="none"
                      stroke="#22d3ee"
                      strokeOpacity="0.26"
                      strokeDasharray="5 5"
                      strokeWidth="1"
                    />
                    <circle
                      cx="110"
                      cy="110"
                      r="38"
                      fill="#1e1b4b"
                      fillOpacity="0.65"
                      stroke="#a78bfa"
                      strokeOpacity="0.55"
                      strokeWidth="1.4"
                    />
                    <line
                      x1="14"
                      y1="110"
                      x2="206"
                      y2="110"
                      stroke="#a78bfa"
                      strokeOpacity="0.16"
                    />
                    <line
                      x1="110"
                      y1="14"
                      x2="110"
                      y2="206"
                      stroke="#a78bfa"
                      strokeOpacity="0.16"
                    />
                    <g className="origin-center animate-orbit-slow">
                      <circle cx="178" cy="110" r="5" fill="#22d3ee" />
                      <circle
                        cx="178"
                        cy="110"
                        r="11"
                        fill="none"
                        stroke="#22d3ee"
                        strokeOpacity="0.55"
                      />
                    </g>
                    <g className="origin-center animate-orbit-reverse">
                      <circle cx="110" cy="14" r="4" fill="#e879f9" />
                    </g>
                  </svg>
                </div>

                <div className="grid grid-cols-2 gap-3 border-t border-white/10 pt-3.5">
                  <div>
                    <div className="text-[11px] text-slate-400">Latitude</div>
                    <div className="tabular-clock text-base font-bold text-white">
                      {issPosition.latitude.toFixed(3)}°
                    </div>
                  </div>
                  <div>
                    <div className="text-[11px] text-slate-400">Longitude</div>
                    <div className="tabular-clock text-base font-bold text-white">
                      {issPosition.longitude.toFixed(3)}°
                    </div>
                  </div>
                  <div>
                    <div className="text-[11px] text-slate-400">Altitude</div>
                    <div className="tabular-clock text-base font-bold text-violet-300">
                      {issPosition.altitudeKm.toFixed(1)} km
                    </div>
                  </div>
                  <div>
                    <div className="text-[11px] text-slate-400">Orbital Velocity</div>
                    <div className="tabular-clock text-base font-bold text-cyan-300">
                      {Math.round(issPosition.velocityKmh).toLocaleString()} km/h
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <div className="lg:col-span-7 space-y-5">
              <div>
                <p className="text-xs font-semibold text-violet-300">
                  03 · Orbital &amp; Subsea Infrastructure
                </p>
                <h2 className="mt-2 text-3xl font-extrabold tracking-tight text-white sm:text-4xl [text-wrap:balance]">
                  Satellites Overhead &amp; Undersea Fiber Cables
                </h2>
                <p className="mt-3 text-sm leading-relaxed text-slate-300 sm:text-base">
                  Explore both layers of planetary connectivity directly on the 3D globe and inside
                  dedicated telemetry pages.
                </p>
              </div>

              <div className="space-y-3">
                {[
                  {
                    icon: Orbit,
                    title: 'Real-Time ISS & Multi-Satellite Propagation',
                    desc: 'Live 6-second ISS polling with orbital fallback plus propagated positions for navigation, communications, and earth-observation satellites.',
                  },
                  {
                    icon: Cable,
                    title: 'Global Submarine Fiber Optic Cable Network',
                    desc: 'Inspect transoceanic cable routes, landing stations, capacity specs, and regional fiber corridors per country—including Sri Lanka landing hubs.',
                  },
                  {
                    icon: Globe2,
                    title: 'Direct 3D Globe Layer Sync',
                    desc: 'Toggle satellite orbits and subsea cable arcs directly over the 3D Earth viewport with zero page reloads.',
                  },
                ].map((item) => {
                  const Icon = item.icon;
                  return (
                    <div
                      key={item.title}
                      className="flex items-start gap-3.5 rounded-xl border border-white/10 bg-[#090c1d]/75 p-4"
                    >
                      <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-violet-400/30 bg-violet-500/15 text-violet-300">
                        <Icon className="h-4.5 w-4.5" aria-hidden="true" />
                      </span>
                      <div>
                        <h3 className="text-sm font-bold text-white">{item.title}</h3>
                        <p className="mt-1 text-xs leading-relaxed text-slate-400">{item.desc}</p>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        );

      /* --------------------------------------------------------------------
       * SLIDE 04: WEATHER, STOCK EXCHANGES, LIVE FX & CRYPTO
       * -------------------------------------------------------------------- */
      case 3:
        return (
          <div className="grid h-full grid-cols-1 items-center gap-7 lg:grid-cols-12">
            <div className="lg:col-span-6 space-y-5">
              <div>
                <p className="text-xs font-semibold text-emerald-300">
                  04 · Financial &amp; Atmospheric Intelligence
                </p>
                <h2 className="mt-2 text-3xl font-extrabold tracking-tight text-white sm:text-4xl [text-wrap:balance]">
                  Live Markets, Capital Weather, FX &amp; Crypto
                </h2>
                <p className="mt-3 text-sm leading-relaxed text-slate-300 sm:text-base">
                  Every region pairs local time with real-world economic and atmospheric telemetry
                  so international operators never switch tabs.
                </p>
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div className="rounded-xl border border-emerald-400/25 bg-[#08131a]/80 p-4">
                  <div className="text-xs font-semibold text-emerald-300">Live FX Conversion</div>
                  <div className="tabular-clock mt-2 text-xl font-extrabold text-white">
                    1 USD = {(fxState.rates?.LKR ?? 302).toFixed(2)} LKR
                  </div>
                  <p className="mt-1 text-xs text-slate-400">
                    Cached live USD &amp; LKR cross-rates across all 215 currencies.
                  </p>
                </div>
                <div className="rounded-xl border border-cyan-400/25 bg-[#08131a]/80 p-4">
                  <div className="text-xs font-semibold text-cyan-300">Open-Meteo Weather</div>
                  <div className="mt-2 text-xl font-extrabold text-white">°C / °F Toggle</div>
                  <p className="mt-1 text-xs text-slate-400">
                    Real-time capital temperature, sky conditions, and hemisphere seasons.
                  </p>
                </div>
                <div className="rounded-xl border border-white/10 bg-[#08131a]/75 p-4 sm:col-span-2">
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-bold text-white">Dedicated Crypto Live Board</span>
                    <Coins className="h-4 w-4 text-amber-300" aria-hidden="true" />
                  </div>
                  <p className="mt-1 text-xs leading-relaxed text-slate-400">
                    Track real-time cryptocurrency prices, 24h momentum, and market capitalization
                    in a full-screen dark neon dashboard.
                  </p>
                </div>
              </div>
            </div>

            <div className="lg:col-span-6">
              <div className="rounded-2xl border border-emerald-400/25 bg-[#07111a]/85 p-5 backdrop-blur-xl">
                <div className="flex items-center justify-between border-b border-white/10 pb-3">
                  <span className="text-xs font-semibold text-emerald-300">
                    7 Global Stock Exchanges (Live Right Now)
                  </span>
                  <TrendingUp className="h-4 w-4 text-emerald-400" aria-hidden="true" />
                </div>
                <div className="mt-3.5 divide-y divide-white/[0.06]">
                  {liveMarkets.map((m) => (
                    <div
                      key={m.exchange.id}
                      className="flex items-center justify-between gap-3 py-2.5 text-xs"
                    >
                      <div className="min-w-0">
                        <span className="font-bold text-white">{m.exchange.code}</span>
                        <span className="mx-1.5 text-slate-600">·</span>
                        <span className="text-slate-400">{m.exchange.city}</span>
                      </div>
                      <div className="flex shrink-0 items-center gap-3">
                        <span className="tabular-clock text-slate-400">{m.localTimeStr}</span>
                        <span
                          className={`font-semibold ${
                            m.state === 'open'
                              ? 'text-emerald-300'
                              : m.state === 'pre' || m.state === 'after' || m.state === 'break'
                              ? 'text-amber-300'
                              : 'text-slate-500'
                          }`}
                        >
                          {m.statusLabel}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        );

      /* --------------------------------------------------------------------
       * SLIDE 05: ENTERTAINMENT LIVE — 20,000+ CHANNELS VIRTUALIZED ENGINE
       * -------------------------------------------------------------------- */
      case 4: {
        const sample =
          ENTERTAINMENT_SAMPLE_CATS[selectedEntCat] ||
          ENTERTAINMENT_SAMPLE_CATS['Sri Lanka (SL)'];
        return (
          <div className="grid h-full grid-cols-1 items-center gap-7 lg:grid-cols-12">
            <div className="lg:col-span-6 space-y-5">
              <div>
                <p className="text-xs font-semibold text-fuchsia-300">
                  05 · High-Performance IPTV Engine
                </p>
                <h2 className="mt-2 text-3xl font-extrabold tracking-tight text-white sm:text-4xl [text-wrap:balance]">
                  20,000+ Live Channels with Zero-Lag Virtual Scrolling
                </h2>
                <p className="mt-3 text-sm leading-relaxed text-slate-300 sm:text-base">
                  Aggregates and deduplicates 9 verified public IPTV repositories (IPTV-Org, Pluto
                  TV, Samsung TV Plus, Free-TV, Plex, Roku, Tubi, and Sri Lanka feeds) with instant
                  startup and adaptive HLS.js playback.
                </p>
              </div>

              <div className="grid grid-cols-2 gap-3">
                {[
                  { metric: '~20 Nodes', desc: 'Virtual scroll renders only visible rows at 60fps' },
                  { metric: '9 Sources', desc: 'Chunked async M3U parser avoids main-thread freeze' },
                  { metric: 'Working-First', desc: 'Verified live streams sorted to top automatically' },
                  { metric: 'Instant Search', desc: 'Pre-indexed real-time filtering across 20k+ feeds' },
                ].map((card) => (
                  <div
                    key={card.metric}
                    className="rounded-xl border border-fuchsia-400/20 bg-[#12091c]/80 p-3.5"
                  >
                    <div className="tabular-clock text-base font-extrabold text-fuchsia-300">
                      {card.metric}
                    </div>
                    <p className="mt-1 text-xs text-slate-400">{card.desc}</p>
                  </div>
                ))}
              </div>
            </div>

            <div className="lg:col-span-6">
              <div className="rounded-2xl border border-fuchsia-400/30 bg-[#10081b]/85 p-5 backdrop-blur-xl">
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/10 pb-3">
                  <span className="text-xs font-bold text-fuchsia-300">
                    20,000+ LIVE CHANNELS · Interactive Category Preview
                  </span>
                  <span className="tabular-clock text-xs text-slate-400">{sample.count}</span>
                </div>

                <div className="mt-3.5 flex flex-wrap gap-1.5">
                  {Object.keys(ENTERTAINMENT_SAMPLE_CATS).map((cat) => (
                    <button
                      key={cat}
                      type="button"
                      onClick={() => setSelectedEntCat(cat)}
                      className={`rounded-lg border px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap ${
                        selectedEntCat === cat
                          ? 'border-fuchsia-400 bg-fuchsia-500/20 text-white'
                          : 'border-white/10 bg-white/[0.03] text-slate-300 hover:border-fuchsia-400/40'
                      }`}
                    >
                      {cat}
                    </button>
                  ))}
                </div>

                <div className="mt-4 space-y-2">
                  {sample.channels.map((ch) => (
                    <div
                      key={ch.name}
                      className="flex items-center justify-between rounded-xl border border-white/[0.08] bg-white/[0.03] px-3.5 py-2.5"
                    >
                      <div className="min-w-0">
                        <div className="truncate text-sm font-semibold text-white">{ch.name}</div>
                        <div className="text-[11px] text-slate-400">{ch.res}</div>
                      </div>
                      <span className="text-xs font-semibold text-emerald-300 whitespace-nowrap">
                        {ch.status}
                      </span>
                    </div>
                  ))}
                </div>

                <div className="mt-4 flex justify-end">
                  <button
                    type="button"
                    onClick={() => onNavigateRoute({ page: 'entertainment-live' })}
                    className="inline-flex items-center gap-1.5 text-xs font-semibold text-fuchsia-300 transition-colors hover:text-white"
                  >
                    <span>Open Entertainment Live Now</span>
                    <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                </div>
              </div>
            </div>
          </div>
        );
      }

      /* --------------------------------------------------------------------
       * SLIDE 06: DEDICATED SRI LANKA (SL) HUB, LIVE RADIO & FOOTBALL
       * -------------------------------------------------------------------- */
      case 5:
        return (
          <div className="grid h-full grid-cols-1 items-center gap-7 lg:grid-cols-12">
            <div className="lg:col-span-6">
              <div className="rounded-2xl border border-amber-400/30 bg-[#140e09]/85 p-5 backdrop-blur-xl">
                <div className="flex items-center justify-between border-b border-white/10 pb-3">
                  <div className="flex items-center gap-2">
                    <img
                      src="https://flagcdn.com/w40/lk.png"
                      alt="Sri Lanka flag"
                      width={22}
                      height={15}
                      referrerPolicy="no-referrer"
                      className="h-4 w-6 rounded-[2px] object-cover"
                    />
                    <span className="text-sm font-bold text-amber-300">
                      Prominent Sri Lanka (SL) Broadcast Category
                    </span>
                  </div>
                </div>

                <div className="mt-4 grid grid-cols-1 gap-2 sm:grid-cols-2">
                  {SRI_LANKA_CHANNELS_LIST.map((ch) => (
                    <div
                      key={ch.name}
                      className="flex items-center justify-between rounded-lg border border-white/[0.08] bg-white/[0.03] px-3 py-2 text-xs"
                    >
                      <span className="truncate font-semibold text-white">{ch.name}</span>
                      <span className="ml-2 shrink-0 text-[11px] text-amber-300/90">{ch.mode}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            <div className="lg:col-span-6 space-y-5">
              <div>
                <p className="text-xs font-semibold text-amber-300">
                  06 · Regional Broadcasts, Radio &amp; Sports
                </p>
                <h2 className="mt-2 text-3xl font-extrabold tracking-tight text-white sm:text-4xl [text-wrap:balance]">
                  Sri Lanka Live TV, Worldwide Radio &amp; National Football
                </h2>
                <p className="mt-3 text-sm leading-relaxed text-slate-300 sm:text-base">
                  Every country page connects users straight to local live television, radio
                  broadcasts, and national football squads.
                </p>
              </div>

              <div className="space-y-3">
                {[
                  {
                    icon: Tv,
                    title: 'Country Live TV & ITN Official Handling',
                    desc: 'Direct HLS streaming for Rupavahini, Hiru TV, Shakthi TV, Siyatha TV, Jaya TV, Talent TV & Verbum TV plus dedicated official embed handling for ITN Sri Lanka.',
                  },
                  {
                    icon: Radio,
                    title: 'Global Live Radio Streaming',
                    desc: 'Browse and stream live radio stations from every country with clean audio playback controls.',
                  },
                  {
                    icon: Trophy,
                    title: 'National Football Squads & Portraits',
                    desc: 'Inspect national team rosters, tactical positions, and live player portraits across nations.',
                  },
                ].map((item) => {
                  const Icon = item.icon;
                  return (
                    <div
                      key={item.title}
                      className="flex items-start gap-3 rounded-xl border border-white/10 bg-[#120d0a]/80 p-3.5"
                    >
                      <Icon className="mt-0.5 h-4.5 w-4.5 shrink-0 text-amber-300" aria-hidden="true" />
                      <div>
                        <h3 className="text-sm font-bold text-white">{item.title}</h3>
                        <p className="mt-0.5 text-xs leading-relaxed text-slate-400">{item.desc}</p>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        );

      /* --------------------------------------------------------------------
       * SLIDE 07: AD-FREE MOVIES CINEMA & TMDB DISCOVERY
       * -------------------------------------------------------------------- */
      case 6:
        return (
          <div className="grid h-full grid-cols-1 items-center gap-7 lg:grid-cols-12">
            <div className="lg:col-span-6 space-y-5">
              <div>
                <p className="text-xs font-semibold text-rose-300">
                  07 · Dedicated Full-Page Cinema Experience
                </p>
                <h2 className="mt-2 text-3xl font-extrabold tracking-tight text-white sm:text-4xl [text-wrap:balance]">
                  Netflix-Style Movies Hub with Ad-Free Native Playback
                </h2>
                <p className="mt-3 text-sm leading-relaxed text-slate-300 sm:text-base">
                  Accessible cleanly inside the Navigation Menu right alongside Entertainment Live,
                  our Movies platform combines TMDB discovery with a zero-popup native HTML5 &amp;
                  HLS player powered by Internet Archive open cinema.
                </p>
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                {[
                  {
                    title: 'Featured Hero & Genre Rows',
                    body: 'Trending Worldwide, Popular, Action, Sci-Fi & Fantasy, Horror, Animation, Comedy, and Top Rated.',
                  },
                  {
                    title: 'Zero Pop-Up Ads or Robot Walls',
                    body: 'Direct Internet Archive MP4/HLS playback with built-in captions, scrubber, and fullscreen.',
                  },
                  {
                    title: 'TMDB Search, Trailers & Cast',
                    body: 'Live movie search, official YouTube trailers, full cast grids, and related recommendations.',
                  },
                  {
                    title: 'Firebase Cloud Watchlist',
                    body: 'One-click "+ My List" synced in real time to Firebase Firestore across all devices.',
                  },
                ].map((f) => (
                  <div
                    key={f.title}
                    className="rounded-xl border border-rose-400/20 bg-[#150912]/80 p-3.5"
                  >
                    <h3 className="text-sm font-bold text-white">{f.title}</h3>
                    <p className="mt-1 text-xs leading-relaxed text-slate-400">{f.body}</p>
                  </div>
                ))}
              </div>
            </div>

            <div className="lg:col-span-6">
              <div className="rounded-2xl border border-rose-400/30 bg-[#130812]/85 p-5 backdrop-blur-xl">
                <div className="flex items-center justify-between border-b border-white/10 pb-3">
                  <span className="text-xs font-semibold text-rose-300">
                    Cinema Pipeline Architecture
                  </span>
                  <Film className="h-4 w-4 text-rose-400" aria-hidden="true" />
                </div>

                <div className="mt-4 space-y-3">
                  {[
                    {
                      step: '01',
                      label: 'Discovery Layer',
                      detail: 'TMDB v3 API · Trending, 8 Genre Carousels, Live Instant Search',
                    },
                    {
                      step: '02',
                      label: 'Open Cinema Engine',
                      detail: 'Internet Archive API + Verified Direct MP4 / M3U8 Catalog',
                    },
                    {
                      step: '03',
                      label: 'Native Dark Neon Player',
                      detail: 'Ad-free HTML5 / HLS video playback · Zero third-party ad iframes',
                    },
                    {
                      step: '04',
                      label: 'Cloud Persistence',
                      detail: 'Firebase Firestore Watchlist ("My List") synced per authenticated UID',
                    },
                  ].map((row) => (
                    <div
                      key={row.step}
                      className="flex items-center gap-3.5 rounded-xl border border-white/[0.08] bg-white/[0.03] px-3.5 py-3"
                    >
                      <span className="tabular-clock text-sm font-extrabold text-rose-300">
                        {row.step}
                      </span>
                      <div className="min-w-0">
                        <div className="text-sm font-bold text-white">{row.label}</div>
                        <div className="text-xs text-slate-400">{row.detail}</div>
                      </div>
                    </div>
                  ))}
                </div>

                <div className="mt-4 flex justify-end">
                  <button
                    type="button"
                    onClick={() => onNavigateRoute({ page: 'movies' })}
                    className="inline-flex items-center gap-1.5 text-xs font-semibold text-rose-300 transition-colors hover:text-white"
                  >
                    <span>Explore Movies Page</span>
                    <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                </div>
              </div>
            </div>
          </div>
        );

      /* --------------------------------------------------------------------
       * SLIDE 08: ALARMS, JET LAG PLANNER & AI VOICE NARRATOR
       * -------------------------------------------------------------------- */
      case 7:
        return (
          <div className="space-y-6">
            <div className="max-w-3xl">
              <p className="text-xs font-semibold text-cyan-300">
                08 · Precision Productivity &amp; Audio Intelligence
              </p>
              <h2 className="mt-2 text-3xl font-extrabold tracking-tight text-white sm:text-4xl [text-wrap:balance]">
                World Alarms, Jet Lag Recovery &amp; On-Demand Voice Assistant
              </h2>
            </div>

            <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
              {[
                {
                  icon: Bell,
                  accent: 'text-amber-300',
                  title: 'World Timezone Alarms',
                  points: [
                    'Pin alarms to any country local timezone',
                    'Synthesized Web Audio API melodic chimes',
                    'Optional local hourly chime & instant snooze',
                    'Persistent local storage across sessions',
                  ],
                },
                {
                  icon: Plane,
                  accent: 'text-cyan-300',
                  title: 'Multi-Stop Jet Lag Planner',
                  points: [
                    'Origin, layover & destination leg timing',
                    'Exact local arrival timestamp calculations',
                    'Net timezone shift & flight duration math',
                    'Tailored circadian rhythm recovery guidance',
                  ],
                },
                {
                  icon: Mic,
                  accent: 'text-emerald-300',
                  title: 'Continuous Voice Narrator',
                  points: [
                    'Speaks concise briefings on country/panel clicks',
                    'Auto-silences during Live TV, Radio & Movies',
                    'Strictly coordinated with National Anthem audio',
                    'Zero unwanted background chatter',
                  ],
                },
              ].map((col) => {
                const Icon = col.icon;
                return (
                  <div
                    key={col.title}
                    className="flex flex-col justify-between rounded-2xl border border-white/10 bg-[#080f1f]/85 p-5 backdrop-blur-xl"
                  >
                    <div>
                      <Icon className={`h-6 w-6 ${col.accent}`} aria-hidden="true" />
                      <h3 className="mt-3 text-lg font-bold text-white">{col.title}</h3>
                      <ul className="mt-3 space-y-2 text-xs leading-relaxed text-slate-300">
                        {col.points.map((pt) => (
                          <li key={pt} className="flex items-start gap-2">
                            <Check
                              className={`mt-0.5 h-3.5 w-3.5 shrink-0 ${col.accent}`}
                              aria-hidden="true"
                            />
                            <span>{pt}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        );

      /* --------------------------------------------------------------------
       * SLIDE 09: FREEMIUM PLAN RULES & PRO TIER MATRIX
       * -------------------------------------------------------------------- */
      case 8:
        return (
          <div className="grid h-full grid-cols-1 items-center gap-7 lg:grid-cols-12">
            <div className="lg:col-span-5 space-y-5">
              <div>
                <p className="text-xs font-semibold text-amber-300">
                  09 · Freemium Subscription Engine
                </p>
                <h2 className="mt-2 text-3xl font-extrabold tracking-tight text-white sm:text-4xl [text-wrap:balance]">
                  Exact Free Plan Limits vs. Unlimited Pro Access
                </h2>
                <p className="mt-3 text-sm leading-relaxed text-slate-300 sm:text-base">
                  Every route and content category enforces consistent Firestore-synced plan
                  entitlements with subtle neon lock badges and instant 30-day Pro activation.
                </p>
              </div>

              <div className="inline-flex rounded-xl border border-white/15 bg-slate-950/80 p-1">
                <button
                  type="button"
                  onClick={() => setPlanPreviewMode('free')}
                  className={`rounded-lg px-4 py-2 text-xs font-bold transition-colors whitespace-nowrap ${
                    planPreviewMode === 'free'
                      ? 'bg-slate-800 text-white'
                      : 'text-slate-400 hover:text-white'
                  }`}
                >
                  Free Plan Rules
                </button>
                <button
                  type="button"
                  onClick={() => setPlanPreviewMode('pro')}
                  className={`inline-flex items-center gap-1.5 rounded-lg px-4 py-2 text-xs font-bold transition-colors whitespace-nowrap ${
                    planPreviewMode === 'pro'
                      ? 'bg-gradient-to-r from-amber-400 to-fuchsia-500 text-slate-950'
                      : 'text-slate-400 hover:text-white'
                  }`}
                >
                  <Crown className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Pro Plan (LKR 500)</span>
                </button>
              </div>
            </div>

            <div className="lg:col-span-7">
              <div className="rounded-2xl border border-amber-400/25 bg-[#120d17]/85 p-5 backdrop-blur-xl">
                <div className="flex items-center justify-between border-b border-white/10 pb-3">
                  <span className="text-sm font-bold text-white">
                    {planPreviewMode === 'free'
                      ? 'Free Tier Entitlement Matrix'
                      : 'Pro Tier Unlimited Access (30 Days)'}
                  </span>
                  <span
                    className={`text-xs font-semibold ${
                      planPreviewMode === 'pro' ? 'text-amber-300' : 'text-slate-400'
                    }`}
                  >
                    {planPreviewMode === 'pro' ? 'All Locks Removed' : 'Active Gatekeeper'}
                  </span>
                </div>

                <div className="mt-4 divide-y divide-white/[0.07]">
                  {[
                    {
                      area: 'World Clock & Countries',
                      free: 'First 100 countries free · 115 Pro-locked',
                      pro: 'All 215 countries & territories unlocked',
                    },
                    {
                      area: 'Country → Live TV',
                      free: 'News channels free · Other channels locked',
                      pro: 'Every channel in every country unlocked',
                    },
                    {
                      area: 'Country → Listen to Radio',
                      free: 'First 4 radio stations free · 5th+ locked',
                      pro: 'Unlimited global radio stations unlocked',
                    },
                    {
                      area: 'Entertainment & Movies Categories',
                      free: 'First 4 items per category free · 5th+ locked',
                      pro: 'All 20,000+ Live TV channels & full cinema',
                    },
                  ].map((row) => (
                    <div
                      key={row.area}
                      className="flex flex-col justify-between gap-1 py-3 sm:flex-row sm:items-center"
                    >
                      <span className="text-xs font-bold text-white">{row.area}</span>
                      <span
                        className={`inline-flex items-center gap-1.5 text-xs ${
                          planPreviewMode === 'pro' ? 'text-emerald-300' : 'text-amber-200'
                        }`}
                      >
                        {planPreviewMode === 'pro' ? (
                          <Check className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                        ) : (
                          <Lock className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                        )}
                        <span>{planPreviewMode === 'pro' ? row.pro : row.free}</span>
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        );

      /* --------------------------------------------------------------------
       * SLIDE 10: CHECKOUT ECOSYSTEM — PAYHERE, ROTATING CODE & NEON FIRE
       * -------------------------------------------------------------------- */
      case 9:
        return (
          <div className="space-y-6">
            <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
              <div className="max-w-3xl">
                <p className="text-xs font-semibold text-pink-300">
                  10 · Payments, Anti-Reuse Security &amp; Celebration
                </p>
                <h2 className="mt-2 text-3xl font-extrabold tracking-tight text-white sm:text-4xl [text-wrap:balance]">
                  PayHere Checkout, 30-Min Rotating Receipt Codes &amp; Neon Fire
                </h2>
              </div>
              {!isProUser && (
                <button
                  type="button"
                  onClick={onOpenUpgrade}
                  className="inline-flex h-10 shrink-0 items-center gap-2 rounded-xl border border-pink-400/40 bg-pink-500/15 px-4 text-xs font-bold text-pink-200 transition-colors hover:bg-pink-500/25 whitespace-nowrap"
                >
                  <Crown className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Open Live Checkout</span>
                </button>
              )}
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {[
                {
                  icon: CreditCard,
                  accent: 'text-cyan-300',
                  title: 'PayHere JS SDK',
                  desc: 'Sandbox configured (Merchant ID 1239621), LKR 500 base + pass-through fee, and instant onCompleted Firestore Pro upgrade.',
                },
                {
                  icon: Receipt,
                  accent: 'text-pink-300',
                  title: '30-Min Rotating Code',
                  desc: 'Per-user unique salted receipt code refreshes every 30 minutes and logs to Firestore to prevent duplicate receipt reuse.',
                },
                {
                  icon: KeyRound,
                  accent: 'text-amber-300',
                  title: 'WhatsApp & Redeem',
                  desc: 'Auto-detected country & local currency, autofilled user email + optional phone, auto-typed wa.me request, plus instant Redeem Codes.',
                },
                {
                  icon: Flame,
                  accent: 'text-orange-300',
                  title: 'Receipts & Neon Fire',
                  desc: 'Automated Pro activation email receipts paired with a full-screen Neon Fire Celebration animation upon upgrade.',
                },
              ].map((item) => {
                const Icon = item.icon;
                return (
                  <div
                    key={item.title}
                    className="rounded-2xl border border-white/10 bg-[#140915]/85 p-5 backdrop-blur-xl"
                  >
                    <Icon className={`h-5 w-5 ${item.accent}`} aria-hidden="true" />
                    <h3 className="mt-3 text-base font-bold text-white">{item.title}</h3>
                    <p className="mt-2 text-xs leading-relaxed text-slate-400">{item.desc}</p>
                  </div>
                );
              })}
            </div>
          </div>
        );

      /* --------------------------------------------------------------------
       * SLIDE 11: SECRET ADMIN COMMAND CENTER & FIRESTORE SECURITY
       * -------------------------------------------------------------------- */
      case 10:
        return (
          <div className="grid h-full grid-cols-1 items-center gap-7 lg:grid-cols-12">
            <div className="lg:col-span-6 space-y-5">
              <div>
                <p className="text-xs font-semibold text-red-300">
                  11 · Operations &amp; Access Control
                </p>
                <h2 className="mt-2 text-3xl font-extrabold tracking-tight text-white sm:text-4xl [text-wrap:balance]">
                  Invisible Admin Command Center &amp; Real-Time Firestore
                </h2>
                <p className="mt-3 text-sm leading-relaxed text-slate-300 sm:text-base">
                  Built for real production operations without exposing any admin affordances to
                  regular users.
                </p>
              </div>

              <div className="space-y-3">
                {[
                  {
                    icon: ShieldCheck,
                    title: 'Stealth 10-Tap Activation + PIN Gate',
                    desc: '10 consecutive taps within 5 seconds on the top-left Globe icon opens a dark neon PIN modal (no cursor hint, no tooltip).',
                  },
                  {
                    icon: Users,
                    title: 'Live Firestore User & Subscription Control',
                    desc: 'Monitor every authenticated user in real time, grant or revoke 30-day Pro access instantly, and enforce account bans.',
                  },
                  {
                    icon: KeyRound,
                    title: 'Redeem Code Minting & Receipt Audit',
                    desc: 'Generate single-use or campaign Pro redeem codes, inspect submitted rotating WhatsApp receipt codes, and deploy strict Firestore security rules.',
                  },
                ].map((item) => {
                  const Icon = item.icon;
                  return (
                    <div
                      key={item.title}
                      className="flex items-start gap-3 rounded-xl border border-red-400/20 bg-[#15080f]/80 p-4"
                    >
                      <Icon className="mt-0.5 h-4.5 w-4.5 shrink-0 text-red-300" aria-hidden="true" />
                      <div>
                        <h3 className="text-sm font-bold text-white">{item.title}</h3>
                        <p className="mt-1 text-xs leading-relaxed text-slate-400">{item.desc}</p>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            <div className="lg:col-span-6">
              <div className="rounded-2xl border border-red-400/25 bg-[#12070e]/85 p-5 backdrop-blur-xl">
                <div className="flex items-center justify-between border-b border-white/10 pb-3">
                  <span className="text-xs font-semibold text-red-300">
                    Security &amp; Sync Verification Layers
                  </span>
                  <ShieldCheck className="h-4 w-4 text-red-400" aria-hidden="true" />
                </div>

                <div className="mt-4 grid grid-cols-2 gap-3">
                  {[
                    { k: 'Authentication', v: 'Firebase Auth' },
                    { k: 'Cloud Sync', v: 'Firestore Real-Time' },
                    { k: 'Admin Entry', v: '10 Taps · 5s · PIN' },
                    { k: 'Receipt Guard', v: '30-Min Salted Hash' },
                    { k: 'Watchlist Sync', v: 'Per-UID Cloud Doc' },
                    { k: 'Security Rules', v: 'Deployed & Audited' },
                  ].map((cell) => (
                    <div
                      key={cell.k}
                      className="rounded-xl border border-white/[0.08] bg-white/[0.03] p-3.5"
                    >
                      <div className="text-[11px] text-slate-400">{cell.k}</div>
                      <div className="mt-1 text-sm font-bold text-white">{cell.v}</div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        );

      /* --------------------------------------------------------------------
       * SLIDE 12: ARCHITECTURE SUMMARY & INTERACTIVE LIVE LAUNCH HUB
       * -------------------------------------------------------------------- */
      case 11:
      default:
        return (
          <div className="space-y-6">
            <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
              <div className="max-w-2xl">
                <p className="text-xs font-semibold text-cyan-300">
                  12 · Live Interactive Launchpad
                </p>
                <h2 className="mt-2 text-3xl font-extrabold tracking-tight text-white sm:text-4xl [text-wrap:balance]">
                  Jump Straight Into Any Live Module
                </h2>
                <p className="mt-2 text-sm text-slate-300">
                  Powered by React 19, TypeScript, Tailwind CSS v4, Three.js, HLS.js, Motion,
                  Firebase Auth &amp; Firestore, TMDB, Internet Archive, PayHere &amp; Open-Meteo.
                </p>
              </div>
              <button
                type="button"
                onClick={onExit}
                className="inline-flex h-11 shrink-0 items-center gap-2 rounded-xl bg-gradient-to-r from-cyan-400 to-sky-500 px-5 text-sm font-bold text-slate-950 shadow-[0_0_24px_-4px_rgba(34,211,238,0.7)] transition-transform hover:scale-[1.02] whitespace-nowrap"
              >
                <Globe2 className="h-4 w-4" aria-hidden="true" />
                <span>Return to Neon World Clock</span>
              </button>
            </div>

            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
              {[
                { label: '3D World Clock', sub: '215 Regions', icon: Globe2, route: { page: 'home' } as AppRoute },
                { label: 'Entertainment Live', sub: '20,000+ TV', icon: Clapperboard, route: { page: 'entertainment-live' } as AppRoute },
                { label: 'Movies Cinema', sub: 'Ad-Free + TMDB', icon: Film, route: { page: 'movies' } as AppRoute },
                { label: 'Live Satellites', sub: 'ISS & Orbits', icon: Orbit, route: { page: 'satellites' } as AppRoute },
                { label: 'Subsea Cables', sub: 'Global Fiber', icon: Cable, route: { page: 'cables' } as AppRoute },
                { label: 'Live Radio', sub: 'Global Stations', icon: Radio, route: { page: 'live-radio' } as AppRoute },
                { label: 'National Football', sub: 'Squads & Players', icon: Trophy, route: { page: 'football' } as AppRoute },
                { label: 'Crypto Live', sub: 'Real-Time Coins', icon: Coins, route: { page: 'crypto' } as AppRoute },
                { label: 'World Alarms', sub: 'Web Audio Synth', icon: Bell, route: { page: 'alarms' } as AppRoute },
                { label: 'Jet Lag & Tools', sub: 'Compare & Plan', icon: Plane, route: { page: 'tools', tab: 'jetlag' } as AppRoute },
              ].map((tile) => {
                const Icon = tile.icon;
                return (
                  <button
                    key={tile.label}
                    type="button"
                    onClick={() => onNavigateRoute(tile.route)}
                    className="group flex flex-col items-start rounded-xl border border-white/10 bg-[#080f20]/85 p-4 text-left transition-all duration-150 hover:-translate-y-0.5 hover:border-cyan-400/50 hover:bg-cyan-500/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400"
                  >
                    <Icon
                      className="h-5 w-5 text-cyan-300 transition-transform duration-150 group-hover:scale-110"
                      aria-hidden="true"
                    />
                    <span className="mt-3 text-sm font-bold text-white">{tile.label}</span>
                    <span className="mt-0.5 text-xs text-slate-400">{tile.sub}</span>
                  </button>
                );
              })}
            </div>
          </div>
        );
    }
  };

  const progressPercent = ((slideIndex + 1) / totalSlides) * 100;

  return (
    <div
      ref={deckContainerRef}
      onTouchStart={handleTouchStart}
      onTouchEnd={handleTouchEnd}
      className="relative flex min-h-[100dvh] w-full flex-col overflow-hidden bg-[#050711] text-slate-100 select-none"
    >
      {/* Dynamic 60fps HTML5 Canvas Cyberpunk Perspective Grid & Particles */}
      <CyberpunkCanvasBackdrop palette={activeMeta.palette} />

      {/* Subtle CRT Scanline Overlay */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-[1] opacity-[0.06]"
        style={{
          backgroundImage:
            'repeating-linear-gradient(0deg, rgba(255,255,255,0.22) 0px, rgba(255,255,255,0.22) 1px, transparent 1px, transparent 3px)',
        }}
      />

      {/* Top Laser Progress Bar */}
      <div className="fixed top-0 right-0 left-0 z-30 h-[2px] bg-white/[0.06]" aria-hidden="true">
        <div
          className="h-full bg-gradient-to-r from-cyan-400 via-fuchsia-400 to-amber-300 shadow-[0_0_12px_rgba(34,211,238,0.85)] transition-all duration-300"
          style={{ width: `${progressPercent}%` }}
        />
      </div>

      {/* Sleek Presentation Top Control HUD */}
      <header className="relative z-20 flex shrink-0 items-center justify-between gap-4 border-b border-white/[0.08] bg-[#050711]/75 px-4 py-3 backdrop-blur-xl sm:px-6">
        <div className="flex min-w-0 items-center gap-3">
          <button
            type="button"
            onClick={onExit}
            className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-white/12 bg-white/[0.04] px-3 text-xs font-semibold text-slate-200 transition-colors hover:border-cyan-400/50 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400 whitespace-nowrap shrink-0"
          >
            <ArrowLeft className="h-3.5 w-3.5 text-cyan-300" aria-hidden="true" />
            <span>Back to App</span>
          </button>

          <div className="hidden min-w-0 items-center gap-2 text-xs text-slate-400 md:flex">
            <span className="font-bold text-white whitespace-nowrap">Neon World Clock Deck</span>
            <span aria-hidden="true">·</span>
            <span className={`truncate font-medium ${activeMeta.accentClass}`}>
              {activeMeta.chapter}
            </span>
          </div>
        </div>

        {/* Transition Style Segmented Switch (Desktop) */}
        <div className="hidden items-center gap-1 rounded-lg border border-white/10 bg-white/[0.03] p-1 lg:flex">
          {TRANSITION_LABELS.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setTransitionStyle(item.id)}
              className={`rounded-md px-2.5 py-1 text-[11px] font-semibold transition-colors whitespace-nowrap ${
                transitionStyle === item.id
                  ? 'bg-cyan-400/20 text-cyan-200'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>

        {/* Right Utility Controls */}
        <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
          <button
            type="button"
            onClick={() => setAutoplay((v) => !v)}
            aria-label={autoplay ? 'Pause autoplay' : 'Start autoplay'}
            title="Autoplay (P)"
            className={`inline-flex h-9 items-center gap-1.5 rounded-lg border px-2.5 text-xs font-semibold transition-colors whitespace-nowrap ${
              autoplay
                ? 'border-cyan-400/60 bg-cyan-500/20 text-cyan-200'
                : 'border-white/12 bg-white/[0.04] text-slate-300 hover:text-white'
            }`}
          >
            {autoplay ? (
              <Pause className="h-3.5 w-3.5" aria-hidden="true" />
            ) : (
              <Play className="h-3.5 w-3.5" aria-hidden="true" />
            )}
            <span className="hidden sm:inline">{autoplay ? 'Playing' : 'Auto'}</span>
          </button>

          <button
            type="button"
            onClick={() => setOverviewOpen((v) => !v)}
            aria-label="Toggle slide overview grid"
            title="Slide Overview (O)"
            className={`inline-flex h-9 items-center gap-1.5 rounded-lg border px-2.5 text-xs font-semibold transition-colors whitespace-nowrap ${
              overviewOpen
                ? 'border-fuchsia-400/60 bg-fuchsia-500/20 text-fuchsia-200'
                : 'border-white/12 bg-white/[0.04] text-slate-300 hover:text-white'
            }`}
          >
            <Grid2x2 className="h-3.5 w-3.5" aria-hidden="true" />
            <span className="hidden sm:inline">Overview</span>
          </button>

          <button
            type="button"
            onClick={() => setNotesOpen((v) => !v)}
            aria-label="Toggle speaker notes"
            title="Speaker Notes (S)"
            className={`inline-flex h-9 items-center gap-1.5 rounded-lg border px-2.5 text-xs font-semibold transition-colors whitespace-nowrap ${
              notesOpen
                ? 'border-amber-400/60 bg-amber-500/20 text-amber-200'
                : 'border-white/12 bg-white/[0.04] text-slate-300 hover:text-white'
            }`}
          >
            <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
            <span className="hidden md:inline">Notes</span>
          </button>

          <button
            type="button"
            onClick={toggleFullscreen}
            aria-label={isFullscreen ? 'Exit fullscreen' : 'Enter fullscreen'}
            title="Fullscreen (F)"
            className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-white/12 bg-white/[0.04] text-slate-300 transition-colors hover:border-cyan-400/50 hover:text-white"
          >
            {isFullscreen ? (
              <Minimize2 className="h-4 w-4" aria-hidden="true" />
            ) : (
              <Maximize2 className="h-4 w-4" aria-hidden="true" />
            )}
          </button>
        </div>
      </header>

      {/* Main 3D Perspective Slide Stage */}
      <main
        className="relative z-10 flex flex-1 items-center justify-center px-4 py-6 sm:px-8 lg:px-12"
        style={{ perspective: '1400px' }}
      >
        <div className="w-full max-w-[1220px]">
          <AnimatePresence mode="wait" custom={direction}>
            <motion.section
              key={activeMeta.id}
              custom={direction}
              variants={slideVariants}
              initial="enter"
              animate="center"
              exit="exit"
              transition={{
                duration: 0.42,
                ease: [0.16, 1, 0.3, 1],
              }}
              aria-label={`Slide ${slideIndex + 1} of ${totalSlides}: ${activeMeta.title}`}
              className={`relative overflow-hidden rounded-3xl border ${activeMeta.borderGlow} bg-[#060a16]/72 p-6 shadow-[0_24px_80px_-24px_rgba(0,0,0,0.85)] backdrop-blur-xl sm:p-9 lg:p-11`}
            >
              {/* Crisp Corner Cyber Brackets */}
              <span
                aria-hidden="true"
                className="pointer-events-none absolute top-3 left-3 h-4 w-4 border-t-2 border-l-2 border-cyan-400/50"
              />
              <span
                aria-hidden="true"
                className="pointer-events-none absolute top-3 right-3 h-4 w-4 border-t-2 border-r-2 border-fuchsia-400/50"
              />
              <span
                aria-hidden="true"
                className="pointer-events-none absolute bottom-3 left-3 h-4 w-4 border-b-2 border-l-2 border-fuchsia-400/40"
              />
              <span
                aria-hidden="true"
                className="pointer-events-none absolute right-3 bottom-3 h-4 w-4 border-r-2 border-b-2 border-cyan-400/50"
              />

              {renderSlideBody()}
            </motion.section>
          </AnimatePresence>

          {/* Optional Speaker Notes Panel */}
          <AnimatePresence>
            {notesOpen && (
              <motion.div
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: 12 }}
                transition={{ duration: 0.2 }}
                className="mt-4 flex items-start justify-between gap-4 rounded-2xl border border-amber-400/30 bg-[#0b0e1c]/90 px-5 py-3.5 backdrop-blur-xl"
              >
                <div className="min-w-0">
                  <div className="text-[11px] font-bold text-amber-300">
                    Speaker Notes · Slide {String(slideIndex + 1).padStart(2, '0')}
                  </div>
                  <p className="mt-1 text-xs leading-relaxed text-slate-200 sm:text-sm">
                    {activeMeta.speakerNotes}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setNotesOpen(false)}
                  aria-label="Close speaker notes"
                  className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg text-slate-400 hover:bg-white/10 hover:text-white"
                >
                  <X className="h-4 w-4" aria-hidden="true" />
                </button>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </main>

      {/* Bottom Navigation Deck Dock */}
      <footer className="relative z-20 flex shrink-0 items-center justify-between gap-3 border-t border-white/[0.08] bg-[#050711]/80 px-4 py-3 backdrop-blur-xl sm:px-6">
        <div className="flex items-center gap-3">
          <span className="tabular-clock text-xs font-bold text-white">
            {String(slideIndex + 1).padStart(2, '0')}{' '}
            <span className="text-slate-500">/ {String(totalSlides).padStart(2, '0')}</span>
          </span>
          <span className="hidden text-xs text-slate-400 md:inline">
            Arrow keys / Space to navigate · O Overview · S Notes · F Fullscreen
          </span>
        </div>

        {/* Interactive Slide Scrubber Dots */}
        <div className="hidden items-center gap-1.5 sm:flex" role="tablist" aria-label="Slide selector">
          {SLIDE_METAS.map((meta, idx) => (
            <button
              key={meta.id}
              type="button"
              role="tab"
              aria-selected={idx === slideIndex}
              aria-label={`Jump to slide ${idx + 1}: ${meta.title}`}
              onClick={() => goToSlide(idx)}
              className={`h-2 rounded-full transition-all duration-200 ${
                idx === slideIndex
                  ? 'w-7 bg-gradient-to-r from-cyan-400 to-fuchsia-400 shadow-[0_0_10px_rgba(34,211,238,0.85)]'
                  : 'w-2 bg-white/20 hover:bg-white/45'
              }`}
            />
          ))}
        </div>

        {/* Prev / Next Controls */}
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={prevSlide}
            aria-label="Previous slide"
            className="inline-flex h-9 items-center gap-1 rounded-lg border border-white/12 bg-white/[0.05] px-3 text-xs font-semibold text-slate-200 transition-colors hover:border-cyan-400/50 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400 whitespace-nowrap"
          >
            <ChevronLeft className="h-4 w-4" aria-hidden="true" />
            <span>Prev</span>
          </button>
          <button
            type="button"
            onClick={nextSlide}
            aria-label="Next slide"
            className="inline-flex h-9 items-center gap-1 rounded-lg bg-cyan-400 px-3.5 text-xs font-bold text-slate-950 shadow-[0_0_18px_-3px_rgba(34,211,238,0.75)] transition-colors hover:bg-cyan-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-300 whitespace-nowrap"
          >
            <span>Next</span>
            <ChevronRight className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
      </footer>

      {/* Reveal.js-Style Interactive Slide Overview Grid Modal */}
      <AnimatePresence>
        {overviewOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.18 }}
            role="dialog"
            aria-modal="true"
            aria-label="Presentation slide overview"
            className="fixed inset-0 z-50 flex flex-col bg-[#04060f]/94 backdrop-blur-2xl"
          >
            <div className="flex items-center justify-between border-b border-white/10 px-6 py-4">
              <div>
                <h2 className="text-base font-bold text-white">Slide Overview Grid</h2>
                <p className="text-xs text-slate-400">
                  Select any of the 12 slides to jump immediately
                </p>
              </div>
              <button
                type="button"
                onClick={() => setOverviewOpen(false)}
                aria-label="Close overview"
                className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-white/15 bg-white/[0.05] px-3 text-xs font-semibold text-slate-200 hover:bg-white/10 hover:text-white"
              >
                <X className="h-4 w-4" aria-hidden="true" />
                <span>Close</span>
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-6">
              <div className="mx-auto grid max-w-6xl grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                {SLIDE_METAS.map((meta, idx) => {
                  const active = idx === slideIndex;
                  return (
                    <button
                      key={meta.id}
                      type="button"
                      onClick={() => {
                        goToSlide(idx);
                        setOverviewOpen(false);
                      }}
                      className={`group flex flex-col justify-between rounded-2xl border p-4 text-left transition-all duration-150 ${
                        active
                          ? 'border-cyan-400 bg-cyan-500/15 shadow-[0_0_24px_-6px_rgba(34,211,238,0.65)]'
                          : 'border-white/10 bg-[#080d1d]/85 hover:border-cyan-400/45 hover:bg-white/[0.06]'
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <span className={`text-[11px] font-semibold ${meta.accentClass}`}>
                          {meta.chapter}
                        </span>
                        <span className="tabular-clock text-xs font-bold text-slate-400">
                          {String(idx + 1).padStart(2, '0')}
                        </span>
                      </div>
                      <h3 className="mt-3 text-sm font-bold text-white">{meta.title}</h3>
                      <p className="mt-1 text-xs text-slate-400">{meta.accentLabel}</p>
                    </button>
                  );
                })}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
