import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { CheckCircle2, Loader2, Send } from 'lucide-react';
import { sendReplyEmail } from '../../utils/emailService.js';

const GENERIC_REPLIES = new Set([
  'happy new year',
  'happy new year too',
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
  'happy new year 2027 too',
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

export default function ReplyForm({
  recipientName = 'Friend',
  accentColor = '#93c5fd',
}) {
  const [senderName, setSenderName] = useState(recipientName === 'Friend' ? '' : recipientName);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [isSending, setIsSending] = useState(false);
  const [sentState, setSentState] = useState(null);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    const trimmedMsg = message.trim();
    const trimmedName = (senderName || recipientName || 'Friend').trim();

    if (!trimmedMsg) {
      setError('Write a short message before sending.');
      return;
    }

    if (GENERIC_REPLIES.has(normalizeText(trimmedMsg))) {
      setError(
        'Please share a real line or memory—even a short personal note means a lot more than a formality.'
      );
      return;
    }

    setIsSending(true);
    const result = await sendReplyEmail({
      senderName: trimmedName,
      sourcePage: `/card/${recipientName}`,
      message: trimmedMsg,
    });
    setIsSending(false);

    if (result.ok) {
      setSentState({ simulated: Boolean(result.simulated) });
      setMessage('');
    } else {
      setError(result.error || 'Could not send your reply right now. Please try again.');
    }
  };

  return (
    <div className="rounded-[26px] border border-white/18 bg-black/30 backdrop-blur-xl p-6 sm:p-8 shadow-[0_20px_55px_rgba(0,0,0,0.45)]">
      <div className="text-center mb-5">
        <p
          className="text-[11px] uppercase tracking-[0.28em] mb-2 opacity-85"
          style={{ color: accentColor }}
        >
          Write Back
        </p>
        <h3 className="font-heading text-xl sm:text-2xl text-white font-semibold mb-2">
          Send a reply back
        </h3>
        <p className="text-xs sm:text-sm text-white/80 leading-relaxed max-w-md mx-auto">
          Please don&apos;t just reply &apos;Happy New Year&apos; back—write something real from
          yourself, even a short memory or thought.
        </p>
      </div>

      <AnimatePresence mode="wait">
        {sentState ? (
          <motion.div
            key="friend-reply-sent"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            className="rounded-2xl border border-white/20 bg-white/10 backdrop-blur-md p-6 text-center"
          >
            <CheckCircle2
              className="w-9 h-9 mx-auto mb-3"
              style={{ color: accentColor }}
            />
            <p className="text-sm sm:text-base text-white/95 font-medium">
              Sent! Thank you for replying with something real.
            </p>
            {sentState.simulated && (
              <p className="mt-2.5 text-xs text-white/65 leading-relaxed">
                Preview mode: EmailJS keys are still placeholders. Set{' '}
                <code className="text-white/90">VITE_EMAILJS_SERVICE_ID</code>,{' '}
                <code className="text-white/90">VITE_EMAILJS_TEMPLATE_ID</code>, and{' '}
                <code className="text-white/90">VITE_EMAILJS_PUBLIC_KEY</code> for live email
                delivery.
              </p>
            )}
            <button
              type="button"
              onClick={() => setSentState(null)}
              className="mt-4 min-h-[44px] px-4 text-xs uppercase tracking-[0.2em] text-white/75 hover:text-white transition"
            >
              Send another note
            </button>
          </motion.div>
        ) : (
          <motion.form
            key="friend-reply-form"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onSubmit={handleSubmit}
            className="space-y-3.5"
            noValidate
          >
            <input
              type="text"
              value={senderName}
              onChange={(e) => setSenderName(e.target.value)}
              placeholder="Your name"
              className="w-full min-h-[44px] rounded-xl border border-white/20 bg-black/30 px-4 py-2.5 text-sm sm:text-[15px] text-white placeholder:text-white/45 focus:outline-none focus:border-white/50 transition"
            />
            <textarea
              rows={4}
              value={message}
              onChange={(e) => {
                setMessage(e.target.value);
                if (error) setError('');
              }}
              placeholder="Write your New Year wish, memory, or honest thought..."
              className="w-full resize-none rounded-xl border border-white/20 bg-black/30 px-4 py-3 text-sm sm:text-[15px] text-white placeholder:text-white/45 focus:outline-none focus:border-white/50 leading-relaxed transition"
            />

            {error && (
              <p className="text-xs sm:text-sm text-rose-200 text-center leading-relaxed px-1">
                {error}
              </p>
            )}

            <div className="pt-1 flex justify-center">
              <motion.button
                type="submit"
                disabled={isSending}
                whileHover={{ scale: isSending ? 1 : 1.03 }}
                whileTap={{ scale: isSending ? 1 : 0.97 }}
                className="w-full sm:w-auto min-h-[48px] inline-flex items-center justify-center gap-2 px-8 py-2.5 rounded-full text-sm sm:text-[15px] font-medium text-slate-950 shadow-lg transition hover:opacity-95 disabled:opacity-70"
                style={{ backgroundColor: accentColor }}
              >
                {isSending ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>Sending...</span>
                  </>
                ) : (
                  <>
                    <Send className="w-4 h-4" />
                    <span>Send Reply</span>
                  </>
                )}
              </motion.button>
            </div>
          </motion.form>
        )}
      </AnimatePresence>
    </div>
  );
}
