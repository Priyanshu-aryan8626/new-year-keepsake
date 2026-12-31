import { useEffect, useMemo } from 'react';
import { motion } from 'framer-motion';
import confetti from 'canvas-confetti';
import { getPresetById } from './presets.js';

function seeded(seed) {
  let s = seed;
  return () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

function HeartShapeSvg({ color }) {
  return (
    <svg viewBox="0 0 32 30" className="w-full h-full" fill="none" aria-hidden="true">
      <path
        d="M16 27.2C14.8 26.2 3 16.9 3 9.4C3 4.9 6.5 1.8 10.6 1.8C13.1 1.8 15 3.1 16 4.7C17 3.1 18.9 1.8 21.4 1.8C25.5 1.8 29 4.9 29 9.4C29 16.9 17.2 26.2 16 27.2Z"
        fill={color}
      />
    </svg>
  );
}

function RosePetalMiniSvg({ color }) {
  return (
    <svg viewBox="0 0 36 42" className="w-full h-full" fill="none" aria-hidden="true">
      <path
        d="M18 2C11 6 3 14.5 3.5 24.5C4 33 11 38.5 18 40C25 38.5 32 33 32.5 24.5C33 14.5 25 6 18 2Z"
        fill={color}
      />
    </svg>
  );
}

function SakuraPetalSvg({ color }) {
  return (
    <svg viewBox="0 0 28 28" className="w-full h-full" fill="none" aria-hidden="true">
      <path
        d="M14 2C9 5 4 11 5 18C6 23 10.5 26 14 24.5C17.5 26 22 23 23 18C24 11 19 5 14 2Z"
        fill={color}
      />
    </svg>
  );
}

function PaperPlaneSvg({ color }) {
  return (
    <svg viewBox="0 0 36 28" className="w-full h-full" fill="none" aria-hidden="true">
      <path
        d="M2 14L34 2L24 26L16 17L2 14Z"
        fill={color}
        fillOpacity="0.32"
        stroke={color}
        strokeWidth="1.2"
        strokeLinejoin="round"
      />
      <path d="M34 2L16 17" stroke={color} strokeWidth="1" strokeOpacity="0.7" />
    </svg>
  );
}

function SnowflakeSvg({ color }) {
  return (
    <svg viewBox="0 0 24 24" className="w-full h-full" fill="none" aria-hidden="true">
      <path
        d="M12 2V22M2 12H22M4.9 4.9L19.1 19.1M19.1 4.9L4.9 19.1"
        stroke={color}
        strokeWidth="1.4"
        strokeLinecap="round"
      />
    </svg>
  );
}

export default function AnimationEngine({ presetId }) {
  const preset = getPresetById(presetId);

  // Subtle canvas-confetti bursts for festive firework / confetti presets
  useEffect(() => {
    const isFireworks =
      preset.id === 'midnight-fireworks' || preset.id === 'royal-fireworks';
    const isCheers = preset.id === 'golden-cheers';
    if (!isFireworks && preset.id !== 'confetti-rain' && !isCheers) {
      return undefined;
    }

    const fire = () => {
      if (isFireworks) {
        confetti({
          particleCount: 28,
          spread: 360,
          startVelocity: 20,
          decay: 0.94,
          scalar: 0.85,
          ticks: 130,
          gravity: 0.45,
          origin: { x: 0.18 + Math.random() * 0.64, y: 0.18 + Math.random() * 0.32 },
          colors:
            preset.id === 'royal-fireworks'
              ? ['#f59e0b', '#fbbf24', '#d97706', '#60a5fa', '#ffffff']
              : ['#ffd54f', '#ff8a65', '#f48fb1', '#81d4fa', '#ffffff'],
          zIndex: 1,
        });
      } else if (isCheers) {
        confetti({
          particleCount: 12,
          spread: 65,
          startVelocity: 24,
          gravity: 0.42,
          ticks: 140,
          scalar: 0.78,
          origin: { x: 0.5, y: 0.35 },
          colors: ['#fde68a', '#fbbf24', '#f59e0b', '#fffbeb'],
          zIndex: 1,
        });
      } else {
        confetti({
          particleCount: 10,
          angle: 270,
          spread: 110,
          startVelocity: 10,
          gravity: 0.38,
          ticks: 220,
          scalar: 0.8,
          origin: { x: Math.random(), y: -0.05 },
          colors: ['#f7a8b8', '#fde68a', '#c4b5fd', '#7dd3fc', '#f8fafc'],
          zIndex: 1,
        });
      }
    };

    const initialTimer = window.setTimeout(fire, 450);
    const interval = window.setInterval(fire, isFireworks ? 3200 : isCheers ? 3600 : 1800);
    return () => {
      window.clearTimeout(initialTimer);
      window.clearInterval(interval);
    };
  }, [preset.id]);

  const particles = useMemo(() => {
    const rand = seeded(preset.id.split('').reduce((acc, ch) => acc + ch.charCodeAt(0) * 17, 101));
    return Array.from({ length: 24 }, (_, i) => ({
      id: i,
      left: `${(rand() * 100).toFixed(2)}%`,
      top: `${(rand() * 100).toFixed(2)}%`,
      size: 6 + rand() * 20,
      duration: 6 + rand() * 10,
      delay: -(rand() * 12),
      driftX: (rand() - 0.5) * 90,
      driftY: (rand() - 0.5) * 60,
      opacity: 0.25 + rand() * 0.6,
      rotate: rand() * 360,
    }));
  }, [preset.id]);

  return (
    <div
      aria-hidden="true"
      className="fixed inset-0 z-0 overflow-hidden pointer-events-none select-none"
      style={{ background: preset.bgGradient }}
    >
      {/* Golden Cheers / Party Toast (Male) */}
      {preset.id === 'golden-cheers' && (
        <>
          <div
            className="absolute inset-0 opacity-45"
            style={{
              backgroundImage:
                'radial-gradient(circle at 50% 85%, rgba(251,191,36,0.28), transparent 55%), radial-gradient(circle at 20% 20%, rgba(253,230,138,0.16), transparent 45%)',
            }}
          />
          {particles.map((p) => (
            <motion.span
              key={p.id}
              className="absolute bottom-[-36px] rounded-full border border-amber-200/60"
              style={{
                left: p.left,
                width: 6 + p.size * 0.85,
                height: 6 + p.size * 0.85,
                background:
                  'radial-gradient(circle at 30% 30%, rgba(255,251,235,0.65), rgba(251,191,36,0.18))',
                boxShadow: '0 0 12px rgba(251,191,36,0.35)',
              }}
              animate={{
                y: ['0vh', '-115vh'],
                x: [0, p.driftX * 0.35, -p.driftX * 0.25],
                opacity: [0, p.opacity + 0.15, 0],
              }}
              transition={{ duration: p.duration, delay: p.delay, repeat: Infinity, ease: 'linear' }}
            />
          ))}
        </>
      )}

      {/* Midnight Neon (Male) */}
      {preset.id === 'midnight-neon' && (
        <>
          {particles.slice(0, 8).map((p) => (
            <motion.span
              key={`streak-${p.id}`}
              className="absolute h-[2px] w-36 rounded-full"
              style={{
                left: `${(p.id * 14) % 90}%`,
                top: `${(p.id * 13) % 85}%`,
                rotate: '-24deg',
                background:
                  p.id % 2 === 0
                    ? 'linear-gradient(90deg, transparent, #38bdf8, transparent)'
                    : 'linear-gradient(90deg, transparent, #60a5fa, transparent)',
                boxShadow: '0 0 14px rgba(56,189,248,0.75)',
              }}
              animate={{ x: [-140, 220], opacity: [0, 0.9, 0] }}
              transition={{ duration: 4 + (p.id % 3), delay: p.delay, repeat: Infinity, ease: 'easeInOut' }}
            />
          ))}
          {particles.slice(0, 12).map((p) => (
            <motion.span
              key={`bokeh-${p.id}`}
              className="absolute rounded-full blur-sm"
              style={{
                left: p.left,
                top: p.top,
                width: 14 + p.size * 1.4,
                height: 14 + p.size * 1.4,
                background: p.id % 2 === 0 ? 'rgba(56,189,248,0.22)' : 'rgba(59,130,246,0.2)',
              }}
              animate={{ y: [0, -24, 0], opacity: [0.2, 0.65, 0.2] }}
              transition={{ duration: 6 + (p.id % 4), delay: p.delay, repeat: Infinity, ease: 'easeInOut' }}
            />
          ))}
        </>
      )}

      {/* Emerald Aurora (Male) */}
      {preset.id === 'emerald-aurora' && (
        <>
          {[0, 1, 2].map((band) => (
            <motion.div
              key={band}
              className="absolute -inset-x-1/4 h-[48vh] blur-3xl opacity-40"
              style={{
                top: `${band * 20}%`,
                background:
                  band === 0
                    ? 'linear-gradient(90deg, transparent, #10b981, #2dd4bf, transparent)'
                    : band === 1
                      ? 'linear-gradient(90deg, transparent, #34d399, #0ea5e9, transparent)'
                      : 'linear-gradient(90deg, transparent, #2dd4bf, #059669, transparent)',
              }}
              animate={{ x: ['-10%', '10%', '-10%'], skewY: [-3, 3, -3] }}
              transition={{ duration: 12 + band * 4, repeat: Infinity, ease: 'easeInOut' }}
            />
          ))}
          {particles.slice(0, 16).map((p) => (
            <motion.span
              key={`es-${p.id}`}
              className="absolute rounded-full bg-emerald-100"
              style={{ left: p.left, top: p.top, width: 2.5, height: 2.5 }}
              animate={{ opacity: [0.15, 0.9, 0.15] }}
              transition={{ duration: 3 + (p.id % 3), delay: p.delay, repeat: Infinity }}
            />
          ))}
        </>
      )}

      {/* Royal Fireworks (Male) */}
      {preset.id === 'royal-fireworks' && (
        <>
          {particles.slice(0, 8).map((p) => (
            <motion.div
              key={`rf-${p.id}`}
              className="absolute rounded-full border-2"
              style={{
                left: p.left,
                top: p.top,
                width: 84,
                height: 84,
                borderColor:
                  p.id % 3 === 0
                    ? 'rgba(251,191,36,0.55)'
                    : p.id % 3 === 1
                      ? 'rgba(217,119,6,0.5)'
                      : 'rgba(96,165,250,0.45)',
              }}
              animate={{ scale: [0.1, 1.9], opacity: [0.85, 0] }}
              transition={{ duration: 3.2, delay: p.delay, repeat: Infinity, ease: 'easeOut' }}
            />
          ))}
        </>
      )}

      {/* Rose Petals & Hearts (Female) */}
      {preset.id === 'rose-petals-hearts' && (
        <>
          {particles.slice(0, 12).map((p) => (
            <motion.div
              key={`rph-p-${p.id}`}
              className="absolute top-[-40px]"
              style={{ left: p.left, width: 14 + p.size * 0.65, height: 16 + p.size * 0.72 }}
              animate={{
                y: ['0vh', '114vh'],
                x: [0, p.driftX * 0.7, -p.driftX * 0.4],
                rotate: [p.rotate, p.rotate + 280],
                opacity: [0, 0.72, 0],
              }}
              transition={{ duration: p.duration + 4, delay: p.delay, repeat: Infinity, ease: 'linear' }}
            >
              <RosePetalMiniSvg
                color={p.id % 2 === 0 ? 'rgba(244,167,185,0.65)' : 'rgba(219,70,110,0.55)'}
              />
            </motion.div>
          ))}
          {particles.slice(0, 9).map((p) => (
            <motion.div
              key={`rph-h-${p.id}`}
              className="absolute bottom-[-40px]"
              style={{ left: p.left, width: 14 + p.size * 0.6, height: 14 + p.size * 0.6 }}
              animate={{
                y: ['0vh', '-114vh'],
                x: [0, p.driftX * 0.4],
                opacity: [0, 0.36, 0],
              }}
              transition={{ duration: p.duration + 6, delay: p.delay, repeat: Infinity, ease: 'linear' }}
            >
              <HeartShapeSvg color="rgba(253,220,228,0.75)" />
            </motion.div>
          ))}
        </>
      )}

      {/* Cherry Blossom Bloom (Female) */}
      {preset.id === 'cherry-blossom-bloom' && (
        <>
          {particles.slice(0, 18).map((p) => (
            <motion.div
              key={`cbb-${p.id}`}
              className="absolute top-[-40px]"
              style={{ left: p.left, width: 13 + p.size * 0.6, height: 13 + p.size * 0.6 }}
              animate={{
                y: ['0vh', '114vh'],
                x: [0, p.driftX * 0.9, -p.driftX * 0.5],
                rotate: [p.rotate, p.rotate + 340],
                opacity: [0, 0.85, 0],
              }}
              transition={{ duration: p.duration + 3, delay: p.delay, repeat: Infinity, ease: 'linear' }}
            >
              <SakuraPetalSvg color={p.id % 2 === 0 ? 'rgba(249,168,212,0.8)' : 'rgba(255,241,247,0.7)'} />
            </motion.div>
          ))}
        </>
      )}

      {/* Lavender Dream (Female) */}
      {preset.id === 'lavender-dream' && (
        <>
          <motion.div
            className="absolute -top-20 left-1/4 w-[55vw] h-[55vw] rounded-full blur-[95px] opacity-25"
            style={{ background: '#a78bfa' }}
            animate={{ scale: [1, 1.15, 1] }}
            transition={{ duration: 10, repeat: Infinity, ease: 'easeInOut' }}
          />
          {particles.slice(0, 10).map((p) => (
            <motion.div
              key={`lav-h-${p.id}`}
              className="absolute bottom-[-36px]"
              style={{ left: p.left, width: 12 + p.size * 0.55, height: 12 + p.size * 0.55 }}
              animate={{
                y: ['0vh', '-112vh'],
                x: [0, p.driftX * 0.35],
                opacity: [0, 0.42, 0],
              }}
              transition={{ duration: p.duration + 5, delay: p.delay, repeat: Infinity, ease: 'linear' }}
            >
              <HeartShapeSvg color="rgba(221,214,254,0.8)" />
            </motion.div>
          ))}
          {particles.slice(0, 16).map((p) => (
            <motion.span
              key={`lav-s-${p.id}`}
              className="absolute rounded-full bg-violet-100"
              style={{
                left: p.left,
                top: p.top,
                width: 3,
                height: 3,
                boxShadow: '0 0 10px rgba(196,181,253,0.9)',
              }}
              animate={{ opacity: [0.15, 0.95, 0.15], scale: [0.7, 1.4, 0.7] }}
              transition={{ duration: 3 + (p.id % 3), delay: p.delay, repeat: Infinity }}
            />
          ))}
        </>
      )}

      {/* Golden Love Sparklers (Female) */}
      {preset.id === 'golden-love-sparklers' && (
        <>
          {particles.slice(0, 10).map((p) => (
            <motion.div
              key={`gls-h-${p.id}`}
              className="absolute bottom-[-36px]"
              style={{ left: p.left, width: 13 + p.size * 0.55, height: 13 + p.size * 0.55 }}
              animate={{
                y: ['0vh', '-112vh'],
                x: [0, p.driftX * 0.35],
                opacity: [0, 0.4, 0],
              }}
              transition={{ duration: p.duration + 5, delay: p.delay, repeat: Infinity, ease: 'linear' }}
            >
              <HeartShapeSvg color="rgba(253,186,116,0.82)" />
            </motion.div>
          ))}
          {particles.slice(0, 18).map((p) => (
            <motion.span
              key={`gls-f-${p.id}`}
              className="absolute rounded-full"
              style={{
                left: p.left,
                top: p.top,
                width: 4,
                height: 4,
                background: '#fff7ed',
                boxShadow: '0 0 14px 4px rgba(253,186,116,0.75)',
              }}
              animate={{ scale: [0.4, 1.5, 0.4], opacity: [0.2, 1, 0.2] }}
              transition={{ duration: 2.6 + (p.id % 4) * 0.5, delay: p.delay, repeat: Infinity }}
            />
          ))}
        </>
      )}

      {/* Golden Sparklers */}
      {preset.id === 'golden-sparklers' && (
        <>
          <div
            className="absolute inset-0 opacity-45"
            style={{
              backgroundImage:
                'radial-gradient(circle at 25% 25%, rgba(245,201,107,0.22), transparent 45%), radial-gradient(circle at 75% 70%, rgba(255,213,128,0.18), transparent 45%)',
            }}
          />
          {particles.map((p) => (
            <motion.span
              key={p.id}
              className="absolute rounded-full"
              style={{
                left: p.left,
                top: p.top,
                width: Math.max(3, p.size * 0.35),
                height: Math.max(3, p.size * 0.35),
                background: '#fff3c4',
                boxShadow: '0 0 14px 4px rgba(245, 201, 107, 0.75)',
              }}
              animate={{
                scale: [0, 1.5, 0],
                opacity: [0, 1, 0],
                y: [0, -28 - p.size],
                x: [0, p.driftX * 0.25],
              }}
              transition={{ duration: 2.2 + (p.id % 4) * 0.6, delay: p.delay, repeat: Infinity }}
            />
          ))}
        </>
      )}

      {/* Midnight Fireworks */}
      {preset.id === 'midnight-fireworks' && (
        <>
          {particles.slice(0, 18).map((p) => (
            <motion.span
              key={p.id}
              className="absolute rounded-full bg-white"
              style={{
                left: p.left,
                top: p.top,
                width: 2.5,
                height: 2.5,
                boxShadow: '0 0 8px rgba(255,255,255,0.8)',
              }}
              animate={{ opacity: [0.15, 0.85, 0.15] }}
              transition={{ duration: 3 + (p.id % 3), delay: p.delay, repeat: Infinity }}
            />
          ))}
          {particles.slice(0, 6).map((p) => (
            <motion.div
              key={`halo-${p.id}`}
              className="absolute rounded-full border"
              style={{
                left: p.left,
                top: p.top,
                width: 90,
                height: 90,
                borderColor: p.id % 2 === 0 ? 'rgba(255,183,77,0.45)' : 'rgba(244,143,177,0.45)',
              }}
              animate={{ scale: [0.1, 1.8], opacity: [0.8, 0] }}
              transition={{ duration: 3.4, delay: p.delay, repeat: Infinity, ease: 'easeOut' }}
            />
          ))}
        </>
      )}

      {/* Champagne Bubbles */}
      {preset.id === 'champagne-bubbles' &&
        particles.map((p) => (
          <motion.span
            key={p.id}
            className="absolute bottom-[-40px] rounded-full border border-[#f2d398]/55"
            style={{
              left: p.left,
              width: 8 + p.size * 0.9,
              height: 8 + p.size * 0.9,
              background:
                'radial-gradient(circle at 30% 30%, rgba(255,248,220,0.45), rgba(242,211,152,0.08))',
            }}
            animate={{
              y: ['0vh', '-115vh'],
              x: [0, p.driftX * 0.4, -p.driftX * 0.3],
              opacity: [0, p.opacity, 0],
            }}
            transition={{ duration: p.duration + 3, delay: p.delay, repeat: Infinity, ease: 'linear' }}
          />
        ))}

      {/* Confetti Rain */}
      {preset.id === 'confetti-rain' &&
        particles.map((p) => (
          <motion.span
            key={p.id}
            className="absolute top-[-30px] rounded-[2px]"
            style={{
              left: p.left,
              width: 8,
              height: 14,
              backgroundColor: ['#f7a8b8', '#fde68a', '#c4b5fd', '#7dd3fc'][p.id % 4],
            }}
            animate={{
              y: ['0vh', '115vh'],
              x: [0, p.driftX * 0.7],
              rotate: [0, 360 + p.rotate],
              rotateX: [0, 360],
              opacity: [0, 0.85, 0],
            }}
            transition={{ duration: p.duration, delay: p.delay, repeat: Infinity, ease: 'linear' }}
          />
        ))}

      {/* Shooting Stars */}
      {preset.id === 'shooting-stars' && (
        <>
          {particles.map((p) => (
            <span
              key={`star-${p.id}`}
              className="absolute rounded-full bg-white"
              style={{
                left: p.left,
                top: p.top,
                width: 2 + (p.id % 2),
                height: 2 + (p.id % 2),
                opacity: p.opacity,
              }}
            />
          ))}
          {particles.slice(0, 7).map((p) => (
            <motion.span
              key={`shoot-${p.id}`}
              className="absolute h-[2px] w-28 rounded-full"
              style={{
                left: `${(p.id * 15) % 85}%`,
                top: `${(p.id * 11) % 55}%`,
                rotate: '32deg',
                background: 'linear-gradient(90deg, rgba(147,197,253,0), #e0f2fe)',
                boxShadow: '0 0 12px rgba(147,197,253,0.85)',
              }}
              animate={{ x: [-120, 420], y: [-75, 260], opacity: [0, 1, 0] }}
              transition={{
                duration: 2.6,
                delay: p.id * 1.1,
                repeat: Infinity,
                repeatDelay: 2.5,
                ease: 'easeOut',
              }}
            />
          ))}
        </>
      )}

      {/* Aurora Borealis */}
      {preset.id === 'aurora-borealis' && (
        <>
          {[0, 1, 2].map((band) => (
            <motion.div
              key={band}
              className="absolute -inset-x-1/4 h-[52vh] blur-3xl opacity-45"
              style={{
                top: `${band * 18}%`,
                background:
                  band === 0
                    ? 'linear-gradient(90deg, transparent, #2dd4bf, #38bdf8, transparent)'
                    : band === 1
                      ? 'linear-gradient(90deg, transparent, #a78bfa, #34d399, transparent)'
                      : 'linear-gradient(90deg, transparent, #5eead4, #818cf8, transparent)',
              }}
              animate={{ x: ['-12%', '12%', '-12%'], skewY: [-4, 4, -4] }}
              transition={{ duration: 14 + band * 4, repeat: Infinity, ease: 'easeInOut' }}
            />
          ))}
        </>
      )}

      {/* Floating Lanterns */}
      {preset.id === 'floating-lanterns' &&
        particles.slice(0, 14).map((p) => (
          <motion.div
            key={p.id}
            className="absolute bottom-[-60px] rounded-t-full rounded-b-lg"
            style={{
              left: p.left,
              width: 18 + p.size * 0.7,
              height: 24 + p.size * 0.9,
              background:
                'radial-gradient(circle at 50% 65%, #fff7ed 0%, #fb923c 55%, #b45309 100%)',
              boxShadow: '0 0 28px rgba(251, 146, 60, 0.55)',
            }}
            animate={{
              y: ['0vh', '-120vh'],
              x: [0, p.driftX * 0.5, -p.driftX * 0.3],
              opacity: [0, 0.9, 0.85, 0],
            }}
            transition={{ duration: p.duration + 6, delay: p.delay, repeat: Infinity, ease: 'linear' }}
          />
        ))}

      {/* Galaxy Drift */}
      {preset.id === 'galaxy-drift' && (
        <>
          <motion.div
            className="absolute -top-24 -left-24 w-[60vw] h-[60vw] rounded-full blur-3xl opacity-30"
            style={{ background: 'radial-gradient(circle, #7c3aed, transparent 70%)' }}
            animate={{ scale: [1, 1.15, 1] }}
            transition={{ duration: 12, repeat: Infinity, ease: 'easeInOut' }}
          />
          <motion.div
            className="absolute -bottom-24 -right-24 w-[55vw] h-[55vw] rounded-full blur-3xl opacity-25"
            style={{ background: 'radial-gradient(circle, #3b82f6, transparent 70%)' }}
            animate={{ scale: [1.1, 0.95, 1.1] }}
            transition={{ duration: 14, repeat: Infinity, ease: 'easeInOut' }}
          />
          {particles.map((p) => (
            <motion.span
              key={p.id}
              className="absolute rounded-full bg-violet-100"
              style={{
                left: p.left,
                top: p.top,
                width: 2 + (p.id % 3),
                height: 2 + (p.id % 3),
                boxShadow: '0 0 8px rgba(196,181,253,0.8)',
              }}
              animate={{ opacity: [0.2, 1, 0.2], scale: [0.8, 1.3, 0.8] }}
              transition={{ duration: 3 + (p.id % 4), delay: p.delay, repeat: Infinity }}
            />
          ))}
        </>
      )}

      {/* Cherry Blossoms */}
      {preset.id === 'cherry-blossoms' &&
        particles.slice(0, 18).map((p) => (
          <motion.div
            key={p.id}
            className="absolute top-[-40px]"
            style={{ left: p.left, width: 12 + p.size * 0.55, height: 12 + p.size * 0.55 }}
            animate={{
              y: ['0vh', '114vh'],
              x: [0, p.driftX, -p.driftX * 0.5],
              rotate: [p.rotate, p.rotate + 320],
              opacity: [0, 0.8, 0],
            }}
            transition={{ duration: p.duration + 3, delay: p.delay, repeat: Infinity, ease: 'linear' }}
          >
            <SakuraPetalSvg color={p.id % 2 === 0 ? 'rgba(249,168,212,0.75)' : 'rgba(253,242,248,0.65)'} />
          </motion.div>
        ))}

      {/* Firefly Meadow */}
      {preset.id === 'firefly-meadow' &&
        particles.map((p) => (
          <motion.span
            key={p.id}
            className="absolute rounded-full"
            style={{
              left: p.left,
              top: p.top,
              width: 5 + (p.id % 4),
              height: 5 + (p.id % 4),
              background: '#fef08a',
              boxShadow: '0 0 18px 6px rgba(253, 224, 71, 0.55)',
            }}
            animate={{
              x: [0, p.driftX * 0.6, -p.driftX * 0.4, 0],
              y: [0, p.driftY * 0.7, -p.driftY * 0.5, 0],
              opacity: [0.1, 0.95, 0.2, 0.1],
            }}
            transition={{ duration: 6 + (p.id % 5), delay: p.delay, repeat: Infinity, ease: 'easeInOut' }}
          />
        ))}

      {/* Gentle Snowdrift */}
      {preset.id === 'gentle-snowdrift' &&
        particles.slice(0, 20).map((p) => (
          <motion.div
            key={p.id}
            className="absolute top-[-40px]"
            style={{ left: p.left, width: 10 + p.size * 0.6, height: 10 + p.size * 0.6 }}
            animate={{
              y: ['0vh', '114vh'],
              x: [0, p.driftX * 0.6, -p.driftX * 0.3],
              rotate: [0, 240],
              opacity: [0, p.opacity + 0.15, 0],
            }}
            transition={{ duration: p.duration + 5, delay: p.delay, repeat: Infinity, ease: 'linear' }}
          >
            <SnowflakeSvg color="rgba(224,242,254,0.85)" />
          </motion.div>
        ))}

      {/* Watercolor Glow */}
      {preset.id === 'watercolor-glow' &&
        ['#f5d0fe', '#bfdbfe', '#fde68a', '#fbcfe8'].map((color, idx) => (
          <motion.div
            key={color}
            className="absolute rounded-full blur-[90px] opacity-25"
            style={{
              width: '44vw',
              height: '44vw',
              background: color,
              left: `${idx * 22 - 8}%`,
              top: `${(idx % 2) * 35}%`,
            }}
            animate={{ x: [0, 50, -30, 0], y: [0, -40, 35, 0], scale: [1, 1.12, 0.95, 1] }}
            transition={{ duration: 15 + idx * 3, repeat: Infinity, ease: 'easeInOut' }}
          />
        ))}

      {/* Paper Planes */}
      {preset.id === 'paper-planes' &&
        particles.slice(0, 10).map((p) => (
          <motion.div
            key={p.id}
            className="absolute bottom-[-50px]"
            style={{ left: p.left, width: 26 + p.size * 0.7, height: 20 + p.size * 0.5 }}
            animate={{
              y: ['0vh', '-120vh'],
              x: [0, 80 + p.driftX * 0.6],
              opacity: [0, 0.8, 0],
            }}
            transition={{ duration: p.duration + 4, delay: p.delay, repeat: Infinity, ease: 'linear' }}
          >
            <PaperPlaneSvg color="#bae6fd" />
          </motion.div>
        ))}

      {/* Neon Grid Pulse */}
      {preset.id === 'neon-grid-pulse' && (
        <>
          <motion.div
            className="absolute left-1/2 top-[34%] -translate-x-1/2 w-[36vw] h-[36vw] max-w-[360px] max-h-[360px] rounded-full blur-[80px]"
            style={{ background: 'radial-gradient(circle, rgba(244,114,182,0.5), transparent 70%)' }}
            animate={{ opacity: [0.35, 0.75, 0.35], scale: [0.95, 1.08, 0.95] }}
            transition={{ duration: 5, repeat: Infinity, ease: 'easeInOut' }}
          />
          <motion.div
            className="absolute inset-x-[-20%] bottom-[-8%] h-[58%] origin-bottom"
            style={{
              backgroundImage:
                'linear-gradient(rgba(244,114,182,0.28) 1px, transparent 1px), linear-gradient(90deg, rgba(168,85,247,0.28) 1px, transparent 1px)',
              backgroundSize: '48px 48px',
              transform: 'perspective(500px) rotateX(62deg)',
              maskImage: 'linear-gradient(to top, black 40%, transparent 100%)',
              WebkitMaskImage: 'linear-gradient(to top, black 40%, transparent 100%)',
            }}
            animate={{ opacity: [0.45, 0.85, 0.45] }}
            transition={{ duration: 4, repeat: Infinity, ease: 'easeInOut' }}
          />
        </>
      )}

      {/* Glass Orbs */}
      {preset.id === 'glass-orbs' &&
        particles.slice(0, 9).map((p) => (
          <motion.div
            key={p.id}
            className="absolute rounded-full border border-white/15 backdrop-blur-sm"
            style={{
              left: p.left,
              top: p.top,
              width: 56 + p.size * 3.5,
              height: 56 + p.size * 3.5,
              background:
                'radial-gradient(circle at 28% 28%, rgba(199,210,254,0.22), rgba(99,102,241,0.06) 60%, transparent 100%)',
              boxShadow: 'inset 0 0 24px rgba(255,255,255,0.08)',
            }}
            animate={{
              x: [0, p.driftX * 0.5, 0],
              y: [0, p.driftY * 0.7, 0],
              scale: [1, 1.06, 1],
            }}
            transition={{ duration: 10 + (p.id % 5) * 2, delay: p.delay, repeat: Infinity, ease: 'easeInOut' }}
          />
        ))}

      {/* Minimal Ripples */}
      {preset.id === 'minimal-ripples' &&
        [0, 1, 2, 3].map((ring) => (
          <motion.span
            key={ring}
            className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 rounded-full border border-slate-300/20"
            style={{ width: '40vmin', height: '40vmin' }}
            animate={{ scale: [0.3, 2.8], opacity: [0.65, 0] }}
            transition={{
              duration: 7,
              delay: ring * 1.75,
              repeat: Infinity,
              ease: 'easeOut',
            }}
          />
        ))}
    </div>
  );
}
