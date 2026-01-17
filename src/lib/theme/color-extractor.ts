// ============================================
// VividPage AI - Color Extraction & Theme Generation
// ============================================

// Color utility types
export interface RGB {
  r: number;
  g: number;
  b: number;
}

export interface HSL {
  h: number;
  s: number;
  l: number;
}

export interface ExtractedColors {
  dominant: string;
  palette: string[];
  vibrant?: string;
  muted?: string;
  darkVibrant?: string;
  lightVibrant?: string;
}

export interface GeneratedThemeColors {
  primary: string;
  secondary: string;
  accent: string;
  background: string;
  surface: string;
  text: string;
  textMuted: string;
  border: string;
}

// ============================================
// Color Conversion Utilities
// ============================================

export function hexToRgb(hex: string): RGB {
  const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex);
  if (!result) {
    throw new Error('Invalid hex color');
  }
  return {
    r: parseInt(result[1], 16),
    g: parseInt(result[2], 16),
    b: parseInt(result[3], 16),
  };
}

export function rgbToHex(r: number, g: number, b: number): string {
  return '#' + [r, g, b].map((x) => x.toString(16).padStart(2, '0')).join('');
}

export function rgbToHsl(r: number, g: number, b: number): HSL {
  r /= 255;
  g /= 255;
  b /= 255;

  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  let h = 0;
  let s = 0;
  const l = (max + min) / 2;

  if (max !== min) {
    const d = max - min;
    s = l > 0.5 ? d / (2 - max - min) : d / (max + min);

    switch (max) {
      case r:
        h = ((g - b) / d + (g < b ? 6 : 0)) / 6;
        break;
      case g:
        h = ((b - r) / d + 2) / 6;
        break;
      case b:
        h = ((r - g) / d + 4) / 6;
        break;
    }
  }

  return {
    h: Math.round(h * 360),
    s: Math.round(s * 100),
    l: Math.round(l * 100),
  };
}

export function hslToHex(h: number, s: number, l: number): string {
  s /= 100;
  l /= 100;

  const c = (1 - Math.abs(2 * l - 1)) * s;
  const x = c * (1 - Math.abs(((h / 60) % 2) - 1));
  const m = l - c / 2;

  let r = 0;
  let g = 0;
  let b = 0;

  if (h >= 0 && h < 60) {
    r = c;
    g = x;
    b = 0;
  } else if (h >= 60 && h < 120) {
    r = x;
    g = c;
    b = 0;
  } else if (h >= 120 && h < 180) {
    r = 0;
    g = c;
    b = x;
  } else if (h >= 180 && h < 240) {
    r = 0;
    g = x;
    b = c;
  } else if (h >= 240 && h < 300) {
    r = x;
    g = 0;
    b = c;
  } else {
    r = c;
    g = 0;
    b = x;
  }

  return rgbToHex(
    Math.round((r + m) * 255),
    Math.round((g + m) * 255),
    Math.round((b + m) * 255)
  );
}

// ============================================
// Color Analysis Utilities
// ============================================

