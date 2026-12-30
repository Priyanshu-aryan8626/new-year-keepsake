import { useMemo } from 'react';
import { Link, useParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Sparkles } from 'lucide-react';
import AnimationEngine from '../components/animations/AnimationEngine.jsx';
import { getPresetById } from '../components/animations/presets.js';
import ReplyForm from '../components/shared/ReplyForm.jsx';
import { decodeCardData } from '../utils/linkGenerator.js';

export default function CardViewer() {
  const { id } = useParams();

  const cardData = useMemo(() => decodeCardData(id), [id]);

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
            className="inline-block px-5 py-2.5 rounded-full bg-indigo-500 hover:bg-indigo-400 text-sm font-medium text-white transition"
          >
            Create a New Card
          </Link>
        </div>
      </main>
    );
  }

  const preset = getPresetById(cardData.presetId);
  const images = Array.isArray(cardData.images) ? cardData.images : [];

  return (
    <div
      className="relative min-h-screen overflow-x-hidden flex items-center justify-center px-5 sm:px-8 py-14 sm:py-20"
      style={{ color: preset.textColor }}
    >
      <AnimationEngine presetId={preset.id} />

      <motion.article
        initial={{ opacity: 0, y: 30, scale: 0.96 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: 0.85, ease: [0.22, 1, 0.36, 1] }}
        className={`relative z-10 w-full max-w-2xl rounded-[30px] border backdrop-blur-xl p-7 sm:p-11 ${preset.cardStyle}`}
      >
        <div className="text-center mb-8">
          <span
            className="inline-flex items-center gap-1.5 text-[11px] uppercase tracking-[0.28em] mb-3 opacity-85"
            style={{ color: preset.accentColor }}
          >
            <Sparkles className="w-3.5 h-3.5" />
            {preset.name}
          </span>

          <h1 className="font-heading text-3xl sm:text-4xl md:text-[42px] font-semibold leading-tight text-white">
            Happy New Year 2027, {cardData.toName}
          </h1>
        </div>

        {/* Optional Photo Gallery */}
        {images.length > 0 && (
          <div
            className={`grid gap-4 mb-8 ${
              images.length === 1 ? 'grid-cols-1 max-w-sm mx-auto' : 'grid-cols-1 sm:grid-cols-2'
            }`}
          >
            {images.map((url, idx) => (
              <motion.div
                key={`${url}-${idx}`}
                initial={{ opacity: 0, scale: 0.94 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: 0.2 + idx * 0.1, duration: 0.6 }}
                className="overflow-hidden rounded-2xl border border-white/20 bg-black/25 shadow-lg aspect-[4/3]"
              >
                <img
                  src={url}
                  alt={`Memory ${idx + 1} for ${cardData.toName}`}
                  loading="lazy"
                  className="w-full h-full object-cover"
                />
              </motion.div>
            ))}
          </div>
        )}

        {/* Personal Message */}
        <p className="text-[15px] sm:text-base md:text-[17px] leading-relaxed whitespace-pre-line text-white/90 font-light text-center">
          {cardData.message}
        </p>

        <p
          className="mt-7 text-center font-script text-3xl sm:text-4xl"
          style={{ color: preset.accentColor }}
        >
          — {cardData.fromName || 'Priyanshu'}
        </p>

        {/* Shared EmailJS Reply Form */}
        <ReplyForm recipientName={cardData.toName} accentColor={preset.accentColor} />
      </motion.article>
    </div>
  );
}
