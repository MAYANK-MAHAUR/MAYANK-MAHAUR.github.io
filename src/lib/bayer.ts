// Ordered 4x4 Bayer dithering matrix normalized to [0, 1)
const BAYER_4X4 = [
  [0, 8, 2, 10],
  [12, 4, 14, 6],
  [3, 11, 1, 9],
  [15, 7, 13, 5],
].map((row) => row.map((v) => v / 16));

export type ThemeName = 'olive' | 'buckshot' | 'amber' | 'white';

export interface DitherPalette {
  dark: [number, number, number];
  mid: [number, number, number];
  light: [number, number, number];
  accent: [number, number, number];
}

export const THEME_PALETTES: Record<ThemeName, DitherPalette> = {
  olive: {
    dark: [16, 17, 11],
    mid: [90, 92, 62],
    light: [228, 224, 196],
    accent: [191, 211, 80],
  },
  buckshot: {
    dark: [7, 7, 6],
    mid: [82, 79, 56],
    light: [220, 214, 188],
    accent: [234, 85, 68],
  },
  amber: {
    dark: [8, 6, 4],
    mid: [104, 68, 26],
    light: [248, 200, 120],
    accent: [255, 116, 61],
  },
  // Crisp editorial paper-white mode with bold ink-black Bayer dots
  white: {
    dark: [247, 246, 241],
    mid: [142, 138, 128],
    light: [22, 22, 20],
    accent: [176, 38, 25],
  },
};

export interface DitherRenderOptions {
  reveal?: number;
  flash?: number;
  contrast?: number;
  palette: DitherPalette;
  noiseSeed?: number;
  emberTint?: number;
  opacity?: number;
}

export function renderBayerDitheredImage(
  ctx: CanvasRenderingContext2D,
  offscreen: HTMLCanvasElement,
  img: HTMLImageElement,
  width: number,
  height: number,
  pixelScale: number,
  options: DitherRenderOptions
) {
  const cols = Math.max(32, Math.floor(width / pixelScale));
  const rows = Math.max(24, Math.floor(height / pixelScale));

  if (offscreen.width !== cols || offscreen.height !== rows) {
    offscreen.width = cols;
    offscreen.height = rows;
  }

  const octx = offscreen.getContext('2d', { willReadFrequently: true });
  if (!octx) return;

  octx.fillStyle = '#000';
  octx.fillRect(0, 0, cols, rows);

  const imgAspect = img.naturalWidth / Math.max(1, img.naturalHeight);
  const bufAspect = cols / Math.max(1, rows);
  let drawW = cols;
  let drawH = rows;
  let offsetX = 0;
  let offsetY = 0;

  if (imgAspect > bufAspect) {
    drawW = rows * imgAspect;
    offsetX = (cols - drawW) / 2;
  } else {
    drawH = cols / imgAspect;
    offsetY = (rows - drawH) / 2;
  }

  octx.drawImage(img, offsetX, offsetY, drawW, drawH);

  const src = octx.getImageData(0, 0, cols, rows);
  const data = src.data;

  const reveal = options.reveal ?? 1;
  const flash = options.flash ?? 0;
  const contrast = options.contrast ?? 1.28;
  const emberTint = options.emberTint ?? 0;
  const seed = options.noiseSeed ?? 0;
  const { dark, mid, light, accent } = options.palette;

  for (let y = 0; y < rows; y++) {
    const bRow = BAYER_4X4[y & 3];
    for (let x = 0; x < cols; x++) {
      const idx = (y * cols + x) * 4;
      const r = data[idx];
      const g = data[idx + 1];
      const b = data[idx + 2];

      let lum = (0.299 * r + 0.587 * g + 0.114 * b) / 255;
      lum = Math.max(0, Math.min(1, (lum - 0.12) * contrast + 0.08));

      const threshold = bRow[x & 3];
      lum = lum * reveal + flash * 1.15;

      if (seed !== 0) {
        const hash = Math.sin((x + seed) * 12.9898 + (y - seed) * 78.233) * 43758.5453;
        const grain = (hash - Math.floor(hash) - 0.5) * 0.045;
        lum += grain;
      }

      const ditherVal = lum + (threshold - 0.5) * 0.42;

      if (ditherVal > 0.62) {
        data[idx] = light[0];
        data[idx + 1] = light[1];
        data[idx + 2] = light[2];
      } else if (ditherVal > 0.24) {
        if (emberTint > 0.1 && threshold < emberTint) {
          data[idx] = accent[0];
          data[idx + 1] = accent[1];
          data[idx + 2] = accent[2];
        } else {
          data[idx] = mid[0];
          data[idx + 1] = mid[1];
          data[idx + 2] = mid[2];
        }
      } else {
        data[idx] = dark[0];
        data[idx + 1] = dark[1];
        data[idx + 2] = dark[2];
      }
      data[idx + 3] = 255;
    }
  }

  octx.putImageData(src, 0, 0);

  ctx.save();
  ctx.imageSmoothingEnabled = false;
  ctx.globalAlpha = options.opacity ?? 1;
  ctx.drawImage(offscreen, 0, 0, width, height);
  ctx.restore();
}
