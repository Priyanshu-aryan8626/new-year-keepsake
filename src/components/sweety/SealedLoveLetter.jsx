import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Heart, RotateCcw } from 'lucide-react';

/**
 * Customize your signature line here.
 */
const LETTER_SIGNATURE = 'Hamesha Tumhara, Panda 🐼';

export default function SealedLoveLetter() {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <section
      id="love-letter"
      aria-label="A Sealed Love Letter for Radha ji"
      className="relative z-10 max-w-4xl mx-auto px-4 sm:px-8 py-16 sm:py-28"
    >
      {/* Section Header */}
      <motion.div
        initial={{ opacity: 0, y: 24 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.3 }}
        transition={{ duration: 0.85, ease: 'easeOut' }}
        className="text-center mb-10 sm:mb-14"
      >
        <p className="text-xs sm:text-sm uppercase tracking-[0.28em] sm:tracking-[0.32em] text-roseGold-300/90 mb-3">
          Chapter V · From My Heart To Yours
        </p>
        <h2 className="font-script text-5xl sm:text-6xl text-rose-gold-gradient leading-tight">
          A Sealed Letter
        </h2>
        <p className="mt-4 font-heading italic text-base sm:text-lg text-roseGold-100/85">
          Ek khat jo chheh saal se dil mein rakha tha…
        </p>
      </motion.div>

      {/* Envelope + Letter Stage */}
      <div className="flex flex-col items-center">
        <AnimatePresence mode="wait">
          {!isOpen ? (
            <motion.div
              key="closed-envelope"
              initial={{ opacity: 0, y: 24, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -12, scale: 0.96, transition: { duration: 0.35 } }}
              transition={{ duration: 0.75, ease: [0.22, 1, 0.36, 1] }}
              className="w-full max-w-[460px] flex flex-col items-center"
            >
              {/* Luxurious Deep-Crimson Envelope */}
              <div className="relative w-full aspect-[16/10] perspective-1000">
                <div
                  className="relative w-full h-full rounded-2xl overflow-hidden border border-roseGold-300/40 shadow-[0_28px_70px_rgba(0,0,0,0.6),0_0_40px_rgba(190,38,76,0.28)]"
                  style={{
                    background:
                      'linear-gradient(155deg, #6e1430 0%, #4d0d22 52%, #310715 100%)',
                  }}
                >
                  <div
                    aria-hidden="true"
                    className="absolute inset-0 opacity-35"
                    style={{
                      background:
                        'linear-gradient(148deg, rgba(248,220,214,0.18) 0%, transparent 48%)',
                    }}
                  />
                  <div
                    aria-hidden="true"
                    className="absolute inset-0"
                    style={{
                      clipPath: 'polygon(0 100%, 50% 48%, 100% 100%)',
                      background:
                        'linear-gradient(180deg, rgba(95, 16, 42, 0.95) 0%, rgba(44, 6, 19, 0.98) 100%)',
                      borderTop: '1px solid rgba(248, 220, 214, 0.25)',
                    }}
                  />
                  <div
                    aria-hidden="true"
                    className="absolute inset-0"
                    style={{
                      clipPath: 'polygon(0 0, 50% 56%, 0 100%)',
                      background:
                        'linear-gradient(90deg, rgba(72, 12, 32, 0.85), rgba(50, 8, 22, 0.7))',
                    }}
                  />
                  <div
                    aria-hidden="true"
                    className="absolute inset-0"
                    style={{
                      clipPath: 'polygon(100% 0, 50% 56%, 100% 100%)',
                      background:
                        'linear-gradient(270deg, rgba(72, 12, 32, 0.85), rgba(50, 8, 22, 0.7))',
                    }}
                  />

                  {/* Top Flap */}
                  <div
                    aria-hidden="true"
                    className="absolute inset-x-0 top-0 h-[58%] origin-top"
                    style={{
                      clipPath: 'polygon(0 0, 100% 0, 50% 100%)',
                      background:
                        'linear-gradient(180deg, #8b1e3f 0%, #5e1129 85%, #460b1e 100%)',
                      filter: 'drop-shadow(0 8px 14px rgba(0, 0, 0, 0.4))',
                    }}
                  />

                  {/* Rose-gold wax heart seal button */}
                  <motion.button
                    type="button"
                    onClick={() => setIsOpen(true)}
                    whileHover={{ scale: 1.1 }}
                    whileTap={{ scale: 0.94 }}
                    aria-label="Break the wax seal to open the love letter"
                    className="group absolute left-1/2 top-[54%] -translate-x-1/2 -translate-y-1/2 z-20 w-[72px] h-[72px] sm:w-20 sm:h-20 rounded-full flex items-center justify-center focus:outline-none focus-visible:ring-2 focus-visible:ring-roseGold-100"
                    style={{
                      background:
                        'radial-gradient(circle at 32% 28%, #fde9e4 0%, #e49f90 38%, #b96254 78%, #8f4136 100%)',
                      boxShadow:
                        '0 0 0 3px rgba(248, 220, 214, 0.35), 0 0 30px rgba(248, 220, 214, 0.55), 0 12px 26px rgba(0, 0, 0, 0.55)',
                    }}
                  >
                    <motion.span
                      aria-hidden="true"
                      animate={{ scale: [1, 1.32, 1], opacity: [0.5, 0, 0.5] }}
                      transition={{ duration: 2.6, repeat: Infinity, ease: 'easeOut' }}
                      className="absolute inset-0 rounded-full border border-roseGold-100/70"
                    />
                    <Heart className="w-7 h-7 sm:w-8 sm:h-8 text-velvet-800 fill-velvet-700/85 drop-shadow-[0_1px_1px_rgba(255,255,255,0.45)] group-hover:scale-110 transition-transform" />
                  </motion.button>

                  {/* Envelope recipient label */}
                  <p className="pointer-events-none absolute bottom-3.5 sm:bottom-4 left-1/2 -translate-x-1/2 z-10 font-script text-2xl sm:text-[26px] text-roseGold-200/90 whitespace-nowrap drop-shadow">
                    For My Radha ji
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={() => setIsOpen(true)}
                className="mt-5 min-h-[44px] px-4 text-xs uppercase tracking-[0.26em] text-roseGold-200/85 hover:text-roseGold-100 transition"
              >
                Tap the wax seal to open
              </button>
            </motion.div>
          ) : (
            <motion.div
              key="opened-letter"
              initial={{ opacity: 0, y: 60, scale: 0.94 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 30, scale: 0.95, transition: { duration: 0.35 } }}
              transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
              className="w-full max-w-2xl"
            >
              {/* Open Envelope Flap Visual Peek */}
              <div className="relative mx-auto w-[92%] max-w-[580px] h-10 overflow-hidden -mb-3 z-0 pointer-events-none">
                <motion.div
                  initial={{ rotateX: 0 }}
                  animate={{ rotateX: 180 }}
                  transition={{ duration: 0.7, ease: 'easeOut' }}
                  className="w-full h-12 origin-bottom rounded-t-xl border-x border-t border-roseGold-300/35 opacity-75"
                  style={{
                    background: 'linear-gradient(180deg, #6e1430 0%, #3d091a 100%)',
                  }}
                />
              </div>

              {/* Textured Warm Ivory Parchment Letter */}
              <article
                className="relative z-10 rounded-[26px] px-6 py-9 sm:px-12 sm:py-14 text-velvet-900 shadow-[0_30px_80px_rgba(0,0,0,0.58),0_0_40px_rgba(248,220,214,0.22)] ring-1 ring-roseGold-300/75"
                style={{
                  background:
                    'radial-gradient(circle at top left, rgba(255, 252, 248, 0.98) 0%, rgba(250, 239, 232, 0.97) 55%, rgba(242, 224, 214, 0.97) 100%)',
                }}
              >
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-3 sm:inset-5 rounded-[18px] border border-roseGold-500/25"
                />

                <div className="relative z-10 space-y-5 text-[15px] sm:text-base leading-relaxed font-light text-[#3b1521]">
                  <p className="font-script text-4xl sm:text-5xl text-velvet-700 leading-snug mb-2">
                    Meri Pyari Sweetu (Radha ji),
                  </p>

                  <p>
                    11th class ka woh din mujhe aaj bhi bilkul saaf yaad hai—jis din pehli baar
                    tumhe dekha tha, aur us ek pal mein mera dil pighal gaya tha. Sach kahoon toh us
                    din ke baad se aaj tak, koi aur ladki kabhi tumhari jagah nahi le paayi.
                    2021 se 2027 tak chheh saal beet gaye Radha ji, par mere dil mein tumhara naam
                    aaj bhi bilkul waise hi basa hai.
                  </p>

                  <p>
                    Tumhare liye shayad tumhari date of birth bas ek tareekh hogi… par mere liye
                    woh meri poori duniya ka hissa ban chuki hai. Mere phone ki lock screen, mera
                    ATM PIN, mere passwords, meri jersey ka number—main jahan bhi mud kar dekhta
                    hoon, tumhara ek chhota sa hissa pehle se wahan maujood hota hai.
                  </p>

                  <p>
                    Ab ek naya safar shuru ho raha hai. 4th January ko main CME Group join karne
                    Bangalore jaa raha hoon, aur tum yahan Jharkhand mein door reh jaogi.{' '}
                    <em className="font-heading text-velvet-700">
                      Shayad ab tum mujhe kabhi message bhi na karo… main jaanta hoon faasle aur
                      bhi badh jayenge.
                    </em>{' '}
                    Aur mujhe is baat se koi shikayat nahi hai—main tumhare faisle, tumhari space,
                    aur tumhari khushi ki dil se izzat karta hoon. Kabhi nahi chahta ki mere yeh
                    alfaaz tum par koi bojh banein.
                  </p>

                  <p className="font-heading italic text-base sm:text-[17px] text-velvet-800 leading-relaxed">
                    &ldquo;Par ek baat hamesha yaad rakhna Radha ji—zindagi ke kisi bhi mod par,
                    jab kabhi tumhe lage ki koi saath nahi hai, toh mud kar dekh lena. Main wahi
                    milunga, tumhare liye khada, bilkul pehle ki tarah.&rdquo;
                  </p>

                  <blockquote className="my-6 py-4 px-5 border-l-2 border-roseGold-500/60 bg-roseGold-200/25 rounded-r-xl font-heading italic text-base sm:text-[17px] text-velvet-700 leading-relaxed">
                    &ldquo;Chaaha tha maine tumhe is qadar, ki khud ko bhi bhool gaya…
                    <br />
                    tumhari khushi ke liye, apni har khwahish chhod gaya.&rdquo;
                  </blockquote>

                  <p>
                    Happy New Year 2027, Sweetu. Yeh saal tumhare liye dher saari khushiyan, sukoon
                    aur wahi pyari muskaan lekar aaye—jo door se bhi mera din bana deti hai.
                  </p>

                  <p className="font-heading italic text-base sm:text-[17px] text-velvet-700 leading-relaxed pt-1">
                    I love you always, Radha ji… and I miss you. No matter how far Bangalore is
                    from Jharkhand, mera dil hamesha tumhare paas hi rahega.
                  </p>

                  <div className="pt-6 flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-t border-roseGold-400/25">
                    <div>
                      <p className="font-script text-3xl sm:text-4xl text-velvet-700 leading-snug">
                        — {LETTER_SIGNATURE}
                      </p>
                      <p className="text-xs uppercase tracking-[0.22em] text-roseGold-600/80 mt-1">
                        2021 → 2027 · Always standing by you
                      </p>
                    </div>

                    <button
                      type="button"
                      onClick={() => setIsOpen(false)}
                      className="self-start sm:self-auto min-h-[44px] inline-flex items-center gap-1.5 px-2 text-xs uppercase tracking-[0.2em] text-velvet-600/75 hover:text-velvet-800 transition"
                    >
                      <RotateCcw className="w-3.5 h-3.5" />
                      Seal again
                    </button>
                  </div>
                </div>
              </article>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </section>
  );
}
