'use client';

// ============================================
// VividPage AI - Theme Management Hooks
// ============================================

import { useState, useCallback, useEffect } from 'react';
import { useEditorStore } from '@/store/editor-store';
import type { ThemeConfig, ColorPalette, TypographyConfig } from '@/types/editor';
import {
  extractColorsFromImage,
  generateThemeFromColors,
  applyThemeToDocument,
  type ExtractedColors,
  type GeneratedThemeColors,
} from './color-extractor';

// ============================================
// useThemeFromImage Hook
// ============================================

interface UseThemeFromImageReturn {
  extractAndApply: (imageSource: string | HTMLImageElement) => Promise<void>;
  extractedColors: ExtractedColors | null;
  suggestedTheme: GeneratedThemeColors | null;
  isExtracting: boolean;
  error: string | null;
}

export function useThemeFromImage(): UseThemeFromImageReturn {
  const [extractedColors, setExtractedColors] = useState<ExtractedColors | null>(null);
  const [suggestedTheme, setSuggestedTheme] = useState<GeneratedThemeColors | null>(null);
  const [isExtracting, setIsExtracting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const { updateThemeColors } = useEditorStore();

  const extractAndApply = useCallback(
    async (imageSource: string | HTMLImageElement) => {
      setIsExtracting(true);
      setError(null);

      try {
        // Extract colors from image
        const colors = await extractColorsFromImage(imageSource);
        setExtractedColors(colors);

        // Generate theme colors
        const theme = generateThemeFromColors(colors);
        setSuggestedTheme(theme);

        // Apply to editor state
        updateThemeColors({
          primary: theme.primary,
          secondary: theme.secondary,
          accent: theme.accent,
          background: theme.background,
          surface: theme.surface,
          text: theme.text,
          textMuted: theme.textMuted,
          border: theme.border,
        });

        // Apply CSS variables to preview
        applyThemeToDocument(theme);
      } catch (err) {
        const message = err instanceof Error ? err.message : 'Failed to extract colors';
        setError(message);
      } finally {
        setIsExtracting(false);
      }
    },
    [updateThemeColors]
  );

  return {
    extractAndApply,
    extractedColors,
    suggestedTheme,
    isExtracting,
    error,
  };
}

// ============================================
// useTypographyOptimizer Hook
// ============================================

interface TypographySuggestion {
  baseSize: number;
  lineHeight: number;
  headingWeight: number;
  scale: number;
}

interface UseTypographyOptimizerReturn {
  optimizeForReadability: (containerWidth: number) => TypographySuggestion;
  applyTypography: (suggestion: TypographySuggestion) => void;
}

export function useTypographyOptimizer(): UseTypographyOptimizerReturn {
  const { updateThemeTypography } = useEditorStore();

  const optimizeForReadability = useCallback(
    (containerWidth: number): TypographySuggestion => {
      // Optimal line length is 45-75 characters
      // Average character width is ~0.5em
      // Target: 60 characters per line

      // Calculate base font size for optimal line length
      let baseSize: number;
      let lineHeight: number;
      let scale: number;

      if (containerWidth <= 480) {
        // Mobile
        baseSize = 16;
        lineHeight = 1.6;
        scale = 1.2;
      } else if (containerWidth <= 768) {
        // Tablet
        baseSize = 17;
        lineHeight = 1.65;
        scale = 1.225;
      } else if (containerWidth <= 1024) {
        // Small desktop
        baseSize = 18;
        lineHeight = 1.7;
        scale = 1.25;
      } else {
        // Large desktop
        baseSize = 18;
        lineHeight = 1.75;
        scale = 1.333;
      }

      return {
        baseSize,
        lineHeight,
        headingWeight: 700,
        scale,
      };
    },
    []
  );

  const applyTypography = useCallback(
    (suggestion: TypographySuggestion) => {
      updateThemeTypography({
        baseSize: suggestion.baseSize,
        lineHeight: suggestion.lineHeight,
        headingWeight: suggestion.headingWeight as 400 | 500 | 600 | 700 | 800,
        scale: suggestion.scale,
      });
    },
    [updateThemeTypography]
  );

  return {
    optimizeForReadability,
    applyTypography,
  };
}

// ============================================
// useThemePresets Hook
// ============================================

export interface ThemePreset {
  id: string;
  name: string;
  colors: ColorPalette;
  typography: TypographyConfig;
}

const defaultPresets: ThemePreset[] = [
  {
    id: 'modern-minimal',
    name: 'Modern Minimal',
    colors: {
      primary: '#000000',
      secondary: '#404040',
      accent: '#0ea5e9',
      background: '#ffffff',
      surface: '#f5f5f5',
      text: '#171717',
      textMuted: '#737373',
      border: '#e5e5e5',
    },
    typography: {
      headingFont: 'Pretendard',
      bodyFont: 'Pretendard',
      baseSize: 16,
      scale: 1.25,
      lineHeight: 1.6,
      headingWeight: 700,
      bodyWeight: 400,
    },
  },
  {
    id: 'vibrant-commerce',
    name: 'Vibrant Commerce',
    colors: {
      primary: '#7c3aed',
      secondary: '#ec4899',
      accent: '#f59e0b',
      background: '#ffffff',
      surface: '#faf5ff',
      text: '#1e1b4b',
      textMuted: '#6b7280',
      border: '#e9d5ff',
    },
    typography: {
      headingFont: 'Pretendard',
      bodyFont: 'Pretendard',
      baseSize: 16,
      scale: 1.333,
      lineHeight: 1.65,
      headingWeight: 800,
      bodyWeight: 400,
    },
  },
  {
    id: 'elegant-luxury',
    name: 'Elegant Luxury',
    colors: {
      primary: '#b8860b',
      secondary: '#1a1a1a',
      accent: '#c9a227',
      background: '#0a0a0a',
      surface: '#1a1a1a',
      text: '#fafafa',
      textMuted: '#a3a3a3',
      border: '#262626',
    },
    typography: {
      headingFont: 'Playfair Display',
      bodyFont: 'Pretendard',
      baseSize: 17,
      scale: 1.414,
      lineHeight: 1.7,
      headingWeight: 600,
      bodyWeight: 400,
    },
  },
  {
    id: 'fresh-natural',
    name: 'Fresh Natural',
    colors: {
      primary: '#059669',
      secondary: '#0d9488',
      accent: '#84cc16',
      background: '#ffffff',
      surface: '#f0fdf4',
      text: '#14532d',
      textMuted: '#4b5563',
      border: '#bbf7d0',
    },
    typography: {
      headingFont: 'Pretendard',
      bodyFont: 'Pretendard',
      baseSize: 16,
      scale: 1.25,
      lineHeight: 1.6,
      headingWeight: 700,
      bodyWeight: 400,
    },
  },
  {
    id: 'tech-professional',
    name: 'Tech Professional',
    colors: {
      primary: '#3b82f6',
      secondary: '#6366f1',
      accent: '#06b6d4',
      background: '#0f172a',
      surface: '#1e293b',
      text: '#f1f5f9',
      textMuted: '#94a3b8',
      border: '#334155',
    },
    typography: {
      headingFont: 'Inter',
      bodyFont: 'Inter',
      baseSize: 15,
      scale: 1.2,
      lineHeight: 1.5,
      headingWeight: 600,
      bodyWeight: 400,
    },
  },
];

interface UseThemePresetsReturn {
  presets: ThemePreset[];
  applyPreset: (presetId: string) => void;
  currentPresetId: string | null;
}

export function useThemePresets(): UseThemePresetsReturn {
  const { theme, setTheme } = useEditorStore();
  const [currentPresetId, setCurrentPresetId] = useState<string | null>(null);

  const applyPreset = useCallback(
    (presetId: string) => {
      const preset = defaultPresets.find((p) => p.id === presetId);
      if (!preset) return;

      setTheme({
        ...theme,
        colors: preset.colors,
        typography: preset.typography,
      });

      setCurrentPresetId(presetId);

      // Apply to document
      applyThemeToDocument({
        primary: preset.colors.primary,
        secondary: preset.colors.secondary,
        accent: preset.colors.accent,
        background: preset.colors.background,
        surface: preset.colors.surface,
        text: preset.colors.text,
        textMuted: preset.colors.textMuted,
        border: preset.colors.border,
      });
    },
    [theme, setTheme]
  );

  return {
    presets: defaultPresets,
    applyPreset,
    currentPresetId,
  };
}

// ============================================
// useCustomFonts Hook
// ============================================

interface CustomFont {
  id: string;
  name: string;
  family: string;
  url: string;
  weight?: string;
  style?: string;
}

interface UseCustomFontsReturn {
  fonts: CustomFont[];
  loadFont: (font: CustomFont) => Promise<void>;
  uploadFont: (file: File) => Promise<CustomFont>;
  isLoading: boolean;
  error: string | null;
}

export function useCustomFonts(): UseCustomFontsReturn {
  const [fonts, setFonts] = useState<CustomFont[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const loadFont = useCallback(async (font: CustomFont) => {
    try {
      const fontFace = new FontFace(font.family, `url(${font.url})`, {
        weight: font.weight || 'normal',
        style: font.style || 'normal',
      });

      await fontFace.load();
      document.fonts.add(fontFace);
    } catch (err) {
      console.error('Failed to load font:', err);
      throw err;
    }
  }, []);

  const uploadFont = useCallback(async (file: File): Promise<CustomFont> => {
    setIsLoading(true);
    setError(null);

    try {
      // Create blob URL for preview
      const url = URL.createObjectURL(file);
      const fontName = file.name.replace(/\.[^/.]+$/, '');
      const family = `Custom-${fontName}-${Date.now()}`;

      const font: CustomFont = {
        id: `custom-${Date.now()}`,
        name: fontName,
        family,
        url,
      };

      // Load the font
      await loadFont(font);

      setFonts((prev) => [...prev, font]);

      return font;
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to upload font';
      setError(message);
      throw err;
    } finally {
      setIsLoading(false);
    }
  }, [loadFont]);

  return {
    fonts,
    loadFont,
    uploadFont,
    isLoading,
    error,
  };
}

export default {
  useThemeFromImage,
  useTypographyOptimizer,
  useThemePresets,
  useCustomFonts,
};
