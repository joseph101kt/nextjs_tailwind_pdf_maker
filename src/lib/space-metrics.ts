// src/lib/space-metrics.ts

/**
 * SPACE METRICS — the single source of truth for layout dimensions.
 *
 * This file defines the height and width cost of every component in every
 * theme. Claude uses this data to estimate page capacity when authoring
 * documents.
 *
 * All measurements in pixels at 96 DPI (CSS standard).
 * All lineHeight values are unitless multipliers.
 * All heights are calculated as: content height + marginBottom.
 *
 * To add a new theme:
 *   1. Add an entry to THEME_METRICS with the theme name
 *   2. Fill in every field below
 *   3. Update SPACE_SYSTEM.md with the new theme's reference table
 */

export interface PageMetrics {
  widthPx: number;
  heightPx: number;
  marginMm: number;
  marginPx: number;
  usableWidthPx: number;
  usableHeightPx: number;
}

export interface FontMetrics {
  displayFontFamily: string;
  bodyFontFamily: string;
  monoFontFamily: string;
}

export interface TypographyMetrics {
  // Heading 1 — document title, use once per doc
  h1: {
    fontSizePx: number;
    lineHeight: number;
    lineHeightPx: number;
    marginBottomPx: number;
    totalHeightPx: number; // lineHeightPx + marginBottomPx
    fontWeight: string;
  };

  // Heading 2 — major section heading
  h2: {
    fontSizePx: number;
    lineHeight: number;
    lineHeightPx: number;
    marginBottomPx: number;
    totalHeightPx: number;
    fontWeight: string;
  };

  // Heading 3 — sub-section heading
  h3: {
    fontSizePx: number;
    lineHeight: number;
    lineHeightPx: number;
    marginBottomPx: number;
    totalHeightPx: number;
    fontWeight: string;
  };

  // Heading 4 — minor label-style heading (usually all-caps mono)
  h4: {
    fontSizePx: number;
    lineHeight: number;
    lineHeightPx: number;
    marginBottomPx: number;
    totalHeightPx: number;
    fontWeight: string;
    textTransform: 'uppercase' | 'none';
  };

  // Body paragraph text
  body: {
    fontSizePx: number;
    lineHeight: number;
    lineHeightPx: number;
    marginBottomPx: number;
    totalHeightPx: number; // for 1-line paragraph; longer paragraphs add lineHeightPx per line
    charsPerLineAtUsableWidth: number; // at usableWidthPx
    fontWeight: string;
  };

  // Caption — figure labels, footnotes, small metadata
  caption: {
    fontSizePx: number;
    lineHeight: number;
    lineHeightPx: number;
    marginBottomPx: number;
    totalHeightPx: number;
    fontWeight: string;
  };

  // Code/monospace
  code: {
    fontSizePx: number;
    lineHeight: number;
    lineHeightPx: number;
    marginBottomPx: number;
    fontWeight: string;
    charsPerLineAtUsableWidth: number; // monospace is narrower than body
  };

  // Label — eyebrow text, section markers (small all-caps)
  label: {
    fontSizePx: number;
    lineHeight: number;
    lineHeightPx: number;
    marginBottomPx: number;
    totalHeightPx: number;
    fontWeight: string;
    textTransform: 'uppercase' | 'none';
  };
}

export interface ComponentMetrics {
  Section: {
    marginBottomPx: number; // aka sectionGapPx
    breakInside: 'avoid' | 'allowed';
    description: string;
  };

  SubSection: {
    marginTopPx: number;
    breakInside: 'avoid' | 'allowed';
    description: string;
  };

  SectionHeading: {
    breakAfter: 'avoid' | 'allowed';
    description: string;
  };

  Paragraph: {
    orphans: number;
    widows: number;
    breakInside: 'avoid' | 'allowed';
    description: string;
  };

  BulletList: {
    // Per item, single-line:
    heightPerItemSingleLinePx: number;
    // Fixed overhead:
    marginBottomPx: number;
    breakInside: 'avoid' | 'allowed';
    description: string;
  };

  NumberedList: {
    heightPerItemSingleLinePx: number;
    marginBottomPx: number;
    breakInside: 'avoid' | 'allowed';
    description: string;
  };

