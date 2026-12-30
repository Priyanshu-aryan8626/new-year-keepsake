import { motion } from 'framer-motion';
import { Heart } from 'lucide-react';

/**
 * Editable timeline milestones (2021–2027).
 * Update any title, message, or quote here anytime.
 */
const MILESTONES = [
  {
    year: '2021',
    title: 'The Beginning',
    message:
      'Pehli baar dekha tha tumhe, aur bina jaane dil ne apna faisla kar liya tha. Kuch mulaqatein shayad zindagi bhar ke liye kaafi hoti hain.',
  },
  {
    year: '2022',
    title: 'The Quiet Admiration',
    message:
      'Tumhari hansi, tumhari sadgi… main har din bas yehi sochta raha ki koi itna khoobsurat aur itna saaf-dil kaise ho sakta hai.',
  },
  {
    year: '2023',
    title: 'Distance & Longing',
    message:
      'Baatein kam hui, faasle badhe, par dil mein tumhari jagah ek inch bhi kam nahi hui.',
    quote: "'Chup reh kar bhi jo nibhai jaye, woh mohabbat kuch aur hi hoti hai.'",
  },
  {
    year: '2024',
    title: 'Still Choosing You',
    message:
      'Sabne kaha aage badh jao, par dil ko samjhana itna aasaan nahi tha. Mere liye tum sirf ek pasand nahi thi, meri aadat aur meri dua ban chuki thi.',
  },
  {
    year: '2025',
    title: 'Unspoken Promises',
    message:
      'Tumhari khushi meri duaon mein sabse pehle rahi. Chaahe saath ho ya na ho, maine tumhe har din poore dil se chaha.',
  },
  {
    year: '2026',
    title: 'Six Years of Waiting',
    message:
      'Chheh saal beet gaye Radha ji… waqt badal gaya, log badal gaye, par mere dil ki dhadkan aaj bhi sirf tumhare naam se tezz hoti hai.',
  },
  {
    year: '2027',
    title: 'One More New Year',
    message:
      'Aaj phir ek naya saal shuru ho raha hai. Mere liye naya saal tabhi khoobsurat hai jab tum khush raho, hamesha muskurati raho.',
  },
];

export default function Timeline2021To2027() {
  return (
    <section
      id="timeline"
      aria-label="Our Timeline from 2021 to 2027"
      className="relative z-10 max-w-5xl mx-auto px-5 sm:px-8 py-20 sm:py-28"
    >
      {/* Section Heading */}
      <motion.div
        initial={{ opacity: 0, y: 24 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.3 }}
        transition={{ duration: 0.85, ease: 'easeOut' }}
        className="text-center mb-16 sm:mb-20"
      >
        <p className="text-xs sm:text-sm uppercase tracking-[0.32em] text-roseGold-300/90 mb-3">
          Chapter II · Six Years Of Quiet Love
        </p>
        <h2 className="font-script text-5xl sm:text-6xl text-rose-gold-gradient leading-tight">
          2021 → 2027
        </h2>
        <p className="mt-4 max-w-xl mx-auto text-sm sm:text-base text-roseGold-100/80 font-light leading-relaxed">
          Chheh saal, hazaar khamosh duaayein, aur ek dil jo har mod par sirf tumhe hi chunta raha.
        </p>
      </motion.div>

      {/* Vertical Glowing Timeline */}
      <div className="relative">
        {/* Rose-gold vertical rail */}
        <div
          aria-hidden="true"
          className="absolute left-5 md:left-1/2 top-2 bottom-2 w-[2px] md:-translate-x-1/2"
          style={{
            background:
              'linear-gradient(180deg, transparent 0%, rgba(248, 220, 214, 0.75) 8%, rgba(224, 150, 134, 0.85) 50%, rgba(248, 220, 214, 0.75) 92%, transparent 100%)',
            boxShadow: '0 0 18px rgba(224, 150, 134, 0.55)',
          }}
        />

        <div className="space-y-12 sm:space-y-16">
          {MILESTONES.map((item, index) => {
            const isLeft = index % 2 === 0;

            return (
              <div
                key={item.year}
                className={`relative flex items-start md:items-center ${
                  isLeft ? 'md:flex-row' : 'md:flex-row-reverse'
                }`}
              >
                {/* Pulsing Heart Milestone Node */}
                <motion.div
                  initial={{ scale: 0.6, opacity: 0 }}
                  whileInView={{ scale: 1, opacity: 1 }}
                  viewport={{ once: true, amount: 0.4 }}
                  transition={{ duration: 0.6, ease: 'easeOut' }}
                  className="absolute left-5 md:left-1/2 -translate-x-1/2 top-6 md:top-1/2 md:-translate-y-1/2 z-20 flex items-center justify-center"
                >
                  <motion.span
                    aria-hidden="true"
                    animate={{ scale: [1, 1.7, 1], opacity: [0.55, 0, 0.55] }}
                    transition={{
                      duration: 2.8,
                      delay: index * 0.25,
                      repeat: Infinity,
                      ease: 'easeOut',
                    }}
                    className="absolute w-9 h-9 rounded-full border border-roseGold-200/70"
                  />
                  <div className="w-9 h-9 rounded-full bg-gradient-to-br from-[#6e1430] to-[#2e0613] border border-roseGold-200/80 shadow-[0_0_20px_rgba(248,220,214,0.55)] flex items-center justify-center">
                    <Heart className="w-4 h-4 text-roseGold-200 fill-roseGold-300/80" />
                  </div>
                </motion.div>

                {/* Spacer for desktop alternating layout */}
                <div className="hidden md:block md:w-1/2" />

                {/* Milestone Card */}
                <motion.article
                  initial={{ opacity: 0, x: isLeft ? 26 : -26, y: 18 }}
                  whileInView={{ opacity: 1, x: 0, y: 0 }}
                  viewport={{ once: true, amount: 0.25 }}
                  transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
                  className={`w-full md:w-1/2 pl-14 md:pl-0 ${
                    isLeft ? 'md:pr-12 md:text-right' : 'md:pl-12 md:text-left'
                  }`}
                >
                  <div className="group relative rounded-3xl p-6 sm:p-7 border border-roseGold-300/25 bg-[#290613]/55 backdrop-blur-md shadow-[0_18px_46px_rgba(0,0,0,0.4),0_0_24px_rgba(224,150,134,0.08)] hover:border-roseGold-200/45 hover:shadow-[0_22px_54px_rgba(0,0,0,0.48),0_0_32px_rgba(248,220,214,0.16)] transition-all duration-500">
                    <span className="inline-block font-heading text-xs sm:text-sm tracking-[0.28em] uppercase text-roseGold-300/95 mb-1.5">
                      {item.year}
                    </span>

                    <h3 className="font-script text-4xl sm:text-[42px] text-rose-gold-gradient leading-snug mb-3">
                      {item.title}
                    </h3>

                    <p className="text-sm sm:text-[15px] text-roseGold-100/85 font-light leading-relaxed">
                      {item.message}
                    </p>

                    {item.quote && (
                      <p className="mt-3 font-heading italic text-sm sm:text-[15px] text-roseGold-200/95 leading-relaxed">
                        {item.quote}
                      </p>
                    )}
                  </div>
                </motion.article>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
