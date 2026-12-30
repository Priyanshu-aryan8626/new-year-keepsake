import { useEffect, useMemo, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

function RosePetalSvg({ className, fill, stroke }) {
  return (
    <svg
      viewBox="0 0 36 42"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <path
        d="M18 2C11 6 3 14.5 3.5 24.5C4 33 11 38.5 18 40C25 38.5 32 33 32.5 24.5C33 14.5 25 6 18 2Z"
        fill={fill}
        stroke={stroke}
        strokeWidth="0.7"
        strokeOpacity="0.4"
      />
      <path
        d="M18 6C15 14 14.5 25 18 37"
        stroke={stroke}
        strokeWidth="0.6"
        strokeOpacity="0.28"
        strokeLinecap="round"
      />
    </svg>
  );
}

function SoftHeartSvg({ className, fill, style }) {
  return (
    <svg
      viewBox="0 0 32 30"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      style={style}
      aria-hidden="true"
    >
      <path
        d="M16 27.2C14.8 26.2 3 16.9 3 9.4C3 4.9 6.5 1.8 10.6 1.8C13.1 1.8 15 3.1 16 4.7C17 3.1 18.9 1.8 21.4 1.8C25.5 1.8 29 4.9 29 9.4C29 16.9 17.2 26.2 16 27.2Z"
        fill={fill}
      />
    </svg>
  );
}

const PETAL_PALETTES = [
  { fill: 'rgba(190, 38, 76, 0.58)', stroke: '#f8dcd6' }, // soft crimson
  { fill: 'rgba(244, 178, 178, 0.48)', stroke: '#fdf2f0' }, // blush
  { fill: 'rgba(224, 150, 134, 0.52)', stroke: '#f8dcd6' }, // rose-gold
  { fill: 'rgba(148, 25, 60, 0.62)', stroke: '#eeb9ae' }, // velvet rose
];

function createSeeded(seed) {
  let s = seed;
  return () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

export default function FloatingHeartsRoses() {
  const [trails, setTrails] = useState([]);
  const lastTrailTimeRef = useRef(0);
  const trailIdRef = useRef(0);

  // Responsive count: lighter on narrow screens for silky 60fps
  const [isMobile, setIsMobile] = useState(
    () => typeof window !== 'undefined' && window.innerWidth < 768
  );

  useEffect(() => {
    const onResize = () => setIsMobile(window.innerWidth < 768);
    window.addEventListener('resize', onResize, { passive: true });
    return () => window.removeEventListener('resize', onResize);
  }, []);

  const { petals, hearts, dust } = useMemo(() => {
    const rand = createSeeded(20212027);
    const petalCount = isMobile ? 12 : 20;
    const heartCount = isMobile ? 7 : 12;
    const dustCount = isMobile ? 18 : 34;

    const petalsArr = Array.from({ length: petalCount }, (_, i) => {
      const palette = PETAL_PALETTES[i % PETAL_PALETTES.length];
      return {
        id: `petal-${i}`,
        left: `${(rand() * 100).toFixed(2)}%`,
        size: 16 + rand() * 18,
        duration: 12 + rand() * 12,
        delay: -(rand() * 20),
        swayX: (rand() - 0.5) * 90,
        rotateStart: rand() * 360,
        rotateEnd: rand() * 360 + (rand() > 0.5 ? 260 : -260),
        palette,
        opacity: 0.45 + rand() * 0.4,
      };
    });

    const heartsArr = Array.from({ length: heartCount }, (_, i) => ({
      id: `heart-${i}`,
      left: `${(rand() * 100).toFixed(2)}%`,
      size: 14 + rand() * 22,
      duration: 14 + rand() * 14,
      delay: -(rand() * 18),
      driftX: (rand() - 0.5) * 60,
      opacity: 0.16 + rand() * 0.22,
      color:
        i % 3 === 0
          ? 'rgba(248, 220, 214, 0.7)'
          : i % 3 === 1
            ? 'rgba(224, 150, 134, 0.65)'
            : 'rgba(190, 42, 82, 0.65)',
    }));

    const dustArr = Array.from({ length: dustCount }, (_, i) => ({
      id: `dust-${i}`,
      left: `${(rand() * 100).toFixed(2)}%`,
      top: `${(rand() * 100).toFixed(2)}%`,
      size: 2 + rand() * 3.5,
      duration: 4 + rand() * 5,
      delay: -(rand() * 8),
      driftY: -(18 + rand() * 28),
    }));

    return { petals: petalsArr, hearts: heartsArr, dust: dustArr };
  }, [isMobile]);

  useEffect(() => {
    const spawnTrail = (x, y, burstCount = 1) => {
      const now = performance.now();
      if (burstCount === 1 && now - lastTrailTimeRef.current < 55) return;
      lastTrailTimeRef.current = now;

      const newItems = Array.from({ length: burstCount }, () => {
        const id = ++trailIdRef.current;
        const isHeart = Math.random() > 0.52;
        const angle = Math.random() * Math.PI * 2;
        const spread = burstCount > 1 ? 18 + Math.random() * 28 : 8 + Math.random() * 12;
        return {
          id,
          x: x + (Math.random() - 0.5) * (burstCount > 1 ? 14 : 6),
          y: y + (Math.random() - 0.5) * (burstCount > 1 ? 14 : 6),
          dx: Math.cos(angle) * spread,
          dy: Math.sin(angle) * spread - 18,
          isHeart,
          size: isHeart ? 10 + Math.random() * 8 : 4 + Math.random() * 4,
        };
      });

      setTrails((prev) => [...prev.slice(-26), ...newItems]);

      window.setTimeout(() => {
        const ids = new Set(newItems.map((n) => n.id));
        setTrails((prev) => prev.filter((item) => !ids.has(item.id)));
      }, 900);
    };

    const handlePointerMove = (e) => {
      if (e.pointerType === 'mouse' || e.pointerType === 'touch') {
        spawnTrail(e.clientX, e.clientY, 1);
      }
    };

    const handlePointerDown = (e) => {
      spawnTrail(e.clientX, e.clientY, 4);
    };

    window.addEventListener('pointermove', handlePointerMove, { passive: true });
    window.addEventListener('pointerdown', handlePointerDown, { passive: true });
    return () => {
      window.removeEventListener('pointermove', handlePointerMove);
      window.removeEventListener('pointerdown', handlePointerDown);
    };
  }, []);

  return (
    <div
      aria-hidden="true"
      className="fixed inset-0 z-0 overflow-hidden pointer-events-none select-none bg-[#17030a]"
    >
      {/* Deep velvet-crimson / midnight-rose gradient backdrop */}
      <div
        className="absolute inset-0"
        style={{
          backgroundImage:
            'radial-gradient(circle at 20% 15%, rgba(139, 30, 63, 0.42) 0%, transparent 45%), radial-gradient(circle at 82% 28%, rgba(224, 150, 134, 0.2) 0%, transparent 42%), radial-gradient(circle at 50% 88%, rgba(82, 14, 36, 0.65) 0%, transparent 55%), linear-gradient(165deg, #160209 0%, #2b0614 48%, #3f091d 100%)',
        }}
      />

      {/* Subtle breathing ambient glow orbs */}
      <div
        className="absolute -top-24 -left-24 w-[42vw] h-[42vw] max-w-[560px] max-h-[560px] rounded-full blur-3xl animate-glow-breathe"
        style={{ background: 'radial-gradient(circle, rgba(224, 150, 134, 0.22), transparent 70%)' }}
      />
      <div
        className="absolute bottom-[-12%] right-[-8%] w-[48vw] h-[48vw] max-w-[640px] max-h-[640px] rounded-full blur-3xl animate-glow-breathe"
        style={{
          background: 'radial-gradient(circle, rgba(168, 30, 72, 0.34), transparent 70%)',
          animationDelay: '3.5s',
        }}
      />

      {/* Drifting golden dust sparkles */}
      {dust.map((speck) => (
        <motion.span
          key={speck.id}
          className="absolute rounded-full"
          style={{
            left: speck.left,
            top: speck.top,
            width: speck.size,
            height: speck.size,
            background:
              'radial-gradient(circle, rgba(255, 240, 224, 0.95) 0%, rgba(224, 150, 134, 0.65) 50%, transparent 100%)',
            boxShadow: '0 0 8px rgba(248, 220, 214, 0.6)',
            willChange: 'transform, opacity',
          }}
          animate={{
            y: [0, speck.driftY, 0],
            opacity: [0.15, 0.85, 0.15],
            scale: [0.8, 1.25, 0.8],
          }}
          transition={{
            duration: speck.duration,
            delay: speck.delay,
            repeat: Infinity,
            ease: 'easeInOut',
          }}
        />
      ))}

      {/* Smoothly floating translucent glowing hearts */}
      {hearts.map((heart) => (
        <motion.div
          key={heart.id}
          className="absolute bottom-[-48px]"
          style={{
            left: heart.left,
            width: heart.size,
            height: heart.size,
            filter: 'drop-shadow(0 0 10px rgba(224, 150, 134, 0.35))',
            willChange: 'transform, opacity',
          }}
          initial={{ y: 0, x: 0, opacity: 0, scale: 0.7 }}
          animate={{
            y: ['0vh', '-115vh'],
            x: [0, heart.driftX, -heart.driftX * 0.6, heart.driftX * 0.3],
            opacity: [0, heart.opacity, heart.opacity, 0],
            scale: [0.75, 1.05, 0.95, 1.1],
          }}
          transition={{
            duration: heart.duration,
            delay: heart.delay,
            repeat: Infinity,
            ease: 'linear',
          }}
        >
          <SoftHeartSvg className="w-full h-full" fill={heart.color} />
        </motion.div>
      ))}

      {/* Delicate falling rose petals */}
      {petals.map((petal) => (
        <motion.div
          key={petal.id}
          className="absolute top-[-56px]"
          style={{
            left: petal.left,
            width: petal.size,
            height: petal.size * 1.16,
            filter: 'drop-shadow(0 4px 10px rgba(0, 0, 0, 0.25))',
            willChange: 'transform, opacity',
          }}
          initial={{ y: 0, x: 0, rotate: petal.rotateStart, opacity: 0 }}
          animate={{
            y: ['0vh', '114vh'],
            x: [0, petal.swayX, -petal.swayX * 0.55, petal.swayX * 0.35],
            rotate: [petal.rotateStart, petal.rotateEnd],
            opacity: [0, petal.opacity, petal.opacity * 0.9, 0],
          }}
          transition={{
            duration: petal.duration,
            delay: petal.delay,
            repeat: Infinity,
            ease: 'linear',
          }}
        >
          <RosePetalSvg
            className="w-full h-full"
            fill={petal.palette.fill}
            stroke={petal.palette.stroke}
          />
        </motion.div>
      ))}

      {/* Cursor & touch sparkle trail */}
      <AnimatePresence>
        {trails.map((item) => (
          <motion.div
            key={item.id}
            className="fixed left-0 top-0 pointer-events-none"
            style={{
              x: item.x,
              y: item.y,
              willChange: 'transform, opacity',
            }}
            initial={{ opacity: 0.95, scale: 0.4, x: item.x, y: item.y }}
            animate={{
              opacity: 0,
              scale: item.isHeart ? 1.15 : 1.5,
              x: item.x + item.dx,
              y: item.y + item.dy,
            }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.85, ease: 'easeOut' }}
          >
            {item.isHeart ? (
              <SoftHeartSvg
                className="-translate-x-1/2 -translate-y-1/2 drop-shadow-[0_0_8px_rgba(248,220,214,0.85)]"
                fill="#f8dcd6"
                style={{ width: item.size, height: item.size }}
              />
            ) : (
              <span
                className="block -translate-x-1/2 -translate-y-1/2 rounded-full"
                style={{
                  width: item.size,
                  height: item.size,
                  background: '#fdf2f0',
                  boxShadow: '0 0 10px 2px rgba(248, 220, 214, 0.85)',
                }}
              />
            )}
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  );
}
