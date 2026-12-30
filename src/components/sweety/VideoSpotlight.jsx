import { useMemo, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { Film, Pause, Play, Volume2, VolumeX } from 'lucide-react';

/**
 * Automatically loads the first .mp4 / .webm / .mov video dropped into:
 *   src/assets/sweety/video/
 *
 * Automatically detects portrait vs. landscape from videoWidth / videoHeight.
 */
const videoModules = import.meta.glob(
  '../../assets/sweety/video/*.{mp4,webm,mov,MP4,WEBM,MOV}',
  { eager: true, import: 'default' }
);

export default function VideoSpotlight() {
  const videoRef = useRef(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const [useNativeControls, setUseNativeControls] = useState(false);
  const [orientation, setOrientation] = useState('landscape'); // 'portrait' | 'landscape'

  const videoSrc = useMemo(() => {
    const entries = Object.entries(videoModules).sort(([a], [b]) =>
      a.localeCompare(b, undefined, { numeric: true, sensitivity: 'base' })
    );
    return entries[0]?.[1] ?? null;
  }, []);

  const handleLoadedMetadata = (e) => {
    const { videoWidth, videoHeight } = e.currentTarget;
    if (videoWidth > 0 && videoHeight > 0) {
      setOrientation(videoHeight > videoWidth ? 'portrait' : 'landscape');
    }
  };

  const togglePlay = async () => {
    const el = videoRef.current;
    if (!el) return;
    if (el.paused) {
      try {
        await el.play();
      } catch {
        setUseNativeControls(true);
      }
    } else {
      el.pause();
    }
  };

  const toggleMute = () => {
    const el = videoRef.current;
    if (!el) return;
    const next = !el.muted;
    el.muted = next;
    setIsMuted(next);
  };

  const isPortrait = orientation === 'portrait';

  return (
    <section
      id="video-spotlight"
      aria-label="Video Spotlight for Radha ji"
      className="relative z-10 max-w-4xl mx-auto px-4 sm:px-8 py-16 sm:py-28"
    >
      {/* Section Heading */}
      <motion.div
        initial={{ opacity: 0, y: 24 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.3 }}
        transition={{ duration: 0.85, ease: 'easeOut' }}
        className="text-center mb-10 sm:mb-12"
      >
        <p className="text-xs sm:text-sm uppercase tracking-[0.28em] sm:tracking-[0.32em] text-roseGold-300/90 mb-3">
          Chapter VI · Private Screening
        </p>
        <h2 className="font-script text-5xl sm:text-6xl text-rose-gold-gradient leading-tight">
          A Little Film For Radha ji
        </h2>
        <p className="mt-4 font-heading italic text-base sm:text-lg text-roseGold-100/85 max-w-xl mx-auto">
          Kuch baatein likhi nahi jaatin… bas mehsoos ki jaatin hain.
        </p>
      </motion.div>

      {/* Auto-adaptive Spotlight Frame */}
      <motion.div
        initial={{ opacity: 0, y: 28, scale: 0.97 }}
        whileInView={{ opacity: 1, y: 0, scale: 1 }}
        viewport={{ once: true, amount: 0.25 }}
        transition={{ duration: 0.85, ease: [0.22, 1, 0.36, 1] }}
        className={`relative mx-auto transition-all duration-500 ${
          isPortrait && videoSrc ? 'max-w-[340px]' : 'w-full max-w-3xl'
        }`}
      >
        {/* Ambient heartbeat glow behind video when playing */}
        <motion.div
          aria-hidden="true"
          animate={
            isPlaying
              ? { scale: [1, 1.07, 1.02, 1.09, 1], opacity: [0.45, 0.8, 0.55, 0.85, 0.45] }
              : { scale: 1, opacity: 0.28 }
          }
          transition={
            isPlaying
              ? { duration: 1.8, repeat: Infinity, ease: 'easeInOut' }
              : { duration: 0.6 }
          }
          className="pointer-events-none absolute -inset-4 sm:-inset-6 rounded-[36px] blur-3xl -z-10"
          style={{
            background:
              'radial-gradient(circle, rgba(224, 150, 134, 0.42) 0%, rgba(139, 30, 63, 0.45) 55%, transparent 80%)',
          }}
        />

        {videoSrc ? (
          <div className="relative rounded-[28px] p-2.5 sm:p-3 bg-[#230510]/85 border border-roseGold-300/45 shadow-[0_28px_80px_rgba(0,0,0,0.65),0_0_38px_rgba(224,150,134,0.22)]">
            <div
              className={`relative w-full overflow-hidden rounded-[20px] bg-black group ${
                isPortrait ? 'aspect-[9/16]' : 'aspect-video'
              }`}
            >
              <video
                ref={videoRef}
                src={videoSrc}
                playsInline
                preload="metadata"
                controls={useNativeControls}
                onLoadedMetadata={handleLoadedMetadata}
                onPlay={() => setIsPlaying(true)}
                onPause={() => setIsPlaying(false)}
                onEnded={() => setIsPlaying(false)}
                onVolumeChange={(e) => setIsMuted(e.currentTarget.muted)}
                onClick={() => {
                  if (!useNativeControls) togglePlay();
                }}
                className="w-full h-full object-contain bg-black cursor-pointer"
              />

              {!useNativeControls && (
                <>
                  {!isPlaying && (
                    <button
                      type="button"
                      onClick={togglePlay}
                      aria-label="Play video"
                      className="absolute inset-0 flex items-center justify-center bg-black/25 hover:bg-black/15 transition"
                    >
                      <span className="w-[72px] h-[72px] sm:w-20 sm:h-20 rounded-full bg-rose-gold-gradient text-velvet-900 shadow-[0_0_36px_rgba(248,220,214,0.65)] hover:scale-105 transition-transform flex items-center justify-center">
                        <Play className="w-8 h-8 fill-velvet-900 ml-0.5" />
                      </span>
                    </button>
                  )}

                  {/* Bottom floating control bar with >=44px tap targets */}
                  <div className="absolute inset-x-2.5 bottom-2.5 flex items-center justify-between px-2.5 py-1 rounded-full bg-[#1a040c]/80 backdrop-blur-md border border-roseGold-300/25 opacity-95 sm:opacity-0 sm:group-hover:opacity-100 focus-within:opacity-100 transition-opacity duration-300">
                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        onClick={togglePlay}
                        aria-label={isPlaying ? 'Pause video' : 'Play video'}
                        className="min-w-[44px] min-h-[44px] flex items-center justify-center rounded-full text-roseGold-100 hover:bg-white/10 transition"
                      >
                        {isPlaying ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
                      </button>

                      <button
                        type="button"
                        onClick={toggleMute}
                        aria-label={isMuted ? 'Unmute video' : 'Mute video'}
                        className="min-w-[44px] min-h-[44px] flex items-center justify-center rounded-full text-roseGold-100 hover:bg-white/10 transition"
                      >
                        {isMuted ? (
                          <VolumeX className="w-4 h-4" />
                        ) : (
                          <Volume2 className="w-4 h-4" />
                        )}
                      </button>
                    </div>

                    <button
                      type="button"
                      onClick={() => setUseNativeControls(true)}
                      className="min-h-[44px] px-3 text-[11px] uppercase tracking-[0.18em] text-roseGold-200/85 hover:text-roseGold-100 transition"
                    >
                      Controls
                    </button>
                  </div>
                </>
              )}
            </div>
          </div>
        ) : (
          <div className="relative rounded-[28px] border border-roseGold-300/35 bg-[#2a0613]/60 backdrop-blur-md aspect-video flex flex-col items-center justify-center p-6 sm:p-8 text-center shadow-[0_24px_70px_rgba(0,0,0,0.5),0_0_30px_rgba(224,150,134,0.12)] overflow-hidden">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 opacity-40"
              style={{
                background:
                  'radial-gradient(circle at center, rgba(224, 150, 134, 0.25) 0%, transparent 65%)',
              }}
            />

            <motion.div
              animate={{ scale: [1, 1.09, 1] }}
              transition={{ duration: 2.8, repeat: Infinity, ease: 'easeInOut' }}
              className="relative z-10 w-18 h-18 sm:w-20 sm:h-20 p-5 rounded-full flex items-center justify-center border border-roseGold-200/60 bg-gradient-to-br from-[#6e1430]/90 to-[#2b0613]/95 shadow-[0_0_32px_rgba(248,220,214,0.35)] mb-5"
            >
              <motion.span
                aria-hidden="true"
                animate={{ scale: [1, 1.4, 1], opacity: [0.5, 0, 0.5] }}
                transition={{ duration: 2.8, repeat: Infinity, ease: 'easeOut' }}
                className="absolute inset-0 rounded-full border border-roseGold-200/60"
              />
              <Play className="w-7 h-7 sm:w-8 sm:h-8 text-roseGold-100 fill-roseGold-200/75 ml-0.5" />
            </motion.div>

            <div className="relative z-10 flex items-center gap-2 text-xs uppercase tracking-[0.24em] text-roseGold-300/90 mb-2">
              <Film className="w-3.5 h-3.5" />
              <span>Auto Portrait / Landscape Ready</span>
            </div>

            <p className="relative z-10 text-xs sm:text-sm text-roseGold-100/80 max-w-md leading-relaxed">
              Drop any <code className="text-roseGold-100">.mp4</code>,{' '}
              <code className="text-roseGold-100">.webm</code>, or{' '}
              <code className="text-roseGold-100">.mov</code> file into{' '}
              <code className="text-roseGold-100">src/assets/sweety/video/</code> and it will
              auto-frame cleanly.
            </p>
          </div>
        )}
      </motion.div>
    </section>
  );
}
