import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ChevronLeft, ChevronRight, Heart, Sparkles, X } from 'lucide-react';

/**
 * Automatically loads any .jpg/.jpeg/.png/.webp images dropped into:
 *   src/assets/sweety/photos/
 *
 * Tip: Name your files cleanly (e.g. `01-first-smile.jpg`, `02-rainy-walk.png`)
 * and they will automatically appear in order with friendly captions!
 */
const photoModules = import.meta.glob(
  '../../assets/sweety/photos/*.{jpg,jpeg,png,webp,JPG,JPEG,PNG,WEBP}',
  { eager: true, import: 'default' }
);

const PLACEHOLDER_CARDS = [
  {
    id: 'placeholder-1',
    isPlaceholder: true,
    caption: 'Where our forever quietly began',
    hint: 'Drop your photo into src/assets/sweety/photos/',
    dateLabel: '2021',
    tilt: -3.2,
  },
  {
    id: 'placeholder-2',
    isPlaceholder: true,
    caption: 'Every laugh that made time slow down',
    hint: 'Supports .jpg, .jpeg, .png, .webp',
    dateLabel: '2022–2023',
    tilt: 2.6,
  },
  {
    id: 'placeholder-3',
    isPlaceholder: true,
    caption: 'Soft moments, warm hands, home in you',
    hint: 'Auto-loads alphabetically by filename',
    dateLabel: '2024',
    tilt: -2.1,
  },
  {
    id: 'placeholder-4',
    isPlaceholder: true,
    caption: 'Still my favorite person to look at',
    hint: 'Add as many memories as you want',
    dateLabel: '2025–2026',
    tilt: 3.1,
  },
  {
    id: 'placeholder-5',
    isPlaceholder: true,
    caption: 'And every sunrise waiting in 2027',
    hint: 'Click any Polaroid to open the lightbox',
    dateLabel: '2027',
    tilt: -1.8,
  },
  {
    id: 'placeholder-6',
    isPlaceholder: true,
    caption: 'Always you, in every lifetime',
    hint: 'Replace with our favorite keepsake',
    dateLabel: 'Forever',
    tilt: 2.2,
  },
];

const MEMORY_CAPTIONS = [
  'Hamari sabse pehli photo saath mein ✨❤️',
  'Class 12 farewell wala din — yaadgaar pal 🎓💫',
  'Holi ke rang aur hamari hasi 🎨💖',
  'Pune jaane se pehle wali pizza party 🍕✨',
  '2026 ka sabse best din — Part 1 🌟❤️',
  '2026 ka sabse best din — Part 2 😊💕',
  '2026 ka sabse best din — Part 3 🥰✨',
];

const ROMANTIC_TILTS = [-3.2, 2.5, -2.1, 3.0, -1.8, 2.3, -2.7, 1.9];

function formatCaptionFromFilename(path) {
  const filename = path.split('/').pop() || 'Sweet Memory';
  const base = filename
    .replace(/\.[^.]+$/, '')
    .replace(/^\d+[-_\s]*/, '')
    .replace(/[-_]+/g, ' ')
    .trim();
  if (!base) return 'A cherished moment together';
  return base.charAt(0).toUpperCase() + base.slice(1);
}

function HoverShimmerBurst({ active }) {
  const sparks = [
    { x: -34, y: -38, delay: 0 },
    { x: 32, y: -40, delay: 0.04 },
    { x: -46, y: 8, delay: 0.06 },
    { x: 46, y: 4, delay: 0.02 },
    { x: -16, y: 42, delay: 0.08 },
    { x: 20, y: 38, delay: 0.05 },
  ];

  return (
    <AnimatePresence>
      {active && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 flex items-center justify-center z-20"
        >
          {sparks.map((s, idx) => (
            <motion.span
              key={idx}
              className="absolute text-roseGold-200"
              initial={{ opacity: 0, scale: 0.3, x: 0, y: 0 }}
              animate={{
                opacity: [0, 1, 0],
                scale: [0.4, 1.05, 0.5],
                x: s.x,
                y: s.y,
              }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.75, delay: s.delay, ease: 'easeOut' }}
            >
              {idx % 2 === 0 ? (
                <Heart className="w-3.5 h-3.5 fill-roseGold-200/80 text-roseGold-100 drop-shadow-[0_0_6px_rgba(248,220,214,0.9)]" />
              ) : (
                <Sparkles className="w-3.5 h-3.5 text-roseGold-100 drop-shadow-[0_0_6px_rgba(248,220,214,0.9)]" />
              )}
            </motion.span>
          ))}
        </div>
      )}
    </AnimatePresence>
  );
}

