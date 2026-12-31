import { useCallback, useEffect, useMemo, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import confetti from 'canvas-confetti';
import { ChevronDown, Heart, Sparkles } from 'lucide-react';
import FloatingHeartsRoses from '../components/sweety/FloatingHeartsRoses.jsx';
import PhotoMemoryGallery from '../components/sweety/PhotoMemoryGallery.jsx';
import BestPicksGallery from '../components/sweety/BestPicksGallery.jsx';
import Timeline2021To2027 from '../components/sweety/Timeline2021To2027.jsx';
import LoveCardDeck from '../components/sweety/LoveCardDeck.jsx';
import SealedLoveLetter from '../components/sweety/SealedLoveLetter.jsx';
import VoiceNotePlayer from '../components/sweety/VoiceNotePlayer.jsx';
import VideoSpotlight from '../components/sweety/VideoSpotlight.jsx';
import SweetyReplyBox from '../components/sweety/SweetyReplyBox.jsx';
import FloatingFlowerGarden from '../components/sweety/FloatingFlowerGarden.jsx';

/**
 * Automatically loads the first image dropped into src/assets/sweety/hero/
 * as the top Hero Spotlight centerpiece (hidden silently if empty).
 */
const heroPhotoModules = import.meta.glob(
  '../assets/sweety/hero/*.{jpg,jpeg,png,webp,JPG,JPEG,PNG,WEBP}',
  { eager: true, import: 'default' }
);

function RoseGoldDivider() {
  return (
    <div
      aria-hidden="true"
      className="relative z-10 max-w-xs sm:max-w-md mx-auto px-6 py-2 flex items-center justify-center gap-4"
    >
      <span
        className="h-px flex-1"
        style={{
          background:
            'linear-gradient(90deg, transparent 0%, rgba(248, 220, 214, 0.55) 100%)',
        }}
      />
      <Heart className="w-3.5 h-3.5 text-roseGold-300/80 fill-roseGold-300/35 shrink-0" />
      <span
        className="h-px flex-1"
        style={{
          background:
            'linear-gradient(90deg, rgba(248, 220, 214, 0.55) 0%, transparent 100%)',
        }}
      />
    </div>
  );
}

function GlowingEmblem() {
  return (
    <motion.div
      animate={{ scale: [1, 1.08, 1] }}
      transition={{ duration: 3.2, repeat: Infinity, ease: 'easeInOut' }}
      className="relative flex items-center justify-center w-24 h-24 sm:w-28 sm:h-28 mx-auto mb-8"
    >
      {/* Pulsing halo rings */}
      <motion.span
        aria-hidden="true"
        animate={{ scale: [1, 1.38, 1], opacity: [0.45, 0, 0.45] }}
        transition={{ duration: 3.2, repeat: Infinity, ease: 'easeOut' }}
        className="absolute inset-0 rounded-full border border-roseGold-300/60"
      />
      <span
        aria-hidden="true"
        className="absolute inset-2 rounded-full blur-xl bg-roseGold-400/35"
      />
      <div className="relative flex items-center justify-center w-20 h-20 sm:w-24 sm:h-24 rounded-full bg-gradient-to-br from-[#6e1430] via-[#4a0c20] to-[#260510] border border-roseGold-300/50 shadow-[0_0_40px_rgba(224,150,134,0.45)]">
        <Heart className="w-9 h-9 sm:w-11 sm:h-11 text-roseGold-200 fill-roseGold-300/75 drop-shadow-[0_0_12px_rgba(248,220,214,0.85)]" />
      </div>
    </motion.div>
  );
}

export default function SweetyPage() {
  const [isOpened, setIsOpened] = useState(false);

  const heroPhotoSrc = useMemo(() => {
    const entries = Object.entries(heroPhotoModules).sort(([a], [b]) =>
      a.localeCompare(b, undefined, { numeric: true, sensitivity: 'base' })
    );
    return entries[0]?.[1] ?? null;
  }, []);

  // Lock page scroll while the opening curtain is visible
  useEffect(() => {
    if (isOpened) {
      document.body.style.overflow = '';
      return;
    }
    const previous = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = previous;
    };
  }, [isOpened]);

  const fireRomanticBurst = useCallback(() => {
    const colors = ['#f8dcd6', '#e09686', '#c97565', '#b82552', '#ffffff'];

    confetti({
      particleCount: 65,
      spread: 78,
      startVelocity: 34,
      origin: { y: 0.56 },
      colors,
      scalar: 1.05,
      ticks: 210,
      zIndex: 60,
    });

    window.setTimeout(() => {
      confetti({
        particleCount: 38,
        angle: 60,
        spread: 55,
        origin: { x: 0.12, y: 0.65 },
        colors,
        scalar: 0.95,
        zIndex: 60,
      });
      confetti({
        particleCount: 38,
        angle: 120,
        spread: 55,
        origin: { x: 0.88, y: 0.65 },
        colors,
        scalar: 0.95,
        zIndex: 60,
      });
    }, 180);
  }, []);

  const handleOpenCurtain = () => {
    fireRomanticBurst();
    setIsOpened(true);
  };

  return (
    <div className="relative min-h-screen overflow-x-hidden text-roseGold-100">
      {/* Persistent full-screen ambient romantic background */}
      <FloatingHeartsRoses />

      {/* Cinematic Opening Curtain */}
      <AnimatePresence>
        {!isOpened && (
          <motion.div
            key="opening-curtain"
            initial={{ opacity: 1 }}
            exit={{
              opacity: 0,
              scale: 1.04,
              filter: 'blur(8px)',
              transition: { duration: 1.1, ease: [0.22, 1, 0.36, 1] },
            }}
            className="fixed inset-0 z-40 flex flex-col items-center justify-center px-6 text-center bg-[#18030a]/95 backdrop-blur-sm"
          >
            {/* Curtain ambient glow */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0"
              style={{
                background:
                  'radial-gradient(circle at 50% 45%, rgba(168, 30, 72, 0.42) 0%, rgba(57, 8, 24, 0.72) 45%, #160209 100%)',
              }}
            />

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 1.0, ease: 'easeOut' }}
              className="relative z-10 max-w-lg mx-auto"
            >
              <GlowingEmblem />

              <h1 className="font-script text-6xl sm:text-7xl md:text-8xl text-rose-gold-gradient leading-tight drop-shadow-[0_6px_28px_rgba(224,150,134,0.35)]">
                For My Radha ji
              </h1>

              <p className="mt-4 font-heading text-sm sm:text-base tracking-[0.22em] uppercase text-roseGold-200/85">
                2021 → 2027 · Six Years of Choosing You
              </p>

              <motion.button
                type="button"
                onClick={handleOpenCurtain}
                whileHover={{ scale: 1.045 }}
                whileTap={{ scale: 0.97 }}
                className="mt-10 min-h-[48px] group relative inline-flex items-center gap-2.5 px-9 py-3.5 rounded-full font-medium text-sm sm:text-base tracking-wide text-velvet-900 bg-rose-gold-gradient shadow-[0_0_32px_rgba(224,150,134,0.55),0_10px_28px_rgba(0,0,0,0.45)] hover:shadow-[0_0_46px_rgba(248,220,214,0.85),0_12px_34px_rgba(0,0,0,0.5)] transition-shadow duration-300 focus:outline-none focus-visible:ring-2 focus-visible:ring-roseGold-100"
              >
                <Sparkles className="w-4 h-4 text-velvet-800 group-hover:rotate-12 transition-transform" />
                <span>Open With Love</span>
                <Heart className="w-4 h-4 text-velvet-800 fill-velvet-700/80 group-hover:scale-110 transition-transform" />
              </motion.button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Main romantic experience */}
      <main className="relative z-10 pb-24">
        {/* Hero Section */}
        <section
          id="hero"
          className="min-h-[92vh] flex flex-col items-center justify-center text-center px-6 pt-20 pb-12"
        >
          <motion.div
            initial={{ opacity: 0, y: 26 }}
            animate={isOpened ? { opacity: 1, y: 0 } : { opacity: 0, y: 26 }}
            transition={{ duration: 1.05, delay: 0.25, ease: [0.22, 1, 0.36, 1] }}
            className="max-w-3xl mx-auto w-full"
          >
            {heroPhotoSrc && (
              <motion.div
                animate={{ y: [0, -7, 0] }}
                transition={{ duration: 6, repeat: Infinity, ease: 'easeInOut' }}
                className="relative inline-block max-w-full mb-8 sm:mb-10 p-2 sm:p-2.5 rounded-[24px] border border-roseGold-200/45 bg-[#2d0715]/55 backdrop-blur-md shadow-[0_24px_65px_rgba(0,0,0,0.6),0_0_42px_rgba(224,150,134,0.32)]"
              >
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute -inset-3 rounded-[30px] blur-2xl opacity-45 -z-10"
                  style={{
                    background:
                      'radial-gradient(circle, rgba(248, 220, 214, 0.35), rgba(139, 30, 63, 0.3) 60%, transparent 80%)',
                  }}
                />
                <img
                  src={heroPhotoSrc}
                  alt="For My Radha ji"
                  className="block max-h-[55vh] w-auto max-w-full mx-auto object-contain rounded-2xl shadow-[inset_0_0_24px_rgba(0,0,0,0.35)]"
                />
              </motion.div>
            )}

            <p className="inline-flex items-center gap-2 text-xs sm:text-sm uppercase tracking-[0.34em] text-roseGold-300/90 mb-5">
              <Heart className="w-3.5 h-3.5 fill-roseGold-300/70 text-roseGold-200" />
              My Forever Keepsake
              <Heart className="w-3.5 h-3.5 fill-roseGold-300/70 text-roseGold-200" />
            </p>

            <h1 className="font-script text-[54px] sm:text-7xl md:text-8xl lg:text-[92px] text-rose-gold-gradient leading-[1.08] drop-shadow-[0_8px_32px_rgba(224,150,134,0.3)]">
              Happy New Year 2027, Sweetu
            </h1>

            <p className="mt-3 font-heading text-xs sm:text-sm uppercase tracking-[0.28em] text-roseGold-200/85">
              For My Radha ji · 2021 → 2027
            </p>

            <p className="mt-6 font-heading italic text-lg sm:text-xl md:text-2xl text-roseGold-100/90 max-w-2xl mx-auto leading-relaxed">
              Six years ago my world grew softer, brighter, and endlessly warmer the moment you
              walked into it. Every new year since has simply been another promise to keep loving
              you more than the last.
            </p>

            <p className="mt-5 text-sm sm:text-base text-roseGold-200/75 font-light max-w-xl mx-auto leading-relaxed">
              You are my quiet peace, my loudest laugh, and every wish I whisper when the clock
              strikes midnight.
            </p>

            <motion.a
              href="#memories"
              initial={{ opacity: 0 }}
              animate={isOpened ? { opacity: 1 } : { opacity: 0 }}
              transition={{ delay: 1.1, duration: 0.8 }}
              className="mt-12 inline-flex flex-col items-center gap-2 text-xs uppercase tracking-[0.26em] text-roseGold-300/80 hover:text-roseGold-100 transition"
            >
              <span>Scroll into our memories</span>
              <motion.span
                animate={{ y: [0, 6, 0] }}
                transition={{ duration: 2, repeat: Infinity, ease: 'easeInOut' }}
              >
                <ChevronDown className="w-4 h-4" />
              </motion.span>
            </motion.a>
          </motion.div>
        </section>

        {/* Photo Memory Gallery */}
        <PhotoMemoryGallery />

        <RoseGoldDivider />

        {/* My Best Picks of Radha ji */}
        <BestPicksGallery />

        <RoseGoldDivider />

        {/* Emotional Timeline (2021–2027) */}
        <Timeline2021To2027 />

        <RoseGoldDivider />

        {/* Interactive 3D Love Card Deck */}
        <LoveCardDeck />

        <RoseGoldDivider />

        {/* Sealed Love Letter */}
        <SealedLoveLetter />

        <RoseGoldDivider />

        {/* Personalized Voice Note Player */}
        <VoiceNotePlayer />

        <RoseGoldDivider />

        {/* Video Spotlight */}
        <VideoSpotlight />

        <RoseGoldDivider />

        {/* Sweetu's Personal Reply Box */}
        <SweetyReplyBox />

        {/* Quiet, self-contained poetic footer */}
        <footer className="relative z-10 max-w-2xl mx-auto px-6 pt-12 pb-16 text-center">
          <RoseGoldDivider />
          <p className="mt-8 font-script text-3xl sm:text-4xl text-rose-gold-gradient leading-snug drop-shadow-[0_0_24px_rgba(248,220,214,0.3)]">
            I love you always and I miss you, Radha ji. — Panda 🐼
          </p>
          <p className="mt-3 font-heading italic text-sm sm:text-base text-roseGold-200/75 tracking-wide">
            2021 → 2027 · Always wishing for your smile.
          </p>
        </footer>

        {/* Grand Finale: Three.js Floating Flower Garden */}
        <FloatingFlowerGarden />
      </main>
    </div>
  );
}
