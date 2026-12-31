import { useEffect, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  AlertTriangle,
  Check,
  ChevronDown,
  Copy,
  ExternalLink,
  ImagePlus,
  Link2,
  Loader2,
  Plus,
  Sparkles,
  Upload,
  X,
} from 'lucide-react';
import {
  getPresetById,
  getPresetsByVibe,
} from '../components/animations/presets.js';
import {
  encodeCardData,
  getNextRotationPreset,
  getRecentLinks,
  incrementCardCount,
  saveRecentLink,
} from '../utils/linkGenerator.js';

const MAX_IMAGE_DIM = 720;
const JPEG_QUALITY = 0.72;
const LONG_URL_WARNING_THRESHOLD = 24000;

/**
 * Compresses an uploaded image client-side via HTML5 Canvas so it fits
 * neatly inside a shareable URL without any backend or file hosting.
 */
function compressImageFile(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Could not read selected image.'));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error('Unsupported or corrupted image file.'));
      img.onload = () => {
        let { width, height } = img;
        if (width > MAX_IMAGE_DIM || height > MAX_IMAGE_DIM) {
          if (width >= height) {
            height = Math.round((height * MAX_IMAGE_DIM) / width);
            width = MAX_IMAGE_DIM;
          } else {
            width = Math.round((width * MAX_IMAGE_DIM) / height);
            height = MAX_IMAGE_DIM;
          }
        }

        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          reject(new Error('Canvas compression unavailable on this device.'));
          return;
        }
        ctx.drawImage(img, 0, 0, width, height);
        const dataUrl = canvas.toDataURL('image/jpeg', JPEG_QUALITY);
        resolve(dataUrl);
      };
      img.src = reader.result;
    };
    reader.readAsDataURL(file);
  });
}

