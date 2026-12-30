import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ChevronLeft, ChevronRight, Crown, Sparkles, X } from 'lucide-react';

/**
 * Automatically loads all favorite solo photos of Radha ji dropped into:
 *   src/assets/sweety/her-picks/
 *
 * Tip: Drop .jpg, .jpeg, .png, or .webp files in alphabetical order
 * (e.g. `01-radha-ji-smile.jpg`, `02-golden-hour.png`).
 */
const herPickModules = import.meta.glob(
  '../../assets/sweety/her-picks/*.{jpg,jpeg,png,webp,JPG,JPEG,PNG,WEBP}',
  { eager: true, import: 'default' }
);

const PLACEHOLDER_PICKS = [
  {
    id: 'pick-placeholder-1',
    isPlaceholder: true,
    caption: 'Woh ek nazar jo seedha dil mein utar jaati hai',
    tag: 'Favorite I',
    hint: 'Drop photo in src/assets/sweety/her-picks/',
  },
  {
    id: 'pick-placeholder-2',
    isPlaceholder: true,
    caption: 'Bina koshish kiye bhi sabse khoobsurat',
    tag: 'Favorite II',
    hint: 'Supports .jpg, .jpeg, .png, .webp',
  },
  {
    id: 'pick-placeholder-3',
    isPlaceholder: true,
    caption: 'Har thake hue din ka sabse pyara sukoon',
    tag: 'Favorite III',
    hint: 'Auto-loads alphabetically',
  },
  {
    id: 'pick-placeholder-4',
    isPlaceholder: true,
    caption: 'Meri sabse pyari Sweetu, meri Radha ji',
    tag: 'Favorite IV',
    hint: 'Swipe on mobile · Click to zoom',
  },
  {
    id: 'pick-placeholder-5',
    isPlaceholder: true,
    caption: 'Aisi sadgi jo dil ko hamesha ke liye thaam le',
    tag: 'Favorite V',
    hint: 'Add as many picks as you like',
  },
  {
    id: 'pick-placeholder-6',
    isPlaceholder: true,
    caption: 'Bas yun hi hamesha muskurati rehna',
    tag: 'Favorite VI',
    hint: 'Magazine-style solo spotlight',
  },
];

const PRAISE_CAPTIONS = [
  'Woh ek nazar jo seedha dil mein utar jaati hai',
  'Bina koshish kiye bhi sabse khoobsurat, Radha ji',
  'Har thake hue din ka sabse pyara sukoon',
  'Meri sabse pyari Sweetu, meri Radha ji',
  'Aisi sadgi jo dil ko hamesha ke liye thaam le',
  'Bas yun hi hamesha muskurati rehna',
];

function formatTitle(path, index) {
  const filename = path.split('/').pop() || '';
  const cleaned = filename
    .replace(/\.[^.]+$/, '')
    .replace(/^\d+[-_\s]*/, '')
    .replace(/[-_]+/g, ' ')
    .trim();
  if (!cleaned) return PRAISE_CAPTIONS[index % PRAISE_CAPTIONS.length];
  return cleaned.charAt(0).toUpperCase() + cleaned.slice(1);
}

