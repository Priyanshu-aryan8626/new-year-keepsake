import { useCallback, useEffect, useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import confetti from 'canvas-confetti';
import {
  ChevronLeft,
  ChevronRight,
  Heart,
  Mail,
  RotateCcw,
  Sparkles,
  X,
} from 'lucide-react';
import AnimationEngine from '../components/animations/AnimationEngine.jsx';
import { getPresetById } from '../components/animations/presets.js';
import ReplyForm from '../components/shared/ReplyForm.jsx';
import { decodeCardPayload } from '../utils/cardCodec.js';

const POLAROID_TILTS = [-2.6, 2.2, -1.8, 2.5, -2.1, 1.9];

export default function CardViewer() {
  const { id } = useParams();
  const cardData = useMemo(() => decodeCardPayload(id), [id]);

  const [isOpened, setIsOpened] = useState(false);
  const [isLetterOpen, setIsLetterOpen] = useState(false);
  const [lightboxIndex, setLightboxIndex] = useState(null);

  const preset = getPresetById(cardData?.presetId);
  const images = useMemo(
    () => (Array.isArray(cardData?.images) ? cardData.images.filter(Boolean) : []),
    [cardData]
  );

  // Lock body scroll while the opening curtain or lightbox is visible
  useEffect(() => {
    if (!cardData) return undefined;
    if (isOpened && lightboxIndex === null) {
      document.body.style.overflow = '';
      return undefined;
    }
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = prev;
    };
  }, [isOpened, lightboxIndex, cardData]);

  const closeLightbox = useCallback(() => setLightboxIndex(null), []);
  const goPrev = useCallback(() => {
    setLightboxIndex((prev) =>
      prev === null ? null : (prev - 1 + images.length) % images.length
    );
  }, [images.length]);
  const goNext = useCallback(() => {
    setLightboxIndex((prev) => (prev === null ? null : (prev + 1) % images.length));
  }, [images.length]);

  useEffect(() => {
    if (lightboxIndex === null) return undefined;
    const onKey = (e) => {
      if (e.key === 'Escape') closeLightbox();
      if (e.key === 'ArrowLeft') goPrev();
      if (e.key === 'ArrowRight') goNext();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [lightboxIndex, closeLightbox, goPrev, goNext]);

  const handleOpenCard = () => {
    confetti({
      particleCount: 70,
      spread: 85,
      startVelocity: 36,
      origin: { y: 0.56 },
      colors: [preset.accentColor, '#ffffff', '#fde68a', '#f9a8d4'],
      scalar: 1.0,
      ticks: 210,
      zIndex: 60,
    });
    window.setTimeout(() => {
      confetti({
        particleCount: 32,
        angle: 60,
        spread: 58,
        origin: { x: 0.14, y: 0.65 },
        colors: [preset.accentColor, '#ffffff'],
        zIndex: 60,
      });
      confetti({
        particleCount: 32,
        angle: 120,
        spread: 58,
        origin: { x: 0.86, y: 0.65 },
        colors: [preset.accentColor, '#ffffff'],
        zIndex: 60,
      });
    }, 180);

    setIsOpened(true);
  };

  if (!cardData || !cardData.toName || !cardData.message) {
    return (
      <main className="min-h-screen bg-[#0c101a] text-slate-100 flex flex-col items-center justify-center p-6 text-center">
        <div className="max-w-md rounded-3xl border border-white/15 bg-white/5 backdrop-blur-xl p-8 shadow-2xl">
          <Sparkles className="w-8 h-8 text-indigo-300 mx-auto mb-4" />
          <h1 className="font-heading text-2xl font-semibold mb-2">Card Link Not Found</h1>
          <p className="text-sm text-slate-400 leading-relaxed mb-6">
            This keepsake link looks incomplete or damaged. Double-check that you copied the full
            URL.
          </p>
          <Link
            to="/create"
            className="inline-flex min-h-[44px] items-center px-6 py-2.5 rounded-full bg-indigo-500 hover:bg-indigo-400 text-sm font-medium text-white transition"
          >
            Create a New Card
          </Link>
        </div>
      </main>
    );
  }

  const fromName = cardData.fromName || 'Priyanshu';

  return (
    <div
      className="relative min-h-screen overflow-x-hidden"
      style={{ color: preset.textColor }}
    >
      {/* Live preset animation background */}
      <AnimationEngine presetId={preset.id} />

      {/* Subtle ambient glow orbs matching preset accent color */}
      <div aria-hidden="true" className="fixed inset-0 z-0 pointer-events-none overflow-hidden">
        <motion.div
          animate={{ scale: [1, 1.12, 1], opacity: [0.22, 0.36, 0.22] }}
          transition={{ duration: 9, repeat: Infinity, ease: 'easeInOut' }}
          className="absolute -top-24 left-1/2 -translate-x-1/2 w-[78vw] max-w-[680px] h-[46vh] rounded-full blur-[110px]"
          style={{ background: preset.accentColor }}
        />
        <motion.div
          animate={{ scale: [1.08, 0.96, 1.08], opacity: [0.16, 0.28, 0.16] }}
          transition={{ duration: 11, repeat: Infinity, ease: 'easeInOut' }}
          className="absolute -bottom-24 right-[-10%] w-[60vw] max-w-[520px] h-[40vh] rounded-full blur-[110px]"
          style={{ background: preset.accentColor }}
        />
      </div>

      {/* Cinematic Opening Curtain (Tap to Reveal) */}
      <AnimatePresence>
        {!isOpened && (
          <motion.div
            key="card-curtain"
            initial={{ opacity: 1 }}
            exit={{
              opacity: 0,
              scale: 1.05,
              filter: 'blur(8px)',
              transition: { duration: 0.9, ease: [0.22, 1, 0.36, 1] },
            }}
            className="fixed inset-0 z-40 flex flex-col items-center justify-center px-6 text-center backdrop-blur-md"
            style={{ background: preset.bgGradient }}
          >
            {/* Glowing orb behind intro */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute w-[72vw] max-w-[440px] aspect-square rounded-full blur-[100px] opacity-30"
              style={{ background: preset.accentColor }}
            />

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.85, ease: [0.22, 1, 0.36, 1] }}
              className="relative z-10 max-w-md w-full rounded-[32px] border border-white/20 bg-white/[0.06] backdrop-blur-xl px-7 py-12 shadow-[0_28px_80px_rgba(0,0,0,0.55)]"
            >
              <motion.div
                animate={{ scale: [1, 1.08, 1] }}
                transition={{ duration: 2.8, repeat: Infinity, ease: 'easeInOut' }}
                className="w-16 h-16 mx-auto mb-6 rounded-full flex items-center justify-center border border-white/30 shadow-lg"
                style={{
                  backgroundColor: 'rgba(255,255,255,0.08)',
                  boxShadow: `0 0 32px ${preset.accentColor}55`,
                }}
              >
                <Sparkles className="w-7 h-7" style={{ color: preset.accentColor }} />
              </motion.div>

              <p
                className="text-xs uppercase tracking-[0.28em] mb-3 opacity-90"
                style={{ color: preset.accentColor }}
              >
                A Special New Year Note
              </p>

              <h1 className="font-heading text-4xl sm:text-5xl font-semibold text-white leading-tight mb-8">
                For {cardData.toName}
              </h1>

              <motion.button
                type="button"
                onClick={handleOpenCard}
                whileHover={{ scale: 1.04 }}
                whileTap={{ scale: 0.96 }}
                className="min-h-[48px] w-full sm:w-auto inline-flex items-center justify-center gap-2 px-8 py-3.5 rounded-full text-sm sm:text-base font-semibold text-slate-950 transition"
                style={{
                  backgroundColor: preset.accentColor,
                  boxShadow: `0 0 34px ${preset.accentColor}80, 0 12px 28px rgba(0,0,0,0.35)`,
                }}
              >
                Open Your Card ✨
              </motion.button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Main Keepsake Experience */}
      <main className="relative z-10 max-w-3xl mx-auto px-4 sm:px-8 py-14 sm:py-20 space-y-12 sm:space-y-14">
        {/* Hero Header */}
        <motion.header
          initial={{ opacity: 0, y: 24 }}
          animate={isOpened ? { opacity: 1, y: 0 } : { opacity: 0, y: 24 }}
          transition={{ duration: 0.85, delay: 0.15, ease: [0.22, 1, 0.36, 1] }}
          className="text-center pt-4"
        >
          <span
            className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full text-xs uppercase tracking-[0.24em] border border-white/20 bg-white/10 backdrop-blur-md mb-6"
            style={{
              color: preset.accentColor,
              boxShadow: `0 0 24px ${preset.accentColor}30`,
            }}
          >
            <Sparkles className="w-3.5 h-3.5" />
            {preset.name} · 2027
          </span>

          <h1
            className="font-heading text-4xl sm:text-5xl md:text-6xl font-semibold leading-[1.12] tracking-tight"
            style={{
              backgroundImage: `linear-gradient(135deg, #ffffff 10%, ${preset.accentColor} 100%)`,
              WebkitBackgroundClip: 'text',
              backgroundClip: 'text',
              color: 'transparent',
            }}
          >
            Happy New Year 2027, {cardData.toName}
          </h1>

          <p className="mt-4 text-sm sm:text-base text-white/80 max-w-lg mx-auto leading-relaxed font-light">
            Someone who truly values you left a little keepsake here.
          </p>
        </motion.header>

        {/* Animated Polaroid Photo Frame(s) */}
        {images.length > 0 && (
          <motion.section
            aria-label="Photos"
            initial={{ opacity: 0, y: 24 }}
            animate={isOpened ? { opacity: 1, y: 0 } : { opacity: 0, y: 24 }}
            transition={{ duration: 0.85, delay: 0.28, ease: [0.22, 1, 0.36, 1] }}
          >
            <div
              className={
                images.length === 1
                  ? 'flex justify-center'
                  : 'flex overflow-x-auto snap-x snap-mandatory gap-5 pb-4 -mx-4 px-4 sm:mx-0 sm:px-0 sm:pb-0 sm:grid sm:grid-cols-2 sm:gap-8 sm:overflow-visible [scrollbar-width:none] [&::-webkit-scrollbar]:hidden'
              }
            >
              {images.map((url, idx) => {
                const tilt = POLAROID_TILTS[idx % POLAROID_TILTS.length];
                return (
                  <motion.button
                    key={`${url}-${idx}`}
                    type="button"
                    onClick={() => setLightboxIndex(idx)}
                    initial={{ rotate: tilt }}
                    animate={{ y: [0, idx % 2 === 0 ? -5 : -3, 0], rotate: tilt }}
                    transition={{
                      y: { duration: 5 + (idx % 3), repeat: Infinity, ease: 'easeInOut' },
                    }}
                    whileHover={{ scale: 1.04, rotate: 0, zIndex: 10 }}
                    whileTap={{ scale: 0.98 }}
                    className={`group relative rounded-[22px] p-2.5 pb-4 bg-white/95 border border-white/60 shadow-[0_20px_50px_rgba(0,0,0,0.5)] focus:outline-none focus-visible:ring-2 focus-visible:ring-white ${
                      images.length === 1
                        ? 'w-full max-w-[310px] sm:max-w-[340px]'
                        : 'shrink-0 w-[80vw] max-w-[290px] sm:w-auto sm:max-w-none snap-center'
                    }`}
                    style={{
                      boxShadow: `0 20px 52px rgba(0,0,0,0.48), 0 0 28px ${preset.accentColor}28`,
                    }}
                    aria-label={`Open photo ${idx + 1}`}
                  >
                    <div className="relative aspect-[4/5] w-full overflow-hidden rounded-[15px] bg-slate-900">
                      <img
                        src={url}
                        alt={`Memory ${idx + 1} for ${cardData.toName}`}
                        loading="lazy"
                        className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                      />
                    </div>
                    <p className="mt-3 font-script text-2xl text-slate-800 text-center">
                      Memory {idx + 1}
                    </p>
                  </motion.button>
                );
              })}
            </div>
            {images.length > 1 && (
              <p className="mt-2 sm:hidden text-center text-[11px] uppercase tracking-[0.22em] text-white/65">
                Swipe to view photos →
              </p>
            )}
          </motion.section>
        )}

        {/* Interactive Open Letter Card */}
        <motion.section
          aria-label="Personal Message"
          initial={{ opacity: 0, y: 24 }}
          animate={isOpened ? { opacity: 1, y: 0 } : { opacity: 0, y: 24 }}
          transition={{ duration: 0.85, delay: 0.35, ease: [0.22, 1, 0.36, 1] }}
        >
          <AnimatePresence mode="wait">
            {!isLetterOpen ? (
              <motion.div
                key="sealed-note"
                initial={{ opacity: 0, scale: 0.96 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, y: -12, scale: 0.96, transition: { duration: 0.3 } }}
                className="relative mx-auto max-w-lg"
              >
                <div
                  className="relative rounded-[28px] border border-white/25 backdrop-blur-xl p-8 sm:p-10 text-center overflow-hidden shadow-[0_24px_70px_rgba(0,0,0,0.55)]"
                  style={{
                    background:
                      'linear-gradient(155deg, rgba(255,255,255,0.12) 0%, rgba(15,18,30,0.72) 100%)',
                  }}
                >
                  {/* Decorative envelope flap lines */}
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-x-0 top-0 h-20 opacity-25"
                    style={{
                      clipPath: 'polygon(0 0, 100% 0, 50% 100%)',
                      backgroundColor: preset.accentColor,
                    }}
                  />

                  <div className="relative z-10 flex flex-col items-center">
                    <motion.button
                      type="button"
                      onClick={() => setIsLetterOpen(true)}
                      whileHover={{ scale: 1.08 }}
                      whileTap={{ scale: 0.94 }}
                      aria-label="Tap to open your personal note"
                      className="w-20 h-20 rounded-full flex items-center justify-center mb-5 text-slate-950 shadow-xl focus:outline-none focus-visible:ring-2 focus-visible:ring-white"
                      style={{
                        backgroundColor: preset.accentColor,
                        boxShadow: `0 0 36px ${preset.accentColor}75`,
                      }}
                    >
                      <Mail className="w-8 h-8" />
                    </motion.button>

                    <p className="font-script text-3xl sm:text-4xl text-white mb-2">
                      For {cardData.toName}
                    </p>

                    <button
                      type="button"
                      onClick={() => setIsLetterOpen(true)}
                      className="min-h-[44px] px-4 text-xs uppercase tracking-[0.24em] text-white/85 hover:text-white transition"
                    >
                      Tap to open your personal note
                    </button>
                  </div>
                </div>
              </motion.div>
            ) : (
              <motion.article
                key="opened-note"
                initial={{ opacity: 0, y: 40, scale: 0.95 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: 20, scale: 0.96, transition: { duration: 0.3 } }}
                transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
                className="relative rounded-[28px] border border-white/60 bg-[#fdfbf8]/95 text-slate-800 px-6 py-9 sm:px-11 sm:py-12 shadow-[0_28px_80px_rgba(0,0,0,0.55)]"
                style={{
                  boxShadow: `0 28px 80px rgba(0,0,0,0.55), 0 0 38px ${preset.accentColor}30`,
                }}
              >
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-3 sm:inset-4 rounded-[20px] border border-slate-300/60"
                />

                <div className="relative z-10 space-y-5">
                  <p className="font-script text-4xl sm:text-5xl text-slate-900 leading-snug">
                    Dear {cardData.toName},
                  </p>

                  <p className="text-base sm:text-lg leading-relaxed whitespace-pre-line font-normal text-slate-700">
                    {cardData.message}
                  </p>

                  <div className="pt-5 border-t border-slate-200 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
                    <p className="font-script text-3xl sm:text-4xl text-slate-900">
                      — {fromName}
                    </p>

                    <button
                      type="button"
                      onClick={() => setIsLetterOpen(false)}
                      className="self-start sm:self-auto min-h-[44px] inline-flex items-center gap-1.5 px-2 text-xs uppercase tracking-[0.2em] text-slate-500 hover:text-slate-800 transition"
                    >
                      <RotateCcw className="w-3.5 h-3.5" />
                      Close letter
                    </button>
                  </div>
                </div>
              </motion.article>
            )}
          </AnimatePresence>
        </motion.section>

        {/* Elevated Reply Form */}
        <motion.section
          initial={{ opacity: 0, y: 24 }}
          animate={isOpened ? { opacity: 1, y: 0 } : { opacity: 0, y: 24 }}
          transition={{ duration: 0.85, delay: 0.45, ease: [0.22, 1, 0.36, 1] }}
        >
          <ReplyForm recipientName={cardData.toName} accentColor={preset.accentColor} />
        </motion.section>

        {/* Warm Heartfelt Footer */}
        <footer className="pt-4 pb-10 text-center">
          <div className="inline-flex items-center justify-center gap-2.5 mb-2">
            <Sparkles className="w-4 h-4 opacity-80" style={{ color: preset.accentColor }} />
            <Heart
              className="w-5 h-5"
              style={{
                color: preset.accentColor,
                fill: preset.accentColor,
                filter: `drop-shadow(0 0 12px ${preset.accentColor})`,
              }}
            />
            <Sparkles className="w-4 h-4 opacity-80" style={{ color: preset.accentColor }} />
          </div>
          <p className="font-script text-4xl sm:text-[42px] text-white leading-snug">
            Love you always
          </p>
          <p className="mt-1 text-xs uppercase tracking-[0.26em] text-white/70">
            — {fromName} · New Year 2027
          </p>
        </footer>
      </main>

      {/* Clean Full-Screen Photo Lightbox */}
      <AnimatePresence>
        {lightboxIndex !== null && images[lightboxIndex] && (
          <motion.div
            key="card-lightbox"
            role="dialog"
            aria-modal="true"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={closeLightbox}
            className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-8 bg-black/85 backdrop-blur-xl"
          >
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                closeLightbox();
              }}
              aria-label="Close photo"
              className="absolute top-4 right-4 z-20 min-w-[44px] min-h-[44px] flex items-center justify-center rounded-full bg-white/10 hover:bg-white/20 text-white border border-white/25 transition"
            >
              <X className="w-5 h-5" />
            </button>

            {images.length > 1 && (
              <>
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    goPrev();
                  }}
                  aria-label="Previous photo"
                  className="absolute left-3 sm:left-6 z-20 min-w-[44px] min-h-[44px] flex items-center justify-center rounded-full bg-white/10 hover:bg-white/20 text-white border border-white/25 transition"
                >
                  <ChevronLeft className="w-6 h-6" />
                </button>
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    goNext();
                  }}
                  aria-label="Next photo"
                  className="absolute right-3 sm:right-6 z-20 min-w-[44px] min-h-[44px] flex items-center justify-center rounded-full bg-white/10 hover:bg-white/20 text-white border border-white/25 transition"
                >
                  <ChevronRight className="w-6 h-6" />
                </button>
              </>
            )}

            <motion.img
              key={images[lightboxIndex]}
              src={images[lightboxIndex]}
              alt={`Memory ${lightboxIndex + 1}`}
              initial={{ opacity: 0, scale: 0.92 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.94 }}
              onClick={(e) => e.stopPropagation()}
              className="max-h-[82vh] max-w-full rounded-2xl object-contain shadow-2xl border border-white/20"
            />
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
