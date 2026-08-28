// lib/theme-context.tsx
"use client";
import { createContext, useContext, type ReactNode } from 'react';
import type { CSSProperties } from 'react';
import type {
  PdfTheme,
  FontConfig,
  ColorConfig,
  TypographyToken,
  FontRole,
  PaperSize,
  PageMargin,
} from './theme-types';

// ─── Context ──────────────────────────────────────────────────────────────────

const ThemeContext = createContext<PdfTheme | null>(null);


export function getPageMarginsPx(margin: PageMargin) {
  if (typeof margin === 'number') {
    const px = mmToPx(margin);
    return { top: px, right: px, bottom: px, left: px };
  }

  return {
    top: mmToPx(margin.top),
    right: mmToPx(margin.right),
    bottom: mmToPx(margin.bottom),
    left: mmToPx(margin.left),
  };
}

export function ThemeProvider({
  theme,
  children,
}: {
  theme: PdfTheme;
  children: ReactNode;
}) {
  return <ThemeContext.Provider value={theme}>{children}</ThemeContext.Provider>;
}

/**
 * Access the current PDF theme inside any component.
 * Must be used within a <DocumentRoot> tree.
 */
export function useTheme(): PdfTheme {
  const theme = useContext(ThemeContext);
  if (!theme) {
    throw new Error('useTheme() must be called within a <DocumentRoot> component.');
  }
  return theme;
}

// ─── Font resolution ──────────────────────────────────────────────────────────

/**
 * Converts a FontRole token ('display' | 'body' | 'mono') to the actual
 * CSS font-family string defined in the theme's FontConfig.
 */
export function resolveFontFamily(fonts: FontConfig, role: FontRole): string {
  if (role === 'display') return fonts.display;
  if (role === 'body') return fonts.body;
  return fonts.mono;
}

// ─── Color resolution ─────────────────────────────────────────────────────────

/**
 * Converts a color role ('ink' | 'subInk' | 'accent') to the actual
 * hex/rgb string defined in the theme's ColorConfig.
 */
export function resolveColor(
  colors: ColorConfig,
  role: 'ink' | 'subInk' | 'accent',
): string {
  if (role === 'ink') return colors.ink;
  if (role === 'subInk') return colors.subInk;
  return colors.accent;
}

// ─── Typography resolution ────────────────────────────────────────────────────

/**
 * Converts a TypographyToken to a React CSSProperties object ready to spread
 * onto any element's style prop.
 *
 * Usage in components:
 *   const style = resolveTypographyStyle(theme.typography.body, theme.fonts, theme.colors);
 *   return <p style={style}>{children}</p>;
 */
export function resolveTypographyStyle(
  token: TypographyToken,
  fonts: FontConfig,
  colors: ColorConfig,
): CSSProperties {
  return {
    fontFamily: resolveFontFamily(fonts, token.fontFamily),
    fontSize: token.fontSize,
    fontWeight: token.fontWeight,
    lineHeight: token.lineHeight,
    // Only include optional properties if they're defined — avoids overriding
    // browser defaults with undefined values.
    ...(token.letterSpacing !== undefined && { letterSpacing: token.letterSpacing }),
    ...(token.textTransform !== undefined && { textTransform: token.textTransform }),
    marginTop: token.marginTop,
    marginBottom: token.marginBottom,
    color: resolveColor(colors, token.color),
  };
}

// ─── Paper dimensions ─────────────────────────────────────────────────────────

/**
 * Returns the pixel dimensions of a paper size at 96 DPI (the CSS standard).
 *
 * These values are used by the <Page> component to size the on-screen card.
 * During print, the browser uses the @page CSS rules (injected by DocumentRoot)
 * for actual paper sizing — these pixel values only affect the screen preview.
 *
 * A4:     210mm × 297mm = 793.7 × 1122.5 px → rounded to 794 × 1123 px
 * Letter: 215.9mm × 279.4mm = 816.0 × 1056.0 px
 *
 * See SPACE_SYSTEM.md for usable content area calculations (after margins).
 */
export function getPaperDimensionsPx(paperSize: PaperSize): {
  widthPx: number;
  heightPx: number;
} {
  if (paperSize === 'A4') return { widthPx: 794, heightPx: 1123 };
  return { widthPx: 816, heightPx: 1056 };
}

/**
 * Returns the mm-to-px conversion at 96 DPI.
 * 1mm = 3.7795px at 96 DPI.
 * Used to convert theme.page.marginMm to a pixel value for on-screen preview.
 */
export function mmToPx(mm: number): number {
  return Math.round(mm * 3.7795);
}