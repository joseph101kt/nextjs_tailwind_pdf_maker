// lib/theme-types.ts

/**
 * Type definitions for PDF themes.
 *
 * A theme is a complete, self-contained visual specification for a document.
 * It defines fonts, page geometry, colors, and typography at every level.
 * Components never hardcode visual values — they read exclusively from the
 * theme via useTheme(). This means swapping a theme changes the entire look.
 *
 * To create a new theme: implement PdfTheme and export it from styles/themes/.
 * See styles/themes/technical.ts for a fully annotated example.
 */

// ─── Primitives ───────────────────────────────────────────────────────────────

/** The paper size used in the @page CSS declaration and on-screen sizing. */
export type PaperSize = 'A4' | 'Letter';

/** The semantic font role — maps to one of three font families in FontConfig. */
export type FontRole = 'display' | 'body' | 'mono';

export type PageMargin = number | {
  top: number; // keep this 10 mm smaller than the rest since the src/components/Section.tsx has a 10mm top padding (this is because when the page break happens due to overflow the section will come on the next page without any margin if we dont add it ) 
  right: number;
  bottom: number;
  left: number;
};

// ─── Sub-configs ──────────────────────────────────────────────────────────────

export interface FontConfig {
  /**
   * Full Google Fonts CSS2 @import URL.
   * DocumentRoot injects this as: `@import url('...')` inside a <style> tag.
   * Include all weights used by the typography scale.
   * Example: 'https://fonts.googleapis.com/css2?family=IBM+Plex+Sans:wght@400;600;700&display=swap'
   */
  googleFontsUrl: string;

  /**
   * CSS font-family value for display/heading use (h1, h2, h3).
   * Include a generic fallback: e.g. "'IBM Plex Sans', system-ui, sans-serif"
   */
  display: string;

  /**
   * CSS font-family value for body/paragraph text.
   * Should be highly legible at 14–16px. Include a generic fallback.
   */
  body: string;

  /**
   * CSS font-family value for code blocks, labels, and monospace elements.
   * Include a monospace fallback: e.g. "'IBM Plex Mono', 'Courier New', monospace"
   */
  mono: string;
}

export interface PageConfig {
  /**
   * Paper background color — almost always '#FFFFFF' for technical docs.
   * Editorial themes may use a warm off-white like '#F6F3EC'.
   * This applies both on-screen (as the Page card background) and in print.
   */
  background: string;

  /**
   * All-sides margin in millimetres.
   * This controls both:
   *   1. The on-screen padding of the <Page> component (simulates the margin)
   *   2. The @page CSS margin that the browser uses during print
   *
   * 20mm is the standard printer-safe margin. Most printers have a ~10mm
   * unprintable zone; 20mm gives a comfortable buffer and matches ISO/DIN
   * conventions for formal documents.
   *
   * Reducing below 15mm risks content being cut off on some printers.
   * See SPACE_SYSTEM.md for how marginMm affects the usable content area.
   */
  marginMm: PageMargin;

  /**
   * Paper size — sets the @page size declaration and the on-screen card dimensions.
   * A4:     794 × 1123 px at 96 DPI — world standard outside North America
   * Letter: 816 × 1056 px at 96 DPI — North American standard
   *
   * See SPACE_SYSTEM.md for usable content area calculations per size.
   */
  paperSize: PaperSize;
}

/**
 * A single typography token — fully specifies the visual style of one text role.
 * Components pass this to resolveTypographyStyle() to get a React CSSProperties object.
 */
export interface TypographyToken {
  /** Which font family to use — resolves via FontConfig */
  fontFamily: FontRole;

  fontSize: string;       // e.g. '15px'
  fontWeight: string;     // e.g. '400' | '600' | '700'
  lineHeight: string;     // unitless multiplier, e.g. '1.65'
  letterSpacing?: string; // e.g. '-0.02em' | '0.08em'
  textTransform?: 'uppercase' | 'lowercase' | 'capitalize' | 'none';

  /** Space above the element — usually '0' for document flow elements */
  marginTop: string;

  /**
   * Space below the element — the primary spacing mechanism.
   * Paragraphs, headings, lists all use marginBottom from their token.
   * This creates predictable, consistent vertical rhythm.
   */
  marginBottom: string;

  /** Which color to use for the text — resolves via ColorConfig */
  color: 'ink' | 'subInk' | 'accent';
}

/**
 * The full typography scale — one token per role.
 * Each role has a specific purpose documented below.
 */
export interface TypographyScale {
  /** Document title. Use exactly once per document. */
  h1: TypographyToken;

  /** Major section heading: Overview, Requirements, Architecture, etc. */
  h2: TypographyToken;

  /** Sub-section heading — nests under h2 sections. */
  h3: TypographyToken;

  /**
   * Minor heading — use sparingly for labelling items within a subsection.
   * In the technical theme this is all-caps mono, creating a distinct visual
   * category from the size-based h1–h3 hierarchy.
   */
  h4: TypographyToken;

  /**
   * Main body paragraph text.
   * Optimised for 60–80 characters per line at A4 content width (642px).
   * See SPACE_SYSTEM.md for per-theme chars-per-line values.
   */
  body: TypographyToken;

  /** Small text — figure captions, table footnotes, metadata. */
  caption: TypographyToken;

  /** Code blocks and inline code. */
  code: TypographyToken;

  /**
   * Labels — eyebrow text above headings, metadata tags, list type markers.
   * Typically small all-caps mono or small-caps sans.
   */
  label: TypographyToken;
}

export interface ColorConfig {
  /** Primary text — used for body, headings, code. High contrast on page background. */
  ink: string;

  /** Secondary text — captions, metadata, muted annotations. */
  subInk: string;

  /**
   * Accent — used sparingly and only for structural markers:
   * bullet points, numbered list counters, divider accents, code highlights.
   * One accent, used consistently, reads as professional.
   */
  accent: string;

  /** Border — code block outlines, dividers, subtle framing. */
  border: string;

  /** Code block background — must be clearly distinguishable from page background. */
  codeBg: string;

  /** Page/paper background — matches page.background. Included here so
   *  components that need the background color (e.g. for inset regions) can
   *  access it without importing the whole PageConfig. */
  pageBg: string;
}

export interface SpacingConfig {
  /**
   * Vertical gap between top-level <Section> components (applied as marginBottom).
   * Larger values create more breathing room between major document sections.
   * Typical range: 24–36px.
   */
  sectionGapPx: number;
}

// ─── Root type ────────────────────────────────────────────────────────────────

export interface PdfTheme {
  /** Short identifier — shown in print button tooltip and any debug output */
  name: string;

  /** One-line description of the theme's intended use case */
  description: string;

  fonts: FontConfig;
  page: PageConfig;
  colors: ColorConfig;
  typography: TypographyScale;
  spacing: SpacingConfig;
}