import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Check,
  Copy,
  ExternalLink,
  ImagePlus,
  Link2,
  Plus,
  Sparkles,
  Trash2,
} from 'lucide-react';
import { ANIMATION_PRESETS, getPresetById } from '../components/animations/presets.js';
import {
  encodeCardData,
  getNextRotationPreset,
  getRecentLinks,
  incrementCardCount,
  saveRecentLink,
} from '../utils/linkGenerator.js';

export default function CreatorDashboard() {
  const [rotationInfo, setRotationInfo] = useState(() =>
    getNextRotationPreset(ANIMATION_PRESETS)
  );
  const [toName, setToName] = useState('');
  const [fromName, setFromName] = useState('Priyanshu');
  const [message, setMessage] = useState('');
  const [imageInput, setImageInput] = useState('');
  const [images, setImages] = useState([]);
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

  const handleAddImage = () => {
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
    const updatedRotation = getNextRotationPreset(ANIMATION_PRESETS);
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

      <main className="relative z-10 max-w-4xl mx-auto px-5 sm:px-8 py-12 sm:py-16">
        {/* Header */}
        <header className="mb-10 text-center sm:text-left">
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
            className="lg:col-span-2 rounded-3xl border border-white/10 bg-white/[0.04] backdrop-blur-xl p-6 sm:p-8 shadow-2xl space-y-6"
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
                  className="w-full rounded-xl border border-white/15 bg-black/30 px-4 py-2.5 text-sm text-white placeholder:text-slate-500 focus:outline-none focus:border-indigo-400 transition"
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
                  className="w-full rounded-xl border border-white/15 bg-black/30 px-4 py-2.5 text-sm text-white placeholder:text-slate-500 focus:outline-none focus:border-indigo-400 transition"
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

            {/* Animation Override Dropdown */}
            <div>
              <label className="block text-xs uppercase tracking-[0.18em] text-slate-300 mb-2">
                Animation Preset (16 available)
              </label>
              <select
                value={selectedPresetId}
                onChange={handlePresetChange}
                className="w-full rounded-xl border border-white/15 bg-[#121521] px-4 py-2.5 text-sm text-white focus:outline-none focus:border-indigo-400 transition"
              >
                {ANIMATION_PRESETS.map((preset) => (
                  <option key={preset.id} value={preset.id}>
                    {preset.name} — {preset.category}
                  </option>
                ))}
              </select>
              <p className="mt-1.5 text-xs text-slate-400">{activePreset.description}</p>
            </div>

            {/* Add Photos (URLs) — photos only for friend cards */}
            <div>
              <label className="block text-xs uppercase tracking-[0.18em] text-slate-300 mb-2">
                Add Photos (URLs)
              </label>
              <div className="flex gap-2">
                <input
                  type="url"
                  value={imageInput}
                  onChange={(e) => setImageInput(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      e.preventDefault();
                      handleAddImage();
                    }
                  }}
                  placeholder="https://..."
                  className="flex-1 rounded-xl border border-white/15 bg-black/30 px-4 py-2.5 text-sm text-white placeholder:text-slate-500 focus:outline-none focus:border-indigo-400 transition"
                />
                <button
                  type="button"
                  onClick={handleAddImage}
                  className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-white/10 hover:bg-white/15 border border-white/15 text-sm text-white transition shrink-0"
                >
                  <Plus className="w-4 h-4" />
                  <span className="hidden sm:inline">Add Photo URL</span>
                </button>
              </div>

              {images.length > 0 && (
                <div className="mt-4 grid grid-cols-2 sm:grid-cols-3 gap-3">
                  {images.map((url, idx) => (
                    <div
                      key={`${url}-${idx}`}
                      className="relative group rounded-xl overflow-hidden border border-white/15 bg-black/40 aspect-square"
                    >
                      <img
                        src={url}
                        alt={`Attachment ${idx + 1}`}
                        className="w-full h-full object-cover"
                      />
                      <button
                        type="button"
                        onClick={() => handleRemoveImage(idx)}
                        aria-label="Remove photo"
                        className="absolute top-2 right-2 p-1.5 rounded-full bg-black/70 text-rose-200 hover:bg-rose-600 hover:text-white transition"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  ))}
                </div>
              )}
              {images.length === 0 && (
                <p className="mt-2 inline-flex items-center gap-1.5 text-xs text-slate-500">
                  <ImagePlus className="w-3.5 h-3.5" />
                  Photos only — paste one or more direct image links to include clean photo cards.
                </p>
              )}
            </div>

            {formError && <p className="text-sm text-rose-300">{formError}</p>}

            <button
              type="submit"
              className="w-full inline-flex items-center justify-center gap-2 rounded-full bg-indigo-500 hover:bg-indigo-400 text-white font-medium py-3 px-6 text-sm sm:text-base shadow-lg shadow-indigo-500/25 transition"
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
                  <div className="rounded-xl bg-black/40 border border-white/10 px-3 py-2.5 text-xs text-slate-200 break-all font-mono">
                    {generatedUrl}
                  </div>
                  <div className="flex flex-wrap gap-3">
                    <button
                      type="button"
                      onClick={() => copyText(generatedUrl, 'main')}
                      className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-emerald-400 text-slate-950 text-xs sm:text-sm font-medium hover:bg-emerald-300 transition"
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
                      className="inline-flex items-center gap-2 px-4 py-2 rounded-full border border-white/20 bg-white/5 hover:bg-white/10 text-xs sm:text-sm text-white transition"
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
          <aside className="rounded-3xl border border-white/10 bg-white/[0.04] backdrop-blur-xl p-6 shadow-xl">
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
                    key={`${item.url}-${idx}`}
                    className="rounded-2xl border border-white/10 bg-black/25 p-3.5 space-y-2"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <p className="text-sm font-medium text-white">{item.toName}</p>
                        <p className="text-[11px] text-slate-400">{item.presetName}</p>
                      </div>
                      <button
                        type="button"
                        onClick={() => copyText(item.url, `recent-${idx}`)}
                        aria-label={`Copy link for ${item.toName}`}
                        className="p-1.5 rounded-lg bg-white/5 hover:bg-white/15 text-slate-200 transition"
                      >
                        {copiedKey === `recent-${idx}` ? (
                          <Check className="w-3.5 h-3.5 text-emerald-300" />
                        ) : (
                          <Copy className="w-3.5 h-3.5" />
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
