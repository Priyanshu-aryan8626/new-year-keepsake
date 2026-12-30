import { ANIMATION_PRESETS } from '../components/animations/presets.js';

const CARD_COUNT_KEY = 'newyear_card_count';
const RECENT_LINKS_KEY = 'newyear_recent_links';
const PEOPLE_PER_ANIMATION = 3;

function readCardCount() {
  try {
    const raw = Number(localStorage.getItem(CARD_COUNT_KEY) || '0');
    return Number.isFinite(raw) && raw >= 0 ? Math.floor(raw) : 0;
  } catch {
    return 0;
  }
}

/**
 * Computes the auto-assigned animation preset based on the 3-people-per-animation rule.
 * @param {Array} presets
 * @returns {{ preset: object, currentCount: number, usedInCurrentBatch: number }}
 */
export function getNextRotationPreset(presets = ANIMATION_PRESETS) {
  const currentCount = readCardCount();
  const presetIndex = Math.floor(currentCount / PEOPLE_PER_ANIMATION) % presets.length;
  const usedInCurrentBatch = (currentCount % PEOPLE_PER_ANIMATION) + 1;

  return {
    preset: presets[presetIndex] ?? presets[0],
    currentCount,
    usedInCurrentBatch,
  };
}

/**
 * Increments the local card counter after generating a shareable link.
 */
export function incrementCardCount() {
  const next = readCardCount() + 1;
  try {
    localStorage.setItem(CARD_COUNT_KEY, String(next));
  } catch {
    // Ignore storage quota errors gracefully
  }
  return next;
}

/**
 * URL-safe base64 encoder supporting full Unicode (emojis, Hindi/Hinglish, etc.).
 */
export function encodeCardData(data) {
  const json = JSON.stringify(data);
  const bytes = new TextEncoder().encode(json);
  let binary = '';
  for (let i = 0; i < bytes.length; i += 1) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

/**
 * URL-safe base64 decoder matching encodeCardData.
 */
export function decodeCardData(encoded) {
  if (!encoded || typeof encoded !== 'string') return null;
  try {
    let base64 = encoded.replace(/-/g, '+').replace(/_/g, '/');
    while (base64.length % 4 !== 0) {
      base64 += '=';
    }
    const binary = atob(base64);
    const bytes = Uint8Array.from(binary, (char) => char.charCodeAt(0));
    const json = new TextDecoder().decode(bytes);
    const parsed = JSON.parse(json);
    if (!parsed || typeof parsed !== 'object') return null;
    return parsed;
  } catch {
    return null;
  }
}

/**
 * Recent links persistence helpers for CreatorDashboard.
 */
export function getRecentLinks() {
  try {
    const raw = localStorage.getItem(RECENT_LINKS_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function saveRecentLink(entry) {
  const existing = getRecentLinks();
  const updated = [entry, ...existing.filter((item) => item.url !== entry.url)].slice(0, 20);
  try {
    localStorage.setItem(RECENT_LINKS_KEY, JSON.stringify(updated));
  } catch {
    // Ignore storage errors
  }
  return updated;
}
