import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { themePaletteToVec3 } from '../scene/bayerShader';
import { type ThemeName } from '../lib/bayer';
import { sfx } from '../lib/sfx';

interface CinemaBayerStageProps {
  theme: ThemeName;
  replayCount: number;
  skipSignal: number;
  onReveal: () => void;
}

const VERTEX_SHADER = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = vec4(position.xy, 0.0, 1.0);
  }
`;

// Real-time GPU 4x4 ordered Bayer dithering shader fed directly by a live VideoTexture
const FRAGMENT_SHADER = /* glsl */ `
  precision highp float;

  uniform sampler2D uVideo;
  uniform float uVideoAspect;
  uniform vec2 uResolution;
  uniform float uPixelSize;
  uniform float uTime;
  uniform float uReveal;
  uniform float uFlash;
  uniform float uZoom;
  uniform vec2 uPan;
  uniform vec2 uShake;
  uniform float uOpacity;
  uniform float uContrast;
  uniform float uLightMode;

  uniform vec3 uColorDark;
  uniform vec3 uColorMid;
  uniform vec3 uColorLight;
  uniform vec3 uColorAccent;

  varying vec2 vUv;

  float bayer4x4(vec2 p) {
    int x = int(mod(p.x, 4.0));
    int y = int(mod(p.y, 4.0));
    int i = x + y * 4;
    if (i == 0)  return 0.0 / 16.0;
    if (i == 1)  return 8.0 / 16.0;
    if (i == 2)  return 2.0 / 16.0;
    if (i == 3)  return 10.0 / 16.0;
    if (i == 4)  return 12.0 / 16.0;
    if (i == 5)  return 4.0 / 16.0;
    if (i == 6)  return 14.0 / 16.0;
    if (i == 7)  return 6.0 / 16.0;
    if (i == 8)  return 3.0 / 16.0;
    if (i == 9)  return 11.0 / 16.0;
    if (i == 10) return 1.0 / 16.0;
    if (i == 11) return 9.0 / 16.0;
    if (i == 12) return 15.0 / 16.0;
    if (i == 13) return 7.0 / 16.0;
    if (i == 14) return 13.0 / 16.0;
    return 5.0 / 16.0;
  }

  float hash(vec2 p) {
    return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453);
  }

  vec2 coverUv(vec2 uv, float vidAspect, float viewAspect, float zoom, vec2 pan) {
    vec2 centered = (uv - 0.5) / zoom + pan;
    if (viewAspect > vidAspect) {
      centered.y *= vidAspect / viewAspect;
    } else {
      centered.x *= viewAspect / vidAspect;
    }
    return centered + 0.5;
  }

  void main() {
    float viewAspect = uResolution.x / max(1.0, uResolution.y);
    vec2 grid = max(vec2(1.0), floor(uResolution / uPixelSize));
    vec2 cell = floor(vUv * grid);
    vec2 snappedUv = (cell + 0.5) / grid + uShake;

    vec2 uv = coverUv(snappedUv, uVideoAspect, viewAspect, uZoom, uPan);
    vec3 tex = (uv.x >= 0.0 && uv.x <= 1.0 && uv.y >= 0.0 && uv.y <= 1.0)
      ? texture2D(uVideo, uv).rgb
      : vec3(0.0);

    // Completely blackout bottom-right corner to remove any Gemini/Veo watermark
    if (uv.x > 0.86 && uv.y < 0.18) {
      tex = vec3(0.0);
    }

    // Detect glowing cigar ember & orange muzzle sparks straight from the live video
    float hotMask = clamp((tex.r - tex.b) * 2.15, 0.0, 1.0);
    float rawLum = dot(tex, vec3(0.299, 0.587, 0.114));

    // Keep pitch-black background crisp pure void
    float lum = clamp((rawLum - 0.032) * uContrast, 0.0, 1.0);

    // Subtle living grain only inside lit pixels
    float grain = (hash(cell + fract(uTime * 0.45)) - 0.5) * 0.025;
    if (lum > 0.02) {
      lum += grain;
    }

    float threshold = bayer4x4(cell);
    float val = lum * uReveal + uFlash + (threshold - 0.5) * 0.4;

    // Crisp 4-tone Bayer palette quantization
    vec3 outCol = uColorDark;
    if (lum <= 0.015 && uFlash < 0.02) {
      outCol = uColorDark;
    } else if (val > 0.72) {
      outCol = uColorLight;
    } else if (val > 0.36) {
      outCol = mix(uColorMid, uColorLight, step(0.54, val + (threshold - 0.5) * 0.25));
    } else if (val > 0.11) {
      outCol = uColorMid;
    } else {
      outCol = uColorDark;
    }

    // Preserve glowing red/amber cigar ember & live muzzle sparks from the video
    if (hotMask > 0.34 && rawLum > 0.12 && uReveal > 0.25 && threshold < 0.82) {
      outCol = mix(outCol, uColorAccent, step(0.42, hotMask));
    }

    // Edge vignette
    vec2 centered = vUv - 0.5;
    float vig = 1.0 - dot(centered, centered) * 0.88;
    if (uLightMode > 0.001) {
      vec3 lightVignetted = mix(uColorDark, outCol, clamp(vig, 0.35, 1.0));
      vec3 darkVignetted = outCol * clamp(vig, 0.22, 1.0);
      outCol = mix(darkVignetted, lightVignetted, uLightMode);
    } else {
      outCol *= clamp(vig, 0.22, 1.0);
    }

    outCol = mix(uColorDark, outCol, uOpacity);
    gl_FragColor = vec4(outCol, 1.0);
  }