  CodeBlock: {
    // Per line of code:
    heightPerLinePx: number;
    // Fixed overhead (padding top/bottom + margin):
    overheadPx: number;
    breakInside: 'avoid' | 'allowed';
    description: string;
  };

  Divider: {
    totalHeightPx: number; // 1px line + 16px mt + 16px mb
    marginTopPx: number;
    marginBottomPx: number;
    description: string;
  };
}

export interface ThemeMetricsData {
  name: string;
  description: string;
  page: PageMetrics;
  fonts: FontMetrics;
  typography: TypographyMetrics;
  components: ComponentMetrics;
}

// ═══════════════════════════════════════════════════════════════════════════
// TECHNICAL THEME
// ═══════════════════════════════════════════════════════════════════════════

export const technicalThemeMetrics: ThemeMetricsData = {
  name: 'Technical',
  description: 'Clean monospace-accented theme for PRDs, specs, and architecture docs. IBM Plex Sans/Mono.',

  page: {
    widthPx: 794,
    heightPx: 1123,
    marginMm: 20,
    marginPx: 76, // 20mm * 3.7795
    usableWidthPx: 642, // 794 - (76 * 2)
    usableHeightPx: 971, // 1123 - (76 * 2)
  },

  fonts: {
    displayFontFamily: "'IBM Plex Sans', system-ui, sans-serif",
    bodyFontFamily: "'IBM Plex Sans', system-ui, sans-serif",
    monoFontFamily: "'IBM Plex Mono', 'Courier New', monospace",
  },

  typography: {
    h1: {
      fontSizePx: 32,
      lineHeight: 1.15,
      lineHeightPx: 37, // 32 * 1.15
      marginBottomPx: 12,
      totalHeightPx: 49, // 37 + 12
      fontWeight: '700',
    },

    h2: {
      fontSizePx: 22,
      lineHeight: 1.2,
      lineHeightPx: 26, // 22 * 1.2
      marginBottomPx: 8,
      totalHeightPx: 34, // 26 + 8
      fontWeight: '600',
    },

    h3: {
      fontSizePx: 17,
      lineHeight: 1.25,
      lineHeightPx: 21, // 17 * 1.25
      marginBottomPx: 6,
      totalHeightPx: 27, // 21 + 6
      fontWeight: '600',
    },

    h4: {
      fontSizePx: 11,
      lineHeight: 1.3,
      lineHeightPx: 14, // 11 * 1.3
      marginBottomPx: 4,
      totalHeightPx: 18, // 14 + 4
      fontWeight: '500',
      textTransform: 'uppercase',
    },

    body: {
      fontSizePx: 15,
      lineHeight: 1.65,
      lineHeightPx: 25, // 15 * 1.65
      marginBottomPx: 12,
      totalHeightPx: 37, // 25 + 12 (for single-line paragraph)
      charsPerLineAtUsableWidth: 82, // IBM Plex Sans at 15px, 0.52 char width ratio
      fontWeight: '400',
    },

    caption: {
      fontSizePx: 12,
      lineHeight: 1.5,
      lineHeightPx: 18, // 12 * 1.5
      marginBottomPx: 8,
      totalHeightPx: 26, // 18 + 8
      fontWeight: '400',
    },

    code: {
      fontSizePx: 13,
      lineHeight: 1.6,
      lineHeightPx: 21, // 13 * 1.6
      marginBottomPx: 0, // CodeBlock wrapper handles margin
      fontWeight: '400',
      charsPerLineAtUsableWidth: 55, // IBM Plex Mono at 13px, 0.60 char width ratio
    },

    label: {
      fontSizePx: 11,
      lineHeight: 1.4,
      lineHeightPx: 15, // 11 * 1.4
      marginBottomPx: 4,
      totalHeightPx: 19, // 15 + 4
      fontWeight: '500',
      textTransform: 'uppercase',
    },
  },

  components: {
    Section: {
      marginBottomPx: 28,
      breakInside: 'avoid',
      description: 'Top-level content container. break-inside: avoid keeps entire section on one page.',
    },

    SubSection: {
      marginTopPx: 16,
      breakInside: 'avoid',
      description: 'Nested container within Section. break-inside: avoid keeps subsection together.',
    },

    SectionHeading: {
      breakAfter: 'avoid',
      description: 'h1–h4 heading. break-after: avoid keeps heading attached to following content.',
    },

    Paragraph: {
      orphans: 3,
      widows: 3,
      breakInside: 'allowed',
      description: 'Body text with orphan/widow control. Allowed to break across pages if needed.',
    },

    BulletList: {
      heightPerItemSingleLinePx: 29, // 25px line + 4px gap
      marginBottomPx: 12,
      breakInside: 'avoid',
      description: 'Unordered list with accent-colored bullets. break-inside: avoid keeps entire list on one page.',
    },

    NumberedList: {
      heightPerItemSingleLinePx: 29, // 25px line + 4px gap
      marginBottomPx: 12,
      breakInside: 'avoid',
      description: 'Ordered list with accent-colored numbers. break-inside: avoid.',
    },

    CodeBlock: {
      heightPerLinePx: 21, // 13px × 1.6
      overheadPx: 48, // 16px padding-top + 16px padding-bottom + 16px margin-bottom
      breakInside: 'avoid',
      description: 'Monospace code with light background. break-inside: avoid prevents mid-block splits.',
    },

    Divider: {
      totalHeightPx: 33, // 1px line + 16px margin-top + 16px margin-bottom
      marginTopPx: 16,
      marginBottomPx: 16,
      description: 'Horizontal separator rule. 1px border with theme border color.',
    },
  },
};