export default function PhotoMemoryGallery() {
  const [selectedIndex, setSelectedIndex] = useState(null);
  const [hoveredId, setHoveredId] = useState(null);
  const touchStartXRef = useRef(null);

  const photos = useMemo(() => {
    const entries = Object.entries(photoModules).sort(([a], [b]) =>
      a.localeCompare(b, undefined, { numeric: true, sensitivity: 'base' })
    );

    if (entries.length === 0) {
      return PLACEHOLDER_CARDS;
    }

    return entries.map(([path, src], index) => ({
      id: `photo-${index}`,
      isPlaceholder: false,
      src,
      caption: MEMORY_CAPTIONS[index] ?? formatCaptionFromFilename(path),
      dateLabel: `Memory ${index + 1}`,
      tilt: ROMANTIC_TILTS[index % ROMANTIC_TILTS.length],
    }));
  }, []);

  const hasRealPhotos = !photos[0]?.isPlaceholder;

  const openLightbox = (index) => setSelectedIndex(index);
  const closeLightbox = useCallback(() => setSelectedIndex(null), []);

  const goPrev = useCallback(() => {
    setSelectedIndex((prev) => (prev === null ? null : (prev - 1 + photos.length) % photos.length));
  }, [photos.length]);

  const goNext = useCallback(() => {
    setSelectedIndex((prev) => (prev === null ? null : (prev + 1) % photos.length));
  }, [photos.length]);

  useEffect(() => {
    if (selectedIndex === null) return;

    const handleKeyDown = (e) => {
      if (e.key === 'Escape') closeLightbox();
      if (e.key === 'ArrowLeft') goPrev();
      if (e.key === 'ArrowRight') goNext();
    };

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', handleKeyDown);

    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [selectedIndex, closeLightbox, goPrev, goNext]);

  const handleTouchStart = (e) => {
    touchStartXRef.current = e.touches[0]?.clientX ?? null;
  };

  const handleTouchEnd = (e) => {
    if (touchStartXRef.current === null) return;
    const endX = e.changedTouches[0]?.clientX ?? touchStartXRef.current;
    const delta = endX - touchStartXRef.current;
    touchStartXRef.current = null;
    if (Math.abs(delta) < 45) return;
    if (delta > 0) goPrev();
    else goNext();
  };

  const activePhoto = selectedIndex !== null ? photos[selectedIndex] : null;

  return (
    <section
      id="memories"
      aria-label="Photo Memory Gallery"
      className="relative z-10 max-w-6xl mx-auto px-5 sm:px-8 py-20 sm:py-28"
    >
      <motion.div
        initial={{ opacity: 0, y: 24 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.3 }}
        transition={{ duration: 0.85, ease: 'easeOut' }}
        className="text-center mb-14 sm:mb-18"
      >
        <p className="text-xs sm:text-sm uppercase tracking-[0.32em] text-roseGold-300/90 mb-3">
          Captured Moments · 2021 – 2027
        </p>
        <h2 className="font-script text-5xl sm:text-6xl text-rose-gold-gradient leading-tight">
          Our Little Universe
        </h2>
        <p className="mt-4 max-w-xl mx-auto text-sm sm:text-base text-roseGold-100/80 font-light leading-relaxed">
          Every frame holds a heartbeat, a quiet laugh, a memory I still replay when I miss you.
        </p>
        {!hasRealPhotos && (
          <p className="mt-5 inline-flex items-center gap-2 px-4 py-1.5 rounded-full text-xs text-roseGold-200/90 bg-velvet-800/60 border border-roseGold-300/25 backdrop-blur-sm">
            <Sparkles className="w-3.5 h-3.5 text-roseGold-300" />
            Drop your photos in <code className="text-roseGold-100">src/assets/sweety/photos/</code>{' '}
            to replace these keepsake placeholders automatically.
          </p>
        )}
      </motion.div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-9 sm:gap-11 items-start">
        {photos.map((photo, index) => (
          <motion.div
            key={photo.id}
            initial={{ opacity: 0, y: 36, rotate: photo.tilt * 1.4 }}
            whileInView={{ opacity: 1, y: 0, rotate: photo.tilt }}
            viewport={{ once: true, amount: 0.15 }}
            transition={{
              duration: 0.85,
              delay: (index % 3) * 0.12,
              ease: [0.22, 1, 0.36, 1],
            }}
            className="relative"
          >
            {/* Gentle breathing sway wrapper */}
            <motion.button
              type="button"
              onClick={() => openLightbox(index)}
              onHoverStart={() => setHoveredId(photo.id)}
              onHoverEnd={() => setHoveredId(null)}
              onFocus={() => setHoveredId(photo.id)}
              onBlur={() => setHoveredId(null)}
              animate={{
                y: [0, index % 2 === 0 ? -6 : -4, 0],
              }}
              transition={{
                duration: 5.5 + (index % 3) * 1.1,
                repeat: Infinity,
                ease: 'easeInOut',
              }}
              whileHover={{ scale: 1.045, rotate: 0, zIndex: 15 }}
              whileTap={{ scale: 0.985 }}
              className="group relative w-full text-left rounded-[22px] p-3 pb-5 bg-[#fdf5f3] shadow-[0_18px_45px_rgba(12,2,6,0.55),0_0_24px_rgba(224,150,134,0.22)] ring-1 ring-roseGold-300/60 hover:shadow-[0_24px_60px_rgba(12,2,6,0.65),0_0_38px_rgba(248,220,214,0.45)] transition-shadow duration-500 focus:outline-none focus-visible:ring-2 focus-visible:ring-roseGold-200"
              aria-label={`Open photo memory: ${photo.caption}`}
            >
              <HoverShimmerBurst active={hoveredId === photo.id} />

              {/* Polaroid tape accent */}
              <span
                aria-hidden="true"
                className="pointer-events-none absolute -top-3 left-1/2 -translate-x-1/2 w-16 h-5 rounded-sm bg-roseGold-200/55 backdrop-blur-sm border border-white/40 shadow-sm rotate-[-2deg]"
              />

              {/* Image frame: zero cropping with blurred rose-tinted backdrop */}
              <div className="relative aspect-[4/5] w-full max-w-full overflow-hidden rounded-[14px] bg-[#2a0613]">
                {photo.isPlaceholder ? (
                  <div className="w-full h-full flex flex-col items-center justify-center p-6 text-center bg-gradient-to-br from-[#3b0a1c] via-[#5a122c] to-[#260512] relative">
                    <div
                      aria-hidden="true"
                      className="absolute inset-0 opacity-30"
                      style={{
                        backgroundImage:
                          'radial-gradient(circle at 30% 25%, rgba(248, 220, 214, 0.35), transparent 55%)',
                      }}
                    />
                    <div className="relative z-10 w-14 h-14 rounded-full border border-roseGold-300/40 bg-white/5 flex items-center justify-center mb-4 group-hover:scale-110 transition-transform duration-500">
                      <Heart className="w-6 h-6 text-roseGold-200/90 fill-roseGold-300/25" />
                    </div>
                    <span className="relative z-10 font-script text-3xl text-roseGold-100 leading-snug mb-2">
                      {photo.dateLabel}
                    </span>
                    <span className="relative z-10 text-xs text-roseGold-200/75 leading-relaxed max-w-[190px]">
                      {photo.hint}
                    </span>
                  </div>
                ) : (
                  <>
                    <img
                      src={photo.src}
                      alt=""
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-0 w-full h-full object-cover scale-110 blur-xl opacity-45"
                    />
                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-0 bg-[#2b0613]/35"
                    />
                    <img
                      src={photo.src}
                      alt={photo.caption}
                      loading="lazy"
                      className="relative z-10 w-full h-full object-contain transition-transform duration-700 ease-out group-hover:scale-[1.03]"
                    />
                  </>
                )}

                {/* Soft rose-gold sheen on hover */}
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 bg-gradient-to-tr from-velvet-900/20 via-transparent to-roseGold-100/25 opacity-0 group-hover:opacity-100 transition-opacity duration-500"
                />
              </div>

              {/* Polaroid caption */}
              <div className="pt-4 px-1.5 text-center">
                <p className="font-script text-2xl sm:text-[26px] text-velvet-700 leading-snug">
                  {photo.caption}
                </p>
                <p className="text-[11px] uppercase tracking-[0.22em] text-roseGold-600/80 mt-1">
                  {photo.dateLabel}
                </p>
              </div>
            </motion.button>
          </motion.div>
        ))}
      </div>

      {/* Full-screen romantic lightbox modal */}
      <AnimatePresence>
        {activePhoto && (
          <motion.div
            key="lightbox-backdrop"
            role="dialog"
            aria-modal="true"
            aria-label={activePhoto.caption}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.35 }}
            onClick={closeLightbox}
            onTouchStart={handleTouchStart}
            onTouchEnd={handleTouchEnd}
            className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-8 bg-[#18040b]/80 backdrop-blur-xl"
          >
            {/* Subtle rose-tinted glow behind the modal */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0"
              style={{
                background:
                  'radial-gradient(circle at center, rgba(224, 150, 134, 0.22) 0%, rgba(139, 30, 63, 0.18) 38%, transparent 70%)',
              }}
            />

            {/* Close button */}
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                closeLightbox();
              }}
              aria-label="Close lightbox"
              className="absolute top-4 right-4 sm:top-6 sm:right-6 z-20 min-w-[44px] min-h-[44px] flex items-center justify-center rounded-full bg-white/10 hover:bg-white/20 text-roseGold-100 border border-roseGold-200/30 backdrop-blur-md transition"
            >
              <X className="w-5 h-5" />
            </button>

            {/* Previous button */}
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                goPrev();
              }}
              aria-label="Previous photo"
              className="hidden sm:flex absolute left-5 lg:left-8 z-20 p-3 rounded-full bg-white/10 hover:bg-white/20 text-roseGold-100 border border-roseGold-200/30 backdrop-blur-md transition"
            >
              <ChevronLeft className="w-6 h-6" />
            </button>

            {/* Next button */}
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                goNext();
              }}
              aria-label="Next photo"
              className="hidden sm:flex absolute right-5 lg:right-8 z-20 p-3 rounded-full bg-white/10 hover:bg-white/20 text-roseGold-100 border border-roseGold-200/30 backdrop-blur-md transition"
            >
              <ChevronRight className="w-6 h-6" />
            </button>

            <motion.div
              key={activePhoto.id}
              initial={{ opacity: 0, scale: 0.92, y: 16 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.94, y: 10 }}
              transition={{ duration: 0.42, ease: [0.22, 1, 0.36, 1] }}
              onClick={(e) => e.stopPropagation()}
              className="relative z-10 w-fit max-w-[92vw] rounded-[28px] p-3 sm:p-4 bg-[#fdf5f3]/95 shadow-[0_30px_90px_rgba(0,0,0,0.65),0_0_60px_rgba(224,150,134,0.32)] ring-1 ring-roseGold-300/70"
            >
              <div className="relative flex items-center justify-center overflow-hidden rounded-[20px] bg-[#1e040d]">
                {activePhoto.isPlaceholder ? (
                  <div className="w-[82vw] max-w-md aspect-[4/5] flex flex-col items-center justify-center p-8 text-center bg-gradient-to-br from-[#3b0a1c] via-[#5a122c] to-[#260512] animate-ken-burns">
                    <Heart className="w-12 h-12 text-roseGold-200/90 fill-roseGold-300/25 mb-4" />
                    <p className="font-script text-5xl text-roseGold-100 mb-3">
                      {activePhoto.dateLabel}
                    </p>
                    <p className="text-sm text-roseGold-200/80 max-w-sm">
                      {activePhoto.hint}
                    </p>
                  </div>
                ) : (
                  <img
                    src={activePhoto.src}
                    alt={activePhoto.caption}
                    className="max-h-[85vh] max-w-[92vw] w-auto h-auto object-contain rounded-[16px]"
                  />
                )}
              </div>

              <div className="pt-4 pb-2 px-2 flex flex-col items-center text-center">
                <p className="font-script text-3xl sm:text-4xl text-velvet-700 leading-snug">
                  {activePhoto.caption}
                </p>
                <div className="mt-2 flex items-center gap-3 text-xs uppercase tracking-[0.22em] text-roseGold-600/85">
                  <span>{activePhoto.dateLabel}</span>
                  <span>·</span>
                  <span>
                    {selectedIndex + 1} / {photos.length}
                  </span>
                </div>

                {/* Mobile swipe/button controls */}
                <div className="flex sm:hidden items-center gap-4 mt-4">
                  <button
                    type="button"
                    onClick={goPrev}
                    aria-label="Previous photo"
                    className="min-w-[44px] min-h-[44px] flex items-center justify-center rounded-full bg-velvet-700/10 text-velvet-700 active:scale-95 transition"
                  >
                    <ChevronLeft className="w-5 h-5" />
                  </button>
                  <span className="text-xs text-velvet-600/70">Swipe or tap</span>
                  <button
                    type="button"
                    onClick={goNext}
                    aria-label="Next photo"
                    className="min-w-[44px] min-h-[44px] flex items-center justify-center rounded-full bg-velvet-700/10 text-velvet-700 active:scale-95 transition"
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
