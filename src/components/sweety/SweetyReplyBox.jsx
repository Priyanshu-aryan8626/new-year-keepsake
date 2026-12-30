import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Heart, Loader2, Send } from 'lucide-react';
import { sendReplyEmail } from '../../utils/emailService.js';

const GENERIC_REPLIES = new Set([
  'happy new year',
  'happy new year you too',
  'happy new year u too',
  'happy new year to you too',
  'happy new year same to you',
  'same to you',
  'same 2 u',
  'you too',
  'u too',
  'hny',
  'hny same to you',
  'hny you too',
  'hny u too',
  'happy new year 2027',
  'happy new year 2027 you too',
  'happy new year 2027 same to you',
]);

function normalizeText(value) {
  return value
    .toLowerCase()
    .replace(/[^\w\s]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

export default function SweetyReplyBox() {
  const [message, setMessage] = useState('');
  const [nudge, setNudge] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const [isSending, setIsSending] = useState(false);
  const [sentState, setSentState] = useState(null); // { simulated: boolean }

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMsg('');
    setNudge('');

    const trimmed = message.trim();
    if (!trimmed) {
      setNudge('Take your time—write a few words whenever your heart feels ready.');
      return;
    }

    const normalized = normalizeText(trimmed);
    if (GENERIC_REPLIES.has(normalized)) {
      setNudge(
        'Please, not just a formality—a few real words from your heart mean the world.'
      );
      return;
    }

    setIsSending(true);
    const result = await sendReplyEmail({
      senderName: 'Sweetu (Radha ji)',
      sourcePage: '/radhaji',
      message: trimmed,
    });
    setIsSending(false);

    if (result.ok) {
      setSentState({ simulated: Boolean(result.simulated) });
      setMessage('');
    } else {
      setErrorMsg(
        result.error || 'Something went gently wrong while sending. Please try again in a moment.'
      );
    }
  };

  return (
    <section
      id="reply"
      aria-label="Leave a personal note"
      className="relative z-10 max-w-2xl mx-auto px-5 sm:px-8 py-20 sm:py-28"
    >
      <motion.div
        initial={{ opacity: 0, y: 26 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.25 }}
        transition={{ duration: 0.85, ease: [0.22, 1, 0.36, 1] }}
        className="relative rounded-[30px] border border-roseGold-300/30 bg-[#270511]/60 backdrop-blur-xl px-6 py-10 sm:px-10 sm:py-12 shadow-[0_24px_70px_rgba(0,0,0,0.5),0_0_32px_rgba(224,150,134,0.12)]"
      >
        {/* Heartfelt Intro */}
        <div className="text-center mb-8">
          <p className="text-xs uppercase tracking-[0.28em] sm:tracking-[0.32em] text-roseGold-300/85 mb-3">
            Chapter VII · Just Between Us
          </p>
          <h2 className="font-script text-5xl sm:text-[54px] text-rose-gold-gradient leading-tight">
            One Last Thing, Radha ji...
          </h2>
          <p className="mt-4 text-sm sm:text-[15px] text-roseGold-100/90 leading-relaxed font-normal max-w-xl mx-auto">
            Please don&apos;t reply with just &lsquo;Happy New Year, you too.&rsquo; If you ever
            write back, write something real—something personal from yourself, whatever is truly in
            your heart.
          </p>
        </div>

        <AnimatePresence mode="wait">
          {sentState ? (
            <motion.div
              key="reply-sent"
              initial={{ opacity: 0, scale: 0.94, y: 12 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
              className="py-8 text-center flex flex-col items-center"
            >
              <motion.div
                initial={{ scale: 0.6 }}
                animate={{ scale: [1, 1.15, 1] }}
                transition={{ duration: 2.2, repeat: Infinity, ease: 'easeInOut' }}
                className="w-16 h-16 rounded-full flex items-center justify-center bg-gradient-to-br from-[#6e1430] to-[#340717] border border-roseGold-200/70 shadow-[0_0_32px_rgba(248,220,214,0.45)] mb-6"
              >
                <Heart className="w-7 h-7 text-roseGold-100 fill-roseGold-200/85" />
              </motion.div>

              <p className="font-heading italic text-xl sm:text-2xl text-roseGold-100 max-w-md leading-relaxed">
                Your words reached my heart. Thank you for being honest with me.
              </p>

              {sentState.simulated && (
                <p className="mt-5 text-xs text-roseGold-200/75 bg-velvet-800/70 border border-roseGold-300/25 rounded-xl px-4 py-2.5 max-w-md leading-relaxed">
                  Preview mode: EmailJS keys are still placeholders, so no email was actually sent
                  yet. Add <code className="text-roseGold-100">VITE_EMAILJS_SERVICE_ID</code>,{' '}
                  <code className="text-roseGold-100">VITE_EMAILJS_TEMPLATE_ID</code>, and{' '}
                  <code className="text-roseGold-100">VITE_EMAILJS_PUBLIC_KEY</code> to activate
                  live delivery.
                </p>
              )}

              <button
                type="button"
                onClick={() => setSentState(null)}
                className="mt-6 min-h-[44px] px-4 text-xs uppercase tracking-[0.24em] text-roseGold-300/80 hover:text-roseGold-100 transition"
              >
                Write another note
              </button>
            </motion.div>
          ) : (
            <motion.form
              key="reply-form"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onSubmit={handleSubmit}
              className="space-y-4"
              noValidate
            >
              <label htmlFor="sweety-reply-textarea" className="sr-only">
                Your personal message
              </label>
              <textarea
                id="sweety-reply-textarea"
                rows={5}
                value={message}
                onChange={(e) => {
                  setMessage(e.target.value);
                  if (nudge) setNudge('');
                  if (errorMsg) setErrorMsg('');
                }}
                placeholder="Write whatever you truly feel… no formalities, no pressure."
                className="w-full resize-none rounded-2xl border border-roseGold-300/35 bg-[#1b040c]/60 px-5 py-4 text-sm sm:text-[15px] text-roseGold-100 placeholder:text-roseGold-200/45 leading-relaxed focus:outline-none focus:border-roseGold-200/75 focus:ring-2 focus:ring-roseGold-300/30 transition"
              />

              <AnimatePresence>
                {nudge && (
                  <motion.p
                    key="reply-nudge"
                    initial={{ opacity: 0, y: -6 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -6 }}
                    className="text-xs sm:text-sm font-heading italic text-roseGold-200/95 text-center px-2"
                  >
                    {nudge}
                  </motion.p>
                )}

                {errorMsg && (
                  <motion.p
                    key="reply-error"
                    initial={{ opacity: 0, y: -6 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -6 }}
                    className="text-xs sm:text-sm text-rose-200 text-center px-2"
                  >
                    {errorMsg}
                  </motion.p>
                )}
              </AnimatePresence>

              <div className="pt-2 flex justify-center">
                <motion.button
                  type="submit"
                  disabled={isSending}
                  whileHover={{ scale: isSending ? 1 : 1.03 }}
                  whileTap={{ scale: isSending ? 1 : 0.97 }}
                  className="min-h-[48px] inline-flex items-center gap-2.5 px-8 py-3 rounded-full text-sm sm:text-[15px] font-medium text-velvet-900 bg-rose-gold-gradient shadow-[0_0_28px_rgba(224,150,134,0.45),0_10px_24px_rgba(0,0,0,0.4)] hover:shadow-[0_0_40px_rgba(248,220,214,0.72),0_12px_30px_rgba(0,0,0,0.48)] disabled:opacity-75 transition-all"
                >
                  {isSending ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      <span>Sending gently...</span>
                    </>
                  ) : (
                    <>
                      <Send className="w-4 h-4" />
                      <span>Send From The Heart</span>
                    </>
                  )}
                </motion.button>
              </div>
            </motion.form>
          )}
        </AnimatePresence>
      </motion.div>
    </section>
  );
}
