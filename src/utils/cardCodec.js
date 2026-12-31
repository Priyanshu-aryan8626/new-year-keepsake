import LZString from 'lz-string';
import { decodeCardData as decodeLegacyBase64 } from './linkGenerator.js';

/**
 * Encodes a card payload into a compact URL-safe string using short keys
 * and LZ-String compression.
 */
export function encodeCardPayload(data) {
  const compact = {
    t: data.toName,
    f: data.fromName,
    m: data.message,
  };

  if (Array.isArray(data.images) && data.images.length > 0) {
    compact.p = data.images;
  }
  if (data.presetId) {
    compact.a = data.presetId;
  }
  if (data.vibe || data.gender) {
    compact.g = data.vibe || data.gender;
  }

  return LZString.compressToEncodedURIComponent(JSON.stringify(compact));
}

function normalizePayload(raw) {
  if (!raw || typeof raw !== 'object') return null;

  // Compact lz-string schema
  if ('t' in raw || 'm' in raw) {
    const toName = typeof raw.t === 'string' ? raw.t : raw.toName;
    const message = typeof raw.m === 'string' ? raw.m : raw.message;
    if (!toName || !message) return null;

    return {
      toName,
      fromName: typeof raw.f === 'string' ? raw.f : raw.fromName || 'Priyanshu',
      message,
      images: Array.isArray(raw.p) ? raw.p.filter(Boolean) : Array.isArray(raw.images) ? raw.images.filter(Boolean) : [],
      presetId: raw.a || raw.presetId,
      vibe: raw.g || raw.vibe,
    };
  }

  // Legacy full-key schema
  if (raw.toName && raw.message) {
    return {
      toName: raw.toName,
      fromName: raw.fromName || 'Priyanshu',
      message: raw.message,
      images: Array.isArray(raw.images) ? raw.images.filter(Boolean) : [],
      presetId: raw.presetId,
      vibe: raw.vibe,
    };
  }

  return null;
}

/**
 * Decodes a card URL parameter.
 * Tries LZ-String decompression first, then falls back to the legacy base64/JSON decoder
 * so older shared links never break.
 */
export function decodeCardPayload(encoded) {
  if (!encoded || typeof encoded !== 'string') return null;

  // 1. Try compact LZ-String payload
  try {
    const decompressed = LZString.decompressFromEncodedURIComponent(encoded);
    if (decompressed) {
      const parsed = JSON.parse(decompressed);
      const normalized = normalizePayload(parsed);
      if (normalized) return normalized;
    }
  } catch {
    // Fall through to legacy decoder
  }

  // 2. Fallback to legacy URL-safe base64 JSON payload
  const legacy = decodeLegacyBase64(encoded);
  return normalizePayload(legacy);
}