// ═══════════════════════════════════════════════════════════════════════════
// EDITORIAL THEME
// ═══════════════════════════════════════════════════════════════════════════

export const editorialThemeMetrics: ThemeMetricsData = {
  name: 'Editorial',
  description: 'Warm serif theme for proposals and client-facing reports. Fraunces/Inter/JetBrains Mono.',

  page: {
    widthPx: 794,
    heightPx: 1123,
    marginMm: 20,
    marginPx: 76,
    usableWidthPx: 642,
    usableHeightPx: 971,
  },

  fonts: {
    displayFontFamily: "'Fraunces', Georgia, serif",
    bodyFontFamily: "'Inter', system-ui, sans-serif",
    monoFontFamily: "'JetBrains Mono', 'Courier New', monospace",
  },

  typography: {
    h1: {
      fontSizePx: 34,
      lineHeight: 1.1,
      lineHeightPx: 37, // 34 * 1.1
      marginBottomPx: 14,
      totalHeightPx: 51, // 37 + 14
      fontWeight: '700',
    },

    h2: {
      fontSizePx: 22,
      lineHeight: 1.2,
      lineHeightPx: 26, // 22 * 1.2
      marginBottomPx: 10,
      totalHeightPx: 36, // 26 + 10
      fontWeight: '600',
    },

    h3: {
      fontSizePx: 17,
      lineHeight: 1.25,
      lineHeightPx: 21, // 17 * 1.25
      marginBottomPx: 6,
      totalHeightPx: 27, // 21 + 6
      fontWeight: '600',
    },

    h4: {
      fontSizePx: 12,
      lineHeight: 1.3,
      lineHeightPx: 16, // 12 * 1.3
      marginBottomPx: 4,
      totalHeightPx: 20, // 16 + 4
      fontWeight: '600',
      textTransform: 'uppercase',
    },

    body: {
      fontSizePx: 15,
      lineHeight: 1.7,
      lineHeightPx: 26, // 15 * 1.7
      marginBottomPx: 12,
      totalHeightPx: 38, // 26 + 12 (for single-line paragraph)
      charsPerLineAtUsableWidth: 85, // Inter at 15px, 0.50 char width ratio
      fontWeight: '400',
    },

    caption: {
      fontSizePx: 12,
      lineHeight: 1.5,
      lineHeightPx: 18, // 12 * 1.5
      marginBottomPx: 8,
      totalHeightPx: 26, // 18 + 8
      fontWeight: '400',
    },

    code: {
      fontSizePx: 13,
      lineHeight: 1.6,
      lineHeightPx: 21, // 13 * 1.6
      marginBottomPx: 0,
      fontWeight: '400',
      charsPerLineAtUsableWidth: 55, // JetBrains Mono at 13px, 0.60 char width ratio
    },

    label: {
      fontSizePx: 10,
      lineHeight: 1.4,
      lineHeightPx: 14, // 10 * 1.4
      marginBottomPx: 4,
      totalHeightPx: 18, // 14 + 4
      fontWeight: '600',
      textTransform: 'uppercase',
    },
  },

  components: {
    Section: {
      marginBottomPx: 32, // slightly more generous than technical theme
      breakInside: 'avoid',
      description: 'Top-level content container. break-inside: avoid.',
    },

    SubSection: {
      marginTopPx: 16,
      breakInside: 'avoid',
      description: 'Nested container within Section. break-inside: avoid.',
    },

    SectionHeading: {
      breakAfter: 'avoid',
      description: 'h1–h4 heading. break-after: avoid.',
    },

    Paragraph: {
      orphans: 3,
      widows: 3,
      breakInside: 'allowed',
      description: 'Body text with orphan/widow control.',
    },

    BulletList: {
      heightPerItemSingleLinePx: 30, // 26px line + 4px gap
      marginBottomPx: 12,
      breakInside: 'avoid',
      description: 'Unordered list. break-inside: avoid.',
    },

    NumberedList: {
      heightPerItemSingleLinePx: 30, // 26px line + 4px gap
      marginBottomPx: 12,
      breakInside: 'avoid',
      description: 'Ordered list. break-inside: avoid.',
    },

    CodeBlock: {
      heightPerLinePx: 21, // 13px × 1.6 (same as technical)
      overheadPx: 48, // same overhead
      breakInside: 'avoid',
      description: 'Monospace code with light background. break-inside: avoid.',
    },

    Divider: {
      totalHeightPx: 33, // 1px line + 16px mt + 16px mb
      marginTopPx: 16,
      marginBottomPx: 16,
      description: 'Horizontal separator rule.',
    },
  },
};