export default function CreatorDashboard() {
  const fileInputRef = useRef(null);

  const [vibe, setVibe] = useState('male'); // 'male' | 'female'
  const vibePresets = getPresetsByVibe(vibe);

  const [rotationInfo, setRotationInfo] = useState(() =>
    getNextRotationPreset(getPresetsByVibe('male'))
  );
  const [toName, setToName] = useState('');
  const [fromName, setFromName] = useState('Priyanshu');
  const [message, setMessage] = useState('');
  const [imageInput, setImageInput] = useState('');
  const [showUrlInput, setShowUrlInput] = useState(false);
  const [images, setImages] = useState([]);
  const [isCompressing, setIsCompressing] = useState(false);
  const [selectedPresetId, setSelectedPresetId] = useState(rotationInfo.preset.id);
  const [isManualOverride, setIsManualOverride] = useState(false);

  const [generatedUrl, setGeneratedUrl] = useState('');
  const [copiedKey, setCopiedKey] = useState('');
  const [formError, setFormError] = useState('');
  const [recentLinks, setRecentLinks] = useState(() => getRecentLinks());

  useEffect(() => {
    if (!isManualOverride) {
      setSelectedPresetId(rotationInfo.preset.id);
    }
  }, [rotationInfo, isManualOverride]);

  const activePreset = getPresetById(selectedPresetId);

  const handleGalleryUpload = async (e) => {
    const files = Array.from(e.target.files || []);
    e.target.value = ''; // allow re-selecting same photo
    if (files.length === 0) return;

    setFormError('');
    setIsCompressing(true);

    try {
      const compressed = [];
      for (const file of files) {
        if (!file.type.startsWith('image/')) continue;
        const dataUrl = await compressImageFile(file);
        compressed.push(dataUrl);
      }
      if (compressed.length > 0) {
        setImages((prev) => [...prev, ...compressed]);
      } else {
        setFormError('Please select valid image files from your gallery.');
      }
    } catch (err) {
      setFormError(err?.message || 'Could not process one of the selected photos.');
    } finally {
      setIsCompressing(false);
    }
  };

  const handleAddImageUrl = () => {
    const trimmed = imageInput.trim();
    if (!trimmed) return;
    if (!/^https?:\/\//i.test(trimmed)) {
      setFormError('Please enter a valid image URL starting with http:// or https://');
      return;
    }
    setFormError('');
    setImages((prev) => [...prev, trimmed]);
    setImageInput('');
  };

  const handleRemoveImage = (index) => {
    setImages((prev) => prev.filter((_, idx) => idx !== index));
  };

  const handleVibeChange = (nextVibe) => {
    setVibe(nextVibe);
    const nextGroup = getPresetsByVibe(nextVibe);
    const nextRotation = getNextRotationPreset(nextGroup);
    setRotationInfo(nextRotation);
    setSelectedPresetId(nextRotation.preset.id);
    setIsManualOverride(false);
  };

  const handlePresetChange = (e) => {
    const nextId = e.target.value;
    setSelectedPresetId(nextId);
    setIsManualOverride(nextId !== rotationInfo.preset.id);
  };

  const handleCreateLink = (e) => {
    e.preventDefault();
    setFormError('');

    const trimmedTo = toName.trim();
    const trimmedFrom = fromName.trim() || 'Priyanshu';
    const trimmedMsg = message.trim();

    if (!trimmedTo) {
      setFormError('Please enter the recipient name.');
      return;
    }
    if (!trimmedMsg) {
      setFormError('Please write a personal message.');
      return;
    }

    const payload = {
      toName: trimmedTo,
      fromName: trimmedFrom,
      message: trimmedMsg,
      images,
      presetId: selectedPresetId,
      createdAt: new Date().toISOString(),
    };

    const encoded = encodeCardData(payload);
    const fullUrl = `${window.location.origin}/card/${encoded}`;
    setGeneratedUrl(fullUrl);

    const saved = saveRecentLink({
      toName: trimmedTo,
      presetId: selectedPresetId,
      presetName: activePreset.name,
      url: fullUrl,
      createdAt: payload.createdAt,
    });
    setRecentLinks(saved);

    incrementCardCount();
    const updatedRotation = getNextRotationPreset(getPresetsByVibe(vibe));
    setRotationInfo(updatedRotation);
    setIsManualOverride(false);
  };

  const copyText = async (text, key) => {
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      const temp = document.createElement('textarea');
      temp.value = text;
      document.body.appendChild(temp);
      temp.select();
      document.execCommand('copy');
      document.body.removeChild(temp);
    }
    setCopiedKey(key);
    window.setTimeout(() => setCopiedKey((prev) => (prev === key ? '' : prev)), 2200);
  };

  const isUrlVeryLong = generatedUrl.length > LONG_URL_WARNING_THRESHOLD;

  return (
    <div className="min-h-screen bg-[#0b0d14] text-slate-100 relative overflow-x-hidden">
      {/* Subtle ambient background glow */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-0"
        style={{
          background:
            'radial-gradient(circle at 15% 10%, rgba(99, 102, 241, 0.16), transparent 42%), radial-gradient(circle at 85% 25%, rgba(236, 72, 153, 0.12), transparent 40%), radial-gradient(circle at 50% 95%, rgba(14, 165, 233, 0.1), transparent 45%)',
        }}
      />

      <main className="relative z-10 max-w-4xl mx-auto px-4 sm:px-8 py-10 sm:py-16">
        {/* Header */}
        <header className="mb-8 sm:mb-10 text-center sm:text-left">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/5 border border-white/10 text-xs uppercase tracking-[0.22em] text-indigo-300 mb-4">
            <Sparkles className="w-3.5 h-3.5" />
            New Year 2027 Card Studio
          </div>
          <h1 className="font-heading text-3xl sm:text-4xl font-semibold text-white tracking-tight">
            Create a Shareable Keepsake
          </h1>
          <p className="mt-2 text-sm sm:text-base text-slate-400 max-w-xl">
            Every card gets a unique rotating animation automatically (3 friends per preset) and
            carries the entire greeting right inside the link—no backend needed.
          </p>
        </header>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
          {/* Main Form */}
          <form
            onSubmit={handleCreateLink}
            className="lg:col-span-2 rounded-3xl border border-white/10 bg-white/[0.04] backdrop-blur-xl p-5 sm:p-8 shadow-2xl space-y-6"
          >
            {/* Auto-assigned rotation badge */}
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-indigo-400/25 bg-indigo-500/10 px-4 py-3">
              <div className="flex items-center gap-2.5 text-sm text-indigo-100">
                <span
                  className="w-3 h-3 rounded-full shrink-0"
                  style={{ backgroundColor: rotationInfo.preset.accentColor }}
                />
                <span>
                  {isManualOverride ? (
                    <>
                      Manual override: <strong>{activePreset.name}</strong>
                    </>
                  ) : (
                    <>
                      Auto-selected: <strong>{rotationInfo.preset.name}</strong> (
                      {rotationInfo.usedInCurrentBatch} of 3 in this batch)
                    </>
                  )}
                </span>
              </div>
              <span className="text-[11px] uppercase tracking-[0.2em] text-indigo-200/75">
                {activePreset.category}
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs uppercase tracking-[0.18em] text-slate-300 mb-2">
                  Recipient Name *
                </label>
                <input
                  type="text"
                  value={toName}
                  onChange={(e) => setToName(e.target.value)}
                  placeholder="e.g. Aarav"
                  className="w-full min-h-[44px] rounded-xl border border-white/15 bg-black/30 px-4 py-2.5 text-sm text-white placeholder:text-slate-500 focus:outline-none focus:border-indigo-400 transition"
                />
              </div>

              <div>
                <label className="block text-xs uppercase tracking-[0.18em] text-slate-300 mb-2">
                  From Name
                </label>
                <input
                  type="text"
                  value={fromName}
                  onChange={(e) => setFromName(e.target.value)}
                  placeholder="Priyanshu"
                  className="w-full min-h-[44px] rounded-xl border border-white/15 bg-black/30 px-4 py-2.5 text-sm text-white placeholder:text-slate-500 focus:outline-none focus:border-indigo-400 transition"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs uppercase tracking-[0.18em] text-slate-300 mb-2">
                Personal Message *
              </label>
              <textarea
                rows={4}
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder="Write a warm, personal New Year 2027 note..."
                className="w-full resize-none rounded-xl border border-white/15 bg-black/30 px-4 py-3 text-sm text-white placeholder:text-slate-500 focus:outline-none focus:border-indigo-400 transition leading-relaxed"
              />
            </div>

            {/* Male / Female Vibe Pill Toggle */}
            <div>
              <label className="block text-xs uppercase tracking-[0.18em] text-slate-300 mb-2">
                Card Vibe
              </label>
              <div
                role="group"
                aria-label="Choose card vibe"
                className="grid grid-cols-2 gap-2 p-1.5 rounded-2xl bg-black/35 border border-white/10"
              >
                <button
                  type="button"
                  onClick={() => handleVibeChange('male')}
                  aria-pressed={vibe === 'male'}
                  className={`min-h-[44px] rounded-xl text-sm font-medium transition-all ${
                    vibe === 'male'
                      ? 'bg-gradient-to-r from-sky-500/90 to-indigo-500/90 text-white shadow-lg shadow-sky-500/25'
                      : 'text-slate-300 hover:text-white hover:bg-white/5'
                  }`}
                >
                  Boys / Male
                </button>
                <button
                  type="button"
                  onClick={() => handleVibeChange('female')}
                  aria-pressed={vibe === 'female'}
                  className={`min-h-[44px] rounded-xl text-sm font-medium transition-all ${
                    vibe === 'female'
                      ? 'bg-gradient-to-r from-rose-400/90 to-pink-500/90 text-white shadow-lg shadow-pink-500/25'
                      : 'text-slate-300 hover:text-white hover:bg-white/5'
                  }`}
                >
                  Girls / Female
                </button>
              </div>
            </div>

            {/* Animation Override Dropdown (filtered by vibe) */}
            <div>
              <label className="block text-xs uppercase tracking-[0.18em] text-slate-300 mb-2">
                Animation Preset ({vibePresets.length}{' '}
                {vibe === 'female' ? 'female' : 'male'} presets)
              </label>
              <select
                value={selectedPresetId}
                onChange={handlePresetChange}
                className="w-full min-h-[44px] rounded-xl border border-white/15 bg-[#121521] px-4 py-2.5 text-sm text-white focus:outline-none focus:border-indigo-400 transition"
              >
                {vibePresets.map((preset) => (
                  <option key={preset.id} value={preset.id}>
                    {preset.name}
                  </option>
                ))}
              </select>
              <p className="mt-1.5 text-xs text-slate-400">{activePreset.description}</p>
            </div>

            {/* Add Photos (Direct Gallery Upload + Optional URL) */}
            <div className="space-y-3">
              <div className="flex items-center justify-between gap-2">
                <label className="block text-xs uppercase tracking-[0.18em] text-slate-300">
                  Add Photos (Gallery or URLs)
                </label>
                {images.length > 0 && (
                  <span className="text-[11px] text-indigo-300">
                    {images.length} {images.length === 1 ? 'photo' : 'photos'} added
                  </span>
                )}
              </div>

              {/* Hidden native gallery picker */}
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                multiple
                onChange={handleGalleryUpload}
                className="hidden"
              />

              {/* Prominent mobile-first gallery upload button */}
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                disabled={isCompressing}
                className="w-full min-h-[48px] inline-flex items-center justify-center gap-2.5 rounded-2xl border border-indigo-400/45 bg-indigo-500/15 hover:bg-indigo-500/25 active:scale-[0.99] px-5 py-3 text-sm font-medium text-indigo-100 transition disabled:opacity-70"
              >
                {isCompressing ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>Optimizing photos...</span>
                  </>
                ) : (
                  <>
                    <Upload className="w-4 h-4" />
                    <span>Upload Photos from Gallery</span>
                  </>
                )}
              </button>

              <p className="text-xs text-slate-400 leading-relaxed flex items-start gap-1.5">
                <ImagePlus className="w-3.5 h-3.5 mt-0.5 shrink-0 text-slate-500" />
                <span>
                  Tip: 1–3 photos keep your shareable link short and fast on WhatsApp. Photos are
                  automatically compressed before creating the link.
                </span>
              </p>

              {/* Secondary collapsible Image URL option */}
              <div>
                <button
                  type="button"
                  onClick={() => setShowUrlInput((prev) => !prev)}
                  className="min-h-[44px] inline-flex items-center gap-1.5 text-xs text-indigo-300 hover:text-indigo-200 transition"
                >
                  <ChevronDown
                    className={`w-4 h-4 transition-transform ${showUrlInput ? 'rotate-180' : ''}`}
                  />
                  <span>Or paste an image URL</span>
                </button>

                <AnimatePresence>
                  {showUrlInput && (
                    <motion.div
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: 'auto' }}
                      exit={{ opacity: 0, height: 0 }}
                      className="overflow-hidden"
                    >
                      <div className="pt-2 flex gap-2">
                        <input
                          type="url"
                          value={imageInput}
                          onChange={(e) => setImageInput(e.target.value)}
                          onKeyDown={(e) => {
                            if (e.key === 'Enter') {
                              e.preventDefault();
                              handleAddImageUrl();
                            }
                          }}
                          placeholder="https://..."
                          className="flex-1 min-w-0 min-h-[44px] rounded-xl border border-white/15 bg-black/30 px-4 py-2.5 text-sm text-white placeholder:text-slate-500 focus:outline-none focus:border-indigo-400 transition"
                        />
                        <button
                          type="button"
                          onClick={handleAddImageUrl}
                          className="min-h-[44px] inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-white/10 hover:bg-white/15 border border-white/15 text-sm text-white transition shrink-0"
                        >
                          <Plus className="w-4 h-4" />
                          <span>Add</span>
                        </button>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>

              {/* Instant Thumbnail Previews */}
              {images.length > 0 && (
                <div className="pt-1 grid grid-cols-3 sm:grid-cols-4 gap-3">
                  {images.map((src, idx) => (
                    <div
                      key={`${idx}-${src.slice(0, 24)}`}
                      className="relative rounded-2xl overflow-hidden border border-white/15 bg-black/40 aspect-square"
                    >
                      <img
                        src={src}
                        alt={`Uploaded photo ${idx + 1}`}
                        className="w-full h-full object-cover"
                      />
                      <button
                        type="button"
                        onClick={() => handleRemoveImage(idx)}
                        aria-label={`Remove photo ${idx + 1}`}
                        className="absolute top-1.5 right-1.5 min-w-[32px] min-h-[32px] flex items-center justify-center rounded-full bg-black/75 text-white hover:bg-rose-600 transition shadow"
                      >
                        <X className="w-4 h-4" />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {formError && <p className="text-sm text-rose-300">{formError}</p>}

            <button
              type="submit"
              disabled={isCompressing}
              className="w-full min-h-[48px] inline-flex items-center justify-center gap-2 rounded-full bg-indigo-500 hover:bg-indigo-400 text-white font-medium py-3 px-6 text-sm sm:text-base shadow-lg shadow-indigo-500/25 transition disabled:opacity-70"
            >
              <Link2 className="w-4 h-4" />
              Create Shareable Link
            </button>

            {/* Generated Link Panel */}
            <AnimatePresence>
              {generatedUrl && (
                <motion.div
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0 }}
                  className="rounded-2xl border border-emerald-400/30 bg-emerald-500/10 p-4 space-y-3"
                >
                  <p className="text-xs uppercase tracking-[0.2em] text-emerald-300 font-medium">
                    Link Ready to Share
                  </p>

                  {isUrlVeryLong && (
                    <div className="flex items-start gap-2 rounded-xl border border-amber-300/35 bg-amber-500/15 px-3 py-2.5 text-xs text-amber-100 leading-relaxed">
                      <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5 text-amber-300" />
                      <span>
                        This link is getting long ({Math.round(generatedUrl.length / 1000)}k
                        chars). Removing 1–2 photos will make it shorter and safer to share on
                        WhatsApp.
                      </span>
                    </div>
                  )}

                  <div className="rounded-xl bg-black/40 border border-white/10 px-3 py-2.5 text-xs text-slate-200 break-all max-h-24 overflow-y-auto font-mono">
                    {generatedUrl}
                  </div>
                  <div className="flex flex-wrap gap-3">
                    <button
                      type="button"
                      onClick={() => copyText(generatedUrl, 'main')}
                      className="min-h-[44px] inline-flex items-center gap-2 px-5 py-2 rounded-full bg-emerald-400 text-slate-950 text-xs sm:text-sm font-medium hover:bg-emerald-300 transition"
                    >
                      {copiedKey === 'main' ? (
                        <>
                          <Check className="w-4 h-4" />
                          Copied!
                        </>
                      ) : (
                        <>
                          <Copy className="w-4 h-4" />
                          Copy Link
                        </>
                      )}
                    </button>
                    <a
                      href={generatedUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="min-h-[44px] inline-flex items-center gap-2 px-5 py-2 rounded-full border border-white/20 bg-white/5 hover:bg-white/10 text-xs sm:text-sm text-white transition"
                    >
                      <ExternalLink className="w-4 h-4" />
                      Preview Card
                    </a>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </form>

          {/* Recent Links Sidebar */}
          <aside className="rounded-3xl border border-white/10 bg-white/[0.04] backdrop-blur-xl p-5 sm:p-6 shadow-xl">
            <h2 className="font-heading text-lg font-semibold text-white mb-1">Recent Links</h2>
            <p className="text-xs text-slate-400 mb-4">
              Saved locally in this browser ({rotationInfo.currentCount} created total).
            </p>

            {recentLinks.length === 0 ? (
              <p className="text-sm text-slate-500 py-6 text-center border border-dashed border-white/10 rounded-2xl">
                No cards generated yet.
              </p>
            ) : (
              <ul className="space-y-3 max-h-[460px] overflow-y-auto pr-1">
                {recentLinks.map((item, idx) => (
                  <li
                    key={`${item.url.slice(0, 40)}-${idx}`}
                    className="rounded-2xl border border-white/10 bg-black/25 p-3.5"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <div className="min-w-0">
                        <p className="text-sm font-medium text-white truncate">{item.toName}</p>
                        <p className="text-[11px] text-slate-400 truncate">{item.presetName}</p>
                      </div>
                      <button
                        type="button"
                        onClick={() => copyText(item.url, `recent-${idx}`)}
                        aria-label={`Copy link for ${item.toName}`}
                        className="min-w-[44px] min-h-[44px] shrink-0 flex items-center justify-center rounded-xl bg-white/5 hover:bg-white/15 text-slate-200 transition"
                      >
                        {copiedKey === `recent-${idx}` ? (
                          <Check className="w-4 h-4 text-emerald-300" />
                        ) : (
                          <Copy className="w-4 h-4" />
                        )}
                      </button>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </aside>
        </div>
      </main>
    </div>
  );
}
