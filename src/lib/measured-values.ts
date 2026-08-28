// src/lib/measured-values.ts
/**
 * MEASURED_VALUES — extracted from actual browser rendering via MeasurementOverlay.
 * These are the real heights components take on-screen. Use these instead of
 * theoretical calculations (font-size × line-height + margin).
 *
 * All values in pixels at 96 DPI.
 * Based on measuring technical and editorial themes in the sample PRD.
 */

export const measuredValues = {
  technical: {
    page: { usableWidthPx: 642, usableHeightPx: 971 },
    headings: {
      h1: 37,    // was estimated as 49px
      h2: 26,    // was estimated as 34px
      h3: 21,    // was estimated as 27px
      h4: 14,    // was estimated as 18px
    },
    paragraph: {
      lineHeightPx: 25,        // per line
      singleLineHeightPx: 25,  // was estimated as 37px (no margin added)
      doubleLineHeightPx: 50,  // was estimated as 62px
      tripleLineHeightPx: 75,  // was estimated as 87px
      quadLineHeightPx: 100,   // was estimated as 112px
    },
    lists: {
      bulletPerItemPx: 34,      // was estimated as 29px
      bulletBaseMarginPx: 12,
      numberedPerItemPx: 52,    // was estimated as 29px (numbers cause wrapping)
      numberedBaseMarginPx: 12,
    },
    code: {
      lineHeightPx: 21,         // per line (accurate)
      overheadPx: 48,           // padding + margin (accurate)
    },
    divider: {
      heightPx: 1,              // was estimated as 33px (margins collapse)
      marginTopPx: 16,
      marginBottomPx: 16,
    },
    section: {
      gapPx: 28,
      marginPx: 28,
    },
    subsection: {
      marginTopPx: 16,
    },
    typography: {
      charsPerLine: 82,
    },
  },

  editorial: {
    page: { usableWidthPx: 642, usableHeightPx: 971 },
    headings: {
      h1: 37,    // was estimated as 51px
      h2: 26,    // was estimated as 36px
      h3: 21,    // was estimated as 27px
      h4: 15,    // was estimated as 20px
    },
    paragraph: {
      lineHeightPx: 26,        // per line (editorial is more generous)
      singleLineHeightPx: 26,  // was estimated as 38px
      doubleLineHeightPx: 52,  // was estimated as 64px
      tripleLineHeightPx: 78,  // was estimated as 91px
      quadLineHeightPx: 104,   // was estimated as 117px
    },
    lists: {
      bulletPerItemPx: 34,      // was estimated as 30px
      bulletBaseMarginPx: 12,
      numberedPerItemPx: 52,    // was estimated as 30px
      numberedBaseMarginPx: 12,
    },
    code: {
      lineHeightPx: 21,         // per line (same as technical)
      overheadPx: 48,           // padding + margin (same as technical)
    },
    divider: {
      heightPx: 1,              // was estimated as 33px
      marginTopPx: 16,
      marginBottomPx: 16,
    },
    section: {
      gapPx: 28,
      marginPx: 28,
    },
    subsection: {
      marginTopPx: 16,
    },
    typography: {
      charsPerLine: 85,
    },
  },
} as const;

/**
 * Estimate paragraph height given text length and theme.
 * Returns the actual expected height based on measured values.
 *
 * Note: This is still an estimate! Multi-line paragraphs with varying text
 * can surprise you. Use MeasurementOverlay to verify actual documents.
 */
export function estimateParagraphHeight(
  textLength: number,
  theme: 'technical' | 'editorial',
): number {
  const t = measuredValues[theme];
  const charsPerLine = t.typography.charsPerLine;
  const lines = Math.ceil(textLength / charsPerLine);

  if (lines === 1) return t.paragraph.singleLineHeightPx;
  if (lines === 2) return t.paragraph.doubleLineHeightPx;
  if (lines === 3) return t.paragraph.tripleLineHeightPx;
  return t.paragraph.quadLineHeightPx;
}

/**
 * Estimate list height given item count and theme.
 * WARNING: Lists are highly variable depending on item text length.
 * This is a baseline. Actual heights can vary ±20px.
 */
export function estimateListHeight(
  itemCount: number,
  theme: 'technical' | 'editorial',
  type: 'bullet' | 'numbered',
): number {
  const t = measuredValues[theme];
  const perItem = type === 'bullet' ? t.lists.bulletPerItemPx : t.lists.numberedPerItemPx;
  const margin = type === 'bullet' ? t.lists.bulletBaseMarginPx : t.lists.numberedBaseMarginPx;

  return itemCount * perItem + margin;
}

/**
 * Estimate code block height given line count and theme.
 */
export function estimateCodeBlockHeight(
  lineCount: number,
  theme: 'technical' | 'editorial',
): number {
  const t = measuredValues[theme];
  return lineCount * t.code.lineHeightPx + t.code.overheadPx;
}