// ═══════════════════════════════════════════════════════════════════════════
// EXPORT COMBINED MAP
// ═══════════════════════════════════════════════════════════════════════════

export const THEME_METRICS = {
  technical: technicalThemeMetrics,
  editorial: editorialThemeMetrics,
} as const;

export type ThemeName = keyof typeof THEME_METRICS;

/**
 * Utility: get metrics for a theme by name.
 * Throws if theme doesn't exist.
 */
export function getThemeMetrics(themeName: ThemeName): ThemeMetricsData {
  const metrics = THEME_METRICS[themeName];
  if (!metrics) {
    throw new Error(`Unknown theme: ${themeName}`);
  }
  return metrics;
}

/**
 * Utility: estimate paragraph height given text length.
 * Returns: { lineCount, heightPx }
 *
 * Usage:
 *   const para = estimateParagraphHeight(
 *     "My long paragraph text here...",
 *     'technical',
 *     'body'
 *   );
 *   console.log(`${para.lineCount} lines, ${para.heightPx}px total height`);
 */
export function estimateParagraphHeight(
  text: string,
  themeName: ThemeName,
  variantKey: 'body' | 'caption',
): { lineCount: number; heightPx: number } {
  const metrics = getThemeMetrics(themeName);
  const variant = metrics.typography[variantKey];

  const charsPerLine = metrics.page.usableWidthPx / (variant.fontSizePx * 0.52); // approximate char width ratio
  const lineCount = Math.ceil(text.length / charsPerLine);
  const heightPx = lineCount * variant.lineHeightPx + variant.marginBottomPx;

  return { lineCount, heightPx };
}

/**
 * Utility: estimate list height given number of items.
 * Assumes single-line items.
 *
 * Usage:
 *   const list = estimateListHeight(5, 'technical', 'BulletList');
 *   console.log(`${list.heightPx}px total height`);
 */
export function estimateListHeight(
  itemCount: number,
  themeName: ThemeName,
  componentType: 'BulletList' | 'NumberedList',
): { heightPx: number } {
  const metrics = getThemeMetrics(themeName);
  const component = metrics.components[componentType];

  const heightPx =
    itemCount * component.heightPerItemSingleLinePx + component.marginBottomPx;

  return { heightPx };
}

/**
 * Utility: estimate code block height given number of lines.
 *
 * Usage:
 *   const code = estimateCodeBlockHeight(10, 'technical');
 *   console.log(`${code.heightPx}px total height`);
 */
export function estimateCodeBlockHeight(
  lineCount: number,
  themeName: ThemeName,
): { heightPx: number } {
  const metrics = getThemeMetrics(themeName);
  const codeblock = metrics.components.CodeBlock;

  const heightPx =
    lineCount * codeblock.heightPerLinePx + codeblock.overheadPx;

  return { heightPx };
}