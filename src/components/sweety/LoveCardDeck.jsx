import { useState } from 'react';
import { motion } from 'framer-motion';
import { Heart, RotateCcw, Sparkles } from 'lucide-react';

/**
 * Editable 3D Love Card Deck for Sweetu (Radha ji).
 */
const LOVE_CARDS = [
  {
    id: 'card-1',
    number: 1,
    title: 'Class 11th',
    text: '11th class ka woh din jab maine pehli baar tumhe dekha tha… mera dil wahi pighal gaya tha. Us din ke baad se aaj tak, koi aur ladki tumhari jagah kabhi nahi le paayi.',
  },
  {
    id: 'card-2',
    number: 2,
    title: 'Tumhari Tareekh',
    text: 'Tumhari Date of Birth mere liye bas ek tareekh nahi hai Sweetu—mera ATM PIN, phone ki lock screen, mere passwords, aur meri jersey number… har jagah sirf tum hi ho.',
  },
  {
    id: 'card-3',
    number: 3,
    title: 'Tumhari Muskaan',
    text: 'Tumhari muskaan dekhte hi mere saare thake hue din khoobsurat ho jaate hain. Kasam se, tum bina koshish kiye bhi duniya ki sabse pyari insaan ho.',
  },
  {
    id: 'card-4',
    number: 4,
    title: 'Radha Ji',
    text: "Tumhe 'Radha ji' isliye kehta hoon kyunki mere liye tum sirf ek naam nahi ho—tum meri sabse paak, sabse khoobsurat ehsaas ho.",
  },
  {
    id: 'card-5',
    number: 5,
    title: 'Meri Dua',
    text: 'Har raat sone se pehle aur har subah uthne ke baad, ek hi khayal rehta hai—kaash tum hamesha khush raho, chaahe meri jagah kahin bhi ho.',
  },
  {
    id: 'card-6',
    number: 6,
    title: '2027',
    text: '6 saal ho gaye hain… ab chahe Jharkhand se Bangalore ki kitni bhi doori ho, agar koi pooche ki mujhe kya chahiye, toh mera jawab aaj bhi wahi hai: sirf tum.',
  },
];

function FlipCard({ card, index, isFlipped, onToggle }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 28 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.2 }}
      transition={{ duration: 0.75, delay: (index % 3) * 0.1, ease: [0.22, 1, 0.36, 1] }}
      className="perspective-1000 h-[310px] sm:h-[335px]"
    >
      <motion.button
        type="button"
        onClick={onToggle}
        aria-pressed={isFlipped}
        aria-label={
          isFlipped ? `Flip back ${card.title}` : `Tap to open card ${card.number}: ${card.title}`
        }
        animate={{ rotateY: isFlipped ? 180 : 0 }}
        transition={{ duration: 0.75, ease: [0.23, 1, 0.32, 1] }}
        whileHover={{ y: -4 }}
        whileTap={{ scale: 0.985 }}
        className="relative w-full h-full preserve-3d cursor-pointer text-center focus:outline-none focus-visible:ring-2 focus-visible:ring-roseGold-200 rounded-3xl"
      >
        {/* Front Face */}
        <div
          className="absolute inset-0 backface-hidden rounded-3xl border border-roseGold-300/40 flex flex-col items-center justify-center p-6 sm:p-7 shadow-[0_18px_46px_rgba(0,0,0,0.45),0_0_24px_rgba(224,150,134,0.16)] overflow-hidden"
          style={{
            background:
              'linear-gradient(155deg, rgba(110, 20, 48, 0.62) 0%, rgba(57, 8, 24, 0.78) 55%, rgba(33, 4, 14, 0.88) 100%)',
            backdropFilter: 'blur(12px)',
          }}
        >
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-3 rounded-2xl border border-roseGold-200/18"
          />

          <div className="relative z-10 flex flex-col items-center">
            <div className="w-12 h-12 rounded-full bg-roseGold-300/10 border border-roseGold-200/45 flex items-center justify-center mb-5 shadow-[0_0_20px_rgba(248,220,214,0.28)]">
              <Heart className="w-5 h-5 text-roseGold-200 fill-roseGold-300/40" />
            </div>

            <span className="text-[11px] uppercase tracking-[0.26em] text-roseGold-300/85 mb-2">
              Tap to open · {card.number}
            </span>

            <h3 className="font-script text-4xl sm:text-[42px] text-rose-gold-gradient leading-snug">
              {card.title}
            </h3>

            <span className="mt-5 inline-flex items-center gap-1.5 text-xs text-roseGold-200/75">
              <Sparkles className="w-3.5 h-3.5 text-roseGold-300" />
              Touch to reveal
            </span>
          </div>
        </div>

        {/* Back Face */}
        <div
          className="absolute inset-0 backface-hidden rotate-y-180 rounded-3xl border border-roseGold-200/60 flex flex-col items-center justify-between p-6 sm:p-7 shadow-[0_22px_54px_rgba(0,0,0,0.55),0_0_32px_rgba(248,220,214,0.24)] overflow-hidden"
          style={{
            background:
              'linear-gradient(160deg, rgba(253, 245, 243, 0.96) 0%, rgba(248, 226, 220, 0.95) 100%)',
          }}
        >
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-3 rounded-2xl border border-roseGold-500/25"
          />

          <div className="relative z-10 w-full flex items-center justify-between text-[11px] uppercase tracking-[0.2em] text-velvet-600/70 px-1">
            <span>{card.title}</span>
            <Heart className="w-3.5 h-3.5 text-velvet-500/80 fill-velvet-500/30" />
          </div>

          <p className="relative z-10 font-heading italic text-[14.5px] sm:text-[15.5px] text-velvet-800 leading-relaxed my-auto px-1">
            &ldquo;{card.text}&rdquo;
          </p>

          <span className="relative z-10 inline-flex items-center gap-1.5 text-[11px] uppercase tracking-[0.2em] text-roseGold-600/85">
            <RotateCcw className="w-3 h-3" />
            Tap to fold back
          </span>
        </div>
      </motion.button>
    </motion.div>
  );
}

export default function LoveCardDeck() {
  const [flippedIds, setFlippedIds] = useState({});

  const toggleCard = (id) => {
    setFlippedIds((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  return (
    <section
      id="love-cards"
      aria-label="Reasons My Heart Chose Radha ji"
      className="relative z-10 max-w-6xl mx-auto px-4 sm:px-8 py-16 sm:py-28"
    >
      <motion.div
        initial={{ opacity: 0, y: 24 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.3 }}
        transition={{ duration: 0.85, ease: 'easeOut' }}
        className="text-center mb-12 sm:mb-16"
      >
        <p className="text-xs sm:text-sm uppercase tracking-[0.28em] sm:tracking-[0.32em] text-roseGold-300/90 mb-3">
          Chapter IV · Six Little Truths
        </p>
        <h2 className="font-script text-5xl sm:text-6xl text-rose-gold-gradient leading-tight">
          Kuch Baatein Dil Ki
        </h2>
        <p className="mt-4 max-w-xl mx-auto text-sm sm:text-base text-roseGold-100/80 font-light leading-relaxed">
          Tap any card to turn it over—every word here is just a small piece of what my heart has
          quietly held for Radha ji.
        </p>
      </motion.div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-8">
        {LOVE_CARDS.map((card, index) => (
          <FlipCard
            key={card.id}
            card={card}
            index={index}
            isFlipped={Boolean(flippedIds[card.id])}
            onToggle={() => toggleCard(card.id)}
          />
        ))}
      </div>
    </section>
  );
}
