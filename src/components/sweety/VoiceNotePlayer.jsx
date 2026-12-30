import { useMemo, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { Mic, Pause, Play } from 'lucide-react';

/**
 * Automatically loads the first .m4a / .mp3 / .wav / .ogg voice note placed in:
 *   src/assets/sweety/voice/
 *
 * iPhone Voice Memos (.m4a) work natively without any conversion.
 */
const voiceModules = import.meta.glob(
  '../../assets/sweety/voice/*.{m4a,mp3,wav,ogg,M4A,MP3,WAV,OGG}',
  { eager: true, import: 'default' }
);

const WAVE_BARS = [
  0.35, 0.7, 0.5, 0.9, 0.6, 0.4, 0.85, 1.0, 0.65, 0.45, 0.8, 0.55, 0.92, 0.5, 0.72, 0.38,
  0.68, 0.82, 0.42, 0.6,
];

function formatTime(seconds) {
  if (!Number.isFinite(seconds) || seconds < 0) return '0:00';
  const mins = Math.floor(seconds / 60);
  const secs = Math.floor(seconds % 60);
  return `${mins}:${secs.toString().padStart(2, '0')}`;
}

export default function VoiceNotePlayer() {
  const audioRef = useRef(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);

  const audioSrc = useMemo(() => {
    const entries = Object.entries(voiceModules).sort(([a], [b]) =>
      a.localeCompare(b, undefined, { numeric: true, sensitivity: 'base' })
    );
    return entries[0]?.[1] ?? null;
  }, []);

  const togglePlay = async () => {
    const el = audioRef.current;
    if (!el) return;
    if (el.paused) {
      try {
        await el.play();
      } catch {
        // Browser prevented autoplay; user can tap again
      }
    } else {
      el.pause();
    }
  };

  const handleSeek = (e) => {
    const el = audioRef.current;
    const nextTime = Number(e.target.value);
    setCurrentTime(nextTime);
    if (el && Number.isFinite(nextTime)) {
      el.currentTime = nextTime;
    }
  };

  const progressPct = duration > 0 ? Math.min(100, (currentTime / duration) * 100) : 0;

  return (
    <section
      id="voice-note"
      aria-label="A Little Message in My Voice"
      className="relative z-10 max-w-2xl mx-auto px-4 sm:px-8 py-16 sm:py-24"
    >
      <motion.div
        initial={{ opacity: 0, y: 24 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.25 }}
        transition={{ duration: 0.85, ease: [0.22, 1, 0.36, 1] }}
        className="relative rounded-[30px] border border-roseGold-300/35 bg-[#2a0613]/65 backdrop-blur-xl px-6 py-9 sm:px-10 sm:py-11 shadow-[0_24px_70px_rgba(0,0,0,0.5),0_0_32px_rgba(224,150,134,0.16)] overflow-hidden"
      >
        {/* Subtle breathing rose-gold aura behind player when playing */}
        <motion.div
          aria-hidden="true"
          animate={
            isPlaying
              ? { opacity: [0.25, 0.55, 0.25], scale: [1, 1.08, 1] }
              : { opacity: 0.18, scale: 1 }
          }
          transition={
            isPlaying ? { duration: 2.2, repeat: Infinity, ease: 'easeInOut' } : { duration: 0.4 }
          }
          className="pointer-events-none absolute -top-20 left-1/2 -translate-x-1/2 w-[85%] h-48 rounded-full blur-3xl"
          style={{
            background: 'radial-gradient(circle, rgba(224,150,134,0.45), transparent 70%)',
          }}
        />

        {/* Header */}
        <div className="relative z-10 text-center mb-8">
          <div className="inline-flex items-center justify-center w-11 h-11 rounded-full border border-roseGold-200/45 bg-roseGold-300/10 mb-4 shadow-[0_0_20px_rgba(248,220,214,0.22)]">
            <Mic className="w-5 h-5 text-roseGold-200" />
          </div>
          <h2 className="font-script text-[42px] sm:text-5xl text-rose-gold-gradient leading-tight">
            A Little Message in My Voice
          </h2>
          <p className="mt-2.5 font-heading italic text-sm sm:text-base text-roseGold-100/80">
            Just close your eyes, press play, and listen…
          </p>
        </div>

        {audioSrc ? (
          <div className="relative z-10 space-y-5">
            <audio
              ref={audioRef}
              src={audioSrc}
              preload="metadata"
              onLoadedMetadata={(e) => setDuration(e.currentTarget.duration || 0)}
              onTimeUpdate={(e) => setCurrentTime(e.currentTarget.currentTime || 0)}
              onPlay={() => setIsPlaying(true)}
              onPause={() => setIsPlaying(false)}
              onEnded={() => {
                setIsPlaying(false);
                setCurrentTime(0);
              }}
            />

            {/* Play button + animated soundwave bars */}
            <div className="flex items-center gap-4 sm:gap-5">
              <motion.button
                type="button"
                onClick={togglePlay}
                whileHover={{ scale: 1.06 }}
                whileTap={{ scale: 0.94 }}
                aria-label={isPlaying ? 'Pause voice note' : 'Play voice note'}
                className="shrink-0 w-14 h-14 min-w-[48px] min-h-[48px] rounded-full flex items-center justify-center bg-rose-gold-gradient text-velvet-900 shadow-[0_0_28px_rgba(248,220,214,0.45)] focus:outline-none focus-visible:ring-2 focus-visible:ring-roseGold-100 transition"
              >
                {isPlaying ? (
                  <Pause className="w-6 h-6 fill-velvet-900" />
                ) : (
                  <Play className="w-6 h-6 fill-velvet-900 ml-0.5" />
                )}
              </motion.button>

              <div
                aria-hidden="true"
                className="flex-1 flex items-center justify-between gap-[3px] sm:gap-1 h-12 px-1"
              >
                {WAVE_BARS.map((heightRatio, idx) => {
                  const barPct = (idx / WAVE_BARS.length) * 100;
                  const isActiveBar = barPct <= progressPct;

                  return (
                    <motion.span
                      key={idx}
                      className="flex-1 max-w-[6px] rounded-full transition-colors duration-200"
                      style={{
                        backgroundColor: isActiveBar
                          ? 'rgba(248, 220, 214, 0.95)'
                          : 'rgba(224, 150, 134, 0.3)',
                        minHeight: '6px',
                      }}
                      animate={
                        isPlaying
                          ? {
                              height: [
                                `${Math.round(heightRatio * 18)}px`,
                                `${Math.round(heightRatio * 44)}px`,
                                `${Math.round(heightRatio * 22)}px`,
                              ],
                            }
                          : { height: `${Math.round(heightRatio * 28)}px` }
                      }
                      transition={
                        isPlaying
                          ? {
                              duration: 0.75 + (idx % 5) * 0.14,
                              repeat: Infinity,
                              repeatType: 'mirror',
                              ease: 'easeInOut',
                            }
                          : { duration: 0.3 }
                      }
                    />
                  );
                })}
              </div>
            </div>

            {/* Draggable progress bar + timestamps */}
            <div className="space-y-2">
              <div className="relative flex items-center">
                <input
                  type="range"
                  min={0}
                  max={duration || 0}
                  step="0.1"
                  value={currentTime}
                  onChange={handleSeek}
                  aria-label="Voice note progress"
                  className="w-full h-2 rounded-full appearance-none cursor-pointer focus:outline-none"
                  style={{
                    background: `linear-gradient(to right, #f8dcd6 0%, #e09686 ${progressPct}%, rgba(255,255,255,0.16) ${progressPct}%, rgba(255,255,255,0.16) 100%)`,
                  }}
                />
              </div>

              <div className="flex items-center justify-between text-xs text-roseGold-200/80 tabular-nums">
                <span>{formatTime(currentTime)}</span>
                <span>{formatTime(duration)}</span>
              </div>
            </div>
          </div>
        ) : (
          /* Quiet placeholder when no audio file is dropped in yet */
          <div className="relative z-10 rounded-2xl border border-dashed border-roseGold-300/35 bg-[#1b040c]/45 px-5 py-7 text-center">
            <div className="w-12 h-12 mx-auto mb-3 rounded-full bg-roseGold-300/10 border border-roseGold-300/30 flex items-center justify-center">
              <Play className="w-5 h-5 text-roseGold-200/75 ml-0.5" />
            </div>
            <p className="text-sm text-roseGold-100/85 leading-relaxed">
              Voice note ready—drop an <code className="text-roseGold-100">.m4a</code>,{' '}
              <code className="text-roseGold-100">.mp3</code>,{' '}
              <code className="text-roseGold-100">.wav</code>, or{' '}
              <code className="text-roseGold-100">.ogg</code> file into{' '}
              <code className="text-roseGold-100">src/assets/sweety/voice/</code> and it will
              appear here automatically.
            </p>
          </div>
        )}
      </motion.div>
    </section>
  );
}