export default function BestPicksGallery() {
  const [activeIndex, setActiveIndex] = useState(null);
  const touchStartXRef = useRef(null);

  const picks = useMemo(() => {
    const entries = Object.entries(herPickModules).sort(([a], [b]) =>
      a.localeCompare(b, undefined, { numeric: true, sensitivity: 'base' })
    );
    if (entries.length === 0) return PLACEHOLDER_PICKS;

    return entries.map(([path, src], index) => ({
      id: `pick-${index}`,
      isPlaceholder: false,
      src,
      tag: `Pick ${index + 1}`,
      caption: formatTitle(path, index),
    }));
  }, []);

  const hasRealPhotos = !picks[0]?.isPlaceholder;

  const closeLightbox = useCallback(() => setActiveIndex(null), []);
  const goPrev = useCallback(() => {
    setActiveIndex((prev) => (prev === null ? null : (prev - 1 + picks.length) % picks.length));
  }, [picks.length]);
  const goNext = useCallback(() => {
    setActiveIndex((prev) => (prev === null ? null : (prev + 1) % picks.length));
  }, [picks.length]);

  useEffect(() => {
    if (activeIndex === null) return;
    const onKeyDown = (e) => {
      if (e.key === 'Escape') closeLightbox();
      if (e.key === 'ArrowLeft') goPrev();
      if (e.key === 'ArrowRight') goNext();
    };
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [activeIndex, closeLightbox, goPrev, goNext]);

  const handleTouchStart = (e) => {
    touchStartXRef.current = e.touches[0]?.clientX ?? null;
  };
  const handleTouchEnd = (e) => {
    if (touchStartXRef.current === null) return;
    const endX = e.changedTouches[0]?.clientX ?? touchStartXRef.current;
    const delta = endX - touchStartXRef.current;
    touchStartXRef.current = null;
    if (Math.abs(delta) < 42) return;
    if (delta > 0) goPrev();
    else goNext();
  };

  const activePick = activeIndex !== null ? picks[activeIndex] : null;

  return (
    <section
      id="best-picks"
      aria-label="My Best Picks of Radha ji"
      className="relative z-10 max-w-6xl mx-auto px-4 sm:px-8 py-16 sm:py-28"
    >
      {/* Magazine-style Header with floating crown accent */}
      <motion.div
        initial={{ opacity: 0, y: 24 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.3 }}
        transition={{ duration: 0.85, ease: 'easeOut' }}
        className="text-center mb-12 sm:mb-16"
      >
        <motion.div
          animate={{ y: [0, -5, 0] }}
          transition={{ duration: 3.6, repeat: Infinity, ease: 'easeInOut' }}
          className="inline-flex items-center justify-center w-11 h-11 rounded-full border border-roseGold-200/50 bg-[#3a0a1b]/65 backdrop-blur-md shadow-[0_0_24px_rgba(248,220,214,0.3)] mb-4"
        >
          <Crown className="w-5 h-5 text-roseGold-200" />
        </motion.div>

        <p className="text-xs sm:text-sm uppercase tracking-[0.3em] text-roseGold-300/90 mb-2">
          Solo Spotlight · Sweetu
        </p>
        <h2 className="font-script text-5xl sm:text-6xl text-rose-gold-gradient leading-tight px-2">
          My Best Picks of Radha ji
        </h2>
        <p className="mt-4 max-w-xl mx-auto font-heading italic text-base sm:text-lg text-roseGold-100/85 leading-relaxed">
          Kuch tasveerein jo bas dekhte hi dil ko sukoon de jaatin hain…
        </p>

        {!hasRealPhotos && (
          <p className="mt-5 inline-flex flex-wrap items-center justify-center gap-2 px-4 py-2 rounded-full text-xs text-roseGold-200/90 bg-velvet-800/65 border border-roseGold-300/25 backdrop-blur-sm">
            <Sparkles className="w-3.5 h-3.5 text-roseGold-300 shrink-0" />
            <span>
              Drop favorite solo photos into{' '}
              <code className="text-roseGold-100">src/assets/sweety/her-picks/</code>
            </span>
          </p>
        )}

        <p className="mt-4 sm:hidden text-[11px] uppercase tracking-[0.24em] text-roseGold-300/75">
          Swipe right to see more →
        </p>
      </motion.div>

      {/* Mobile: smooth horizontal snap carousel · Desktop: magazine grid */}
      <div className="flex overflow-x-auto snap-x snap-mandatory gap-5 pb-4 -mx-4 px-4 sm:mx-0 sm:px-0 sm:pb-0 sm:grid sm:grid-cols-2 lg:grid-cols-3 sm:gap-8 sm:overflow-visible [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
        {picks.map((pick, index) => (
          <motion.button
            key={pick.id}
            type="button"
            onClick={() => setActiveIndex(index)}
            initial={{ opacity: 0, y: 26 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.15 }}
            transition={{ duration: 0.75, delay: (index % 3) * 0.08, ease: [0.22, 1, 0.36, 1] }}
            whileHover={{ y: -6 }}
            whileTap={{ scale: 0.985 }}
            className={`group relative shrink-0 w-[82vw] max-w-[320px] sm:w-auto sm:max-w-none snap-center rounded-[26px] p-2.5 border border-roseGold-200/35 bg-[#2d0715]/55 backdrop-blur-md text-left shadow-[0_20px_55px_rgba(0,0,0,0.5),0_0_24px_rgba(224,150,134,0.14)] hover:border-roseGold-200/65 hover:shadow-[0_26px_65px_rgba(0,0,0,0.6),0_0_38px_rgba(248,220,214,0.3)] transition-all duration-500 focus:outline-none focus-visible:ring-2 focus-visible:ring-roseGold-200 ${
              index % 3 === 1 ? 'sm:translate-y-4' : ''
            }`}
            aria-label={`View best pick: ${pick.caption}`}
          >
            {/* Delicate sparkle badge */}
            <span className="absolute top-5 right-5 z-20 inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[10px] uppercase tracking-[0.2em] bg-[#1a040c]/65 text-roseGold-100 border border-roseGold-200/35 backdrop-blur-md">
              <Sparkles className="w-3 h-3 text-roseGold-200" />
              {pick.tag}
            </span>

            <div className="relative aspect-[3/4] w-full overflow-hidden rounded-[20px] bg-velvet-900">
              {pick.isPlaceholder ? (
                <div className="w-full h-full flex flex-col items-center justify-center p-6 text-center bg-gradient-to-br from-[#420c21] via-[#5e1430] to-[#240410]">
                  <Crown className="w-9 h-9 text-roseGold-200/80 mb-3 group-hover:scale-110 transition-transform duration-500" />
                  <p className="font-script text-3xl text-roseGold-100 mb-2">Radha ji</p>
                  <p className="text-xs text-roseGold-200/75 leading-relaxed max-w-[180px]">
                    {pick.hint}
                  </p>
                </div>
              ) : (
                <img
                  src={pick.src}
                  alt={pick.caption}
                  loading="lazy"
                  className="w-full h-full object-cover transition-transform duration-700 ease-out group-hover:scale-105"
                />
              )}

              {/* Soft bottom magazine gradient overlay */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-x-0 bottom-0 h-2/5 bg-gradient-to-t from-[#19030b]/90 via-[#19030b]/40 to-transparent"
              />

              {/* Subtle rose-gold hover shimmer */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 bg-gradient-to-tr from-transparent via-roseGold-100/15 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500"
              />

              <p className="absolute inset-x-4 bottom-4 z-10 font-heading italic text-sm sm:text-[15px] text-roseGold-50 leading-snug drop-shadow">
                &ldquo;{pick.caption}&rdquo;
              </p>
            </div>
          </motion.button>
        ))}
      </div>

      {/* Full-screen Lightbox Viewer */}
      <AnimatePresence>
        {activePick && (
          <motion.div
            key="her-picks-lightbox"
            role="dialog"
            aria-modal="true"
            aria-label={activePick.caption}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.3 }}
            onClick={closeLightbox}
            onTouchStart={handleTouchStart}
            onTouchEnd={handleTouchEnd}
            className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-8 bg-[#16030a]/85 backdrop-blur-xl"
          >
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                closeLightbox();
              }}
              aria-label="Close photo viewer"
              className="absolute top-4 right-4 sm:top-6 sm:right-6 z-20 min-w-[44px] min-h-[44px] flex items-center justify-center rounded-full bg-white/10 hover:bg-white/20 text-roseGold-100 border border-roseGold-200/35 backdrop-blur-md transition"
            >
              <X className="w-5 h-5" />
            </button>

            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                goPrev();
              }}
              aria-label="Previous pick"
              className="hidden sm:flex absolute left-6 z-20 min-w-[48px] min-h-[48px] items-center justify-center rounded-full bg-white/10 hover:bg-white/20 text-roseGold-100 border border-roseGold-200/35 backdrop-blur-md transition"
            >
              <ChevronLeft className="w-6 h-6" />
            </button>

            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                goNext();
              }}
              aria-label="Next pick"
              className="hidden sm:flex absolute right-6 z-20 min-w-[48px] min-h-[48px] items-center justify-center rounded-full bg-white/10 hover:bg-white/20 text-roseGold-100 border border-roseGold-200/35 backdrop-blur-md transition"
            >
              <ChevronRight className="w-6 h-6" />
            </button>

            <motion.div
              key={activePick.id}
              initial={{ opacity: 0, scale: 0.92, y: 14 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.94 }}
              transition={{ duration: 0.38, ease: [0.22, 1, 0.36, 1] }}
              onClick={(e) => e.stopPropagation()}
              className="relative z-10 w-full max-w-lg rounded-[28px] p-3 bg-[#2a0714]/90 border border-roseGold-200/45 shadow-[0_30px_90px_rgba(0,0,0,0.7),0_0_50px_rgba(224,150,134,0.28)]"
            >
              <div className="relative aspect-[3/4] max-h-[68vh] w-full overflow-hidden rounded-[22px] bg-velvet-900 mx-auto">
                {activePick.isPlaceholder ? (
                  <div className="w-full h-full flex flex-col items-center justify-center p-8 text-center bg-gradient-to-br from-[#420c21] via-[#5e1430] to-[#240410]">
                    <Crown className="w-12 h-12 text-roseGold-200/85 mb-4" />
                    <p className="font-script text-5xl text-roseGold-100 mb-3">Radha ji</p>
                    <p className="text-sm text-roseGold-200/80 max-w-xs">{activePick.hint}</p>
                  </div>
                ) : (
                  <img
                    src={activePick.src}
                    alt={activePick.caption}
                    className="w-full h-full object-contain bg-[#18030a] animate-ken-burns"
                  />
                )}
              </div>

              <div className="pt-4 pb-2 px-3 text-center">
                <p className="font-heading italic text-base sm:text-lg text-roseGold-100 leading-relaxed">
                  &ldquo;{activePick.caption}&rdquo;
                </p>
                <p className="mt-1.5 text-[11px] uppercase tracking-[0.24em] text-roseGold-300/80">
                  {activePick.tag} · {activeIndex + 1} / {picks.length}
                </p>

                <div className="flex sm:hidden items-center justify-center gap-5 mt-3">
                  <button
                    type="button"
                    onClick={goPrev}
                    aria-label="Previous pick"
                    className="min-w-[44px] min-h-[44px] flex items-center justify-center rounded-full bg-white/10 text-roseGold-100 active:scale-95 transition"
                  >
                    <ChevronLeft className="w-5 h-5" />
                  </button>
                  <span className="text-xs text-roseGold-200/70">Swipe or tap</span>
                  <button
                    type="button"
                    onClick={goNext}
                    aria-label="Next pick"
                    className="min-w-[44px] min-h-[44px] flex items-center justify-center rounded-full bg-white/10 text-roseGold-100 active:scale-95 transition"
                  >
                    <ChevronRight className="w-5 h-5" />
                  </button>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}