`;

const clamp01 = (v: number) => Math.max(0, Math.min(1, v));
const smoothstep = (e0: number, e1: number, x: number) => {
  const t = clamp01((x - e0) / (e1 - e0));
  return t * t * (3 - 2 * t);
};

export const CinemaBayerStage: React.FC<CinemaBayerStageProps> = ({
  theme,
  replayCount,
  skipSignal,
  onReveal,
}) => {
  const hostRef = useRef<HTMLDivElement | null>(null);
  const fxCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const themeRef = useRef<ThemeName>(theme);
  const onRevealRef = useRef(onReveal);
  const startRef = useRef<number>(performance.now());
  const mouseRef = useRef({ x: 0, y: 0 });
  const reducedMotionRef = useRef(false);
  const [isRevealed, setIsRevealed] = useState(false);
  const stateRef = useRef({
    revealed: false,
    skipped: false,
    ended: false,
  });

  useEffect(() => {
    const mql = window.matchMedia('(prefers-reduced-motion: reduce)');
    reducedMotionRef.current = mql.matches;
    const onChange = (e: MediaQueryListEvent) => {
      reducedMotionRef.current = e.matches;
    };
    mql.addEventListener('change', onChange);
    return () => mql.removeEventListener('change', onChange);
  }, []);

  useEffect(() => {
    themeRef.current = theme;
  }, [theme]);

  useEffect(() => {
    onRevealRef.current = onReveal;
  }, [onReveal]);

  // Replay intro sequence from 0:00 (1s black -> 2 blinks -> 1s black -> video)
  useEffect(() => {
    if (replayCount === 0) return;
    startRef.current = performance.now();
    stateRef.current = { revealed: false, skipped: false, ended: false };
    setIsRevealed(false);
    const vid = videoRef.current;
    if (vid) {
      vid.pause();
      vid.currentTime = 0;
    }
  }, [replayCount]);

  // Skip straight to final frame & reveal portfolio
  useEffect(() => {
    if (skipSignal === 0) return;
    stateRef.current.skipped = true;
    stateRef.current.revealed = true;
    setIsRevealed(true);
    const vid = videoRef.current;
    if (vid && Number.isFinite(vid.duration) && vid.duration > 0) {
      vid.currentTime = Math.max(0, vid.duration - 0.15);
      vid.pause();
    }
    onRevealRef.current();
  }, [skipSignal]);

  // Mouse parallax tracking
  useEffect(() => {
    const onMove = (e: MouseEvent) => {
      mouseRef.current = {
        x: (e.clientX / Math.max(1, window.innerWidth)) * 2 - 1,
        y: (e.clientY / Math.max(1, window.innerHeight)) * 2 - 1,
      };
    };
    window.addEventListener('mousemove', onMove, { passive: true });
    return () => window.removeEventListener('mousemove', onMove);
  }, []);

  useEffect(() => {
    const host = hostRef.current;
    const fxCanvas = fxCanvasRef.current;
    if (!host || !fxCanvas) return;
    const fxCtx = fxCanvas.getContext('2d');
    if (!fxCtx) return;

    const width = window.innerWidth;
    const height = window.innerHeight;
    fxCanvas.width = width;
    fxCanvas.height = height;

    // Hidden HTML5 video attached to DOM (prevents iOS Safari throttling detached VideoTexture)
    const video = document.createElement('video');
    video.src = '/art/intro.mp4';
    video.muted = true;
    video.defaultMuted = true;
    video.playsInline = true;
    video.playbackRate = 1.12;
    video.defaultPlaybackRate = 1.12;
    video.setAttribute('muted', '');
    video.setAttribute('playsinline', '');
    video.setAttribute('webkit-playsinline', '');
    video.preload = 'auto';
    video.style.position = 'fixed';
    video.style.top = '-9999px';
    video.style.left = '-9999px';
    video.style.width = '1px';
    video.style.height = '1px';
    video.style.opacity = '0';
    video.style.pointerEvents = 'none';
    document.body.appendChild(video);
    videoRef.current = video;

    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    reducedMotionRef.current = prefersReducedMotion;
    const skipInitialIntro = false;

    const revealNow = (stopVideo = false) => {
      if (stopVideo) {
        stateRef.current.ended = true;
        try {
          if (Number.isFinite(video.duration) && video.duration > 0.2) {
            video.currentTime = Math.max(0, video.duration - 0.15);
          }
          video.pause();
        } catch {
          // ignore
        }
      }
      if (!stateRef.current.revealed) {
        stateRef.current.revealed = true;
        setIsRevealed(true);
        onRevealRef.current();
      }
    };

    const onEnded = () => {
      stateRef.current.ended = true;
      revealNow();
    };

    const onTimeUpdate = () => {
      if (
        Number.isFinite(video.duration) &&
        video.duration > 1 &&
        video.currentTime >= video.duration - 0.9
      ) {
        revealNow();
      }
    };

    const onLoadedMeta = () => {
      if (video.videoWidth > 0 && video.videoHeight > 0) {
        uniforms.uVideoAspect.value = video.videoWidth / video.videoHeight;
      }
      if (skipInitialIntro) {
        video.currentTime =
          Number.isFinite(video.duration) && video.duration > 0.2
            ? Math.max(0, video.duration - 0.15)
            : 0;
        video.pause();
      } else {
        // Hold at frame 0 during the 1s black -> 2 blinks -> 1s black suspense intro
        video.currentTime = 0;
        video.pause();
      }
    };

    const onError = () => {
      revealNow(true);
    };

    // Hard failsafe so a truly stalled intro.mp4 never traps visitors behind pitch black,
    // while stopping playback so it never suddenly starts playing behind the homepage.
    const failsafeTimer = skipInitialIntro ? null : window.setTimeout(() => revealNow(true), 20000);

    if (skipInitialIntro) {
      stateRef.current.skipped = true;
      stateRef.current.revealed = true;
      setIsRevealed(true);
      onRevealRef.current();
    }

    const onCanPlay = () => {
      if (
        videoStarted &&
        video.paused &&
        !stateRef.current.revealed &&
        !stateRef.current.ended &&
        !stateRef.current.skipped
      ) {
        video.muted = true;
        video.play().catch(() => {});
      }
    };

    video.addEventListener('loadedmetadata', onLoadedMeta);
    video.addEventListener('canplay', onCanPlay);
    video.addEventListener('timeupdate', onTimeUpdate);
    video.addEventListener('ended', onEnded);
    video.addEventListener('error', onError);

    // WebGL Renderer
    const renderer = new THREE.WebGLRenderer({
      antialias: false,
      powerPreference: 'high-performance',
    });
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.5));
    host.innerHTML = '';
    host.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);

    const videoTexture = new THREE.VideoTexture(video);
    videoTexture.minFilter = THREE.LinearFilter;
    videoTexture.magFilter = THREE.LinearFilter;
    videoTexture.format = THREE.RGBAFormat;

    const pal = themePaletteToVec3(themeRef.current);

    const uniforms = {
      uVideo: { value: videoTexture },
      uVideoAspect: { value: 16 / 9 },
      uResolution: { value: new THREE.Vector2(width, height) },
      uPixelSize: { value: width < 640 ? 2.5 : 3.0 },
      uTime: { value: 0 },
      uReveal: { value: 0.0 },
      uFlash: { value: 0.0 },
      uZoom: { value: 1.18 },
      uPan: { value: new THREE.Vector2(0, 0.05) },
      uShake: { value: new THREE.Vector2(0, 0) },
      uOpacity: { value: 1.0 },
      uContrast: { value: 1.42 },
      uLightMode: { value: themeRef.current === 'white' ? 1.0 : 0.0 },
      uColorDark: { value: pal.dark },
      uColorMid: { value: pal.mid },
      uColorLight: { value: pal.light },
      uColorAccent: { value: pal.accent },
    };

    const material = new THREE.ShaderMaterial({
      vertexShader: VERTEX_SHADER,
      fragmentShader: FRAGMENT_SHADER,
      uniforms,
    });
    scene.add(new THREE.Mesh(new THREE.PlaneGeometry(2, 2), material));

    const handleFirstGesture = () => {
      sfx.unlock();
      // Only resume the intro video while the intro is STILL active (never behind the revealed homepage!)
      if (
        !stateRef.current.revealed &&
        !stateRef.current.ended &&
        !stateRef.current.skipped &&
        videoStarted &&
        video.paused
      ) {
        video.play().catch(() => {});
      }
    };
    window.addEventListener('pointerdown', handleFirstGesture, { passive: true });

    const onResize = () => {
      const w = window.innerWidth;
      const h = window.innerHeight;
      renderer.setSize(w, h);
      fxCanvas.width = w;
      fxCanvas.height = h;
      uniforms.uResolution.value.set(w, h);
      uniforms.uPixelSize.value = w < 640 ? 2.5 : 3.0;
    };
    window.addEventListener('resize', onResize);

    video.load();

    let rafId = 0;
    let smoothMx = 0;
    let smoothMy = 0;
    let videoStarted = false;
    let blink1Sfx = false;
    let blink2Sfx = false;
    let pumpSfx = false;
    let blastSfx = false;

    const animate = (now: number) => {
      const elapsed = (now - startRef.current) / 1000;
      const scrollRatio = clamp01(window.scrollY / Math.max(1, window.innerHeight * 2.5));

      if (elapsed < 0.2) {
        videoStarted = false;
        blink1Sfx = false;
        blink2Sfx = false;
        pumpSfx = false;
        blastSfx = false;
      }

      const nextPal = themePaletteToVec3(themeRef.current);
      uniforms.uColorDark.value.lerp(nextPal.dark, 0.14);
      uniforms.uColorMid.value.lerp(nextPal.mid, 0.14);
      uniforms.uColorLight.value.lerp(nextPal.light, 0.14);
      uniforms.uColorAccent.value.lerp(nextPal.accent, 0.14);
      uniforms.uLightMode.value +=
        ((themeRef.current === 'white' ? 1.0 : 0.0) - uniforms.uLightMode.value) * 0.14;
      uniforms.uTime.value = now * 0.001;

      smoothMx += (mouseRef.current.x - smoothMx) * 0.05;
      smoothMy += (mouseRef.current.y - smoothMy) * 0.05;

      // Exact Buckshot-style suspense timeline (reduced to 1s black pauses):
      // 0.00s – 1.00s: pure pitch-black void (1s)
      // 1.00s – 1.34s: 2 crisp blinks of the dithered man
      // 1.34s – 2.34s: pure pitch-black void (1s)
      // 2.34s+       : video begins playing continuously in crisp Bayer dithering
      let reveal = 0.0;
      if (stateRef.current.skipped || stateRef.current.revealed) {
        reveal = 1.0;
      } else if (elapsed < 1.0) {
        reveal = 0.0;
      } else if (elapsed < 1.12) {
        if (!blink1Sfx) {
          blink1Sfx = true;
          sfx.playBlink(1);
        }
        reveal = 0.94; // blink 1
      } else if (elapsed < 1.22) {
        reveal = 0.0;
      } else if (elapsed < 1.34) {
        if (!blink2Sfx) {
          blink2Sfx = true;
          sfx.playBlink(2);
        }
        reveal = 0.85; // blink 2
      } else if (elapsed < 2.34) {
        reveal = 0.0;
      } else {
        if (!videoStarted) {
          videoStarted = true;
          sfx.playBoot();
          video.muted = true;
          video.currentTime = 0;
          video.playbackRate = 1.12;
          video.play().catch(() => {
            // Do NOT reveal homepage on autoplay rejection or transient buffer abort.
            // Keep waiting for ready/gesture retry (handleFirstGesture) or user clicking SKIP.
          });
        }
        // Subtle natural speed ramp so it feels snappy without looking fast-forwarded:
        // 0–25%: 1.12x calm | 25–55%: 1.38x raise/action | 55–75%: 1.05x aim/impact | 75–100%: 1.28x exit
        if (Number.isFinite(video.duration) && video.duration > 0 && !video.paused) {
          const p = video.currentTime / video.duration;
          if (p >= 0.34 && !pumpSfx) {
            pumpSfx = true;
            sfx.playCharge();
          }
          if (p >= 0.54 && !blastSfx) {
            blastSfx = true;
            sfx.playPewPew();
          }
          let targetRate = 1.12;
          if (p < 0.25) {
            targetRate = 1.12;
          } else if (p < 0.55) {
            targetRate = 1.12 + smoothstep(0.25, 0.36, p) * 0.26; // eases up to 1.38x
          } else if (p < 0.75) {
            targetRate = 1.38 - smoothstep(0.55, 0.64, p) * 0.33; // eases down to 1.05x for impact
          } else {
            targetRate = 1.05 + smoothstep(0.75, 0.85, p) * 0.23; // eases to 1.28x exit
          }
          video.playbackRate += (targetRate - video.playbackRate) * 0.12;
        }
        reveal = smoothstep(2.34, 2.74, elapsed);
      }

      const allowMotion = stateRef.current.revealed && !reducedMotionRef.current;
      const zoom = stateRef.current.revealed
        ? 1.18 +
          scrollRatio * 0.06 +
          (reducedMotionRef.current ? 0 : Math.sin(now * 0.0014) * 0.006)
        : 1.18;
      const panX = allowMotion ? smoothMx * 0.015 : 0;
      const panY = allowMotion ? -smoothMy * 0.01 + 0.05 : 0.05;

      uniforms.uReveal.value = reveal;
      uniforms.uZoom.value = zoom;
      uniforms.uPan.value.set(panX, panY);
      uniforms.uOpacity.value = stateRef.current.revealed
        ? themeRef.current === 'white'
          ? Math.max(0.28, 0.58 - scrollRatio * 0.3)
          : Math.max(0.36, 0.72 - scrollRatio * 0.34)
        : 1.0;

      if (video.readyState >= 2) {
        videoTexture.needsUpdate = true;
      }

      renderer.render(scene, camera);

      // Subtle drifting pixel embers overlay (hidden during pure black suspense pauses)
      const w = fxCanvas.width;
      const h = fxCanvas.height;
      fxCtx.clearRect(0, 0, w, h);
      if (reveal > 0.2 && !(stateRef.current.revealed && reducedMotionRef.current)) {
        const isLightTheme = themeRef.current === 'white';
        for (let i = 0; i < 22; i++) {
          const ex = ((Math.sin(i * 31.7 + now * 0.00015) * 0.5 + 0.5) * w) | 0;
          const ey = ((h - ((now * 0.022 * (0.4 + (i % 5) * 0.2) + i * 115) % h)) | 0);
          if (isLightTheme) {
            fxCtx.fillStyle =
              i % 5 === 0
                ? `rgba(176, 38, 25, ${0.28 * reveal})`
                : `rgba(66, 64, 58, ${0.14 * reveal})`;
          } else {
            fxCtx.fillStyle =
              i % 5 === 0
                ? `rgba(255, 110, 48, ${0.48 * reveal})`
                : `rgba(220, 214, 184, ${0.2 * reveal})`;
          }
          fxCtx.fillRect(ex - (ex % 3), ey - (ey % 3), 3, 3);
        }
      }

      rafId = requestAnimationFrame(animate);
    };

    rafId = requestAnimationFrame(animate);

    return () => {
      if (failsafeTimer !== null) window.clearTimeout(failsafeTimer);
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', onResize);
      window.removeEventListener('pointerdown', handleFirstGesture);
      video.removeEventListener('loadedmetadata', onLoadedMeta);
      video.removeEventListener('canplay', onCanPlay);
      video.removeEventListener('timeupdate', onTimeUpdate);
      video.removeEventListener('ended', onEnded);
      video.removeEventListener('error', onError);
      video.pause();
      video.src = '';
      video.remove();
      videoTexture.dispose();
      material.dispose();
      renderer.dispose();
    };
  }, []);

  return (
    <div
      className={`pointer-events-none fixed inset-0 z-0 h-[100dvh] w-full overflow-hidden ${
        isRevealed ? '' : 'bg-black'
      }`}
      style={isRevealed ? { backgroundColor: 'var(--bg-void)' } : undefined}
    >
      <div ref={hostRef} className="absolute inset-0 pixelated" />
      <canvas ref={fxCanvasRef} className="absolute inset-0 block h-full w-full pixelated" />
    </div>
  );
};
