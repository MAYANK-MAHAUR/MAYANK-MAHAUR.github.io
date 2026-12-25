import * as THREE from 'three';
import { THEME_PALETTES, type ThemeName } from '../lib/bayer';

export function themePaletteToVec3(theme: ThemeName) {
  const p = THEME_PALETTES[theme];
  const toVec = (rgb: [number, number, number]) =>
    new THREE.Vector3(rgb[0] / 255, rgb[1] / 255, rgb[2] / 255);
  return {
    dark: toVec(p.dark),
    mid: toVec(p.mid),
    light: toVec(p.light),
    accent: toVec(p.accent),
  };
}

export const BayerDitherShader = {
  vertexShader: /* glsl */ `
    varying vec2 vUv;
    void main() {
      vUv = uv;
      gl_Position = vec4(position.xy, 0.0, 1.0);
    }
  `,
  fragmentShader: /* glsl */ `
    precision highp float;

    uniform sampler2D tDiffuse;
    uniform vec2 uResolution;
    uniform float uPixelSize;
    uniform float uReveal;
    uniform float uFlash;
    uniform float uEmberTint;
    uniform float uContrast;
    uniform float uOpacity;
    uniform float uTime;

    uniform vec3 uColorDark;
    uniform vec3 uColorMid;
    uniform vec3 uColorLight;
    uniform vec3 uColorAccent;

    varying vec2 vUv;

    float bayer4x4(vec2 pos) {
      int x = int(mod(pos.x, 4.0));
      int y = int(mod(pos.y, 4.0));
      int index = x + y * 4;
      if (index == 0)  return 0.0 / 16.0;
      if (index == 1)  return 8.0 / 16.0;
      if (index == 2)  return 2.0 / 16.0;
      if (index == 3)  return 10.0 / 16.0;
      if (index == 4)  return 12.0 / 16.0;
      if (index == 5)  return 4.0 / 16.0;
      if (index == 6)  return 14.0 / 16.0;
      if (index == 7)  return 6.0 / 16.0;
      if (index == 8)  return 3.0 / 16.0;
      if (index == 9)  return 11.0 / 16.0;
      if (index == 10) return 1.0 / 16.0;
      if (index == 11) return 9.0 / 16.0;
      if (index == 12) return 15.0 / 16.0;
      if (index == 13) return 7.0 / 16.0;
      if (index == 14) return 13.0 / 16.0;
      return 5.0 / 16.0;
    }

    float hash(vec2 p) {
      return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453);
    }

    void main() {
      vec2 grid = max(vec2(1.0), floor(uResolution / uPixelSize));
      vec2 cell = floor(vUv * grid);
      vec2 snappedUv = (cell + 0.5) / grid;

      vec4 tex = texture2D(tDiffuse, snappedUv);
      float lum = dot(tex.rgb, vec3(0.299, 0.587, 0.114));

      // Detect strong warm/red energy (muzzle flash, sparks, shell)
      float hotMask = clamp((tex.r - tex.b) * 1.85 + tex.r * 0.25, 0.0, 1.0);

      // Crisp contrast shaping: keep deep void pure black so the character silhouette POPS
      float rawLum = dot(tex.rgb, vec3(0.299, 0.587, 0.114));
      lum = clamp((rawLum - 0.025) * uContrast, 0.0, 1.0);
      float grain = (hash(cell + fract(uTime * 0.45)) - 0.5) * 0.02;

      // Smooth fade-in from pure pitch black
      lum = lum * uReveal + uFlash * 1.25;
      if (lum > 0.02) {
        lum += grain;
      }

      float threshold = bayer4x4(cell);
      float dithered = lum + (threshold - 0.5) * 0.38;

      // Crisp Bayer palette quantization matching explorables.hackclub.com
      vec3 col = uColorDark;
      if (lum <= 0.018 && uFlash < 0.02) {
        col = uColorDark;
      } else if (dithered > 0.68) {
        col = uColorLight;
      } else if (dithered > 0.34) {
        col = mix(uColorMid, uColorLight, step(0.5, dithered + (threshold - 0.5) * 0.32));
      } else if (dithered > 0.11) {
        col = uColorMid;
      } else {
        col = uColorDark;
      }

      // Apply Buckshot ember / muzzle accent tint on hot pixels
      float accentMix = clamp(hotMask * (0.65 + uEmberTint) + (uEmberTint * 0.55 * step(threshold, uEmberTint)), 0.0, 1.0);
      if (dithered > 0.18 && accentMix > 0.32 && threshold < 0.78) {
        col = mix(col, uColorAccent, step(0.45, accentMix));
      }

      // Pure white-hot core during peak muzzle flash
      if (uFlash > 0.45 && dithered > 0.55) {
        col = mix(col, vec3(1.0, 0.96, 0.85), (uFlash - 0.45) * 1.8);
      }

      // Soft edge vignette matching explorables / CRT aesthetic
      vec2 centered = vUv - 0.5;
      float vig = 1.0 - dot(centered, centered) * 1.05;
      col *= clamp(vig, 0.18, 1.0);

      // Blend over pure void based on opacity
      vec3 finalCol = mix(uColorDark, col, uOpacity);

      gl_FragColor = vec4(finalCol, 1.0);
    }
  `,
};
