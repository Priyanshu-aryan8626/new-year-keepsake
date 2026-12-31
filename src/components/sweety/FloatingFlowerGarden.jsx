import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import * as THREE from 'three';
import { motion } from 'framer-motion';
import { RotateCcw, Sparkles } from 'lucide-react';

/**
 * Automatically loads her hero photo from src/assets/sweety/hero/
 * (prefers hero.jpeg or the first image found) to morph into floating petals.
 */
const heroModules = import.meta.glob(
  '../../assets/sweety/hero/*.{jpg,jpeg,png,webp,JPG,JPEG,PNG,WEBP}',
  { eager: true, import: 'default' }
);

const FLOWER_PALETTE = [
  '#ff5fa2', // vibrant pink
  '#ffb347', // amber
  '#b07cff', // purple
  '#60b5ff', // blue
  '#ffc1dc', // light pink
  '#fff4d6', // cream
];

function pointInHeart(x, z, scale = 1) {
  const nx = x / scale;
  const nz = -z / scale;
  const a = nx * nx + nz * nz - 1;
  return a * a * a - nx * nx * nz * nz * nz <= 0;
}

function createCircleTexture() {
  const size = 64;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  const grad = ctx.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
  grad.addColorStop(0, 'rgba(255,255,255,1)');
  grad.addColorStop(0.32, 'rgba(255,255,255,0.88)');
  grad.addColorStop(0.65, 'rgba(255,255,255,0.28)');
  grad.addColorStop(1, 'rgba(255,255,255,0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);
  const texture = new THREE.CanvasTexture(canvas);
  texture.needsUpdate = true;
  return texture;
}

function createFlowerPetalTexture() {
  const size = 64;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  const cx = size / 2;
  const cy = size / 2;

  // Soft 5-petal blossom silhouette for a lush pointillist look
  ctx.save();
  ctx.translate(cx, cy);
  for (let i = 0; i < 5; i += 1) {
    ctx.rotate((Math.PI * 2) / 5);
    const pg = ctx.createRadialGradient(0, -10, 1, 0, -10, 15);
    pg.addColorStop(0, 'rgba(255,255,255,0.98)');
    pg.addColorStop(0.6, 'rgba(255,255,255,0.78)');
    pg.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.fillStyle = pg;
    ctx.beginPath();
    ctx.ellipse(0, -10, 9.5, 13.5, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();

  // Soft glowing core fill so adjacent sprites blend smoothly
  const core = ctx.createRadialGradient(cx, cy, 0, cx, cy, 18);
  core.addColorStop(0, 'rgba(255,255,255,0.96)');
  core.addColorStop(0.65, 'rgba(255,255,255,0.45)');
  core.addColorStop(1, 'rgba(255,255,255,0)');
  ctx.fillStyle = core;
  ctx.fillRect(0, 0, size, size);

  const texture = new THREE.CanvasTexture(canvas);
  texture.needsUpdate = true;
  return texture;
}

/**
 * Samples a tight top-center square crop of the portrait using dense random
 * jitter sampling + an organic elliptical feathered mask (no grid lines or hard box!).
 */
function samplePortraitPetals(imageSrc, targetCount = 14000) {
  return new Promise((resolve) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      const sampleRes = 200;
      const canvas = document.createElement('canvas');
      canvas.width = sampleRes;
      canvas.height = sampleRes;
      const ctx = canvas.getContext('2d', { willReadFrequently: true });

      // Tight square crop anchored slightly toward top-center so her face fills the frame
      const cropSize = Math.min(img.width, img.height);
      const sx = (img.width - cropSize) * 0.5;
      const sy = Math.max(0, (img.height - cropSize) * 0.22);

      // Boost contrast & saturation so eyes, brows, smile & hair pop sharply
      ctx.filter = 'contrast(1.25) saturate(1.35) brightness(1.08)';
      ctx.drawImage(img, sx, sy, cropSize, cropSize, 0, 0, sampleRes, sampleRes);
      const { data } = ctx.getImageData(0, 0, sampleRes, sampleRes);

      const portraitSize = 13.4;
      const results = [];
      let attempts = 0;
      const maxAttempts = targetCount * 8;

      while (results.length < targetCount && attempts < maxAttempts) {
        attempts += 1;

        // Random continuous coordinates (eliminates rectangular grid lines!)
        const u = Math.random();
        const v = Math.random();

        // Organic elliptical portrait mask with feathered edge fade
        const ex = (u - 0.5) / 0.44;
        const ey = (v - 0.49) / 0.48;
        const distSq = ex * ex + ey * ey;
        if (distSq > 1.0) continue;
        if (distSq > 0.68) {
          const keepProb = 1 - (distSq - 0.68) / 0.32;
          if (Math.random() > keepProb * keepProb) continue;
        }

        const ix = Math.min(sampleRes - 1, Math.floor(u * sampleRes));
        const iy = Math.min(sampleRes - 1, Math.floor(v * sampleRes));
        const idx = (iy * sampleRes + ix) * 4;

        const r = data[idx] / 255;
        const g = data[idx + 1] / 255;
        const b = data[idx + 2] / 255;
        const a = data[idx + 3] / 255;
        if (a < 0.2) continue;

        // True perceptual luminance — skip only very dark background pixels
        const luminance = 0.2126 * r + 0.7152 * g + 0.0722 * b;
        if (luminance < 0.06) continue;

        // Keep true RGB fidelity with subtle warm floral vibrancy
        const wr = Math.min(1, r * 1.04 + 0.015);
        const wg = Math.min(1, g * 1.01 + 0.005);
        const wb = Math.min(1, b * 1.02 + 0.008);

        const px = (u - 0.5) * portraitSize;
        const py = (0.5 - v) * portraitSize + 9.2;
        // Subtle 3D relief matching brightness so the face catches soft depth
        const pz = (luminance - 0.45) * 1.15 + (Math.random() - 0.5) * 0.14;

        // Slightly tighter, crisper petals near the face center; fuller near outer hair/edges
        const baseSize = distSq < 0.4 ? 0.34 + Math.random() * 0.12 : 0.42 + Math.random() * 0.18;

        results.push({
          x: px,
          y: py,
          z: pz,
          r: wr,
          g: wg,
          b: wb,
          size: baseSize,
        });
      }

      resolve(results);
    };
    img.onerror = () => resolve([]);
    img.src = imageSrc;
  });
}

function easeInOutCubic(t) {
  return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
}

export default function FloatingFlowerGarden() {
  const sectionRef = useRef(null);
  const containerRef = useRef(null);
  const startTimeRef = useRef(null);
  const hasStartedRef = useRef(false);
  const [hasPlayed, setHasPlayed] = useState(false);

  const heroSrc = useMemo(() => {
    const entries = Object.entries(heroModules).sort(([a], [b]) => {
      if (a.toLowerCase().includes('hero.')) return -1;
      if (b.toLowerCase().includes('hero.')) return 1;
      return a.localeCompare(b, undefined, { numeric: true, sensitivity: 'base' });
    });
    return entries[0]?.[1] ?? null;
  }, []);

  const handleReplay = useCallback(() => {
    hasStartedRef.current = true;
    startTimeRef.current = performance.now();
    setHasPlayed(true);
  }, []);

  useEffect(() => {
    const container = containerRef.current;
    const section = sectionRef.current;
    if (!container || !section) return undefined;

    let disposed = false;
    let rafId = null;

    const width = Math.max(1, container.clientWidth);
    const height = Math.max(1, container.clientHeight);
    const isMobile = window.innerWidth < 768;

    const scene = new THREE.Scene();
    scene.background = new THREE.Color('#090512');
    scene.fog = new THREE.FogExp2('#0e071a', 0.013);

    const camera = new THREE.PerspectiveCamera(48, width / height, 0.1, 200);
    camera.position.set(0, 14, 28);

    const renderer = new THREE.WebGLRenderer({
      antialias: !isMobile,
      powerPreference: 'high-performance',
      alpha: false,
    });
    const pixelRatio = Math.min(window.devicePixelRatio || 1, isMobile ? 2 : 2);
    renderer.setPixelRatio(pixelRatio);
    renderer.setSize(width, height);
    container.appendChild(renderer.domElement);

    const dotTexture = createCircleTexture();
    const petalTexture = createFlowerPetalTexture();
    const disposables = [dotTexture, petalTexture];

    // --- Starry Night Sky ---
    const starCount = isMobile ? 420 : 750;
    const starPos = new Float32Array(starCount * 3);
    const starColors = new Float32Array(starCount * 3);
    for (let i = 0; i < starCount; i += 1) {
      const radius = 55 + Math.random() * 65;
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.random() * Math.PI * 0.48;
      starPos[i * 3] = radius * Math.sin(phi) * Math.cos(theta);
      starPos[i * 3 + 1] = radius * Math.cos(phi) + 8;
      starPos[i * 3 + 2] = radius * Math.sin(phi) * Math.sin(theta) - 10;
      const tint = Math.random();
      starColors[i * 3] = tint > 0.7 ? 1 : 0.88;
      starColors[i * 3 + 1] = tint > 0.7 ? 0.92 : 0.9;
      starColors[i * 3 + 2] = 1;
    }
    const starGeo = new THREE.BufferGeometry();
    starGeo.setAttribute('position', new THREE.BufferAttribute(starPos, 3));
    starGeo.setAttribute('color', new THREE.BufferAttribute(starColors, 3));
    const starMat = new THREE.PointsMaterial({
      size: 0.75,
      map: dotTexture,
      vertexColors: true,
      transparent: true,
      opacity: 0.85,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });
    const stars = new THREE.Points(starGeo, starMat);
    scene.add(stars);
    disposables.push(starGeo, starMat);

    // --- Moon & Soft Halo ---
    const moonGeo = new THREE.SphereGeometry(2.6, 28, 28);
    const moonMat = new THREE.MeshBasicMaterial({ color: '#fff6e0' });
    const moon = new THREE.Mesh(moonGeo, moonMat);
    moon.position.set(16, 24, -44);
    scene.add(moon);

    const haloMat = new THREE.SpriteMaterial({
      map: dotTexture,
      color: '#ffe3c4',
      transparent: true,
      opacity: 0.35,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    const moonHalo = new THREE.Sprite(haloMat);
    moonHalo.position.copy(moon.position);
    moonHalo.scale.set(18, 18, 1);
    scene.add(moonHalo);
    disposables.push(moonGeo, moonMat, haloMat);

    // --- Heart Border Rim (Glowing White/Blush) ---
    const rimCount = isMobile ? 220 : 340;
    const rimPos = new Float32Array(rimCount * 3);
    const heartScale = 9.5;
    for (let i = 0; i < rimCount; i += 1) {
      const t = (i / rimCount) * Math.PI * 2;
      const hx = 16 * Math.pow(Math.sin(t), 3) * (heartScale / 16);
      const hz =
        -(13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t)) *
        (heartScale / 16);
      rimPos[i * 3] = hx;
      rimPos[i * 3 + 1] = 0.2 + Math.sin(t * 7) * 0.08;
      rimPos[i * 3 + 2] = hz;
    }
    const rimGeo = new THREE.BufferGeometry();
    rimGeo.setAttribute('position', new THREE.BufferAttribute(rimPos, 3));
    const rimMat = new THREE.PointsMaterial({
      size: 0.85,
      map: dotTexture,
      color: '#fff1f5',
      transparent: true,
      opacity: 0.95,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });
    const rimPoints = new THREE.Points(rimGeo, rimMat);
    scene.add(rimPoints);
    disposables.push(rimGeo, rimMat);

    // --- Dimmer Surrounding Meadow Flowers ---
    const meadowCount = isMobile ? 550 : 950;
    const meadowPos = new Float32Array(meadowCount * 3);
    const meadowColors = new Float32Array(meadowCount * 3);
    const meadowPalette = [
      new THREE.Color('#4a2d5e'),
      new THREE.Color('#283b5c'),
      new THREE.Color('#5a2944'),
      new THREE.Color('#39465e'),
    ];
    let placedMeadow = 0;
    let attempts = 0;
    while (placedMeadow < meadowCount && attempts < meadowCount * 5) {
      attempts += 1;
      const mx = (Math.random() - 0.5) * 62;
      const mz = (Math.random() - 0.5) * 52;
      if (pointInHeart(mx, mz, heartScale * 1.05)) continue;
      meadowPos[placedMeadow * 3] = mx;
      meadowPos[placedMeadow * 3 + 1] = (Math.random() - 0.5) * 0.25;
      meadowPos[placedMeadow * 3 + 2] = mz;
      const c = meadowPalette[placedMeadow % meadowPalette.length];
      meadowColors[placedMeadow * 3] = c.r;
      meadowColors[placedMeadow * 3 + 1] = c.g;
      meadowColors[placedMeadow * 3 + 2] = c.b;
      placedMeadow += 1;
    }
    const meadowGeo = new THREE.BufferGeometry();
    meadowGeo.setAttribute(
      'position',
      new THREE.BufferAttribute(meadowPos.slice(0, placedMeadow * 3), 3)
    );
    meadowGeo.setAttribute(
      'color',
      new THREE.BufferAttribute(meadowColors.slice(0, placedMeadow * 3), 3)
    );
    const meadowMat = new THREE.PointsMaterial({
      size: 0.6,
      map: dotTexture,
      vertexColors: true,
      transparent: true,
      opacity: 0.55,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });
    scene.add(new THREE.Points(meadowGeo, meadowMat));
    disposables.push(meadowGeo, meadowMat);

    // --- Heart Interior Blinking Fairy-Light Flowers ---
    const flowerCount = isMobile ? 700 : 1250;
    const flowerPos = new Float32Array(flowerCount * 3);
    const flowerBaseColors = new Float32Array(flowerCount * 3);
    const flowerDisplayColors = new Float32Array(flowerCount * 3);
    const flowerPhases = new Float32Array(flowerCount);
    const threePalette = FLOWER_PALETTE.map((hex) => new THREE.Color(hex));

    let placedFlowers = 0;
    let fAttempts = 0;
    while (placedFlowers < flowerCount && fAttempts < flowerCount * 6) {
      fAttempts += 1;
      const fx = (Math.random() - 0.5) * 26;
      const fz = (Math.random() - 0.5) * 24;
      if (!pointInHeart(fx, fz, heartScale * 0.94)) continue;
      flowerPos[placedFlowers * 3] = fx;
      flowerPos[placedFlowers * 3 + 1] = 0.08 + Math.random() * 0.45;
      flowerPos[placedFlowers * 3 + 2] = fz;
      const c = threePalette[Math.floor(Math.random() * threePalette.length)];
      flowerBaseColors[placedFlowers * 3] = c.r;
      flowerBaseColors[placedFlowers * 3 + 1] = c.g;
      flowerBaseColors[placedFlowers * 3 + 2] = c.b;
      flowerDisplayColors[placedFlowers * 3] = c.r;
      flowerDisplayColors[placedFlowers * 3 + 1] = c.g;
      flowerDisplayColors[placedFlowers * 3 + 2] = c.b;
      flowerPhases[placedFlowers] = Math.random() * Math.PI * 2;
      placedFlowers += 1;
    }

    const flowerGeo = new THREE.BufferGeometry();
    flowerGeo.setAttribute(
      'position',
      new THREE.BufferAttribute(flowerPos.slice(0, placedFlowers * 3), 3)
    );
    const flowerColorAttr = new THREE.BufferAttribute(
      flowerDisplayColors.slice(0, placedFlowers * 3),
      3
    );
    flowerGeo.setAttribute('color', flowerColorAttr);
    const flowerMat = new THREE.PointsMaterial({
      size: 0.78,
      map: dotTexture,
      vertexColors: true,
      transparent: true,
      opacity: 0.95,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });
    scene.add(new THREE.Points(flowerGeo, flowerMat));
    disposables.push(flowerGeo, flowerMat);

    // --- Glowing Fluttering Butterflies ---
    const butterflyGroup = new THREE.Group();
    const butterflyCount = isMobile ? 10 : 16;
    const wingGeo = new THREE.CircleGeometry(0.28, 6);
    const butterflies = [];
    for (let i = 0; i < butterflyCount; i += 1) {
      const color = threePalette[i % threePalette.length];
      const wingMat = new THREE.MeshBasicMaterial({
        color,
        side: THREE.DoubleSide,
        transparent: true,
        opacity: 0.9,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      });
      const b = new THREE.Group();
      const leftWing = new THREE.Mesh(wingGeo, wingMat);
      leftWing.position.x = -0.18;
      leftWing.scale.set(1.15, 0.85, 1);
      const rightWing = new THREE.Mesh(wingGeo, wingMat);
      rightWing.position.x = 0.18;
      rightWing.scale.set(1.15, 0.85, 1);
      b.add(leftWing, rightWing);
      butterflyGroup.add(b);
      disposables.push(wingMat);

      butterflies.push({
        group: b,
        leftWing,
        rightWing,
        orbitRadius: 4.5 + Math.random() * 8.5,
        speed: 0.25 + Math.random() * 0.32,
        phase: Math.random() * Math.PI * 2,
        baseY: 2.2 + Math.random() * 11,
        flapSpeed: 10 + Math.random() * 6,
      });
    }
    scene.add(butterflyGroup);
    disposables.push(wingGeo);

    // --- Dense Pointillist Hero Portrait Petals (Custom ShaderMaterial) ---
    let portraitData = null;

    if (heroSrc) {
      const photoPetals = isMobile ? 13000 : 15000;
      samplePortraitPetals(heroSrc, photoPetals).then((samples) => {
        if (disposed || samples.length === 0) return;

        const count = samples.length;
        const pos = new Float32Array(count * 3);
        const startPos = new Float32Array(count * 3);
        const targetPos = new Float32Array(count * 3);
        const col = new Float32Array(count * 3);
        const sizes = new Float32Array(count);
        const delays = new Float32Array(count);

        for (let i = 0; i < count; i += 1) {
          let sx = 0;
          let sz = 0;
          for (let tries = 0; tries < 24; tries += 1) {
            const cx = (Math.random() - 0.5) * 20;
            const cz = (Math.random() - 0.5) * 18;
            if (pointInHeart(cx, cz, heartScale * 0.92)) {
              sx = cx;
              sz = cz;
              break;
            }
          }
          const sy = 0.2 + Math.random() * 0.65;

          startPos[i * 3] = sx;
          startPos[i * 3 + 1] = sy;
          startPos[i * 3 + 2] = sz;

          pos[i * 3] = sx;
          pos[i * 3 + 1] = sy;
          pos[i * 3 + 2] = sz;

          targetPos[i * 3] = samples[i].x;
          targetPos[i * 3 + 1] = samples[i].y;
          targetPos[i * 3 + 2] = samples[i].z;

          col[i * 3] = samples[i].r;
          col[i * 3 + 1] = samples[i].g;
          col[i * 3 + 2] = samples[i].b;

          sizes[i] = samples[i].size;
          delays[i] = Math.random() * 0.34;
        }

        const pGeo = new THREE.BufferGeometry();
        const pAttr = new THREE.BufferAttribute(pos, 3);
        pGeo.setAttribute('position', pAttr);
        pGeo.setAttribute('aColor', new THREE.BufferAttribute(col, 3));
        pGeo.setAttribute('aSize', new THREE.BufferAttribute(sizes, 1));

        const pMat = new THREE.ShaderMaterial({
          uniforms: {
            uTexture: { value: petalTexture },
            uPixelRatio: { value: renderer.getPixelRatio() },
            uOpacity: { value: 0 },
            uScaleFactor: { value: isMobile ? 390.0 : 460.0 },
          },
          vertexShader: `
            attribute vec3 aColor;
            attribute float aSize;
            varying vec3 vColor;
            uniform float uPixelRatio;
            uniform float uScaleFactor;
            void main() {
              vColor = aColor;
              vec4 mvPosition = modelViewMatrix * vec4(position, 1.0);
              gl_PointSize = clamp(aSize * uPixelRatio * (uScaleFactor / max(1.0, -mvPosition.z)), 2.5, 42.0);
              gl_Position = projectionMatrix * mvPosition;
            }
          `,
          fragmentShader: `
            uniform sampler2D uTexture;
            uniform float uOpacity;
            varying vec3 vColor;
            void main() {
              vec4 tex = texture2D(uTexture, gl_PointCoord);
              float alpha = tex.a * uOpacity;
              if (alpha < 0.05) discard;
              gl_FragColor = vec4(vColor, alpha);
            }
          `,
          transparent: true,
          depthWrite: false,
          blending: THREE.NormalBlending,
        });

        const portraitPoints = new THREE.Points(pGeo, pMat);
        scene.add(portraitPoints);
        disposables.push(pGeo, pMat);

        portraitData = {
          count,
          pos,
          startPos,
          targetPos,
          delays,
          attr: pAttr,
          material: pMat,
        };
      });
    }

    // --- Scroll trigger via IntersectionObserver ---
    const io = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting && !hasStartedRef.current) {
          hasStartedRef.current = true;
          startTimeRef.current = performance.now();
          setHasPlayed(true);
        }
      },
      { threshold: 0.25 }
    );
    io.observe(section);

    // --- Resize Observer ---
    const resizeObserver = new ResizeObserver(() => {
      if (disposed || !container) return;
      const w = Math.max(1, container.clientWidth);
      const h = Math.max(1, container.clientHeight);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      const pr = Math.min(window.devicePixelRatio || 1, w < 768 ? 2 : 2);
      renderer.setPixelRatio(pr);
      renderer.setSize(w, h);
      if (portraitData) {
        portraitData.material.uniforms.uPixelRatio.value = pr;
      }
    });
    resizeObserver.observe(container);

    // --- Animation Loop ---
    const settledZ = isMobile ? 22.5 : 21.0;

    const renderFrame = (now) => {
      if (disposed) return;
      rafId = requestAnimationFrame(renderFrame);

      const globalT = now * 0.001;
      const elapsed =
        startTimeRef.current !== null ? Math.max(0, (now - startTimeRef.current) * 0.001) : 0;

      // Twinkle stars & pulse heart border
      stars.rotation.y = globalT * 0.008;
      rimMat.opacity = 0.78 + Math.sin(globalT * 2.2) * 0.2;

      // Blink fairy-light flowers inside the heart
      const cArr = flowerColorAttr.array;
      for (let i = 0; i < placedFlowers; i += 1) {
        const pulse = 0.52 + 0.48 * Math.sin(globalT * 2.6 + flowerPhases[i]);
        cArr[i * 3] = flowerBaseColors[i * 3] * pulse;
        cArr[i * 3 + 1] = flowerBaseColors[i * 3 + 1] * pulse;
        cArr[i * 3 + 2] = flowerBaseColors[i * 3 + 2] * pulse;
      }
      flowerColorAttr.needsUpdate = true;

      // Flutter butterflies
      butterflies.forEach((b) => {
        const a = globalT * b.speed + b.phase;
        b.group.position.set(
          Math.cos(a) * b.orbitRadius,
          b.baseY + Math.sin(globalT * 1.4 + b.phase) * 1.2,
          Math.sin(a) * b.orbitRadius * 0.8
        );
        b.group.rotation.y = -a;
        const flap = Math.sin(globalT * b.flapSpeed + b.phase) * 0.85;
        b.leftWing.rotation.y = flap;
        b.rightWing.rotation.y = -flap;
      });

      // Animate camera spiral & settle directly in front of her face
      if (startTimeRef.current === null) {
        camera.position.set(Math.sin(globalT * 0.12) * 16, 13, 24);
        camera.lookAt(0, 1, 0);
      } else if (elapsed < 3.4) {
        const p = elapsed / 3.4;
        const angle = (1 - p) * 1.3;
        const dist = 24 - p * 3;
        camera.position.set(Math.sin(angle) * dist, 15 - p * 4, Math.cos(angle) * dist);
        camera.lookAt(0, 1.5, 0);
      } else if (elapsed < 8.4) {
        const p = easeInOutCubic((elapsed - 3.4) / 5.0);
        camera.position.set(
          Math.sin((1 - p) * 0.5) * 3.5,
          11 - p * 1.8,
          21 + p * (settledZ - 21)
        );
        camera.lookAt(0, 1.5 + p * 7.7, 0);
      } else {
        const sway = Math.sin((elapsed - 8.4) * 0.35) * 0.85;
        camera.position.set(sway, 9.2 + Math.cos((elapsed - 8.4) * 0.28) * 0.32, settledZ);
        camera.lookAt(0, 9.2, 0);
      }

      if (portraitData) {
        const morphStart = 3.0;
        const morphDuration = 4.8;
        const rawProgress = (elapsed - morphStart) / morphDuration;
        const clamped = Math.max(0, Math.min(1, rawProgress));
        portraitData.material.uniforms.uOpacity.value = Math.min(0.96, clamped * 1.5);

        if (clamped > 0) {
          const { count, pos, startPos, targetPos, delays, attr } = portraitData;
          for (let i = 0; i < count; i += 1) {
            const localT = Math.max(0, Math.min(1, (rawProgress - delays[i]) / 0.72));
            const e = easeInOutCubic(localT);
            const swirl = (1 - e) * Math.sin(e * Math.PI * 2 + i * 0.01) * 1.8;
            const breath = clamped >= 1 ? Math.sin(globalT * 1.05 + i * 0.015) * 0.045 : 0;

            pos[i * 3] = startPos[i * 3] + (targetPos[i * 3] - startPos[i * 3]) * e + swirl;
            pos[i * 3 + 1] =
              startPos[i * 3 + 1] + (targetPos[i * 3 + 1] - startPos[i * 3 + 1]) * e + breath;
            pos[i * 3 + 2] =
              startPos[i * 3 + 2] + (targetPos[i * 3 + 2] - startPos[i * 3 + 2]) * e + swirl * 0.35;
          }
          attr.needsUpdate = true;
        }
      }

      renderer.render(scene, camera);
    };

    rafId = requestAnimationFrame(renderFrame);

    return () => {
      disposed = true;
      if (rafId !== null) cancelAnimationFrame(rafId);
      io.disconnect();
      resizeObserver.disconnect();
      disposables.forEach((d) => {
        if (d && typeof d.dispose === 'function') d.dispose();
      });
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, [heroSrc]);

  return (
    <section
      ref={sectionRef}
      id="flower-garden"
      aria-label="Floating Flower Garden Finale"
      className="relative z-10 max-w-5xl mx-auto px-4 sm:px-8 py-16 sm:py-24"
    >
      <motion.div
        initial={{ opacity: 0, y: 24 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.2 }}
        transition={{ duration: 0.85, ease: [0.22, 1, 0.36, 1] }}
        className="text-center mb-8"
      >
        <p className="inline-flex items-center gap-2 text-xs uppercase tracking-[0.28em] text-roseGold-300/90 mb-3">
          <Sparkles className="w-3.5 h-3.5" />
          Grand Finale · Just For Radha ji
        </p>
        <h2 className="font-script text-5xl sm:text-6xl text-rose-gold-gradient leading-tight">
          A Garden Made of You
        </h2>
      </motion.div>

      <div className="relative w-full h-[75vh] max-h-[680px] rounded-3xl overflow-hidden border border-white/15 bg-[#090512] shadow-[0_28px_80px_rgba(0,0,0,0.65),0_0_48px_rgba(224,150,134,0.18)]">
        <div ref={containerRef} className="w-full h-full" />

        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 bottom-0 h-32 bg-gradient-to-t from-[#090512]/85 via-[#090512]/35 to-transparent"
        />

        <div className="absolute inset-x-4 bottom-4 sm:inset-x-6 sm:bottom-5 flex flex-col sm:flex-row items-center justify-between gap-3">
          <p className="font-heading italic text-sm sm:text-base text-roseGold-100/95 drop-shadow text-center sm:text-left">
            he turned a whole garden into you 🦋
          </p>

          <button
            type="button"
            onClick={handleReplay}
            className="min-h-[44px] inline-flex items-center gap-2 px-5 py-2 rounded-full bg-white/12 hover:bg-white/20 text-roseGold-100 text-xs uppercase tracking-[0.2em] border border-white/20 backdrop-blur-md transition active:scale-95"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>{hasPlayed ? 'Replay Animation' : 'Play Animation'}</span>
          </button>
        </div>
      </div>
    </section>
  );
}