export function getLuminance(hex: string): number {
  const rgb = hexToRgb(hex);
  const [r, g, b] = [rgb.r, rgb.g, rgb.b].map((v) => {
    v /= 255;
    return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4);
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

export function getContrastRatio(color1: string, color2: string): number {
  const l1 = getLuminance(color1);
  const l2 = getLuminance(color2);
  const lighter = Math.max(l1, l2);
  const darker = Math.min(l1, l2);
  return (lighter + 0.05) / (darker + 0.05);
}

export function isLightColor(hex: string): boolean {
  return getLuminance(hex) > 0.5;
}

// ============================================
// Color Extraction from Canvas (Client-side)
// ============================================

export async function extractColorsFromImage(
  imageSource: string | HTMLImageElement
): Promise<ExtractedColors> {
  return new Promise((resolve, reject) => {
    const img = typeof imageSource === 'string' ? new Image() : imageSource;

    const processImage = () => {
      try {
        const canvas = document.createElement('canvas');
        const ctx = canvas.getContext('2d');

        if (!ctx) {
          reject(new Error('Could not get canvas context'));
          return;
        }

        // Scale down for performance
        const maxSize = 100;
        const scale = Math.min(maxSize / img.width, maxSize / img.height, 1);
        canvas.width = img.width * scale;
        canvas.height = img.height * scale;

        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);

        const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
        const pixels = imageData.data;

        // Color quantization using median cut algorithm (simplified)
        const colorCounts = new Map<string, number>();

        for (let i = 0; i < pixels.length; i += 4) {
          const r = Math.round(pixels[i] / 16) * 16;
          const g = Math.round(pixels[i + 1] / 16) * 16;
          const b = Math.round(pixels[i + 2] / 16) * 16;
          const a = pixels[i + 3];

          if (a < 128) continue; // Skip transparent pixels

          const hex = rgbToHex(r, g, b);
          colorCounts.set(hex, (colorCounts.get(hex) || 0) + 1);
        }

        // Sort by frequency
        const sortedColors = Array.from(colorCounts.entries())
          .sort((a, b) => b[1] - a[1])
          .map(([color]) => color);

        // Find vibrant/muted colors
        const vibrantColors: string[] = [];
        const mutedColors: string[] = [];

        sortedColors.slice(0, 50).forEach((color) => {
          const hsl = rgbToHsl(...Object.values(hexToRgb(color)) as [number, number, number]);
          if (hsl.s > 50 && hsl.l > 25 && hsl.l < 75) {
            vibrantColors.push(color);
          } else if (hsl.s < 40) {
            mutedColors.push(color);
          }
        });

        resolve({
          dominant: sortedColors[0] || '#000000',
          palette: sortedColors.slice(0, 8),
          vibrant: vibrantColors[0],
          muted: mutedColors[0],
          darkVibrant: vibrantColors.find((c) => getLuminance(c) < 0.3),
          lightVibrant: vibrantColors.find((c) => getLuminance(c) > 0.6),
        });
      } catch (error) {
        reject(error);
      }
    };

    if (typeof imageSource === 'string') {
      img.crossOrigin = 'anonymous';
      img.onload = processImage;
      img.onerror = () => reject(new Error('Failed to load image'));
      img.src = imageSource;
    } else {
      processImage();
    }
  });
}

// ============================================
// Theme Generation from Extracted Colors
// ============================================

export function generateThemeFromColors(
  extractedColors: ExtractedColors,
  options: {
    preferDark?: boolean;
    highContrast?: boolean;
  } = {}
): GeneratedThemeColors {
  const { preferDark = false, highContrast = false } = options;

  // Use vibrant color as primary, or dominant if no vibrant
  const primary = extractedColors.vibrant || extractedColors.dominant;
  const primaryHsl = rgbToHsl(...Object.values(hexToRgb(primary)) as [number, number, number]);

  // Generate secondary (complementary or analogous)
  const secondaryHue = (primaryHsl.h + 30) % 360;
  const secondary = hslToHex(secondaryHue, Math.min(primaryHsl.s, 70), 45);

  // Generate accent (complementary)
  const accentHue = (primaryHsl.h + 180) % 360;
  const accent = hslToHex(accentHue, 70, 50);

  // Background and surface
  let background: string;
  let surface: string;
  let text: string;
  let textMuted: string;
  let border: string;

  if (preferDark) {
    background = '#0f172a';
    surface = '#1e293b';
    text = '#f1f5f9';
    textMuted = '#94a3b8';
    border = '#334155';
  } else {
    background = '#ffffff';
    surface = '#f8fafc';
    text = '#1e293b';
    textMuted = '#64748b';
    border = '#e2e8f0';
  }

  // Ensure contrast ratio meets WCAG AA (4.5:1 for normal text)
  if (highContrast) {
    const primaryContrast = getContrastRatio(primary, background);
    if (primaryContrast < 4.5) {
      // Darken or lighten primary for better contrast
      const adjustedLightness = preferDark
        ? Math.min(primaryHsl.l + 20, 80)
        : Math.max(primaryHsl.l - 20, 20);
      const adjustedPrimary = hslToHex(primaryHsl.h, primaryHsl.s, adjustedLightness);
      return {
        primary: adjustedPrimary,
        secondary,
        accent,
        background,
        surface,
        text,
        textMuted,
        border,
      };
    }
  }

  return {
    primary,
    secondary,
    accent,
    background,
    surface,
    text,
    textMuted,
    border,
  };
}

// ============================================
// Generate CSS Variables
// ============================================

export function generateCSSVariables(colors: GeneratedThemeColors): Record<string, string> {
  return {
    '--color-primary': colors.primary,
    '--color-secondary': colors.secondary,
    '--color-accent': colors.accent,
    '--color-background': colors.background,
    '--color-surface': colors.surface,
    '--color-text-primary': colors.text,
    '--color-text-muted': colors.textMuted,
    '--color-border': colors.border,
  };
}

// ============================================
// Apply Theme to Document
// ============================================

export function applyThemeToDocument(colors: GeneratedThemeColors): void {
  const cssVars = generateCSSVariables(colors);
  const root = document.documentElement;

  Object.entries(cssVars).forEach(([key, value]) => {
    root.style.setProperty(key, value);
  });
}

export default {
  extractColorsFromImage,
  generateThemeFromColors,
  applyThemeToDocument,
  generateCSSVariables,
};
