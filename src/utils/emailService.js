import emailjs from '@emailjs/browser';

// Set these in a .env file (recommended) or replace the placeholder defaults below.
export const EMAILJS_CONFIG = {
  SERVICE_ID: import.meta.env.VITE_EMAILJS_SERVICE_ID || 'YOUR_EMAILJS_SERVICE_ID',
  TEMPLATE_ID: import.meta.env.VITE_EMAILJS_TEMPLATE_ID || 'YOUR_EMAILJS_TEMPLATE_ID',
  PUBLIC_KEY: import.meta.env.VITE_EMAILJS_PUBLIC_KEY || 'YOUR_EMAILJS_PUBLIC_KEY',
};

function isPlaceholder(value) {
  if (!value) return true;
  const normalized = value.trim().toLowerCase();
  return normalized.startsWith('your_') || normalized.endsWith('_here');
}

export function isEmailJSConfigured() {
  const { SERVICE_ID, TEMPLATE_ID, PUBLIC_KEY } = EMAILJS_CONFIG;
  return !isPlaceholder(SERVICE_ID) && !isPlaceholder(TEMPLATE_ID) && !isPlaceholder(PUBLIC_KEY);
}

/**
 * Send a reply message directly to your email via EmailJS.
 * Returns { ok, simulated, error } so UI handles live and placeholder modes gracefully.
 *
 * @param {{ senderName: string, sourcePage?: string, message: string }} payload
 */
export async function sendReplyEmail({ senderName, sourcePage = '/radhaji', message }) {
  const { SERVICE_ID, TEMPLATE_ID, PUBLIC_KEY } = EMAILJS_CONFIG;

  if (!isEmailJSConfigured()) {
    // Graceful non-breaking simulation when EmailJS keys haven't been added yet.
    return {
      ok: true,
      simulated: true,
      error: null,
    };
  }

  try {
    await emailjs.send(
      SERVICE_ID,
      TEMPLATE_ID,
      {
        from_name: senderName,
        sender_name: senderName,
        source_page: sourcePage,
        message,
      },
      { publicKey: PUBLIC_KEY }
    );

    return {
      ok: true,
      simulated: false,
      error: null,
    };
  } catch (err) {
    return {
      ok: false,
      simulated: false,
      error: err?.text || err?.message || 'Could not send your message right now.',
    };
  }
}
