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
    <div className="mt-8 pt-6 border-t border-white/15">
      <h3 className="font-heading text-lg sm:text-xl text-white/95 mb-1">
        Send a reply back
      </h3>
      <p className="text-xs sm:text-sm text-white/75 mb-4 leading-relaxed">
        Please don&apos;t just reply &apos;Happy New Year&apos; back—write something real from
        yourself, even a short memory or thought.
      </p>

      <AnimatePresence mode="wait">
        {sentState ? (
          <motion.div
            key="friend-reply-sent"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            className="rounded-2xl border border-white/20 bg-white/10 backdrop-blur-md p-5 text-center"
          >
            <CheckCircle2
              className="w-8 h-8 mx-auto mb-2.5"
              style={{ color: accentColor }}
            />
            <p className="text-sm sm:text-base text-white/95 font-medium">
              Sent! Thank you for replying.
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
              className="mt-4 text-xs uppercase tracking-[0.2em] text-white/70 hover:text-white transition"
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
            className="space-y-3"
            noValidate
          >
            <input
              type="text"
              value={senderName}
              onChange={(e) => setSenderName(e.target.value)}
              placeholder="Your name"
              className="w-full rounded-xl border border-white/20 bg-black/25 px-4 py-2.5 text-sm text-white placeholder:text-white/45 focus:outline-none focus:border-white/45 transition"
            />
            <textarea
              rows={3}
              value={message}
              onChange={(e) => {
                setMessage(e.target.value);
                if (error) setError('');
              }}
              placeholder="Write your New Year wish or reply..."
              className="w-full resize-none rounded-xl border border-white/20 bg-black/25 px-4 py-3 text-sm text-white placeholder:text-white/45 focus:outline-none focus:border-white/45 transition"
            />

            {error && <p className="text-xs text-rose-200">{error}</p>}

            <button
              type="submit"
              disabled={isSending}
              className="inline-flex items-center justify-center gap-2 px-6 py-2.5 rounded-full text-sm font-medium text-slate-950 transition hover:opacity-90 disabled:opacity-70"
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
            </button>
          </motion.form>
        )}
      </AnimatePresence>
    </div>
  );
}
